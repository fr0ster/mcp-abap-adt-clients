/**
 * Each of the seven module-mock helpers (spec §6.4) replaces exactly the
 * module the moved tests replaced: after it, a `require` of that module by
 * its own path answers the replacement.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';
import { mockAdtUtils } from '../../helpers/moduleMocks/adtUtils';
import { mockLockReleased } from '../../helpers/moduleMocks/lockReleased';
import { mockSessionConfig } from '../../helpers/moduleMocks/sessionConfig';
import { mockSharedSession } from '../../helpers/moduleMocks/sharedSession';
import { mockTestHelper } from '../../helpers/moduleMocks/testHelper';
import { mockTestLogger } from '../../helpers/moduleMocks/testLogger';

const marker = () => 'replaced';
const cases: Array<
  [string, (r: object, o?: { keepReal?: boolean }) => unknown, string, string]
> = [
  [
    'adtHeaders',
    mockAdtHeaders,
    '../../helpers/adtHeaders',
    'integrationHeadersOf',
  ],
  ['adtUtils', mockAdtUtils, '../../../core/shared/AdtUtils', 'AdtUtils'],
  [
    'lockReleased',
    mockLockReleased,
    '../../helpers/lockReleased',
    'expectLockReleased',
  ],
  [
    'sessionConfig',
    mockSessionConfig,
    '../../helpers/sessionConfig',
    'createTestConnection',
  ],
  [
    'sharedSession',
    mockSharedSession,
    '../../helpers/sharedSession',
    'readSessionMaterial',
  ],
  [
    'testHelper',
    mockTestHelper,
    '../../helpers/test-helper',
    'getEnvironmentConfig',
  ],
  [
    'testLogger',
    mockTestLogger,
    '../../helpers/testLogger',
    'createRunIntegrityLogger',
  ],
];

for (const [, mockIt, , member] of cases)
  mockIt({ [member]: marker }, { keepReal: true });

describe('the module-mock helpers', () => {
  for (const [name, , target, member] of cases) {
    it(`${name} replaces ${member} of ${target}`, () => {
      const loaded = require(target) as Record<string, unknown>;
      assert.equal(loaded[member], marker);
    });
  }
});
