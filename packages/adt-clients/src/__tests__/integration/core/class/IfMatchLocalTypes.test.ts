/**
 * Live: a class include written only if unchanged — the local
 * implementations include (`getLocalTypes().update`) with `ifMatch`, sent as
 * `If-Match` (adt-clients 42.2.0). On premise and on the cloud.
 *
 * Creates a class under a fresh name in the package of its case (`$TMP` on
 * premise; on the cloud the test package that takes no transport) and writes
 * its include once, unguarded, so the include is there to read. Then reads
 * the include and takes the ETag, writes with it (accepted), writes again
 * with that first ETag (refused `412` `ExceptionPreconditionFailed`), writes
 * with the new one (accepted), and deletes the class and reads its absence
 * back — also when a step failed. The include is written under the class's
 * lock. The sequence is `helpers/ifMatchProbes.ts`.
 *
 * Off by default: `if_match.test_cases[if_match_class_include].enabled` and
 * `.params.package_name` in the overlay turn it on.
 *
 * Run: npm test -- --testPathPatterns 'integration/core/class/IfMatchLocalTypes\.test\.ts$'
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  analyseDeletion,
  analyseException,
} from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import { classDocuments } from '../../../../core/class/types';
import { wireItself } from '../../../../utils/resultStrategy';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { freshSuffix, probePlace } from '../../../helpers/abapUnitProbes';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import {
  expectResult,
  raiseAfterCleanup,
  releasing,
} from '../../../helpers/contract';
import {
  proveIfMatch,
  removeAndReadBack,
} from '../../../helpers/ifMatchProbes';
import { judged } from '../../../helpers/judged';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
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
  logTestStep,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';

const {
  getTimeout,
  getOperationDelay,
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

const SECTION = 'if_match';
const CASE = 'if_match_class_include';
const TITLE = 'IfMatch - a class include written only if unchanged';

/** The include's source of write `n` (0 for the unguarded first one). */
function localTypesSource(n: number): string {
  return `" If-Match probe, write ${n}
CLASS lcl_probe DEFINITION FINAL.
ENDCLASS.

CLASS lcl_probe IMPLEMENTATION.
ENDCLASS.
`;
}

describe("If-Match: a class's local implementations include (AdtLocalTypes.update)", () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;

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

  gate(SECTION, CASE)(
    'writes with the ETag read, is refused with a stale one, writes with the new one',
    async () => {
      const testCase = configuredCase(SECTION, CASE);
      if (!testCase) throw new Error(missingCaseMessage(SECTION, CASE));
      const place = probePlace(testCase.params ?? {});
      const className = `ZCL_IFMI${freshSuffix()}`;
      const config = { className, transportRequest: place.transportRequest };
      logTestStart(testsLogger, TITLE, {
        name: CASE,
        params: { className, packageName: place.packageName },
      });

      // What this run created, and so may delete: nothing yet.
      let created = false;
      let failed: { error: unknown } | undefined;
      try {
        logTestStep('create the class', testsLogger);
        const cls = client.getClass();
        expectResult(
          await cls.create(
            {
              className,
              packageName: place.packageName,
              transportRequest: place.transportRequest,
              description: 'If-Match probe',
            },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(cls, 'create'),
            },
          ),
          `create class ${className}`,
        );
        created = true;

        logTestStep('write the include once, unguarded', testsLogger);
        const setupHandle = expectResult(
          await cls.lock(config, { analyse: analyseException }),
          `lock class ${className}`,
        );
        await releasing(
          async () =>
            expectResult(
              await client.getLocalTypes().update(config, {
                analyse: analyseException,
                headers: integrationHeadersOf(client.getLocalTypes(), 'update'),
                source: localTypesSource(0),
                lockHandle: setupHandle,
              }),
              `write the local implementations of ${className}`,
            ),
          () => cls.unlock(config, setupHandle, { analyse: analyseException }),
          `unlock class ${className}`,
        );

        const wired = client.getLocalTypes({
          ...classDocuments,
          source: wireItself,
        });
        await proveIfMatch(
          {
            what: `local implementations of class ${className}`,
            readDocument: () =>
              wired.read(config, 'inactive', { analyse: analyseException }),
            takeLock: () => cls.lock(config, { analyse: analyseException }),
            writeDocument: (source, lockHandle, ifMatch) =>
              wired.update(config, {
                analyse: analyseException,
                headers: integrationHeadersOf(wired, 'update'),
                source,
                lockHandle,
                ifMatch,
              }),
            releaseLock: (lockHandle) =>
              cls.unlock(config, lockHandle, { analyse: analyseException }),
            documentFor: (_current, n) => localTypesSource(n),
          },
          getOperationDelay('update', testCase),
          testsLogger,
        );
        logTestSuccess(testsLogger, TITLE);
      } catch (error) {
        failed = { error };
        logTestError(testsLogger, TITLE, error);
      }
      // Cleanup deletes only what this run created and reads the absence back.
      logTestStep('delete and read back (cleanup)', testsLogger);
      const refusals = created
        ? [
            await removeAndReadBack(
              () =>
                client.getClass().delete(config, {
                  analyse: judged(analyseDeletion),
                  headers: integrationHeadersOf(client.getClass(), 'delete'),
                }),
              () =>
                client.getClass().read({ className }, undefined, {
                  analyse: analyseException,
                }),
              `class ${className}`,
            ),
          ]
        : [];
      logTestEnd(testsLogger, TITLE);
      raiseAfterCleanup(failed, refusals);
    },
  );
});
