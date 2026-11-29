/**
 * The caller's deadline reaches the legacy deletes too.
 *
 * The legacy overrides of `delete` (SAP_BASIS 7.40, measured on 7.40 SP04) issue a direct DELETE of
 * their own instead of the modern deletion resource, and they handed the bare
 * connection to it — so `options.timeout`, which every other member puts on
 * its requests through `withCallTimeout`, was dropped there. With no deadline
 * of the library's, the caller's is the only one there is.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { headersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertEqual,
  assertLength,
  assertMatchObject,
  assertNotCalled,
  assertNotContains,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { mockFn } from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';

function recordingConnection() {
  const sent: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: IAbapRequestOptions) => {
      sent.push(request);
      return { status: 200, statusText: 'OK', data: '', headers: {} };
    }),
  } as unknown as IAbapConnection;
  return { connection, sent };
}

type Deletable = {
  delete(
    config: unknown,
    options: { headers: IAdtHeaders; timeout?: number },
  ): Promise<unknown>;
};

const cases: Array<[string, (c: AdtClientLegacy) => Deletable, unknown]> = [
  ['class', (c) => c.getClass() as Deletable, { className: 'ZCL_X' }],
  ['ddl', (c) => c.getDdl() as Deletable, { ddlName: 'ZDDL_X' }],
  [
    'function group',
    (c) => c.getFunctionGroup() as Deletable,
    { functionGroupName: 'ZFG_X' },
  ],
  [
    'function module',
    (c) => c.getFunctionModule() as Deletable,
    { functionGroupName: 'ZFG_X', functionModuleName: 'Z_FM_X' },
  ],
  [
    'interface',
    (c) => c.getInterface() as Deletable,
    { interfaceName: 'ZIF_X' },
  ],
  ['program', (c) => c.getProgram() as Deletable, { programName: 'ZPROG_X' }],
  ['include', (c) => c.getInclude() as Deletable, { includeName: 'ZINC_X' }],
  [
    'message class',
    (c) => c.getMessageClass() as Deletable,
    { name: 'ZMSG_X' },
  ],
];

describe("legacy delete carries the caller's timeout", () => {
  each(it, cases)('%s', async (_name, handler, config) => {
    const { connection, sent } = recordingConnection();
    const client = new AdtClientLegacy(connection);

    const deletable = handler(client);
    await deletable.delete(config, {
      headers: headersOf(deletable, 'delete'),
      timeout: 1234,
    });

    const deletes = sent.filter((r) => r.method === 'DELETE');
    assertLength(deletes, 1);
    assertEqual(
      sent.map((r) => r.timeout),
      sent.map(() => 1234),
    );
  });

  each(it, cases)(
    '%s sends no deadline without one',
    async (_name, handler, config) => {
      const { connection, sent } = recordingConnection();
      const client = new AdtClientLegacy(connection);

      const deletable = handler(client);
      await deletable.delete(config, {
        headers: headersOf(deletable, 'delete'),
      });

      assertEqual(
        sent.map((r) => r.timeout),
        sent.map(() => 0),
      );
    },
  );
});

describe('legacy delete sends the measured request', () => {
  const lockHandle = 'LH/1+2=';
  const encoded = encodeURIComponent(lockHandle);

  async function run(
    handler: (c: AdtClientLegacy) => Deletable,
    config: unknown,
    extra: { lockHandle?: string },
  ) {
    const { connection, sent } = recordingConnection();
    const client = new AdtClientLegacy(connection);
    const deletable = handler(client);
    await deletable.delete(config, {
      headers: headersOf(deletable, 'delete'),
      ...extra,
    } as { headers: IAdtHeaders });
    return { connection, sent };
  }

  each(it, cases)(
    '%s: one DELETE with the lock handle',
    async (_name, handler, config) => {
      const { connection, sent } = await run(handler, config, { lockHandle });
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'DELETE');
      assertMatchObject(sent[0]?.headers, { Accept: 'application/xml' });
      const url = sent[0]?.url as string;
      assert.equal(url.endsWith(`?lockHandle=${encoded}`), true);
      assertNotContains(url, '_action=');
      assertNotCalled(connection.setSessionType);
    },
  );

  each(it, cases)(
    '%s: the transport request travels as corrNr',
    async (_name, handler, config) => {
      const { sent } = await run(
        handler,
        { ...(config as object), transportRequest: 'TRK000001' },
        { lockHandle },
      );
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'DELETE');
      assert.equal(
        sent[0]?.url?.endsWith(`?lockHandle=${encoded}&corrNr=TRK000001`),
        true,
      );
    },
  );

  each(it, cases)(
    '%s: without a handle one DELETE and no lockHandle parameter',
    async (_name, handler, config) => {
      const { connection, sent } = await run(handler, config, {});
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'DELETE');
      assertNotContains(sent[0]?.url, 'lockHandle');
      assertNotContains(sent[0]?.url, '_action=');
      assertNotCalled(connection.setSessionType);
    },
  );
});
