/**
 * Integration test for Transformation - SimpleTransformation
 * Tests using AdtClient for unified CRUD operations
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - Transformation library logs
 *  DEBUG_CONNECTORS=true   - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=transformation/Transformation
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import type { ITransformationConfig } from '../../../../core/transformation';
import { getTransformation } from '../../../../core/transformation/read';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { BaseTester } from '../../../helpers/BaseTester';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  requiredEnvironmentFlag,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import { TestConfigResolver } from '../../../helpers/TestConfigResolver';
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

// Connection logs use DEBUG_CONNECTORS (from @mcp-abap-adt/connection)
const connectionLogger: ILogger = createConnectionLogger();

// Library code uses DEBUG_ADT_LIBS
const libraryLogger: ILogger = createLibraryLogger();

// Test execution logs use DEBUG_ADT_TESTS
const testsLogger: ILogger = createTestsLogger();

describe('Transformation - SimpleTransformation (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;
  let tester: BaseTester<ITransformationConfig>;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      isCloudSystem = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(
        connection,
        isCloudSystem,
      );
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        libraryLogger,
        systemContext,
      );
      client = resolvedClient;
      hasConfig = true;

      tester = new BaseTester(
        client.getTransformation(),
        'Transformation-ST',
        'create_transformation',
        'adt_simple_transformation',
        testsLogger,
      );

      tester.setup({
        connection,
        client,
        hasConfig,
        isCloudSystem,
        buildConfig: (testCase: any, resolver?: any) => {
          const params = testCase?.params || {};
          // Use resolver to get resolved parameters (from test case params or global defaults)
          const packageName =
            resolver?.getPackageName?.() ||
            resolvePackageName(params.package_name);
          if (!packageName) throw new Error('package_name not configured');
          const transportRequest =
            resolver?.getTransportRequest?.() ||
            resolveTransportRequest(params.transport_request);
          return {
            transformationName: params.transformation_name,
            transformationType:
              params.transformation_type || 'SimpleTransformation',
            packageName,
            transportRequest,
            description: params.description,
            source: params.source_code,
          };
        },
        ensureObjectReady: async (transformationName: string) => {
          if (!connection) return { success: true };
          try {
            await getTransformation(connection, transformationName);
            return {
              success: false,
              objectExists: true,
              reason: `SAFETY: Transformation ${transformationName} already exists!`,
            };
          } catch (error: any) {
            if (error.response?.status !== 404) {
              return {
                success: false,
                reason: `Cannot verify transformation existence: ${error.message}`,
              };
            }
          }
          return { success: true };
        },
      });
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      hasConfig = skipUnlessConfigured(error, testsLogger);
    }
  });

  after(() => tester?.afterAll()());

  describe('Full workflow', () => {
    beforeEach(() => tester?.beforeEach()());
    afterEach(() => tester?.afterEach()());

    gate('create_transformation', 'adt_simple_transformation')(
      'should execute full workflow and store all results',
      async () => {
        const config = await tester.requireConfig();

        const testCase = tester.getTestCaseDefinition();
        const defaultSourceCode = `<?sap.transform simple?>
<tt:transform xmlns:tt="http://www.sap.com/transformation-templates">
  <tt:root name="ROOT"/>
  <tt:template>
    <root>
      <tt:value ref="ROOT"/>
    </root>
  </tt:template>
</tt:transform>`;

        const sourceCode =
          testCase?.params?.source_code || config.source || defaultSourceCode;

        await tester.flowTestAuto({
          metadataUpdate: true,
          // Whether this system offers name validation for transformations
          // is its configuration, never read off a refusal.
          skipValidation: requiredEnvironmentFlag(
            'validate_transformation_names',
          )
            ? undefined
            : 'environment.validate_transformation_names is false',
          source: sourceCode,
          updateConfig: {
            transformationName: config.transformationName,
            transformationType:
              config.transformationType || 'SimpleTransformation',
            packageName: config.packageName,
            description: config.description || '',
            source: sourceCode,
          },
        });
      },
    );
  });

  describe('Read standard object', () => {
    gate('read_transformation', 'read_standard_transformation')(
      'should read standard SAP transformation',
      async () => {
        const enabledTestCase = configuredCase(
          'read_transformation',
          'read_standard_transformation',
        );
        if (!enabledTestCase) {
          throw new Error(
            missingCaseMessage(
              'read_transformation',
              'read_standard_transformation',
            ),
          );
        }

        // Get transformation name from test case params
        let transformationName =
          enabledTestCase.params?.transformation_name_cloud && isCloudSystem
            ? enabledTestCase.params.transformation_name_cloud
            : enabledTestCase.params?.transformation_name_onprem &&
                !isCloudSystem
              ? enabledTestCase.params.transformation_name_onprem
              : enabledTestCase.params?.transformation_name;

        if (!transformationName) {
          // Fallback to standard_objects registry using TestConfigResolver
          const resolver = new TestConfigResolver({
            isCloud: isCloudSystem,
            logger: testsLogger,
          });
          const standardObject = resolver.getStandardObject('transformation');
          if (!standardObject) {
            throw new Error(
              `Standard transformation not configured for ${isCloudSystem ? 'cloud' : 'on-premise'} environment`,
            );
          }
          transformationName = standardObject.name;
        }

        logTestStart(testsLogger, 'Transformation - read standard object', {
          name: 'read_standard',
          params: { transformation_name: transformationName },
        });

        try {
          const resultState = await tester.readTest({
            transformationName: transformationName,
          });
          if (!resultState) {
            throw new Error(
              `Standard transformation ${transformationName} not found in system`,
            );
          }
          assert.notEqual(resultState, undefined);

          logTestSuccess(testsLogger, 'Transformation - read standard object');
        } catch (error: any) {
          logTestError(
            testsLogger,
            'Transformation - read standard object',
            error,
          );
          throw error;
        } finally {
          logTestEnd(testsLogger, 'Transformation - read standard object');
        }
      },
    );
  });
});
