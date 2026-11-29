import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { getScalarFunctionImplementationSource } from '../../../../core/scalarFunctionImplementation/read';
import { unlockScalarFunctionImplementation } from '../../../../core/scalarFunctionImplementation/unlock';
import { updateScalarFunctionImplementation } from '../../../../core/scalarFunctionImplementation/update';
import { updateScalarFunctionImplementationMetadata } from '../../../../core/scalarFunctionImplementation/updateMetadata';
import { headersFor } from '../../../helpers/adtHeaders';

function cap() {
  const c: { url?: string; method?: string; headers?: Record<string, string> } =
    {};
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      c.url = r.url;
      c.method = r.method;
      c.headers = r.headers;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '',
      } as IAdtWireResponse;
    },
    setSessionType: () => {},
  } as unknown as IAbapConnection;
  return { c, conn };
}

describe('scalarFunctionImplementation wire', () => {
  it('update PUTs /source/main with encoded lockHandle+corrNr, Content-Type application/json', async () => {
    const { c, conn } = cap();
    await updateScalarFunctionImplementation(
      conn,
      headersFor('AdtScalarFunctionImplementation.update'),
      undefined,
      {
        implementation_name: 'ZOK_IMPL',
        source_code: 'x',
        transport_request: 'TRLK9 1',
      },
      'LH/1',
    );
    assert.equal(c.method, 'PUT');
    assert.equal(
      c.url,
      '/sap/bc/adt/ddic/dsfi/zok_impl/source/main?lockHandle=LH%2F1&corrNr=TRLK9%201',
    );
    assert.equal(c.headers?.['Content-Type'], 'application/json');
  });

  it('updateMetadata PUTs object URI (no /source/main) with encoded lockHandle+corrNr, blues v2 Content-Type', async () => {
    const { c, conn } = cap();
    await updateScalarFunctionImplementationMetadata(
      conn,
      headersFor('AdtScalarFunctionImplementation.updateMetadata'),
      undefined,
      {
        implementation_name: 'ZOK_IMPL',
        source_code: '<blues/>',
        transport_request: 'TRLK9 1',
      },
      'LH/1',
    );
    assert.equal(c.method, 'PUT');
    assert.equal(
      c.url,
      '/sap/bc/adt/ddic/dsfi/zok_impl?lockHandle=LH%2F1&corrNr=TRLK9%201',
    );
    assert.equal(
      c.headers?.['Content-Type'],
      'application/vnd.sap.adt.blues.v2+xml; charset=utf-8',
    );
  });

  it('read source GETs /source/main with version + Accept application/json', async () => {
    const { c, conn } = cap();
    await getScalarFunctionImplementationSource(conn, 'ZOK_IMPL', 'inactive');
    assert.equal(
      c.url,
      '/sap/bc/adt/ddic/dsfi/zok_impl/source/main?version=inactive',
    );
    assert.equal(c.headers?.Accept, 'application/json');
  });

  it('unlock POSTs _action=UNLOCK with encoded lockHandle', async () => {
    const { c, conn } = cap();
    await unlockScalarFunctionImplementation(conn, 'ZOK_IMPL', 'LH/1');
    assert.equal(
      c.url,
      '/sap/bc/adt/ddic/dsfi/zok_impl?_action=UNLOCK&lockHandle=LH%2F1',
    );
  });
});
