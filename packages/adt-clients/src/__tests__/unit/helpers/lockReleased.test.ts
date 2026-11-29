import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import {
  assertCalled,
  assertCalledTimes,
  assertContains,
  assertLength,
  assertNotCalled,
  assertRejects,
  assertRejectsNotThrow,
  assertThrows,
} from '../../helpers/assertions';
import { useFakeTimers, useRealTimers } from '../../helpers/fakeTime';
import { mockFn } from '../../helpers/mockFn';
/**
 * The lock-release check, without a system.
 *
 * What it must get right is small and easy to get wrong: a refused LOCK from
 * the second session fails with SAP's own sentence, a granted one is released
 * again, and the second session is closed whatever happened — a trial ABAP Cloud account grants
 * two, and a check that leaked its session would take the run's last one.
 *
 * The refusal is the recorded one (`corpus/adt/answers/refusal-lock-held-by-other`),
 * answered through a real `AdtClass` on a fake connection, so the text asserted
 * is what `analyseException` reads out of SAP's document.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../clients/AdtClient';
import { AdtClass } from '../../../core/class/AdtClass';
import { classDocuments } from '../../../core/class/types';
import { AdtDomain } from '../../../core/domain/AdtDomain';
import { domainDocuments } from '../../../core/domain/types';
import {
  factoryOf,
  type IVerifierSession,
  lockReleaseCheckEnabled,
  verifyLockReleased,
} from '../../helpers/lockReleased';
import { sourceDirOf } from '../../helpers/packagePaths';
import { sessionToJoin } from '../../helpers/sessionConfig';

const CORPUS = path.resolve(
  sourceDirOf(__dirname),
  '../../../../corpus/adt/answers',
);
const HELD_BODY = fs.readFileSync(
  path.join(CORPUS, 'refusal-lock-held-by-other--01-lock.body.xml'),
  'utf8',
);

const exception = (text: string) =>
  '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
  '<namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/>' +
  `<message lang="EN">${text}</message></exc:exception>`;
const MISSING_BODY = exception('CLASS ZCL_LOCKREL_UNIT does not exist');
const FORBIDDEN_BODY = exception('No authorization for S_DEVELOP');

const LOCK_XML =
  '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA>' +
  '<LOCK_HANDLE>HANDLE123</LOCK_HANDLE></DATA></asx:values></asx:abap>';

type Answer = 'granted' | 'held' | 'throws' | 'missing' | 'forbidden';

/** A connection answering LOCK as told, recording every request it sees. */
function fakeConnection(
  lock: Answer,
  unlockStatus = 200,
  missingTimes = Number.POSITIVE_INFINITY,
) {
  let missingSeen = 0;
  const calls: Array<{ method?: string; url: string }> = [];
  const conn = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (req: { method?: string; url: string }) => {
      calls.push({ method: req.method, url: String(req.url) });
      if (String(req.url).includes('_action=LOCK')) {
        if (lock === 'throws') throw new TypeError('socket hang up');
        if (lock === 'missing' && missingSeen < missingTimes) {
          missingSeen += 1;
          throw {
            message: 'Request failed with status code 404',
            response: {
              status: 404,
              statusText: 'Not Found',
              headers: { 'content-type': 'application/xml' },
              data: MISSING_BODY,
            } as IAdtWireResponse,
          };
        }
        if (lock === 'forbidden') {
          throw {
            message: 'Request failed with status code 403',
            response: {
              status: 403,
              statusText: 'Forbidden',
              headers: { 'content-type': 'application/xml' },
              data: FORBIDDEN_BODY,
            } as IAdtWireResponse,
          };
        }
        if (lock === 'held') {
          throw {
            message: 'Request failed with status code 403',
            response: {
              status: 403,
              statusText: 'Forbidden',
              headers: { 'content-type': 'application/xml' },
              data: HELD_BODY,
            } as IAdtWireResponse,
          };
        }
        return { status: 200, headers: {}, data: LOCK_XML };
      }
      if (String(req.url).includes('_action=UNLOCK') && unlockStatus >= 400) {
        throw {
          message: `Request failed with status code ${unlockStatus}`,
          response: { status: unlockStatus, headers: {}, data: '' },
        };
      }
      return { status: 200, headers: {}, data: '' };
    }),
  };
  return { conn: conn as unknown as IAbapConnection, calls };
}

