/**
 * The live cycles' cleanup (`helpers/legacyCycle.ts`), run against a
 * recording fake of 7.40 SP04: the legacy program handler on a connection
 * that answers as the system answered (B4-cycles-20261026-2019: validate
 * `200`, read `404` / `200`, `LOCK` with a handle, `DELETE ?lockHandle=`,
 * `UNLOCK`), behind the recorder the live suites read.
 *
 * A cycle that fails after its create is cleaned: what this run created is
 * deleted under a lock — the one the run still holds, or a fresh one — the
 * lock released and the object read back; the body's failure stands, with
 * whatever was left behind named. A name that was not free is never
 * touched.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IProgramConfig } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { integrationHeadersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertNotContains,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectResult } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import { analyseException } from '../../../../../adt-clients/src/__tests__/helpers/readings';
import { recordRequests } from '../../../../../adt-clients/src/__tests__/helpers/requestRecorder';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';
import { cycleObject, runCycle, stepLine } from '../../helpers/legacyCycle';
import { queryOf, sentSince } from '../../helpers/legacyLive';

const NAME = 'ZLG7_C_PROG';
const CASE = 'legacy_cycle_program';
const PROG = `/sap/bc/adt/programs/programs/${NAME.toLowerCase()}`;
const LOCK_ANSWER =
  '<?xml version="1.0" encoding="utf-8"?><asx:abap xmlns:asx="http://www.sap.com/abapxml" version="1.0"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>';

const logger = { debug() {}, info() {}, warn() {}, error() {} };

/** What a request answered; thrown with the status for a refusal. */
function answer(status: number, data = '') {
  const response = { status, data, headers: {} };
  if (status >= 400)
    throw Object.assign(new Error(`Request failed with status ${status}`), {
      response,
    });
  return response;
}

/** One program on a fake 7.40 SP04, and the recorder in front of it. */
function fakeSystem(state: {
  exists: boolean;
  refuseDelete?: boolean;
  /** The create's refusal (the object is left as it is). */
  refuseCreate?: number;
  /** The object's read answers this status instead. */
  readFails?: number;
}) {
  const connection = {
    setSessionType: () => {},
    getSessionId: () => 'session',
    makeAdtRequest: async (request: { method: string; url: string }) => {
      const [path, query = ''] = request.url.split('?');
      const action = new URLSearchParams(query).get('_action');
      if (path === '/sap/bc/adt/programs/validation') return answer(200);
      if (
        request.method === 'POST' &&
        path === '/sap/bc/adt/programs/programs'
      ) {
        if (state.refuseCreate !== undefined)
          return answer(
            state.refuseCreate,
            '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceAlreadyExists"/></exc:exception>',
          );
        state.exists = true;
        return answer(200);
      }
      if (path === PROG && action === 'LOCK') return answer(200, LOCK_ANSWER);
      if (path === PROG && action === 'UNLOCK') return answer(200);
      if (path === PROG && request.method === 'GET' && state.readFails)
        return answer(state.readFails);
      if (path === PROG && request.method === 'GET')
        return state.exists
          ? answer(200, `<program:abapProgram adtcore:name="${NAME}"/>`)
          : answer(404);
      if (path === PROG && request.method === 'DELETE') {
        if (state.refuseDelete) return answer(400);
        state.exists = false;
        return answer(200);
      }
      throw new Error(
        `the fake has no answer for ${request.method} ${request.url}`,
      );
    },
  } as unknown as IAbapConnection & ISessionLifecycleAware;
  const recorder = recordRequests(connection);
  const client = new AdtClientLegacy(recorder.connection, logger);
  const config: IProgramConfig = { programName: NAME };
  const prog = cycleObject({
    caseName: CASE,
    label: 'program',
    name: NAME,
    config,
    handler: () => client.getProgram(),
    validateConfig: { ...config, packageName: '$TMP', description: 'cycle' },
  });
  const create = async () => {
    expectResult(
      await prog.createOwned(() =>
        prog.handler.create(
          { programName: NAME, packageName: '$TMP', description: 'cycle' },
          {
            headers: integrationHeadersOf(prog.handler, 'create'),
            analyse: analyseException,
          },
        ),
      ),
      'create',
    );
  };
  return { recorder, prog, create };
}

async function failureOf(work: Promise<void>): Promise<Error> {
  const thrown = await work.then(
    () => undefined,
    (error: unknown) => error,
  );
  if (!(thrown instanceof Error)) throw new Error('expected the cycle to fail');
  return thrown;
}

