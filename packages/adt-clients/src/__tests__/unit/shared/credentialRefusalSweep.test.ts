/**
 * A credential refusal SAP was never asked about, through every place in this
 * library that catches what a request threw.
 *
 * `answering` rethrows the connection's `AuthRefusedError` as the same object
 * (`credentialRefusals.test.ts`). These pin the rest: no chain, lock registry,
 * batch or wrapper converts, wraps, swallows or writes onto it, and cleanup
 * that must run still runs.
 *
 * The connection's own class is used, not a copy.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import { AuthRefusedError } from '@mcp-abap-adt/connection';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtBatchConnection } from '../../../batch';
import { AdtClient } from '../../../clients/AdtClient';
import { AdtClass } from '../../../core/class/AdtClass';
import { classDocuments } from '../../../core/class/types';
import { AdtMessageClassMessage } from '../../../core/messageClass/AdtMessageClassMessage';
import { messageDocuments } from '../../../core/messageClass/types';
import { chain } from '../../../core/shared/chain';
import { LockRegistry } from '../../../core/shared/LockRegistry';
import {
  answering,
  failed,
  isUnansweredCredentialRefusal,
} from '../../../utils/adtResponse';
import { fetchDiscoveryEndpoints } from '../../../utils/discoveryEndpoints';
import { noopLogger } from '../../../utils/noopLogger';
import { withRequestTrace } from '../../../utils/requestTrace';
import { rawDocument } from '../../../utils/resultStrategy';
import {
  getSystemInformation,
  isModernAdtSystem,
} from '../../../utils/systemInfo';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertCalledTimes,
  assertCalledWith,
  assertContains,
  assertEqual,
  assertLength,
  assertNotCalled,
  rejectionOf,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn, once } from '../../helpers/mockFn';

/** A refusal the provider raised before SAP was asked. */
function refused(): AuthRefusedError {
  return new AuthRefusedError(
    {} as never,
    'request',
    new Error('the provider gave up'),
  );
}

/** The own property names of a value, to show nothing was written onto it. */
function ownKeys(value: object): string[] {
  return Reflect.ownKeys(value).map(String).sort();
}

function logger(): ILogger & { warn: Mock<(...args: any[]) => any> } {
  return {
    info: mockFn(),
    warn: mockFn(),
    error: mockFn(),
    debug: mockFn(),
  } as unknown as ILogger & { warn: Mock<(...args: any[]) => any> };
}

const LOCK = (h: string) =>
  `<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>${h}</LOCK_HANDLE></DATA></asx:values></asx:abap>`;
