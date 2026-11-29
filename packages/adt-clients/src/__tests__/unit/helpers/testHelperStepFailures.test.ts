/**
 * A failing step of `test-helper.js` says what SAP said — the status, each
 * message's T100 key and short text, the request's path — and never the
 * request's query, which carries the lock handle.
 *
 * The library classes a 500 whose body nobody read as a connection failure,
 * and its sentence alone is "Request failed with status code 500": a log line
 * built from it says nothing of why the step failed.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
// The headers each member sends are recorded per real handler class; this
// fake is none of them, and what it is sent is not what is under test.
import { describe, it } from 'node:test';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';

// The modules the code under test must see replaced, before it loads.
mockAdtHeaders({
  integrationHeadersOf: () => ({
    accept: 'text/plain',
    contentType: 'text/plain',
  }),
});

import type { IAdtFailure, IAdtSuccess } from '@mcp-abap-adt/interfaces-adt';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';

const {
  mustSucceed,
  writeAndActivate,
  writeSource,
} = require('../../helpers/test-helper');

const EXCEPTION =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
  '<namespace id="com.sap.adt"/><type id="ExceptionResourceFailure"/>' +
  '<message lang="EN">Interface ZTHING could not be saved</message>' +
  '<localizedMessage lang="EN">Interface ZTHING could not be saved</localizedMessage>' +
  '<properties><entry key="T100KEY-ID">SEO_X</entry>' +
  '<entry key="T100KEY-NO">042</entry></properties></exc:exception>';
const PATH = '/sap/bc/adt/oo/interfaces/zthing';
const SAP_ANSWER = [
  'Request failed with status code 500',
  'HTTP 500',
  'SEO_X/042',
  'Interface ZTHING could not be saved',
  PATH,
];

const failedOnTheWire = (method: string, query: string): IAdtFailure => ({
  ok: false,
  getError: () => ({
    origin: 'connection',
    message: 'Request failed with status code 500',
    response: {
      status: 500,
      statusText: 'Internal Server Error',
      headers: {},
      data: EXCEPTION,
    },
    request: { method, url: `${PATH}?${query}` },
  }),
});
const ok = (value: unknown): IAdtSuccess<unknown> => ({
  ok: true,
  getResult: () => ({ value }),
});
const refusedUnlock = () =>
  failedOnTheWire('POST', '_action=UNLOCK&lockHandle=SECRET01');

function recordingLogger(): { logger: ILogger; warned: string[] } {
  const warned: string[] = [];
  return {
    warned,
    logger: {
      debug: () => {},
      info: () => {},
      error: () => {},
      warn: (message: string) => {
        warned.push(message);
      },
    },
  };
}

function handler(
  overrides: Record<string, Mock<(...args: any[]) => any>> = {},
) {
  return {
    lock: mockFn(async () => ok('SECRET01')),
    update: mockFn(async () => ok('')),
    unlock: mockFn(async () => ok('')),
    activate: mockFn(async () => ok('')),
    ...overrides,
  };
}

async function thrownBy(work: () => Promise<unknown>): Promise<string> {
  try {
    await work();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error('expected the step to fail');
}

function expectSapAnswer(text: string | undefined): void {
  assert.notEqual(text, undefined);
  for (const part of SAP_ANSWER) assertContains(text, part);
  assertNotContains(text, 'SECRET01');
  assertNotContains(text, '_action=');
}

describe("test-helper.js step failures carry SAP's answer, never the lock handle", () => {
  it('writeSource fails a refused unlock with it', async () => {
    const { logger } = recordingLogger();
    const thrown = await thrownBy(() =>
      writeSource(
        handler({ unlock: mockFn(async () => refusedUnlock()) }),
        { interfaceName: 'ZTHING' },
        { source: 'INTERFACE zthing.' },
        logger,
      ),
    );
    assertContains(thrown, 'unlock failed');
    expectSapAnswer(thrown);
  });

  it('writeSource logs a refused unlock beside a failed write with it', async () => {
    const { logger, warned } = recordingLogger();
    const thrown = await thrownBy(() =>
      writeSource(
        handler({
          update: mockFn(async () =>
            failedOnTheWire('PUT', 'lockHandle=SECRET01'),
          ),
          unlock: mockFn(async () => refusedUnlock()),
        }),
        { interfaceName: 'ZTHING' },
        { source: 'INTERFACE zthing.' },
        logger,
      ),
    );
    assertContains(thrown, 'update failed');
    expectSapAnswer(thrown);
    expectSapAnswer(warned.find((line) => line.includes('unlock failed')));
  });

  it('writeAndActivate fails a refused activation with it', async () => {
    const thrown = await thrownBy(() =>
      writeAndActivate(
        handler({
          activate: mockFn(async () =>
            failedOnTheWire('POST', 'method=activate&lockHandle=SECRET01'),
          ),
        }),
        { interfaceName: 'ZTHING' },
        { source: 'INTERFACE zthing.' },
        recordingLogger().logger,
      ),
    );
    assertContains(thrown, 'activate failed');
    expectSapAnswer(thrown);
  });

  it('mustSucceed names the request by its path alone', () => {
    let thrown = '';
    try {
      mustSucceed(failedOnTheWire('PUT', 'lockHandle=SECRET01'), 'update');
    } catch (error) {
      thrown = error instanceof Error ? error.message : String(error);
    }
    assertContains(thrown, 'update failed');
    expectSapAnswer(thrown);
  });
});
