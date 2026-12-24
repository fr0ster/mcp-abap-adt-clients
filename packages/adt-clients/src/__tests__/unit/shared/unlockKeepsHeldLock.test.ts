/**
 * Every lockable handler answers a LOCK SAP granted (a 2xx carrying a handle)
 * as success without asking the caller's `analyse` — SAP builds the handle only
 * from an enqueue entry it holds (ERRATA, "A lock handle means SAP holds the
 * lock") — and records it in the client's registry; it keeps the entry when
 * SAP does not confirm the UNLOCK as a release, and drops it when SAP does.
 * The registry records SAP's state, never the caller's verdict.
 *
 * A refused UNLOCK (a 403 the connection rejects with, or a 500 it resolves)
 * may leave the lock held; the registry is what `unlockAll` releases from, so
 * the entry stays until an UNLOCK answered with a 2xx. One request either way:
 * the handler sends no second UNLOCK of its own.
 *
 * Driven over the capability manifest's lockable entries, so a new lockable
 * handler is covered as soon as the manifest names it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../clients/AdtClientVariants';
import {
  arrayContaining,
  assertCompare,
  assertEqual,
  assertLength,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { createLibraryLogger } from '../../helpers/testLogger';
import { bodyFor, invoke, wireUrl } from '../capabilities/behaviourGuard';
import { HANDLERS, type HandlerEntry } from '../capabilities/manifest';

const LOCKABLE = Object.entries(HANDLERS as Record<string, HandlerEntry>)
  .filter(([, entry]) => entry.capabilities.includes('lockable'))
  .map(([name]) => name)
  .sort();

type UnlockAnswer = 'released' | 'rejected 403' | 'resolved 500';

/** A client whose UNLOCK answers as `unlock` says, and every other request 200. */
function clientAnswering(unlock: UnlockAnswer) {
  const unlocks: string[] = [];
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => undefined,
    makeAdtRequest: async (req: {
      url: string;
      method: string;
      params?: Record<string, unknown>;
    }) => {
      const url = wireUrl(req);
      const body = bodyFor(url, '');
      if (url.includes('_action=UNLOCK')) {
        unlocks.push(url);
        if (unlock === 'rejected 403') {
          throw {
            message: 'Request failed with status code 403',
            response: {
              status: 403,
              statusText: 'Forbidden',
              headers: {},
              data: '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceNoAccess"/><message lang="EN">refused</message></exc:exception>',
            },
          };
        }
        if (unlock === 'resolved 500') {
          return {
            status: 500,
            statusText: 'Internal Server Error',
            headers: {},
            data: '',
          } as IAdtWireResponse;
        }
      }
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: body,
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  const client = new AdtClientOnPrem(connection, createLibraryLogger());
  return { client, unlocks };
}

describe('an UNLOCK SAP does not confirm keeps the lock in the registry', () => {
  it('finds the lockable handlers', () => {
    assertCompare(LOCKABLE.length, '>', 20);
    // The include and the service binding record their locks too.
    assertEqual(LOCKABLE, arrayContaining(['include', 'serviceBinding']));
  });

  each(describe, LOCKABLE)('%s', (name) => {
    const entry = (HANDLERS as Record<string, HandlerEntry>)[name];
    if (!entry) throw new Error(`no manifest entry ${name}`);

    each<UnlockAnswer>(it, ['rejected 403', 'resolved 500'])(
      'keeps the lock after an UNLOCK %s, with one UNLOCK sent',
      async (answer) => {
        const { client, unlocks } = clientAnswering(answer);
        const handler = entry.factory(client) as Record<string, unknown>;
        await invoke(handler, 'lock', entry.config);
        assertLength(client.pendingLocks, 1);
        await invoke(handler, 'unlock', entry.config);
        assertLength(unlocks, 1);
        assertLength(client.pendingLocks, 1);
      },
    );

    it("answers a LOCK SAP granted (2xx with a handle) as success, without asking the caller's analyse, and records it", async () => {
      const { client } = clientAnswering('released');
      const handler = entry.factory(client) as Record<string, unknown>;
      const lock = handler.lock as (
        config: unknown,
        options: { analyse: unknown },
      ) => Promise<{ ok: boolean }>;
      let asked = 0;
      const analyse = () => {
        asked += 1;
        throw new Error("a granted lock is not the caller's to judge");
      };
      const answer = await lock.call(handler, entry.config, { analyse });
      assert.equal(answer.ok, true);
      assert.equal(asked, 0);
      assertLength(client.pendingLocks, 1);
    });

    it('drops the lock after an UNLOCK SAP answered 200', async () => {
      const { client } = clientAnswering('released');
      const handler = entry.factory(client) as Record<string, unknown>;
      await invoke(handler, 'lock', entry.config);
      assertLength(client.pendingLocks, 1);
      await invoke(handler, 'unlock', entry.config);
      assertLength(client.pendingLocks, 0);
    });
  });
});

/**
 * A message's two locks (C7 of #304): the message's own (`lockMessage`,
 * released by `unlockMessages`) and its class's for the save
 * (`lockClassForMessage`, released by the class's `unlock`). Each is recorded
 * on SAP's 2xx with a handle and leaves the registry only on SAP's 2xx for its
 * release.
 */
describe("a message's locks follow SAP's answers in the registry", () => {
  const message = { className: 'ZGUARD_MSG', msgno: '001' };

  each<UnlockAnswer>(it, ['rejected 403', 'resolved 500'])(
    'keeps the message lock after an unlockMessages %s',
    async (answer) => {
      const { client } = clientAnswering(answer);
      const handler = client.getMessageClassMessage();
      await handler.lockMessage(message);
      assertLength(client.pendingLocks, 1);
      await handler.unlockMessages(message);
      assertLength(client.pendingLocks, 1);
    },
  );

  it('drops the message lock after an unlockMessages SAP answered 200', async () => {
    const { client } = clientAnswering('released');
    const handler = client.getMessageClassMessage();
    await handler.lockMessage(message);
    assertLength(client.pendingLocks, 1);
    await handler.unlockMessages(message);
    assertLength(client.pendingLocks, 0);
  });

  each<UnlockAnswer>(it, ['rejected 403', 'resolved 500'])(
    "keeps the class's lock for the save after the class's unlock %s",
    async (answer) => {
      const { client } = clientAnswering(answer);
      const locked = await client
        .getMessageClassMessage()
        .lockClassForMessage(message);
      assertLength(client.pendingLocks, 1);
      const handle = locked.ok ? locked.getResult().value : '';
      await client
        .getMessageClass()
        .unlock({ name: message.className }, handle);
      assertLength(client.pendingLocks, 1);
    },
  );

  it("drops the class's lock for the save after the class's unlock SAP answered 200", async () => {
    const { client } = clientAnswering('released');
    const locked = await client
      .getMessageClassMessage()
      .lockClassForMessage(message);
    assertLength(client.pendingLocks, 1);
    const handle = locked.ok ? locked.getResult().value : '';
    await client.getMessageClass().unlock({ name: message.className }, handle);
    assertLength(client.pendingLocks, 0);
  });

  each(it, ['lockMessage', 'lockClassForMessage'] as const)(
    "%s answers a lock SAP granted as success without asking the caller's analyse",
    async (member) => {
      const { client } = clientAnswering('released');
      let asked = 0;
      const answer = await client.getMessageClassMessage()[member](message, {
        analyse: () => {
          asked += 1;
          throw new Error("a granted lock is not the caller's to judge");
        },
      });
      assert.equal(answer.ok, true);
      assert.equal(asked, 0);
      assertLength(client.pendingLocks, 1);
    },
  );
});
