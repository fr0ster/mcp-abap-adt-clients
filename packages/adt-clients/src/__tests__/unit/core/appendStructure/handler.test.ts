import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseUnsupportedStatus } from '@mcp-abap-adt/adt-strategies';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtAppendStructure } from '../../../../core/appendStructure/AdtAppendStructure';
import { appendStructureDocuments } from '../../../../core/appendStructure/types';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../../helpers/assertions';
import { expectFailure, expectResult } from '../../../helpers/contract';

function makeConn(handler: (r: any) => Partial<IAdtWireResponse> | Error) {
  const sessionTypes: string[] = [];
  const calls: Array<{ url: string; method?: string }> = [];
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      calls.push({ url: r.url, method: r.method });
      const res = handler(r);
      if (res instanceof Error) throw res;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '',
        ...res,
      } as IAdtWireResponse;
    },
    setSessionType: (t: string) => {
      sessionTypes.push(t);
    },
  } as unknown as IAbapConnection;
  return { conn, sessionTypes, calls };
}

describe('AdtAppendStructure handler', () => {
  it('create() only POSTs metadata (no lock/update) with a valid baseObject', async () => {
    const { conn, calls } = makeConn(() => ({ data: '' }));
    const as = new AdtAppendStructure(conn, {
      results: appendStructureDocuments,
    });
    await as.create(
      {
        appendStructureName: 'ZOK_S',
        baseObject: 'ZBASE',
        packageName: 'ZPKG',
        description: 'd',
      },
      { headers: headersOf(as, 'create') },
    );
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/ddic/structures');
  });

  it('public unlock() resets to stateless even when the unlock is refused', async () => {
    const { conn, sessionTypes } = makeConn((r) =>
      r.url.includes('_action=UNLOCK')
        ? new Error('unlock boom')
        : { data: '' },
    );
    const as = new AdtAppendStructure(conn, {
      results: appendStructureDocuments,
    });

    const failure = expectFailure(
      await as.unlock({ appendStructureName: 'ZOK_S' }, 'LH1'),
      'unlock the server refused',
    );

    assertContains(failure.message, 'unlock boom');
    // The session is what this case is about: a refused unlock that left the
    // client stateful poisons every later request on it.
    assert.equal(sessionTypes[sessionTypes.length - 1], 'stateless');
  });

  it('validate() answers a missing resource as it came, and a strategy names it', async () => {
    const { conn } = makeConn(() =>
      Object.assign(new Error('nope'), { response: { status: 501 } }),
    );
    const as = new AdtAppendStructure(conn, {
      results: appendStructureDocuments,
    });
    // A system with no validation resource has not looked at the name. The
    // library reports the status as it came; naming it is a strategy's.
    assert.notEqual(
      expectFailure(
        await as.validate({ appendStructureName: 'ZOK_S' }),
        'validate where the resource is absent',
      ).code,
      AdtObjectErrorCodes.UNSUPPORTED_OPERATION,
    );
    const named = expectFailure(
      await as.validate(
        { appendStructureName: 'ZOK_S' },
        {
          analyse: analyseUnsupportedStatus(
            [404, 405, 501],
            'append-structure name validation',
          ),
        },
      ),
      'validate where the resource is absent, read by the strategy',
    );
    assert.equal(named.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    assertContains(named.message, '501');
  });

  it('update() is the PUT, and it carries the handle it was given', async () => {
    const { conn, sessionTypes, calls } = makeConn(() => ({ data: '' }));

    const as = new AdtAppendStructure(conn, {
      results: appendStructureDocuments,
    });
    await as.update(
      { appendStructureName: 'ZOK_X' },
      {
        headers: headersOf(as, 'update'),
        source: 'new source',
        lockHandle: 'LOCK_HANDLE_42',
      },
    );

    // One request, and it is the write. No lock, no check, no readiness poll:
    // those are calls the consumer makes when it wants them.
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assertContains(calls[0].url, '/source/main');
    assertContains(calls[0].url, 'lockHandle=LOCK_HANDLE_42');

    // And the session is the consumer's: the member did not touch it.
    assertEqual(sessionTypes, []);
  });
});
