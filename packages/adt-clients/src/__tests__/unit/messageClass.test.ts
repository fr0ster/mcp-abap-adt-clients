import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { parseMessageClass } from '../../core/messageClass';
import { AdtMessageClass } from '../../core/messageClass/AdtMessageClass';
import { messageClassDocuments } from '../../core/messageClass/types';
import { noopLogger } from '../../utils/noopLogger';
import { headersOf } from '../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertNotContains,
} from '../helpers/assertions';
import { expectFailure, expectResult } from '../helpers/contract';

const CLASS_XML = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N" adtcore:description="D"><adtcore:packageRef adtcore:name="ZP"/></mc:messageClass>`;
const CLASS_XML_WITH_MSG = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N" adtcore:description="OLD"><adtcore:packageRef adtcore:name="ZP"/><mc:messages mc:msgno="001" mc:msgtext="Hello"/></mc:messageClass>`;
const LOCK_XML = `<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>LH</LOCK_HANDLE></DATA></asx:values></asx:abap>`;

// ---------- helpers ----------

interface Recorded {
  url: string;
  method: string;
  data?: unknown;
}

function recorder(
  handler: (call: Recorded, index: number) => Promise<IAdtWireResponse>,
): { conn: IAbapConnection; calls: Recorded[]; sessionTypes: string[] } {
  const calls: Recorded[] = [];
  const sessionTypes: string[] = [];
  const conn: IAbapConnection = {
    makeAdtRequest: async (o: any) => {
      const rec: Recorded = { url: o.url, method: o.method, data: o.data };
      calls.push(rec);
      return handler(rec, calls.length - 1);
    },
    setSessionType: (t: string) => {
      sessionTypes.push(t);
    },
  } as unknown as IAbapConnection;
  return { conn, calls, sessionTypes };
}

function conn(handler: (o: any) => Promise<IAdtWireResponse>): IAbapConnection {
  return {
    makeAdtRequest: handler,
    setSessionType: () => {},
  } as unknown as IAbapConnection;
}

/**
 * A deletion-check answer shaped like the real one.
 *
 * `data: ''` used to be enough because the verdict was discarded. Now that it
 * is read, an empty body means "the server did not approve", which is the
 * correct reading — so the mock has to answer the way ADT does.
 */
const deletionApproved = (name = 'ZT') =>
  `<?xml version="1.0" encoding="UTF-8"?><del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">` +
  `<del:object xmlns:adtcore="http://www.sap.com/adt/core" del:externalStrongReferences="0" ` +
  `del:externalWeakReferences="0" del:isDeletable="true" adtcore:name="${name}" adtcore:type="MSAG/N">` +
  `<del:message del:priority="0" del:type="S"><del:text/></del:message>` +
  `</del:object></del:checkResponse>`;

// ---------- tests ----------

