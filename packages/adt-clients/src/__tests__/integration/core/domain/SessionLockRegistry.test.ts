/**
 * Integration test for the session-scoped lock registry across object types.
 *
 * Proves end-to-end that ONE AdtClient session aggregates locks from different
 * handler types (Domain + DataElement), and that `unlockAll()` releases every
 * dangling lock in a single call — the "one session, all locks" design.
 *
 * All object parameters come from test-config.yaml via TestConfigResolver.
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - Library logs
 *  DEBUG_CONNECTORS=true  - Connection logs
 *
 * Run: npm test -- --testPathPatterns=domain/SessionLockRegistry
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import type { IDataElementConfig } from '../../../../core/dataElement';
import type { IDomainConfig } from '../../../../core/domain';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { assertEqual } from '../../../helpers/assertions';
import { gate, gateAll } from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import {
  deleteDataElement,
  deleteDomain,
  recreateActiveDataElement,
  recreateActiveDomain,
  removeLeftoverDataElement,
} from '../../../helpers/lockTargets';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  getConfig,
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

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

const TEST_NAME = 'Session lock registry - unlockAll across object types';

describe('Session lock registry (using AdtClient)', () => {
  let connection: IAbapConnection;
  let client: AdtClient;
  let isCloudSystem = false;
  let domainConfig: (IDomainConfig & { packageName: string }) | undefined;
  let dataElementConfig:
    | (IDataElementConfig & { packageName: string })
    | undefined;
  let domainType: { datatype?: string; length?: number; decimals?: number } =
    {};

  before(async () => {
    try {
      const sapConfig = getConfig();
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

      // Its OWN objects, not adt_domain's. Sharing the names meant this file
      // created ZAC_DOM01/ZAC_DTEL01 and never removed them, so Domain's and
      // DataElement's full workflows saw "already exists" and skipped — every
      // run, on every system. Two flows that never executed and still reported
      // green.
      const domainResolver = new TestConfigResolver({
        handlerName: 'create_domain',
        testCaseName: 'lock_registry_domain',
        isCloud: isCloudSystem,
        logger: testsLogger,
      });
      const dp = domainResolver.getParams();
      const domainPackage = domainResolver.getPackageName();
      if (dp?.domain_name && domainPackage) {
        domainConfig = {
          domainName: dp.domain_name,
          packageName: domainPackage,
          transportRequest: domainResolver.getTransportRequest(),
          description: dp.description,
        };
        domainType = {
          datatype: dp.datatype,
          length: dp.length,
          decimals: dp.decimals,
        };
      }

      const deResolver = new TestConfigResolver({
        handlerName: 'create_data_element',
        testCaseName: 'lock_registry_data_element',
        isCloud: isCloudSystem,
        logger: testsLogger,
      });
      const ep = deResolver.getParams();
      const dePackage = deResolver.getPackageName();
      if (ep?.data_element_name && dePackage) {
        dataElementConfig = {
          dataElementName: ep.data_element_name,
          packageName: dePackage,
          transportRequest: deResolver.getTransportRequest(),
          description: ep.description,
        };
      }
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, testsLogger);
    }
  });

  gateAll(
    gate('create_domain', 'lock_registry_domain'),
    gate('create_data_element', 'lock_registry_data_element'),
  )(
    'aggregates locks from multiple handler types and unlockAll releases them all',
    async () => {
      logTestStart(testsLogger, TEST_NAME, {
        name: 'session_unlock_all',
        params: {
          domain_name: domainConfig?.domainName,
          data_element_name: dataElementConfig?.dataElementName,
        },
      });

      if (!client || !domainConfig || !dataElementConfig) {
        throw new Error(
          'lock_registry_domain and lock_registry_data_element need their names and packages in test-config.yaml',
        );
      }

      try {
        // Typed and active, not the shells a create alone makes. The element
        // is typed by the domain: a leftover element goes first (it references
        // the domain, which cannot be deleted under it), then the domain is
        // rebuilt, then the element.
        await removeLeftoverDataElement(client, dataElementConfig);
        await recreateActiveDomain(client, domainConfig, domainType);
        await recreateActiveDataElement(
          client,
          dataElementConfig,
          domainConfig.domainName,
        );

        // Lock both through the SAME client session — deliberately no unlock.
        expectResult(
          await client
            .getDomain()
            .lock(domainConfig, { analyse: analyseException }),
          'lock the domain',
        );
        expectResult(
          await client
            .getDataElement()
            .lock(dataElementConfig, { analyse: analyseException }),
          'lock the data element',
        );

        // The session-scoped registry aggregates both, regardless of type.
        assert.equal(client.pendingLocks.length, 2);

        // One call releases every dangling lock; SAP must accept them all.
        const failures = await client.unlockAll();
        assertEqual(failures, []);
        assertEqual(client.pendingLocks, []);

        logTestSuccess(testsLogger, TEST_NAME);
      } catch (error) {
        // Best-effort cleanup so a mid-test failure never leaves locks behind.
        await client.unlockAll().catch(() => {});
        logTestError(testsLogger, TEST_NAME, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, TEST_NAME);
      }
    },
  );

  // A failed cleanup fails the suite: the leftovers are what this used to be.
  after(async () => {
    if (!client) return;
    // A lock the test left held blocks the delete rather than enabling it.
    await client.unlockAll();
    // Data element first: it references the domain.
    if (dataElementConfig) await deleteDataElement(client, dataElementConfig);
    if (domainConfig) await deleteDomain(client, domainConfig);
  });
});
