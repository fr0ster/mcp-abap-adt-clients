/**
 * Integration test for listFunctionGroupIncludes shared function.
 * Tests AdtUtils.listFunctionGroupIncludes against a real SAP system using the
 * shared polygon function group (ZAC_SHR_FUGR -> LZAC_SHR_FUGRTOP / ...UXX).
 *
 * Enable debug logs: DEBUG_TESTS=true npm test -- integration/shared/functionGroupIncludesList.test
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import type { SapConfig } from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import { functionGroupChildren } from '../../../../scripts/lib/functionGroupChildren';
import type { AdtClient } from '../../../clients/AdtClient';
import { orThrow } from '../../../utils/adtResponse';
import { assertCompare, assertContains } from '../../helpers/assertions';
import { gateOn } from '../../helpers/caseGate';
import { after, before } from '../../helpers/liveHooks';
import { sourceDirOf } from '../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../helpers/sessionConfig';
import { createTestsLogger } from '../../helpers/testLogger';
import { logTestStep } from '../../helpers/testProgressLogger';

// Shared dependency objects (created via `npm run shared:setup`).
const SHARED_FUNCTION_GROUP = 'ZAC_SHR_FUGR';
// The generated TOP include is always present for a function group.
const EXPECTED_TOP_INCLUDE = 'LZAC_SHR_FUGRTOP';

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const testsLogger: ILogger = createTestsLogger();

describe('Shared - listFunctionGroupIncludes', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;

  before(async () => {
    try {
      connection = await createTestConnection(testsLogger);
      // The connector refuses work on a connection nobody opened; these files
      // predate that contract and never noticed, because they were skipping.
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        testsLogger,
      );
      client = resolvedClient;
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) {
      await releaseTestConnection(connection);
    }
  });

  gateOn(() => true)(
    'lists the includes of the shared function group',
    async () => {
      logTestStep(
        `listFunctionGroupIncludes(${SHARED_FUNCTION_GROUP})`,
        testsLogger,
      );

      const result = await functionGroupChildren(
        connection,
        SHARED_FUNCTION_GROUP,
        'FUGR/I',
        testsLogger,
      );

      testsLogger.info?.(`🎯 Includes: ${JSON.stringify(result)}`);

      assert.equal(Array.isArray(result), true);
      assertCompare(result.length, '>', 0);
      for (const inc of result) {
        assert.equal(typeof inc, 'string');
        assertCompare(inc.length, '>', 0);
      }
      // The generated TOP include must be present (case-insensitive).
      const upper = result.map((inc) => inc.toUpperCase());
      assertContains(upper, EXPECTED_TOP_INCLUDE.toUpperCase());
      // No duplicates (deduped by uppercased key).
      assert.equal(new Set(upper).size, upper.length);
    },
  );
});
