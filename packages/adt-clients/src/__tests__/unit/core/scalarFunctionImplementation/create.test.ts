import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { create } from '../../../../core/scalarFunctionImplementation/create';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';

function mockConn(cap: {
  url?: string;
  data?: string;
  headers?: Record<string, string>;
}) {
  return {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      cap.url = r.url;
      cap.data = r.data;
      cap.headers = r.headers;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '',
      } as IAdtWireResponse;
    },
    setSessionType: () => {},
  } as unknown as IAbapConnection;
}

describe('scalarFunctionImplementation create', () => {
  it('POSTs blues v2 envelope with DSFI/SFI type + base64 server-driven content (sqlEngine default)', async () => {
    const cap: {
      url?: string;
      data?: string;
      headers?: Record<string, string>;
    } = {};
    await create(
      mockConn(cap),
      headersFor('AdtScalarFunctionImplementation.create'),
      {
        implementation_name: 'zok_test_func_sql',
        scalar_function_name: 'zok_test_func',
        package_name: 'zok_test',
        description: 'SF SQL Impl',
        masterSystem: 'SID',
        responsible: 'DEVELOPER',
      },
    );
    assert.equal(cap.url, '/sap/bc/adt/ddic/dsfi');
    assert.equal(
      cap.headers?.['Content-Type'],
      'application/vnd.sap.adt.blues.v2+xml',
    );
    assertContains(cap.data, 'adtcore:type="DSFI/SFI"');
    assertContains(cap.data, 'adtcore:name="ZOK_TEST_FUNC_SQL"');
    assertContains(cap.data, '<adtcore:packageRef adtcore:name="ZOK_TEST"/>');
    assertContains(
      cap.data,
      '<adtcore:content adtcore:encoding="base64" adtcore:type="application/vnd.sap.adt.serverdriven.content.v1+json">',
    );
    // decode the base64 content
    const m = cap.data?.match(/serverdriven\.content\.v1\+json">([^<]+)</);
    const json = Buffer.from(m![1], 'base64').toString('utf-8');
    assert.equal(
      json,
      '{"scalarFunctionName":"ZOK_TEST_FUNC","engineValue":"sqlEngine"}',
    );
  });

  it('honors engine_value=amdpEngine and encodes corrNr', async () => {
    const cap: { url?: string; data?: string } = {};
    await create(
      mockConn(cap as any),
      headersFor('AdtScalarFunctionImplementation.create'),
      {
        implementation_name: 'zi',
        scalar_function_name: 'zf',
        package_name: 'zp',
        description: 'd',
        engine_value: 'amdpEngine',
        transport_request: 'TRLK9 1',
      },
    );
    assert.equal(cap.url, '/sap/bc/adt/ddic/dsfi?corrNr=TRLK9%201');
    const m = cap.data?.match(/serverdriven\.content\.v1\+json">([^<]+)</);
    assert.equal(
      Buffer.from(m![1], 'base64').toString('utf-8'),
      '{"scalarFunctionName":"ZF","engineValue":"amdpEngine"}',
    );
  });
});
