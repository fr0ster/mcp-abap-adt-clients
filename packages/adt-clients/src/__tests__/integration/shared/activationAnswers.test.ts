/**
 * What an activation answers, and what the library and `analyseActivation`
 * make of it, on a live on-premise system (fr0ster/mcp-abap-adt#351; the measurements of S/4HANA 2025, recorded in `corpus/adt/answers/` as
 * `activation-*-s4-2025`).
 *
 * - discovery lists `/sap/bc/adt/activation/runs`;
 * - a class written inactive: the default activation (`preauditRequested=true`)
 *   activates it; activating it again with `false` answers the silent
 *   checklist, the member sends that POST alone, the caller reads the
 *   inactive list exactly once (49.0.0), and the answer is nothing to
 *   activate;
 * - a function group whose main program was changed, its reference alone:
 *   `true` answers `ioc:inactiveObjects`, not activated, the group in
 *   `stillInactive`; `false` answers the silent checklist, the caller reads
 *   the list once, still not activated; the second step — `activateObjects` with the
 *   group and its main program, `false` — activates both.
 *
 * Each test creates its own object and deletes it, also when a step failed.
 * Every request is asserted on what the connection recorded.
 *
 * Run: npm test -- integration/shared/activationAnswers
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  ACTIVATION_RUNS_COLLECTION,
  analyseActivation,
  analyseDeletion,
  analyseException,
  utilDiscoveryCollections,
} from '@mcp-abap-adt/adt-strategies';
import {
  ADT_NO_FAILURE,
  type IAdtResponse,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../clients/AdtClient';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { buildObjectUri } from '../../../utils/activationUtils';
import { wireItself } from '../../../utils/resultStrategy';
import { isCloudEnvironment } from '../../../utils/systemInfo';
import { activationJudged } from '../../helpers/activationJudged';
import { integrationHeadersOf } from '../../helpers/adtHeaders';
import {
  arrayContaining,
  assertContains,
  assertEqual,
} from '../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../helpers/caseGate';
import { CleanupSteps } from '../../helpers/cleanupSteps';
import { expectFailure, expectResult } from '../../helpers/contract';
import { judged } from '../../helpers/judged';
import { after, before } from '../../helpers/liveHooks';
import { removeLeftover } from '../../helpers/objectPresence';
import { sourceDirOf } from '../../helpers/packagePaths';
import {
  type RequestRecorder,
  recordRequests,
} from '../../helpers/requestRecorder';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createTestsLogger,
} from '../../helpers/testLogger';

const {
  resolvePackageName,
  resolveTransportRequest,
  getTimeout,
  writeSource,
} = require('../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const testsLogger: ILogger = createTestsLogger();

const HANDLER = 'activation_answers';
const CASE = 'adt_activation_answers';
const ACTIVATION = '/sap/bc/adt/activation?method=activate&preauditRequested=';
const INACTIVE = 'GET /sap/bc/adt/activation/inactiveobjects';

describe('Activation answers (fr0ster/mcp-abap-adt#351)', () => {
  let connection: IAbapConnection;
  let recorder: RequestRecorder<IAbapConnection>;
  let client: AdtClient;
  let params: Record<string, string> = {};
  let packageName = '';
  let transportRequest = '';

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      recorder = recordRequests(connection);
      const isCloud = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(connection, isCloud);
      ({ client } = await createTestAdtClient(
        recorder.connection,
        testsLogger,
        systemContext,
      ));
      const testCase = configuredCase(HANDLER, CASE);
      if (!testCase) throw new Error(missingCaseMessage(HANDLER, CASE));
      params = testCase.params ?? {};
      packageName = resolvePackageName(params.package_name);
      transportRequest = resolveTransportRequest(params.transport_request);
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  /** The requests since `mark`, each as `METHOD url`. */
  const sentSince = (mark: number): string[] =>
    recorder.requests.slice(mark).map((r) => `${r.method} ${r.url}`);

  /** The inactive list as it came, for the caller's judgement. */
  const inactiveList = () =>
    client
      .getUtils({ ...utilDocuments, inactive: wireItself })
      .getInactiveObjects({ analyse: analyseException });

  /** Whether the inactive list names `uri`. */
  const listed = async (uri: string): Promise<boolean> => {
    const list = expectResult(
      await client.getUtils().getInactiveObjects({ analyse: analyseException }),
      'getInactiveObjects',
    );
    return String(list).toLowerCase().includes(`"${uri}"`);
  };

  gate(HANDLER, CASE)(
    'discovery lists /sap/bc/adt/activation/runs',
    async () => {
      const collections = expectResult(
        await client
          .getUtils({ ...utilDocuments, discovery: utilDiscoveryCollections })
          .discovery({}, { analyse: analyseException }),
        'discovery',
      );
      assert.equal(collections.has('/sap/bc/adt/activation'), true);
      assert.equal(collections.has(ACTIVATION_RUNS_COLLECTION), true);
    },
    getTimeout('read') ?? 120000,
  );

  gate(HANDLER, CASE)(
    'a class: the default activation activates; again with preauditRequested=false is nothing to activate, read once from the inactive list',
    async () => {
      const className = params.class_name;
      const config = { className, transportRequest };
      const uri = `/sap/bc/adt/oo/classes/${className.toLowerCase()}`;
      const cls = client.getClass();
      const remove = () =>
        cls.delete(config, {
          headers: integrationHeadersOf(cls, 'delete'),
          analyse: judged(analyseDeletion),
        });
      await removeLeftover(
        `leftover class ${className}`,
        () => cls.readMetadata({ className }, { analyse: analyseException }),
        remove,
      );

      const cleanup = new CleanupSteps();
      try {
        expectResult(
          await cls.create(
            {
              className,
              packageName,
              transportRequest,
              description: params.description,
            },
            {
              headers: integrationHeadersOf(cls, 'create'),
              analyse: analyseException,
            },
          ),
          'create class',
        );
        await writeSource(
          cls,
          config,
          {
            source: [
              `CLASS ${className.toLowerCase()} DEFINITION PUBLIC FINAL CREATE PUBLIC.`,
              '  PUBLIC SECTION.',
              '    METHODS probe RETURNING VALUE(result) TYPE i.',
              'ENDCLASS.',
              `CLASS ${className.toLowerCase()} IMPLEMENTATION.`,
              '  METHOD probe.',
              '    result = 751.',
              '  ENDMETHOD.',
              'ENDCLASS.',
            ].join('\n'),
          },
          testsLogger,
        );
        assert.equal(await listed(uri), true);

        let mark = recorder.requests.length;
        expectResult(
          await cls.activate(
            { className },
            {
              headers: integrationHeadersOf(cls, 'activate'),
              analyse: judged(analyseActivation),
            },
          ),
          'activate, default',
        );
        assertEqual(sentSince(mark), [`POST ${ACTIVATION}true`]);
        assert.equal(await listed(uri), false);

        // Again with preauditRequested=false: the silent checklist. The
        // member sends the activation alone; the caller reads the list once
        // (49.0.0, the recipe in helpers/activationJudged.ts).
        mark = recorder.requests.length;
        const again = await activationJudged(
          (analyse) =>
            cls.activate(
              { className },
              {
                headers: integrationHeadersOf(cls, 'activate'),
                preauditRequested: false,
                analyse,
              },
            ),
          inactiveList,
          [buildObjectUri(className, 'CLAS/OC')],
        );
        assert.equal(again.verdict, ADT_NO_FAILURE);
        assert.equal(again.listRead, true);
        assertEqual(sentSince(mark), [`POST ${ACTIVATION}false`, INACTIVE]);
      } catch (error) {
        cleanup.record('test', error);
      } finally {
        await cleanup.run(`delete class ${className}`, remove, {
          checkAnswer: true,
        });
        await cleanup.run(`class ${className} is gone`, () =>
          expectAbsent(
            () =>
              cls.readMetadata({ className }, { analyse: analyseException }),
            `class ${className}`,
          ),
        );
      }
      cleanup.finish();
    },
    getTimeout('long') ?? 600000,
  );

  gate(HANDLER, CASE)(
    'a function group alone: true is not activated with stillInactive; false is the silent checklist, not activated; the second step through activateObjects activates',
    async () => {
      const group = params.function_group_name;
      const mainProgram = `SAPL${group.toUpperCase()}`;
      const uri = `/sap/bc/adt/functions/groups/${group.toLowerCase()}`;
      const config = { functionGroupName: group, transportRequest };
      const handler = client.getFunctionGroup();
      const utils = client.getUtils();
      const remove = () =>
        handler.delete(config, {
          headers: integrationHeadersOf(handler, 'delete'),
          analyse: judged(analyseDeletion),
        });
      await removeLeftover(
        `leftover function group ${group}`,
        () =>
          handler.readMetadata(
            { functionGroupName: group },
            { analyse: analyseException },
          ),
        remove,
      );

      const cleanup = new CleanupSteps();
      try {
        expectResult(
          await handler.create(
            {
              functionGroupName: group,
              packageName,
              transportRequest,
              description: params.description,
            },
            {
              headers: integrationHeadersOf(handler, 'create'),
              analyse: analyseException,
            },
          ),
          'create function group',
        );
        // A fresh group is created active: its main program is changed, so
        // the group and SAPL<group> are inactive (measured on S/4HANA 2025).
        const main = expectResult(
          await handler.read({ functionGroupName: group }, 'active', {
            analyse: analyseException,
          }),
          'read the main program',
        );
        await writeSource(
          handler,
          config,
          {
            source: `${String(main)}\n* changed by the activation answers test`,
          },
          testsLogger,
        );
        assert.equal(await listed(uri), true);

        // The group's reference alone, preauditRequested=true.
        let mark = recorder.requests.length;
        const notActivated = expectFailure(
          await utils.activateObjects([{ type: 'FUGR/F', name: group }], true, {
            headers: integrationHeadersOf(utils, 'activateObjects'),
            analyse: judged(analyseActivation),
          }),
          'the group alone, preauditRequested=true',
        );
        assertEqual(sentSince(mark), [`POST ${ACTIVATION}true`]);
        assertContains(
          notActivated.message,
          'SAP answered the objects still inactive',
        );
        assertContains(stillInactiveUris(notActivated), uri);
        assert.equal(await listed(uri), true);

        // The same reference, preauditRequested=false: the silent checklist;
        // the caller reads the list once and judges by it.
        mark = recorder.requests.length;
        const judgedSilent = await activationJudged(
          (analyse) =>
            utils.activateObjects([{ type: 'FUGR/F', name: group }], false, {
              headers: integrationHeadersOf(utils, 'activateObjects'),
              analyse,
            }),
          inactiveList,
          [buildObjectUri(group, 'FUGR/F')],
        );
        assertEqual(sentSince(mark), [`POST ${ACTIVATION}false`, INACTIVE]);
        if (
          judgedSilent.verdict === ADT_NO_FAILURE ||
          !('stillInactive' in judgedSilent.verdict)
        ) {
          throw new Error('the group alone, false: expected not activated');
        }
        const silent = judgedSilent.verdict;
        assertContains(silent.message, 'the inactive list still names');
        assertEqual(stillInactiveUris(silent), arrayContaining([uri]));

        // The second step: the group and its main program, false. The main
        // program's reference is the one the library builds for it — `FUGR/I`
        // `SAPL<group>` under the group — which E1 measured activating on
        // 2026-11-09. The preaudit answer's own form of it (`source/main`,
        // typed `FUGR/F`, with the group as `parentUri`) was measured
        // activating too (corpus `activation-group-second-step-s4-2025`).
        mark = recorder.requests.length;
        expectResult(
          await utils.activateObjects(
            [
              { type: 'FUGR/F', name: group },
              { type: 'FUGR/I', name: mainProgram, parentName: group },
            ],
            false,
            {
              headers: integrationHeadersOf(utils, 'activateObjects'),
              analyse: judged(analyseActivation),
            },
          ),
          'the second step',
        );
        // One request, and nothing after it: the answer stated the
        // activation, so no inactive-list read follows.
        assertEqual(sentSince(mark), [`POST ${ACTIVATION}false`]);
        const body = String(recorder.requests[mark]?.data);
        assertContains(
          body,
          `adtcore:uri="${uri}" adtcore:type="FUGR/F" adtcore:name="${group}"`,
        );
        assertContains(
          body,
          `adtcore:type="FUGR/I" adtcore:name="${mainProgram}"`,
        );
        assert.equal(await listed(uri), false);
      } catch (error) {
        cleanup.record('test', error);
      } finally {
        await cleanup.run(`delete function group ${group}`, remove, {
          checkAnswer: true,
        });
        await cleanup.run(`function group ${group} is gone`, () =>
          expectAbsent(
            () =>
              handler.readMetadata(
                { functionGroupName: group },
                { analyse: analyseException },
              ),
            `function group ${group}`,
          ),
        );
      }
      cleanup.finish();
    },
    getTimeout('long') ?? 600000,
  );
});

/**
 * The object is gone: its metadata read answers `404`, as the measurement probe
 * confirmed each deletion. Anything else — a document, another status —
 * throws, so a leftover fails the test.
 */
async function expectAbsent(
  read: () => Promise<IAdtResponse<unknown>>,
  what: string,
): Promise<void> {
  const answer = await read();
  if (answer.ok) throw new Error(`${what} is still there after its delete`);
  const status = answer.getError().response?.status;
  if (status !== 404)
    throw new Error(
      `${what}: the read after its delete answered ${status ?? 'no status'}, not 404`,
    );
}

/** The uris of a failure's `stillInactive`, when it carries one. */
function stillInactiveUris(failure: object): string[] {
  if (!('stillInactive' in failure) || !Array.isArray(failure.stillInactive))
    return [];
  return failure.stillInactive.flatMap((entry: unknown) =>
    typeof entry === 'object' &&
    entry !== null &&
    'uri' in entry &&
    typeof entry.uri === 'string'
      ? [entry.uri]
      : [],
  );
}