describe('a live cycle that fails half-way is cleaned', () => {
  it('deletes what it created under a lock of its own, unlocks and reads it back; the failure stands', async () => {
    const state = { exists: false };
    const { recorder, prog, create } = fakeSystem(state);
    let mark = 0;

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        await create();
        mark = recorder.requests.length;
        throw new Error('a step after the create failed');
      }),
    );

    assert.equal(thrown.message, 'a step after the create failed');
    const sent = sentSince(recorder, mark);
    assertEqual(sent.map(stepLine), [
      `GET ${PROG}`,
      `POST ${PROG} LOCK`,
      `DELETE ${PROG}`,
      `POST ${PROG} UNLOCK`,
      `GET ${PROG}`,
    ]);
    assert.equal(queryOf(sent[2] ?? sent[0], 'lockHandle'), 'H1');
    assert.equal(queryOf(sent[3] ?? sent[0], 'lockHandle'), 'H1');
    assert.equal(state.exists, false);
  });

  it('deletes under the lock the run still holds and releases it, taking no second lock', async () => {
    const state = { exists: false };
    const { recorder, prog, create } = fakeSystem(state);
    let mark = 0;

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        await create();
        expectResult(await prog.lock(), 'lock');
        mark = recorder.requests.length;
        throw new Error('the write under the lock failed');
      }),
    );

    assert.equal(thrown.message, 'the write under the lock failed');
    const sent = sentSince(recorder, mark);
    assertEqual(sent.map(stepLine), [
      `GET ${PROG}`,
      `DELETE ${PROG}`,
      `POST ${PROG} UNLOCK`,
      `GET ${PROG}`,
    ]);
    assert.equal(queryOf(sent[1] ?? sent[0], 'lockHandle'), 'H1');
    assert.equal(prog.held, undefined);
    assert.equal(state.exists, false);
  });

  it('touches nothing when the name was not free', async () => {
    const state = { exists: true };
    const { recorder, prog } = fakeSystem(state);
    let mark = -1;

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        try {
          await prog.requireFree();
        } finally {
          mark = recorder.requests.length;
        }
      }),
    );

    assert.equal(
      thrown.message,
      `legacy_740/${CASE}: program ${NAME} already exists; name one that does not`,
    );
    assertEqual(sentSince(recorder, mark), []);
    assert.equal(state.exists, true);
  });

  it('names what it left behind, beside the failure of the body or alone', async () => {
    const state = { exists: false, refuseDelete: true };
    const { prog, create } = fakeSystem(state);

    const afterFailure = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        await create();
        throw new Error('a step failed');
      }),
    );
    assertContains(afterFailure.message, 'a step failed; then ');
    assertContains(
      afterFailure.message,
      `legacy_740/${CASE}: cleanup left 1 object(s) behind — remove them by hand:\n  program ${NAME}:`,
    );

    const alone = await failureOf(runCycle(CASE, [prog], async () => {}));
    assertContains(alone.message, `cleanup failed: legacy_740/${CASE}`);
    assertContains(alone.message, `program ${NAME}:`);
    assert.equal(state.exists, true);
  });

  it('only releases a held lock on an object that goes with its container', async () => {
    const state = { exists: false };
    const { recorder, create, prog: owner } = fakeSystem(state);
    const part = cycleObject({
      caseName: CASE,
      label: 'program',
      name: NAME,
      config: { programName: NAME } as IProgramConfig,
      handler: () => owner.handler,
      removedWith: 'its container',
    });
    let mark = 0;

    await failureOf(
      runCycle(CASE, [part], async () => {
        await owner.requireFree();
        await create();
        await part.createOwned(async () =>
          owner.handler.readMetadata(
            { programName: NAME },
            { analyse: analyseException },
          ),
        );
        expectResult(await part.lock(), 'lock');
        mark = recorder.requests.length;
        throw new Error('the write failed');
      }),
    );

    assertEqual(sentSince(recorder, mark).map(stepLine), [
      `POST ${PROG} UNLOCK`,
    ]);
    assert.equal(state.exists, true);
  });

  it("deletes nothing when the create was refused: the object there is not this run's", async () => {
    const state = { exists: false, refuseCreate: 400 };
    const { recorder, prog, create } = fakeSystem(state);
    let mark = 0;

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        // Another run creates the object between the check and the create.
        state.exists = true;
        mark = recorder.requests.length;
        await create();
      }),
    );

    const lines = sentSince(recorder, mark).map(stepLine);
    assertNotContains(lines, `POST ${PROG} LOCK`);
    assertNotContains(lines, `DELETE ${PROG}`);
    assert.equal(state.exists, true);
    assertContains(
      thrown.message,
      `program ${NAME}: the create failed and the object is there`,
    );
  });

  it('releases the held lock when the read before the delete answers no verdict', async () => {
    const state: { exists: boolean; readFails?: number } = { exists: false };
    const { recorder, prog, create } = fakeSystem(state);
    let mark = 0;

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        await create();
        expectResult(await prog.lock(), 'lock');
        state.readFails = 500;
        mark = recorder.requests.length;
        throw new Error('the write under the lock failed');
      }),
    );

    const sent = sentSince(recorder, mark);
    assertContains(sent.map(stepLine), `POST ${PROG} UNLOCK`);
    assertNotContains(sent.map(stepLine), `DELETE ${PROG}`);
    assert.equal(prog.held, undefined);
    assertContains(thrown.message, 'the write under the lock failed; then ');
  });

  it('keeps the leftovers beside a body that threw something not an Error', async () => {
    const state = { exists: false, refuseDelete: true };
    const { prog, create } = fakeSystem(state);

    const thrown = await failureOf(
      runCycle(CASE, [prog], async () => {
        await prog.requireFree();
        await create();
        throw 'a bare string';
      }),
    );

    assertContains(thrown.message, 'a bare string; then ');
    assertContains(thrown.message, 'remove them by hand');
  });
});
