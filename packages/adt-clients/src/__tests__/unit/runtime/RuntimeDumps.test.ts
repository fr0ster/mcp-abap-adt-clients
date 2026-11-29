import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  RuntimeDumps,
  runtimeDumpsDocuments,
} from '../../../runtime/dumps/RuntimeDumps';
import {
  assertCalledWith,
  assertMatch,
  objectContaining,
} from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

describe('RuntimeDumps', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;
  }

  function createLogger() {
    return {
      log: mockFn(),
      error: mockFn(),
      warn: mockFn(),
      debug: mockFn(),
    } as any;
  }

  it('list() URL contains $top=10 when top option is provided', async () => {
    const connection = createConnectionMock();
    const dumps = new RuntimeDumps(connection, {
      logger: createLogger(),
      results: runtimeDumpsDocuments,
    });

    await dumps.list({ top: 10 });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    // URLSearchParams encodes $ as %24; verify the parameter is present
    assertMatch(call.url, /%24top=10|\$top=10/);
  });

  it('getById() delegates to /sap/bc/adt/runtime/dump/DUMP123', async () => {
    const connection = createConnectionMock();
    const dumps = new RuntimeDumps(connection, {
      logger: createLogger(),
      results: runtimeDumpsDocuments,
    });

    await dumps.getById('DUMP123');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dump/DUMP123',
        method: 'GET',
      }),
    );
  });

  it('getById() with view=summary delegates to /sap/bc/adt/runtime/dump/DUMP123/summary', async () => {
    const connection = createConnectionMock();
    const dumps = new RuntimeDumps(connection, {
      logger: createLogger(),
      results: runtimeDumpsDocuments,
    });

    await dumps.getById('DUMP123', { view: 'summary' });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dump/DUMP123/summary',
        method: 'GET',
      }),
    );
  });

  it('buildIdPrefix() composes the correct prefix string', () => {
    const dumps = new RuntimeDumps({} as unknown as IAbapConnection, {
      logger: {
        log: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as any,
      results: runtimeDumpsDocuments,
    });

    const prefix = dumps.buildIdPrefix(
      '20260331215347',
      'HOSTNAME',
      'SID',
      '00',
    );

    assert.equal(prefix, '20260331215347HOSTNAME_SID_00');
  });

  it('buildUserQuery() returns undefined when user is empty', () => {
    const dumps = new RuntimeDumps({} as unknown as IAbapConnection, {
      logger: {
        log: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as any,
      results: runtimeDumpsDocuments,
    });

    assert.equal(dumps.buildUserQuery(), undefined);
    assert.equal(dumps.buildUserQuery(''), undefined);
    assert.equal(dumps.buildUserQuery('   '), undefined);
  });

  it('buildUserQuery() returns ADT query expression for a given user', () => {
    const dumps = new RuntimeDumps({} as unknown as IAbapConnection, {
      logger: {
        log: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as any,
      results: runtimeDumpsDocuments,
    });

    const query = dumps.buildUserQuery('DEVELOPER');

    assert.equal(query, 'and( equals( user, DEVELOPER ) )');
  });
});
