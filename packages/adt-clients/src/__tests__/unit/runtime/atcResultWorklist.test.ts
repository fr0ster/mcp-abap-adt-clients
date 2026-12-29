/**
 * A stored ATC result loaded into a worklist: `createWorklist()` without a
 * check variant, `loadResult` (the PUT) and `getObjectSet` send the one
 * request their endpoint takes and answer SAP's document through their slot.
 *
 * The fixtures under `fixtures/atc/` have the shapes measured on SAP_BASIS 816
 * (2026-12-29) — the bare id of the POST, the empty worklist with its one `ALL`
 * set, the worklist after the PUT using its `IMPORTED_RESULT` set, and the `ALL`
 * set read by name holding an object the imported set left out — reduced to
 * one finding per object, with every id, user, package and object replaced.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import type { IResultStrategy } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtRuntimeClient } from '../../../clients/AdtRuntimeClient';
import { atcDocuments } from '../../../runtime/atc/AdtAtc';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { sourceDirOf } from '../../helpers/packagePaths';
import { RecordingConnection } from '../../helpers/recordingConnection';

const fixture = (name: string): string =>
  fs.readFileSync(
    path.join(sourceDirOf(__dirname), '../../fixtures/atc', name),
    'utf8',
  );

const CREATED = fixture('worklist-created-200.txt');
const EMPTY = fixture('worklist-empty-200.xml');
const IMPORTED = fixture('worklist-imported-200.xml');
const ALL = fixture('objectset-all-200.xml');
const WORKLIST_ID = 'E5D0A1B2C3D41FE0A0B0C0D0E0F01234';
const DISPLAY_ID = 'E5D0A1B2C3D41FE0A0B0C0D0E0F0ABCD';
const ALL_SET = '00000000000000000000000000000000';

/** A connection answering each request as SAP did, by method and path. */
class RecordedAtc extends RecordingConnection {
  /** Whether the PUT has happened: the worklist answers differently after. */
  private loaded = false;

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest(options);
    const { method, url } = options;
    const answer = (data: string, headers: Record<string, string> = {}) => ({
      status: 200,
      statusText: 'OK',
      headers,
      data: data as T,
    });
    if (method === 'POST' && url === '/sap/bc/adt/atc/worklists')
      return answer(CREATED, {
        location: `/atc/worklists/worklistId/${WORKLIST_ID}`,
      });
    if (method === 'PUT') {
      this.loaded = true;
      return answer('');
    }
    if (url === `/sap/bc/adt/atc/worklists/${WORKLIST_ID}/${ALL_SET}`)
      return answer(ALL);
    if (url.startsWith(`/sap/bc/adt/atc/worklists/${WORKLIST_ID}?`))
      return answer(this.loaded ? IMPORTED : EMPTY);
    throw new Error(`no recorded answer for ${method} ${url}`);
  }
}

const atcOn = (connection: RecordedAtc) =>
  new AdtRuntimeClient(connection).getAtc();

describe('ATC createWorklist without a check variant', () => {
  for (const [label, call] of [
    ['no argument', (c: RecordedAtc) => atcOn(c).createWorklist()],
    ['undefined', (c: RecordedAtc) => atcOn(c).createWorklist(undefined)],
  ] as const) {
    it(`sends the POST with no query: ${label}`, async () => {
      const connection = new RecordedAtc();
      const answer = await call(connection);
      assertLength(connection.sent, 1);
      assert.equal(connection.sent[0]?.method, 'POST');
      assert.equal(connection.sent[0]?.url, '/sap/bc/adt/atc/worklists');
      assert.equal(connection.sent[0]?.data, '');
      assertEqual(connection.sent[0]?.headers, {
        'Content-Type': 'text/plain',
        Accept: 'text/plain',
      });
      assert.equal(answer.ok, true);
      if (answer.ok) assert.equal(answer.getResult().value, CREATED);
    });
  }

  it('still sends a variant given, an empty one as given', async () => {
    const connection = new RecordingConnection();
    const atc = new AdtRuntimeClient(connection).getAtc();
    await atc.createWorklist('Z VAR');
    await atc.createWorklist('');
    assertEqual(
      connection.sent.map((s) => s.url),
      [
        '/sap/bc/adt/atc/worklists?checkVariant=Z%20VAR',
        '/sap/bc/adt/atc/worklists?checkVariant=',
      ],
    );
  });
});