const CLASS_XML = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="ZP"/><mc:messages mc:msgno="001" mc:msgtext="T1"/></mc:messageClass>`;

/** A message-class connection whose request matching `refuseAt` is refused. */
function messageClassConnection(
  refuseAt: (o: { method: string; url: string }) => boolean,
  thrown: unknown,
) {
  const calls: string[] = [];
  const connection = {
    setSessionType: () => {},
    makeAdtRequest: async (o: { method: string; url: string }) => {
      calls.push(`${o.method} ${o.url}`);
      if (refuseAt(o)) throw thrown;
      if (String(o.url).includes('_action=LOCK'))
        return { data: LOCK('H'), status: 200, headers: {} };
      if (o.method === 'GET')
        return { data: CLASS_XML, status: 200, headers: {} };
      return { data: '', status: 200, headers: {} };
    },
  } as unknown as IAbapConnection;
  return { connection, calls };
}

describe('a message-class message member (C7 of #304: one request each)', () => {
  const message = (connection: IAbapConnection) =>
    new AdtMessageClassMessage(connection, {
      logger: noopLogger,
      results: messageDocuments,
    });

  it('the write rejects with the same object when the PUT is refused', async () => {
    const thrown = refused();
    const keys = ownKeys(thrown);
    const { connection, calls } = messageClassConnection(
      (o) => o.method === 'PUT',
      thrown,
    );
    const m = message(connection);
    assert.equal(
      await rejectionOf(
        m.update(
          { className: 'ZT', msgno: '001', msgtext: 'NEW' },
          {
            headers: headersOf(m, 'update'),
            classDocument: CLASS_XML,
            classLockHandle: 'H',
            messageLockHandle: 'H',
          },
        ),
      ),
      thrown,
    );
    assertLength(calls, 1);
    assertEqual(ownKeys(thrown), keys);
  });

  it('the class-for-message lock rejects with the same object when it is refused', async () => {
    const thrown = refused();
    const { connection, calls } = messageClassConnection(
      (o) => o.url.includes('onSave=X'),
      thrown,
    );
    assert.equal(
      await rejectionOf(
        message(connection).lockClassForMessage({
          className: 'ZT',
          msgno: '001',
        }),
      ),
      thrown,
    );
    assertLength(calls, 1);
  });
});

describe('a class create', () => {
  it('rejects with the same object when the POST is refused', async () => {
    const thrown = refused();
    const connection = {
      setSessionType: () => {},
      makeAdtRequest: async () => {
        throw thrown;
      },
    } as unknown as IAbapConnection;

    assert.equal(
      await rejectionOf(
        new AdtClass(connection, {
          logger: noopLogger,
          results: classDocuments,
        }).create(
          {
            className: 'ZCL_T',
            packageName: 'ZP',
            description: 'd',
          },
          {
            headers: headersOf(
              new AdtClass(connection, {
                logger: noopLogger,
                results: classDocuments,
              }),
              'create',
            ),
          },
        ),
      ),
      thrown,
    );
  });
});

describe('chain', () => {
  it('runs cleanup and rollback, then rejects with the same object, the rollback logged', async () => {
    const log = logger();
    const thrown = refused();
    const keys = ownKeys(thrown);
    const order: string[] = [];

    assert.equal(
      await rejectionOf(
        chain(log, async ({ step, onScopeEnd, onFailure }) => {
          onFailure(async () => {
            order.push('rollback');
            throw new Error('delete refused');
          });
          onScopeEnd(async () => {
            order.push('unlock');
          });
          await step(
            answering(async () => {
              throw thrown;
            }, rawDocument),
          );
        }),
      ),
      thrown,
    );

    assertEqual(order, ['unlock', 'rollback']);
    assertEqual(ownKeys(thrown), keys);
    assertCalledWith(
      log.warn,
      'rollback did not complete before the credential refusal',
      { error: 'delete refused' },
    );
  });

  it('rejects with the refusal a cleanup met on a chain that succeeded', async () => {
    const thrown = refused();
    const cleaned: string[] = [];

    assert.equal(
      await rejectionOf(
        chain(logger(), async ({ onScopeEnd }) => {
          onScopeEnd(async () => {
            cleaned.push('stateless');
          });
          onScopeEnd(async () => {
            throw thrown;
          });
          return 'saved';
        }),
      ),
      thrown,
    );

    // The refusal ends nothing early: every cleanup still ran.
    assertEqual(cleaned, ['stateless']);
  });

  it('rejects with the refusal a cleanup met on a chain that failed, the failure logged', async () => {
    const log = logger();
    const thrown = refused();

    assert.equal(
      await rejectionOf(
        chain(log, async ({ step, onScopeEnd }) => {
          onScopeEnd(async () => {
            throw thrown;
          });
          await step(
            Promise.resolve(
              failed<string>({ origin: 'refusal', message: 'SAP said no' }),
            ),
          );
        }),
      ),
      thrown,
    );

    assertCalledWith(
      log.warn,
      'chain failed before a cleanup met a credential refusal',
      { error: 'SAP said no' },
    );
  });

  it('still answers a cleanup failure that is not a refusal as before', async () => {
    const answer: IAdtResponse<string> = await chain(
      logger(),
      async ({ onScopeEnd }) => {
        onScopeEnd(async () => {
          throw new Error('unlock failed');
        });
        return 'saved';
      },
    );

    assert.equal(answer.ok, true);
  });
});

describe('the lock registry', () => {
  it('stops at the refusal, keeps what was not released, and restores the session', async () => {
    const thrown = refused();
    const sessions: string[] = [];
    const registry = new LockRegistry({
      setSessionType: (t) => sessions.push(t),
    });
    const third = mockFn(async () => undefined);
    registry.track('A', async () => undefined);
    registry.track('B', async () => {
      throw thrown;
    });
    registry.track('C', third);

    assert.equal(await rejectionOf(registry.unlockAll()), thrown);

    assertNotCalled(third);
    assertEqual(registry.pending, ['B', 'C']);
    assertEqual(sessions, ['stateful', 'stateless']);
  });

  it('still returns an ordinary unlock failure as a failure', async () => {
    const registry = new LockRegistry();
    const error = new Error('unlock failed');
    registry.track('A', async () => {
      throw error;
    });

    assertEqual(await registry.unlockAll(), [{ key: 'A', error }]);
  });
});

describe('the request trace', () => {
  it('writes nothing onto a refusal, and rethrows it as it came', async () => {
    const thrown = refused();
    const keys = ownKeys(thrown);
    const connection = withRequestTrace({
      makeAdtRequest: async () => {
        throw thrown;
      },
    } as unknown as IAbapConnection);

    assert.equal(
      await rejectionOf(
        connection.makeAdtRequest({ method: 'GET', url: '/x', timeout: 0 }),
      ),
      thrown,
    );
    assertEqual(ownKeys(thrown), keys);
  });

  it('still traces an ordinary failure', async () => {
    const error = new Error('Request failed with status code 500');
    const connection = withRequestTrace({
      makeAdtRequest: async () => {
        throw error;
      },
    } as unknown as IAbapConnection);

    assert.equal(
      await rejectionOf(
        connection.makeAdtRequest({ method: 'GET', url: '/x', timeout: 0 }),
      ),
      error,
    );
    assertEqual((error as { request?: unknown }).request, {
      method: 'GET',
      url: '/x',
    });
  });
});

describe('catches that already let it through', () => {
  const refusing = (thrown: unknown) =>
    ({
      setSessionType: () => {},
      getBaseUrl: async () => '',
      makeAdtRequest: async () => {
        throw thrown;
      },
    }) as unknown as IAbapConnection;

  each(it, [
    ['discovery', (c: IAbapConnection) => fetchDiscoveryEndpoints(c)],
    ['system information', (c: IAbapConnection) => getSystemInformation(c)],
    ['modern ADT probe', (c: IAbapConnection) => isModernAdtSystem(c)],
  ])('%s rejects with the same object', async (_, run) => {
    const thrown = refused();
    assert.equal(await rejectionOf(run(refusing(thrown))), thrown);
  });
});

describe('a batch whose envelope is refused before SAP', () => {
  function batchFixture(thrown: unknown) {
    const send = mockFn(
      async (_request: unknown): Promise<IAdtWireResponse> => {
        throw thrown;
      },
    );
    const connection = {
      makeAdtRequest: send,
      setSessionType: mockFn(),
      connect: mockFn(),
      getBaseUrl: async () => 'https://example.test',
      getSessionId: () => 'session',
    } as unknown as IAbapConnection;
    return {
      batch: new AdtBatchConnection(connection, { endpoint: 'communication' }),
      send,
    };
  }
  const req = { method: 'POST', url: '/test', timeout: 0 };

  it('rejects every part, sent, unsent or recorded while settling, with the same object', async () => {
    const thrown = refused();
    const { batch, send } = batchFixture(thrown);
    batch.setSessionType('stateful');
    const locked = batch
      .makeAdtRequest({ ...req, url: '/test?_action=LOCK' })
      .catch((e) => e);
    const unsent = batch.makeAdtRequest(req).catch((e) => e);
    let late: Promise<unknown> | undefined;
    once(send, async () => {
      late = batch.makeAdtRequest(req).catch((e) => e);
      throw thrown;
    });

    assert.equal(await rejectionOf(batch.execute()), thrown);

    assert.equal(await locked, thrown);
    assert.equal(await unsent, thrown);
    assert.equal(await late, thrown);
    assertCalledTimes(send, 1);
    assert.equal(isUnansweredCredentialRefusal(thrown), true);
  });

  it('a member through answering rejects, not ok:false', async () => {
    const thrown = refused();
    const { batch, send } = batchFixture(thrown);
    const domain = new AdtClient(batch).getDomain();
    // Expectations attached before the trigger, so no rejection is unhandled.
    const first = (async () =>
      assert.equal(
        await rejectionOf(domain.readMetadata({ domainName: 'Z_FIRST' })),
        thrown,
      ))();
    let second: Promise<void> | undefined;
    once(send, async () => {
      second = (async () =>
        assert.equal(
          await rejectionOf(domain.readMetadata({ domainName: 'Z_SECOND' })),
          thrown,
        ))();
      throw thrown;
    });

    assert.equal(await rejectionOf(batch.execute()), thrown);
    await first;
    assert.notEqual(second, undefined);
    await second;
  });

  it('keeps the "not sent" wrapper for any other envelope failure', async () => {
    const failure = new Error('offline');
    const { batch } = batchFixture(failure);
    batch.setSessionType('stateful');
    const locked = batch
      .makeAdtRequest({ ...req, url: '/test?_action=LOCK' })
      .catch((e) => e);
    const unsent = batch.makeAdtRequest(req).catch((e) => e);

    assert.equal(await rejectionOf(batch.execute()), failure);
    assert.equal(await locked, failure);
    assertContains((await unsent).message, 'not sent');
  });
});
