/**
 * featureToggle readiness reads are a plain GET: the SFW endpoint's support for
 * withLongPolling could not be verified from the ABAP Cloud system (SFW is on-prem),
 * so we deliberately never send it. This test pins that — readFeatureToggle must
 * not put withLongPolling in the request URL or params. It guards against a
 * future "fix" that wires an unverified parameter.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { readFeatureToggle } from '../../../core/featureToggle/read';
import { assertLength, assertNotContains } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';

function fakeConn(): { conn: IAbapConnection; calls: any[] } {
  const calls: any[] = [];
  const makeAdtRequest = mockFn(async (req: any) => {
    calls.push(req);
    return { status: 200, data: '' };
  });
  return {
    conn: {
      makeAdtRequest,
      setSessionType: mockFn(),
    } as unknown as IAbapConnection,
    calls,
  };
}

describe('readFeatureToggle never sends withLongPolling', () => {
  it('omits withLongPolling from url and params', async () => {
    const { conn, calls } = fakeConn();
    await readFeatureToggle(conn, 'ZTEST_FT', 'inactive');
    assertLength(calls, 1);
    const req = calls[0];
    assertNotContains(String(req.url), 'withLongPolling');
    assert.equal(req.params?.withLongPolling, undefined);
  });
});
