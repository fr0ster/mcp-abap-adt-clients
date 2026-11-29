/**
 * Connector session contract — verified against the REAL connection package.
 *
 * What is established about the wire protocol:
 *  - `x-sap-adt-sessiontype: stateful` is a per-request instruction ("handle
 *    this one in a stateful session"). Eclipse sends it on LOCK/UNLOCK only;
 *    every other call carries just the session cookie, and the lock survives.
 *  - This connector never sends the header with value `stateless` — outside a
 *    stateful window it simply omits it, which is wire-identical to an ordinary
 *    Eclipse call. Omission is therefore NOT what closes a session.
 *  - The HTTP session (cookies) and the ABAP session on the server are different
 *    things: `SAP_SESSIONID_<SID>_<CLNT>` is the cookie that carries the stateful
 *    ABAP session, while `sap-adt-connection-id` identifies the conversation. A
 *    live cookie is not proof of a live ABAP session — the on-premise system answered 400 "Session
 *    not found" with the cookie present.
 *
 * What these tests pin: the connector's own housekeeping requests (CSRF fetch,
 * retry probes) are built by a separate code path that consults neither the
 * session mode nor the connection id. That path is where a token refetch can
 * silently start a NEW session — the failure mode worth guarding, distinct
 * from the header question above.
 *
 * Local HTTP stub — no SAP, no credentials:
 *   ../../node_modules/.bin/jest src/__tests__/unit/session
 */

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { BasicAuthProvider } from '@mcp-abap-adt/auth-providers';
import {
  AdtOnPremConnector,
  OnPremHttpTransport,
} from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ADT_SESSION_ERROR } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ISapHttpConfig } from '@mcp-abap-adt/interfaces-auth-sap';
import {
  assertCompare,
  assertLength,
  assertMatch,
  assertMatchObject,
  rejectionOf,
} from '../../helpers/assertions';
import { type AdtStub, startAdtStub } from './adtStubServer';

// These tests talk to a local stub and finish in well under a second. The suite
// default is 15 minutes, meant for integration runs — long enough that anything
// stuck here reads as a hang rather than a failure, with no test named and no
// stack. A tight ceiling turns that into an ordinary timeout that says which
// test and where.

const configFor = (baseUrl: string): ISapHttpConfig => ({
  url: baseUrl,
  client: '100',
  authType: 'basic',
  username: 'STUB',
  password: 'STUB',
});

