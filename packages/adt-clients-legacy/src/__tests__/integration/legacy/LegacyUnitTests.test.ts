/**
 * The legacy ABAP Unit runners on SAP_BASIS 7.40 SP04 over RFC (spec §6, §11.2).
 *
 * Measured: `POST /sap/bc/adt/abapunit/testruns` with `<options>` answers the
 * finished result — the methods that ran — for a class, a report, a function
 * group, and a function module (whose URI runs its group's tests). Every legacy
 * runner sends that one request: class, program and group `run` and `runSync`,
 * and the module's `runSync`. Each is asserted here on the recorder — one POST
 * to `testruns`, `<options>` in its body, answered `200` — and on the answer:
 * at least one `testMethod`.
 *
 * Nothing is created here: the case names the fixtures `npm run legacy:setup`
 * creates in `$TMP` (ZCL_LG7_FX_UNIT, ZLG7_FX_UNIT, ZLG7_FX with
 * Z_LG7_FX_UNIT and its test include — one passing, one failing test each;
 * sources in `abap/`), and the run leaves them for the next; `npm run
 * legacy:teardown` removes them. Runs on a legacy configuration over RFC with
 * case `legacy_740/legacy_unit_runners` enabled:
 * npm run test:detached -- integration/legacy/LegacyUnitTests
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import {
  assertCompare,
  assertContains,
  assertEqual,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectResult } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import {
  after,
  before,
} from '../../../../../adt-clients/src/__tests__/helpers/liveHooks';
import { analyseException } from '../../../../../adt-clients/src/__tests__/helpers/readings';
import {
  type CaseParams,
  closeLegacySession,
  type LegacySession,
  lineOf,
  openLegacySession,
  param,
  sentSince,
  withLegacyCase,
} from '../../helpers/legacyLive';
import { describeLegacyRfc } from '../../helpers/legacyRfc';

const TESTRUNS = 'POST /sap/bc/adt/abapunit/testruns';

const SPACE = [' ', '\n', '\t', '\r'];

/** The value of `attribute` in a start tag, or `undefined`. */
function attributeOf(tag: string, attribute: string): string | undefined {
  const key = `${attribute}="`;
  let at = tag.indexOf(key);
  while (at !== -1) {
    if (SPACE.includes(tag.charAt(at - 1))) {
      const start = at + key.length;
      const close = tag.indexOf('"', start);
      return close === -1 ? undefined : tag.slice(start, close);
    }
    at = tag.indexOf(key, at + 1);
  }
  return undefined;
}

/**
 * The names of the methods a result document reports: the `adtcore:name` of
 * every `<testMethod` element (not `<testMethods`). Plain string code over the
 * server's XML, no regular expression.
 */
function methodsOf(document: string): string[] {
  const names: string[] = [];
  const OPEN = '<testMethod';
  let at = document.indexOf(OPEN);
  while (at !== -1) {
    const end = document.indexOf('>', at);
    if (end === -1) break;
    if (SPACE.includes(document.charAt(at + OPEN.length))) {
      const name = attributeOf(document.slice(at, end), 'adtcore:name');
      if (name !== undefined) names.push(name);
    }
    at = document.indexOf(OPEN, end);
  }
  return names;
}

interface RunCase {
  readonly title: string;
  readonly call: (session: LegacySession) => Promise<IAdtResponse<unknown>>;
}

function runCases(params: CaseParams): RunCase[] {
  const className = () => param(params, 'class_name');
  const programName = () => param(params, 'program_name');
  const groupName = () => param(params, 'function_group_name');
  const moduleName = () => param(params, 'function_module_name');
  return [
    {
      title: 'class run',
      call: (s) =>
        s.executor
          .getClassTestRunner()
          .run(className(), { analyse: analyseException }),
    },
    {
      title: 'class runSync',
      call: (s) =>
        s.executor
          .getClassTestRunner()
          .runSync(className(), { analyse: analyseException }),
    },
    {
      title: 'program run',
      call: (s) =>
        s.executor
          .getProgramTestRunner()
          .run(programName(), { analyse: analyseException }),
    },
    {
      title: 'program runSync',
      call: (s) =>
        s.executor
          .getProgramTestRunner()
          .runSync(programName(), { analyse: analyseException }),
    },
    {
      title: 'function group run',
      call: (s) =>
        s.executor
          .getFunctionGroupTestRunner()
          .run(groupName(), { analyse: analyseException }),
    },
    {
      title: 'function group runSync',
      call: (s) =>
        s.executor
          .getFunctionGroupTestRunner()
          .runSync(groupName(), { analyse: analyseException }),
    },
    {
      title: 'function module runSync',
      call: (s) =>
        s.executor.getFunctionModuleTestRunner().runSync(
          {
            functionGroupName: groupName(),
            functionModuleName: moduleName(),
          },
          { analyse: analyseException },
        ),
    },
  ];
}

describeLegacyRfc('Legacy 7.40 SP04 over RFC — ABAP Unit runners', () => {
  withLegacyCase('legacy_unit_runners', (params) => {
    let session: LegacySession | undefined;
    const current = () => session as LegacySession;

    before(async () => {
      session = await openLegacySession();
    });

    after(async () => {
      await closeLegacySession(session);
    });

    for (const { title, call } of runCases(params)) {
      it(`${title} sends one testruns POST with <options> and answers the methods`, async () => {
        const { recorder } = current();
        const mark = recorder.requests.length;

        const document = String(expectResult(await call(current()), title));

        const sent = sentSince(recorder, mark);
        assertEqual(sent.map(lineOf), [TESTRUNS]);
        assertContains(String(sent[0]?.data ?? ''), '<options>');
        assert.equal(sent[0]?.status, 200);
        assertCompare(methodsOf(document).length, '>', 0);
      });
    }
  });
});
