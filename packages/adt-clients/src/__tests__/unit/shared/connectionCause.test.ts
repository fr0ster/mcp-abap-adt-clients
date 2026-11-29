/**
 * A connection failure names its cause by code (interfaces-adt 27.1.0,
 * `IAdtError.connectionCause`), so a consumer answers "no connection" without
 * reading the message.
 *
 * The thrown value comes from below the ADT conversation — outside the type
 * system — so its `code` is read as an own data property (a getter is never
 * run) and kept only when it is one of `ADT_CONNECTION_CAUSES`. Every other
 * field is what it was before the cause was added.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ADT_CONNECTION_CAUSES } from '@mcp-abap-adt/interfaces-adt';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtSAPError } from '../../../utils/adtErrors';
import { answering } from '../../../utils/adtResponse';
import { rawDocument } from '../../../utils/resultStrategy';
import { assertEqual } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';

/** The failure `answering` makes of what the request threw. */
async function failureOf(thrown: unknown) {
  const answer = await answering(async () => {
    throw thrown;
  }, rawDocument);
  if (answer.ok) throw new Error('expected a failure');
  return answer.getError();
}

/** A value shaped as a socket's failure: a message and an own `code`. */
function socketError(code: unknown, message = 'the socket failed'): Error {
  return Object.assign(new Error(message), { code });
}

describe('a connection failure names its cause by code', () => {
  each(it, ADT_CONNECTION_CAUSES)('carries a listed code: %s', async (code) => {
    const failure = await failureOf(socketError(code));

    assert.equal(failure.origin, 'connection');
    assert.equal(failure.connectionCause, code);
  });

  each(it, [
    'ECONNABORTED',
    'ERR_BAD_RESPONSE',
    'CERT_HAS_EXPIRED',
    'econnrefused',
    ' ECONNREFUSED',
    '',
  ])('names no cause for a code off the list: %j', async (code) => {
    const failure = await failureOf(socketError(code));

    assert.equal(failure.origin, 'connection');
    assert.equal('connectionCause' in failure, false);
  });

  each(it, [
    ['a number', 111],
    ['null', null],
    ['an object', { toString: () => 'ECONNREFUSED' }],
    ['an array', ['ECONNREFUSED']],
  ])('names no cause for a code that is %s', async (_, code) => {
    const failure = await failureOf(socketError(code));

    assert.equal('connectionCause' in failure, false);
  });

  it('names no cause when nothing carries a code', async () => {
    const failure = await failureOf(new Error('the socket failed'));

    assert.equal('connectionCause' in failure, false);
  });

  it('does not read the message: a listed code in the words is no cause', async () => {
    const failure = await failureOf(
      new Error('connect ECONNREFUSED 127.0.0.1:1'),
    );

    assert.equal(failure.message, 'connect ECONNREFUSED 127.0.0.1:1');
    assert.equal('connectionCause' in failure, false);
  });

  it('never runs a getter for the code, and names no cause from one', async () => {
    let read = 0;
    const thrown = new Error('the socket failed');
    Object.defineProperty(thrown, 'code', {
      get() {
        read += 1;
        throw new Error('a getter must not run');
      },
    });

    const failure = await failureOf(thrown);

    assert.equal(read, 0);
    assert.equal(failure.origin, 'connection');
    assert.equal('connectionCause' in failure, false);
  });

  it('names no cause, and throws nothing, when inspecting the code throws', async () => {
    // A Proxy whose descriptor trap throws for `code` alone: `response` and
    // `refusal` read as before, so the failure is the one it was without the
    // cause — the classifier never throws on what was thrown at it.
    const thrown = new Proxy(new Error('x'), {
      getOwnPropertyDescriptor(target, key) {
        if (key === 'code') throw new Error('a trap that refuses');
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });

    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal(failure.message, 'x');
    assert.equal(failure.response, undefined);
    assert.equal(failure.request, undefined);
    assert.equal('connectionCause' in failure, false);
  });

  it('reads only an own code, not one the prototype supplies', async () => {
    const thrown = Object.create({ code: 'ECONNREFUSED' });

    const failure = await failureOf(thrown);

    assert.equal('connectionCause' in failure, false);
  });

  each(it, [
    ['a string', 'ECONNREFUSED'],
    ['undefined', undefined],
    ['a number', 111],
  ])('names no cause when the thrown value is %s', async (_, thrown) => {
    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal('connectionCause' in failure, false);
  });

  it('leaves every other field as it was', async () => {
    const response: IAdtWireResponse = {
      data: '',
      status: 503,
      statusText: 'Service Unavailable',
      headers: {},
    };
    const request = { method: 'GET', url: '/sap/bc/adt/discovery' };
    const thrown = Object.assign(new Error('the socket failed'), {
      code: 'ECONNRESET',
      response,
      request,
    });

    const failure = await failureOf(thrown);

    assertEqual(failure, {
      origin: 'connection',
      message: 'the socket failed',
      response,
      request,
      connectionCause: 'ECONNRESET',
    });
    assert.equal(failure.response, response);
    // Its string method and url, read off it (the owner's decision D4 of
    // #304), so a copy and not the object itself.
    assertEqual(failure.request, request);
  });

  it('names no cause for a refusal, whatever the error carries', async () => {
    const refusal = Object.assign(
      new AdtSAPError(
        'SAP refused the request',
        '<exc/>',
        undefined,
        undefined,
        {
          data: '<exc/>',
          status: 403,
          statusText: 'Forbidden',
          headers: {},
        },
      ),
      { code: 'ECONNREFUSED' },
    );

    const failure = await failureOf(refusal);

    assert.equal(failure.origin, 'refusal');
    assert.equal('connectionCause' in failure, false);
  });

  it('names no cause for the credential SAP refused with a 401', async () => {
    // The connection's refusal, by the shape this library recognises it by:
    // own `refusal` and `at`, SAP's 401 one level down as the cause.
    const unauthorized: IAdtWireResponse = {
      data: '',
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
    };
    const thrown = Object.assign(new Error('the credential was refused'), {
      code: 'ECONNRESET',
      refusal: { kind: 'credential-refused', reason: 'refused' },
      at: 'request',
      cause: Object.assign(new Error('Request failed with status code 401'), {
        code: 'ECONNRESET',
        response: unauthorized,
        request: { method: 'GET', url: '/sap/bc/adt/discovery' },
      }),
    });

    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal(failure.response, unauthorized);
    assert.equal('connectionCause' in failure, false);
  });
});
