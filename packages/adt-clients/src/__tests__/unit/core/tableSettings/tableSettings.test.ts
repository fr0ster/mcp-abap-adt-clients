/**
 * `getTableSettings()` over the recorded answers of the table settings
 * research (`corpus/adt/answers/*table-settings*`, 2026-11-19): the read on
 * premise and on the cloud, the write's request and body, and SAP's refusal of
 * a document without a description — each member one request, as sent.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import { readTableSettings, tableSettings } from '@mcp-abap-adt/adt-strategies';
import {
  ADT_NO_FAILURE,
  type ITableSettingsUpdateConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../../clients/AdtClient';
import { AdtClientCloud } from '../../../../clients/AdtClientVariants';
import { tableSettingsDocument } from '../../../../core/tableSettings/document';
import { recogniseFailure } from '../../../../utils/adtResponse';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertCompare,
  assertContains,
  assertEqual,
  assertLength,
  assertNotContains,
  assertRejects,
} from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { sourceDirOf } from '../../../helpers/packagePaths';

const ANSWERS = path.resolve(
  sourceDirOf(__dirname),
  '../../../../../corpus/adt/answers',
);

/** A recorded exchange: the sidecar's status and headers, and its body. */
function recorded(caseStep: string): IAdtWireResponse {
  const sidecar = JSON.parse(
    fs.readFileSync(path.join(ANSWERS, `${caseStep}.json`), 'utf8'),
  );
  return {
    status: sidecar.response.status,
    statusText: sidecar.response.statusText,
    headers: sidecar.response.headers,
    data: fs.readFileSync(
      path.join(ANSWERS, sidecar.response.bodyFile),
      'utf8',
    ),
  } as IAdtWireResponse;
}

/** A connection that answers `answer` and records every request and session switch. */
function recording(answer: IAdtWireResponse) {
  const requests: IAbapRequestOptions[] = [];
  const sessions: string[] = [];
  const connection = {
    setSessionType: (type: string) => sessions.push(type),
    isConnected: () => true,
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      requests.push(options);
      if (answer.status >= 400) {
        // The connector rejects a failed status with the answer attached.
        throw {
          message: `Request failed with status code ${answer.status}`,
          response: answer,
        };
      }
      return answer;
    },
  } as unknown as IAbapConnection;
  return { connection, requests, sessions };
}

const OK = { status: 200, statusText: 'OK', headers: {}, data: '' };

const CHANGED: ITableSettingsUpdateConfig = {
  tableName: 'zmcp_ts_3182',
  description: 'MCP table settings trial',
  transportRequest: 'DEVK900001',
  settings: {
    dataClassCategory: 'APPL1',
    sizeCategory: '1',
    buffering: { allowed: 'X', type: 'G', areaKeyFields: 1 },
    storageType: 'C',
    sharingType: '',
    loadUnit: '',
    translation: {
      value: '',
      isVisible: false,
      isEditable: false,
      granularity: '2',
    },
    loggingEnabled: true,
  },
};

each(describe, [
  ['s4-2025', 'sflight', 'APPL1'],
  ['abap-cloud', 'z0001flight', 'APPL0'],
])('the settings read (%s)', (release, table, dataClass) => {
  it('GETs /ddic/db/settings/{name} with the v2 Accept and answers the document as it arrived', async () => {
    const answer = recorded(`read-table-settings-${release}--01-settings`);
    const { connection, requests } = recording(answer);
    const read = await new AdtClient(connection)
      .getTableSettings()
      .readMetadata({ tableName: table.toUpperCase() });

    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, `/sap/bc/adt/ddic/db/settings/${table}`);
    assert.equal(
      requests[0]?.headers?.Accept,
      'application/vnd.sap.adt.table.settings.v2+xml',
    );
    assert.equal(read.ok, true);
    assert.equal(read.ok && read.getResult().value, answer.data);
    assertContains(
      answer.data,
      `<ts:dataClassCategory>${dataClass}</ts:dataClassCategory>`,
    );
  });
});

describe('the cloud read', () => {
  it('carries ts:isWritableByAMDP, which only a read returns', () => {
    assertContains(
      String(recorded('read-table-settings-abap-cloud--01-settings').data),
      '<ts:isWritableByAMDP>false</ts:isWritableByAMDP>',
    );
  });
});

