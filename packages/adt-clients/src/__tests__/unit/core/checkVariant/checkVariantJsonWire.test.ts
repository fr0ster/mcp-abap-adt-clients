/**
 * The two JSON reads of the check variant family answer SAP's text byte for
 * byte through the real `@mcp-abap-adt/connection` HTTP wire: one check's
 * defaults (`readCheckDefaults`, which SAP sends as `text/plain`, measured)
 * and a version's content (`getVersionSource`, `application/json`).
 *
 * Axios's response transform parses a JSON answer — a `text/plain` one too —
 * and `rawDocument` would then serialise it again, its spacing and layout
 * lost. Both reads ask for `rawText`, so the text SAP sent is the value.
 *
 * The network is an in-memory adapter that answers as Axios's node adapter
 * does (UTF-8 text unless `arraybuffer` was asked), so Axios's own response
 * transform runs as on a socket.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mockFn } from '../../../helpers/mockFn';
import { mockSharedSession } from '../../../helpers/moduleMocks/sharedSession';

// The modules the code under test must see replaced, before it loads.
mockSharedSession(
  {
    readSessionMaterial: () => null,
    publishSessionMaterial: mockFn(),
  },
  { keepReal: true },
);

import { BasicAuthProvider } from '@mcp-abap-adt/auth-providers';
import {
  AdtOnPremConnector,
  type HttpClientFactory,
  nodeHttpClient,
  OnPremHttpTransport,
} from '@mcp-abap-adt/connection';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import axios, {
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';

const BASE = 'https://sap.example.invalid';

/**
 * SAP's answers, as the server writes them: indented, and not what
 * `JSON.stringify` of their parse gives back.
 */
const DEFAULTS =
  '{\n  "checkName": "CI_ANALYZE_WHERE",\n  "parameters": [\n    {\n      "name": "NoWhereCondition",\n      "value": "true"\n    }\n  ]\n}';
const VERSION =
  '{\n  "formatVersion" : "1",\n  "header" : { "description" : "probe ü" },\n  "selectedChecks" : [ ]\n}\n';

/** Answers `body` with `contentType` to every GET, an empty 200 elsewhere. */
function inMemory(body: string, contentType: string): HttpClientFactory {
  const adapter = async (
    config: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    const isRead = config.method?.toUpperCase() === 'GET';
    const bytes = Buffer.from(isRead ? body : '', 'utf8');
    const data =
      config.responseType === 'arraybuffer' ? bytes : bytes.toString('utf8');
    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders({
        'content-type': isRead ? contentType : 'text/plain',
        'x-csrf-token': 'TOKEN',
        'set-cookie': ['SAP_SESSIONID_T_100=S1; path=/'],
      }),
      config,
      request: {},
    };
  };
  return {
    create: (agents) => axios.create({ ...agents, adapter }),
    logoffRequest: nodeHttpClient.logoffRequest,
  };
}

/** The value `read` answers over a wire that answers `body`. */
async function readThroughTheWire(
  body: string,
  contentType: string,
  read: (connection: IAbapConnection) => Promise<IAdtResponse<string>>,
): Promise<unknown> {
  const connection = new AdtOnPremConnector(
    { url: BASE, client: '100', authType: 'basic' },
    new BasicAuthProvider('STUB', 'STUB'),
    new OnPremHttpTransport(() => ({}), null, {
      client: '100',
      baseUrl: BASE,
      httpClient: inMemory(body, contentType),
    }),
    null,
  );
  await connection.connect();
  try {
    const answer = await read(connection);
    if (!answer.ok) throw new Error(answer.getError().message);
    return answer.getResult().value;
  } finally {
    await connection.disconnect().catch(() => undefined);
  }
}

describe('check variant JSON reads over the real HTTP wire', () => {
  it("readCheckDefaults answers SAP's text/plain JSON byte for byte", async () => {
    assert.notEqual(JSON.stringify(JSON.parse(DEFAULTS)), DEFAULTS);
    const value = await readThroughTheWire(
      DEFAULTS,
      'text/plain; charset=utf-8',
      (c) =>
        new AdtRuntimeClient(c)
          .getAtcCheckCatalogue()
          .readCheckDefaults('CI_ANALYZE_WHERE'),
    );
    assert.equal(value, DEFAULTS);
  });

  it("getVersionSource answers SAP's JSON byte for byte", async () => {
    assert.notEqual(JSON.stringify(JSON.parse(VERSION)), VERSION);
    const value = await readThroughTheWire(
      VERSION,
      'application/json; charset=utf-8',
      (c) =>
        new AdtClientOnPrem(c)
          .getCheckVariant()
          .getVersionSource(
            '/sap/bc/adt/atc/checkvariants/zadt_chkv_probe/versions/19700101071123/00000/content',
          ),
    );
    assert.equal(value, VERSION);
  });
});
