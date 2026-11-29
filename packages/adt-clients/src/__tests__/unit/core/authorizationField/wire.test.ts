import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { create } from '../../../../core/authorizationField/create';
import { updateAuthorizationField } from '../../../../core/authorizationField/update';
import { buildAuthorizationFieldXml } from '../../../../core/authorizationField/xmlBuilder';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';

function cap() {
  const c: {
    url?: string;
    method?: string;
    headers?: Record<string, string>;
    data?: string;
  } = {};
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      c.url = r.url;
      c.method = r.method;
      c.headers = r.headers;
      c.data = r.data;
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

const PARAMS = {
  authorization_field_name: 'ZAC_AUTH01',
  package_name: 'TEST_MCP',
  description: 'workflow field',
};

describe('authorizationField wire', () => {
  // The endpoint answers a GET with <auth:auth>, and it rejects any other root
  // with HTTP 500 "System expected the element '{http://www.sap.com/iam/auth}auth'".
  it('builds the payload with the auth:auth root the endpoint expects', () => {
    const xml = buildAuthorizationFieldXml(PARAMS);
    assertContains(xml, '<auth:auth ');
    assertContains(xml, '</auth:auth>');
    assertNotContains(xml, 'authorizationField');
  });

  it('keeps both namespaces and the adtcore attributes on that root', () => {
    const xml = buildAuthorizationFieldXml({
      ...PARAMS,
      master_system: 'SID',
      responsible: 'SAPUSER01',
    });
    assertContains(xml, 'xmlns:auth="http://www.sap.com/iam/auth"');
    assertContains(xml, 'xmlns:adtcore="http://www.sap.com/adt/core"');
    assertContains(xml, 'adtcore:name="ZAC_AUTH01"');
    assertContains(xml, 'adtcore:type="AUTH"');
    assertContains(xml, 'adtcore:masterSystem="SID"');
    assertContains(xml, 'adtcore:responsible="SAPUSER01"');
    assertContains(xml, '<adtcore:packageRef adtcore:name="TEST_MCP"/>');
  });

  it('create POSTs that root to the collection URL', async () => {
    const { c, conn } = cap();
    await create(conn, headersFor('AdtAuthorizationField.create'), PARAMS);
    assert.equal(c.method, 'POST');
    assert.equal(c.url, '/sap/bc/adt/aps/iam/auth');
    assertContains(c.data, '<auth:auth ');
    assert.equal(
      c.headers?.['Content-Type'],
      'application/vnd.sap.adt.blues.v1+xml',
    );
  });

  it('update PUTs that same root with an encoded lockHandle', async () => {
    const { c, conn } = cap();
    await updateAuthorizationField(
      conn,
      headersFor('AdtAuthorizationField.updateMetadata'),
      undefined,
      PARAMS,
      'LH/1',
    );
    assert.equal(c.method, 'PUT');
    assert.equal(
      c.url,
      '/sap/bc/adt/aps/iam/auth/zac_auth01?lockHandle=LH%2F1',
    );
    assertContains(c.data, '<auth:auth ');
  });
});