describe('the settings write', () => {
  it('PUTs the settings with lockHandle and corrNr, the v2 content type and every setting', async () => {
    const { connection, requests } = recording(
      recorded('write-table-settings-s4-2025--01-update'),
    );
    const settings = new AdtClient(connection).getTableSettings();
    const headers = headersOf(settings, 'updateMetadata');
    const written = await settings.updateMetadata(CHANGED, {
      headers,
      lockHandle: 'LH/1',
    });

    assert.equal(written.ok, true);
    assertLength(requests, 1);
    const [put] = requests;
    assert.equal(put?.method, 'PUT');
    assert.equal(
      put?.url,
      '/sap/bc/adt/ddic/db/settings/zmcp_ts_3182?lockHandle=LH%2F1&corrNr=DEVK900001',
    );
    assert.equal(
      put?.headers?.['Content-Type'],
      'application/vnd.sap.adt.table.settings.v2+xml; charset=utf-8',
    );
    assert.equal(
      put?.headers?.Accept,
      'application/vnd.sap.adt.table.settings.v2+xml',
    );
    assert.equal(put?.data, tableSettingsDocument(CHANGED));
  });

  it('sends no corrNr without a transport request', async () => {
    const { connection, requests } = recording(OK);
    const settings = new AdtClient(connection).getTableSettings();
    await settings.updateMetadata(
      { ...CHANGED, transportRequest: undefined },
      { headers: headersOf(settings, 'updateMetadata'), lockHandle: 'LH' },
    );
    assert.equal(
      requests[0]?.url,
      '/sap/bc/adt/ddic/db/settings/zmcp_ts_3182?lockHandle=LH',
    );
  });

  it('sends If-Match when the caller gives the read ETag, the charset dropped as the ETag of SAP requires', async () => {
    const { connection, requests } = recording(OK);
    const settings = new AdtClient(connection).getTableSettings();
    await settings.updateMetadata(CHANGED, {
      headers: headersOf(settings, 'updateMetadata'),
      lockHandle: 'LH',
      ifMatch: 'ETAG-1',
    });
    assert.equal(requests[0]?.headers?.['If-Match'], 'ETAG-1');
    assert.equal(
      requests[0]?.headers?.['Content-Type'],
      // The settings' ETag carries the media type without the charset: a
      // guarded PUT with `; charset=utf-8` is refused 412 SADT_RESOURCE/043,
      // without it accepted (measured on premise and on the cloud, 2026-11-19).
      'application/vnd.sap.adt.table.settings.v2+xml',
    );
  });

  it("propagates SAP's 400 SWB_TOOL 019 as a failure, its answer kept, after sending the description it was given", async () => {
    // The recorded 400 answered a document carrying no adtcore:description at
    // all (the fixture's sidecar says so); the contract requires one, so the
    // write sends what it is given — here an empty one — and SAP's answer is
    // passed on as the failure.
    const answer = recorded(
      'refusal-table-settings-no-description-s4-2025--01-update',
    );
    const { connection, requests } = recording(answer);
    const settings = new AdtClient(connection).getTableSettings();
    const written = await settings.updateMetadata(
      { ...CHANGED, description: '' },
      { headers: headersOf(settings, 'updateMetadata'), lockHandle: 'LH' },
    );
    assertLength(requests, 1);
    assert.equal(
      requests[0]?.data,
      tableSettingsDocument({ ...CHANGED, description: '' }),
    );
    assertContains(String(requests[0]?.data), 'adtcore:description=""');
    assert.equal(written.ok, false);
    const failure = !written.ok ? written.getError() : undefined;
    assert.equal(failure?.response?.status, 400);
    assertContains(
      String(failure?.response?.data),
      'The description is missing',
    );
  });
});

