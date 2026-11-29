/**
 * The legacy executors (SAP_BASIS 7.40 SP04, spec §6.3): a run and the trace
 * type lists are refused without a request; the trace schedule is the modern
 * executor's, request for request.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ClassExecutor,
  classExecutorDocuments,
  ProgramExecutor,
  programExecutorDocuments,
  type ResultValuesOf,
} from '@mcp-abap-adt/adt-clients';
import {
  AdtObjectErrorCodes,
  type AdtVariant,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { headersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertLength,
  assertNotCalled,
  assertNotContains,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectFailure } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import {
  callsOf,
  mockFn,
} from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { AdtExecutorLegacy } from '../../../clients/AdtExecutorLegacy';
import { ClassExecutorLegacy } from '../../../executors/class/ClassExecutorLegacy';
import { ProgramExecutorLegacy } from '../../../executors/program/ProgramExecutorLegacy';

type Request = Record<string, unknown>;

function connection() {
  const makeAdtRequest = mockFn(async (_request: Request) => ({
    status: 200,
    statusText: 'OK',
    headers: { location: '/sap/bc/adt/runtime/traces/abaptraces/parameters/P' },
    data: '',
  }));
  return {
    conn: { makeAdtRequest } as unknown as IAbapConnection,
    requests: makeAdtRequest,
  };
}

/**
 * The modern executor or the 7.40 one, either: of any variant. The trace
 * members this drives are served on every variant.
 */
type Executor =
  | ClassExecutor<ResultValuesOf<typeof classExecutorDocuments>, AdtVariant>
  | ProgramExecutor<
      ResultValuesOf<typeof programExecutorDocuments>,
      AdtVariant
    >;

describe('legacy executors', () => {
  it('the legacy executor hands out the legacy class and program executors', () => {
    const { conn } = connection();
    const executor = new AdtExecutorLegacy(conn);
    assertInstanceOf(executor.getClassExecutor(), ClassExecutorLegacy);
    assertInstanceOf(executor.getProgramExecutor(), ProgramExecutorLegacy);
  });

  each(describe, [
    [
      'class',
      (c: IAbapConnection): Executor =>
        new ClassExecutorLegacy(c, { results: classExecutorDocuments }),
      (c: IAbapConnection): Executor =>
        new ClassExecutor(c, { results: classExecutorDocuments }),
      { className: 'ZCL_GUARD' },
      '/sap/bc/adt/oo/classrun',
      'measured',
    ],
    [
      'program',
      (c: IAbapConnection): Executor =>
        new ProgramExecutorLegacy(c, { results: programExecutorDocuments }),
      (c: IAbapConnection): Executor =>
        new ProgramExecutor(c, { results: programExecutorDocuments }),
      { programName: 'ZGUARD' },
      '/sap/bc/adt/programs/programrun',
      'not-measured',
    ],
  ] as const)(
    '%s',
    (_name, legacy, modern, target, runEndpoint, runEvidence) => {
      each(it, [
        ['run', runEndpoint, runEvidence],
        ['runWithProfiler', runEndpoint, runEvidence],
        [
          'listObjectTypes',
          '/sap/bc/adt/runtime/traces/abaptraces/objecttypes',
          'not-measured',
        ],
        [
          'listProcessTypes',
          '/sap/bc/adt/runtime/traces/abaptraces/processtypes',
          'not-measured',
        ],
      ])(
        '%s is refused without a request, naming %s (%s)',
        async (member, endpoint, evidence) => {
          const { conn, requests } = connection();
          const executor = legacy(conn) as unknown as Record<
            string,
            (...args: unknown[]) => Promise<never>
          >;
          const args =
            member === 'run'
              ? [target]
              : member === 'runWithProfiler'
                ? [target, { profilerId: 'P1' }]
                : [];

          const error = expectFailure(await executor[member](...args), member);

          assert.equal(error.origin, 'refusal');
          assert.equal(error.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
          assertContains(error.message, member);
          assertContains(error.message, endpoint);
          // A measured absence says so; an unmeasured one says only what
          // discovery shows, and that no run has measured it.
          if (evidence === 'measured') {
            assertContains(error.message, 'has no');
            assertNotContains(error.message, 'not measured');
          } else {
            assertContains(error.message, 'does not advertise');
            assertContains(error.message, 'not measured');
            assertNotContains(error.message, 'has no');
          }
          assertNotCalled(requests);
        },
      );

      it('listRequests, getRequestsByUri and scheduleTrace send what the modern executor sends', async () => {
        const calls = async (build: typeof legacy) => {
          const { conn, requests } = connection();
          const executor = build(conn);
          await executor.listRequests();
          await executor.getRequestsByUri('/sap/bc/adt/oo/classes/zcl_guard');
          await executor.scheduleTrace({
            headers: headersOf(executor, 'scheduleTrace'),
          });
          return callsOf(requests).map(([request]) => request);
        };

        const sent = await calls(legacy);

        assertLength(sent, 3);
        assertEqual(sent, await calls(modern));
      });
    },
  );
});
