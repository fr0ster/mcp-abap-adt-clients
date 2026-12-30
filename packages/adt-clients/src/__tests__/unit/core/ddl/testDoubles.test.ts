/**
 * Whether a CDS view can be tested with doubles is a question about the view,
 * so it is the view's handler that asks it — one POST.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtDdl } from '../../../../core/ddl/AdtDdl';
import { ddlDocuments } from '../../../../core/ddl/types';
import { assertLength } from '../../../helpers/assertions';
import { createLibraryLogger } from '../../../helpers/testLogger';

type Call = { url: string; method: string };

function makeConn() {
  const calls: Call[] = [];
  const conn = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    makeAdtRequest: async (call: Call) => {
      calls.push(call);
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '<SEVERITY>OK</SEVERITY>',
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { conn, calls };
}

describe('AdtDdl.checkCdsTestDoubles', () => {
  it('one POST to the test-doubles validation, naming the view', async () => {
    const { conn, calls } = makeConn();

    await new AdtDdl(conn, {
      logger: createLibraryLogger(),
      results: ddlDocuments,
    }).checkCdsTestDoubles('ZI_VIEW');

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(
      calls[0].url,
      '/sap/bc/adt/aunit/dbtestdoubles/cds/validation?ddlName=ZI_VIEW',
    );
  });

  it('a namespaced name is encoded once', async () => {
    const { conn, calls } = makeConn();

    await new AdtDdl(conn, {
      logger: createLibraryLogger(),
      results: ddlDocuments,
    }).checkCdsTestDoubles('/ABC/I_VIEW');

    assert.deepEqual(
      calls.map(({ url }) => url),
      [
        '/sap/bc/adt/aunit/dbtestdoubles/cds/validation?ddlName=%2FABC%2FI_VIEW',
      ],
    );
  });
});
