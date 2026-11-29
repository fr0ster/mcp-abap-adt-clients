import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  DdicActivation,
  ddicActivationDocuments,
} from '../../../runtime/ddic/DdicActivation';
import { assertCalledWith, objectContaining } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

describe('DdicActivation', () => {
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

  it('getGraph() delegates to /sap/bc/adt/ddic/logs/activationgraph', async () => {
    const connection = createConnectionMock();
    const activation = new DdicActivation(connection, {
      logger: createLogger(),
      results: ddicActivationDocuments,
    });

    await activation.getGraph();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/ddic/logs/activationgraph',
        method: 'GET',
      }),
    );
  });

  it('getGraph() passes options as query params', async () => {
    const connection = createConnectionMock();
    const activation = new DdicActivation(connection, {
      logger: createLogger(),
      results: ddicActivationDocuments,
    });

    await activation.getGraph({
      objectName: 'ZTABLE',
      objectType: 'TABL',
      logName: 'LOG1',
    });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/ddic/logs/activationgraph',
        method: 'GET',
        params: objectContaining({
          objectName: 'ZTABLE',
          objectType: 'TABL',
          logName: 'LOG1',
        }),
      }),
    );
  });
});