/** A session opener whose close is observable. */
function fakeSession() {
  const close = mockFn(async () => {});
  const open = mockFn(
    async (): Promise<IVerifierSession> => ({
      client: {} as AdtClient,
      close,
    }),
  );
  return { open, close };
}

const config = { className: 'ZCL_LOCKREL_UNIT' };

describe('verifyLockReleased', () => {
  it('fails with SAP’s sentence when the second session is refused the lock', async () => {
    const { conn, calls } = fakeConnection('held');
    const { open, close } = fakeSession();

    const check = verifyLockReleased(
      open,
      () => new AdtClass(conn, { results: classDocuments }),
      config,
      'class ZCL_LOCKREL_UNIT',
    );

    await assertRejects(
      check,
      /class ZCL_LOCKREL_UNIT: the previous UNLOCK did not release the lock/,
    );
    await assertRejects(check, /HTTP 403/);
    await assertRejects(
      check,
      /User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01/,
    );
    await assertRejects(check, /\[EU\/510\]/);
    // Refused: there is no handle, so nothing was unlocked.
    assert.equal(
      calls.some((c) => c.url.includes('_action=UNLOCK')),
      false,
    );
    assertCalledTimes(close, 1);
  });

  it('releases a granted lock and closes the session', async () => {
    const { conn, calls } = fakeConnection('granted');
    const { open, close } = fakeSession();

    await verifyLockReleased(
      open,
      () => new AdtClass(conn, { results: classDocuments }),
      config,
      'class ZCL_LOCKREL_UNIT',
    );

    const unlock = calls.find((c) => c.url.includes('_action=UNLOCK'));
    assertContains(unlock?.url, 'lockHandle=HANDLE123');
    assertCalledTimes(close, 1);
  });

  it('fails when the verifying session cannot release what it took', async () => {
    const { conn } = fakeConnection('granted', 500);
    const { open, close } = fakeSession();

    await assertRejects(
      verifyLockReleased(
        open,
        () => new AdtClass(conn, { results: classDocuments }),
        config,
        'class X',
      ),
      /took the lock but could not release it \(HTTP 500\)/,
    );
    assertCalledTimes(close, 1);
  });

  it('closes the session when the lock itself throws', async () => {
    const { open, close } = fakeSession();
    const exploding = {
      lock: mockFn(async () => {
        throw new Error('defect in the handler');
      }),
      unlock: mockFn(),
    };

    await assertRejects(
      verifyLockReleased(open, () => exploding as any, config, 'class X'),
      'defect in the handler',
    );
    assertNotCalled(exploding.unlock);
    assertCalledTimes(close, 1);
  });

  it('closes the session when the connection fails under the lock', async () => {
    const { conn } = fakeConnection('throws');
    const { open, close } = fakeSession();

    await assertRejects(
      verifyLockReleased(
        open,
        () => new AdtClass(conn, { results: classDocuments }),
        config,
        'class X',
      ),
      /socket hang up/,
    );
    assertCalledTimes(close, 1);
  });

  it('reports the finding, not a failing close', async () => {
    const { conn } = fakeConnection('held');
    const close = mockFn(async () => {
      throw new Error('logoff failed');
    });
    const warn = mockFn();

    await assertRejects(
      verifyLockReleased(
        async () => ({ client: {} as AdtClient, close }),
        () => new AdtClass(conn, { results: classDocuments }),
        config,
        'class X',
        { warn } as any,
      ),
      /did not release the lock/,
    );
    assertCalledTimes(close, 1);
    assertCalled(warn);
  });
});

describe('lockReleaseCheckEnabled', () => {
  it('answers what the configuration states', () => {
    assert.equal(lockReleaseCheckEnabled({ verify_lock_released: true }), true);
    assert.equal(
      lockReleaseCheckEnabled({ verify_lock_released: false }),
      false,
    );
  });

  it('refuses a configuration that does not state it, naming the key', () => {
    assertThrows(
      () => lockReleaseCheckEnabled({}),
      /environment\.verify_lock_released is not set/,
    );
    assertThrows(
      () => lockReleaseCheckEnabled({ verify_lock_released: 'false' }),
      /environment\.verify_lock_released is not set/,
    );
  });

  it('reads no environment variable', () => {
    process.env.VERIFY_LOCK_RELEASED = 'false';
    try {
      assert.equal(
        lockReleaseCheckEnabled({ verify_lock_released: true }),
        true,
      );
    } finally {
      delete process.env.VERIFY_LOCK_RELEASED;
    }
  });
});

