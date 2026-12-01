/**
 * A batch records requests to send later, in one envelope, so a request that
 * must not be logged or resent cannot be one of its parts: `AdtBatchConnection`
 * refuses any request carrying `noLog`, `noResend` or `admitNotModified` (a
 * `304` inside a `$batch` answer is not measured) with a synchronous throw,
 * before anything is queued — never as a rejected promise, since a recorder
 * above it numbers and adds an entry before it sees a rejection.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtBatchConnection } from '../../../batch';
import {
  assertContains,
  assertInstanceOf,
  assertLength,
  assertMatchObject,
  assertNotContains,
  assertThrows,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';

const REFUSED = 'this request cannot be recorded into a batch';

function fixture() {
  const sent: IAbapRequestOptions[] = [];
  const connection: IAbapConnection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example.test',
    getSessionId: () => 'session',
    setSessionType: () => {},
    makeAdtRequest: async <T = unknown, D = unknown>(
      request: IAbapRequestOptions,
    ): Promise<IAdtWireResponse<T, D>> => {
      sent.push(request);
      // `T` is the caller's to name; the multipart text is no value of every `T`.
      return {
        status: 200,
        statusText: 'OK',
        headers: {
          'content-type': 'multipart/mixed; boundary="answer"; charset=utf-8',
        },
        data: '--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 200  OK\r\nContent-Type: application/xml\r\n\r\n<body/>\r\n--answer--\r\n',
      } as unknown as IAdtWireResponse<T, D>;
    },
  };
  return {
    batch: new AdtBatchConnection(connection, { endpoint: 'communication' }),
    sent,
  };
}

const ordinary: IAbapRequestOptions = {
  method: 'GET',
  url: '/sap/bc/adt/ordinary',
  timeout: 0,
};

describe('a batch and the flagged requests', () => {
  each(it, [
    ['noLog', { noLog: true }],
    ['noResend', { noResend: true }],
    ['both', { noLog: true, noResend: true }],
    ['admitNotModified', { admitNotModified: true }],
  ] as const)(
    'refuses a request with %s synchronously, recording nothing',
    async (_name, flags) => {
      const { batch, sent } = fixture();
      const recorded = batch.makeAdtRequest(ordinary);

      let returned: unknown;
      assertThrows(() => {
        returned = batch.makeAdtRequest({
          method: 'POST',
          url: '/sap/bc/adt/abapgit/repos/K/push',
          timeout: 0,
          ...flags,
        });
      }, REFUSED);
      assert.equal(returned, undefined);

      await batch.execute();
      await recorded;
      // One envelope, holding the ordinary request alone.
      assertLength(sent, 1);
      const body = String(sent[0]?.data);
      assertContains(body, 'GET /sap/bc/adt/ordinary HTTP/1.1');
      assertNotContains(body, 'abapgit');
      assert.equal(body.split('Content-Type: application/http').length - 1, 1);
    },
  );

  it('still records an ordinary request, and one that is only stateless', async () => {
    const { batch } = fixture();

    const pending = batch.makeAdtRequest({ ...ordinary, stateless: true });

    assertInstanceOf(pending, Promise);
    await batch.execute();
    assertMatchObject(await pending, { status: 200 });
  });
});
