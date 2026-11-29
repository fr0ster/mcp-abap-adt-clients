import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtMessageClassMessage } from '../../core/messageClass/AdtMessageClassMessage';
import { messageDocuments } from '../../core/messageClass/types';
import { parseMessageClass } from '../../core/messageClass/xml';
import { noopLogger } from '../../utils/noopLogger';
import { headersOf } from '../helpers/adtHeaders';
import {
  assertContains,
  assertContainsEqual,
  assertEqual,
  assertLength,
  assertMatch,
  assertNotMatch,
  objectContaining,
} from '../helpers/assertions';
import { expectResult } from '../helpers/contract';
import { each } from '../helpers/eachTitle';

// Two-message class: 001 + 002. Both are needed for the delete test so we can
// assert 001 moves to <mc:deletedmessages> while 002 stays in <mc:messages>.
const CLASS_XML = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="ZP"/><mc:messages mc:msgno="001" mc:msgtext="T1"/><mc:messages mc:msgno="002" mc:msgtext="T2"/></mc:messageClass>`;

// Message 001 already carries selfExplanatory + description — used for round-trip tests
const CLASS_XML_WITH_FLAGS = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="ZP"/><mc:messages mc:msgno="001" mc:msgtext="T1" mc:selfexplainatory="true" adtcore:description="D1"/></mc:messageClass>`;

const LOCK = (h: string) =>
  `<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>${h}</LOCK_HANDLE></DATA></asx:values></asx:abap>`;