describe('the settings document', () => {
  const body = tableSettingsDocument(CHANGED);

  it('names the table and carries its description', () => {
    assertContains(body, 'adtcore:name="ZMCP_TS_3182"');
    assertContains(body, 'adtcore:type="TABL/DTT"');
    assertContains(body, 'adtcore:description="MCP table settings trial"');
  });

  it("writes every setting, in the transformation's order", () => {
    const order = [
      '<ts:dataClassCategory>APPL1</ts:dataClassCategory>',
      '<ts:sizeCategory>1</ts:sizeCategory>',
      '<ts:buffering><ts:allowed>X</ts:allowed><ts:type>G</ts:type><ts:areaKeyFields>1</ts:areaKeyFields></ts:buffering>',
      '<ts:storageType>C</ts:storageType>',
      '<ts:sharingType/>',
      '<ts:loadUnit/>',
      '<ts:translation ts:value="" ts:isVisible="false" ts:isEditable="false" ts:granularity="2"/>',
      '<ts:loggingEnabled>true</ts:loggingEnabled>',
    ];
    let at = -1;
    for (const part of order) {
      const next = body.indexOf(part);
      assertCompare(next, '>', at);
      at = next;
    }
  });

  it('writes ts:isWritableByAMDP last when the settings carry it (the cloud), and not otherwise', () => {
    // The cloud's move_adt_to_ddv writes allowed_for_amdp_write from the
    // document (Code, cloud); a PUT without it read back false (measured).
    const cloud = tableSettingsDocument({
      ...CHANGED,
      settings: { ...CHANGED.settings, isWritableByAMDP: true },
    });
    assertContains(
      cloud,
      '<ts:loggingEnabled>true</ts:loggingEnabled><ts:isWritableByAMDP>true</ts:isWritableByAMDP></ts:tableSettings>',
    );
    assertNotContains(body, 'isWritableByAMDP');
  });

  it('escapes the description and the codes', () => {
    const escaped = tableSettingsDocument({
      ...CHANGED,
      description: 'A & "B" <C>',
      settings: { ...CHANGED.settings, storageType: '<&>' },
    });
    assertContains(
      escaped,
      'adtcore:description="A &amp; &quot;B&quot; &lt;C&gt;"',
    );
    assertContains(escaped, '<ts:storageType>&lt;&amp;&gt;</ts:storageType>');
  });
});

describe('the settings lock', () => {
  it('LOCKs stateful with accessMode=MODIFY and UNLOCKs stateful with the handle', async () => {
    const { connection, requests, sessions } = recording({
      ...OK,
      data: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>LH/1</LOCK_HANDLE></DATA></asx:values></asx:abap>',
    });
    const settings = new AdtClient(connection).getTableSettings();
    const locked = await settings.lock({ tableName: 'ZMCP_TS_3182' });
    assert.equal(locked.ok && locked.getResult().value, 'LH/1');
    await settings.unlock({ tableName: 'ZMCP_TS_3182' }, 'LH/1');

    assertEqual(
      requests.map((r) => [r.method, r.url]),
      [
        [
          'POST',
          '/sap/bc/adt/ddic/db/settings/zmcp_ts_3182?_action=LOCK&accessMode=MODIFY',
        ],
        [
          'POST',
          '/sap/bc/adt/ddic/db/settings/zmcp_ts_3182?_action=UNLOCK&lockHandle=LH%2F1',
        ],
      ],
    );
    assertEqual(sessions, ['stateful', 'stateless', 'stateful', 'stateless']);
  });
});

/** A connection answering each request in turn; a status of 400 or more rejects. */
function sequence(answers: IAdtWireResponse[]) {
  const requests: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: () => {},
    isConnected: () => true,
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      requests.push(options);
      const answer = answers.shift() ?? OK;
      if (answer.status >= 400) {
        throw {
          message: `Request failed with status code ${answer.status}`,
          response: answer,
        };
      }
      return answer;
    },
  } as unknown as IAbapConnection;
  return { connection, requests };
}

const LOCKED = {
  ...OK,
  data: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>LH/1</LOCK_HANDLE></DATA></asx:values></asx:abap>',
};
const REFUSED = {
  status: 500,
  statusText: 'Internal Server Error',
  headers: {},
  data: '',
};

