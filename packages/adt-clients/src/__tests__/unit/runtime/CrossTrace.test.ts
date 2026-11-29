import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  CrossTrace,
  crossTraceDocuments,
} from '../../../runtime/traces/CrossTraceDomain';
import { assertCalledWith, objectContaining } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

describe('CrossTrace', () => {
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

  it('list() delegates to /sap/bc/adt/crosstrace/traces', async () => {
    const connection = createConnectionMock();
    const crossTrace = new CrossTrace(connection, {
      logger: createLogger(),
      results: crossTraceDocuments,
    });

    await crossTrace.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/crosstrace/traces',
        method: 'GET',
      }),
    );
  });

  it('getById() delegates to /sap/bc/adt/crosstrace/traces/TRACE001', async () => {
    const connection = createConnectionMock();
    const crossTrace = new CrossTrace(connection, {
      logger: createLogger(),
      results: crossTraceDocuments,
    });

    await crossTrace.getById('TRACE001');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/crosstrace/traces/TRACE001',
        method: 'GET',
      }),
    );
  });

  it('getRecords() delegates to /sap/bc/adt/crosstrace/traces/TRACE001/records', async () => {
    const connection = createConnectionMock();
    const crossTrace = new CrossTrace(connection, {
      logger: createLogger(),
      results: crossTraceDocuments,
    });

    await crossTrace.getRecords('TRACE001');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/crosstrace/traces/TRACE001/records',
        method: 'GET',
      }),
    );
  });

  it('getRecordContent() delegates to /sap/bc/adt/crosstrace/traces/TRACE001/records/3/content', async () => {
    const connection = createConnectionMock();
    const crossTrace = new CrossTrace(connection, {
      logger: createLogger(),
      results: crossTraceDocuments,
    });

    await crossTrace.getRecordContent('TRACE001', 3);

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/crosstrace/traces/TRACE001/records/3/content',
        method: 'GET',
      }),
    );
  });

  it('getActivations() delegates to /sap/bc/adt/crosstrace/activations', async () => {
    const connection = createConnectionMock();
    const crossTrace = new CrossTrace(connection, {
      logger: createLogger(),
      results: crossTraceDocuments,
    });

    await crossTrace.getActivations();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/crosstrace/activations',
        method: 'GET',
      }),
    );
  });
});
