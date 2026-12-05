import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import { analyseDebuggeeEnd } from '@mcp-abap-adt/adt-strategies';
import type {
  IAdtError,
  IDebuggerBreakpoint,
  IDebuggerIdentity,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  AbapDebugger,
  abapDebuggerDocuments,
  type IAbapDebuggerOptions,
} from '../../../runtime/debugger/AbapDebugger';
import {
  buildDebuggerBatchPayload,
  executeBatchRequest,
  readListenerConflict,
} from '../../../runtime/debugger/abap';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertMatch,
  assertMatchObject,
  assertNotCalled,
  assertNotContains,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { callsOf, mockFn, rejects, resolves } from '../../helpers/mockFn';
import { sourceDirOf } from '../../helpers/packagePaths';

/**
 * Each member sends the request the measured sequence sends
 * (scripts/probe-debugger-cycle.ts, on premise 2026-10-09, HTTP and RFC).
 */
describe('AbapDebugger', () => {
  const identity: IDebuggerIdentity = {
    debuggingMode: 'user',
    requestUser: 'SAPUSER01',
    terminalId: 'EC80D3662BADB8CD21C70406E0E96D4C',
    ideId: '7194D729E68FDAF6E185C7E5124CC900',
  };
  const identityQuery =
    'debuggingMode=user&requestUser=SAPUSER01&terminalId=EC80D3662BADB8CD21C70406E0E96D4C&ideId=7194D729E68FDAF6E185C7E5124CC900';

  function setup(
    answer: unknown = { status: 200, data: '', headers: {} },
    options: IAbapDebuggerOptions = {},
  ) {
    // Held apart from the connection: the debugger traces the connection it
    // is given, which replaces `makeAdtRequest` on it with the trace.
    const send = resolves(mockFn(), answer);
    const connection = {
      makeAdtRequest: send,
    } as unknown as IAbapConnection;
    const debugger_ = new AbapDebugger(connection, {
      logger: {
        info: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as never,
      results: abapDebuggerDocuments,
      ...options,
    });
    const sent = () =>
      callsOf(send as Mock<(...args: any[]) => any>)[0][0] as {
        url: string;
        method: string;
        data?: string;
        headers?: Record<string, string>;
        timeout: number;
      };
    return { debugger_, sent, send };
  }

  it('a line breakpoint carries its condition', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      identity,
      [
        { kind: 'line', uri: '/x/source/main#start=3', condition: 'lv_i > 2' },
        { kind: 'exception', exceptionClass: 'CX_X' },
      ],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    assertContains(
      sent().data,
      '<breakpoint kind="line" adtcore:uri="/x/source/main#start=3" condition="lv_i &gt; 2"/>',
    );
    assertContains(
      sent().data,
      '<breakpoint kind="exception" exceptionClass="CX_X"/>',
    );
  });

  it('clientId is sent on every kind and escaped', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      identity,
      [
        { kind: 'line', uri: '/x/source/main#start=3', clientId: 'a<1>' },
        { kind: 'exception', exceptionClass: 'CX_X', clientId: 'b"2' },
        { kind: 'statement', statement: 'COMMIT WORK', clientId: 'c&3' },
        {
          kind: 'message',
          msgId: 'XX',
          msgNo: '001',
          msgTy: 'E',
          clientId: 'd4',
        },
      ],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    const body = sent().data as string;
    assertContains(body, 'clientId="a&lt;1&gt;"');
    assertContains(body, 'clientId="b&quot;2"');
    assertContains(body, 'clientId="c&amp;3"');
    assertContains(body, 'clientId="d4"');
  });

  it('clientId is sent through syncBreakpoints as well', async () => {
    const { debugger_, sent } = setup();
    await debugger_.syncBreakpoints(
      identity,
      {
        scope: 'full',
        breakpoints: [
          { kind: 'exception', exceptionClass: 'CX_X', clientId: 'k1' },
        ],
      },
      { headers: headersOf(debugger_, 'syncBreakpoints') },
    );
    assertContains(
      sent().data,
      '<breakpoint kind="exception" exceptionClass="CX_X" clientId="k1"/>',
    );
  });

  it('the answer keeps clientId on every row, refused first, in the server order', async () => {
    // Sanitised recording (on premise, 2026-10-11, BASIS 816): the server echoes
    // clientId on placed and refused rows alike and answers the refused first.
    const recorded = fs.readFileSync(
      path.join(
        sourceDirOf(__dirname),
        '../../fixtures/debugger/breakpoints-answer-client-id.xml',
      ),
      'utf8',
    );
    const { debugger_ } = setup({ status: 200, data: recorded, headers: {} });
    const answer = await debugger_.setBreakpoints(
      identity,
      [{ kind: 'line', uri: '/x/source/main#start=5', clientId: 'client-1' }],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    const rows = [
      ...String(answer.getResult().value).matchAll(/<breakpoint\b[^>]*>/g),
    ].map((m) => m[0]);
    assertLength(rows, 5);
    assertEqual(
      rows.map((r) => /clientId="([^"]*)"/.exec(r)?.[1]),
      ['client-3', 'client-4', 'client-1', 'client-2', 'client-5'],
    );
    assertLength(
      rows.filter((r) => r.includes('errorMessage')),
      2,
    );
  });

  it('no clientId attribute when none is set', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      identity,
      [{ kind: 'line', uri: '/x/source/main#start=3' }],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    assertNotContains(sent().data, 'clientId');
  });

  it('a condition smuggled onto another kind by a cast is refused before the wire', async () => {
    const { debugger_, send } = setup();
    const smuggled = {
      kind: 'exception',
      exceptionClass: 'CX_X',
      condition: 'a = 1',
    } as unknown as IDebuggerBreakpoint;
    const answer = await debugger_.setBreakpoints(identity, [smuggled], {
      headers: headersOf(debugger_, 'setBreakpoints'),
    });
    assert.equal(answer.ok, false);
    if (!answer.ok) {
      assertMatch(answer.getError().message, /condition/);
    }
    assertNotCalled(send);
  });

  it('a condition smuggled through syncBreakpoints is refused before the wire', async () => {
    const { debugger_, send } = setup();
    const smuggled = {
      kind: 'exception',
      exceptionClass: 'CX_X',
      condition: 'a = 1',
    } as unknown as IDebuggerBreakpoint;
    const answer = await debugger_.syncBreakpoints(
      identity,
      {
        scope: 'full',
        breakpoints: [smuggled],
      },
      { headers: headersOf(debugger_, 'syncBreakpoints') },
    );
    assert.equal(answer.ok, false);
    if (!answer.ok) {
      assertMatch(answer.getError().message, /condition/);
    }
    assertNotCalled(send);
  });

  it('syncBreakpoints full replaces the set; an empty set clears it', async () => {
    const { debugger_, sent } = setup();
    await debugger_.syncBreakpoints(
      identity,
      {
        scope: 'full',
        breakpoints: [],
      },
      { headers: headersOf(debugger_, 'syncBreakpoints') },
    );
    assert.equal(sent().url, '/sap/bc/adt/debugger/breakpoints');
    assert.equal(sent().method, 'POST');
    assertContains(sent().data, '<syncScope mode="full"/>');
    assertNotContains(sent().data, '<breakpoint ');
  });

  it('syncBreakpoints partial names each object', async () => {
    const { debugger_, sent } = setup();
    await debugger_.syncBreakpoints(
      identity,
      {
        scope: 'partial',
        objects: [
          '/sap/bc/adt/oo/classes/zcl_a',
          '/sap/bc/adt/oo/classes/zcl_b',
        ],
        breakpoints: [
          {
            kind: 'line',
            uri: '/sap/bc/adt/oo/classes/zcl_a/source/main#start=3',
          },
        ],
      },
      { headers: headersOf(debugger_, 'syncBreakpoints') },
    );
    assertContains(
      sent().data,
      '<syncScope mode="partial"><adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_a"/><adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_b"/></syncScope>',
    );
  });

  it('setBreakpoints escapes the ids it writes into attributes', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      { ...identity, terminalId: 'T"&1', ideId: 'I<"2' },
      [{ kind: 'statement', statement: 'RAISE' }],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    assertContains(sent().data, 'terminalId="T&quot;&amp;1"');
    assertContains(sent().data, 'ideId="I&lt;&quot;2"');
  });

  it('setBreakpoints posts the user-mode set without a syncScope', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      identity,
      [
        {
          kind: 'line',
          uri: '/sap/bc/adt/oo/classes/zcl_probe/source/main#start=16',
        },
        { kind: 'exception', exceptionClass: 'CX_SY_ZERODIVIDE' },
        { kind: 'statement', statement: 'RAISE' },
        { kind: 'message', msgId: '00', msgNo: '001', msgTy: 'E' },
      ],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );

    const request = sent();
    assert.equal(request.url, '/sap/bc/adt/debugger/breakpoints');
    assert.equal(request.method, 'POST');
    assertContains(
      request.data,
      'debuggingMode="user" scope="external" requestUser="SAPUSER01" terminalId="EC80D3662BADB8CD21C70406E0E96D4C" ideId="7194D729E68FDAF6E185C7E5124CC900"',
    );
    assertContains(
      request.data,
      '<breakpoint kind="line" adtcore:uri="/sap/bc/adt/oo/classes/zcl_probe/source/main#start=16"/>',
    );
    assertContains(
      request.data,
      '<breakpoint kind="exception" exceptionClass="CX_SY_ZERODIVIDE"/>',
    );
    assertContains(
      request.data,
      '<breakpoint kind="statement" statement="RAISE"/>',
    );
    assertContains(
      request.data,
      '<breakpoint kind="message" msgId="00" msgNo="001" msgTy="E"/>',
    );
    assertNotContains(request.data, 'syncScope');
    assertNotContains(request.data, 'validationOnly');
  });

  it('setBreakpoints with validationOnly marks every breakpoint', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      identity,
      [{ kind: 'exception', exceptionClass: 'CX_SY_ZERODIVIDE' }],
      { headers: headersOf(debugger_, 'setBreakpoints'), validationOnly: true },
    );
    assertContains(
      sent().data,
      'exceptionClass="CX_SY_ZERODIVIDE" validationOnly="true"/>',
    );
  });

  it('deleteBreakpoint encodes the id and carries the external scope', async () => {
    const { debugger_, sent } = setup();
    await debugger_.deleteBreakpoint(identity, 'KIND=5.EXCEPTION_CLASS=CX_X');
    assertMatchObject(sent(), {
      method: 'DELETE',
      url: `/sap/bc/adt/debugger/breakpoints/KIND%3D5.EXCEPTION_CLASS%3DCX_X?scope=external&${identityQuery}`,
    });
  });

  it('listen posts the long poll and waits a minute longer than the server holds', async () => {
    const { debugger_, sent } = setup(undefined, { onConflict: 'takeOver' });
    await debugger_.listen(identity, { holdSeconds: 30 });
    assertMatchObject(sent(), {
      method: 'POST',
      url: `/sap/bc/adt/debugger/listeners?${identityQuery}&timeout=30`,
      timeout: 90_000,
    });
  });

  it('by default listen refuses to displace another listener, as Eclipse does', async () => {
    const { debugger_, sent } = setup();
    await debugger_.listen(identity, { holdSeconds: 30 });
    assert.equal(
      sent().url,
      `/sap/bc/adt/debugger/listeners?${identityQuery}&timeout=30&checkConflict=true&isNotifiedOnConflict=true`,
    );
  });

  it('constructed with takeOver, listen sends no conflict parameters', async () => {
    const { debugger_, sent } = setup(undefined, { onConflict: 'takeOver' });
    await debugger_.listen(identity);
    assertNotContains(sent().url, 'checkConflict');
    assertNotContains(sent().url, 'isNotifiedOnConflict');
  });

  it('stopListener deletes the listener', async () => {
    const { debugger_, sent } = setup();
    await debugger_.stopListener(identity);
    assertMatchObject(sent(), {
      method: 'DELETE',
      url: `/sap/bc/adt/debugger/listeners?${identityQuery}`,
    });
  });

  it('attach goes through the dispatcher with the debuggee id', async () => {
    const { debugger_, sent } = setup();
    await debugger_.attach(identity, '0CC47A1E68C11FE1B0F9C08CD46015CB');
    assertMatchObject(sent(), {
      method: 'POST',
      url: '/sap/bc/adt/debugger?method=attach&debuggeeId=0CC47A1E68C11FE1B0F9C08CD46015CB&debuggingMode=user&requestUser=SAPUSER01&dynproDebugging=true',
    });
  });

  const terminal: IDebuggerIdentity = {
    debuggingMode: 'terminal',
    terminalId: 'EC80D3662BADB8CD21C70406E0E96D4C',
    ideId: '7194D729E68FDAF6E185C7E5124CC900',
  };

  it('a terminal identity keys the listener on its ids and sends no requestUser', async () => {
    const { debugger_, sent } = setup();
    await debugger_.listen(terminal);
    assertContains(
      sent().url,
      'debuggingMode=terminal&terminalId=EC80D3662BADB8CD21C70406E0E96D4C&ideId=7194D729E68FDAF6E185C7E5124CC900',
    );
    assertNotContains(sent().url, 'requestUser');
  });

  it('a terminal identity arms breakpoints without requestUser', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setBreakpoints(
      terminal,
      [
        {
          kind: 'line',
          uri: '/sap/bc/adt/oo/classes/zcl_probe/source/main#start=16',
        },
      ],
      { headers: headersOf(debugger_, 'setBreakpoints') },
    );
    assertContains(
      sent().data,
      'debuggingMode="terminal" scope="external" terminalId="EC80D3662BADB8CD21C70406E0E96D4C" ideId="7194D729E68FDAF6E185C7E5124CC900"',
    );
    assertNotContains(sent().data, 'requestUser');
  });

  it('deleting a terminal-mode breakpoint sends requestUser empty, as the server requires it', async () => {
    const { debugger_, sent } = setup();
    await debugger_.deleteBreakpoint(terminal, 'KIND=0.SOURCETYPE=ABAP');
    assert.equal(
      sent().url,
      '/sap/bc/adt/debugger/breakpoints/KIND%3D0.SOURCETYPE%3DABAP?scope=external&debuggingMode=terminal&requestUser=&terminalId=EC80D3662BADB8CD21C70406E0E96D4C&ideId=7194D729E68FDAF6E185C7E5124CC900',
    );
  });

  it('attach sends the mode, and requestUser only in user mode', async () => {
    const user = setup();
    await user.debugger_.attach(identity, 'DBG1');
    assert.equal(
      user.sent().url,
      '/sap/bc/adt/debugger?method=attach&debuggeeId=DBG1&debuggingMode=user&requestUser=SAPUSER01&dynproDebugging=true',
    );
    const term = setup();
    await term.debugger_.attach(terminal, 'DBG1');
    assert.equal(
      term.sent().url,
      '/sap/bc/adt/debugger?method=attach&debuggeeId=DBG1&debuggingMode=terminal&dynproDebugging=true',
    );
  });

  it('attach routed to a server sends the saplb header, and none otherwise', async () => {
    const routed = setup();
    await routed.debugger_.attach(
      identity,
      '0CC47A1E68C11FE1B0F9C08CD46015CB',
      {
        server: 'appserver-a1b2c',
      },
    );
    assert.equal(routed.sent().headers?.saplb, 'appserver-a1b2c');

    const plain = setup();
    await plain.debugger_.attach(identity, '0CC47A1E68C11FE1B0F9C08CD46015CB');
    assert.equal(plain.sent().headers?.saplb, undefined);
  });

  it('getStack reads the stack with semantic URIs', async () => {
    const { debugger_, sent } = setup();
    await debugger_.getStack();
    assertMatchObject(sent(), {
      method: 'GET',
      url: '/sap/bc/adt/debugger/stack?emode=_&semanticURIs=true',
    });
  });

  it('getChildVariables sends the hierarchy rows in the ChildVariables type', async () => {
    const { debugger_, sent } = setup();
    await debugger_.getChildVariables(['@ROOT'], {
      headers: headersOf(debugger_, 'getChildVariables'),
    });
    const request = sent();
    assert.equal(request.url, '/sap/bc/adt/debugger?method=getChildVariables');
    assertContains(
      request.headers?.['Content-Type'],
      'dataname=com.sap.adt.debugger.ChildVariables',
    );
    assertContains(
      request.data,
      '<STPDA_ADT_VARIABLE_HIERARCHY><PARENT_ID>@ROOT</PARENT_ID></STPDA_ADT_VARIABLE_HIERARCHY>',
    );
  });

  it('getVariables sends one row per id in the Variables type', async () => {
    const { debugger_, sent } = setup();
    await debugger_.getVariables(['LT_ITEMS[3]-MATNR'], {
      headers: headersOf(debugger_, 'getVariables'),
    });
    const request = sent();
    assert.equal(request.url, '/sap/bc/adt/debugger?method=getVariables');
    assertContains(
      request.headers?.['Content-Type'],
      'dataname=com.sap.adt.debugger.Variables',
    );
    assertContains(
      request.data,
      '<STPDA_ADT_VARIABLE><ID>LT_ITEMS[3]-MATNR</ID></STPDA_ADT_VARIABLE>',
    );
  });

  it('step posts the step method alone', async () => {
    const { debugger_, sent } = setup();
    await debugger_.step('stepOver');
    assertMatchObject(sent(), {
      method: 'POST',
      url: '/sap/bc/adt/debugger?method=stepOver',
    });
  });

  it('stepToLine posts the method with the line it names', async () => {
    for (const method of ['stepRunToLine', 'stepJumpToLine'] as const) {
      const { debugger_, sent } = setup();
      await debugger_.stepToLine(
        method,
        '/sap/bc/adt/oo/classes/zcl_probe/source/main#start=18',
      );
      assertMatchObject(sent(), {
        method: 'POST',
        url: `/sap/bc/adt/debugger?method=${method}&uri=%2Fsap%2Fbc%2Fadt%2Foo%2Fclasses%2Fzcl_probe%2Fsource%2Fmain%23start%3D18`,
      });
    }
  });

  it('setStackPosition, setVariableValue and terminateDebuggee use the dispatcher', async () => {
    const position = setup();
    await position.debugger_.setStackPosition(2);
    assert.equal(
      position.sent().url,
      '/sap/bc/adt/debugger?method=setStackPosition&position=2',
    );

    const value = setup();
    await value.debugger_.setVariableValue('LV_TOTAL', '7');
    assertMatchObject(value.sent(), {
      url: '/sap/bc/adt/debugger?method=setVariableValue&variableName=LV_TOTAL',
      data: '7',
    });

    const terminate = setup();
    await terminate.debugger_.terminateDebuggee();
    assert.equal(
      terminate.sent().url,
      '/sap/bc/adt/debugger?method=terminateDebuggee',
    );
  });

  it('detachDebugger posts the method, with the debuggee id only when given, encoded once', async () => {
    const bare = setup();
    await bare.debugger_.detachDebugger();
    assert.equal(bare.sent().url, '/sap/bc/adt/debugger?method=detachDebugger');
    const byId = setup();
    await byId.debugger_.detachDebugger({ debuggeeId: 'A&B=C/D' });
    assert.equal(
      byId.sent().url,
      '/sap/bc/adt/debugger?method=detachDebugger&debuggeeId=A%26B%3DC%2FD',
    );
  });

  it('terminateDebugger posts the method alone', async () => {
    const { debugger_, sent } = setup();
    await debugger_.terminateDebugger();
    assertMatchObject(sent(), {
      url: '/sap/bc/adt/debugger?method=terminateDebugger',
      method: 'POST',
    });
  });

  it('watchpoints: create, list and delete', async () => {
    const create = setup();
    await create.debugger_.createWatchpoint('LV_TOTAL', {
      condition: 'LV_TOTAL > 3',
    });
    assertMatchObject(create.sent(), {
      method: 'POST',
      url: '/sap/bc/adt/debugger/watchpoints?variableName=LV_TOTAL&condition=LV_TOTAL+%3E+3',
    });

    const list = setup();
    await list.debugger_.listWatchpoints();
    assertMatchObject(list.sent(), {
      method: 'GET',
      url: '/sap/bc/adt/debugger/watchpoints',
    });

    const remove = setup();
    await remove.debugger_.deleteWatchpoint('3');
    assertMatchObject(remove.sent(), {
      method: 'DELETE',
      url: '/sap/bc/adt/debugger/watchpoints/3',
    });
  });

  it('getMemorySizes asks for the memory sizes in their own type', async () => {
    const { debugger_, sent } = setup();
    await debugger_.getMemorySizes();
    assertMatchObject(sent(), {
      url: '/sap/bc/adt/debugger/memorysizes?includeAbap=true',
      method: 'GET',
      headers: {
        Accept: 'application/vnd.sap.adt.debugger.memory.sizes.v1+xml',
      },
    });
  });

  it('createMemorySnapshot posts the memorySnapshot action', async () => {
    const { debugger_, sent } = setup({
      status: 200,
      headers: {},
      data: '<snapshot/>',
    });
    const answer = await debugger_.createMemorySnapshot();
    assertMatchObject(sent(), {
      url: '/sap/bc/adt/debugger/actions?action=memorySnapshot',
      method: 'POST',
    });
    assert.equal(answer.ok && answer.getResult().value, '<snapshot/>');
  });

  it('settings left out are sent empty, so the server keeps them; the conditional ones are left out', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setDebuggerSettings(
      {},
      { headers: headersOf(debugger_, 'setDebuggerSettings') },
    );
    assert.equal(sent().url, '/sap/bc/adt/debugger?method=setDebuggerSettings');
    assertMatchObject(sent().headers, {
      'Content-Type': 'application/xml',
      Accept: 'application/xml',
    });
    assertContains(
      sent().data,
      '<dbg:settings xmlns:dbg="http://www.sap.com/adt/debugger" systemDebugging="" createExceptionObject="" backgroundRFC="" sharedObjectDebugging=""/>',
    );
  });

  it('true and false are sent as given, the conditional ones only when set', async () => {
    const { debugger_, sent } = setup();
    await debugger_.setDebuggerSettings(
      {
        systemDebugging: true,
        createExceptionObject: false,
        updateDebugging: true,
        showDataAging: false,
      },
      { headers: headersOf(debugger_, 'setDebuggerSettings') },
    );
    assertContains(
      sent().data,
      'systemDebugging="true" createExceptionObject="false" backgroundRFC="" sharedObjectDebugging="" updateDebugging="true" showDataAging="false"',
    );
  });

  it('the settings answer goes through its own strategy', async () => {
    const { debugger_ } = setup({
      status: 200,
      data: '<dbg:settings systemDebugging="true"/>',
      headers: {},
    });
    const answer = await debugger_.setDebuggerSettings(
      {
        systemDebugging: true,
      },
      { headers: headersOf(debugger_, 'setDebuggerSettings') },
    );
    assert.equal(
      answer.ok && answer.getResult().value,
      '<dbg:settings systemDebugging="true"/>',
    );
  });

  it('answers the document by default and nothing for a delete', async () => {
    const stack = setup({ status: 200, data: '<dbg:stack/>', headers: {} });
    const answer = await stack.debugger_.getStack();
    assert.equal(answer.ok && answer.getResult().value, '<dbg:stack/>');

    const deleted = setup();
    const done = await deleted.debugger_.stopListener(identity);
    assert.equal(done.ok, true);
  });

  it('a debuggee that ended comes back as a failure carrying the answer', async () => {
    const ended = {
      status: 500,
      headers: {},
      data: '<exc:exception><type id="AdiFailed"/><properties><entry key="com.sap.adt.communicationFramework.subType">debuggeeEnded</entry></properties></exc:exception>',
    };
    const connection = {
      makeAdtRequest: rejects(
        mockFn(),
        Object.assign(new Error('Request failed with status code 500'), {
          response: ended,
        }),
      ),
    } as unknown as IAbapConnection;
    const debugger_ = new AbapDebugger(connection, {
      logger: {} as never,
      results: abapDebuggerDocuments,
    });

    const answer = await debugger_.step('stepContinue');
    assert.equal(answer.ok, false);
    if (!answer.ok) {
      assertContains(String(answer.getError().response?.data), 'debuggeeEnded');
    }
  });

  it('the same end, read by analyseDebuggeeEnd, is the step having worked', async () => {
    const connection = {
      makeAdtRequest: rejects(
        mockFn(),
        Object.assign(new Error('Request failed with status code 500'), {
          response: {
            status: 500,
            headers: {},
            data: '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="AdiFailed"/><properties><entry key="com.sap.adt.communicationFramework.subType">debuggeeEnded</entry></properties></exc:exception>',
          },
        }),
      ),
    } as unknown as IAbapConnection;
    const debugger_ = new AbapDebugger(connection, {
      logger: {} as never,
      results: abapDebuggerDocuments,
    });

    const answer = await debugger_.step('stepContinue', {
      analyse: analyseDebuggeeEnd,
    });
    assert.equal(answer.ok, true);
    if (answer.ok) {
      assertContains(String(answer.getResult().value), 'debuggeeEnded');
    }
  });

  it('a batch is multipart: the parts kept as given, the boundary in the content type', async () => {
    const payload = buildDebuggerBatchPayload(
      [
        'GET /sap/bc/adt/discovery HTTP/1.1\r\nAccept:application/atomsvc+xml\r\n\r\n',
        '',
      ],
      'b1',
    );
    assert.equal(
      payload.body,
      '--b1\r\nContent-Type: application/http\r\ncontent-transfer-encoding: binary\r\n\r\nGET /sap/bc/adt/discovery HTTP/1.1\r\nAccept:application/atomsvc+xml\r\n\r\n' +
        '--b1\r\nContent-Type: application/http\r\ncontent-transfer-encoding: binary\r\n\r\n' +
        '\r\n--b1--\r\n',
    );
    const connection = {
      makeAdtRequest: resolves(mockFn(), {
        status: 200,
        data: '',
        headers: {},
      }),
    } as unknown as IAbapConnection;
    await executeBatchRequest(connection, payload);
    assertMatchObject(
      callsOf(connection.makeAdtRequest as Mock<(...args: any[]) => any>)[0][0],
      {
        url: '/sap/bc/adt/debugger/batch',
        method: 'POST',
        data: payload.body,
        headers: {
          'Content-Type': 'multipart/mixed; boundary=b1',
          Accept: 'multipart/mixed',
        },
      },
    );
  });

  describe('checkListener and readListenerConflict', () => {
    const conflictBody = fs.readFileSync(
      path.join(
        sourceDirOf(__dirname),
        '../../fixtures/debugger/listener-conflict-409.xml',
      ),
      'utf8',
    );
    const errorWith = (status: number | undefined, data: unknown) =>
      ({
        origin: 'server',
        message: 'x',
        ...(status === undefined
          ? {}
          : { response: { status, data, headers: {} } }),
      }) as unknown as IAdtError;

    it('checkListener asks without starting a listener', async () => {
      const { debugger_, sent } = setup();
      await debugger_.checkListener(identity);
      assert.equal(sent().method, 'GET');
      assert.equal(
        sent().url,
        `/sap/bc/adt/debugger/listeners?${identityQuery}&checkConflict=true`,
      );
    });

    it('readListenerConflict reads who holds the listener from a 409', () => {
      assertEqual(readListenerConflict(errorWith(409, conflictBody)), {
        conflictText:
          'Another session (user SAPUSER02) exists with global debugging scope for user SAPUSER02',
        ideUser: 'SAPUSER02',
      });
    });

    each(it, [
      ['no response', errorWith(undefined, undefined)],
      ['an empty body', errorWith(409, '')],
      ['a malformed body', errorWith(409, '<exc:exception><properties>')],
      ['a 403', errorWith(403, conflictBody)],
      [
        'a 409 without conflictText',
        errorWith(
          409,
          conflictBody.replace(/<entry key="conflictText">[^<]*<\/entry>/, ''),
        ),
      ],
    ])('readListenerConflict answers undefined for %s', (_label, error) => {
      assert.equal(readListenerConflict(error), undefined);
    });
  });
});