describe('a read written back', () => {
  it('round-trips character references and edge spaces value for value, escaped once', () => {
    const xml = String(
      recorded('read-table-settings-s4-2025--01-settings').data,
    )
      .replace(
        'adtcore:description="Flight"',
        'adtcore:description=" Caf&#xE9; &amp; &lt;x&gt; "',
      )
      .replace('ts:value=""', 'ts:value="  Caf&#xE9; "');
    const read = readTableSettings(xml);
    assert.equal(read.description, ' Caf\u00e9 & <x> ');
    assert.equal(read.settings.translation.value, '  Caf\u00e9 ');
    const { isWritableByAMDP: _readOnly, ...asRead } = read.settings;
    const body = tableSettingsDocument({
      tableName: read.name,
      description: read.description,
      settings: asRead,
    });
    assertContains(body, 'adtcore:description=" Caf\u00e9 &amp; &lt;x&gt; "');
    assertContains(body, 'ts:value="  Caf\u00e9 "');
    const again = readTableSettings(
      body.replace(
        'adtcore:type="TABL/DTT"',
        'adtcore:type="TABL/DTT" adtcore:version="inactive"',
      ),
    );
    assert.equal(again.description, read.description);
    assertEqual(again.settings, asRead);
  });

  each(it, ['s4-2025', 'abap-cloud'])(
    'carries every setting as read, the translation with its four attributes (%s)',
    (release) => {
      const answer = recorded(`read-table-settings-${release}--01-settings`);
      const read = tableSettings(answer);
      const { isWritableByAMDP: _readOnly, ...asRead } = read.settings;
      const body = tableSettingsDocument({
        tableName: read.name,
        description: read.description,
        settings: asRead,
      });
      assertContains(
        body,
        '<ts:translation ts:value="" ts:isVisible="false" ts:isEditable="false" ts:granularity="2"/>',
      );
      // Every setting the read held, but what only a read returns, is written:
      // the document read back with the read's own version gives the same.
      const withVersion = body.replace(
        'adtcore:type="TABL/DTT"',
        `adtcore:type="TABL/DTT" adtcore:version="${read.version}"`,
      );
      assertEqual(readTableSettings(withVersion).settings, asRead);
      assertNotContains(body, 'isWritableByAMDP');
    },
  );
});

describe("the settings lock in the client's registry", () => {
  it('keeps the lock when the UNLOCK failed on the wire, even when an analyser calls it ok, and unlockAll() retries it', async () => {
    const { connection, requests } = sequence([LOCKED, REFUSED, OK]);
    const client = new AdtClient(connection);
    const settings = client.getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    const unlocked = await settings.unlock({ tableName: 'ZT' }, 'LH/1', {
      analyse: () => ADT_NO_FAILURE,
    });
    assert.equal(unlocked.ok, true);
    assertEqual(client.pendingLocks, ['TableSettings/ZT']);
    assertEqual(await client.unlockAll(), []);
    assertEqual(client.pendingLocks, []);
    assertEqual(
      requests.map((r) => r.url),
      [
        '/sap/bc/adt/ddic/db/settings/zt?_action=LOCK&accessMode=MODIFY',
        '/sap/bc/adt/ddic/db/settings/zt?_action=UNLOCK&lockHandle=LH%2F1',
        '/sap/bc/adt/ddic/db/settings/zt?_action=UNLOCK&lockHandle=LH%2F1',
      ],
    );
  });

  it('keeps the lock when UNLOCK fails, so unlockAll() can try again', async () => {
    const { connection } = sequence([LOCKED, REFUSED]);
    const client = new AdtClient(connection);
    const settings = client.getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    const unlocked = await settings.unlock({ tableName: 'ZT' }, 'LH/1');
    assert.equal(unlocked.ok, false);
    assertEqual(client.pendingLocks, ['TableSettings/ZT']);
  });

  it('drops the lock after a successful UNLOCK', async () => {
    const { connection } = sequence([LOCKED, OK]);
    const client = new AdtClient(connection);
    const settings = client.getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    const unlocked = await settings.unlock({ tableName: 'ZT' }, 'LH/1');
    assert.equal(unlocked.ok, true);
    assertEqual(client.pendingLocks, []);
  });
});

