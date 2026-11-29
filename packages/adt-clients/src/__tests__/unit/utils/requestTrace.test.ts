/**
 * A refusal a caller can locate.
 *
 * `IAdtError.request` answers "which of them" — a delete sends two requests and
 * a create six, and a refusal without it leaves the caller to guess which step
 * spoke. It fills itself where a request throws, because the error carries its
 * own config.
 *
 * The path with nothing is a `200 OK`. The connection normalises a successful
 * answer down to four fields:
 *
 * ```
 * keys:     status, statusText, headers, data      // a 200, measured
 * config?   NONE
 * request?  NONE
 * ```
 *
 * so a strategy reading that document has no URL left to report. `withRequestTrace`
 * puts it back, and reads nothing while doing it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { answering as compose } from '../../../utils/adtResponse';
import {
  markEnvelopeFailure,
  requestOf,
  withRequestTrace,
} from '../../../utils/requestTrace';
import { rawDocument } from '../../../utils/resultStrategy';
import {
  assertEqual,
  assertMatch,
  assertMatchObject,
  rejectionOf,
} from '../../helpers/assertions';

/** An activation checklist carrying an error-severity message. */
const REFUSED_ACTIVATION = `<?xml version="1.0" encoding="UTF-8"?>
<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">
  <chkl:properties checkExecuted="false" activationExecuted="false" generationExecuted="true"/>
  <msg objDescr="CLAS ZZ_NO_SUCH_OBJECT_ZZ" type="E" line="1" code="OO(045)">
    <shortText><txt>Class ZZ_NO_SUCH_OBJECT_ZZ does not have a TMDIR entry</txt></shortText>
  </msg>
</chkl:messages>`;

/**
 * A connection that answers exactly what the real one does — four fields, no
 * `config` and no `request`. Anything richer would prove the wrapper works on a
 * stub nobody ships.
 */
const answering = (data: string): IAbapConnection =>
  ({
    makeAdtRequest: async () =>
      ({
        status: 200,
        statusText: 'OK',
        headers: {},
        data,
      }) as IAdtWireResponse,
  }) as unknown as IAbapConnection;

describe('the request an answer arrived on', () => {
  it('is attached to an answer the connection stripped it from', async () => {
    const connection = withRequestTrace(answering(REFUSED_ACTIVATION));

    const answer = await connection.makeAdtRequest({
      url: '/sap/bc/adt/activation?method=activate&preauditRequested=true',
      method: 'POST',
    } as Parameters<IAbapConnection['makeAdtRequest']>[0]);

    assertEqual(requestOf(answer), {
      method: 'POST',
      url: '/sap/bc/adt/activation?method=activate&preauditRequested=true',
    });
  });

  it('leaves the document untouched', async () => {
    const connection = withRequestTrace(answering(REFUSED_ACTIVATION));

    const answer = await connection.makeAdtRequest({
      url: '/sap/bc/adt/activation',
      method: 'POST',
    } as Parameters<IAbapConnection['makeAdtRequest']>[0]);

    // The wrapper reads nothing. An error-severity message in the body is not
    // its business, and the answer is still a 200 carrying that body.
    assert.equal(answer.status, 200);
    assertMatch(String(answer.data), /does not have a TMDIR entry/);
  });

  it('does not leave an empty shell when there is nothing to report', () => {
    // A member built on a connection no client wrapped. Reporting `{}` there
    // would say "the request is known and has no method and no URL", which is
    // a different and false claim.
    const bare = {
      status: 200,
      statusText: 'OK',
      headers: {},
      data: REFUSED_ACTIVATION,
    } as IAdtWireResponse;

    assert.equal(requestOf(bare), undefined);
  });

  it('is attached to a status the transport refused', async () => {
    // The path a refusal most often takes, and the one that had nothing: the
    // transport throws, and what it puts in `request` is its own native object
    // rather than the two fields the contract asks for.
    const refusing = {
      makeAdtRequest: async () => {
        const error = new Error(
          'Request failed with status code 403',
        ) as Error & {
          response?: unknown;
          request?: unknown;
        };
        error.response = {
          status: 403,
          statusText: 'Forbidden',
          headers: {},
          data: '<exc><localizedMessage>locked</localizedMessage></exc>',
        };
        error.request = { aNativeRequestObject: true };
        throw error;
      },
    } as unknown as IAbapConnection;

    const connection = withRequestTrace(refusing);

    assertMatchObject(
      await rejectionOf(
        connection.makeAdtRequest({
          url: '/sap/bc/adt/oo/classes/zcl_x',
          method: 'DELETE',
        } as Parameters<IAbapConnection['makeAdtRequest']>[0]),
      ),
      {
        request: { method: 'DELETE', url: '/sap/bc/adt/oo/classes/zcl_x' },
      },
    );
  });

  it('reaches the caller on the failure the contract builds from it', async () => {
    const refusing = {
      makeAdtRequest: async () => {
        const error = new Error(
          'Request failed with status code 403',
        ) as Error & {
          response?: unknown;
        };
        error.response = {
          status: 403,
          statusText: 'Forbidden',
          headers: {},
          data: '<exc><localizedMessage>locked</localizedMessage></exc>',
        };
        throw error;
      },
    } as unknown as IAbapConnection;

    const connection = withRequestTrace(refusing);

    const answer = await compose(
      () =>
        connection.makeAdtRequest({
          url: '/sap/bc/adt/oo/classes/zcl_x',
          method: 'DELETE',
        } as Parameters<IAbapConnection['makeAdtRequest']>[0]),
      rawDocument,
    );

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    const failure = answer.getError();
    assertEqual(failure.request, {
      method: 'DELETE',
      url: '/sap/bc/adt/oo/classes/zcl_x',
    });
    assert.equal(failure.response?.status, 403);
  });

  it('wraps once, however many times it is asked', async () => {
    const connection = answering(REFUSED_ACTIVATION);
    const once = withRequestTrace(connection).makeAdtRequest;
    withRequestTrace(connection);
    withRequestTrace(connection);

    assert.equal(connection.makeAdtRequest, once);
  });
});

