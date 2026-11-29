import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  GatewayErrorLog,
  gatewayErrorLogDocuments,
} from '../../../runtime/gatewayErrorLog/GatewayErrorLog';
import {
  assertCalledWith,
  assertMatch,
  objectContaining,
} from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

describe('GatewayErrorLog', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;
  }

  function createLogger() {
    return {
      debug: mockFn(),
      info: mockFn(),
      warn: mockFn(),
      error: mockFn(),
    } as any;
  }

  it('list() delegates to /sap/bc/adt/gw/errorlog', async () => {
    const connection = createConnectionMock();
    const gwLog = new GatewayErrorLog(connection, {
      logger: createLogger(),
      results: gatewayErrorLogDocuments,
    });

    await gwLog.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/gw/errorlog',
        method: 'GET',
      }),
    );
  });

  it('list() with maxResults passes $top parameter', async () => {
    const connection = createConnectionMock();
    const gwLog = new GatewayErrorLog(connection, {
      logger: createLogger(),
      results: gatewayErrorLogDocuments,
    });

    await gwLog.list({ maxResults: 20 });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assertMatch(call.url, /%24top=20|\$top=20/);
  });

  it('getById() encodes error type in URL', async () => {
    const connection = createConnectionMock();
    const gwLog = new GatewayErrorLog(connection, {
      logger: createLogger(),
      results: gatewayErrorLogDocuments,
    });

    await gwLog.getById('Frontend Error', '66BF65D1A9DD1FD18D97D52042DF3925');

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assert.equal(
      call.url,
      '/sap/bc/adt/gw/errorlog/Frontend%20Error/66BF65D1A9DD1FD18D97D52042DF3925',
    );
    assert.equal(call.method, 'GET');
  });

  it('getById() works with simple error type', async () => {
    const connection = createConnectionMock();
    const gwLog = new GatewayErrorLog(connection, {
      logger: createLogger(),
      results: gatewayErrorLogDocuments,
    });

    await gwLog.getById('BackendError', 'ABC123');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/gw/errorlog/BackendError/ABC123',
        method: 'GET',
      }),
    );
  });
});
