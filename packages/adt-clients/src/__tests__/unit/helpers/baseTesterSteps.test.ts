/**
 * A step of a `BaseTester` flow that answers `ok: false` fails the flow there,
 * with what SAP said — and the steps after it do not run.
 *
 * A refusal comes back as an answer, not a throw, so a step whose answer is
 * not read passes as done: an update that wrote nothing, an unlock that left
 * the handle held, a read that read nothing.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { after, beforeEach, describe, mock, it as nodeIt } from 'node:test';
import {
  assertCalledTimes,
  assertContains,
  assertNotCalled,
  assertNotContains,
  assertRejects,
} from '../../helpers/assertions';
import { callsOf, implement, mockFn, resetMock } from '../../helpers/mockFn';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';
import { mockLockReleased } from '../../helpers/moduleMocks/lockReleased';
import { mockTestHelper } from '../../helpers/moduleMocks/testHelper';

// The modules the code under test must see replaced, before it loads.
mockTestHelper(
  {
    loadTestConfig: () => mockConfig,
    getEnvironmentConfig: () =>
      (mockConfig as { environment: unknown }).environment,
    getSessionConfig: () =>
      (mockConfig as { session_config: unknown }).session_config,
    ensurePackageConfig: () => ({ success: true }),
  },
  { keepReal: true },
);
mockAdtHeaders({
  integrationHeadersOf: () => ({
    accept: 'text/plain',
    contentType: 'text/plain',
  }),
});
mockLockReleased(
  {
    expectLockReleased: () => mockVerifyLockReleased(),
  },
  { keepReal: true },
);

let mockConfig: unknown;

// The headers each member sends are recorded per real handler class; this
// fake is none of them, and what it is sent is not what is under test.

// The second-session check opens a real session; here it is the step under
// test, so it answers what each test tells it to.
const mockVerifyLockReleased = mockFn(async () => {});

import type { IAdtFailure } from '@mcp-abap-adt/interfaces-adt';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { BaseTester } from '../../helpers/BaseTester';
import { withProgressSink } from '../../helpers/testProgressLogger';

type Answer = { ok: boolean };
const ok = (value: unknown = ''): Answer =>
  ({ ok: true, getResult: () => ({ value }) }) as Answer;
const refused = (message: string, status?: number): Answer =>
  ({
    ok: false,
    getError: () => ({
      origin: 'refusal',
      message,
      ...(status ? { response: { status } } : {}),
    }),
  }) as Answer;

/** A handler whose every member answers ok unless the test says otherwise. */
function fakeHandler(
  overrides: Record<string, Mock<(...args: any[]) => any>> = {},
) {
  const answer = (value?: unknown) =>
    mockFn(async (..._args: unknown[]) => ok(value));
  return {
    validate: answer(''),
    create: answer(),
    read: answer('source'),
    readMetadata: answer('<doc/>'),
    lock: answer('HANDLE'),
    update: answer(),
    unlock: answer(),
    activate: answer(),
    delete: answer(),
    ...overrides,
  };
}

function testerOver(handler: ReturnType<typeof fakeHandler>, logger?: ILogger) {
  const tester = new BaseTester<{ thingName: string }>(
    handler as never,
    'Thing',
    'create_thing',
    'adt_thing',
    logger,
  );
  tester.setup({
    connection: {} as never,
    client: {} as never,
    hasConfig: true,
    isCloudSystem: false,
    buildConfig: () => ({ thingName: 'ZTHING' }) as never,
  });
  return tester;
}

const config = { thingName: 'ZTHING' };
const updateConfig = { thingName: 'ZTHING' };

/** The run's configuration, the second-session lock-release check on or off. */
const configured = (verifyLockReleased: boolean) => ({
  environment: {
    system: 'onprem',
    operation_delays: { default: 1 },
    verify_lock_released: verifyLockReleased,
  },
  session_config: { cleanup_session_after_test: false },
});

/**
 * Each case runs with BaseTester's progress lines going nowhere: the
 * process's stdout carries node:test's report to the runner, and a line
 * written there breaks it (measured on Node 22). A case that reads the lines
 * installs its own sink inside this one.
 */
