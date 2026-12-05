import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  AmdpDebugger,
  amdpDebuggerDocuments,
} from '../../../runtime/debugger/AmdpDebugger';
import { headersOf } from '../../helpers/adtHeaders';
import { assertContains, assertMatchObject } from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

/**
 * Each member sends the request Eclipse ADT sends — read from its
 * Communication Log and repeated by scripts/probe-amdp-debugger.ts on premise
 * (S/4HANA, 2026-10-09).
 */
describe('AmdpDebugger', () => {
  const MAIN_ID = '0CC47A1E68C11FE1B0FDAAEFB73355CB';
  const DEBUGGEE = 'dbhost:30103:263414:259135:1';

  function setup(
    answer: unknown = {
      status: 200,
      data: '',
      headers: { location: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}` },
    },
  ) {
    // Held apart from the connection: the debugger traces the connection it
    // is given, which replaces `makeAdtRequest` on it with the trace.
    const send = resolves(mockFn(), answer);
    const connection = {
      makeAdtRequest: send,
    } as unknown as IAbapConnection;
    const debugger_ = new AmdpDebugger(connection, {
      results: amdpDebuggerDocuments,
    });
    const sent = () =>
      callsOf(send as Mock<(...args: any[]) => any>)[0][0] as {
        url: string;
        method: string;
        data?: string;
        headers?: Record<string, string>;
        timeout: number;
      };
    return { debugger_, sent };
  }

  it('start posts for the user, as Eclipse does, and answers the session whole', async () => {
    const { debugger_, sent } = setup();
    const answer = await debugger_.start('SAPUSER01');
    assertMatchObject(sent(), {
      method: 'POST',
      url: '/sap/bc/adt/amdp/debugger/main?stopExisting=false&requestUser=SAPUSER01&cascadeMode=NONE',
    });
    assert.equal(
      sent().headers?.Accept,
      'application/vnd.sap.adt.amdp.dbg.startmain.v1+xml',
    );
    // The session id is in Location, so the default reading keeps the headers.
    assertContains(
      answer.ok && String(answer.getResult().value.headers.location),
      MAIN_ID,
    );
  });

  it('syncBreakpoints posts a FULL sync with each breakpoint by URI and client id', async () => {
    const { debugger_, sent } = setup();
    await debugger_.syncBreakpoints(MAIN_ID, [
      {
        clientId: '87f9506f-90a0-43e6-9cc9-d69f6a89e59a',
        uri: '/sap/bc/adt/oo/classes/zcl_probe/source/main#start=24',
      },
    ]);
    const request = sent();
    assertMatchObject(request, {
      method: 'POST',
      url: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}/breakpoints`,
    });
    assert.equal(
      request.headers?.['Content-Type'],
      'application/vnd.sap.adt.amdp.dbg.bpsync.v1+xml',
    );
    assertContains(request.data, 'amdpdbg:syncMode="FULL"');
    assertContains(
      request.data,
      'amdpdbg:clientId="87f9506f-90a0-43e6-9cc9-d69f6a89e59a" adtcore:uri="/sap/bc/adt/oo/classes/zcl_probe/source/main#start=24"',
    );
  });

  it('a sync with no breakpoints clears them', async () => {
    const { debugger_, sent } = setup();
    await debugger_.syncBreakpoints(MAIN_ID, []);
    assertContains(sent().data, '<amdpdbg:breakpoints/>');
  });

  it('getEvents reads the session, accepting every version, and outwaits the server hold', async () => {
    const { debugger_, sent } = setup({ status: 200, data: '', headers: {} });
    await debugger_.getEvents(MAIN_ID);
    assertMatchObject(sent(), {
      method: 'GET',
      url: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}`,
      timeout: 260_000,
    });
    assert.equal(
      sent().headers?.Accept,
      'application/vnd.sap.adt.amdp.dbg.main.v4+xml, application/vnd.sap.adt.amdp.dbg.main.v3+xml, application/vnd.sap.adt.amdp.dbg.main.v2+xml, application/vnd.sap.adt.amdp.dbg.main.v1+xml',
    );
  });

  it('step posts over or continue to the encoded debuggee', async () => {
    const { debugger_, sent } = setup();
    await debugger_.step(MAIN_ID, DEBUGGEE, 'over');
    assertMatchObject(sent(), {
      method: 'POST',
      url: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}/debuggees/dbhost%3A30103%3A263414%3A259135%3A1?step=over`,
    });
  });

  it('getDataPreview posts text/plain — empty without a SELECT, the SELECT otherwise', async () => {
    const whole = setup({ status: 200, data: '', headers: {} });
    await whole.debugger_.getDataPreview({
      headers: headersOf(whole.debugger_, 'getDataPreview'),
      rowNumber: 100,
      sessionId: 'dbhost:30103:263414',
      debuggerId: MAIN_ID,
      debuggeeId: DEBUGGEE,
      variableName: 'LT_ROWS',
      provideRowId: true,
    });
    assertMatchObject(whole.sent(), {
      method: 'POST',
      url: `/sap/bc/adt/datapreview/amdpdebugger?rowNumber=100&sessionId=dbhost%3A30103%3A263414&debuggerId=${MAIN_ID}&debuggeeId=dbhost%3A30103%3A263414%3A259135%3A1&variableName=LT_ROWS&provideRowId=true`,
      data: '',
    });
    assert.equal(whole.sent().headers?.['Content-Type'], 'text/plain');

    const select = setup({ status: 200, data: '', headers: {} });
    await select.debugger_.getDataPreview({
      headers: headersOf(select.debugger_, 'getDataPreview'),
      sessionId: 'dbhost:30103:263414',
      debuggerId: MAIN_ID,
      debuggeeId: DEBUGGEE,
      variableName: 'LT_ROWS',
      query: 'SELECT ":LT_ROWS"."N" AS "N" FROM ":LT_ROWS"',
    });
    assert.equal(
      select.sent().data,
      'SELECT ":LT_ROWS"."N" AS "N" FROM ":LT_ROWS"',
    );
  });

  it('deleteDebuggee deletes the debuggee; stop deletes the session, hardStop false by default', async () => {
    const remove = setup();
    await remove.debugger_.deleteDebuggee(MAIN_ID, DEBUGGEE);
    assertMatchObject(remove.sent(), {
      method: 'DELETE',
      url: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}/debuggees/dbhost%3A30103%3A263414%3A259135%3A1`,
    });

    const stop = setup();
    await stop.debugger_.stop(MAIN_ID);
    assertMatchObject(stop.sent(), {
      method: 'DELETE',
      url: `/sap/bc/adt/amdp/debugger/main/${MAIN_ID}?hardStop=false`,
    });

    const hard = setup();
    await hard.debugger_.stop(MAIN_ID, { hardStop: true });
    assertContains(hard.sent().url, '?hardStop=true');
  });
});
