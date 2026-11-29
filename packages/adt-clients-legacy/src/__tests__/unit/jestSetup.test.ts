/**
 * Every suite of this package runs with the legacy registrations and the
 * legacy test configuration in place, with no import of its own: the runner
 * loads `legacySetup.ts` in every test file's process (tools/run-tests.mjs),
 * as Jest's configurations did until the live move. Without it
 * `integrationHeadersOf` would answer `AdtFunctionIncludeLegacy.create` with
 * the root class's v2 pair, which 7.40 refuses.
 *
 * This file imports neither `legacyRegistrations` nor `legacyTestConfig`, so
 * what it finds registered is the setup's.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import { functionIncludeDocuments } from '@mcp-abap-adt/adt-clients';
import { integrationHeadersOf } from '../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertCompare,
  assertEqual,
} from '../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { sourceDirOf } from '../../../../adt-clients/src/__tests__/helpers/packagePaths';
import { RecordingConnection } from '../../../../adt-clients/src/__tests__/helpers/recordingConnection';
import { AdtFunctionIncludeLegacy } from '../../core/functionInclude/AdtFunctionIncludeLegacy';

const PACKAGE = path.resolve(sourceDirOf(__dirname), '../../..');

describe('the Jest setup', () => {
  // Jest runs no file of this package since the live move: node:test's
  // processes get legacySetup by the runner's preload, which the two cases
  // below prove in a file that imports none.
  each(it, ['jest.unit.config.js', 'jest.live.config.js'])(
    '%s loads no setup: Jest runs no file of this package',
    (config) => {
      const { setupFiles } = require(path.join(PACKAGE, config)) as {
        setupFiles?: string[];
      };
      assertEqual(setupFiles, undefined);
    },
  );

  it('has the legacy pairs registered in a file that imports none', () => {
    const include = new AdtFunctionIncludeLegacy(new RecordingConnection(), {
      results: functionIncludeDocuments,
    });
    const v1 = 'application/vnd.sap.adt.functions.fincludes+xml';
    assertEqual(integrationHeadersOf(include, 'create'), {
      accept: v1,
      contentType: v1,
    });
  });

  it('has the legacy test configuration registered in a file that imports none', () => {
    const helpers = path.resolve(
      PACKAGE,
      '../adt-clients/src/__tests__/helpers',
    );
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'legacy-setup-'));
    try {
      fs.copyFileSync(
        path.join(helpers, 'test-config.yaml.template'),
        path.join(directory, 'test-config.yaml.template'),
      );
      // The harness instance the suite runs with (its compiled twin under
      // node:test), whose registrations the setup made.
      const {
        loadTestConfig,
      } = require('../../../../adt-clients/src/__tests__/helpers/test-helper');
      const config = loadTestConfig(directory);
      assert.equal(config.legacy_env.runner, 'abap_unit');
      assertCompare(config.legacy_740.test_cases.length, '>', 0);
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});