describe('the registry follows the wire, not analyse', () => {
  // A LOCK SAP granted is success whatever the analyser would say: SAP
  // builds the handle only from an enqueue entry it holds (ERRATA, "A lock
  // handle means SAP holds the lock"), so the analyser is not asked.
  it('answers a 200 with a handle as success, the analyser not asked, so unlockAll() releases it', async () => {
    const { connection, requests } = sequence([LOCKED, OK]);
    const client = new AdtClient(connection);
    const locked = await client.getTableSettings().lock(
      { tableName: 'ZT' },
      {
        analyse: () => ({ origin: 'refusal', message: 'the caller says no' }),
      },
    );
    assert.equal(locked.ok, true);
    assertEqual(client.pendingLocks, ['TableSettings/ZT']);
    assertEqual(await client.unlockAll(), []);
    assertEqual(client.pendingLocks, []);
    assert.equal(
      requests.map((r) => r.url)[1],
      '/sap/bc/adt/ddic/db/settings/zt?_action=UNLOCK&lockHandle=LH%2F1',
    );
  });

  it('keeps the lock when the UNLOCK resolved 403, and unlockAll() retries it', async () => {
    const resolved403 = { ...REFUSED, status: 403, statusText: 'Forbidden' };
    const requests: IAbapRequestOptions[] = [];
    const answers = [LOCKED, resolved403, OK];
    const connection = {
      setSessionType: () => {},
      isConnected: () => true,
      // A connection that resolves every status, the failed ones included.
      makeAdtRequest: async (options: IAbapRequestOptions) => {
        requests.push(options);
        return answers.shift() ?? OK;
      },
    } as unknown as IAbapConnection;
    const client = new AdtClient(connection);
    const settings = client.getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    await settings.unlock({ tableName: 'ZT' }, 'LH/1');
    assertEqual(client.pendingLocks, ['TableSettings/ZT']);
    assertEqual(await client.unlockAll(), []);
    assertEqual(client.pendingLocks, []);
    assertLength(requests, 3);
  });
});

/** A connection that resolves every answer, refusals included. */
function resolving(answers: IAdtWireResponse[]) {
  const requests: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: () => {},
    isConnected: () => true,
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      requests.push(options);
      return answers.shift() ?? OK;
    },
  } as unknown as IAbapConnection;
  return { connection, requests };
}

describe('the default analysis of a refusal a connection resolved', () => {
  it('answers a resolved PUT 412 as a failure', async () => {
    const { connection } = resolving([
      { status: 412, statusText: 'Precondition Failed', headers: {}, data: '' },
    ]);
    const settings = new AdtClient(connection).getTableSettings();
    const written = await settings.updateMetadata(CHANGED, {
      headers: headersOf(settings, 'updateMetadata'),
      lockHandle: 'LH',
      ifMatch: 'E-1',
    });
    assert.equal(written.ok, false);
    assert.equal(!written.ok && written.getError().response?.status, 412);
  });

  it('answers a resolved UNLOCK 403 as a failure', async () => {
    const { connection } = resolving([
      LOCKED,
      { status: 403, statusText: 'Forbidden', headers: {}, data: '' },
    ]);
    const settings = new AdtClient(connection).getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    const unlocked = await settings.unlock({ tableName: 'ZT' }, 'LH/1');
    assert.equal(unlocked.ok, false);
  });
});

describe('the registry is updated before any analyse runs', () => {
  const throwing = () => {
    throw new Error("the caller's analyser threw");
  };

  it('answers a 2xx LOCK with a handle as success without running a throwing analyser, and tracks it', async () => {
    const { connection } = sequence([LOCKED]);
    const client = new AdtClient(connection);
    const locked = await client
      .getTableSettings()
      .lock({ tableName: 'ZT' }, { analyse: throwing });
    assert.equal(locked.ok, true);
    assertEqual(client.pendingLocks, ['TableSettings/ZT']);
  });

  it('untracks a 2xx UNLOCK even when the analyser throws', async () => {
    const { connection } = sequence([LOCKED, OK]);
    const client = new AdtClient(connection);
    const settings = client.getTableSettings();
    await settings.lock({ tableName: 'ZT' });
    await assertRejects(
      settings.unlock({ tableName: 'ZT' }, 'LH/1', { analyse: throwing }),
      'analyser threw',
    );
    assertEqual(client.pendingLocks, []);
  });
});

