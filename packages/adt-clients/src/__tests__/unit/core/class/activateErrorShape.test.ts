/**
 * An activation failure keeps its status and its body.
 *
 * `activate` moved from `AdtClass` into `AdtClassMemberBase` when the four
 * class-include handlers stopped extending `AdtClass`. The move was supposed to
 * be a relocation and was not: the catch block came from a different handler's
 * pattern, and a 4xx stopped arriving with the status and the response body,
 * which is what callers branch on. Caught in review, 2026-08-14; nothing else
 * in the suite exercised it.
 *
 * What changed since is where it arrives. It is the failure half of the answer
 * now, not a thrown `AdtOperationError` — so the assertions read `getError()`
 * rather than a rejection, and the status and the document come back on
 * `response` instead of on invented fields. The claim is the same one: a caller
 * must be able to see what the server said and how it said it.
 *
 * The base is abstract, so this goes through `AdtClass`; every include handler
 * inherits the same method.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClass } from '../../../../core/class/AdtClass';
import { classDocuments } from '../../../../core/class/types';
import { headersOf } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';
import { expectFailure } from '../../../helpers/contract';
import { createLibraryLogger } from '../../../helpers/testLogger';

function failingWith(status: number, data: string): IAbapConnection {
  return {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async () => {
      throw Object.assign(new Error('request failed'), {
        response: { status, statusText: 'Bad Request', data },
      });
    },
  } as unknown as IAbapConnection;
}

describe('activation failure keeps its shape', () => {
  it('a 4xx arrives as a failure carrying the status and the body', async () => {
    const cls = new AdtClass(
      failingWith(400, 'Object ZCL_X cannot be activated'),
      { logger: createLibraryLogger(), results: classDocuments },
    );

    const failure = expectFailure(
      await cls.activate(
        { className: 'ZCL_X' },
        { headers: headersOf(cls, 'activate') },
      ),
      'activate a class the server refuses',
    );

    // `connection`, not `refusal`: the transport refused the status, so this is
    // the answer never arriving rather than SAP answering "no" — which is the
    // distinction a caller acts on.
    assert.equal(failure.origin, 'connection');
    assert.equal(failure.response?.status, 400);
    assertContains(failure.response?.data, 'cannot be activated');
  });

  it('a 5xx keeps what came, not something reshaped', async () => {
    const cls = new AdtClass(failingWith(500, 'boom'), {
      logger: createLibraryLogger(),
      results: classDocuments,
    });

    const failure = expectFailure(
      await cls.activate(
        { className: 'ZCL_X' },
        { headers: headersOf(cls, 'activate') },
      ),
      'activate against a server that failed',
    );

    assert.equal(failure.message, 'request failed');
    assert.equal(failure.response?.status, 500);
    assert.equal(failure.response?.data, 'boom');
  });
});
