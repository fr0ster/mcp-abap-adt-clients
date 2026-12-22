/**
 * The message class and message cycle on SAP_BASIS 7.40 SP04 over RFC
 * (spec §4).
 *
 * Class: validate (name free) → create → lock → unlock → readMetadata →
 * `updateMetadata` refused. Message 001: create → read → update → read →
 * delete → read (absent). Class: lock → delete (one `DELETE` under the
 * caller's lock, spec §2) → unlock → readMetadata answers an empty `200`.
 * Every step asserts the requests it sent, their statuses and its effect read
 * back; the record of each answer is B4-cycles-20261026-2019 (r2-m0–r2-m12,
 * r3-msag-validate).
 *
 * A message is written through its class's document: each write is the
 * complete sequence read of the class, `LOCK_MSG`, a class `LOCK` with
 * `msgNo`, the `PUT`, the `UNLOCK` and `UNLOCK_ALL`; the PUT and the UNLOCK
 * carry the handle that class `LOCK` answered (read off a recorder that keeps
 * the answers). A message class that
 * does not exist reads `200` with an empty body, not `404` (B4 r2-m0,
 * r2-m12-read404): the absence before the create and after the delete is
 * that empty `200`.
 *
 * The class is created by this run in `$TMP` (no transport) and deleted by
 * it — by its last steps, or by the cleanup when a step failed; nothing this
 * run did not create is touched.
 *
 * Runs on a legacy configuration over RFC with case
 * `legacy_740/legacy_cycle_message_class` enabled:
 * npm run test:live -- integration/legacy/cycles/MessageClassCycle
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type {
  IMessageClassConfig,
  IMessageClassMessageConfig,
} from '@mcp-abap-adt/interfaces-adt';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import { integrationHeadersOf } from '../../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import { assertContains } from '../../../../../../adt-clients/src/__tests__/helpers/assertions';
import {
  expectFailure,
  expectResult,
} from '../../../../../../adt-clients/src/__tests__/helpers/contract';
import { judged } from '../../../../../../adt-clients/src/__tests__/helpers/judged';
import {
  after,
  before,
} from '../../../../../../adt-clients/src/__tests__/helpers/liveHooks';
import { writeMessage } from '../../../../../../adt-clients/src/__tests__/helpers/messageWrite';
import {
  analyseDeletion,
  analyseException,
  analyseMessageClassMessage,
} from '../../../../../../adt-clients/src/__tests__/helpers/readings';
import {
  cycleObject,
  expectRefusedUnsent,
  expectSent,
  runCycle,
  type SentStep,
} from '../../../helpers/legacyCycle';
import { requireOwnNames } from '../../../helpers/legacyEnv';
import {
  closeLegacySession,
  type LegacySession,
  LOCAL_PACKAGE,
  legacyClientsOn,
  openLegacySession,
  param,
  queryOf,
  withLegacyCase,
} from '../../../helpers/legacyLive';
import { describeLegacyRfc } from '../../../helpers/legacyRfc';

const CASE = 'legacy_cycle_message_class';
const DESCRIPTION = 'legacy live cycle: message class';
const MSGNO = '001';
const FIRST_TEXT = 'Legacy live cycle message';
const SECOND_TEXT = 'Legacy live cycle message, updated';

/** The `LOCK_HANDLE` of a lock answer's body; `''` when it carries none. */
function lockHandleIn(body: unknown): string {
  const text = typeof body === 'string' ? body : '';
  const open = text.indexOf('<LOCK_HANDLE>');
  const close = text.indexOf('</LOCK_HANDLE>');
  return open < 0 || close < open ? '' : text.slice(open + 13, close);
}

