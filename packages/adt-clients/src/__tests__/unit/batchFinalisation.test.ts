import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  assertCalledTimes,
  assertEqual,
  assertThrows,
  rejectionOf,
} from '../helpers/assertions';
import { finaliseBatch } from '../helpers/batchFinalisation';
import { assertBatchStatuses } from '../helpers/batchStatuses';
import { each } from '../helpers/eachTitle';
import { callsOf, mockFn } from '../helpers/mockFn';

test('finalisation preserves the primary failure and always disconnects', async () => {
  const primary = new Error('primary');
  const cleanup = new Error('cleanup');
  const write = new Error('write');
  const log = new Error('log');
  const disconnect = mockFn(async () => {
    throw new Error('disconnect');
  });
  const error = mockFn();
  assert.equal(
    await rejectionOf(
      finaliseBatch(
        [primary],
        [
          () => {
            throw cleanup;
          },
          () => {
            throw write;
          },
          () => {
            throw log;
          },
          disconnect,
        ],
        { error } as any,
      ),
    ),
    primary,
  );
  assertCalledTimes(disconnect, 1);
  assertEqual(
    callsOf(error).map(([message]) => message),
    [
      'Batch cleanup/finalisation failed: Error: cleanup',
      'Batch cleanup/finalisation failed: Error: write',
      'Batch cleanup/finalisation failed: Error: log',
      'Batch cleanup/finalisation failed: Error: disconnect',
    ],
  );
});

test('a logger failure cannot replace the primary failure', async () => {
  const primary = new Error('primary');
  assert.equal(
    await rejectionOf(
      finaliseBatch([primary, new Error('cleanup')], [], {
        error: () => {
          throw new Error('logger');
        },
      } as any),
    ),
    primary,
  );
});

test('a finalisation failure fails an otherwise successful run', async () => {
  const failure = new Error('write');
  assert.equal(
    await rejectionOf(
      finaliseBatch(
        [],
        [
          () => {
            throw failure;
          },
        ],
        {} as any,
      ),
    ),
    failure,
  );
});

each(test, [200, 404, 500])(
  'debugger verdict checks inner status %s',
  (status) => {
    const response = {
      status: 202,
      statusText: 'Accepted',
      headers: { 'content-type': 'multipart/mixed; boundary=b' },
      data: `--b\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${status} Result\r\nContent-Type: text/plain\r\n\r\nbody\r\n--b--\r\n`,
    };
    if (status === 200)
      assert.doesNotThrow(() =>
        assertBatchStatuses(response, '/tmp/exchange.txt'),
      );
    else
      assertThrows(
        () => assertBatchStatuses(response, '/tmp/exchange.txt'),
        `expected 200, received ${status}; exchange: /tmp/exchange.txt`,
      );
  },
);
