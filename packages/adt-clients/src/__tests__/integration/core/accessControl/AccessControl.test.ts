/**
 * Integration test for AccessControl
 * Tests using AdtClient for unified CRUD operations
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - AccessControl library logs
 *  DEBUG_CONNECTORS=true   - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=accessControl/AccessControl
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import type { IAccessControlConfig } from '../../../../core/accessControl';
import { getAccessControl } from '../../../../core/accessControl/read';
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

describe('AccessControl (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;
  let tester: BaseTester<IAccessControlConfig>;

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
        client.getAccessControl(),
        'AccessControl',
        'create_access_control',
        'adt_access_control',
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
            accessControlName: params.access_control_name,
            packageName,
            transportRequest,
            description: params.description,
            source: params.source_code,
          };
        },
        ensureObjectReady: async (accessControlName: string) => {
          if (!connection) return { success: true };
          try {
            await getAccessControl(connection, accessControlName);
            return {
              success: false,
              objectExists: true,
              reason: `SAFETY: Access Control ${accessControlName} already exists!`,
            };
          } catch (error: any) {
            if (error.response?.status !== 404) {
              return {
                success: false,
                reason: `Cannot verify access control existence: ${error.message}`,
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

    gate('create_access_control', 'adt_access_control')(
      'should execute full workflow and store all results',
      async () => {
        const config = await tester.requireConfig();

        const testCase = tester.getTestCaseDefinition();
        const sourceCode =
          testCase?.params?.source_code ||
          config.source ||
          `@EndUserText.label: '${config.description || config.accessControlName}'\n@MappingRole: true\ndefine role ${config.accessControlName} {\n  grant select on ${config.accessControlName}\n  where ( ) = aspect pfcg_auth( , , );\n}`;

        await tester.flowTestAuto({
          metadataUpdate: true,
          source: sourceCode,
          updateConfig: {
            accessControlName: config.accessControlName,
            packageName: config.packageName,
            description: config.description || '',
            source: sourceCode,
          },
        });
      },
    );
  });

  describe('Read standard object', () => {
    gate('read_access_control', 'read_standard_access_control')(
      'should read standard SAP access control',
      async () => {
        const enabledTestCase = configuredCase(
          'read_access_control',
          'read_standard_access_control',
        );
        if (!enabledTestCase) {
          throw new Error(
            missingCaseMessage(
              'read_access_control',
              'read_standard_access_control',
            ),
          );
        }

        // Get access control name from test case params
        let accessControlName =
          enabledTestCase.params?.access_control_name_cloud && isCloudSystem
            ? enabledTestCase.params.access_control_name_cloud
            : enabledTestCase.params?.access_control_name_onprem &&
                !isCloudSystem
              ? enabledTestCase.params.access_control_name_onprem
              : enabledTestCase.params?.access_control_name;

        if (!accessControlName) {
          // Fallback to standard_objects registry using TestConfigResolver
          const resolver = new TestConfigResolver({
            isCloud: isCloudSystem,
            logger: testsLogger,
          });
          const standardObject = resolver.getStandardObject('accessControl');
          if (!standardObject) {
            throw new Error(
              `Standard access control not configured for ${isCloudSystem ? 'cloud' : 'on-premise'} environment`,
            );
          }
          accessControlName = standardObject.name;
        }

        logTestStart(testsLogger, 'AccessControl - read standard object', {
          name: 'read_standard',
          params: { access_control_name: accessControlName },
        });

        try {
          const resultState = await tester.readTest({
            accessControlName: accessControlName,
          });
          if (!resultState) {
            throw new Error(
              `Standard access control ${accessControlName} not found in system`,
            );
          }
          assert.notEqual(resultState, undefined);

          logTestSuccess(testsLogger, 'AccessControl - read standard object');
        } catch (error: any) {
          logTestError(
            testsLogger,
            'AccessControl - read standard object',
            error,
          );
          throw error;
        } finally {
          logTestEnd(testsLogger, 'AccessControl - read standard object');
        }
      },
    );
  });
});
