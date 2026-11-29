/**
 * Regression tests: namespaced (e.g. /NSP/) behavior definition names must be
 * URL-encoded in the request path, exactly like class/interface/view do.
 *
 * Bug: BDEF URLs were built with `${name.toLowerCase()}` (raw), so a name like
 * `/NSP/R_TEST` produced `.../behaviordefinitions//nsp/r_test`, with raw slashes
 * that break the ADT path. The encoded form is `%2Fnsp%2Fr_test`: encodeURIComponent's
 * uppercase hex, equivalent under RFC 3986 to the `%2f` ADT writes.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { lock } from '../../../../core/behaviorDefinition/lock';
import { unlock } from '../../../../core/behaviorDefinition/unlock';
import { update } from '../../../../core/behaviorDefinition/update';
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

const NS_NAME = '/NSP/R_TEST';
const ENCODED = 'behaviordefinitions/%2Fnsp%2Fr_test';
const RAW_SLASHES = 'behaviordefinitions//nsp';

describe('behavior definition namespace URL encoding', () => {
  it('lock() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock(LOCK_RESPONSE);
    await lock(connection, NS_NAME);
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('lock() answers the LOCK as it came, without reading a handle', async () => {
    const connection = createConnectionMock(LOCK_RESPONSE);
    const answer = await lock(connection, NS_NAME);
    // The handle is `lockHandleOf`'s to read, in the member.
    assert.equal(answer.data, LOCK_RESPONSE);
  });

  it('update() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await update(
      connection,
      headersFor('AdtBehaviorDefinition.update'),
      undefined,
      {
        name: NS_NAME,
        sourceCode: 'managed; define behavior for ZX {}',
        lockHandle: 'LH123',
      },
    );
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('unlock() encodes the namespaced name in the path', async () => {
    const connection = createConnectionMock();
    await unlock(connection, NS_NAME, 'LH123');
    const url = firstUrl(connection);
    assertContains(url, ENCODED);
    assertNotContains(url, RAW_SLASHES);
  });

  it('does not alter plain (non-namespaced) names', async () => {
    const connection = createConnectionMock(LOCK_RESPONSE);
    await lock(connection, 'Z_MY_BDEF');
    const url = firstUrl(connection);
    assertContains(url, 'behaviordefinitions/z_my_bdef');
  });
});
