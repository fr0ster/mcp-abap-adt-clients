import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  SystemMessages,
  systemMessagesDocuments,
} from '../../../runtime/systemMessages/SystemMessages';
import {
  assertCalledWith,
  assertContains,
  assertMatch,
  objectContaining,
} from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

describe('SystemMessages', () => {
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

  it('list() delegates to /sap/bc/adt/runtime/systemmessages', async () => {
    const connection = createConnectionMock();
    const sm = new SystemMessages(connection, {
      logger: createLogger(),
      results: systemMessagesDocuments,
    });

    await sm.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/systemmessages',
        method: 'GET',
      }),
    );
  });

  it('list() with maxResults passes $top parameter', async () => {
    const connection = createConnectionMock();
    const sm = new SystemMessages(connection, {
      logger: createLogger(),
      results: systemMessagesDocuments,
    });

    await sm.list({ maxResults: 10 });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assertMatch(call.url, /%24top=10|\$top=10/);
  });

  it('list() with user passes $query parameter', async () => {
    const connection = createConnectionMock();
    const sm = new SystemMessages(connection, {
      logger: createLogger(),
      results: systemMessagesDocuments,
    });

    await sm.list({ user: 'ADMIN' });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assertMatch(call.url, /%24query|\$query/);
    assertContains(call.url, 'ADMIN');
  });
});