describe('connector session contract (real @mcp-abap-adt/connection)', () => {
  let stub: AdtStub;
  /**
   * Every connection this file opens, so every one gets torn down.
   *
   * These tests used to create connections and abandon them. Each holds a
   * keep-alive socket to the stub, and an abandoned socket is exactly the kind
   * of thing that keeps a jest worker alive past the last assertion — visible
   * here only as the "Force exiting Jest" line, because `forceExit: true` in the
   * config kills the process before anyone has to notice. Closing them makes the
   * run terminate on its own merits, and 2.0.0 is the release that finally
   * provides the means.
   *
   * Only the ones still connected: since connection 16 `disconnect()` is called
   * once per instance, and a test that disconnected its own has already done it.
   */
  const opened: Array<IAbapConnection & ISessionLifecycleAware> = [];

  function connectionTo(
    baseUrl: string,
  ): IAbapConnection & ISessionLifecycleAware {
    // System, credential and wire are all stated — there is nothing left to
    // infer, and since 6.0.0 nothing that could: the factory that used to pick
    // a connector from `authType` is gone. The on-prem wire is the right one
    // here because the stub hands out `SAP_SESSIONID_STUB_100` on the ordinary
    // call, which is the ICF mechanism.
    const config = configFor(baseUrl);
    const conn = new AdtOnPremConnector(
      config,
      new BasicAuthProvider(
        config.username as string,
        config.password as string,
      ),
      new OnPremHttpTransport(() => ({}), null, {
        client: config.client,
        baseUrl: config.url,
      }),
      null,
    );
    opened.push(conn);
    return conn;
  }

  beforeEach(async () => {
    stub = await startAdtStub();
  });

  afterEach(async () => {
    // Before the stub, so a teardown still has a server to talk to.
    await Promise.all(
      opened.filter((c) => c.isConnected()).map((c) => c.disconnect()),
    );
    opened.length = 0;
    await stub.close();
  });

  it('marks ordinary requests stateful once the session is armed', async () => {
    const conn = connectionTo(stub.baseUrl);
    await conn.connect();
    conn.setSessionType('stateful');

    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 5000,
      data: null,
    });

    const lock = stub.matching('_action=LOCK');
    assertLength(lock, 1);
    assert.equal(lock[0].stateful, true);
  });

  /**
   * REGRESSION SHIELD — connection@1.10.1, issue #14.
   *
   * The CSRF fetch used to assemble its own headers and omit
   * `sap-adt-connection-id`, so a fetch triggered while a lock was held reached
   * the server as a caller unrelated to the conversation that opened the
   * session. It now carries the id like every other request.
   *
   * The session-type marker is deliberately still absent: Eclipse sends
   * `x-sap-adt-sessiontype` on LOCK/UNLOCK only — not even on the lock-bound
   * PUT between them — so putting it on a housekeeping GET has no established
   * benefit. That asymmetry is intended, not an oversight.
   */
  it('sends the CSRF fetch inside the conversation, with the connection id', async () => {
    const conn = connectionTo(stub.baseUrl);
    await conn.connect();
    conn.setSessionType('stateful');

    // A mutation with no cached token forces the connector to fetch one first.
    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 5000,
      data: null,
    });

    const csrfFetches = stub
      .matching('/discovery')
      .filter((r) => r.headers['x-csrf-token'] === 'fetch');
    assertCompare(csrfFetches.length, '>', 0);

    for (const fetch of csrfFetches) {
      assert.equal(fetch.headers['sap-adt-connection-id'], conn.getSessionId());
      assert.equal(fetch.stateful, false); // intended, see above
    }
  });

  it('uses one connection id for the whole connector lifetime, and a spent instance does not connect again', async () => {
    const conn = connectionTo(stub.baseUrl);
    await conn.connect();
    conn.setSessionType('stateful');

    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 5000,
      data: null,
    });
    conn.setSessionType('stateless');
    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub',
      method: 'GET',
      timeout: 5000,
    });

    const ids = stub.requests
      .map((r) => r.headers['sap-adt-connection-id'])
      .filter(Boolean);
    assertCompare(ids.length, '>', 1);
    assert.equal(new Set(ids).size, 1);
    assert.equal(ids[0], conn.getSessionId());

    // One instance is one SAP session (connection 16): after disconnect() the
    // instance is spent and connect() is refused before anything is sent. A
    // new session is a new instance — previously this reconnected the same
    // one, under the same conversation id.
    await conn.disconnect();
    const sent = stub.requests.length;
    assertMatchObject(await rejectionOf(conn.connect()), {
      code: ADT_SESSION_ERROR.NOT_CONNECTED,
    });
    assertLength(stub.requests, sent);
  });

  /**
   * FORMAT NOTE (not a proven defect).
   *
   * Eclipse's connection id is 32 hex characters with no dashes
   * (e.g. 26df8f6f97684b94a2d37044db28ea25). The connector already strips the
   * dashes for `sap-adt-request-id` (`randomUUID().replace(/-/g, '')`) but not
   * for `sap-adt-connection-id`, so ours goes out in dashed UUID form. Nothing
   * observed says the server rejects it — this pins the difference so it is a
   * decision rather than an accident.
   */
  it('sends the connection id as a dashed UUID, unlike the dashless Eclipse form', async () => {
    const conn = connectionTo(stub.baseUrl);
    await conn.connect();
    conn.setSessionType('stateful');

    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 5000,
      data: null,
    });

    const locked = stub.matching('_action=LOCK')[0];
    assertMatch(
      locked.headers['sap-adt-connection-id'],
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    // Eclipse form for comparison: 32 hex chars, no dashes.
    assertMatch(locked.headers['sap-adt-request-id'], /^[0-9a-f]{32}$/);
  });

  /**
   * FIXED in @mcp-abap-adt/connection 2.0.0. This test used to document the
   * defect; it now pins the fix, and is kept rather than deleted because the
   * defect is what the whole design exists to prevent.
   *
   * What it was: `connect()` was optional, so a request on a never-connected
   * connector opened a session on the fly — "connected" was not a state the
   * caller controlled. And `reset()` tore the session down while the next
   * request silently opened a NEW one under the SAME connection id, so a caller
   * went on believing it held a lock acquired in a session that no longer
   * existed.
   *
   * Connecting remains the CONSUMER's job — this library must not connect on
   * anyone's behalf. What changed is that failing to do so is now refused
   * loudly, before anything reaches the server, instead of being papered over.
   */
  it('refuses a request without connect(), and again after disconnect()', async () => {
    const conn = connectionTo(stub.baseUrl);
    conn.setSessionType('stateful');

    const lock = {
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST' as const,
      timeout: 5000,
      data: null,
    };

    // No connect(): refused, and — the part that matters — nothing is sent. An
    // error after the LOCK landed would still have left a lock on the server.
    assertMatchObject(await rejectionOf(conn.makeAdtRequest(lock)), {
      code: ADT_SESSION_ERROR.NOT_CONNECTED,
    });
    assert.equal(stub.sessionsOpened(), 0);
    assertLength(stub.requests, 0);

    await conn.connect();
    await conn.makeAdtRequest(lock);
    assert.equal(stub.sessionsOpened(), 1);

    await conn.disconnect();

    // A teardown now stops the connector. Previously this quietly opened a
    // second session and told the caller nothing.
    assertMatchObject(
      await rejectionOf(
        conn.makeAdtRequest({
          url: '/sap/bc/adt/ddic/domains/zstub/source/main?lockHandle=LH-1',
          method: 'PUT',
          timeout: 5000,
          data: 'x',
        }),
      ),
      { code: ADT_SESSION_ERROR.NOT_CONNECTED },
    );
    assert.equal(stub.sessionsOpened(), 1);
  });

  it('keeps the mid-window recovery fetch after a 403 inside the conversation', async () => {
    const conn = connectionTo(stub.baseUrl);
    await conn.connect();
    conn.setSessionType('stateful');

    // Arm the session and cache a token.
    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 5000,
      data: null,
    });
    const beforeRetry = stub.requests.length;

    // A CSRF rejection on the in-window write sends the connector back for a
    // fresh token. That recovery request is the one most likely to land while a
    // lock is held, so it must present the same conversation id.
    stub.failNext('/source/main', 403);
    await conn.makeAdtRequest({
      url: '/sap/bc/adt/ddic/domains/zstub/source/main?lockHandle=LH-1',
      method: 'PUT',
      timeout: 5000,
      data: 'x',
    });

    const duringRecovery = stub.requests.slice(beforeRetry);
    const recoveryFetches = duringRecovery.filter(
      (r) => r.headers['x-csrf-token'] === 'fetch',
    );
    assertCompare(recoveryFetches.length, '>', 0);
    assert.equal(
      recoveryFetches.every(
        (r) => r.headers['sap-adt-connection-id'] === conn.getSessionId(),
      ),
      true,
    );
  });
});
