/**
 * create() is metadata-only: the POST to the SRVD create endpoint carries the
 * object metadata (name, package, description) but never the source code, even
 * when sourceCode is passed. This is the invariant behind removing the dead
 * source_code create-param — source is written by update(), as in Eclipse ADT.
 */

import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtServiceDefinition } from '../../../core/serviceDefinition/AdtServiceDefinition';
import { serviceDefinitionDocuments } from '../../../core/serviceDefinition/types';
import { headersOf } from '../../helpers/adtHeaders';
import { assertCompare, assertNotContains } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';
import { createTestsLogger } from '../../helpers/testLogger';

const logger: ILogger = createTestsLogger();
const UNIQUE_SOURCE = 'define service ZUNIQUE_SRC_MARKER { expose ZFOO; }';

function fakeConn(): { conn: IAbapConnection; calls: any[] } {
  const calls: any[] = [];
  const makeAdtRequest = mockFn(async (req: any) => {
    calls.push(req);
    return { status: 201, data: '' };
  });
  return {
    conn: {
      makeAdtRequest,
      setSessionType: mockFn(),
    } as unknown as IAbapConnection,
    calls,
  };
}

describe('AdtServiceDefinition.create is metadata-only', () => {
  it('does not put source code in the create POST body', async () => {
    const { conn, calls } = fakeConn();
    const handler = new AdtServiceDefinition(conn, {
      logger,
      results: serviceDefinitionDocuments,
    });

    // The source can no longer be handed to `create` at all — the signature
    // refuses it, on the class as well as through the contract. The two calls
    // below are the compile-time half of this test; the runtime half still
    // asserts the POST body, because a member could always fetch a source from
    // somewhere else and put it in.
    const config = {
      serviceDefinitionName: 'ZMETA_ONLY',
      packageName: 'ZPKG',
      description: 'meta only',
    };
    await handler.create(config, { headers: headersOf(handler, 'create') });

    // @ts-expect-error a create carries no source: the POST has no body for it
    void (() => handler.create({ ...config, source: UNIQUE_SOURCE }));
    // @ts-expect-error nor through the options
    void (() => handler.create(config, { source: UNIQUE_SOURCE }));

    const posts = calls.filter((c) => c.method === 'POST');
    assertCompare(posts.length, '>', 0);
    for (const req of posts) {
      const body =
        typeof req.data === 'string'
          ? req.data
          : JSON.stringify(req.data ?? '');
      assertNotContains(body, 'ZUNIQUE_SRC_MARKER');
    }
  });
});
