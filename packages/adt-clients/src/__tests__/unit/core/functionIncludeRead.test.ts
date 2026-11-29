import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtFunctionInclude } from '../../../core/functionInclude/AdtFunctionInclude';
import { functionIncludeDocuments } from '../../../core/functionInclude/types';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { expectResult } from '../../helpers/contract';
import { mockFn } from '../../helpers/mockFn';

function makeConn() {
  const calls: Array<{ url: string; method?: string }> = [];
  const makeAdtRequest = mockFn(
    async (opts: { url: string; method?: string }) => {
      calls.push(opts);
      return { status: 200, data: 'DATA: gv TYPE i.' };
    },
  );
  const connection = {
    makeAdtRequest,
    setSessionType: mockFn(),
    getSessionId: mockFn(),
  } as unknown as IAbapConnection;
  return { connection, calls };
}

describe('AdtFunctionInclude read() vs readMetadata()', () => {
  it('read() returns source (hits the /source/main endpoint)', async () => {
    const { connection, calls } = makeConn();
    const fi = new AdtFunctionInclude(connection, {
      results: functionIncludeDocuments,
    });
    const source = expectResult(
      await fi.read({
        functionGroupName: 'ZG',
        includeName: 'LZG_C01',
      }),
      'read include source',
    );
    assert.equal(source, 'DATA: gv TYPE i.');
    assert.equal(
      calls.some((c) => c.url.toLowerCase().includes('/source/main')),
      true,
    );
  });

  it('readMetadata() reads the include metadata (NOT the source endpoint)', async () => {
    const { connection, calls } = makeConn();
    const fi = new AdtFunctionInclude(connection, {
      results: functionIncludeDocuments,
    });
    await fi.readMetadata({ functionGroupName: 'ZG', includeName: 'LZG_C01' });
    const url = calls[0]?.url.toLowerCase() ?? '';
    assertContains(url, '/includes/lzg_c01');
    assertNotContains(url, '/source/main');
  });
});
