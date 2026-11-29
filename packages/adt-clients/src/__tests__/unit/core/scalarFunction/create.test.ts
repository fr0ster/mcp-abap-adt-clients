import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { create } from '../../../../core/scalarFunction/create';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';

function mockConn(capture: {
  url?: string;
  data?: string;
  headers?: Record<string, string>;
}) {
  return {
    makeAdtRequest: async (req: any): Promise<IAdtWireResponse> => {
      capture.url = req.url;
      capture.data = req.data;
      capture.headers = req.headers;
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

describe('scalarFunction create', () => {
  it('POSTs a blues envelope with DSFD/SCF type, upper-cased name/package, escaped description', async () => {
    const cap: {
      url?: string;
      data?: string;
      headers?: Record<string, string>;
    } = {};
    await create(mockConn(cap), headersFor('AdtScalarFunction.create'), {
      scalar_function_name: 'zok_test_func',
      package_name: 'zok_test',
      description: 'A & B',
      masterSystem: 'SID',
      responsible: 'DEVELOPER',
    });

    assert.equal(cap.url, '/sap/bc/adt/ddic/dsfd/sources');
    assert.equal(
      cap.headers?.['Content-Type'],
      'application/vnd.sap.adt.blues.v1+xml',
    );
    assertContains(
      cap.data,
      '<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue"',
    );
    assertContains(cap.data, 'adtcore:type="DSFD/SCF"');
    assertContains(cap.data, 'adtcore:name="ZOK_TEST_FUNC"');
    assertContains(cap.data, 'adtcore:masterSystem="SID"');
    assertContains(cap.data, 'adtcore:responsible="DEVELOPER"');
    assertContains(cap.data, 'adtcore:description="A &amp; B"');
    assertContains(cap.data, '<adtcore:packageRef adtcore:name="ZOK_TEST"/>');
  });

  it('appends encoded corrNr when a transport is supplied and omits masterSystem when absent', async () => {
    const cap: { url?: string; data?: string } = {};
    await create(mockConn(cap as any), headersFor('AdtScalarFunction.create'), {
      scalar_function_name: 'zok_f',
      package_name: 'zok_test',
      description: 'd',
      transport_request: 'TRLK9 00001',
    });
    assert.equal(cap.url, '/sap/bc/adt/ddic/dsfd/sources?corrNr=TRLK9%2000001');
    assertNotContains(cap.data, 'masterSystem');
  });
});