describe('AdtMessageClass', () => {
  it('create POSTs the shell to /messageclass', async () => {
    let seen: any;
    const mc = new AdtMessageClass(
      conn(async (o) => {
        seen = o;
        return { data: '', status: 201, headers: {} } as IAdtWireResponse;
      }),
      { logger: noopLogger, results: messageClassDocuments },
    );
    await mc.create(
      { name: 'ZT', description: 'D', packageName: 'ZP' },
      { headers: headersOf(mc, 'create') },
    );
    assertContains(seen.url, '/sap/bc/adt/messageclass');
    assert.equal(seen.method, 'POST');
    assertContains(String(seen.data), 'adtcore:type="MSAG/N"');
  });

  it('create adds ?corrNr= when transportRequest is set; omits it otherwise', async () => {
    let seen: any;
    const make = () =>
      new AdtMessageClass(
        conn(async (o) => {
          seen = o;
          return { data: '', status: 201, headers: {} } as IAdtWireResponse;
        }),
        { logger: noopLogger, results: messageClassDocuments },
      );
    await make().create(
      {
        name: 'ZT',
        description: 'D',
        packageName: 'ZP',
        transportRequest: 'DEVK900001',
      },
      { headers: headersOf(make(), 'create') },
    );
    assert.equal(seen.url, '/sap/bc/adt/messageclass?corrNr=DEVK900001');

    await make().create(
      { name: 'ZT', description: 'D', packageName: 'ZP' },
      { headers: headersOf(make(), 'create') },
    );
    assertNotContains(seen.url, 'corrNr');
  });

  it('delete emits <del:transportNumber> with the transportRequest', async () => {
    const { conn: c, calls } = recorder(
      async (rec) =>
        ({
          data:
            rec.url === '/sap/bc/adt/deletion/check' ? deletionApproved() : '',
          status: 200,
          headers: {},
        }) as IAdtWireResponse,
    );
    await new AdtMessageClass(c, {
      logger: noopLogger,
      results: messageClassDocuments,
    }).delete(
      {
        name: 'ZT',
        transportRequest: 'DEVK900001',
      },
      {
        headers: headersOf(
          new AdtMessageClass(c, {
            logger: noopLogger,
            results: messageClassDocuments,
          }),
          'delete',
        ),
      },
    );
    const del = calls.find((x) => x.url === '/sap/bc/adt/deletion/delete');
    assertContains(
      String(del?.data),
      '<del:transportNumber>DEVK900001</del:transportNumber>',
    );
  });

  it('update carries the handle and the transport it was given', async () => {
    const { conn: c, calls } = recorder(
      async () => ({ data: '', status: 200, headers: {} }) as IAdtWireResponse,
    );
    await new AdtMessageClass(c, {
      logger: noopLogger,
      results: messageClassDocuments,
    }).updateMetadata(
      { name: 'ZT', transportRequest: 'DEVK900001' },
      {
        headers: headersOf(
          new AdtMessageClass(c, {
            logger: noopLogger,
            results: messageClassDocuments,
          }),
          'updateMetadata',
        ),
        source: CLASS_XML_WITH_MSG,
        lockHandle: 'LOCK_HANDLE_42',
      },
    );
    const put = calls.find((x) => x.method === 'PUT');
    assertContains(put?.url, 'lockHandle=LOCK_HANDLE_42');
    assertContains(put?.url, '&corrNr=DEVK900001');
  });

  it('validate POSTs to /messageclass/validation with objname + description', async () => {
    let seen: any;
    const mc = new AdtMessageClass(
      conn(async (o) => {
        seen = o;
        return { data: '', status: 200, headers: {} } as IAdtWireResponse;
      }),
      { logger: noopLogger, results: messageClassDocuments },
    );
    await mc.validate({ name: 'ZT', description: 'Desc' });
    assert.equal(seen.method, 'POST');
    assertContains(seen.url, '/sap/bc/adt/messageclass/validation');
    assertContains(seen.url, 'objname=ZT');
    assertContains(seen.url, 'description=Desc');
  });

  it('create POST body carries no language when none is given', async () => {
    let seen: any;
    const mc = new AdtMessageClass(
      conn(async (o) => {
        seen = o;
        return { data: '', status: 201, headers: {} } as IAdtWireResponse;
      }),
      { logger: noopLogger, results: messageClassDocuments },
    );
    await mc.create(
      { name: 'ZT', description: 'D', packageName: 'ZP' },
      { headers: headersOf(mc, 'create') },
    );
    // Neither attribute and no header: SAP takes the logon language
    // (fr0ster/mcp-abap-adt#348).
    assertNotContains(String(seen.data), 'adtcore:language=');
    assertNotContains(String(seen.data), 'adtcore:masterLanguage=');
    assert.equal(seen.headers['sap-language'], undefined);
  });

  it('create POST body uses the masterLanguage from config when provided', async () => {
    let seen: any;
    const mc = new AdtMessageClass(
      conn(async (o) => {
        seen = o;
        return { data: '', status: 201, headers: {} } as IAdtWireResponse;
      }),
      { logger: noopLogger, results: messageClassDocuments },
    );
    await mc.create(
      {
        name: 'ZT',
        description: 'D',
        packageName: 'ZP',
        masterLanguage: 'DE',
      },
      { headers: headersOf(mc, 'create') },
    );
    assertContains(String(seen.data), 'adtcore:language="DE"');
    assertContains(String(seen.data), 'adtcore:masterLanguage="DE"');
  });

  it('create falls back to systemContext.masterLanguage when config omits it', async () => {
    let seen: any;
    const mc = new AdtMessageClass(
      conn(async (o) => {
        seen = o;
        return { data: '', status: 201, headers: {} } as IAdtWireResponse;
      }),
      {
        logger: noopLogger,
        systemContext: { masterLanguage: 'DE' },
        results: messageClassDocuments,
      },
    );
    await mc.create(
      { name: 'ZT', description: 'D', packageName: 'ZP' },
      { headers: headersOf(mc, 'create') },
    );
    assertContains(String(seen.data), 'adtcore:language="DE"');
    assertContains(String(seen.data), 'adtcore:masterLanguage="DE"');
  });

  it('read GETs /messageclass/{name} and parses', async () => {
    const mc = new AdtMessageClass(
      conn(
        async () =>
          ({ data: CLASS_XML, status: 200, headers: {} }) as IAdtWireResponse,
      ),
      { logger: noopLogger, results: messageClassDocuments },
    );
    // The document, as it arrived. `parseMessageClass` is the reading beside
    // it — the member answers the class, not a shape chosen for the caller.
    const document = expectResult(
      await mc.readMetadata({ name: 'ZT' }),
      'read',
    );
    assert.equal(parseMessageClass(String(document)).name, 'ZT');
  });

  it('carries no method for what a message class cannot do', () => {
    // These threw ADT_UNSUPPORTED_OPERATION until they were deleted: a message
    // class is not activated, has no syntax check, no version history, and
    // travels in its package's transport rather than carrying one of its own.
    const mc = new AdtMessageClass(
      conn(async () => ({}) as IAdtWireResponse),
      { logger: noopLogger, results: messageClassDocuments },
    );
    for (const name of [
      'activate',
      'check',
      'getVersions',
      'getVersionSource',
      'readTransport',
    ]) {
      assert.equal(name in mc, false);
    }
  });

  it('update is one PUT whose body is the document the caller passed', async () => {
    const {
      conn: c,
      calls,
      sessionTypes,
    } = recorder(
      async () => ({ data: '', status: 200, headers: {} }) as IAdtWireResponse,
    );

    const mc = new AdtMessageClass(c, {
      logger: noopLogger,
      results: messageClassDocuments,
    });
    // The caller built this document — here the class with a new description
    // and its message kept. Until 23.0.0 the member read the class itself and
    // patched `config.description` into it; that read is the caller's now.
    const document = CLASS_XML_WITH_MSG.replace('"OLD"', '"NEW"');
    await mc.updateMetadata(
      { name: 'ZT' },
      {
        headers: headersOf(mc, 'updateMetadata'),
        source: document,
        lockHandle: 'LOCK_HANDLE_42',
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assertContains(calls[0].url, '/sap/bc/adt/messageclass/zt');
    assertContains(calls[0].url, 'lockHandle=LOCK_HANDLE_42');
    // Sent as given, byte for byte: nothing here rebuilds it.
    assert.equal(calls[0].data, document);

    // No lock, no unlock, and the session untouched: the window is the
    // consumer's to open, and it is the consumer that holds the handle above.
    assert.equal(
      calls.some((x) => String(x.url).includes('_action=')),
      false,
    );
    assertEqual(sessionTypes, []);
  });

  it('checkDeletion asks the deletion service, and delete deletes', async () => {
    const { conn: c, calls } = recorder(
      async (rec) =>
        ({
          data:
            rec.url === '/sap/bc/adt/deletion/check' ? deletionApproved() : '',
          status: 200,
          headers: {},
        }) as IAdtWireResponse,
    );

    const mc = new AdtMessageClass(c, {
      logger: noopLogger,
      results: messageClassDocuments,
    });

    // Two members, one request each. Whether to ask before deleting is the
    // consumer's call, and it can read the answer to it.
    await mc.checkDeletion(
      { name: 'ZT' },
      { headers: headersOf(mc, 'checkDeletion') },
    );
    assertLength(calls, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].url, '/sap/bc/adt/deletion/check');
    assertContains(
      String(calls[0].data),
      'adtcore:uri="/sap/bc/adt/messageclass/zt"',
    );

    await mc.delete({ name: 'ZT' }, { headers: headersOf(mc, 'delete') });
    assertLength(calls, 2);
    // The deletion service, not a direct DELETE on the object.
    assert.equal(calls[1].method, 'POST');
    assert.equal(calls[1].url, '/sap/bc/adt/deletion/delete');
    assertContains(String(calls[1].data), 'del:deletionRequest');

    assert.equal(
      calls.some((c2) => c2.method === 'DELETE'),
      false,
    );
    assert.equal(
      calls.some((c2) => String(c2.url).includes('_action=LOCK')),
      false,
    );
  });

  it('a refused PUT comes back as the failure it is', async () => {
    const {
      conn: c,
      calls,
      sessionTypes,
    } = recorder(async () => {
      throw Object.assign(new Error('PUT failed'), {
        response: { status: 500 },
      });
    });

    const mc = new AdtMessageClass(c, {
      logger: noopLogger,
      results: messageClassDocuments,
    });
    assertContains(
      expectFailure(
        await mc.updateMetadata(
          { name: 'ZT' },
          {
            headers: headersOf(mc, 'updateMetadata'),
            source: CLASS_XML_WITH_MSG,
            lockHandle: 'LOCK_HANDLE_42',
          },
        ),
        'update whose PUT the server refused',
      ).message,
      'PUT failed',
    );

    // Nothing after it: no unlock this member never made, and no session to
    // put back. The handle is the caller's, and so is releasing it.
    assertLength(calls, 1);
    assertEqual(sessionTypes, []);
  });

  it('lock answers the handle SAP gave, and a handle-less 200 as an empty one', async () => {
    let body = LOCK_XML;
    const mc = new AdtMessageClass(
      conn(
        async () =>
          ({ data: body, status: 200, headers: {} }) as IAdtWireResponse,
      ),
      { logger: noopLogger, results: messageClassDocuments },
    );
    assert.equal(expectResult(await mc.lock({ name: 'ZT' }), 'lock'), 'LH');

    // Until 23.0.0 this threw "Failed to extract lock handle". Whether a 200
    // without a handle is a refusal is the caller's analyse to say.
    body = '<asx:abap xmlns:asx="http://www.sap.com/abapxml"/>';
    assert.equal(expectResult(await mc.lock({ name: 'ZT' }), 'lock'), '');
  });
});
