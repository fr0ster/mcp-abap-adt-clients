/**
 * Every failure names the request that produced it (49.1.1).
 *
 * A consumer decides what to do with SAP's answer by the request's method — a
 * `406` to a read may be resent with another `Accept`, one to a write is the
 * call's answer — and reads that method off the failure
 * (`IAdtError.request`). Two paths left it empty: a refusal the connection
 * resolved instead of rejecting, and a batch part SAP refused inside its
 * envelope. Both are built here through the library's own code: a member over
 * a connection that resolves a `406`, and the batch connection splitting a
 * real multipart answer.
 *
 * No SAP system: the connections are fakes of the contract.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtBatchConnection } from '../../batch';
import { AdtClient } from '../../clients/AdtClient';
import { AbapDebugger } from '../../runtime/debugger/AbapDebugger';
import { AmdpDebugger } from '../../runtime/debugger/AmdpDebugger';
import { answering } from '../../utils/adtResponse';
import { withRequestTrace } from '../../utils/requestTrace';
import { rawDocument } from '../../utils/resultStrategy';
import { headersOf } from '../helpers/adtHeaders';

/** A connection whose every request resolves `answer` and is recorded. */
function resolving(answer: IAdtWireResponse) {
  const sent: IAbapRequestOptions[] = [];
  const connection: IAbapConnection = {
    makeAdtRequest: async (request: IAbapRequestOptions) => {
      sent.push(request);
      return answer;
    },
    setSessionType: () => undefined,
    connect: async () => undefined,
    getBaseUrl: async () => 'https://example.test',
    getSessionId: () => 'session',
  } as unknown as IAbapConnection;
  return { connection, sent };
}

const NOT_ACCEPTABLE: IAdtWireResponse = {
  status: 406,
  statusText: 'Not Acceptable',
  headers: {},
  data: '<message>The message content is not acceptable.</message>',
};

describe('a refusal the connection resolved instead of rejecting', () => {
  it('names the method and the url of the request the member sent', async () => {
    const { connection, sent } = resolving(NOT_ACCEPTABLE);

    const answer = await new AdtClient(connection, undefined)
      .getDomain()
      .readMetadata({ domainName: 'Z_TEST' });

    assert.equal(answer.ok, false);
    if (answer.ok) return;
    const failure = answer.getError();
    assert.equal(failure.origin, 'connection');
    assert.equal(failure.response?.status, 406);
    assert.equal(sent.length, 1);
    assert.deepEqual(failure.request, {
      method: sent[0].method,
      url: sent[0].url,
    });
    assert.equal(failure.request?.method, 'GET');
    assert.match(failure.request?.url ?? '', /z_test/i);
  });

  it('names no request when the answer carries none (a connection no client wrapped)', async () => {
    const { connection } = resolving(NOT_ACCEPTABLE);

    const answer = await answering(
      () => connection.makeAdtRequest({ method: 'GET', url: '/x', timeout: 0 }),
      rawDocument,
    );

    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.equal(answer.getError().request, undefined);
  });
});

describe('a debugger member whose refusal the connection resolved', () => {
  // No client hands a debugger out: it is built over a session of its own
  // with `AbapDebugger.create`, and traces that connection itself.
  for (const member of ['getVariables', 'getChildVariables'] as const) {
    it(`${member} names the method and the url it sent`, async () => {
      const { connection, sent } = resolving(NOT_ACCEPTABLE);
      const debugger_ = AbapDebugger.create(connection);

      const answer = await debugger_[member](['ME'], {
        headers: headersOf(debugger_, member),
      });

      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assert.equal(sent.length, 1);
      assert.deepEqual(answer.getError().request, {
        method: 'POST',
        url: sent[0].url,
      });
      assert.equal(sent[0].method, 'POST');
      assert.ok(sent[0].url.endsWith(`method=${member}`), sent[0].url);
    });
  }
});

describe('an AMDP data preview whose refusal the connection resolved', () => {
  it('names the POST and the url it sent', async () => {
    const { connection, sent } = resolving(NOT_ACCEPTABLE);
    const debugger_ = AmdpDebugger.create(connection);

    const answer = await debugger_.getDataPreview({
      headers: headersOf(debugger_, 'getDataPreview'),
      sessionId: 'S',
      debuggerId: 'D',
      debuggeeId: 'E',
      variableName: 'LT_ROWS',
    });

    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.equal(sent.length, 1);
    assert.equal(sent[0].method, 'POST');
    assert.deepEqual(answer.getError().request, {
      method: 'POST',
      url: sent[0].url,
    });
    assert.ok(
      sent[0].url.startsWith('/sap/bc/adt/datapreview/amdpdebugger?'),
      sent[0].url,
    );
  });
});