describe('a batch envelope failure', () => {
  // One object, rejected to every part of the envelope: a part that wrote its
  // own request onto it would name itself on every other part's failure.
  const throwing = (error: unknown): IAbapConnection =>
    ({
      makeAdtRequest: async () => {
        throw error;
      },
    }) as unknown as IAbapConnection;
  const part = {
    url: '/sap/bc/adt/ddic/domains/z_part',
    method: 'GET',
  } as Parameters<IAbapConnection['makeAdtRequest']>[0];

  it('is rethrown as it came, with nothing written onto it', async () => {
    const envelope = { method: 'POST', url: '/sap/bc/adt/communication/batch' };
    const failure = Object.assign(new Error('envelope failed'), {
      request: envelope,
    });
    markEnvelopeFailure(failure);

    assert.equal(
      await rejectionOf(
        withRequestTrace(throwing(failure)).makeAdtRequest(part),
      ),
      failure,
    );
    assert.equal(failure.request, envelope);
  });

  it('is told apart from an ordinary failure, which is still annotated', async () => {
    const failure = new Error('refused') as Error & { request?: unknown };

    assert.equal(
      await rejectionOf(
        withRequestTrace(throwing(failure)).makeAdtRequest(part),
      ),
      failure,
    );
    assertEqual(failure.request, {
      method: 'GET',
      url: '/sap/bc/adt/ddic/domains/z_part',
    });
  });
});

describe('what the trace cannot write onto comes through as it came', () => {
  // Connection 23.0.0 answers a frozen refusal it must mark with an object
  // layered over it (`Object.create(refusal, { sessionLost })`): the
  // refusal's own `request` is then an inherited read-only field, which a
  // plain assignment cannot shadow and, in strict mode, throws for.
  const throwing = (error: unknown): IAbapConnection =>
    ({
      makeAdtRequest: async () => {
        throw error;
      },
    }) as unknown as IAbapConnection;
  const part = {
    url: '/sap/bc/adt/oo/classes/zcl_x',
    method: 'GET',
  } as Parameters<IAbapConnection['makeAdtRequest']>[0];
  const asked = { method: 'GET', url: '/sap/bc/adt/oo/classes/zcl_x' };
  const REPLACED = 'ADT_SESSION_REPLACED';

  async function rejection(thrown: unknown): Promise<unknown> {
    return withRequestTrace(throwing(thrown))
      .makeAdtRequest(part)
      .then(
        () => {
          throw new Error('expected a rejection');
        },
        (error: unknown) => error,
      );
  }

  it('a layered refusal over a frozen error keeps its mark and gets its own request', async () => {
    const frozen = Object.freeze(
      Object.assign(new Error('Request failed with status code 400'), {
        response: { status: 400, statusText: 'x', headers: {}, data: '' },
        request: { aNativeRequestObject: true },
      }),
    );
    const layered = Object.create(frozen, {
      sessionLost: {
        value: REPLACED,
        enumerable: true,
        configurable: true,
        writable: false,
      },
    });

    const error = await rejection(layered);

    assert.equal(error, layered);
    assert.equal(
      Object.getOwnPropertyDescriptor(error, 'sessionLost')?.value,
      REPLACED,
    );
    assertEqual(
      Object.getOwnPropertyDescriptor(error, 'request')?.value,
      asked,
    );
  });

  it('an own non-configurable writable request is replaced, its attributes unchanged', async () => {
    const thrown = new Error('refused');
    Object.defineProperty(thrown, 'request', {
      value: { aNativeRequestObject: true },
      writable: true,
      enumerable: false,
      configurable: false,
    });

    const error = await rejection(thrown);

    assert.equal(error, thrown);
    const descriptor = Object.getOwnPropertyDescriptor(thrown, 'request');
    assertEqual(descriptor?.value, asked);
    assert.equal(descriptor?.writable, true);
    assert.equal(descriptor?.enumerable, false);
    assert.equal(descriptor?.configurable, false);
  });

  it('a frozen error is rethrown as the same value, unannotated', async () => {
    const frozen = Object.freeze(new Error('offline'));

    const error = await rejection(frozen);

    assert.equal(error, frozen);
    assert.equal('request' in frozen, false);
  });

  it('a Proxy whose defineProperty trap throws is rethrown as the same value', async () => {
    const target = Object.freeze(
      Object.assign(new Error('refused'), { request: { native: true } }),
    );
    const proxy = new Proxy(Object.create(target), {
      defineProperty() {
        throw new Error('trap');
      },
      set() {
        return false;
      },
    });

    const error = await rejection(proxy);

    assert.equal(error, proxy);
  });

  it('a thrown string is rethrown as the same value', async () => {
    const error = await rejection('the transport threw a string');

    assert.equal(error, 'the transport threw a string');
  });

  it('a marked success keeps its mark', async () => {
    const connection = {
      makeAdtRequest: async () =>
        ({
          status: 200,
          statusText: 'OK',
          headers: {},
          data: '',
          sessionLost: REPLACED,
        }) as IAdtWireResponse,
    } as unknown as IAbapConnection;

    const answer = await withRequestTrace(connection).makeAdtRequest(part);

    assert.equal(answer.sessionLost, REPLACED);
    assertEqual(answer.request, asked);
  });
});
