/**
 * A consumer's own failure type, back from `getError()` without a cast.
 *
 * The contract has always carried the parameter — `IAdtFailure<TError extends
 * IAdtError>` — and it was the options that stopped it flowing:
 * `IAdtOperationOptions.analyse` pins its return to `IAdtError`, so a strategy
 * answering something richer got it back narrowed, and the one thing a
 * parameterised failure exists to prevent is exactly the cast that then
 * followed.
 *
 * These are type assertions first and runtime assertions second. If `E` stops
 * flowing, `npm run test:check` fails on this file before any of it runs — which
 * is the point, since nothing at runtime can tell a narrowed type from a wide
 * one.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtError, IAnalyse } from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../clients/AdtClient';
import { headersOf } from '../../helpers/adtHeaders';
import { assertEqual, assertMatch } from '../../helpers/assertions';

/**
 * What a consumer who reads T100 keys would declare. The library ships no field
 * for this on purpose: a message id is one caller's special case, and a
 * contract that grows a field per special case is the thing being avoided.
 */
interface IT100Failure extends IAdtError {
  readonly t100: { readonly msgid: string; readonly msgno: string };
}

/** The refusal ADT answers for a class that is not there. Measured on an ABAP Cloud system. */
const REFUSED = `<?xml version="1.0" encoding="UTF-8"?>
<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">
  <chkl:properties checkExecuted="false" activationExecuted="false" generationExecuted="true"/>
  <msg objDescr="CLAS ZZ_NO_SUCH_OBJECT_ZZ" type="E" line="1" code="OO(045)">
    <shortText><txt>Class ZZ_NO_SUCH_OBJECT_ZZ does not have a TMDIR entry</txt></shortText>
    <t100Key msgid="OO" msgno="045"/>
  </msg>
</chkl:messages>`;

/** The consumer's strategy: the whole document is theirs to read. */
const t100: IAnalyse<IT100Failure> = (_verdict, answer) => {
  const document = String(answer?.data ?? '');
  const key = /<t100Key msgid="([^"]*)" msgno="([^"]*)"/.exec(document);
  if (!key) return ADT_NO_FAILURE;
  return {
    origin: 'refusal',
    message:
      /<txt>([^<]*)<\/txt>/.exec(document)?.[1] ?? 'refused without a text',
    t100: { msgid: key[1], msgno: key[2] },
  };
};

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

describe('the failure type a caller injected', () => {
  it('comes back as itself, with no cast at the call site', async () => {
    const client = new AdtClient(answering(REFUSED));

    const answer = await client
      .getClass()
      .activate(
        { className: 'ZZ_NO_SUCH_OBJECT_ZZ' },
        { headers: headersOf(client.getClass(), 'activate'), analyse: t100 },
      );

    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a refusal');

    // No cast, no `as`: `getError()` is typed `IT100Failure | IAdtError`
    // because `analyse` said so, beside the library's own verdict that stands
    // when no answer came (C3 of #304). The `t100` field narrows it; the
    // injected type not reaching here is the regression this file exists to
    // catch.
    const failure = answer.getError();
    if (!('t100' in failure)) throw new Error('expected the injected failure');
    assertEqual(failure.t100, { msgid: 'OO', msgno: '045' });
    assert.equal(failure.origin, 'refusal');
    assertMatch(failure.message, /TMDIR/);
  });

  it('answers a refusal document as a result when nobody injects a strategy', async () => {
    const client = new AdtClient(answering(REFUSED));

    const answer = await client
      .getClass()
      .activate(
        { className: 'ZZ_NO_SUCH_OBJECT_ZZ' },
        { headers: headersOf(client.getClass(), 'activate') },
      );

    // Nothing here reads an activation checklist. ADT answered 200, so the
    // exchange succeeded and the document is the result; whether it says the
    // activation happened is the caller's reading.
    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected the document');
    assertMatch(
      String(answer.getResult().value),
      /does not have a TMDIR entry/,
    );
  });

  it('can still clear a verdict a strategy of its own raised', async () => {
    const client = new AdtClient(answering(REFUSED));

    const answer = await client.getClass().activate(
      { className: 'ZZ_NO_SUCH_OBJECT_ZZ' },
      {
        headers: headersOf(client.getClass(), 'activate'),
        analyse: () => ADT_NO_FAILURE,
      },
    );

    // Overruling in the other direction still works: a caller who considers
    // this answer fine gets the result half.
    assert.equal(answer.ok, true);
  });
});