describe('two resolved refusals at once, on one response object', () => {
  it('each failure keeps its own request, answered in reverse order', async () => {
    // The connection hands both requests the same answer object and settles
    // them last first: the request must come from each call, not the object.
    const settle: Array<() => void> = [];
    const connection: IAbapConnection = {
      makeAdtRequest: () =>
        new Promise<IAdtWireResponse>((resolve) => {
          settle.push(() => resolve(NOT_ACCEPTABLE));
        }),
      setSessionType: () => undefined,
      connect: async () => undefined,
      getBaseUrl: async () => 'https://example.test',
      getSessionId: () => 'session',
    } as unknown as IAbapConnection;
    const traced = withRequestTrace(connection);

    const read = answering(
      () =>
        traced.makeAdtRequest({
          method: 'GET',
          url: '/sap/bc/adt/ddic/domains/z_read',
          timeout: 0,
        }),
      rawDocument,
    );
    const write = answering(
      () =>
        traced.makeAdtRequest({
          method: 'PUT',
          url: '/sap/bc/adt/ddic/domains/z_write',
          timeout: 0,
          data: '<x/>',
        }),
      rawDocument,
    );
    await new Promise<void>((resolve) => setImmediate(resolve));
    assert.equal(settle.length, 2);
    settle[1]();
    const second = await write;
    settle[0]();
    const first = await read;

    assert.equal(first.ok, false);
    assert.equal(second.ok, false);
    if (first.ok || second.ok) return;
    assert.deepEqual(first.getError().request, {
      method: 'GET',
      url: '/sap/bc/adt/ddic/domains/z_read',
    });
    assert.deepEqual(second.getError().request, {
      method: 'PUT',
      url: '/sap/bc/adt/ddic/domains/z_write',
    });
    assert.equal(
      'request' in NOT_ACCEPTABLE,
      false,
      'the shared answer object was written on',
    );
  });
});

describe('a batch part SAP refused inside its envelope', () => {
  /** The envelope's answer: the first part `200`, the second `406`. */
  function batchOver() {
    const envelope: IAdtWireResponse = {
      status: 202,
      statusText: 'Accepted',
      headers: {
        'content-type': 'multipart/mixed; boundary="answer"; charset=utf-8',
      },
      data:
        '--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 200 OK\r\nContent-Type: application/xml\r\n\r\n<ok/>\r\n' +
        '--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 406 Not Acceptable\r\nContent-Type: application/xml\r\n\r\n<message>The message content is not acceptable.</message>\r\n' +
        '--answer--\r\n',
    };
    const { connection } = resolving(envelope);
    return new AdtBatchConnection(connection, { endpoint: 'communication' });
  }

  it("rejects the part with that part's method and url", async () => {
    const batch = batchOver();
    const first = batch.makeAdtRequest({
      method: 'GET',
      url: '/sap/bc/adt/ddic/domains/z_first',
      timeout: 0,
    });
    const second = batch
      .makeAdtRequest({
        method: 'PUT',
        url: '/sap/bc/adt/ddic/domains/z_second',
        timeout: 0,
        data: '<x/>',
      })
      .then(
        () => assert.fail('the refused part resolved'),
        (error: unknown) => error,
      );

    await batch.execute();
    assert.equal((await first).status, 200);
    const refusal = (await second) as {
      response?: IAdtWireResponse;
      request?: unknown;
    };
    assert.equal(refusal.response?.status, 406);
    assert.deepEqual(refusal.request, {
      method: 'PUT',
      url: '/sap/bc/adt/ddic/domains/z_second',
    });
  });

  it("reaches the member's failure as its request, with no trace above the batch", async () => {
    const batch = batchOver();
    batch.makeAdtRequest({ method: 'GET', url: '/first', timeout: 0 });
    const pending = answering(
      () =>
        batch.makeAdtRequest({
          method: 'POST',
          url: '/sap/bc/adt/ddic/domains',
          timeout: 0,
          data: '<x/>',
        }),
      rawDocument,
    );

    await batch.execute();
    const answer = await pending;
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.deepEqual(answer.getError().request, {
      method: 'POST',
      url: '/sap/bc/adt/ddic/domains',
    });
  });
});
