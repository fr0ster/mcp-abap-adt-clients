/**
 * The helpers that read a release's or a cleanup's answer: a refusal fails the
 * test, and a refusal after a failed body is added to that failure instead of
 * being dropped or replacing it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtFailure, IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import {
  assertCalledTimes,
  assertContains,
  assertMatch,
  assertNotContains,
  assertRejects,
  assertThrows,
} from '../../helpers/assertions';
import {
  cleanupRefusal,
  expectResult,
  noteCleanupRefusal,
  raiseAfterCleanup,
  releasing,
  saysAbsent,
} from '../../helpers/contract';
import { mockFn } from '../../helpers/mockFn';
import { expectRemovedOrAbsent } from '../../helpers/objectPresence';

const ok = (value: unknown = ''): IAdtResponse<unknown> =>
  ({ ok: true, getResult: () => ({ value }) }) as IAdtResponse<unknown>;
const refused = (message: string, status?: number): IAdtResponse<unknown> =>
  ({
    ok: false,
    getError: () => ({
      origin: 'refusal',
      message,
      ...(status ? { response: { status } } : {}),
    }),
  }) as unknown as IAdtResponse<unknown>;

describe('releasing', () => {
  it('answers the body when both answered ok', async () => {
    const release = mockFn(async () => ok());
    assert.equal(await releasing(async () => 42, release, 'unlock'), 42);
    assertCalledTimes(release, 1);
  });

  it('fails on a refused release after a body that worked', async () => {
    await assertRejects(
      releasing(
        async () => 42,
        async () => refused('handle unknown'),
        'unlock',
      ),
      'unlock failed [refusal]: handle unknown',
    );
  });

  it('fails on a release that throws', async () => {
    await assertRejects(
      releasing(
        async () => 42,
        async () => {
          throw new Error('socket closed');
        },
        'unlock',
      ),
      'unlock threw: socket closed',
    );
  });

  it('keeps the body failure first and adds the refused release to it', async () => {
    const release = mockFn(async () => refused('handle unknown'));
    await assertRejects(
      releasing(
        async () => {
          throw new Error('update failed');
        },
        release,
        'unlock',
      ),
      'update failed; then unlock failed [refusal]: handle unknown',
    );
    assertCalledTimes(release, 1);
  });

  it('releases after a failed body that released fine, and rethrows it as it was', async () => {
    const release = mockFn(async () => ok());
    await assertRejects(
      releasing(
        async () => {
          throw new Error('update failed');
        },
        release,
        'unlock',
      ),
      /^update failed$/,
    );
    assertCalledTimes(release, 1);
  });
});

/** SAP's refusal of a request, as the library answers it: an ADT exception document. */
function refusedBySap(
  method: string,
  path: string,
  key: { id: string; no: string },
  text: string,
): IAdtFailure {
  const data =
    '<?xml version="1.0" encoding="utf-8"?>' +
    '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
    '<namespace id="com.sap.adt"/><type id="ExceptionResourceFailure"/>' +
    `<message lang="EN">${text}</message>` +
    `<localizedMessage lang="EN">${text}</localizedMessage>` +
    `<properties><entry key="T100KEY-ID">${key.id}</entry>` +
    `<entry key="T100KEY-NO">${key.no}</entry></properties></exc:exception>`;
  return {
    ok: false,
    getError: () => ({
      origin: 'refusal',
      message: 'Request failed with status code 400',
      response: { status: 400, statusText: 'Bad Request', headers: {}, data },
      request: { method, url: `${path}?lockHandle=SECRET%2BHANDLE&corrNr=X` },
    }),
  };
}

describe('a write and its unlock both refused under releasing', () => {
  it("keeps the write's refusal as the step's error and adds the unlock's, both SAP answers, no lock handle", async () => {
    const path = '/sap/bc/adt/messageclass/zthing';
    const failure = releasing(
      async () =>
        expectResult(
          refusedBySap(
            'PUT',
            path,
            { id: 'SMSG_W', no: '017' },
            'Write refused for SECRET+HANDLE',
          ),
          'write the patched class',
        ),
      async () =>
        refusedBySap(
          'POST',
          path,
          { id: 'SMSG_U', no: '023' },
          'Unlock refused',
        ),
      'unlock class after the description patch',
    );
    const thrown = await failure.then(
      () => undefined,
      (error: unknown) => error,
    );
    if (!(thrown instanceof Error)) throw new Error('releasing did not fail');
    assertMatch(thrown.message, /^write the patched class failed \[refusal\]/);
    assertContains(
      thrown.message,
      'SAP: SMSG_W/017 Write refused for <lock handle>',
    );
    assertContains(
      thrown.message,
      '; then unlock class after the description patch failed [refusal]',
    );
    assertContains(thrown.message, 'SAP: SMSG_U/023 Unlock refused');
    assertNotContains(thrown.message, 'SECRET');
  });
});

