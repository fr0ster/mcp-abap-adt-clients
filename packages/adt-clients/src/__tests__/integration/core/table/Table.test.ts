/**
 * Integration test for Table
 * Tests using AdtClient for unified CRUD operations
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - Table library logs
 *  DEBUG_CONNECTORS=true   - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=table/Table
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import type { ITableConfig } from '../../../../core/table';
import { getTableSource } from '../../../../core/table/read';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { BaseTester } from '../../../helpers/BaseTester';
import { gate, gateStandardObject } from '../../../helpers/caseGate';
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

describe('Table (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;
  let tester: BaseTester<ITableConfig>;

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
        client.getTable(),
        'Table',
        'create_table',
        'adt_table',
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
            tableName: params.table_name,
            packageName,
            transportRequest,
            description: params.description,
            source: params.ddl_code,
          };
        },
        ensureObjectReady: async (tableName: string) => {
          if (!connection) return { success: true };
          try {
            await getTableSource(connection, tableName);
            return {
              success: false,
              objectExists: true,
              reason: `⚠️ SAFETY: Table ${tableName} already exists!`,
            };
          } catch (error: any) {
            if (error.response?.status !== 404) {
              return {
                success: false,
                reason: `Cannot verify table existence: ${error.message}`,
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

    gate('create_table', 'adt_table')(
      'should execute full workflow and store all results',
      async () => {
        const config = await tester.requireConfig();

        const testCase = tester.getTestCaseDefinition();
        const updatedDdlCode =
          testCase?.params?.updated_ddl_code || config.source || '';

        await tester.flowTestAuto({
          metadataUpdate: true,
          source: updatedDdlCode,
          updateConfig: {
            tableName: config.tableName,
            packageName: config.packageName,
            description: config.description || '',
            source: updatedDdlCode,
          },
        });
      },
    );
  });

  describe('Read standard object', () => {
    gateStandardObject('table')('should read standard SAP table', async () => {
      // Use TestConfigResolver for consistent parameter resolution
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
      });
      const standardObject = resolver.getStandardObject('table');

      if (!standardObject) {
        throw new Error(
          `Standard table not configured for ${isCloudSystem ? 'cloud' : 'on-premise'} environment`,
        );
      }

      const standardTableName = standardObject.name;
      logTestStart(testsLogger, 'Table - read standard object', {
        name: 'read_standard',
        params: { table_name: standardTableName },
      });

      try {
        const resultState = await tester.readTest({
          tableName: standardTableName,
        });
        assert.notEqual(resultState, undefined);
        const tableConfig = resultState;
        if (
          tableConfig &&
          typeof tableConfig === 'object' &&
          'tableName' in tableConfig
        ) {
          assert.equal((tableConfig as any).tableName, standardTableName);
        }

        logTestSuccess(testsLogger, 'Table - read standard object');
      } catch (error) {
        logTestError(testsLogger, 'Table - read standard object', error);
        throw error;
      } finally {
        logTestEnd(testsLogger, 'Table - read standard object');
      }
    });
  });
});
