/**
 * The composition of the two consumer-owned strategies, over answers a real
 * system gave.
 *
 * `adt-clients` does not decide what an ADT answer means: the error strategy
 * decides whether it is a failure, the result strategy decides how it becomes a
 * value, and the failure question is answered first.
 *
 * Both directions are asserted. That a failure is reported when SAP refused, and
 * that none is reported when it did not — only the first is usually written, and
 * a library that failed everything would pass it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtError } from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtParseError, AdtSAPError } from '../../../utils/adtErrors';
import { answering } from '../../../utils/adtResponse';
import { rawDocument } from '../../../utils/resultStrategy';
import {
  assertContains,
  assertMatchObject,
  assertRejects,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';

const wire = (data: string, status = 200): IAdtWireResponse => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
});

/** Verbatim from the ABAP Cloud system, 2026-09-03. 1709 bytes in full; the shape is what matters. */
const REFUSAL =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
  '<namespace id="com.sap.adt"/><type id="ExceptionResourceNoAccess"/>' +
  '<message lang="EN">You are not authorized to make changes ' +
  '(authorization object S_ABPLNGVS)</message></exc:exception>';

describe('answering', () => {
  it('answers the value a result strategy makes of a successful body', async () => {
    const answer = await answering(
      async () => wire('CLASS zcl_x.'),
      rawDocument,
    );

    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected a result');
    assert.equal(answer.getResult().value, 'CLASS zcl_x.');
  });

  it("carries SAP's own sentence, whole, when the request threw a refusal", async () => {
    const answer = await answering(async () => {
      throw new AdtSAPError(
        'SAP refused the request: You are not authorized to make changes ' +
          '(authorization object S_ABPLNGVS)',
        REFUSAL,
        'ExceptionResourceNoAccess',
        'com.sap.adt',
        wire(REFUSAL, 403),
      );
    }, rawDocument);

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    const failure = answer.getError();
    assert.equal(failure.origin, 'refusal');
    assertContains(failure.message, 'S_ABPLNGVS');
    // Not truncated: the whole document is reachable.
    assert.equal(String(failure.response?.data), REFUSAL);
  });

  it('consults analyse on a success, so an empty body can be called a failure', async () => {
    // ADT answers a read for a missing object with 200 and an empty body. A
    // read-modify-write must call that a failure: writing back what it read
    // would erase the object.
    const analyse = (
      verdict: IAdtError | typeof ADT_NO_FAILURE,
      answerIn?: IAdtWireResponse,
    ): IAdtError | typeof ADT_NO_FAILURE =>
      verdict !== ADT_NO_FAILURE
        ? verdict
        : String(answerIn?.data ?? '') === ''
          ? { origin: 'refusal' as const, message: 'the object is not there' }
          : ADT_NO_FAILURE;

    const answer = await answering(async () => wire(''), rawDocument, analyse);

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().message, 'the object is not there');
  });

  it('reports no failure when there was none — the other direction', async () => {
    // The same empty body, read by a listing, which calls it an empty list.
    const answer = await answering(
      async () => wire(''),
      rawDocument,
      () => ADT_NO_FAILURE,
    );

    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected a result');
    assert.equal(answer.getResult().value, '');
  });

  it('lets analyse clear a refusal, and the value comes from the same answer', async () => {
    const answer = await answering(
      async () => {
        throw new AdtSAPError(
          'refused',
          '<probe/>',
          undefined,
          undefined,
          wire('<probe/>', 404),
        );
      },
      rawDocument,
      () => ADT_NO_FAILURE,
    );

    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected a result');
    assert.equal(answer.getResult().value, '<probe/>');
  });

  it('cannot be cleared into a success when nothing came back', async () => {
    // A socket that would not open carries no answer, so there is nothing for a
    // result strategy to read and no honest success to build. Enforced in code
    // rather than left to the caller.
    const answer = await answering(
      async () => {
        throw new Error('connect ECONNREFUSED');
      },
      rawDocument,
      () => ADT_NO_FAILURE,
    );

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().origin, 'connection');
  });

  it("does not catch the result strategy's own exception", async () => {
    // A reading's bug is the reading's. Labelling it `origin: 'connection'`
    // would advise a caller to reauthenticate over a defect in a parser.
    const boom = () => {
      throw new Error('the reading blew up');
    };

    await assertRejects(
      answering(async () => wire('<x/>'), boom),
      'the reading blew up',
    );
  });

  it('does not dress an unreadable document as a verdict about SAP', async () => {
    // interfaces@31.0.0 removed 'parse' from AdtFailureOrigin: a document this
    // library cannot read is its own failure, not the server's.
    assertMatchObject(
      await answering(async () => {
        throw new AdtParseError('adtcore:objectReferences', '<html/>');
      }, rawDocument),
      { ok: false },
    );

    const answer = await answering(async () => {
      throw new AdtParseError('adtcore:objectReferences', '<html/>');
    }, rawDocument);
    if (answer.ok) throw new Error('expected a failure');
    // It is reported as what it is at the transport boundary — never 'parse',
    // which no longer exists in the contract.
    assertContains(['connection', 'refusal'], answer.getError().origin);
  });

  it('gives a failure no cause to read', async () => {
    // interfaces@31.0.0 removed IAdtError.cause: what a library threw inside
    // itself is not part of what a consumer reads.
    const answer = await answering(async () => {
      throw new AdtSAPError(
        'refused',
        REFUSAL,
        undefined,
        undefined,
        wire(REFUSAL, 403),
      );
    }, rawDocument);

    if (answer.ok) throw new Error('expected a failure');
    assert.equal('cause' in answer.getError(), false);
  });
});

describe('answering: a refusal the connection resolved', () => {
  each(it, [403, 412, 500])(
    'is a failure by default (%i), carrying the answer',
    async (status) => {
      const answer = await answering(
        async () => wire(REFUSAL, status),
        rawDocument,
      );
      assert.equal(answer.ok, false);
      assert.equal(!answer.ok && answer.getError().response?.status, status);
    },
  );

  it('may be cleared by the caller, the value read from that same answer', async () => {
    const answer = await answering(
      async () => wire('kept', 409),
      rawDocument,
      () => ADT_NO_FAILURE,
    );
    assert.equal(answer.ok && answer.getResult().value, 'kept');
  });
});
