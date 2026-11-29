import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  St05Trace,
  st05TraceDocuments,
} from '../../../runtime/traces/St05Trace';
import { assertCalledWith, objectContaining } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

describe('St05Trace', () => {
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

  it('getState() delegates to /sap/bc/adt/st05/trace/state', async () => {
    const connection = createConnectionMock();
    const trace = new St05Trace(connection, {
      logger: createLogger(),
      results: st05TraceDocuments,
    });

    await trace.getState();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/st05/trace/state',
        method: 'GET',
      }),
    );
  });

  it('getDirectory() delegates to /sap/bc/adt/st05/trace/directory', async () => {
    const connection = createConnectionMock();
    const trace = new St05Trace(connection, {
      logger: createLogger(),
      results: st05TraceDocuments,
    });

    await trace.getDirectory();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/st05/trace/directory',
        method: 'GET',
      }),
    );
  });
});