describe('factoryOf', () => {
  it('names the client factory that builds the same class of handler', () => {
    const { conn } = fakeConnection('granted');
    class FakeClient {
      getUtils() {
        return {};
      }
      getClass() {
        return new AdtClass(conn, { results: classDocuments });
      }
      getDomain() {
        return new AdtDomain(conn, { results: domainDocuments });
      }
      getNeedsArgument(_x: string) {
        return new AdtDomain(conn, { results: domainDocuments });
      }
    }
    const client = new FakeClient();
    assert.equal(
      factoryOf(client, new AdtDomain(conn, { results: domainDocuments })),
      'getDomain',
    );
    assert.equal(
      factoryOf(client, new AdtClass(conn, { results: classDocuments })),
      'getClass',
    );
    assert.equal(factoryOf(client, { constructor: Map }), undefined);
  });

  it('on the real client, a class include resolves to its own factory — whose lock is the class’s', () => {
    const { conn } = fakeConnection('granted');
    const client = new AdtClient(conn);
    assert.equal(
      factoryOf(client, client.getLocalTestClass()),
      'getLocalTestClass',
    );
    assert.equal(factoryOf(client, client.getClass()), 'getClass');
    assert.equal(
      factoryOf(client, client.getMessageClass()),
      'getMessageClass',
    );
    assert.equal(factoryOf(client, client.getInclude()), 'getInclude');
    assertContains(
      ['getServiceBinding', 'getService'],
      factoryOf(client, client.getServiceBinding()),
    );
  });
});

describe('sessionToJoin', () => {
  const saved = process.env.PER_FILE_SESSION;
  afterEach(() => {
    if (saved === undefined) delete process.env.PER_FILE_SESSION;
    else process.env.PER_FILE_SESSION = saved;
  });
  const material = { cookies: 'SAP_SESSIONID_X=1', csrf: 't', id: 'c' };

  it('an own session adopts nothing — the run’s material is not even read', () => {
    delete process.env.PER_FILE_SESSION;
    const read = mockFn(() => material);
    assert.equal(sessionToJoin({ ownSession: true }, read), null);
    assertNotCalled(read);
  });

  it('by default joins the session the run published', () => {
    delete process.env.PER_FILE_SESSION;
    const read = mockFn(() => material);
    assert.equal(sessionToJoin({}, read), material);
    assert.equal(sessionToJoin(undefined, read), material);
  });

  it('PER_FILE_SESSION=1 still opens its own', () => {
    process.env.PER_FILE_SESSION = '1';
    const read = mockFn(() => material);
    assert.equal(sessionToJoin({}, read), null);
    assertNotCalled(read);
  });
});

describe('verifyLockReleased — answers that are not a held lock', () => {
  beforeEach(() => useFakeTimers());
  afterEach(() => useRealTimers());

  // Measured on an ABAP Cloud system: a class created seconds before answered a
  // second session's LOCK with 404 "does not exist", and the same test passed
  // alone. That is not a held lock — but it is a refused LOCK, so the check
  // cannot judge, and a check that cannot judge fails.
  it('fails as inconclusive on a 404, without retrying it away', async () => {
    const { conn, calls } = fakeConnection('missing', 200, 2);
    const { open, close } = fakeSession();

    const check = verifyLockReleased(
      open,
      () => new AdtClass(conn, { results: classDocuments }),
      config,
      'class ZCL_LOCKREL_UNIT',
    );
    await assertRejects(
      check,
      /inconclusive.*not visible.*HTTP 404.*does not exist/,
    );
    await assertRejectsNotThrow(check, /did not release the lock/);
    const locks = calls.filter((c) => c.url.includes('_action=LOCK'));
    assertLength(locks, 1);
    assertCalledTimes(close, 1);
  });

  it('does not call a refusal for another reason a held lock', async () => {
    const { conn } = fakeConnection('forbidden');
    const { open, close } = fakeSession();

    const check = verifyLockReleased(
      open,
      () => new AdtClass(conn, { results: classDocuments }),
      config,
      'x',
    );
    await assertRejects(check, /could not be made/);
    await assertRejectsNotThrow(check, /did not release the lock/);
    await assertRejects(check, /S_DEVELOP/);
    assertCalledTimes(close, 1);
  });
});