const it = (name: string, fn: () => unknown): void => {
  nodeIt(name, async () => {
    await withProgressSink(() => {}, fn);
  });
};

beforeEach(() => {
  mockConfig = configured(false);
  resetMock(mockVerifyLockReleased);
  implement(mockVerifyLockReleased, async () => {});
});

after(() => {});

describe('BaseTester flowTest reads every step answer', () => {
  it('runs every step when each answers ok', async () => {
    const handler = fakeHandler();
    await testerOver(handler).flowTest(config, {}, { updateConfig });
    assertCalledTimes(handler.update, 1);
    assertCalledTimes(handler.unlock, 1);
    assertCalledTimes(handler.activate, 1);
    assertCalledTimes(handler.delete, 1);
  });

  it('fails at a refused update, with its reason, and activates nothing', async () => {
    const handler = fakeHandler({
      update: mockFn(async () => refused('source is locked by ZOTHER')),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'update failed [refusal]: source is locked by ZOTHER',
    );
    assertCalledTimes(handler.unlock, 1);
    assertNotCalled(handler.activate);
  });

  it('fails at a refused unlock after an update that worked', async () => {
    const handler = fakeHandler({
      unlock: mockFn(async () => refused('handle unknown')),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'unlock after update failed',
    );
    assertNotCalled(handler.activate);
  });

  it('keeps a refused update the failure when the unlock is refused too', async () => {
    const handler = fakeHandler({
      update: mockFn(async () => refused('the write was refused')),
      unlock: mockFn(async () => refused('handle unknown')),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'update failed [refusal]: the write was refused',
    );
  });

  it('fails at a refused validation — 404 included — and creates nothing', async () => {
    const handler = fakeHandler({
      validate: mockFn(async () => refused('no validation resource', 404)),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'validate failed [refusal]: no validation resource',
    );
    assertNotCalled(handler.create);
  });

  it('fails at a refused readMetadata step', async () => {
    const handler = fakeHandler({
      readMetadata: mockFn(async () => refused('no document')),
    });
    await assertRejects(
      testerOver(handler).flowTest(
        config,
        {},
        { updateConfig, readMetadata: true },
      ),
      'readMetadata failed [refusal]: no document',
    );
  });
});

describe('a failing step logs its error text', () => {
  const EXCEPTION =
    '<?xml version="1.0" encoding="utf-8"?>' +
    '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
    '<namespace id="com.sap.adt"/><type id="ExceptionResourceFailure"/>' +
    '<message lang="EN">Interface ZTHING could not be saved</message>' +
    '<localizedMessage lang="EN">Interface ZTHING could not be saved</localizedMessage>' +
    '<properties><entry key="T100KEY-ID">SEO_X</entry>' +
    '<entry key="T100KEY-NO">042</entry></properties></exc:exception>';
  const SOURCE_URL =
    '/sap/bc/adt/oo/interfaces/zthing/source/main?lockHandle=SECRET01&corrNr=X';
  const UNLOCK_URL =
    '/sap/bc/adt/oo/interfaces/zthing?_action=UNLOCK&lockHandle=SECRET01';
  const failedOnTheWire = (
    data: unknown,
    request: { method: string; url: string } = {
      method: 'PUT',
      url: SOURCE_URL,
    },
  ): IAdtFailure => ({
    ok: false,
    getError: () => ({
      origin: 'connection',
      message: 'Request failed with status code 500',
      response: {
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        data,
      },
      request,
    }),
  });

  async function runAndCapture(
    overrides: Record<string, Mock<(...args: any[]) => any>>,
    logger?: ILogger,
  ): Promise<{
    thrown: string;
    logged: string;
  }> {
    const lines: string[] = [];
    let thrown = '';
    // What BaseTester logs, read through the progress sink: the process's
    // stdout carries node:test's report and is not replaced.
    await withProgressSink(
      (text) => {
        lines.push(text);
      },
      async () => {
        try {
          await testerOver(fakeHandler(overrides), logger).flowTest(
            config,
            {},
            { updateConfig },
          );
        } catch (error) {
          thrown = error instanceof Error ? error.message : String(error);
        }
      },
    );
    return { thrown, logged: lines.join('') };
  }

  const SAP_ANSWER = [
    'Request failed with status code 500',
    'HTTP 500',
    'SEO_X/042',
    'Interface ZTHING could not be saved',
  ];

  it("logs SAP's status, message key and short text with the step", async () => {
    const { thrown, logged } = await runAndCapture({
      update: mockFn(async () => failedOnTheWire(EXCEPTION)),
    });
    const step = logged
      .split('\n')
      .find((line) => line.includes('✗ update FAILED'));
    assert.notEqual(step, undefined);
    for (const part of [
      ...SAP_ANSWER,
      '/sap/bc/adt/oo/interfaces/zthing/source/main',
    ]) {
      assertContains(step, part);
      assertContains(thrown, part);
    }
  });

  it('never logs the request query, where the lock handle travels', async () => {
    const { thrown, logged } = await runAndCapture({
      update: mockFn(async () => failedOnTheWire(EXCEPTION)),
    });
    assertNotContains(logged, 'SECRET01');
    assertNotContains(thrown, 'SECRET01');
  });

  it("fails a refused unlock with SAP's answer, never its lock handle", async () => {
    const { thrown, logged } = await runAndCapture({
      unlock: mockFn(async () =>
        failedOnTheWire(EXCEPTION, { method: 'POST', url: UNLOCK_URL }),
      ),
    });
    const step = logged.split('\n').find((line) => line.includes('FAILED'));
    assert.notEqual(step, undefined);
    assertContains(thrown, 'unlock after update failed');
    for (const part of [...SAP_ANSWER, '/sap/bc/adt/oo/interfaces/zthing']) {
      assertContains(step, part);
      assertContains(thrown, part);
    }
    assertNotContains(logged, 'SECRET01');
    assertNotContains(thrown, 'SECRET01');
    assertNotContains(thrown, '_action=UNLOCK');
  });

  it("logs a refused unlock beside a failed update with SAP's answer, never its lock handle", async () => {
    const warned: string[] = [];
    const logger: ILogger = {
      info: () => {},
      debug: () => {},
      error: () => {},
      warn: (message: string) => {
        warned.push(message);
      },
    };
    const { thrown } = await runAndCapture(
      {
        update: mockFn(async () => refused('the write was refused')),
        unlock: mockFn(async () =>
          failedOnTheWire(EXCEPTION, { method: 'POST', url: UNLOCK_URL }),
        ),
      },
      logger,
    );
    assertContains(thrown, 'update failed [refusal]: the write was refused');
    const line = warned.find((message) =>
      message.includes('unlock after update failed'),
    );
    assert.notEqual(line, undefined);
    for (const part of [...SAP_ANSWER, '/sap/bc/adt/oo/interfaces/zthing']) {
      assertContains(line, part);
    }
    assertNotContains(warned.join('\n'), 'SECRET01');
    assertNotContains(line, '_action=UNLOCK');
  });

  describe("a failed update stays the step's error; what failed after it is added", () => {
    const VERIFICATION =
      'Thing ZTHING: the previous UNLOCK did not release the lock — a second ABAP session was refused it (HTTP 403): EU/510 currently editing';
    const UPDATE_SAID =
      'update failed [connection]: Request failed with status code 500';
    /** The step's error, without the `[HTTP n] ` the flow puts before any error naming a status. */
    const headline = (thrown: string): string =>
      thrown.replace(/^\[HTTP \d+\] /, '');

    it("keeps the update's SAP answer first when the lock-release check fails after an UNLOCK that answered ok", async () => {
      mockConfig = configured(true);
      implement(mockVerifyLockReleased, async () => {
        throw new Error(VERIFICATION);
      });
      const { thrown, logged } = await runAndCapture({
        update: mockFn(async () => failedOnTheWire(EXCEPTION)),
      });
      assertCalledTimes(mockVerifyLockReleased, 1);
      assert.equal(headline(thrown).startsWith(UPDATE_SAID), true);
      for (const part of [...SAP_ANSWER, VERIFICATION]) {
        assertContains(thrown, part);
      }
      const step = logged
        .split('\n')
        .find((line) => line.includes('✗ update FAILED'));
      assert.notEqual(step, undefined);
      assertContains(step, SAP_ANSWER[3]);
      assertContains(step, VERIFICATION);
      assertNotContains(thrown, 'SECRET01');
      assertNotContains(logged, 'SECRET01');
    });

    it("adds a refused UNLOCK to the update's refusal, never its lock handle", async () => {
      const { thrown } = await runAndCapture({
        update: mockFn(async () => refused('the write was refused')),
        unlock: mockFn(async () =>
          failedOnTheWire(EXCEPTION, { method: 'POST', url: UNLOCK_URL }),
        ),
      });
      assert.equal(
        headline(thrown).startsWith(
          'update failed [refusal]: the write was refused',
        ),
        true,
      );
      assertContains(thrown, 'unlock after update failed');
      assertContains(thrown, SAP_ANSWER[3]);
      assertNotContains(thrown, 'SECRET01');
    });

    it('keeps a thrown update the error when the UNLOCK after it throws too', async () => {
      const { thrown } = await runAndCapture({
        update: mockFn(async () => {
          throw new Error('socket hang up during the write');
        }),
        unlock: mockFn(async () => {
          throw new Error('socket hang up during the unlock');
        }),
      });
      assert.equal(
        headline(thrown).startsWith('socket hang up during the write'),
        true,
      );
      assertContains(thrown, 'socket hang up during the unlock');
    });

    it('keeps a thrown update the error when the lock-release check fails after it', async () => {
      mockConfig = configured(true);
      implement(mockVerifyLockReleased, async () => {
        throw new Error(VERIFICATION);
      });
      const { thrown } = await runAndCapture({
        update: mockFn(async () => {
          throw new Error('socket hang up during the write');
        }),
      });
      assertCalledTimes(mockVerifyLockReleased, 1);
      assert.equal(
        headline(thrown).startsWith('socket hang up during the write'),
        true,
      );
      assertContains(thrown, VERIFICATION);
    });
  });

  it("fails a refused cleanup delete with SAP's answer, never the request query", async () => {
    const { thrown } = await runAndCapture({
      delete: mockFn(async () =>
        failedOnTheWire(EXCEPTION, {
          method: 'DELETE',
          url: '/sap/bc/adt/oo/interfaces/zthing?lockHandle=SECRET01',
        }),
      ),
    });
    assertContains(thrown, 'cleanup failed');
    for (const part of [...SAP_ANSWER, '/sap/bc/adt/oo/interfaces/zthing']) {
      assertContains(thrown, part);
    }
    assertNotContains(thrown, 'SECRET01');
  });

  it("replaces every echo of the step's own lock handle in SAP's text, keeping SAP's reason", async () => {
    // The shape SAP answers a write with a handle it does not hold: the
    // handle sent comes back inside the message, here twice over.
    const NOT_LOCKED =
      '<?xml version="1.0" encoding="utf-8"?>' +
      '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
      '<namespace id="com.sap.adt"/><type id="ExceptionResourceInvalidLockHandle"/>' +
      '<message lang="EN">Resource INTF ZTHING is not locked (invalid lock handle: SEC RET01, sent SEC RET01)</message>' +
      '<localizedMessage lang="EN">Resource INTF ZTHING is not locked (invalid lock handle: SEC RET01, sent SEC RET01)</localizedMessage>' +
      '<properties><entry key="T100KEY-ID">SADT_RESOURCE</entry>' +
      '<entry key="T100KEY-NO">026</entry>' +
      '<entry key="T100KEY-V3">SEC RET01</entry></properties></exc:exception>';
    const { thrown, logged } = await runAndCapture({
      update: mockFn(async () =>
        failedOnTheWire(NOT_LOCKED, {
          method: 'PUT',
          url: '/sap/bc/adt/oo/interfaces/zthing/source/main?lockHandle=SEC%20RET01&corrNr=X',
        }),
      ),
    });
    const reason =
      'SADT_RESOURCE/026 Resource INTF ZTHING is not locked (invalid lock handle: <lock handle>, sent <lock handle>)';
    assertContains(thrown, reason);
    assertContains(logged, reason);
    assertNotContains(thrown, 'RET01');
    assertNotContains(logged, 'RET01');
  });

  it('names a body that is not an ADT document by its length only', async () => {
    const { thrown } = await runAndCapture({
      update: mockFn(async () => failedOnTheWire('<html>gateway down</html>')),
    });
    assertContains(thrown, 'HTTP 500');
    assertContains(thrown, '25 characters, not an ADT document');
    assertNotContains(thrown, 'gateway down');
  });
});

describe('BaseTester modifyFlowTest reads every step answer', () => {
  it('fails at a refused update and activates nothing', async () => {
    const handler = fakeHandler({
      update: mockFn(async () => refused('include not writable')),
    });
    await assertRejects(
      testerOver(handler).modifyFlowTest(config, {}, { updateConfig }),
      'update failed [refusal]: include not writable',
    );
    assertNotCalled(handler.activate);
  });

  it('fails at a refused read, and updates nothing', async () => {
    const handler = fakeHandler({
      read: mockFn(async () => refused('include not found')),
    });
    await assertRejects(
      testerOver(handler).modifyFlowTest(config, {}, { updateConfig }),
      'read initial failed [refusal]: include not found',
    );
    assertNotCalled(handler.update);
  });

  it('fails at a refused activation', async () => {
    const handler = fakeHandler({
      activate: mockFn(async () => refused('syntax error in line 3')),
    });
    await assertRejects(
      testerOver(handler).modifyFlowTest(config, {}, { updateConfig }),
      'activate failed [refusal]: syntax error in line 3',
    );
  });
});

describe('BaseTester readTest reads the readMetadata answer', () => {
  it('fails at a refused readMetadata', async () => {
    const handler = fakeHandler({
      readMetadata: mockFn(async () => refused('not authorised', 403)),
    });
    await assertRejects(
      testerOver(handler).readTest(config),
      'readMetadata failed [refusal]: not authorised',
    );
  });

  it('passes over a 406 only where the case allows it', async () => {
    const handler = fakeHandler({
      readMetadata: mockFn(async () => refused('Not Acceptable', 406)),
    });
    await assertRejects(
      testerOver(handler).readTest(config),
      'readMetadata failed',
    );
    mockConfig = {
      ...(mockConfig as object),
      create_thing: {
        test_cases: [
          {
            name: 'adt_thing',
            enabled: true,
            params: { package_name: 'ZPKG', allow_406: true },
          },
        ],
      },
    };
    const allowing = testerOver(handler);
    await allowing.beforeEach()();
    assert.equal(await allowing.readTest(config), 'source');
  });
});

describe('BaseTester flowTest reads what it is answered beside the steps', () => {
  it('fails on a validation that answers an error table inside a 200', async () => {
    const handler = fakeHandler({
      validate: mockFn(async () =>
        ok(
          '<adtcore:messageTable><adtcore:message adtcore:type="E" adtcore:text="Name ZTHING is taken"/></adtcore:messageTable>',
        ),
      ),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'Validation failed with errors: Name ZTHING is taken',
    );
    assertNotCalled(handler.create);
  });

  function testerWithProperties(makeAdtRequest: Mock<(...args: any[]) => any>) {
    const handler = fakeHandler();
    const tester = new BaseTester<{ programName: string }>(
      handler as never,
      'Thing',
      'create_thing',
      'adt_thing',
    );
    tester.setup({
      connection: { makeAdtRequest } as never,
      client: {
        getUtils: () => ({
          getObjectSourceUri: () =>
            '/sap/bc/adt/programs/programs/zthing/source/main',
        }),
      } as never,
      hasConfig: true,
      isCloudSystem: false,
      buildConfig: () => ({ programName: 'ZTHING' }) as never,
    });
    return { tester, handler };
  }
  const program = { programName: 'ZTHING' };

  it('reads the object properties after create, and passes on an answer', async () => {
    const request = mockFn(async () => ({ status: 200, data: '<props/>' }));
    const { tester, handler } = testerWithProperties(request);
    await tester.flowTest(program as never, {}, { updateConfig: program });
    assertCalledTimes(request, 1);
    assertCalledTimes(handler.update, 1);
  });

  it('fails when the object properties read answers a non-2xx', async () => {
    const request = mockFn(async () => ({ status: 500, data: 'dump' }));
    const { tester, handler } = testerWithProperties(request);
    await assertRejects(
      tester.flowTest(program as never, {}, { updateConfig: program }),
      /object properties answered HTTP 500/,
    );
    assertNotCalled(handler.update);
  });

  it('fails when the object properties read throws', async () => {
    const request = mockFn(async () => {
      throw new Error('Request failed with status code 403');
    });
    const { tester, handler } = testerWithProperties(request);
    await assertRejects(
      tester.flowTest(program as never, {}, { updateConfig: program }),
      'Request failed with status code 403',
    );
    assertNotCalled(handler.update);
  });

  it('names a failed cleanup inside the failure of the flow it followed', async () => {
    const handler = fakeHandler({
      update: mockFn(async () => refused('the write was refused')),
      delete: mockFn(async () => refused('delete refused: locked')),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      /update failed \[refusal\]: the write was refused.*cleanup after it failed too.*delete refused: locked/,
    );
  });
});

describe('BaseTester asks the library to judge what answers inside a 200', () => {
  it('passes judges that refuse their own refusal form and an exception document', async () => {
    const { ADT_NO_FAILURE } = require('@mcp-abap-adt/interfaces-adt');
    const handler = fakeHandler();
    await testerOver(handler).flowTest(config, {}, { updateConfig });
    const judgeOf = (member: Mock<(...args: any[]) => any>) =>
      (callsOf(member)[0] as unknown[])[1] as {
        analyse: (v: unknown, w: unknown) => unknown;
      };
    const refuses = (member: Mock<(...args: any[]) => any>, data: string) =>
      judgeOf(member).analyse(ADT_NO_FAILURE, { status: 200, data }) !==
      ADT_NO_FAILURE;
    const EXC =
      '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceNoAccess"/><message lang="EN">No authorization</message></exc:exception>';
    for (const member of [handler.validate, handler.activate, handler.delete]) {
      assert.equal(refuses(member, EXC), true);
    }
    assert.equal(
      refuses(
        handler.validate,
        '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><SEVERITY>ERROR</SEVERITY><SHORT_TEXT>taken</SHORT_TEXT></DATA></asx:values></asx:abap>',
      ),
      true,
    );
    assert.equal(
      refuses(
        handler.activate,
        '<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/><msg type="W" objDescr="Class ZX"><shortText><txt>Object is locked in another session</txt></shortText></msg></chkl:messages>',
      ),
      true,
    );
    assert.equal(
      refuses(
        handler.delete,
        '<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core"><del:object del:isDeleted="false" adtcore:name="ZX"><del:message del:type="E"><del:text>no</del:text></del:message></del:object></del:deletionResult>',
      ),
      true,
    );
  });

  it('fails on a validation 200 carrying the SEVERITY ERROR envelope', async () => {
    const handler = fakeHandler({
      validate: mockFn(async () =>
        ok(
          '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><SEVERITY>ERROR</SEVERITY><SHORT_TEXT>ZTHING already exists</SHORT_TEXT></DATA></asx:values></asx:abap>',
        ),
      ),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'Validation failed with errors: ZTHING already exists',
    );
    assertNotCalled(handler.create);
  });

  it('fails on a validation 200 whose error sits nested under another prefix', async () => {
    const handler = fakeHandler({
      validate: mockFn(async () =>
        ok(
          '<v:errorTable xmlns:v="x"><v:message v:type="E" v:text="Name is reserved"/></v:errorTable>',
        ),
      ),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      'Name is reserved',
    );
    assertNotCalled(handler.create);
  });

  it('fails on an activation refused as ok=false', async () => {
    const handler = fakeHandler({
      activate: mockFn(async () => refused('activationExecuted="false"')),
    });
    await assertRejects(
      testerOver(handler).flowTest(config, {}, { updateConfig }),
      /activationExecuted="false"/,
    );
  });
});
