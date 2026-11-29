/**
 * Integration test for TableType (DDIC Table Type)
 * Tests using AdtClient for unified CRUD operations
 *
 * Enable debug logs:
 *   DEBUG_ADT_TESTS=true       - Integration test execution logs
 *   DEBUG_ADT_LIBS=true        - TableType library logs
 *   DEBUG_CONNECTORS=true      - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=tabletype/TableType
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import {
  type ITableTypeChanges,
  type ITableTypeConfig,
  patchTableTypeDocument,
} from '../../../../core/tabletype';
import { getTableTypeSource } from '../../../../core/tabletype/read';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { assertEqual } from '../../../helpers/assertions';
import { BaseTester } from '../../../helpers/BaseTester';
import { gate, gateStandardObject } from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import {
  descriptionOfLength,
  expectDescriptionRefused,
  overTheLimit,
  swbToolTooLong,
} from '../../../helpers/descriptionLimit';
import { contentAt } from '../../../helpers/documentAt';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { patchedDocument } from '../../../helpers/patchedDocument';
import { readRootDescription } from '../../../helpers/rootDescription';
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
  ensureSharedDependency,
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

describe('TableType (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;
  let tester: BaseTester<ITableTypeConfig>;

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
        client.getTableType(),
        'TableType',
        'create_tabletype',
        'adt_tabletype',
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
            tableTypeName: params.tabletype_name,
            packageName,
            transportRequest,
            description: params.description,
            // TableType is XML-based (like Domain/DataElement), uses structure as rowType
            rowTypeName: params.row_type_name,
          };
        },
        ensureObjectReady: async (tableTypeName: string) => {
          if (!connection) return { success: true };
          try {
            await getTableTypeSource(connection, tableTypeName);
            return {
              success: false,
              objectExists: true,
              reason: `SAFETY: TableType ${tableTypeName} already exists!`,
            };
          } catch (error: any) {
            if (error.response?.status !== 404) {
              return {
                success: false,
                reason: `Cannot verify tabletype existence: ${error.message}`,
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

    gate('create_tabletype', 'adt_tabletype')(
      'should execute full workflow and store all results',
      async () => {
        const _testCase = tester.getTestCaseDefinition();
        const config = tester.getConfig();

        // TableType is XML-based, no sourceCode needed
        // Update config contains XML parameters (rowTypeName, etc.)
        const params = tester.getTestCaseDefinition()?.params ?? {};
        // Exactly the 60 characters a table type's description holds: stored
        // whole. One more is refused by SAP, asserted after the update.
        const description = descriptionOfLength(
          `${config?.description || ''} (updated)`,
          60,
        );
        if (params.row_type_name) {
          await ensureSharedDependency(
            client,
            'structures',
            params.row_type_name,
            testsLogger,
          );
        }
        // The fields the case configures, each written by the patch.
        const changes: ITableTypeChanges = {
          description,
          rowTypeKind: params.row_type_kind,
          rowTypeName: params.row_type_name,
          accessType: params.access_type,
          keyDefinition: params.primary_key_definition,
          keyKind: params.primary_key_kind,
        };

        await tester.flowTestAuto({
          // A fresh table type reads back with no root description (measured
          // on ABAP Cloud): the patch adds it on ttyp:tableType.
          updateTakesDocument: (current) => {
            testsLogger.info?.(
              `the read before the update ${readRootDescription(current) === undefined ? 'carries no' : 'carries a'} root description`,
            );
            return patchedDocument(
              patchTableTypeDocument(current, changes),
              'table type update',
            );
          },
          afterUpdate: async (tableType) => {
            const stored = await tableType.read();
            assert.equal(readRootDescription(stored), description);
            assertEqual(
              [
                contentAt(stored, ['ttyp:rowType', 'ttyp:typeKind']),
                contentAt(stored, ['ttyp:rowType', 'ttyp:typeName']),
                contentAt(stored, ['ttyp:accessType']),
                contentAt(stored, ['ttyp:primaryKey', 'ttyp:definition']),
                contentAt(stored, ['ttyp:primaryKey', 'ttyp:kind']),
              ],
              [
                changes.rowTypeKind,
                changes.rowTypeName,
                changes.accessType,
                changes.keyDefinition,
                changes.keyKind,
              ],
            );

            // Over the limit: passed as given, refused by SAP, and the stored
            // description stays.
            expectDescriptionRefused(
              await tableType.attempt(
                patchedDocument(
                  patchTableTypeDocument(stored, {
                    description: overTheLimit(60),
                  }),
                  'table type description over the limit',
                ),
              ),
              swbToolTooLong(60),
            );
            assert.equal(
              readRootDescription(await tableType.read()),
              description,
            );

            // The access and the primary key other than a fresh table type's
            // standard / standard / nonUnique, which the flow writes too: a
            // sorted table with a unique key of the whole row.
            await tableType.write(
              patchedDocument(
                patchTableTypeDocument(stored, {
                  accessType: 'sorted',
                  keyDefinition: 'rowType',
                  keyKind: 'unique',
                }),
                'table type sorted unique',
              ),
            );
            const sorted = await tableType.read();
            assertEqual(
              [
                contentAt(sorted, ['ttyp:accessType']),
                contentAt(sorted, ['ttyp:primaryKey', 'ttyp:definition']),
                contentAt(sorted, ['ttyp:primaryKey', 'ttyp:kind']),
              ],
              ['sorted', 'rowType', 'unique'],
            );

            // A built-in row type, one write each, through the shipped patch:
            // the row type's kind and name, and the built-in type's data
            // type, length and decimals. Each is read back as SAP stored it
            // (measured on cloud and onprem: SAP's six digits).
            const builtIn = [
              {
                changes: { dataType: 'CHAR', length: 10, decimals: 0 },
                stored: ['CHAR', '000010', '000000'],
              },
              {
                changes: { dataType: 'DEC', length: 15, decimals: 2 },
                stored: ['DEC', '000015', '000002'],
              },
            ];
            const BUILT_IN = ['ttyp:rowType', 'ttyp:builtInType'];
            for (const rowType of builtIn) {
              await tableType.write(
                patchedDocument(
                  patchTableTypeDocument(await tableType.read(), {
                    rowTypeKind: 'predefinedAbapType',
                    rowTypeName: '',
                    ...rowType.changes,
                  }),
                  `table type built-in ${rowType.changes.dataType}`,
                ),
              );
              const written = await tableType.read();
              assertEqual(
                [
                  contentAt(written, ['ttyp:rowType', 'ttyp:typeKind']),
                  contentAt(written, ['ttyp:rowType', 'ttyp:typeName']),
                  contentAt(written, [...BUILT_IN, 'ttyp:dataType']),
                  contentAt(written, [...BUILT_IN, 'ttyp:length']),
                  contentAt(written, [...BUILT_IN, 'ttyp:decimals']),
                ],
                ['predefinedAbapType', '', ...rowType.stored],
              );
            }
          },
          updateConfig: config
            ? {
                tableTypeName: config.tableTypeName,
                packageName: config.packageName,
                description: config.description || '',
                rowTypeName: config.rowTypeName,
              }
            : undefined,
        });
      },
    );
  });

  describe('Read standard object', () => {
    gateStandardObject('tabletype')(
      'should read standard SAP table type',
      async () => {
        // Use TestConfigResolver for consistent parameter resolution
        const resolver = new TestConfigResolver({
          isCloud: isCloudSystem,
          logger: testsLogger,
        });
        const standardObject = resolver.getStandardObject('tabletype');

        if (!standardObject) {
          throw new Error(
            `Standard table type not configured for ${isCloudSystem ? 'cloud' : 'on-premise'} environment`,
          );
        }

        const standardTableTypeName = standardObject.name;
        logTestStart(testsLogger, 'TableType - read standard object', {
          name: 'read_standard',
          params: { tabletype_name: standardTableTypeName },
        });

        try {
          const resultState = await tester.readTest({
            tableTypeName: standardTableTypeName,
          });
          assert.notEqual(resultState, undefined);
          const tableTypeConfig = resultState;
          if (
            tableTypeConfig &&
            typeof tableTypeConfig === 'object' &&
            'tableTypeName' in tableTypeConfig
          ) {
            assert.equal(
              (tableTypeConfig as any).tableTypeName,
              standardTableTypeName,
            );
          }

          logTestSuccess(testsLogger, 'TableType - read standard object');
        } catch (error) {
          logTestError(testsLogger, 'TableType - read standard object', error);
          throw error;
        } finally {
          logTestEnd(testsLogger, 'TableType - read standard object');
        }
      },
    );
  });
});
