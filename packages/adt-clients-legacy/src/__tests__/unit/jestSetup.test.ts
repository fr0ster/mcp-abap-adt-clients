/**
 * Every suite of this package runs with the legacy registrations and the
 * legacy test configuration in place, with no import of its own: the runner
 * loads `legacySetup.ts` in every test file's process (tools/run-tests.mjs),
 * as Jest's `setupFiles` did until 49.0.0. Without it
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
  assertContains,
  assertEqual,
} from '../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { sourceDirOf } from '../../../../adt-clients/src/__tests__/helpers/packagePaths';
import { RecordingConnection } from '../../../../adt-clients/src/__tests__/helpers/recordingConnection';
import { AdtFunctionIncludeLegacy } from '../../core/functionInclude/AdtFunctionIncludeLegacy';

const PACKAGE = path.resolve(sourceDirOf(__dirname), '../../..');

describe('the setup of every test file', () => {
  // The runner loads legacySetup in every test file's process, by --require
  // (tools/run-tests.mjs), whatever the entry point; the two cases below
  // prove its effect in a file that imports none.
  each(it, ['unit', 'live'])(
    '%s: every test file of the entry point preloads legacySetup',
    (entry) => {
      const entries = JSON.parse(
        fs.readFileSync(
          path.join(PACKAGE, 'tools', 'test-entries.json'),
          'utf8',
        ),
      ) as Record<string, unknown>;
      assert.notEqual(entries[entry], undefined);
      const runner = fs.readFileSync(
        path.join(PACKAGE, 'tools', 'run-tests.mjs'),
        'utf8',
      );
      assertContains(
        runner,
        "preloads: [hook, compiled('src/__tests__/helpers/legacySetup.ts')]",
      );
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
