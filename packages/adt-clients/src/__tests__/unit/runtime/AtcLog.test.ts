import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AtcLog, atcLogDocuments } from '../../../runtime/atc/AtcLog';
import { assertCalledWith, objectContaining } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

describe('AtcLog', () => {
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

  it('getCheckFailureLogs() delegates to /sap/bc/adt/atc/checkfailures/logs', async () => {
    const connection = createConnectionMock();
    const atcLog = new AtcLog(connection, {
      logger: createLogger(),
      results: atcLogDocuments,
    });

    await atcLog.getCheckFailureLogs();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/atc/checkfailures/logs',
        method: 'GET',
      }),
    );
  });

  it('getCheckFailureLogs() passes options as query params', async () => {
    const connection = createConnectionMock();
    const atcLog = new AtcLog(connection, {
      logger: createLogger(),
      results: atcLogDocuments,
    });

    await atcLog.getCheckFailureLogs({
      displayId: 'D1',
      objName: 'ZCLS',
      objType: 'CLAS',
    });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/atc/checkfailures/logs',
        method: 'GET',
        params: objectContaining({
          displayId: 'D1',
          objName: 'ZCLS',
          objType: 'CLAS',
        }),
      }),
    );
  });

  it('getExecutionLog() delegates to /sap/bc/adt/atc/results/exec123/log', async () => {
    const connection = createConnectionMock();
    const atcLog = new AtcLog(connection, {
      logger: createLogger(),
      results: atcLogDocuments,
    });

    await atcLog.getExecutionLog('exec123');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/atc/results/exec123/log',
        method: 'GET',
      }),
    );
  });
});
