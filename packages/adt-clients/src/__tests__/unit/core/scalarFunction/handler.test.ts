import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseUnsupportedStatus } from '@mcp-abap-adt/adt-strategies';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtScalarFunction } from '../../../../core/scalarFunction/AdtScalarFunction';
import { scalarFunctionDocuments } from '../../../../core/scalarFunction/types';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../../helpers/assertions';
import { expectFailure, expectResult } from '../../../helpers/contract';

type Call = { url: string; method?: string };
function makeConn(handler: (r: any) => Partial<IAdtWireResponse> | Error) {
  const sessionTypes: string[] = [];
  const calls: Call[] = [];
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

describe('AdtScalarFunction handler', () => {
  it('create() only POSTs metadata — no lock/update even if sourceCode is given', async () => {
    const { conn, calls } = makeConn(() => ({ data: '' }));
    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });
    // No source either way: `create` posts the metadata document, and since
    // interfaces 38.0.0 the signature says so rather than the comment.
    await sf.create(
      {
        scalarFunctionName: 'ZOK_F',
        packageName: 'ZPKG',
        description: 'd',
      },
      { headers: headersOf(sf, 'create') },
    );
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/ddic/dsfd/sources');
  });

  it('read() answers a failure on 404', async () => {
    const { conn } = makeConn(() =>
      Object.assign(new Error('not found'), { response: { status: 404 } }),
    );
    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });
    // `undefined` for a 404 used to be the answer, and it read like an empty
    // object. It is a failure the caller can see in the type now.
    const failure = expectFailure(
      await sf.read({ scalarFunctionName: 'ZOK_F' }),
      'read a scalar function that is not there',
    );
    assert.equal(failure.origin, 'connection');
  });

  it('validate() answers a missing resource as it came, and a strategy names it', async () => {
    const { conn } = makeConn(() =>
      Object.assign(new Error('nope'), { response: { status: 405 } }),
    );
    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });
    // Some systems have no validation resource at all. That is not a verdict
    // about the name, but the library reads nothing into the status: the
    // failure comes back as the transport saw it...
    const plain = expectFailure(
      await sf.validate({ scalarFunctionName: 'ZOK_F' }),
      'validate where the resource is absent',
    );
    assert.notEqual(plain.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    // ...and a caller who wants it named passes the reading that names it.
    const named = expectFailure(
      await sf.validate(
        { scalarFunctionName: 'ZOK_F' },
        {
          analyse: analyseUnsupportedStatus(
            [404, 405, 501],
            'scalar-function name validation',
          ),
        },
      ),
      'validate where the resource is absent, read by the strategy',
    );
    assert.equal(named.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    assertContains(named.message, '405');
  });

  it('validate() reports non-unsupported errors as themselves (e.g. 403)', async () => {
    const { conn } = makeConn(() =>
      Object.assign(new Error('forbidden'), { response: { status: 403 } }),
    );
    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });

    // A system that refused the caller is not a system without the resource,
    // and nothing here renames a 403: it comes back as itself.
    const failure = expectFailure(
      await sf.validate({ scalarFunctionName: 'ZOK_F' }),
      'validate refused with 403',
    );

    assertContains(failure.message, 'forbidden');
    assert.equal(failure.code, undefined);
  });

  it('public unlock() resets session to stateless even when the unlock is refused', async () => {
    const { conn, sessionTypes } = makeConn((r) =>
      r.url.includes('_action=UNLOCK')
        ? new Error('unlock boom')
        : { data: '' },
    );
    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });

    const failure = expectFailure(
      await sf.unlock({ scalarFunctionName: 'ZOK_F' }, 'LH1'),
      'unlock the server refused',
    );

    assertContains(failure.message, 'unlock boom');
    // The session is what this case is about: a refused unlock that left the
    // client stateful poisons every later request on it.
    assert.equal(sessionTypes[sessionTypes.length - 1], 'stateless');
  });

  it('update() is the PUT, and it carries the handle it was given', async () => {
    const { conn, sessionTypes, calls } = makeConn(() => ({ data: '' }));

    const sf = new AdtScalarFunction(conn, {
      results: scalarFunctionDocuments,
    });
    await sf.update(
      { scalarFunctionName: 'ZOK_SF' },
      {
        headers: headersOf(sf, 'update'),
        source: 'new source',
        lockHandle: 'LOCK_HANDLE_42',
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assertContains(calls[0].url, '/source/main');
    assertContains(calls[0].url, 'lockHandle=LOCK_HANDLE_42');
    assertEqual(sessionTypes, []);
  });
});
