/**
 * Whether the lock-release check is made is the system's configuration,
 * `environment.verify_lock_released`. Off, nothing is sent — no second
 * session is opened — and the run logs a line naming the key. Missing, the
 * check refuses before anything is sent. On, the second session is opened
 * (and a refused LOCK fails, as lockReleased.test.ts proves).
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  assertCalledTimes,
  assertMatch,
  assertNotCalled,
  assertRejects,
} from '../../helpers/assertions';
import { clearMock, mockFn } from '../../helpers/mockFn';
import { mockSessionConfig } from '../../helpers/moduleMocks/sessionConfig';
import { mockTestHelper } from '../../helpers/moduleMocks/testHelper';
import { mockTestLogger } from '../../helpers/moduleMocks/testLogger';

// The modules the code under test must see replaced, before it loads.
mockTestHelper(
  {
    getEnvironmentConfig: () => mockEnvironment,
  },
  { keepReal: true },
);
mockSessionConfig(
  {
    createTestConnection: async () => {
      opened();
      throw new Error('a second session was opened');
    },
  },
  { keepReal: true },
);
mockTestLogger(
  {
    createRunIntegrityLogger: () => ({
      info: (line: string) => said.push(line),
      debug() {},
      warn() {},
      error() {},
    }),
  },
  { keepReal: true },
);

let mockEnvironment: Record<string, unknown> = {};
const opened = mockFn();
const said: string[] = [];

import { expectLockReleased } from '../../helpers/lockReleased';

const openHandler = mockFn();

beforeEach(() => {
  clearMock(opened);
  clearMock(openHandler);
  said.length = 0;
});

describe('expectLockReleased follows the configuration', () => {
  it('off: opens no session, sends nothing, and says so naming the key', async () => {
    mockEnvironment = { verify_lock_released: false };
    assert.equal(
      await expectLockReleased(openHandler, {}, 'class ZX'),
      undefined,
    );
    assertNotCalled(opened);
    assertNotCalled(openHandler);
    assertMatch(
      said.join('\n'),
      /class ZX: lock-release check not made — environment\.verify_lock_released is false/,
    );
  });

  it('on: opens the second session', async () => {
    mockEnvironment = { verify_lock_released: true };
    await assertRejects(
      expectLockReleased(openHandler, {}, 'class ZX'),
      'a second session was opened',
    );
    assertCalledTimes(opened, 1);
  });

  it('missing: refuses before anything is sent', async () => {
    mockEnvironment = {};
    await assertRejects(
      expectLockReleased(openHandler, {}, 'class ZX'),
      /environment\.verify_lock_released is not set/,
    );
    assertNotCalled(opened);
  });
});
