import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IWebSocketCloseInfo,
  IWebSocketConnectOptions,
  IWebSocketMessageEnvelope,
  IWebSocketMessageHandler,
  IWebSocketTransport,
} from '@mcp-abap-adt/interfaces-network';
import { AdtClientsWS } from '../../../clients/AdtClientsWS';
import {
  assertCalledTimes,
  assertCalledWith,
  assertEqual,
  assertNotCalled,
  assertRejects,
  objectContaining,
  rejectionOf,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import {
  advanceTimersByTimeAsync,
  getTimerCount,
  useFakeTimers,
  useRealTimers,
} from '../../helpers/fakeTime';
import { mockFn, once } from '../../helpers/mockFn';

class MockWebSocketTransport implements IWebSocketTransport {
  private connected = false;
  private messageHandler?: IWebSocketMessageHandler<unknown>;
  private openHandler?: () => void | Promise<void>;
  private closeHandler?: (info: IWebSocketCloseInfo) => void | Promise<void>;
  /** A transport whose disconnect() raises no close event of its own. */
  silentDisconnect = false;

  readonly connect = mockFn(
    async (_url: string, _options?: IWebSocketConnectOptions) => {
      this.connected = true;
      if (this.openHandler) {
        await this.openHandler();
      }
    },
  );

  readonly disconnect = mockFn(async (code?: number, reason?: string) => {
    this.connected = false;
    if (this.closeHandler && !this.silentDisconnect) {
      await this.closeHandler({ code: code ?? 1000, reason, wasClean: true });
    }
  });

  readonly send = mockFn(
    async <T = unknown>(_message: IWebSocketMessageEnvelope<T>) => {},
  );

  onMessage<T = unknown>(handler: IWebSocketMessageHandler<T>): void {
    this.messageHandler = handler as IWebSocketMessageHandler<unknown>;
  }

  onOpen(handler: () => void | Promise<void>): void {
    this.openHandler = handler;
  }

  onError(_handler: (error: Error) => void | Promise<void>): void {}

  onClose(handler: (info: IWebSocketCloseInfo) => void | Promise<void>): void {
    this.closeHandler = handler;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async emitClose(): Promise<void> {
    this.connected = false;
    if (this.closeHandler) {
      await this.closeHandler({ code: 1006, wasClean: false });
    }
  }

  async emitMessage(
    message: IWebSocketMessageEnvelope<unknown>,
  ): Promise<void> {
    if (this.messageHandler) {
      await this.messageHandler(message);
    }
  }
}

describe('AdtClientsWS', () => {
  it('delegates connect/disconnect and connection state', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);

    assert.equal(client.isConnected(), false);
    await client.connect('wss://example.test/realtime');
    assertCalledWith(
      transport.connect,
      'wss://example.test/realtime',
      undefined,
    );
    assert.equal(client.isConnected(), true);

    await client.disconnect(1000, 'done');
    assertCalledWith(transport.disconnect, 1000, 'done');
    assert.equal(client.isConnected(), false);
  });

  it('sends request envelope and resolves matching response', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);

    const pending = client.request<{ x: number }>(
      'debugger.listen',
      { x: 1 },
      { correlationId: 'req-1' },
    );

    assertCalledWith(
      transport.send,
      objectContaining({
        kind: 'request',
        operation: 'debugger.listen',
        correlationId: 'req-1',
        payload: { x: 1 },
      }),
    );

    await transport.emitMessage({
      kind: 'response',
      correlationId: 'req-1',
      payload: { ok: true },
    });

    assertEqual(await pending, { ok: true });
  });

  it('rejects request when correlated error envelope arrives', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);

    const pending = client.request(
      'debugger.attach',
      { sessionId: 's1' },
      {
        correlationId: 'req-err',
      },
    );

    await transport.emitMessage({
      kind: 'error',
      correlationId: 'req-err',
      payload: 'attach failed',
    });

    await assertRejects(
      pending,
      'AdtClientsWS request failed for correlationId "req-err": attach failed',
    );
  });

  it('sets no deadline of its own: a request waits for its answer', async () => {
    useFakeTimers();
    try {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport);

      let settled = false;
      const pending = client
        .request<undefined>('debugger.getStack', undefined, {
          correlationId: 'req-slow',
        })
        .finally(() => {
          settled = true;
        });
      // An hour of silence ends nothing: only the answer, or a deadline the
      // caller chose, does.
      await advanceTimersByTimeAsync(60 * 60 * 1000);
      assert.equal(settled, false);
      assert.equal(getTimerCount(), 0);

      await transport.emitMessage({
        kind: 'response',
        correlationId: 'req-slow',
        payload: { ok: true },
      });
      assertEqual(await pending, { ok: true });
    } finally {
      useRealTimers();
    }
  });

  it('rejects a waiting request at once when the transport closes', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);

    const pending = client.request('debugger.getStack', undefined, {
      correlationId: 'req-closed',
    });
    const rejected = assertRejects(
      pending,
      'AdtClientsWS connection closed before the answer',
    );
    await transport.emitClose();
    await rejected;

    // The map is empty: a late answer for it reaches the event handlers.
    const handler = mockFn();
    client.onEvent(handler);
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'req-closed',
      payload: {},
    });
    assertCalledTimes(handler, 1);
  });

  it('rejects a waiting request on disconnect()', async () => {
    const transport = new MockWebSocketTransport();
    transport.silentDisconnect = true;
    const client = new AdtClientsWS(transport);

    const pending = client.request('debugger.getStack', undefined, {
      correlationId: 'req-disconnect',
    });
    const rejected = assertRejects(
      pending,
      'AdtClientsWS connection closed before the answer',
    );
    await client.disconnect(1000, 'done');
    await rejected;
  });

  it('refuses a request whose correlationId is in flight, without sending it', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);

    const first = client.request('debugger.getStack', undefined, {
      correlationId: 'req-dup',
    });
    const firstOutcome = first.then(
      (value) => ({ settled: 'resolved', value }),
      (error: Error) => ({ settled: 'rejected', value: error.message }),
    );
    await assertRejects(
      client.request('debugger.getStack', undefined, {
        correlationId: 'req-dup',
      }),
      'AdtClientsWS request refused: its correlationId is already in flight',
    );
    assertCalledTimes(transport.send, 1);

    // The first stays as it was: its answer still reaches it.
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'req-dup',
      payload: { ok: true },
    });
    assertEqual(await firstOutcome, {
      settled: 'resolved',
      value: { ok: true },
    });
  });

  for (const [how, end] of [
    ['the transport closes', (t: MockWebSocketTransport) => t.emitClose()],
    [
      'disconnect()',
      (t: MockWebSocketTransport, c: AdtClientsWS) => {
        t.silentDisconnect = true;
        return c.disconnect();
      },
    ],
  ] as const) {
    it(`after a refused duplicate id, every accepted request settles when ${how}`, async () => {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport);

      const settle = (p: Promise<unknown>) =>
        p.then(
          () => 'resolved',
          (error: Error) => error.message,
        );
      const accepted = [
        settle(client.request('a', undefined, { correlationId: 'req-x' })),
        settle(client.request('b', undefined, { correlationId: 'req-y' })),
      ];
      const duplicate = settle(
        client.request('c', undefined, { correlationId: 'req-x' }),
      );

      await end(transport, client);

      assertEqual(await Promise.all(accepted), [
        'AdtClientsWS connection closed before the answer',
        'AdtClientsWS connection closed before the answer',
      ]);
      assert.equal(
        await duplicate,
        'AdtClientsWS request refused: its correlationId is already in flight',
      );
    });
  }

  describe('a late send failure of a settled request leaves its reuser alone', () => {
    const CLOSED = 'AdtClientsWS connection closed before the answer';
    const pendingSize = (client: AdtClientsWS) =>
      (client as unknown as { pending: Map<string, unknown> }).pending.size;

    /**
     * A is sent on a held send and settled by a closed connection; B reuses
     * its id and is sent; then A's send fails. B must still be the map's.
     */
    async function reuseAfterClosure() {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport);
      let failSendOfA: (error: Error) => void = () => {};
      once(
        transport.send,
        () =>
          new Promise<void>((_resolve, reject) => {
            failSendOfA = reject;
          }),
      );

      const a = client.request('a', undefined, { correlationId: 'req-reuse' });
      const aRejected = assertRejects(a, CLOSED);
      await transport.emitClose();
      await aRejected;

      let bSettled = false;
      const b = client
        .request<undefined>('b', undefined, {
          correlationId: 'req-reuse',
        })
        .finally(() => {
          bSettled = true;
        });
      assertCalledTimes(transport.send, 2);

      failSendOfA(new Error('send of A failed'));
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(bSettled, false);
      assert.equal(pendingSize(client), 1);
      return { transport, client, b };
    }

    it('B resolves on its answer', async () => {
      const { transport, client, b } = await reuseAfterClosure();
      await transport.emitMessage({
        kind: 'response',
        correlationId: 'req-reuse',
        payload: { ok: true },
      });
      assertEqual(await b, { ok: true });
      assert.equal(pendingSize(client), 0);
    });

    it('B is rejected when the transport closes later', async () => {
      const { transport, client, b } = await reuseAfterClosure();
      const rejected = assertRejects(b, CLOSED);
      await transport.emitClose();
      await rejected;
      assert.equal(pendingSize(client), 0);
    });

    it('B is rejected on a later disconnect()', async () => {
      const { transport, client, b } = await reuseAfterClosure();
      transport.silentDisconnect = true;
      const rejected = assertRejects(b, CLOSED);
      await client.disconnect();
      await rejected;
      assert.equal(pendingSize(client), 0);
    });
  });

  describe('every request settles, whatever its answer or id', () => {
    const pendingSize = (client: AdtClientsWS) =>
      (client as unknown as { pending: Map<string, unknown> }).pending.size;
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;

    each(it, [
      [
        'a throwing toJSON',
        {
          toJSON() {
            throw new Error('secret text of the payload');
          },
        },
      ],
      ['a BigInt', { n: BigInt(1) }],
      ['a cycle', cyclic],
    ])(
      'an error answer whose payload has %s rejects it in fixed words',
      async (_name, payload) => {
        const transport = new MockWebSocketTransport();
        const client = new AdtClientsWS(transport);

        const pending = client.request('debugger.attach', undefined, {
          correlationId: 'req-unserialisable',
        });
        const outcome = pending.then(
          () => 'resolved',
          (error: Error) => error.message,
        );
        await transport
          .emitMessage({
            kind: 'error',
            correlationId: 'req-unserialisable',
            payload,
          })
          .catch(() => {});

        assert.equal(
          await outcome,
          'AdtClientsWS request failed for correlationId "req-unserialisable": the error payload could not be serialised',
        );
        assert.equal(pendingSize(client), 0);
      },
    );

    each(it, [
      ['Object.create(null)', () => Object.create(null)],
      [
        'a throwing toString',
        () => ({
          toString() {
            throw new Error('secret text of the failure');
          },
        }),
      ],
    ])(
      'a send rejected with %s rejects the request in fixed words',
      async (_name, value) => {
        const transport = new MockWebSocketTransport();
        const client = new AdtClientsWS(transport);
        const unhandled: unknown[] = [];
        const record = (reason: unknown) => unhandled.push(reason);
        process.on('unhandledRejection', record);
        try {
          once(transport.send, () => Promise.reject(value()));

          const outcome = client
            .request('debugger.getStack', undefined, {
              correlationId: 'req-send-failed',
            })
            .then(
              () => 'resolved',
              (error: Error) => error.message,
            );

          assert.equal(
            await outcome,
            'AdtClientsWS request failed: the send failure could not be described',
          );
          await new Promise((resolve) => setImmediate(resolve));
          assertEqual(unhandled, []);
          assert.equal(pendingSize(client), 0);
        } finally {
          process.off('unhandledRejection', record);
        }
      },
    );

    it('refuses an empty correlationId before sending it', async () => {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport);

      await assertRejects(
        client.request('debugger.getStack', undefined, { correlationId: '' }),
        'AdtClientsWS request refused: its correlationId is empty',
      );
      assertNotCalled(transport.send);
      assert.equal(pendingSize(client), 0);
    });
  });

  it("rejects a request on the caller's per-request timeout", async () => {
    useFakeTimers();
    try {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport);

      const pending = client.request('debugger.getStack', undefined, {
        timeoutMs: 20,
      });
      const assertion = assertRejects(
        pending,
        'AdtClientsWS request timeout for operation "debugger.getStack" after 20ms',
      );
      await advanceTimersByTimeAsync(25);
      await assertion;
    } finally {
      useRealTimers();
    }
  });

  it("rejects request on the caller's client-wide timeout", async () => {
    useFakeTimers();
    try {
      const transport = new MockWebSocketTransport();
      const client = new AdtClientsWS(transport, undefined, {
        requestTimeoutMs: 20,
      });

      const pending = client.request('debugger.getStack');
      const assertion = assertRejects(
        pending,
        'AdtClientsWS request timeout for operation "debugger.getStack" after 20ms',
      );
      await advanceTimersByTimeAsync(25);
      await assertion;
    } finally {
      useRealTimers();
    }
  });

  it('forwards non-correlated messages to event handlers', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);
    const handler = mockFn();
    client.onEvent(handler);

    const eventMessage: IWebSocketMessageEnvelope = {
      kind: 'event',
      operation: 'debugger.paused',
      payload: { reason: 'breakpoint' },
    };
    await transport.emitMessage(eventMessage);

    assertCalledWith(handler, eventMessage);
  });
});

