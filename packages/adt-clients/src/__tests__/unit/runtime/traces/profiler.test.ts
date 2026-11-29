import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  buildTraceParametersXml,
  createTraceParameters,
  getTraceDbAccesses,
  getTraceHitList,
  getTraceRequestsByUri,
  getTraceStatements,
  listObjectTypes,
  listProcessTypes,
  listTraceFiles,
  listTraceRequests,
  normalizeProfilerTraceId,
} from '../../../../runtime/traces/profiler';
import { headersFor } from '../../../helpers/adtHeaders';
import {
  assertCalledWith,
  assertContains,
  assertNthCalledWith,
  objectContaining,
} from '../../../helpers/assertions';
import { mockFn, resolves } from '../../../helpers/mockFn';

describe('runtime/traces/profiler', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;
  }

  it('normalizeProfilerTraceId supports plain IDs and ADT URIs', () => {
    assert.equal(normalizeProfilerTraceId('TRACE123'), 'TRACE123');
    assert.equal(
      normalizeProfilerTraceId(
        '/sap/bc/adt/runtime/traces/abaptraces/ABCD1234EFGH5678/hitlist',
      ),
      'ABCD1234EFGH5678',
    );
  });

  it('buildTraceParametersXml merges defaults and escapes description', () => {
    const xml = buildTraceParametersXml({
      description: `a "b" & <c>`,
      sqlTrace: false,
      maxTimeForTracing: 12.9,
    });
    assertContains(xml, '<trc:sqlTrace value="false"/>');
    assertContains(xml, '<trc:maxTimeForTracing value="12"/>');
    assertContains(
      xml,
      '<trc:description value="a &quot;b&quot; &amp; &lt;c&gt;"/>',
    );
  });

  it('createTraceParameters posts XML payload', async () => {
    const connection = createConnectionMock();

    await createTraceParameters(
      connection,
      headersFor('TraceScheduling.scheduleTrace'),
      { aggregate: true },
    );

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/parameters',
        method: 'POST',
        headers: objectContaining({
          Accept: 'application/xml',
          'Content-Type': 'application/xml',
        }),
      }),
    );
  });

  it('getTraceHitList/getTraceStatements/getTraceDbAccesses build query params', async () => {
    const connection = createConnectionMock();

    await getTraceHitList(
      connection,
      '/sap/bc/adt/runtime/traces/abaptraces/ABCDEF1234567890',
      { withSystemEvents: true },
    );
    await getTraceStatements(connection, 'ABCDEF1234567890', {
      id: 3.9,
      withDetails: false,
      autoDrillDownThreshold: 10.7,
      withSystemEvents: true,
    });
    await getTraceDbAccesses(connection, 'ABCDEF1234567890', {
      withSystemEvents: false,
    });

    assertNthCalledWith(
      connection.makeAdtRequest,
      1,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/ABCDEF1234567890/hitlist?withSystemEvents=true',
        method: 'GET',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      2,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/ABCDEF1234567890/statements?id=3&withDetails=false&autoDrillDownThreshold=10.7&withSystemEvents=true',
        method: 'GET',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      3,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/ABCDEF1234567890/dbAccesses?withSystemEvents=false',
        method: 'GET',
      }),
    );
  });

  it('getTraceRequestsByUri encodes the uri into the query param', async () => {
    const connection = createConnectionMock();

    await getTraceRequestsByUri(connection, '/sap/bc/adt/oo/classes/zcl_test');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/requests?uri=%2Fsap%2Fbc%2Fadt%2Foo%2Fclasses%2Fzcl_test',
        method: 'GET',
      }),
    );
  });

  it('listTrace* endpoints use expected URLs', async () => {
    const connection = createConnectionMock();

    await listTraceFiles(connection);
    await listTraceRequests(connection);
    await listObjectTypes(connection);
    await listProcessTypes(connection);

    assertNthCalledWith(
      connection.makeAdtRequest,
      1,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      2,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/requests',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      3,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/objecttypes',
      }),
    );
    assertNthCalledWith(
      connection.makeAdtRequest,
      4,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/processtypes',
      }),
    );
  });
});
