/**
 * Unit test for readSource shared function
 * Tests readObjectSource function for different object types using AdtClient/AdtUtils
 *
 * Enable debug logs: DEBUG_TESTS=true npm test -- unit/shared/readSource.test
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import type { SapConfig } from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../clients/AdtClient';
import { isCloudEnvironment } from '../../../utils/systemInfo';
import { assertRejects } from '../../helpers/assertions';
import { gate, gateAll, gateOn, type Registrar } from '../../helpers/caseGate';
import { expectResult } from '../../helpers/contract';
import { after, before } from '../../helpers/liveHooks';
import { sourceDirOf } from '../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../helpers/sessionConfig';
import { TestConfigResolver } from '../../helpers/TestConfigResolver';
import {
  createConnectionLogger,
  createTestsLogger,
} from '../../helpers/testLogger';
import { logTestStep } from '../../helpers/testProgressLogger';

const { withAcceptHandling } = require('../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

// Connection logs use DEBUG_CONNECTORS (from @mcp-abap-adt/connection)
const connectionLogger: ILogger = createConnectionLogger();
// Test execution logs use DEBUG_ADT_TESTS
const testsLogger: ILogger = createTestsLogger();

/** Applies where the case does and where it names the object it reads. */
function objectCase(
  handlerName: string,
  testCaseName: string,
  param: string,
  type: string,
): Registrar {
  return gateAll(
    gate(handlerName, testCaseName),
    gateOn(
      ({ isCloud }) =>
        !!new TestConfigResolver({
          isCloud,
          handlerName,
          testCaseName,
        }).getObjectName(param, type),
    ),
  );
}

describe('Shared - readSource', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;
  let isCloudSystem = false;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        connectionLogger,
      );
      client = resolvedClient;
      isCloudSystem = await isCloudEnvironment(connection);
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

  gateOn(() => true)('should check if object type supports source code', () => {
    logTestStep('check if object type supports source code', testsLogger);
    const utils = client.getUtils();
    assert.equal(utils.supportsSourceCode('CLAS/OC'), true);
    assert.equal(utils.supportsSourceCode('PROG/P'), true);
    assert.equal(utils.supportsSourceCode('INTF/OI'), true);
    assert.equal(utils.supportsSourceCode('TABL/DT'), true);
    assert.equal(utils.supportsSourceCode('TABL/DS'), true);
    assert.equal(utils.supportsSourceCode('DDLS/DF'), true);
    assert.equal(utils.supportsSourceCode('DOMA/DD'), false);
    assert.equal(utils.supportsSourceCode('DTEL/DE'), false);
  });

  objectCase(
    'read_source',
    'read_class_source',
    'class_name',
    'class',
  )('should read class source code', async () => {
    const resolver = new TestConfigResolver({
      isCloud: isCloudSystem,
      logger: testsLogger,
      handlerName: 'read_source',
      testCaseName: 'read_class_source',
    });
    const className = resolver.getObjectName('class_name', 'class');
    if (!className) {
      throw new Error('No class configured in standard_objects');
    }
    logTestStep('read class source code', testsLogger);
    testsLogger.info?.(`📋 Object: ${className} (class)`);
    testsLogger.info?.('📖 Reading source code...');

    // The contract, not the status: ADT answers a refusal inside a 200, so a
    // status check passes whether or not the read worked.
    const source = expectResult(
      await withAcceptHandling(
        client
          .getUtils()
          .readObjectSource('CLAS/OC', className, undefined, undefined, {
            analyse: analyseException,
          }),
      ),
      'read class source',
    ) as string;

    assert.equal(typeof source, 'string');

    testsLogger.info?.('✅ Source code retrieved');
    testsLogger.info?.(`📊 Source length: ${source.length} characters`);
  });

  objectCase(
    'read_source',
    'read_class_source_inactive',
    'class_name',
    'class',
  )('should read class source code (inactive version)', async () => {
    const resolver = new TestConfigResolver({
      isCloud: isCloudSystem,
      logger: testsLogger,
      handlerName: 'read_source',
      testCaseName: 'read_class_source_inactive',
    });
    const className = resolver.getObjectName('class_name', 'class');
    if (!className) {
      throw new Error('No class configured in standard_objects');
    }
    logTestStep('read class source code (inactive version)', testsLogger);
    const source = expectResult(
      await withAcceptHandling(
        client
          .getUtils()
          .readObjectSource('CLAS/OC', className, undefined, 'inactive', {
            analyse: analyseException,
          }),
      ),
      'read class source (inactive)',
    ) as string;
    assert.equal(typeof source, 'string');
  });

  objectCase(
    'read_source',
    'read_class_source_versions',
    'class_name',
    'class',
  )(
    'should read class source code (active and inactive versions)',
    async () => {
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
        handlerName: 'read_source',
        testCaseName: 'read_class_source_versions',
      });
      const className = resolver.getObjectName('class_name', 'class');
      if (!className) {
        throw new Error('No class configured in standard_objects');
      }
      logTestStep(
        'read class source code (active and inactive versions)',
        testsLogger,
      );

      logTestStep('read class source (active)', testsLogger);
      const activeSource = expectResult(
        await withAcceptHandling(
          client
            .getUtils()
            .readObjectSource('CLAS/OC', className, undefined, 'active', {
              analyse: analyseException,
            }),
        ),
        'read class source (active)',
      ) as string;
      logTestStep(
        `active source length: ${activeSource.length} characters`,
        testsLogger,
      );

      logTestStep('read class source (inactive)', testsLogger);
      const inactiveSource = expectResult(
        await withAcceptHandling(
          client
            .getUtils()
            .readObjectSource('CLAS/OC', className, undefined, 'inactive', {
              analyse: analyseException,
            }),
        ),
        'read class source (inactive)',
      ) as string;
      logTestStep(
        `inactive source length: ${inactiveSource.length} characters`,
        testsLogger,
      );
    },
  );

  gate('read_source', 'read_source_error_unsupported')(
    'should throw error for object type without source code',
    async () => {
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
        handlerName: 'read_source',
        testCaseName: 'read_source_error_unsupported',
      });
      const domainName =
        resolver.getObjectName('domain_name', 'domain') || 'MANDT';

      logTestStep(
        'validate error for object type without source code',
        testsLogger,
      );
      await assertRejects(
        client
          .getUtils()
          // A caller outside the type system: refused at run time.
          .readObjectSource(
            // @ts-expect-error -- the tables list no source for DOMA/DD
            'DOMA/DD',
            domainName,
            undefined,
            undefined,
            { analyse: analyseException },
          ),
        'does not support source code reading',
      );
    },
  );
});
