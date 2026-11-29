/**
 * Integration test for GatewayErrorLog
 * Tests /IWFND/ERROR_LOG gateway error log APIs using AdtRuntimeClient.
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - Runtime client library logs
 *  DEBUG_CONNECTORS=true  - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- src/__tests__/integration/runtime/logs/GatewayErrorLog.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestConnection,
  releaseTestConnection,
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
  logTestSkip,
  logTestStart,
  logTestStep,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';

const {
  getTimeout,
  isHttpStatusAllowed,
} = require('../../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

describe('GatewayErrorLog (using AdtRuntimeClient)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let runtime: AdtRuntimeClient;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      runtime = new AdtRuntimeClient(connection, libraryLogger);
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

  gate('runtime_gateway_errors', 'adt_gateway_errors')(
    'should list gateway error log entries',
    async () => {
      const testName = 'GatewayErrorLog - list';
      const testCase = configuredCase(
        'runtime_gateway_errors',
        'adt_gateway_errors',
      );

      logTestStart(testsLogger, testName, {
        name: 'adt_gateway_errors',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('runtime_gateway_errors', 'adt_gateway_errors'),
        );
      }

      try {
        logTestStep('list gateway error log entries', testsLogger);
        const response = expectResult(
          await runtime
            .getGatewayErrorLog()
            .list({ analyse: analyseException }),
          'response',
        );
        assert.notEqual(response, undefined);

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );

  gate('runtime_gateway_errors', 'adt_gateway_errors')(
    'should list gateway error log entries with maxResults filter',
    async () => {
      const testName = 'GatewayErrorLog - list with maxResults';
      const testCase = configuredCase(
        'runtime_gateway_errors',
        'adt_gateway_errors',
      );

      logTestStart(testsLogger, testName, {
        name: 'adt_gateway_errors',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('runtime_gateway_errors', 'adt_gateway_errors'),
        );
      }

      try {
        logTestStep(
          'list gateway error log entries with maxResults: 10',
          testsLogger,
        );
        const response = expectResult(
          await runtime
            .getGatewayErrorLog()
            .list({ analyse: analyseException, maxResults: 10 }),
          'response',
        );
        assert.notEqual(response, undefined);

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );
});