describeLegacyRfc(
  'Legacy 7.40 SP04 over RFC — message class and message cycle',
  () => {
    withLegacyCase(CASE, (params) => {
      let opened: LegacySession | undefined;
      /** The same connection, behind a recorder that keeps each answer's body. */
      let session: LegacySession | undefined;

      before(async () => {
        opened = await openLegacySession();
        session = await legacyClientsOn(opened.connection, {
          keepAnswers: true,
        });
      });

      after(async () => {
        await closeLegacySession(opened);
      });

      it('creates a message class, writes, reads and deletes message 001, and deletes the class', async () => {
        const { client, recorder } = session as LegacySession;
        const name = param(params, 'message_class_name');
        requireOwnNames(CASE, [['message class', name]]);
        const config: IMessageClassConfig = { name };
        const uri = `/sap/bc/adt/messageclass/${name.toLowerCase()}`;
        const messageUri = `${uri}/messages/${MSGNO}`;
        const msag = cycleObject({
          caseName: CASE,
          label: 'message class',
          name,
          config,
          handler: () => client.getMessageClass(),
          validateConfig: { ...config, description: DESCRIPTION },
        });
        const messages = () => client.getMessageClassMessage();
        const message = (msgtext?: string): IMessageClassMessageConfig =>
          msgtext === undefined
            ? { className: name, msgno: MSGNO }
            : { className: name, msgno: MSGNO, msgtext };
        /** A message write: the class read, the two locks, the PUT, the two unlocks. */
        const messageWrite: readonly SentStep[] = [
          [`GET ${uri}`, 200],
          [`POST ${messageUri} LOCK_MSG`, 200],
          [`POST ${uri} LOCK`, 200],
          [`PUT ${uri}`, 200],
          [`POST ${uri} UNLOCK`, 200],
          [`POST ${messageUri} UNLOCK_ALL`, 200],
        ];
        const at = () => recorder.requests.length;
        /**
         * A message write, every request asserted: the six requests, the
         * class `LOCK` for this message (`accessMode=MODIFY`, `msgNo=001`,
         * `onSave=X`, B4 r2-m5/m7/m9), and the PUT and the UNLOCK carrying the
         * handle that LOCK answered.
         */
        const expectMessageWrite = (mark: number) => {
          const [, lockMessage, lockClass, put, unlock] = expectSent(
            recorder,
            mark,
            messageWrite,
          );
          assert.equal(queryOf(lockMessage, 'accessMode'), 'MODIFY');
          assert.equal(queryOf(lockClass, 'accessMode'), 'MODIFY');
          assert.equal(queryOf(lockClass, 'msgNo'), MSGNO);
          assert.equal(queryOf(lockClass, 'onSave'), 'X');
          const handle = lockHandleIn(lockClass?.answer);
          assert.notEqual(handle, '');
          assert.equal(queryOf(put, 'lockHandle') === handle, true);
          assert.equal(queryOf(unlock, 'lockHandle') === handle, true);
        };

        await runCycle(CASE, [msag], async () => {
          let mark = at();
          await msag.requireFree();
          // B4 r3-msag-validate (200, a free name), r2-m0-readMetadata (an
          // absent class: 200, empty).
          expectSent(recorder, mark, [
            ['POST /sap/bc/adt/messageclass/validation', 200],
            [`GET ${uri}`, 200],
          ]);

          mark = at();
          expectResult(
            await msag.createOwned(() =>
              msag.handler.create(
                { name, packageName: LOCAL_PACKAGE, description: DESCRIPTION },
                {
                  headers: integrationHeadersOf(msag.handler, 'create'),
                  analyse: analyseException,
                },
              ),
            ),
            'create message class',
          );
          // B4 r2-m1-create: 201.
          expectSent(recorder, mark, [['POST /sap/bc/adt/messageclass', 201]]);

          mark = at();
          expectResult(await msag.lock(), 'lock message class');
          expectResult(await msag.unlock(), 'unlock message class');
          // B4 r2-m2-lock, r2-m2-unlock.
          expectSent(recorder, mark, [
            [`POST ${uri} LOCK`, 200],
            [`POST ${uri} UNLOCK`, 200],
          ]);

          mark = at();
          const metadata = expectResult(
            await msag.handler.readMetadata(config, {
              analyse: analyseException,
            }),
            'readMetadata message class',
          );
          // B4 r2-m3-readMetadata.
          expectSent(recorder, mark, [[`GET ${uri}`, 200]]);
          assertContains(String(metadata).toUpperCase(), `"${name}"`);

          mark = at();
          // B4 r2-m2-updateMetadata: 400 ExceptionInvalidData — refused,
          // nothing sent.
          expectRefusedUnsent(
            // @ts-expect-error -- 7.40 does not serve messageClass.updateMetadata; the refusal is for a caller outside the type system
            await msag.handler.updateMetadata(
              { ...config, description: `${DESCRIPTION}, changed` },
              {
                headers: integrationHeadersOf(msag.handler, 'updateMetadata'),
                analyse: analyseException,
              },
            ),
            recorder,
            mark,
          );

          const readMessage = async (what: string) => {
            const before = at();
            const answer = await messages().read(message(), undefined, {
              analyse: judged(analyseMessageClassMessage(MSGNO)),
            });
            expectSent(recorder, before, [[`GET ${uri}`, 200]]);
            return { answer, what };
          };

          mark = at();
          expectResult(
            // The caller's recipe (C7 of #304): one request per member.
            await writeMessage(
              client.getMessageClass(),
              messages(),
              message(FIRST_TEXT),
              {
                headers: integrationHeadersOf(messages(), 'update'),
              },
            ),
            'create message 001',
          );
          // B4 r2-m5-msg-create.
          expectMessageWrite(mark);

          let read = await readMessage('read message 001');
          // B4 r2-m6-msg-read.
          assertContains(
            String(expectResult(read.answer, read.what)),
            FIRST_TEXT,
          );

          mark = at();
          expectResult(
            await writeMessage(
              client.getMessageClass(),
              messages(),
              message(SECOND_TEXT),
              {
                headers: integrationHeadersOf(messages(), 'update'),
              },
            ),
            'update message 001',
          );
          // B4 r2-m7-msg-update.
          expectMessageWrite(mark);

          read = await readMessage('read message 001 after the update');
          // B4 r2-m8-msg-read.
          assertContains(
            String(expectResult(read.answer, read.what)),
            SECOND_TEXT,
          );

          mark = at();
          expectResult(
            await writeMessage(
              client.getMessageClass(),
              messages(),
              { ...message(), removeMessage: true },
              {
                headers: integrationHeadersOf(messages(), 'update'),
              },
            ),
            'delete message 001',
          );
          // B4 r2-m9-msg-delete.
          expectMessageWrite(mark);

          read = await readMessage('read message 001 after the delete');
          // B4 r2-m10-msg-read: 200, the class document without message 001,
          // which analyseMessageClassMessage answers as the message absent
          // (the strategy's reading of the 7.40 document; the cycle passed on
          // 7.40 SP04, T6-20261027).
          const absent = expectFailure(read.answer, read.what);
          assert.equal(absent.code, AdtObjectErrorCodes.OBJECT_NOT_FOUND);
          assertContains(absent.message, `Message ${MSGNO} not found in class`);

          mark = at();
          expectResult(await msag.lock(), 'lock message class for delete');
          const handle = msag.handle();
          expectResult(
            await msag.handler.delete(config, {
              headers: integrationHeadersOf(msag.handler, 'delete'),
              lockHandle: handle,
              analyse: judged(analyseDeletion),
            }),
            'delete message class',
          );
          expectResult(
            await msag.unlock(),
            'unlock message class after delete',
          );
          // B4 r2-m12-rawdel-lock, r2-m12-rawDELETE (the library's delete
          // sends that request since Task 2), r2-m12-rawdel-unlock.
          const [, deleted] = expectSent(recorder, mark, [
            [`POST ${uri} LOCK`, 200],
            [`DELETE ${uri}`, 200],
            [`POST ${uri} UNLOCK`, 200],
          ]);
          assert.equal(queryOf(deleted, 'lockHandle') === handle, true);

          mark = at();
          const after = expectResult(
            await msag.handler.readMetadata(config, {
              analyse: analyseException,
            }),
            'readMetadata after delete',
          );
          // B4 r2-m12-read404: 200 with an empty body, as measured.
          expectSent(recorder, mark, [[`GET ${uri}`, 200]]);
          assert.equal(String(after ?? '').trim(), '');
        });
      });
    });
  },
);
