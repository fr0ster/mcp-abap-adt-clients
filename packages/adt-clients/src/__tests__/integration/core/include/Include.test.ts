/**
 * Integration test for standalone `PROG/I` includes (AdtInclude).
 *
 * **On-prem only, and not by policy — by capability.** Discovery gives the
 * includes collection an `app:accept` on modern on-prem and on nothing else; a
 * collection without one is not a POST target, and cloud answers `403
 * S_DEVELOP` for the type. So this file skips wherever an include cannot be
 * created, and says which of the two reasons applied.
 *
 * The chain it exercises is the one captured from Eclipse: create, lock,
 * `PUT source/main`, unlock, activate. Nothing here had ever run against a
 * system before this file existed.
 *
 * Enable debug logs:
 *   DEBUG_ADT_TESTS=true       - Integration test execution logs
 *   DEBUG_ADT_LIBS=true        - Library logs
 *   DEBUG_CONNECTORS=true      - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=include/Include
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import {
  analyseDeletion,
  analyseException,
} from '@mcp-abap-adt/adt-strategies';
import type { IIncludeConfig } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import { getIncludeSource } from '../../../../core/include';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';
import { BaseTester } from '../../../helpers/BaseTester';
import { gate, gateAll, gateStandardObject } from '../../../helpers/caseGate';
import { expectResult, failureOf } from '../../../helpers/contract';
import { judged } from '../../../helpers/judged';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createLibraryLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';
import {
  logTestEnd,
  logTestError,
  logTestStart,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';

const {
  resolvePackageName,
  resolveTransportRequest,
  getTimeout,
} = require('../../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

describe('Include (PROG/I, using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;
  let systemContext: Awaited<ReturnType<typeof resolveSystemContext>>;
  let tester: BaseTester<IIncludeConfig>;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      isCloudSystem = await isCloudEnvironment(connection);
      systemContext = await resolveSystemContext(connection, isCloudSystem);
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        libraryLogger,
        systemContext,
      );
      client = resolvedClient;
      hasConfig = true;

      tester = new BaseTester<IIncludeConfig>(
        client.getInclude(),
        'Include',
        'create_include',
        'adt_include',
        testsLogger,
      );

      tester.setup({
        connection,
        client,
        hasConfig,
        isCloudSystem,
        buildConfig: (testCase: any, resolver?: any) => {
          const params = testCase?.params || {};
          const packageName =
            resolver?.getPackageName?.() ||
            resolvePackageName(params.package_name);
          if (!packageName) throw new Error('package_name not configured');
          const transportRequest =
            resolver?.getTransportRequest?.() ||
            resolveTransportRequest(params.transport_request);
          return {
            includeName: params.include_name,
            packageName,
            transportRequest,
            description: params.description,
            source: params.source_code,
          };
        },
        ensureObjectReady: async (includeName: string) => {
          if (!connection) return { success: true };
          try {
            const existing = await getIncludeSource(connection, includeName);
            // `source/main` answers 200 with an empty body when the object is
            // not there — it never 404s — so absence is told by content.
            if (!String(existing?.data ?? '').trim()) {
              return { success: true };
            }
            try {
              const transportRequest = tester.getTransportRequest();
              const { client: cleanupClient } = await createTestAdtClient(
                connection,
                libraryLogger,
                systemContext,
              );
              const removed = await cleanupClient.getInclude().delete(
                { includeName, transportRequest },
                {
                  analyse: judged(analyseDeletion),
                  headers: integrationHeadersOf(
                    cleanupClient.getInclude(),
                    'delete',
                  ),
                },
              );
              if (!removed.ok) {
                return {
                  success: false,
                  objectExists: true,
                  reason: failureOf(
                    removed,
                    `delete existing include ${includeName}`,
                  ),
                };
              }
              await new Promise((resolve) => setTimeout(resolve, 3000));
            } catch (cleanupError: any) {
              return {
                success: false,
                objectExists: true,
                reason: `Failed to delete existing include ${includeName}: ${cleanupError.message}`,
              };
            }
          } catch (error: any) {
            if (error.response?.status !== 404) {
              return {
                success: false,
                reason: `Cannot verify include existence: ${error.message}`,
              };
            }
          }
          return { success: true };
        },
      });
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails naming the
      // reason, instead of passing green having run nothing.
      hasConfig = skipUnlessConfigured(error, testsLogger);
    }
  });

  after(() => tester?.afterAll()());

  describe('Full workflow', () => {
    beforeEach(() => tester?.beforeEach()());
    afterEach(() => tester?.afterEach()());

    gate('create_include', 'adt_include')(
      'should create, read, update, activate and delete an include',
      async () => {
        // No cloud branch: PROG/I includes cannot be created on cloud —
        // discovery gives the includes collection no `app:accept` there, and
        // the type answers 403 S_DEVELOP — so `available_in` of the case is
        // `onprem` and the gate registers it as skipped.
        const config = await tester.requireConfig();

        const testCase = tester.getTestCaseDefinition();
        const source = testCase?.params?.source_code || config.source || '';
        const updateSourceCode = testCase?.params?.update_source_code || source;

        await tester.flowTestAuto({
          // The include is not offered on ABAP cloud (the include table has no cloud row).
          metadataUpdate: !isCloudSystem,
          source,
          updateConfig: {
            includeName: config.includeName,
            packageName: config.packageName,
            description: config.description || '',
            source: updateSourceCode,
          },
        });
      },
    );
  });

  describe('The document is an include, not a program', () => {
    gateAll(
      gate('create_include', 'adt_include'),
      gateStandardObject('include'),
    )('reads back include:abapInclude with adtcore:type="PROG/I"', async () => {
      const testName = 'Include - metadata shape';

      // A standard, SAP-delivered include, from the same registry every other
      // suite reads its read-only fixtures out of. Nothing is created: the
      // question is what the document looks like, and an include that has
      // always existed answers it without leaving anything behind.
      const standard = tester.getStandardObject('include');
      if (!standard?.name) {
        throw new Error('No standard include configured for this environment');
      }

      logTestStart(testsLogger, testName, {
        name: 'metadata_shape',
        params: { include_name: standard.name },
      });

      try {
        const body = expectResult(
          await client
            .getInclude()
            .readMetadata(
              { includeName: standard.name },
              { analyse: analyseException },
            ),
          'read include metadata',
        );

        // The whole reason this is a separate module: an include answers with
        // its own root and type, and carries none of the program attributes.
        assertContains(body, 'include:abapInclude');
        assertContains(body, 'adtcore:type="PROG/I"');
        assertNotContains(body, 'program:abapProgram');
        assertNotContains(body, 'program:programType');

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    });
  });
});
