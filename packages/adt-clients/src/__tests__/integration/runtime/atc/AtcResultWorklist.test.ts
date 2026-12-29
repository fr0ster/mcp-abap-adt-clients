/**
 * Integration test for a stored ATC result loaded into a worklist
 * (AdtAtc.createWorklist without a check variant, AdtAtc.loadResult,
 * AdtAtc.getObjectSet).
 *
 * What it sends: one GET of the results the test user holds (read-only), one
 * GET of a result by its Display ID, then one POST of `/atc/worklists` with no
 * query, a read of the empty worklist, the PUT that loads the result, a read
 * of the worklist and a read of its `ALL` set.
 *
 * **It leaves one ATC worklist in the system.** A worklist is SAP's per-user
 * session data — rows of the test user, no repository object, no transport —
 * and ADT offers no way to remove it: `DELETE /atc/worklists/{id}` answers
 * `405` (measured on SAP_BASIS 816, 2026-12-29). SAP removes it seven days
 * after its last read. The test logs its id.
 *
 * What it holds the system to is what was measured on SAP_BASIS 816
 * (2026-12-29): the new worklist holds one set, of kind `ALL`, and no object;
 * the PUT answers an empty body; the worklist then uses a set of kind
 * `IMPORTED_RESULT`; the `ALL` set read by its name answers every finding of
 * the result. It skips, with the reason, when the test user holds no stored
 * result with findings.
 *
 * Run: npm test -- src/__tests__/integration/runtime/atc/AtcResultWorklist.test.ts
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, type TestContext } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import { AdtAtc, atcDocuments } from '../../../../runtime/atc/AdtAtc';
import type { ResultValuesOf } from '../../../../utils/resultStrategy';
import {
  assertCompare,
  assertContains,
  assertEqual,
  assertNotContains,
} from '../../../helpers/assertions';
import { gate } from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { analyseException } from '../../../helpers/readings';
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
import { logTestStep } from '../../../helpers/testProgressLogger';

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

// Disabled in test-config.yaml, or no SAP: registered as skipped.
const worklistCase = gate('atc_run', 'adt_atc_result_worklist');

const HEX_DIGITS = '0123456789abcdefABCDEF';

/** A worklist id as SAP sends it: 32 hexadecimal digits, either case. */
const isWorklistId = (id: string): boolean =>
  id.length === 32 && [...id].every((c) => HEX_DIGITS.includes(c));

/** Every value between `open` and `close` in `document`, in order. */
function between(document: string, open: string, close: string): string[] {
  const values: string[] = [];
  let at = document.indexOf(open);
  while (at !== -1) {
    const start = at + open.length;
    const end = document.indexOf(close, start);
    if (end === -1) break;
    values.push(document.slice(start, end));
    at = document.indexOf(open, end);
  }
  return values;
}

const count = (document: string, fragment: string): number =>
  document.split(fragment).length - 1;

const findingsIn = (document: string): number =>
  count(document, '<atcfinding:finding ');

const usedObjectSetOf = (worklist: string): string | undefined =>
  between(worklist, 'atcworklist:usedObjectSet="', '"')[0];

/** The name of the worklist's set of `kind`, read from its `objectSets`. */
function setOfKind(worklist: string, kind: string): string | undefined {
  for (const entry of between(worklist, '<atcworklist:objectSet ', '/>')) {
    if (entry.includes(`atcworklist:kind="${kind}"`))
      return between(entry, 'atcworklist:name="', '"')[0];
  }
  return undefined;
}

describe('ATC result into a worklist (createWorklist, loadResult, getObjectSet)', () => {
  let connection: IAbapConnection | undefined;
  let atc: AdtAtc<ResultValuesOf<typeof atcDocuments>>;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
      throw error;
    }
    atc = new AdtAtc(connection, {
      logger: libraryLogger,
      results: atcDocuments,
    });
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  worklistCase(
    'loads a stored result of the test user into a new worklist and reads it and its ALL set',
    async (t: TestContext) => {
      // The test user's own results: the worklist is the test user's too.
      const user = process.env.SAP_USERNAME?.split('#')[0]
        ?.trim()
        .toUpperCase();
      if (!user) throw new Error('SAP_USERNAME is not set');
      const list = expectResult(
        await atc.listResults({
          createdBy: user,
          ageMin: 0,
          ageMax: 3650,
          analyse: analyseException,
        }),
        'result list',
      );
      const ids = between(
        list,
        '<atcresult:displayId>',
        '</atcresult:displayId>',
      );
      logTestStep(
        `${ids.length} stored ATC results of the test user`,
        testsLogger,
      );

      let displayId: string | undefined;
      let resultFindings = 0;
      for (const id of ids) {
        const one = expectResult(
          await atc.getResult(id, { analyse: analyseException }),
          'result',
        );
        resultFindings = findingsIn(one);
        if (resultFindings > 0) {
          displayId = id;
          break;
        }
      }
      if (displayId === undefined) {
        t.skip(
          `none of the test user's ${ids.length} stored ATC results holds a finding`,
        );
        return;
      }
      logTestStep(
        `result ${displayId}: ${resultFindings} findings`,
        testsLogger,
      );

      const created = expectResult(
        await atc.createWorklist(undefined, { analyse: analyseException }),
        'worklist',
      );
      const worklistId = String(created).trim();
      assertEqual(isWorklistId(worklistId), true);
      // Left in the system: ADT answers DELETE with 405; SAP expires it.
      logTestStep(
        `worklist ${worklistId} created (cannot be deleted through ADT; SAP removes it after seven days)`,
        testsLogger,
      );

      const empty = expectResult(
        await atc.getFindings(worklistId, { analyse: analyseException }),
        'empty worklist',
      );
      const allSet = setOfKind(empty, 'ALL');
      if (allSet === undefined) throw new Error('no set of kind ALL');
      assertEqual(usedObjectSetOf(empty), allSet);
      assertNotContains(empty, '<atcobject:object ');

      const loaded = expectResult(
        await atc.loadResult(worklistId, displayId, {
          analyse: analyseException,
        }),
        'load',
      );
      assertEqual(loaded, '');

      const worklist = expectResult(
        await atc.getFindings(worklistId, { analyse: analyseException }),
        'loaded worklist',
      );
      const imported = setOfKind(worklist, 'IMPORTED_RESULT');
      if (imported === undefined)
        throw new Error('no set of kind IMPORTED_RESULT after the load');
      assertEqual(usedObjectSetOf(worklist), imported);
      const importedFindings = findingsIn(worklist);
      assertCompare(importedFindings, '>', 0);

      const all = expectResult(
        await atc.getObjectSet(worklistId, allSet, {
          analyse: analyseException,
        }),
        'ALL set',
      );
      assertContains(all, `atcworklist:id="${worklistId}"`);
      assertEqual(usedObjectSetOf(all), allSet);
      const allFindings = findingsIn(all);
      logTestStep(
        `imported set: ${importedFindings} findings; ALL set: ${allFindings}; result: ${resultFindings}`,
        testsLogger,
      );
      // Measured: the imported set may leave objects out, the ALL set holds
      // every finding of the result.
      assertCompare(allFindings, '>=', importedFindings);
      assertEqual(allFindings, resultFindings);
    },
  );
});
