/**
 * Integration test for object version history (getVersions / getVersionSource).
 *
 * Covers the types whose version URL is verified end-to-end on the ABAP Cloud system:
 * table, class, interface, serviceDefinition. Other source types build a
 * candidate URL that degrades to UNSUPPORTED_OPERATION where unsupported.
 *
 * Self-skips when no .env / SAP config is present.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  analyseException,
  type IObjectVersion,
  objectVersions,
} from '@mcp-abap-adt/adt-strategies';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import { classDocuments } from '../../../../core/class/types';
import { interfaceDocuments } from '../../../../core/interface/types';
import { serviceDefinitionDocuments } from '../../../../core/serviceDefinition/types';
import { tableDocuments } from '../../../../core/table/types';
import { assertCompare } from '../../../helpers/assertions';
import { gateOn } from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import { createTestsLogger } from '../../../helpers/testLogger';

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const logger = createTestsLogger();

describe('Object version history', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;

  before(async () => {
    try {
      connection = await createTestConnection(logger);
      const { client: c } = await createTestAdtClient(connection, logger);
      client = c;
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, logger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  const cases: Array<{
    label: string;
    list: () => Promise<IAdtResponse<IObjectVersion[]>>;
  }> = [
    {
      label: 'table',
      list: () =>
        client
          .getTable({ ...tableDocuments, versions: objectVersions })
          .getVersions(
            { tableName: 'ZAC_SHR_BTABL' },
            { analyse: analyseException },
          ),
    },
    {
      label: 'class',
      list: () =>
        client
          .getClass({ ...classDocuments, versions: objectVersions })
          .getVersions(
            { className: 'ZAC_SHR_DMP01' },
            { analyse: analyseException },
          ),
    },
    {
      label: 'interface',
      list: () =>
        client
          .getInterface({ ...interfaceDocuments, versions: objectVersions })
          .getVersions(
            { interfaceName: 'ZAC_SHR_IF01' },
            { analyse: analyseException },
          ),
    },
    {
      label: 'serviceDefinition',
      list: () =>
        client
          .getServiceDefinition({
            ...serviceDefinitionDocuments,
            versions: objectVersions,
          })
          .getVersions(
            { serviceDefinitionName: 'ZAC_SHR_SRVD01' },
            { analyse: analyseException },
          ),
    },
  ];

  for (const tc of cases) {
    gateOn(() => true)(
      `lists versions and fetches a version's source for ${tc.label}`,
      async () => {
        const versions = expectResult(await tc.list(), `${tc.label} versions`);
        assert.equal(Array.isArray(versions), true);
        assertCompare(versions.length, '>', 0);
        const v = versions[0];
        assert.equal(typeof v.versionId, 'string');
        assert.equal(typeof v.contentUri, 'string');
        assertCompare(v.contentUri.length, '>', 0);

        // getVersionSource is the same opaque-URI fetch on every handler.
        const src = expectResult(
          await client
            .getTable()
            .getVersionSource(v.contentUri, { analyse: analyseException }),
          'src',
        );
        assert.equal(typeof src, 'string');
        assertCompare(src.length, '>', 0);
      },
    );
  }
});
