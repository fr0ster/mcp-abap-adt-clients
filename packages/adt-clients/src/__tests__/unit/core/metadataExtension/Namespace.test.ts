/**
 * Regression tests: namespaced (e.g. /NSP/) metadata extension (DDLX) names must
 * be URL-encoded in the request path, exactly like class/interface/view do.
 *
 * Bug: DDLX URLs were built with `${name.toLowerCase()}` (raw), so a name like
 * `/NSP/C_TEST` produced `.../ddlx/sources//nsp/c_test`, with raw slashes that
 * break the ADT path. The encoded form is `%2Fnsp%2Fc_test`: the escapes in
 * encodeURIComponent's uppercase hex, which RFC 3986 makes equivalent to the
 * `%2f` ADT writes, and which ADT accepted for a namespaced class on an
 * on-premise and a cloud system (2026-10-01).
 */

import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { activateMetadataExtension } from '../../../../core/metadataExtension/activate';
import { deleteMetadataExtension } from '../../../../core/metadataExtension/delete';
import { lockMetadataExtension } from '../../../../core/metadataExtension/lock';
import {
  getMetadataExtensionTransport,
  readMetadataExtension,
  readMetadataExtensionSource,
} from '../../../../core/metadataExtension/read';
import { unlockMetadataExtension } from '../../../../core/metadataExtension/unlock';
import { updateMetadataExtension } from '../../../../core/metadataExtension/update';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../../helpers/mockFn';

const LOCK_RESPONSE = `<?xml version="1.0" encoding="UTF-8"?><asx:abap xmlns:asx="http://www.sap.com/abapxml" version="1.0"><asx:values><DATA><LOCK_HANDLE>LH123</LOCK_HANDLE><CORRNR/></DATA></asx:values></asx:abap>`;

function createConnectionMock(data = '') {
  return {
    makeAdtRequest: resolves(mockFn(), { status: 200, data }),
  } as unknown as IAbapConnection;
}

function firstUrl(connection: IAbapConnection): string {
  return callsOf(
    connection.makeAdtRequest as Mock<(...args: any[]) => any>,
  )[0][0].url;
}

const NS_NAME = '/NSP/C_TEST';
const ENCODED = 'ddic/ddlx/sources/%2Fnsp%2Fc_test';
const RAW_SLASHES = 'ddic/ddlx/sources//nsp';

describe('metadata extension namespace URL encoding', () => {
  it('lockMetadataExtension() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock(LOCK_RESPONSE);
    await lockMetadataExtension(connection, NS_NAME);
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('unlockMetadataExtension() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await unlockMetadataExtension(connection, NS_NAME, 'LH123');
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('updateMetadataExtension() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await updateMetadataExtension(
      connection,
      headersFor('AdtMetadataExtension.update'),
      undefined,
      NS_NAME,
      '@Metadata.layer: #CUSTOMER\nannotate entity X with {}',
      'LH123',
    );
    const url = firstUrl(connection);
    assertContains(url, `${ENCODED}/source/main`);
    assertNotContains(url, RAW_SLASHES);
  });

  it('deleteMetadataExtension() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await deleteMetadataExtension(
      connection,
      headersFor('AdtMetadataExtension.delete'),
      NS_NAME,
      undefined,
    );
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  // The four call sites below were changed by the same fix and had no case of
  // their own. Verified by removing the encoding from each in turn and watching
  // exactly one test go red — before that, `read.ts` could be reverted whole and
  // the suite stayed green.

  it('readMetadataExtension() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await readMetadataExtension(connection, NS_NAME);
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('readMetadataExtensionSource() encodes it too, on the source sub-resource', async () => {
    const connection = createConnectionMock();
    await readMetadataExtensionSource(connection, NS_NAME);
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('getMetadataExtensionTransport() encodes it on the transport sub-resource', async () => {
    const connection = createConnectionMock();
    await getMetadataExtensionTransport(connection, NS_NAME);
    const url = firstUrl(connection);
    assertContains(url, `${ENCODED}/transport`);
    assertNotContains(url, RAW_SLASHES);
  });

  it('activateMetadataExtension() encodes it in the object reference, not the URL', async () => {
    // Activation posts to a fixed URL and carries the object as `adtcore:uri`
    // in the body, so this asserts the payload. Same encoding either way, but
    // it is a different claim from the five above, and worth naming as one.
    const connection = createConnectionMock();
    await activateMetadataExtension(
      connection,
      headersFor('AdtMetadataExtension.activate'),
      NS_NAME,
      true,
    );
    const body = String(
      callsOf(connection.makeAdtRequest as Mock<(...args: any[]) => any>)[0][0]
        .data,
    );
    assertContains(body, `adtcore:uri="/sap/bc/adt/${ENCODED}"`);
    assertNotContains(body, RAW_SLASHES);
  });

  it('does not alter plain (non-namespaced) names', async () => {
    const connection = createConnectionMock(LOCK_RESPONSE);
    await lockMetadataExtension(connection, 'ZC_MY_DDLX');
    const url = firstUrl(connection);
    assertContains(url, 'ddic/ddlx/sources/zc_my_ddlx');
  });
});