function recorder(classXml = CLASS_XML) {
  const calls: any[] = [];
  const conn = {
    setSessionType: () => {},
    makeAdtRequest: async (o: any) => {
      calls.push(o);
      if (String(o.url).includes('_action=LOCK_MSG'))
        return {
          data: LOCK('MH'),
          status: 200,
          headers: {},
        } as IAdtWireResponse;
      if (String(o.url).includes('_action=LOCK'))
        return {
          data: LOCK('CH'),
          status: 200,
          headers: {},
        } as IAdtWireResponse;
      if (o.method === 'GET')
        return { data: classXml, status: 200, headers: {} } as IAdtWireResponse;
      return { data: '', status: 200, headers: {} } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { conn, calls };
}

/** The update's options: the class document and both handles (C7 of #304). */
function under(m: AdtMessageClassMessage, classDocument = CLASS_XML) {
  return {
    headers: headersOf(m, 'update'),
    classDocument,
    classLockHandle: 'CH',
    messageLockHandle: 'MH',
  };
}

function handler(classXml = CLASS_XML) {
  const { conn, calls } = recorder(classXml);
  const m = new AdtMessageClassMessage(conn, {
    logger: noopLogger,
    results: messageDocuments,
  });
  return { m, calls };
}

describe('AdtMessageClassMessage', () => {
  it('reads the class document the message lives in', async () => {
    const { m } = handler();
    // There is no resource for one message: it is read through its class's
    // document, so that document is what comes back.
    const document = expectResult(
      await m.read({ className: 'ZT', msgno: '001' }),
      'read message 001',
    );
    assertContainsEqual(
      parseMessageClass(document).messages,
      objectContaining({ msgno: '001', msgtext: 'T1' }),
    );
  });

  it('update is one PUT of the full class, under both handles', async () => {
    const { m, calls } = handler();
    await m.update({ className: 'ZT', msgno: '001', msgtext: 'NEW' }, under(m));
    assertLength(calls, 1);
    const [put] = calls;
    assert.equal(put.method, 'PUT');
    assertContains(put.url, 'lockHandle=CH');
    assertContains(String(put.data), 'mc:msgtext="NEW"');
    assertContains(String(put.data), 'mc:lockhandle="MH"');
    assertContains(String(put.data), 'mc:msgno="002"');
  });

  it('appends &corrNr= on the class PUT when transportRequest is set', async () => {
    const { m, calls } = handler();
    await m.update(
      {
        className: 'ZT',
        msgno: '001',
        msgtext: 'NEW',
        transportRequest: 'DEVK900001',
      },
      under(m),
    );
    assertContains(calls[0].url, '&corrNr=DEVK900001');
  });

  it('a removal appends &corrNr= too', async () => {
    const { m, calls } = handler();
    await m.update(
      {
        className: 'ZT',
        msgno: '001',
        transportRequest: 'DEVK900001',
        removeMessage: true,
      },
      under(m),
    );
    assertContains(calls[0].url, '&corrNr=DEVK900001');
  });

  it('a removal puts the message in <mc:deletedmessages> with its handle, keeps the others, and sends no DELETE', async () => {
    const { m, calls } = handler();
    await m.update(
      { className: 'ZT', msgno: '001', removeMessage: true },
      under(m),
    );
    assertLength(calls, 1);
    const body = String(calls[0].data);
    assertMatch(body, /<mc:deletedmessages[^>]*mc:msgno="001"/);
    assertMatch(body, /<mc:deletedmessages[^>]*mc:lockhandle="MH"/);
    assertMatch(body, /<mc:messages[^>]*mc:msgno="002"/);
    assertNotMatch(body, /<mc:deletedmessages[^>]*mc:msgno="002"/);
    assert.equal(
      calls.some((c) => c.method === 'DELETE'),
      false,
    );
  });

  it('carries no method for what a single message cannot do', () => {
    const { m } = handler();
    for (const name of [
      'create',
      'delete',
      'validate',
      'activate',
      'check',
      'readTransport',
      'lock',
      'unlock',
      'getVersions',
      'getVersionSource',
    ]) {
      assert.equal(name in m, false);
    }
  });

  it('an upsert with selfExplanatory and description writes both', async () => {
    const { m, calls } = handler();
    await m.update(
      {
        className: 'ZT',
        msgno: '001',
        msgtext: 'NEW',
        selfExplanatory: true,
        description: 'X',
      },
      under(m),
    );
    const body = String(calls[0].data);
    assertContains(body, 'mc:selfexplainatory="true"');
    assertContains(body, 'adtcore:description="X"');
  });

  it('keeps an existing selfExplanatory and description it is not told to change', async () => {
    const { m, calls } = handler(CLASS_XML_WITH_FLAGS);
    await m.update(
      { className: 'ZT', msgno: '001', msgtext: 'UPDATED' },
      under(m, CLASS_XML_WITH_FLAGS),
    );
    const body = String(calls[0].data);
    assertContains(body, 'mc:msgtext="UPDATED"');
    assertContains(body, 'mc:selfexplainatory="true"');
    assertContains(body, 'adtcore:description="D1"');
  });

  it('adds a new message with its fields', async () => {
    const { m, calls } = handler();
    await m.update(
      {
        className: 'ZT',
        msgno: '003',
        msgtext: 'BRAND NEW',
        selfExplanatory: false,
        description: 'New message desc',
      },
      under(m),
    );
    const body = String(calls[0].data);
    assertContains(body, 'mc:msgno="003"');
    assertContains(body, 'mc:selfexplainatory="false"');
    assertContains(body, 'adtcore:description="New message desc"');
  });
});

describe('the lock members carry the caller deadline (#333 review)', () => {
  const address = { className: 'ZT', msgno: '001' };
  each(it, ['lockMessage', 'lockClassForMessage', 'unlockMessages'] as const)(
    '%s sends options.timeout on its request, and 0 (no deadline) without it',
    async (member) => {
      const timed = handler();
      await timed.m[member](address, { timeout: 1234 });
      assertEqual(
        timed.calls.map((c) => c.timeout),
        [1234],
      );
      const untimed = handler();
      await untimed.m[member](address);
      assertEqual(
        untimed.calls.map((c) => c.timeout),
        [0],
      );
    },
  );
});

describe('a removal is read by the deleted strategy (#333 review)', () => {
  it('answers deleted for a removal and written for an upsert', async () => {
    // The old `delete` read the PUT with `written` and cast it to the deleted
    // type (oldMessageChain.json, "remove none": "W"); the value is now
    // `deleted`'s.
    const { conn } = recorder();
    const m = new AdtMessageClassMessage(conn, {
      logger: noopLogger,
      results: { ...messageDocuments, written: () => 'W', deleted: () => 'D' },
    });
    const removed = await m.update(
      { className: 'ZT', msgno: '001', removeMessage: true },
      under(m),
    );
    const written = await m.update(
      { className: 'ZT', msgno: '001', msgtext: 'x' },
      under(m),
    );
    assert.equal(removed.ok && removed.getResult().value, 'D');
    assert.equal(written.ok && written.getResult().value, 'W');
  });
});