describe('cleanupRefusal, noteCleanupRefusal and raiseAfterCleanup', () => {
  it('answers nothing for a removal, and for an object already absent', async () => {
    assert.equal(await cleanupRefusal(async () => ok(), 'delete'), '');
    assert.equal(
      await cleanupRefusal(async () => refused('gone', 404), 'delete'),
      '',
    );
    assert.equal(
      await cleanupRefusal(async () => refused('ZX does not exist'), 'delete'),
      '',
    );
  });

  it('answers what any other refusal or throw said', async () => {
    assert.equal(
      await cleanupRefusal(
        async () => refused('locked by ZOTHER', 403),
        'delete X',
      ),
      'delete X failed [refusal]: locked by ZOTHER; HTTP 403',
    );
    assert.equal(
      await cleanupRefusal(async () => {
        throw new Error('socket closed');
      }, 'delete X'),
      'delete X threw: socket closed',
    );
  });

  it('adds a refused cleanup to the failure in flight', async () => {
    const failure = new Error('assertion failed');
    await noteCleanupRefusal(
      failure,
      async () => refused('locked'),
      'delete X',
    );
    assert.equal(
      failure.message,
      'assertion failed; then delete X failed [refusal]: locked',
    );
  });

  it('fails a passing body on its refused cleanups, and leaves a clean one alone', () => {
    assertThrows(
      () => raiseAfterCleanup(undefined, ['', 'delete X failed']),
      'cleanup failed: delete X failed',
    );
    assert.doesNotThrow(() => raiseAfterCleanup(undefined, ['', '']));
  });

  it('rethrows a failed body with its refused cleanups added', () => {
    const error = new Error('assertion failed');
    assertThrows(
      () => raiseAfterCleanup({ error }, ['delete X failed']),
      'assertion failed; then delete X failed',
    );
  });
});

describe('expectRemovedOrAbsent', () => {
  it('reads a removal and an absence apart', () => {
    assert.equal(expectRemovedOrAbsent(ok(), 'delete X'), 'removed');
    assert.equal(
      expectRemovedOrAbsent(refused('gone', 404), 'delete X'),
      'absent',
    );
  });

  it('fails on any other refusal, naming it', () => {
    assertThrows(
      () => expectRemovedOrAbsent(refused('locked by ZOTHER', 403), 'delete X'),
      'delete X failed [refusal]: locked by ZOTHER',
    );
  });

  it('calls absence what a 404 or "does not exist" says, and nothing else', () => {
    const errorOf = (answer: IAdtResponse<unknown>) =>
      (answer as unknown as { getError(): never }).getError();
    assert.equal(saysAbsent(errorOf(refused('x', 404))), true);
    assert.equal(saysAbsent(errorOf(refused('ZX does not exist'))), true);
    assert.equal(saysAbsent(errorOf(refused('x', 500))), false);
  });
});

describe('a delete that answered 200 is read for its verdict', () => {
  const NS =
    'xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core"';
  const refusedInside = ok(
    `<del:deletionResult ${NS}><del:object del:isDeleted="false" adtcore:type="BDEF/BDO" adtcore:name="ZX"><del:message del:priority="0" del:type="E"><del:text>Error while deleting object ZX from the database</del:text></del:message></del:object></del:deletionResult>`,
  );
  const deleted = ok(
    `<del:deletionResult ${NS}><del:object del:isDeleted="true" adtcore:type="CLAS/OC" adtcore:name="ZX"><del:message del:priority="0" del:type="S"><del:text/></del:message></del:object></del:deletionResult>`,
  );

  it('cleanupRefusal answers isDeleted="false" inside a 200 as a refusal', async () => {
    assertMatch(
      await cleanupRefusal(async () => refusedInside, 'delete ZX'),
      /delete ZX refused inside a 200: .*ZX/,
    );
  });

  it('cleanupRefusal answers a deleted document as no refusal', async () => {
    assert.equal(await cleanupRefusal(async () => deleted, 'delete ZX'), '');
  });

  it('expectRemovedOrAbsent fails isDeleted="false" inside a 200', () => {
    assertThrows(
      () => expectRemovedOrAbsent(refusedInside, 'delete ZX'),
      /refused inside a 200/,
    );
    assert.equal(expectRemovedOrAbsent(deleted, 'delete ZX'), 'removed');
  });
});