describe('ATC loadResult', () => {
  it('sends one PUT with no body, both ids in the path', async () => {
    const connection = new RecordedAtc();
    const answer = await atcOn(connection).loadResult(WORKLIST_ID, DISPLAY_ID);
    assertLength(connection.sent, 1);
    assert.equal(connection.sent[0]?.method, 'PUT');
    assert.equal(
      connection.sent[0]?.url,
      `/sap/bc/adt/atc/result/worklist/${WORKLIST_ID}/${DISPLAY_ID}`,
    );
    assert.equal(connection.sent[0]?.data, undefined);
    assertEqual(connection.sent[0]?.headers, { Accept: '*/*' });
    // SAP's answer is an empty body, for an unknown display id too.
    assert.equal(answer.ok, true);
    if (answer.ok) assert.equal(answer.getResult().value, '');
  });

  it('encodes the ids, and sends contactPerson only when given', async () => {
    const connection = new RecordingConnection();
    const atc = new AdtRuntimeClient(connection).getAtc();
    await atc.loadResult('W/1', 'D 2', { contactPerson: 'SAP USER' });
    await atc.loadResult('W', 'D', {});
    assertEqual(
      connection.sent.map((s) => s.url),
      [
        '/sap/bc/adt/atc/result/worklist/W%2F1/D%202?contactPerson=SAP%20USER',
        '/sap/bc/adt/atc/result/worklist/W/D',
      ],
    );
  });
});

describe('ATC getObjectSet', () => {
  it('sends one GET of the set by name, with the worklist Accept', async () => {
    const connection = new RecordedAtc();
    const answer = await atcOn(connection).getObjectSet(WORKLIST_ID, ALL_SET);
    assertLength(connection.sent, 1);
    assert.equal(connection.sent[0]?.method, 'GET');
    assert.equal(
      connection.sent[0]?.url,
      `/sap/bc/adt/atc/worklists/${WORKLIST_ID}/${ALL_SET}`,
    );
    assertEqual(connection.sent[0]?.headers, {
      Accept:
        'application/atc.worklist.v1+xml, application/vnd.sap.atc.worklist.v1+xml',
    });
    assert.equal(answer.ok, true);
    if (answer.ok) assert.equal(answer.getResult().value, ALL);
  });

  it('encodes both names', async () => {
    const connection = new RecordingConnection();
    await new AdtRuntimeClient(connection).getAtc().getObjectSet('W/1', 'S 2');
    assert.equal(
      connection.sent[0]?.url,
      '/sap/bc/adt/atc/worklists/W%2F1/S%202',
    );
  });
});

describe('ATC result into a worklist, the sequence a caller runs', () => {
  it('creates, loads, reads the worklist and its ALL set: four requests', async () => {
    const connection = new RecordedAtc();
    const atc = atcOn(connection);
    const created = await atc.createWorklist();
    if (!created.ok) throw new Error('expected a worklist');
    const worklistId = String(created.getResult().value).trim();
    assert.equal(worklistId, WORKLIST_ID);

    const before = await atc.getFindings(worklistId);
    await atc.loadResult(worklistId, DISPLAY_ID);
    const after = await atc.getFindings(worklistId);
    const all = await atc.getObjectSet(worklistId, ALL_SET);

    assertEqual(
      connection.sent.map((s) => `${s.method} ${s.url}`),
      [
        'POST /sap/bc/adt/atc/worklists',
        `GET /sap/bc/adt/atc/worklists/${WORKLIST_ID}?includeExemptedFindings=false`,
        `PUT /sap/bc/adt/atc/result/worklist/${WORKLIST_ID}/${DISPLAY_ID}`,
        `GET /sap/bc/adt/atc/worklists/${WORKLIST_ID}?includeExemptedFindings=false`,
        `GET /sap/bc/adt/atc/worklists/${WORKLIST_ID}/${ALL_SET}`,
      ],
    );
    // The documents as they came: nothing is read into them.
    if (!before.ok || !after.ok || !all.ok) throw new Error('expected answers');
    assert.equal(before.getResult().value, EMPTY);
    assert.equal(after.getResult().value, IMPORTED);
    assert.equal(all.getResult().value, ALL);
  });
});

describe('ATC result into a worklist through a result set of the caller', () => {
  const loadedResult: IResultStrategy<'loaded'> = () => 'loaded';
  const objectSet: IResultStrategy<'set'> = () => 'set';
  const atc = () =>
    new AdtRuntimeClient(new RecordedAtc()).getAtc({
      ...atcDocuments,
      loadedResult,
      objectSet,
    });

  it('reads the PUT with the loadedResult slot', async () => {
    const answer = await atc().loadResult(WORKLIST_ID, DISPLAY_ID);
    if (!answer.ok) throw new Error('expected an answer');
    const value: 'loaded' = answer.getResult().value;
    assert.equal(value, 'loaded');
  });

  it('reads the set with the objectSet slot', async () => {
    const answer = await atc().getObjectSet(WORKLIST_ID, ALL_SET);
    if (!answer.ok) throw new Error('expected an answer');
    const value: 'set' = answer.getResult().value;
    assert.equal(value, 'set');
  });
});
