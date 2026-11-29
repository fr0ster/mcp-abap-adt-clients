/**
 * Writing a class's tests is one PUT of its `testclasses` include, whatever
 * the caller calls it. These moved here from the unit-test handler, which
 * delegated every one of them to this class until 24.0.0 removed it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtLocalTestClass } from '../../../../core/class/AdtLocalTestClass';
import { classDocuments } from '../../../../core/class/types';
import { headersOf } from '../../../helpers/adtHeaders';
import { assertContains, assertLength } from '../../../helpers/assertions';
import { createLibraryLogger } from '../../../helpers/testLogger';

type Call = { url: string; method: string; data?: unknown };

function makeConn() {
  const calls: Call[] = [];
  const conn = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (call: Call) => {
      calls.push(call);
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '',
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { conn, calls };
}

describe('AdtLocalTestClass — writing the tests', () => {
  it('update given a lock handle takes no lock of its own', async () => {
    const { conn, calls } = makeConn();
    const h = new AdtLocalTestClass(conn, {
      logger: createLibraryLogger(),
      results: classDocuments,
    });

    await h.update(
      {
        className: 'ZCL_TESTS',
        source: 'CLASS ltcl DEFINITION FOR TESTING.',
      },
      { headers: headersOf(h, 'update'), lockHandle: 'HELD-BY-CALLER' },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assertContains(calls[0].url, '/includes/testclasses');
    assertContains(calls[0].url, 'lockHandle=HELD-BY-CALLER');
  });

  it('update accepts empty source inside a caller-held lock', async () => {
    // Clearing the tests while holding the container's lock is the only route
    // there is: delete() takes no lock handle of its own. A truthy guard
    // rejected the empty string once — caught in review, 2026-08-14.
    const { conn, calls } = makeConn();
    const h = new AdtLocalTestClass(conn, {
      logger: createLibraryLogger(),
      results: classDocuments,
    });

    await h.update(
      { className: 'ZCL_TESTS' },
      {
        headers: headersOf(h, 'update'),
        lockHandle: 'HELD-BY-CALLER',
        source: '',
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assert.equal(calls[0].data, '');
  });

  it('delete empties the include and deletes no object', async () => {
    const { conn, calls } = makeConn();
    const h = new AdtLocalTestClass(conn, {
      logger: createLibraryLogger(),
      results: classDocuments,
    });

    await h.delete(
      { className: 'ZCL_TESTS' },
      { headers: headersOf(h, 'delete') },
    );

    assert.equal(
      calls.some((c) => c.method === 'DELETE'),
      false,
    );
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assert.equal(calls[0].data, '');
  });
});
