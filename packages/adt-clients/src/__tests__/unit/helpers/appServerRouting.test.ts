/**
 * `appServerRouting`: which application server answered a test connection
 * last, and a connection whose every request is routed to a named server.
 *
 * Why (measured on the ABAP Cloud system, 2026-11-29, LocalIncludes): the
 * lock-release check's second session got `404 … does not exist [OO/003]` for
 * a class created and activated seconds before; that answer came from
 * `appserver-lnrq9`, every answer of the session that created the class from
 * `appserver-qnv4v`. Routed with `saplb` to the creating session's server,
 * eight of eight second sessions answered from it and took the lock.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  lastApplicationServer,
  rememberApplicationServer,
  routedTo,
} from '../../helpers/appServerRouting';
import { assertEqual } from '../../helpers/assertions';

type Request = {
  url: string;
  method: string;
  headers?: Record<string, string>;
};

/** A connection answering with the server name given, recording each request. */
function fake(answer: string | undefined, fail = false) {
  const seen: Request[] = [];
  const headers = answer === undefined ? {} : { 'sap-adt-saplb': answer };
  return {
    seen,
    connection: {
      makeAdtRequest: async (r: Request) => {
        seen.push(r);
        if (fail)
          throw Object.assign(new Error('404'), {
            response: { status: 404, headers },
          });
        return { status: 200, headers, data: '' };
      },
    },
  };
}

describe('appServerRouting', () => {
  it('remembers the server the last answer of a test connection named', async () => {
    const a = fake('appserver-a');
    const b = fake('appserver-b');
    rememberApplicationServer(a.connection);
    rememberApplicationServer(b.connection);
    await a.connection.makeAdtRequest({ url: '/x', method: 'GET' });
    assert.equal(lastApplicationServer(), 'appserver-a');
    await b.connection.makeAdtRequest({ url: '/y', method: 'GET' });
    assert.equal(lastApplicationServer(), 'appserver-b');
  });

  it('remembers it from a refusal too, and keeps the last one when an answer names none', async () => {
    const refusing = fake('appserver-r', true);
    rememberApplicationServer(refusing.connection);
    await assert.rejects(
      refusing.connection.makeAdtRequest({ url: '/z', method: 'GET' }),
    );
    assert.equal(lastApplicationServer(), 'appserver-r');
    const silent = fake(undefined);
    rememberApplicationServer(silent.connection);
    await silent.connection.makeAdtRequest({ url: '/w', method: 'GET' });
    assert.equal(lastApplicationServer(), 'appserver-r');
  });

  it('routes every request of a connection to the server named, its own headers kept', async () => {
    const v = fake('appserver-a');
    routedTo(v.connection, 'appserver-a');
    await v.connection.makeAdtRequest({
      url: '/lock',
      method: 'POST',
      headers: { Accept: 'x' },
    });
    await v.connection.makeAdtRequest({ url: '/unlock', method: 'POST' });
    assertEqual(
      v.seen.map((r) => r.headers),
      [{ Accept: 'x', saplb: 'appserver-a' }, { saplb: 'appserver-a' }],
    );
  });

  it('leaves a connection as it is when no server is known', async () => {
    const v = fake(undefined);
    routedTo(v.connection, undefined);
    await v.connection.makeAdtRequest({ url: '/lock', method: 'POST' });
    assertEqual(
      v.seen.map((r) => r.headers),
      [undefined],
    );
  });
});
