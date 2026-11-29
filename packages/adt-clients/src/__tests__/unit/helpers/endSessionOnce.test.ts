/**
 * The harness ends a connection's session once, and never one already ended.
 *
 * Since `@mcp-abap-adt/connection` 16 one instance is one SAP session: a
 * second `disconnect()` rejects `NOT_CONNECTED`, and an instance whose session
 * ended — disconnected, or lost — has nothing left to log off. A test that
 * recycled its session and then reached `afterAll` would otherwise disconnect
 * the spent instance a second time.
 */

import { describe, it } from 'node:test';
import { assertCalledTimes, assertNotCalled } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';
import { closeOwnTestConnection } from '../../helpers/sessionConfig';

function fakeConnection(connected: boolean) {
  return {
    isConnected: () => connected,
    disconnect: mockFn(async () => undefined),
  };
}

describe('closeOwnTestConnection', () => {
  it('disconnects a connection that is still connected, once', async () => {
    const connection = fakeConnection(true);
    await closeOwnTestConnection(connection);
    assertCalledTimes(connection.disconnect, 1);
  });

  it('leaves a connection whose session already ended alone', async () => {
    const connection = fakeConnection(false);
    await closeOwnTestConnection(connection);
    assertNotCalled(connection.disconnect);
  });
});
