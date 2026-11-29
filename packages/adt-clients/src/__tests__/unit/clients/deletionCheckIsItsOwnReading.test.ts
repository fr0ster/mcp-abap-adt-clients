/**
 * A deletion check is not a check run, and the two must not share a strategy.
 *
 * They read different documents from different endpoints: `check()` runs
 * `POST /checkruns` and gets `chkl:messages`; `checkDeletion()` runs
 * `POST /deletion/check` and gets `del:checkResponse`, carrying
 * `del:isDeletable`, the reference counts and the transport holding the object.
 *
 * For one commit they shared the `check` slot, and this file is the assertion
 * that would have caught it: a consumer who injects a parser for their check
 * runs would have had it handed the deletion document — a wrong answer where
 * the parser is tolerant, a throw where it is not, and in both cases a verdict
 * about deletability produced by something that has never seen one.
 *
 * Caught in review, 2026-09-06.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtClient } from '../../../clients/AdtClient';
import { classDocuments } from '../../../core/class/types';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const CHECK_RUN = '<chkl:messages/>';
const DELETION_CHECK =
  '<del:checkResponse><del:object del:isDeletable="true"/></del:checkResponse>';

function recording() {
  const calls: string[] = [];
  const connection = {
    setSessionType: mockFn(),
    isConnected: () => true,
    makeAdtRequest: mockFn(async (req: { url: string }) => {
      calls.push(req.url);
      return {
        data: req.url.includes('/deletion/check') ? DELETION_CHECK : CHECK_RUN,
        status: 200,
        statusText: 'OK',
        headers: {},
      } as IAdtWireResponse;
    }),
  } as unknown as IAbapConnection;
  return { calls, connection };
}

describe('the deletion check reads its own document', () => {
  it('the two members go to different endpoints', async () => {
    const { calls, connection } = recording();
    const cls = new AdtClient(connection, logger).getClass();

    await cls.check({ className: 'ZCL_X' }, undefined, {
      headers: headersOf(cls, 'check'),
    });
    await cls.checkDeletion(
      { className: 'ZCL_X' },
      { headers: headersOf(cls, 'checkDeletion') },
    );

    assertLength(calls, 2);
    assertContains(calls[0], '/sap/bc/adt/checkruns');
    assert.equal(calls[1], '/sap/bc/adt/deletion/check');
  });

  it('a reading injected for the deletion check reaches the caller, as its own type', async () => {
    const { connection } = recording();
    // **Structurally different types on purpose.** Two string markers would
    // pass whichever slot the member read, and would compile whether or not
    // the ninth type parameter reaches the caller — both were true of the first
    // version of this test, and neither is an assertion. A check run answering
    // a string and a deletion check answering an object cannot be confused by
    // either the runtime or the compiler.
    const cls = new AdtClient(connection, logger).getClass({
      ...classDocuments,
      check: () => 'read by the check-run strategy',
      deletionCheck: (answer) => ({
        deletable: String(answer.data).includes('isDeletable="true"'),
      }),
    });

    const checked = await cls.check({ className: 'ZCL_X' }, undefined, {
      headers: headersOf(cls, 'check'),
    });
    const deletable = await cls.checkDeletion(
      { className: 'ZCL_X' },
      { headers: headersOf(cls, 'checkDeletion') },
    );

    assert.equal(
      checked.ok && checked.getResult().value,
      'read by the check-run strategy',
    );
    if (!deletable.ok) throw new Error('expected a result');

    // The compiler has to know this is the injected shape, not `string` and not
    // `unknown`. Written as a typed binding rather than an `expect`, because an
    // assertion on the value would pass even if the parameter never flowed.
    const verdict: { deletable: boolean } = deletable.getResult().value;
    assertEqual(verdict, { deletable: true });
  });

  it('the default reads the deletion document as it arrived', async () => {
    const { connection } = recording();
    const answer = await new AdtClient(connection, logger)
      .getClass()
      .checkDeletion(
        { className: 'ZCL_X' },
        {
          headers: headersOf(
            new AdtClient(connection, logger).getClass(),
            'checkDeletion',
          ),
        },
      );

    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected a result');
    assertContains(String(answer.getResult().value), 'del:isDeletable');
  });
});