/**
 * C2 of #304: an answer is typed by the reader the caller passes, not by a
 * type the caller names. The reader runs on the payload before the promise
 * settles; a reader that throws rejects its own request alone.
 */
describe('AdtClientsWS request with a reader', () => {
  it('settles with what the reader made of the payload', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);
    const read = mockFn((payload: unknown) =>
      typeof payload === 'object' && payload !== null && 'ok' in payload
        ? payload.ok === true
        : false,
    );
    const pending = client.request(
      'debugger.listen',
      { x: 1 },
      { correlationId: 'r-1', read },
    );
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'r-1',
      payload: { ok: true },
    });
    assert.equal(await pending, true);
    assertCalledWith(read, { ok: true });
  });

  it('a reader that throws rejects only its own request, and frees its id', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);
    const failure = new Error('not a listener answer');
    const failing = client.request('op', undefined, {
      correlationId: 'r-1',
      read: () => {
        throw failure;
      },
    });
    const other = client.request('op', undefined, { correlationId: 'r-2' });
    const rejected = (async () =>
      assert.equal(await rejectionOf(failing), failure))();
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'r-1',
      payload: 1,
    });
    await rejected;
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'r-2',
      payload: 2,
    });
    assert.equal(await other, 2);
    // The failed request's entry is gone, as on any other settlement: its
    // id is accepted again.
    const again = client.request('op', undefined, { correlationId: 'r-1' });
    await transport.emitMessage({
      kind: 'response',
      correlationId: 'r-1',
      payload: 3,
    });
    assert.equal(await again, 3);
  });

  it('does not run the reader on an error envelope', async () => {
    const transport = new MockWebSocketTransport();
    const client = new AdtClientsWS(transport);
    const read = mockFn(() => 'read');
    const pending = client.request('op', undefined, {
      correlationId: 'r-1',
      read,
    });
    const rejected = assertRejects(pending, 'request failed');
    await transport.emitMessage({
      kind: 'error',
      correlationId: 'r-1',
      payload: 'no',
    });
    await rejected;
    assertNotCalled(read);
  });
});
