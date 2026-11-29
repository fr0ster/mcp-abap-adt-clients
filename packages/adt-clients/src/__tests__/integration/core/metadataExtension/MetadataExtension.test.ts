/**
 * Integration test for MetadataExtension
 * Tests using AdtClient for unified CRUD operations with BaseTester
 *
 * Enable debug logs:
 *   DEBUG_ADT_TESTS=true       - Integration test execution logs
 *   DEBUG_ADT_LIBS=true        - MetadataExtension library logs
 *   DEBUG_CONNECTORS=true      - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=metadataExtension
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterEach, beforeEach, describe } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import type { IMetadataExtensionConfig } from '../../../../core/metadataExtension';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { BaseTester } from '../../../helpers/BaseTester';
import { gate } from '../../../helpers/caseGate';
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

describe('MetadataExtension (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let hasConfig = false;
  let tester: BaseTester<IMetadataExtensionConfig>;

  function generateDefaultSourceCode(
    extName: string,
    targetEntity: string,
  ): string {
    return `@MetadataExtension : {
  @EndUserText.label: 'Metadata Extension for ${targetEntity}'
}
extend view ${targetEntity} with "${extName}"
{
  @EndUserText.label: 'Sample Field'
  SampleField;
}`;
  }

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      const isCloudSystem = await isCloudEnvironment(connection);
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
        client.getMetadataExtension(),
        'MetadataExtension',
        'create_metadata_extension',
        'adt_metadata_extension',
        testsLogger,
      );

      tester.setup({
        connection,
        client,
        hasConfig,
        isCloudSystem: false, // Not used for MetadataExtension
        buildConfig: (testCase: any, resolver?: any) => {
          const params = testCase?.params || {};
          // Use resolver to get resolved parameters (from test case params or global defaults)
          const packageName =
            resolver?.getPackageName?.() ||
            resolvePackageName(params.package_name);
          if (!packageName) {
            throw new Error(
              'Package name is not configured. Set params.package_name or environment.default_package',
            );
          }

          const extName =
            params.ext_name || params.name || params.metadata_extension_name;

          if (!extName) {
            throw new Error(
              'ext_name is not configured for MetadataExtension test',
            );
          }

          const targetEntity = (
            params.target_entity ||
            params.targetEntity ||
            params.cds_view_name
          )?.trim();

          if (!targetEntity) {
            throw new Error(
              'target_entity is not configured for MetadataExtension test. Use existing CDS view name.',
            );
          }

          const description =
            params.description || `Metadata Extension for ${targetEntity}`;

          const transportRequest =
            resolver?.getTransportRequest?.() ||
            resolveTransportRequest(params.transport_request);
          return {
            name: extName,
            packageName,
            targetEntity,
            description,
            transportRequest,
            source:
              params.source_code ||
              generateDefaultSourceCode(extName, targetEntity),
          };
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

    gate('create_metadata_extension', 'adt_metadata_extension')(
      'should execute full workflow and store all results',
      async () => {
        const config = await tester.requireConfig();

        await tester.flowTestAuto({
          metadataUpdate: true,
          source: config.source,
          readMetadata: true,
          readMetadataOptions: { withLongPolling: true },
          updateConfig: {
            name: config.name,
            source: config.source,
          },
        });
      },
    );
  });
});
