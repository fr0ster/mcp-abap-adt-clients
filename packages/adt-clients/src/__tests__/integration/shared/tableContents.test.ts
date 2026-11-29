/**
 * Unit test for getTableContents shared function
 * Tests getTableContents function using AdtClient/AdtUtils
 *
 * ⚠️ ABAP Cloud Limitation: This function works only for on-premise systems.
 *
 * Enable debug logs: DEBUG_TESTS=true npm test -- unit/shared/tableContents.test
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
import { selectEveryColumn } from '../../../../scripts/lib/tableSelect';
import type { AdtClient } from '../../../clients/AdtClient';
import { isCloudEnvironment } from '../../../utils/systemInfo';
import { integrationHeadersOf } from '../../helpers/adtHeaders';
import { gate, missingCaseMessage } from '../../helpers/caseGate';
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
import { createTestsLogger } from '../../helpers/testLogger';
import { logTestStep } from '../../helpers/testProgressLogger';

const { withAcceptHandling } = require('../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const testsLogger: ILogger = createTestsLogger();

describe('Shared - getTableContents', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;
  let isCloudSystem = false;

  before(async () => {
    try {
      connection = await createTestConnection(testsLogger);
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        testsLogger,
      );
      client = resolvedClient;
      // Check if this is a cloud system using system information endpoint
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

  gate('table_contents', 'get_table_contents')(
    'should get table contents',
    async () => {
      // Get test case from YAML configuration
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
        handlerName: 'table_contents',
        testCaseName: 'get_table_contents',
      });

      const testCase = resolver.getTestCase();
      if (!testCase)
        throw new Error(
          missingCaseMessage('table_contents', 'get_table_contents'),
        );

      // Get table name from params or standard_objects.tables
      const tableName = resolver.getObjectName('table_name', 'table')!;
      const maxRows = resolver.getParam('max_rows', 10);

      logTestStep('get table contents', testsLogger);
      // The contract, not the status: ADT answers a refusal inside a 200, and
      // on a legacy system this endpoint is absent altogether — both come back
      // as the failure half, naming which.
      const document = expectResult(
        await withAcceptHandling(
          client.getUtils().getTableContents(
            {
              table_name: tableName,
              max_rows: maxRows,
              // The statement is the caller's since 19.0.0. This one reproduces
              // what the member used to build for itself.
              sql_query: await selectEveryColumn(connection, tableName),
            },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(
                client.getUtils(),
                'getTableContents',
              ),
            },
          ),
        ),
        'table contents',
      ) as string;
      assert.equal(typeof document, 'string');
    },
  );

  gate('table_contents', 'get_table_contents_default_max_rows')(
    "should read without max_rows, SAP's own bound applying",
    async () => {
      // Get test case from YAML configuration
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
        handlerName: 'table_contents',
        testCaseName: 'get_table_contents_default_max_rows',
      });

      const testCase = resolver.getTestCase();
      if (!testCase)
        throw new Error(
          missingCaseMessage(
            'table_contents',
            'get_table_contents_default_max_rows',
          ),
        );

      // Get table name from params or standard_objects.tables
      const tableName = resolver.getObjectName('table_name', 'table')!;

      logTestStep('get table contents without max_rows', testsLogger);
      // The contract, not the status: ADT answers a refusal inside a 200, and
      // on a legacy system this endpoint is absent altogether — both come back
      // as the failure half, naming which.
      const document = expectResult(
        await withAcceptHandling(
          client.getUtils().getTableContents(
            {
              table_name: tableName,
              sql_query: await selectEveryColumn(connection, tableName),
            },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(
                client.getUtils(),
                'getTableContents',
              ),
            },
          ),
        ),
        'table contents',
      ) as string;
      assert.equal(typeof document, 'string');
    },
  );

  // Asks the same of the system as the first case of the section.
  gate('table_contents', 'get_table_contents')(
    'should throw error if table name is missing',
    async () => {
      // Get test case from YAML configuration (use first available)
      // No guard on the name any more: the URL is built from what was given and
      // the server answers. What comes back is the server's words, which a
      // strategy can read — the sentence this package used to compose was not.
      logTestStep('an empty table name is answered by the server', testsLogger);
      const answer = await client.getUtils().getTableContents(
        {
          table_name: '',
          sql_query: 'SELECT 1 FROM T000',
        },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(client.getUtils(), 'getTableContents'),
        },
      );

      assert.equal(answer.ok, false);
      if (answer.ok) throw new Error('expected the server to refuse');
      testsLogger.info?.(
        `📛 ${answer.getError().origin}: ${answer.getError().message}`,
      );
    },
  );
});
