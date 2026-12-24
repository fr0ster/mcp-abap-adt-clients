/**
 * The Adobe form's source write keeps the JSON byte for byte through the real
 * `@mcp-abap-adt/connection` HTTP wire, both ways.
 *
 * Under `Content-Type: application/json`, Axios's default request transform
 * trims a string body and wraps one that does not parse in a JSON string, and
 * its response transform parses a JSON answer, which `rawDocument` would then
 * serialise again. `update` sends the source as its UTF-8 bytes and reads the
 * answer with `rawText`, so neither happens.
 *
 * The network is an in-memory adapter: it records the body as Axios hands it
 * to the adapter (after the request transform), and answers as Axios's node
 * adapter does — bytes for `arraybuffer`, else UTF-8 text — so Axios's own
 * response transform then runs as on a socket.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { each } from '../../../helpers/eachTitle';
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
import axios, {
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';

const BASE = 'https://sap.example.invalid';

/** SAP's answer to the PUT: formatted JSON, as the server writes it. */
const ANSWER =
  '{\n  "formatVersion": "1",\n  "generalInformation": {\n    "dataprovider": "ZSD"\n  }\n}\n';

/** Records the PUT's body; answers `ANSWER` to it, an empty 200 elsewhere. */
function inMemory(sent: unknown[]): HttpClientFactory {
  const adapter = async (
    config: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    const isWrite = config.method?.toUpperCase() === 'PUT';
    if (isWrite) sent.push(config.data);
    const bytes = Buffer.from(isWrite ? ANSWER : '', 'utf8');
    const data =
      config.responseType === 'arraybuffer' ? bytes : bytes.toString('utf8');
    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders({
        'content-type': isWrite
          ? 'application/json; charset=utf-8'
          : 'text/plain',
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

/** The body the wire sent, as text, and the `updated` slot's value. */
async function writeThroughTheWire(
  source: string,
): Promise<{ sent: string; answered: unknown }> {
  const sent: unknown[] = [];
  const connection = new AdtOnPremConnector(
    { url: BASE, client: '100', authType: 'basic' },
    new BasicAuthProvider('STUB', 'STUB'),
    new OnPremHttpTransport(() => ({}), null, {
      client: '100',
      baseUrl: BASE,
      httpClient: inMemory(sent),
    }),
    null,
  );
  await connection.connect();
  try {
    const answer = await new AdtClientOnPrem(connection).getAdobeForm().update(
      { adobeFormName: 'ZMCP_FORM_A' },
      {
        headers: {
          accept: 'application/json',
          contentType: 'application/json; charset=utf-8',
        },
        source,
        lockHandle: 'H1',
      },
    );
    if (!answer.ok) throw new Error(answer.getError().message);
    assert.equal(sent.length, 1, 'one PUT');
    const body = sent[0];
    return {
      sent: Buffer.isBuffer(body) ? body.toString('utf8') : String(body),
      answered: answer.getResult().value,
    };
  } finally {
    await connection.disconnect().catch(() => undefined);
  }
}

describe('AdtAdobeForm.update over the real HTTP wire', () => {
  each(it, [
    [
      'leading and trailing whitespace',
      '  \n{"formatVersion":"1","generalInformation":{"dataprovider":"ZSD"}}\n\t ',
    ],
    ['a body that is not valid JSON', '{"formatVersion":"1",'],
    [
      'formatting and non-ASCII text',
      '{\n  "header": { "description": "Formular ü — ä" }\n}',
    ],
  ])('sends %s byte for byte', async (_name, source) => {
    const { sent } = await writeThroughTheWire(source);
    assert.equal(sent, source);
  });

  it("answers SAP's text as it came, its formatting kept", async () => {
    const { answered } = await writeThroughTheWire('{}');
    assert.equal(answered, ANSWER);
  });
});
