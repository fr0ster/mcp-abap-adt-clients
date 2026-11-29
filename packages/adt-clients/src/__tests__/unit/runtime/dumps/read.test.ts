import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  buildDumpIdPrefix,
  buildRuntimeDumpsUserQuery,
  getRuntimeDumpById,
  listRuntimeDumps,
  listRuntimeDumpsByUser,
} from '../../../../runtime/dumps/read';
import {
  assertCalledWith,
  assertNotContains,
  assertNthCalledWith,
  objectContaining,
  stringContaining,
} from '../../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../../helpers/mockFn';

describe('runtime/dumps/read', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;
  }

  it('buildDumpIdPrefix composes prefix from components', () => {
    assert.equal(
      buildDumpIdPrefix('20260331215347', 'HOSTNAME', 'SID', '00'),
      '20260331215347HOSTNAME_SID_00',
    );
  });

  it('buildRuntimeDumpsUserQuery returns undefined when user is not provided', () => {
    assert.equal(buildRuntimeDumpsUserQuery(undefined), undefined);
    assert.equal(buildRuntimeDumpsUserQuery('   '), undefined);
  });

  it('buildRuntimeDumpsUserQuery builds user filter query', () => {
    assert.equal(
      buildRuntimeDumpsUserQuery('DEVELOPER'),
      'and( equals( user, DEVELOPER ) )',
    );
  });

  it('listRuntimeDumps requests all dumps when no options are provided', async () => {
    const connection = createConnectionMock();

    await listRuntimeDumps(connection);

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dumps',
        method: 'GET',
      }),
    );
  });

  it('listRuntimeDumps appends from and to params when provided', async () => {
    const connection = createConnectionMock();

    await listRuntimeDumps(connection, {
      from: '20260401000000',
      to: '20260402235959',
      top: 10,
    });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: stringContaining('from=20260401000000'),
      }),
    );
    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: stringContaining('to=20260402235959'),
      }),
    );
  });

  it('listRuntimeDumps omits from and to when not provided', async () => {
    const connection = createConnectionMock();

    await listRuntimeDumps(connection, { top: 5 });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assertNotContains(call.url, 'from=');
    assertNotContains(call.url, 'to=');
  });

  it('listRuntimeDumpsByUser falls back to all dumps when user is missing', async () => {
    const connection = createConnectionMock();

    await listRuntimeDumpsByUser(connection, undefined, { top: 50 });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dumps?%24top=50',
        method: 'GET',
      }),
    );
  });

  it('listRuntimeDumpsByUser uses query filter when user is provided', async () => {
    const connection = createConnectionMock();

    await listRuntimeDumpsByUser(connection, 'DEVELOPER', {
      inlinecount: 'allpages',
      top: 50,
    });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dumps?%24query=and%28+equals%28+user%2C+DEVELOPER+%29+%29&%24inlinecount=allpages&%24top=50',
        method: 'GET',
      }),
    );
  });

  it('getRuntimeDumpById requests the dump payload', async () => {
    const connection = createConnectionMock();

    await getRuntimeDumpById(connection, 'ABCDEF1234567890');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/dump/ABCDEF1234567890',
        method: 'GET',
      }),
    );
  });

  it('getRuntimeDumpById supports summary and formatted views', async () => {
    const connection = createConnectionMock();

    await getRuntimeDumpById(connection, 'ABCDEF1234567890', {
      view: 'summary',
    });
    await getRuntimeDumpById(connection, 'ABCDEF1234567890', {
      view: 'formatted',
    });

    assertNthCalledWith(
      connection.makeAdtRequest,
      1,
      objectContaining({
        url: '/sap/bc/adt/runtime/dump/ABCDEF1234567890/summary',
        method: 'GET',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      2,
      objectContaining({
        url: '/sap/bc/adt/runtime/dump/ABCDEF1234567890/formatted',
        method: 'GET',
      }),
    );
  });
});
