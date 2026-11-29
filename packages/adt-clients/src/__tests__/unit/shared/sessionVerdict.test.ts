/**
 * An answer carries what the connection said about the SAP session
 * (interfaces-adt 27.3.0): `IAdtError.sessionError`, the connection's session
 * code a connection failure was thrown with, and `sessionLost` on a failure
 * and on a result, the mark of a request answered with the session replaced
 * (interfaces-adt-connection 4.2.0). A consumer reads them by field, never
 * from the message.
 *
 * The thrown value comes from below the ADT conversation — outside the type
 * system — so `code` and `sessionLost` are read as own data properties (a
 * getter is never run, an inherited field is no field) and compared with the
 * closed list each belongs to. The classifier never throws on what was thrown.
 *
 * The shapes are connection 23.0.0's: a session error is an `Error` with an
 * own `code` (`sessionError`); a marked refusal is SAP's refusal with an own,
 * read-only `sessionLost`, or — when the refusal is frozen — an object made by
 * `Object.create(refusal, { sessionLost })`, whose every other field is
 * inherited (`markedLost`); a marked success is the response with an own
 * `sessionLost`. Unit-only: no live run here provokes a session replacement.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseDebuggerFreed } from '@mcp-abap-adt/adt-strategies';
import {
  ADT_NO_FAILURE,
  type IAdtError,
  type IAnalyse,
  type IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import {
  ADT_SESSION_ERROR,
  type IAbapConnection,
  type IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  AbapDebugger,
  abapDebuggerDocuments,
} from '../../../runtime/debugger/AbapDebugger';
import { AdtSAPError } from '../../../utils/adtErrors';
import { answering } from '../../../utils/adtResponse';
import { noopLogger } from '../../../utils/noopLogger';
import {
  nothing,
  rawDocument,
  wireItself,
} from '../../../utils/resultStrategy';
import { assertEqual, assertNotCalled } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

const REPLACED = ADT_SESSION_ERROR.SESSION_REPLACED;

/** The failure `answering` makes of what the request threw. */
async function failureOf(thrown: unknown, analyse?: IAnalyse) {
  const answer = await answering(
    async () => {
      throw thrown;
    },
    rawDocument,
    analyse,
  );
  if (answer.ok) throw new Error('expected a failure');
  return answer.getError();
}

/** A session error as the connection throws it: an own `code`. */
function sessionError(code: unknown, message = 'the session failed'): Error {
  return Object.assign(new Error(message), { code });
}

/** SAP's refusal of a request, as the wire throws it. */
function refusal(status = 400): Error & {
  response: IAdtWireResponse;
  code: string;
  request: { method: string; url: string };
} {
  return Object.assign(new Error(`Request failed with status code ${status}`), {
    code: 'ERR_BAD_REQUEST',
    response: {
      data: '<exc:exception/>',
      status,
      statusText: 'Bad Request',
      headers: {},
    },
    request: { method: 'GET', url: '/sap/bc/adt/oo/classes/zcl_x' },
  });
}

const MARK: PropertyDescriptor = {
  value: REPLACED,
  enumerable: true,
  configurable: true,
  writable: false,
};

/** Marked in place, as `markedLost` marks an extensible refusal. */
function markedInPlace(): ReturnType<typeof refusal> {
  const error = refusal();
  Object.defineProperty(error, 'sessionLost', MARK);
  return error;
}

/** Marked from above, as `markedLost` answers a frozen refusal. */
function markedLayered(): ReturnType<typeof refusal> {
  return Object.create(Object.freeze(refusal()), { sessionLost: MARK });
}

