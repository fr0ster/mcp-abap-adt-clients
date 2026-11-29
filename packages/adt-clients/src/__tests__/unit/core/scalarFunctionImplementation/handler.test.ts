import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseUnsupportedStatus } from '@mcp-abap-adt/adt-strategies';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtScalarFunctionImplementation } from '../../../../core/scalarFunctionImplementation/AdtScalarFunctionImplementation';
import { scalarFunctionImplementationDocuments } from '../../../../core/scalarFunctionImplementation/types';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertMatch,
  assertNotContains,
} from '../../../helpers/assertions';
import { expectFailure } from '../../../helpers/contract';

function makeConn(handler: (r: any) => Partial<IAdtWireResponse> | Error) {
  const sessionTypes: string[] = [];
  const calls: Array<{
    url: string;
    method?: string;
    headers?: Record<string, string>;
  }> = [];
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      calls.push({ url: r.url, method: r.method, headers: r.headers });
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

const LOCK_XML =
  '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>LH1</LOCK_HANDLE></DATA></asx:values></asx:abap>';

describe('AdtScalarFunctionImplementation handler', () => {
  it('create() is metadata-only (one POST, no lock/update)', async () => {
    const { conn, calls } = makeConn(() => ({ data: '' }));
    const h = new AdtScalarFunctionImplementation(conn, {
      results: scalarFunctionImplementationDocuments,
    });
    // No source either way — the create is the POST of the metadata document.
    await h.create(
      {
        implementationName: 'ZI',
        scalarFunctionName: 'ZF',
        packageName: 'ZP',
        description: 'd',
      },
      { headers: headersOf(h, 'create') },
    );
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/ddic/dsfi');
  });

  it('update() is the PUT on /source/main, with the handle it was given', async () => {
    const { conn, calls, sessionTypes } = makeConn(() => ({ data: '' }));
    const h = new AdtScalarFunctionImplementation(conn, {
      results: scalarFunctionImplementationDocuments,
    });
    await h.update(
      { implementationName: 'ZI', scalarFunctionName: 'ZF' },
      {
        headers: headersOf(h, 'update'),
        source: 'src',
        lockHandle: 'LOCK_HANDLE_42',
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assertContains(calls[0].url, '/sap/bc/adt/ddic/dsfi/zi/source/main');
    assertContains(calls[0].url, 'lockHandle=LOCK_HANDLE_42');
    // A DSFI's source is JSON, unlike every neighbouring type's.
    assert.equal(calls[0].headers?.['Content-Type'], 'application/json');
    assertEqual(sessionTypes, []);
  });

  it('updateMetadata() is the PUT on the object itself, in blues v2', async () => {
    const { conn, calls, sessionTypes } = makeConn(() => ({ data: '' }));
    const h = new AdtScalarFunctionImplementation(conn, {
      results: scalarFunctionImplementationDocuments,
    });
    await h.updateMetadata(
      { implementationName: 'ZI' },
      {
        headers: headersOf(h, 'updateMetadata'),
        source: '<blues/>',
        lockHandle: 'LOCK_HANDLE_42',
      },
    );

    assertLength(calls, 1);
    assertMatch(calls[0].url, /\/sap\/bc\/adt\/ddic\/dsfi\/zi\?lockHandle=/);
    assertNotContains(calls[0].url, '/source/main');
    assert.equal(
      calls[0].headers?.['Content-Type'],
      'application/vnd.sap.adt.blues.v2+xml; charset=utf-8',
    );
    assertEqual(sessionTypes, []);
  });

  it('read() answers a failure on 404', async () => {
    const { conn } = makeConn(() =>
      Object.assign(new Error('nf'), { response: { status: 404 } }),
    );
    const h = new AdtScalarFunctionImplementation(conn, {
      results: scalarFunctionImplementationDocuments,
    });
    // `undefined` used to be the answer, and it read like an empty object.
    assert.equal(
      expectFailure(
        await h.read({ implementationName: 'ZI' }),
        'read an implementation that is not there',
      ).origin,
      'connection',
    );
  });

  it('validate() answers 405 as it came, a strategy names it; public unlock resets stateless on throw', async () => {
    const v = makeConn(() =>
      Object.assign(new Error('no'), { response: { status: 405 } }),
    );
    const hv = new AdtScalarFunctionImplementation(v.conn, {
      results: scalarFunctionImplementationDocuments,
    });
    // Some systems have no validation resource. That is not a verdict about
    // the name; the library reports the status as it came, and a caller who
    // wants it named passes the reading that names it.
    assert.notEqual(
      expectFailure(
        await hv.validate({ implementationName: 'ZI' }),
        'validate where the resource is absent',
      ).code,
      AdtObjectErrorCodes.UNSUPPORTED_OPERATION,
    );
    assert.equal(
      expectFailure(
        await hv.validate(
          { implementationName: 'ZI' },
          {
            analyse: analyseUnsupportedStatus(
              [404, 405, 501],
              'name validation',
            ),
          },
        ),
        'validate where the resource is absent, read by the strategy',
      ).code,
      AdtObjectErrorCodes.UNSUPPORTED_OPERATION,
    );

    const u = makeConn((r) =>
      r.url.includes('_action=UNLOCK') ? new Error('boom') : { data: '' },
    );
    const hu = new AdtScalarFunctionImplementation(u.conn, {
      results: scalarFunctionImplementationDocuments,
    });
    assertContains(
      expectFailure(
        await hu.unlock({ implementationName: 'ZI' }, 'LH1'),
        'unlock the server refused',
      ).message,
      'boom',
    );
    // A refused unlock that left the client stateful poisons every later
    // request on the same connection.
    assert.equal(u.sessionTypes[u.sessionTypes.length - 1], 'stateless');
  });
});
