/**
 * A function group's and a function module's ABAP Unit runs: the same
 * `/abapunit/runs` as a class's, naming the object as `FUGR` or `FUNC`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtExecutor } from '../../../clients/AdtExecutor';
import { abapUnitRunnerDocuments } from '../../../executors/abapUnitRunner';
import { FunctionGroupTestRunner } from '../../../executors/functionGroup';
import { FunctionModuleTestRunner } from '../../../executors/functionModule';
import {
  assertContains,
  assertInstanceOf,
  assertLength,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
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
        headers: { location: '/sap/bc/adt/abapunit/runs/RUN' },
        data: '',
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { conn, calls };
}

each(describe, [
  ['FunctionGroupTestRunner', FunctionGroupTestRunner, 'z_group', 'FUGR'],
  ['FunctionModuleTestRunner', FunctionModuleTestRunner, 'z_module', 'FUNC'],
] as const)('%s', (_label, Runner, name, type) => {
  it(`one POST to /runs naming the object as ${type}`, async () => {
    const { conn, calls } = makeConn();

    // One of two runner classes: each gates `run` on its own receiver, so
    // the call goes through what both take.
    const runner: { run(name: string): Promise<unknown> } = new Runner(conn, {
      logger: createLibraryLogger(),
      results: abapUnitRunnerDocuments,
    });
    await runner.run(name);

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/abapunit/runs');
    assertContains(
      String(calls[0].data),
      `<osl:object name="${name.toUpperCase()}" type="${type}"/>`,
    );
  });
});

describe('the executors hand them out', () => {
  it('modern', () => {
    const { conn } = makeConn();

    assertInstanceOf(
      new AdtExecutor(conn).getFunctionGroupTestRunner(),
      FunctionGroupTestRunner,
    );
    assertInstanceOf(
      new AdtExecutor(conn).getFunctionModuleTestRunner(),
      FunctionModuleTestRunner,
    );
  });
});
