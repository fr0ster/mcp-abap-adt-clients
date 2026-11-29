/**
 * Running a report's ABAP Unit tests on 7.40: `run` is the synchronous
 * `/testruns` POST, and there is no run to poll. The fixtures are the root
 * package's `programTestRunner.test.ts`'s.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  classTestRunnerDocuments,
  programTestRunnerDocuments,
} from '@mcp-abap-adt/adt-clients';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertLength,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectFailure } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import { createLibraryLogger } from '../../../../../adt-clients/src/__tests__/helpers/testLogger';
import { AdtExecutorLegacy } from '../../../clients/AdtExecutorLegacy';
import { ClassTestRunnerLegacy } from '../../../executors/class/ClassTestRunnerLegacy';
import { ProgramTestRunnerLegacy } from '../../../executors/program/ProgramTestRunnerLegacy';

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
  it('the legacy executor hands out the legacy one', () => {
    const { conn } = makeConn();

    assertInstanceOf(
      new AdtExecutorLegacy(conn).getProgramTestRunner(),
      ProgramTestRunnerLegacy,
    );
  });
});

describe('ProgramTestRunnerLegacy', () => {
  it("refuses to poll or fetch without a request, with the class runner's reason", async () => {
    const { conn, calls } = makeConn();
    const runner = new ProgramTestRunnerLegacy(conn, {
      logger: createLibraryLogger(),
      results: programTestRunnerDocuments,
    });
    const classRunner = new ClassTestRunnerLegacy(conn, {
      logger: createLibraryLogger(),
      results: classTestRunnerDocuments,
    });

    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    const status = expectFailure(await runner.getStatus(), 'status');
    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    const result = expectFailure(await runner.getResult(), 'result');

    assertEqual(
      status,
      // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
      expectFailure(await classRunner.getStatus(), 'class status'),
    );
    assertEqual(
      result,
      // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
      expectFailure(await classRunner.getResult(), 'class result'),
    );
    assert.equal(status.origin, 'refusal');
    assert.equal(status.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    assertLength(calls, 0);
  });

  it('run is one POST to /testruns, not /runs: on 7.40 that POST is the run', async () => {
    const { conn, calls } = makeConn();

    await new ProgramTestRunnerLegacy(conn, {
      logger: createLibraryLogger(),
      results: programTestRunnerDocuments,
    }).run('ZR_REPORT');

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/abapunit/testruns');
    assertContains(String(calls[0].data), '<options>');
  });
});