describe('a connection failure carries the session code', () => {
  each(it, Object.values(ADT_SESSION_ERROR))('carries %s', async (code) => {
    const failure = await failureOf(sessionError(code));

    assert.equal(failure.origin, 'connection');
    assert.equal(failure.sessionError, code);
    assert.equal('connectionCause' in failure, false);
    assert.equal(failure.message, 'the session failed');
  });

  each(it, [
    'ADT_SOMETHING_ELSE',
    'adt_not_connected',
    ' ADT_NOT_CONNECTED',
    'ECONNREFUSED',
    '',
    42,
  ])('carries none for a code off the list: %j', async (code) => {
    const failure = await failureOf(sessionError(code));

    assert.equal(failure.origin, 'connection');
    assert.equal('sessionError' in failure, false);
  });

  it('carries none for an inherited code', async () => {
    const thrown = Object.create(sessionError(ADT_SESSION_ERROR.NOT_CONNECTED));

    const failure = await failureOf(thrown);

    assert.equal('sessionError' in failure, false);
  });

  it('carries none for a code behind a getter, and runs no getter', async () => {
    const getter = mockFn(() => ADT_SESSION_ERROR.NOT_CONNECTED);
    const thrown = new Error('the session failed');
    Object.defineProperty(thrown, 'code', { get: getter });

    const failure = await failureOf(thrown);

    assert.equal('sessionError' in failure, false);
    assertNotCalled(getter);
  });

  it('carries none when inspecting code throws', async () => {
    const thrown = new Proxy(new Error('the session failed'), {
      getOwnPropertyDescriptor(target, key) {
        if (key === 'code') throw new Error('trap');
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });

    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal('sessionError' in failure, false);
  });
});

describe('a refusal carries the sessionLost mark', () => {
  it('marked in place', async () => {
    const thrown = markedInPlace();

    const failure = await failureOf(thrown);

    assert.equal(failure.sessionLost, REPLACED);
    assert.equal(failure.response, thrown.response);
    assert.equal(failure.message, 'Request failed with status code 400');
    assertEqual(failure.request, thrown.request);
    assert.equal('sessionError' in failure, false);
  });

  it('marked from above a frozen refusal', async () => {
    const thrown = markedLayered();

    const failure = await failureOf(thrown);

    assert.equal(failure.sessionLost, REPLACED);
    assert.equal(failure.response?.status, 400);
    assert.equal(failure.message, 'Request failed with status code 400');
    assertEqual(failure.request, {
      method: 'GET',
      url: '/sap/bc/adt/oo/classes/zcl_x',
    });
  });

  it('none for an unmarked refusal', async () => {
    const failure = await failureOf(refusal());

    assert.equal('sessionLost' in failure, false);
  });

  each(it, [
    ['another session code', ADT_SESSION_ERROR.NOT_CONNECTED],
    ['a word', 'lost'],
    ['a flag', true],
  ])('none for a mark of %s', async (_, value) => {
    const thrown = Object.assign(refusal(), { sessionLost: value });

    const failure = await failureOf(thrown);

    assert.equal('sessionLost' in failure, false);
  });

  it('none for an inherited mark only', async () => {
    const thrown = Object.create(markedInPlace());

    const failure = await failureOf(thrown);

    assert.equal('sessionLost' in failure, false);
  });

  it('none for a mark behind a getter, and runs no getter', async () => {
    const getter = mockFn(() => REPLACED);
    const thrown = refusal();
    Object.defineProperty(thrown, 'sessionLost', { get: getter });

    const failure = await failureOf(thrown);

    assert.equal('sessionLost' in failure, false);
    assertNotCalled(getter);
  });

  it('none when inspecting sessionLost throws, and classifies the rest', async () => {
    const thrown = new Proxy(markedInPlace(), {
      getOwnPropertyDescriptor(target, key) {
        if (key === 'sessionLost') throw new Error('trap');
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });

    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal('sessionLost' in failure, false);
    assert.equal(failure.response?.status, 400);
    assert.equal(failure.message, 'Request failed with status code 400');
  });
});

describe('EPIPE is a connection cause', () => {
  it('a write to a reset socket names EPIPE', async () => {
    const failure = await failureOf(sessionError('EPIPE', 'write EPIPE'));

    assert.equal(failure.connectionCause, 'EPIPE');
    assert.equal('sessionError' in failure, false);
  });
});

describe('the debugger stop on a spent connection', () => {
  /** A debugger whose connection has no usable session. */
  function spentDebugger() {
    const connection: IAbapConnection = {
      connect: async () => undefined,
      getBaseUrl: async () => undefined,
      getSessionId: () => null,
      setSessionType: () => undefined,
      makeAdtRequest: async () => {
        throw sessionError(
          ADT_SESSION_ERROR.NOT_CONNECTED,
          'The session this request was admitted to is gone; nothing was sent',
        );
      },
    };
    return new AbapDebugger(connection, {
      logger: noopLogger,
      results: abapDebuggerDocuments,
    });
  }

  each(it, [
    ['no analyser', undefined],
    ['analyseDebuggerFreed', analyseDebuggerFreed],
  ])(
    'terminateDebugger through %s answers ADT_NOT_CONNECTED',
    async (_, analyse) => {
      const answer = await spentDebugger().terminateDebugger(
        analyse === undefined ? undefined : { analyse },
      );

      assert.equal(answer.ok, false);
      if (answer.ok) throw new Error('expected a failure');
      assert.equal(
        answer.getError().sessionError,
        ADT_SESSION_ERROR.NOT_CONNECTED,
      );
    },
  );

  it('a consumer clearing the verdict cannot make a success of no answer', async () => {
    const clearsEverything: IAnalyse = () => ADT_NO_FAILURE;
    const answer = await spentDebugger().terminateDebugger({
      analyse: clearsEverything,
    });

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(
      answer.getError().sessionError,
      ADT_SESSION_ERROR.NOT_CONNECTED,
    );
  });
});

/** A 2xx answer, marked as connection 23.0.0 marks a stateless success. */
function markedWire(data = '<document/>'): IAdtWireResponse {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    sessionLost: REPLACED,
  };
}

describe("a refusal read from a 2xx document carries the answer's mark", () => {
  it('AdtSAPError on a marked answer', async () => {
    const failure = await failureOf(
      new AdtSAPError(
        'the object is locked',
        '<exc:exception/>',
        undefined,
        undefined,
        markedWire(),
      ),
    );

    assert.equal(failure.origin, 'refusal');
    assert.equal(failure.sessionLost, REPLACED);
  });

  it('AdtSAPError on an unmarked answer', async () => {
    const { sessionLost: _, ...unmarked } = markedWire();
    const failure = await failureOf(
      new AdtSAPError(
        'the object is locked',
        '<exc:exception/>',
        undefined,
        undefined,
        unmarked,
      ),
    );

    assert.equal('sessionLost' in failure, false);
  });

  it('a marked 401 thrown as itself takes the connection branch', async () => {
    const thrown = Object.assign(refusal(401), { sessionLost: REPLACED });

    const failure = await failureOf(thrown);

    assert.equal(failure.origin, 'connection');
    assert.equal(failure.response?.status, 401);
    assert.equal(failure.sessionLost, REPLACED);
  });
});

describe('a success carries the mark of the answer it was read from', () => {
  async function successOf<T>(
    wire: IAdtWireResponse,
    read: IResultStrategy<T>,
  ) {
    const answer = await answering(async () => wire, read);
    if (!answer.ok) throw new Error('expected a success');
    return answer.getResult();
  }

  it('whatever the reading: rawDocument', async () => {
    assert.equal(
      (await successOf(markedWire(), rawDocument)).sessionLost,
      REPLACED,
    );
  });

  it('whatever the reading: nothing', async () => {
    assert.equal(
      (await successOf(markedWire(), nothing)).sessionLost,
      REPLACED,
    );
  });

  it('whatever the reading: wireItself', async () => {
    assert.equal(
      (await successOf(markedWire(), wireItself)).sessionLost,
      REPLACED,
    );
  });

  it('an unmarked answer leaves no key on the result', async () => {
    const { sessionLost: _, ...unmarked } = markedWire();
    const result = await successOf(unmarked, rawDocument);

    assertEqual(result, { value: '<document/>' });
    assert.equal('sessionLost' in result, false);
  });

  it('a cleared verdict on a marked refusal: the success carries its mark', async () => {
    const clearsEverything: IAnalyse = () => ADT_NO_FAILURE;
    const answer = await answering(
      async () => {
        throw markedInPlace();
      },
      rawDocument,
      clearsEverything,
    );

    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected a success');
    assert.equal(answer.getResult().value, '<exc:exception/>');
    assert.equal(answer.getResult().sessionLost, REPLACED);
  });

  it('a cleared verdict on a layered refusal: the success carries its mark', async () => {
    const clearsEverything: IAnalyse = () => ADT_NO_FAILURE;
    const answer = await answering(
      async () => {
        throw markedLayered();
      },
      rawDocument,
      clearsEverything,
    );

    if (!answer.ok) throw new Error('expected a success');
    assert.equal(answer.getResult().sessionLost, REPLACED);
  });
});

describe("a verdict a consumer's strategy answers is answered as it came", () => {
  class ConsumerFailure implements IAdtError {
    readonly origin = 'refusal' as const;
    readonly message = 'the consumer says no';
    describe(): string {
      return this.message;
    }
  }

  it('the same object, its prototype intact, on a marked answer', async () => {
    const own = new ConsumerFailure();
    const replaces: IAnalyse<ConsumerFailure> = () => own;

    const answer = await answering(
      async () => markedWire(),
      rawDocument,
      replaces,
    );

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError(), own);
    assert.equal(
      Object.getPrototypeOf(answer.getError()),
      ConsumerFailure.prototype,
    );
    const error = answer.getError();
    if (!(error instanceof ConsumerFailure))
      throw new Error('expected the consumer failure');
    assert.equal(error.describe(), 'the consumer says no');
  });
});