describe('a lock without a handle', () => {
  it('is a refusal (LOCK_FAILED), its answer kept, and nothing is tracked', async () => {
    const empty = {
      ...OK,
      data: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE/></DATA></asx:values></asx:abap>',
    };
    const { connection } = sequence([empty]);
    const client = new AdtClient(connection);
    const locked = await client.getTableSettings().lock({ tableName: 'ZT' });
    assert.equal(locked.ok, false);
    const failure = !locked.ok ? locked.getError() : undefined;
    assert.equal(failure?.code, 'ADT_LOCK_FAILED');
    assert.equal(failure?.response?.status, 200);
    assert.equal(failure?.response?.data, empty.data);
    assertEqual(client.pendingLocks, []);
  });

  it("a LOCK SAP refused and the connection resolved keeps SAP's classification, not LOCK_FAILED", async () => {
    const refused = recorded('refusal-lock-held-by-other--01-lock');
    const connection = {
      setSessionType: () => undefined,
      isConnected: () => true,
      makeAdtRequest: async () => refused,
    } as unknown as IAbapConnection;
    const client = new AdtClient(connection);
    const locked = await client.getTableSettings().lock({ tableName: 'ZT' });
    assert.equal(locked.ok, false);
    const failure = !locked.ok ? locked.getError() : undefined;
    assert.notEqual(failure?.code, 'ADT_LOCK_FAILED');
    assert.equal(failure?.response?.status, 403);
    // The verdict every member gives a refusal a connection resolved: the
    // one it would have had thrown, with SAP's answer as its response — and,
    // since 49.1.1, the request the trace put on it, as on a thrown one.
    assertEqual(
      failure,
      recogniseFailure({
        message: 'Request failed with status code 403',
        response: failure?.response,
        request: {
          method: 'POST',
          url: '/sap/bc/adt/ddic/db/settings/zt?_action=LOCK&accessMode=MODIFY',
        },
      }),
    );
    assertEqual(client.pendingLocks, []);
  });

  it('is refused by the write before any request: an empty lockHandle never leaves the PUT', async () => {
    const { connection, requests } = sequence([]);
    const settings = new AdtClient(connection).getTableSettings();
    await assertRejects(
      settings.updateMetadata(CHANGED, {
        headers: headersOf(settings, 'updateMetadata'),
        lockHandle: '',
      }),
      'lockHandle',
    );
    assertEqual(requests, []);
  });
});

describe('AdtClient.getTableSettings', () => {
  it('returns a handler whose objectType is TableSettings', () => {
    const { connection } = recording(OK);
    assert.equal(
      new AdtClient(connection).getTableSettings().objectType,
      'TableSettings',
    );
  });
});

describe('the cloud write carries isWritableByAMDP back', () => {
  each(it, [true, false])(
    'a read with isWritableByAMDP %s, written back through updateMetadata, sends the same flag and reads back the same settings',
    async (flag) => {
      const xml = String(
        recorded('read-table-settings-abap-cloud--01-settings').data,
      ).replace(
        '<ts:isWritableByAMDP>false</ts:isWritableByAMDP>',
        `<ts:isWritableByAMDP>${flag}</ts:isWritableByAMDP>`,
      );
      const read = readTableSettings(xml);
      const { isWritableByAMDP } = read.settings;
      assert.equal(isWritableByAMDP, flag);
      if (isWritableByAMDP === undefined) return;
      const { connection, requests } = recording(OK);
      const settings = new AdtClientCloud(connection).getTableSettings();
      await settings.updateMetadata(
        {
          tableName: read.name,
          description: read.description,
          settings: { ...read.settings, isWritableByAMDP },
        },
        { headers: headersOf(settings, 'updateMetadata'), lockHandle: 'LH' },
      );
      const sent = String(requests[0]?.data);
      assertContains(
        sent,
        `<ts:isWritableByAMDP>${flag}</ts:isWritableByAMDP>`,
      );
      const again = readTableSettings(
        sent.replace(
          'adtcore:type="TABL/DTT"',
          `adtcore:type="TABL/DTT" adtcore:version="${read.version}"`,
        ),
      );
      assertEqual(again.settings, read.settings);
    },
  );
});
