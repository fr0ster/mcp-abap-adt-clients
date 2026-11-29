/**
 * Running a report's ABAP Unit tests: the same `/abapunit/runs` as a class's,
 * naming the report as `osl:object type="PROG"`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { unitTestRunId } from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtExecutor } from '../../../clients/AdtExecutor';
import {
  ProgramTestRunner,
  programTestRunnerDocuments,
} from '../../../executors/program/ProgramTestRunner';
import {
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertLength,
} from '../../helpers/assertions';
import { expectResult } from '../../helpers/contract';
import { createLibraryLogger } from '../../helpers/testLogger';

type Call = { url: string; method: string; data?: unknown };

function makeConn() {
  const calls: Call[] = [];
  const conn = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    makeAdtRequest: async (call: Call) => {
      calls.push(call);
      return {
        status: 201,
        statusText: 'Created',
        headers: { location: '/sap/bc/adt/abapunit/runs/0CC47A-RUN' },
        data: '',
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { conn, calls };
}

describe('ProgramTestRunner', () => {
  it('one POST to /runs naming the report as PROG, and the id from the header', async () => {
    const { conn, calls } = makeConn();
    const runner = new ProgramTestRunner(conn, {
      logger: createLibraryLogger(),
      results: {
        ...programTestRunnerDocuments,
        run: unitTestRunId,
      },
    });

    const runId = expectResult(await runner.run('zr_report'), 'start a run');

    assert.equal(runId, '0CC47A-RUN');
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/abapunit/runs');
    assertContains(
      String(calls[0].data),
      '<osl:object name="ZR_REPORT" type="PROG"/>',
    );
  });

  it('asks about a run by its id, as a class runner does', async () => {
    const { conn, calls } = makeConn();
    const runner = new ProgramTestRunner(conn, {
      logger: createLibraryLogger(),
      results: programTestRunnerDocuments,
    });

    await runner.getStatus('0CC47A-RUN', false);
    await runner.getResult('0CC47A-RUN');

    assertEqual(
      calls.map((c) => `${c.method} ${c.url}`),
      [
        'GET /sap/bc/adt/abapunit/runs/0CC47A-RUN',
        'GET /sap/bc/adt/abapunit/results/0CC47A-RUN',
      ],
    );
  });

  it('is what AdtExecutor hands out', () => {
    const { conn } = makeConn();

    assertInstanceOf(
      new AdtExecutor(conn).getProgramTestRunner(),
      ProgramTestRunner,
    );
  });
});
