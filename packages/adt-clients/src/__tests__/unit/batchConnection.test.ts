import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, test } from 'node:test';
import { AuthRefusedError } from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtBatchConnection } from '../../batch';
import { innerRequest, parseBatchResponse } from '../../batch/wire';
import { AdtClient } from '../../clients/AdtClient';
import {
  AbapDebugger,
  abapDebuggerDocuments,
} from '../../runtime/debugger/AbapDebugger';
import { withRequestTrace } from '../../utils/requestTrace';
import { headersOf } from '../helpers/adtHeaders';
import {
  assertCalledTimes,
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertLength,
  assertMatch,
  assertNotContains,
  assertNotMatch,
  assertRejects,
  rejectionOf,
} from '../helpers/assertions';
import { each } from '../helpers/eachTitle';
import {
  callsOf,
  clearMock,
  mockFn,
  once,
  rejectsOnce,
  resolves,
  resolvesOnce,
} from '../helpers/mockFn';
import { sourceDirOf } from '../helpers/packagePaths';

function fixture(statuses = [200, 200]) {
  const send = mockFn(async (_request: unknown) => ({
    status: 202,
    statusText: 'Accepted',
    headers: {
      'content-type': 'multipart/mixed; boundary="answer"; charset=utf-8',
    },
    data:
      statuses
        .map(
          (s, i) =>
            `--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${s}  Result\r\n~server_protocol: HTTP/1.1\r\nContent-Type: application/xml\r\n\r\n<body>${i}</body>\r\n`,
        )
        .join('') + '--answer--\r\n',
  }));
  const session = mockFn();
  const connection = {
    makeAdtRequest: send,
    setSessionType: session,
    connect: mockFn(),
    getBaseUrl: async () => 'https://example.test',
    getSessionId: () => 'session',
  } as unknown as IAbapConnection;
  return {
    batch: new AdtBatchConnection(connection, { endpoint: 'communication' }),
    send,
    session,
    connection,
  };
}
const req = { method: 'GET', url: '/test', timeout: 0 };

test('sends consecutive same-kind runs in order and restores the session', async () => {
  const { batch, send, session } = fixture([200]);
  const pending = [batch.makeAdtRequest(req)];
  batch.setSessionType('stateful');
  pending.push(batch.makeAdtRequest({ ...req, url: '/test?_action=LOCK' }));
  batch.setSessionType('stateful');
  pending.push(batch.makeAdtRequest({ ...req, url: '/test?_action=UNLOCK' }));
  pending.push(batch.makeAdtRequest({ ...req, method: 'PUT', data: 'é' }));
  const single = await send({});
  clearMock(send);
  resolves(send, single);
  const result = await batch.execute();
  assertLength(await Promise.all(pending), 4);
  assert.equal(result, single);
  assertCalledTimes(send, 4);
  const bodies = callsOf(send).map(
    ([request]) => (request as any).data as string,
  );
  assertContains(bodies[0], 'GET /test HTTP/1.1');
  assertNotContains(bodies[0], 'stateful');
  assertContains(bodies[1], '_action=LOCK');
  assertNotContains(bodies[1], '_action=UNLOCK');
  assertContains(bodies[2], '_action=UNLOCK');
  assertNotContains(bodies[2], '_action=LOCK');
  assertContains(bodies[3], 'Content-Length: 2');
  assertNotContains(bodies[3], 'stateful');
  assertEqual(callsOf(session), [
    ['stateless'],
    ['stateful'],
    ['stateful'],
    ['stateless'],
    ['stateless'],
  ]);
});

each(test, [
  { actions: ['LOCK', 'UNLOCK'], sizes: [1, 1] },
  { actions: ['LOCK', 'LOCK', 'UNLOCK', 'UNLOCK'], sizes: [2, 2] },
  { actions: ['CREATE', 'LOCK', 'PUT', 'UNLOCK'], sizes: [1, 1, 1, 1] },
  { actions: ['OTHER', 'LOCK', 'OTHER', 'UNLOCK'], sizes: [1, 1, 1, 1] },
])(
  'groups communication requests $actions into envelopes $sizes',
  async ({ actions, sizes }) => {
    const { batch, send } = fixture([200]);
    for (const size of sizes) {
      const response = await fixture(Array(size).fill(200)).send({});
      resolvesOnce(send, response);
    }
    const pending = actions.map((action, index) => {
      if (['LOCK', 'UNLOCK', 'OTHER'].includes(action))
        batch.setSessionType('stateful');
      return batch.makeAdtRequest({
        ...req,
        method: action === 'PUT' ? 'PUT' : 'POST',
        // Exercise both URL and params actions, including a non-action query value.
        url: index % 2 ? '/test?note=_action=LOCK' : `/test?_action=${action}`,
        params: index % 2 ? { _action: action } : undefined,
      });
    });
    await batch.execute();
    await Promise.all(pending);
    assertEqual(
      callsOf(send).map(
        ([request]) =>
          ((request as any).data as string).match(
            /Content-Type: application\/http/g,
          )?.length,
      ),
      sizes,
    );
  },
);

test('a failed envelope stops later runs and rejects unsent parts without a SAP response', async () => {
  const { batch, send } = fixture([200]);
  const first = batch.makeAdtRequest(req);
  batch.setSessionType('stateful');
  const failed = batch.makeAdtRequest(req).catch((error) => error);
  const unsent = batch.makeAdtRequest(req).catch((error) => error);
  const success = await send({});
  const failure = Object.assign(new Error('offline'), {
    response: { status: 503 },
  });
  clearMock(send);
  rejectsOnce(resolvesOnce(send, success), failure);
  assert.equal(await rejectionOf(batch.execute()), failure);
  assert.equal((await first).status, 200);
  assert.equal(await failed, failure);
  const skipped = await unsent;
  assertMatch(skipped.message, /not sent.*earlier.*envelope failed/i);
  assert.equal(skipped.response, undefined);
  assertCalledTimes(send, 2);
  assert.equal((await batch.execute()).status, 204);
});
test('part failure carries response while another succeeds', async () => {
  const { batch } = fixture([404, 200]);
  const a = batch.makeAdtRequest(req).catch((e) => e);
  const b = batch.makeAdtRequest(req);
  await batch.execute();
  assert.equal((await a).response.status, 404);
  assert.equal((await b).status, 200);
});
test('envelope failure rejects all; queue reusable; empty sends nothing', async () => {
  const { batch, send } = fixture();
  const failure = new Error('offline');
  rejectsOnce(send, failure);
  const pending = [batch.makeAdtRequest(req), batch.makeAdtRequest(req)].map(
    (p) => p.catch((e) => e),
  );
  assert.equal(await rejectionOf(batch.execute()), failure);
  assertEqual(await Promise.all(pending), [failure, failure]);
  assert.equal((await batch.execute()).status, 204);
  assertCalledTimes(send, 1);
});
test('member response is identical to direct transport', async () => {
  const { batch, connection } = fixture([200]);
  const pending = new AdtClient(batch)
    .getDomain()
    .readMetadata({ domainName: 'Z_TEST' });
  await batch.execute();
  const response = await pending;
  const direct = {
    ...connection,
    makeAdtRequest: async () =>
      ({
        status: 200,
        headers: {},
        data: '<body>0</body>',
      }) as IAdtWireResponse,
  } as IAbapConnection;
  const expected = await new AdtClient(direct)
    .getDomain()
    .readMetadata({ domainName: 'Z_TEST' });
  assert.equal(response.ok, expected.ok);
  if (response.ok && expected.ok)
    assertEqual(response.getResult(), expected.getResult());
});
test('debugger records step, stack and variables', async () => {
  const { connection, send } = fixture([200, 200, 200]);
  const batch = new AdtBatchConnection(connection, { endpoint: 'debugger' });
  const api = new AbapDebugger(batch, { results: abapDebuggerDocuments });
  const pending = [
    api.step('stepOver'),
    api.getStack(),
    api.getVariables(['id'], { headers: headersOf(api, 'getVariables') }),
  ];
  await batch.execute();
  assert.equal(
    (await Promise.all(pending)).every((r) => r.ok),
    true,
  );
  assertCalledTimes(send, 1);
});

describe('innerRequest without a body', () => {
  it('sends a lock or unlock (data: null) with no body and no Content-Length', () => {
    const text = innerRequest({
      url: '/sap/bc/adt/ddic/domains/z?_action=LOCK&accessMode=MODIFY',
      method: 'POST',
      timeout: 0,
      data: null,
      headers: { 'X-sap-adt-sessiontype': 'stateful' },
    } as any);
    assertNotContains(text, 'null');
    assertNotMatch(text, /content-length/i);
    assert.equal(text.endsWith('\r\n\r\n'), true);
  });
});

each(test, [406, 415])(
  "a part answered %s is that call's answer, and nothing is resent",
  async (status) => {
    const { batch, send } = fixture([200]);
    const success = await send({});
    clearMock(send);
    resolvesOnce(send, {
      ...success,
      data: `--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${status} Unsupported\r\nAccept: application/corrected+xml\r\nContent-Type: application/corrected+xml\r\n\r\nunsupported\r\n--answer--\r\n`,
    });
    const pending = new AdtClient(batch)
      .getDomain()
      .readMetadata({ domainName: 'Z_TEST' });
    await batch.execute();
    assertCalledTimes(send, 1);
    const answer = await pending;
    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().response?.status, status);
  },
);

each(test, [406, 415] as const)(
  'an AdtClient over a batch resends nothing (%s)',
  async (status) => {
    const { batch, send } = fixture([200]);
    const success = await send({});
    clearMock(send);
    resolvesOnce(send, {
      ...success,
      data: `--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${status} Unsupported\r\nAccept: application/corrected+xml\r\nContent-Type: application/corrected+xml\r\n\r\nunsupported\r\n--answer--\r\n`,
    });
    const pending = new AdtClient(batch, undefined)
      .getDomain()
      .readMetadata({ domainName: 'Z_TEST' });
    await batch.execute();
    assertCalledTimes(send, 1);
    const answer = await pending;
    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().response?.status, status);
  },
);

each(test, ['lock', 'unlock'] as const)(
  '%s scopes stateful mode to its own request',
  async (method) => {
    const { batch, send, session } = fixture([200, 200]);
    const single = await fixture([200]).send({});
    resolvesOnce(send, single);
    const domain = new AdtClient(batch).getDomain();
    const config = {
      domainName: 'Z_TEST',
      packageName: '$TMP',
      description: 'Test',
    };
    const pending = [
      method === 'lock' ? domain.lock(config) : domain.unlock(config, 'handle'),
      domain.readMetadata(config),
      domain.create(config, { headers: headersOf(domain, 'create') }),
    ];
    await batch.execute();
    await Promise.all(pending);
    const body = (callsOf(send)[0][0] as any).data as string;
    assertLength(body.match(/X-sap-adt-sessiontype: stateful/g), 1);
    assertCalledTimes(send, 2);
    assertNotContains((callsOf(send)[1][0] as any).data, 'stateful');
    assertEqual(callsOf(session), [['stateful'], ['stateless'], ['stateless']]);
    assertMatch(
      body,
      new RegExp(
        `_action=${method.toUpperCase()}[^]*?X-sap-adt-sessiontype: stateful`,
      ),
    );
  },
);

each(test, ['\r\n', '\n'])(
  'multipart delimiters preserve body text with %j lines',
  (eol) => {
    const body = `inline --answer${eol}--answersuffix${eol}--answer--suffix${eol}last`;
    const parts = parseBatchResponse({
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'multipart/mixed; boundary=answer' },
      data: `--answer \t${eol}Content-Type: application/http${eol}${eol}HTTP/1.1 200 OK${eol}Content-Type: text/plain${eol}${eol}${body}${eol}--answer--${eol}`,
    });
    assertLength(parts, 1);
    assert.equal(parts[0].data, body);
  },
);

test('settlement chains are bounded and all recorded requests settle', async () => {
  const { batch, send } = fixture([200]);
  const answers: unknown[] = [];
  const chain = async (): Promise<void> => {
    for (;;) {
      try {
        answers.push(await batch.makeAdtRequest(req));
      } catch (error) {
        answers.push(error);
        return;
      }
    }
  };
  const pending = chain();
  await assertRejects(batch.execute(), 'exceeded 100');
  await pending;
  assertCalledTimes(send, 100);
  assertLength(answers, 101);
  assert.equal((await batch.execute()).status, 204);
});

test('envelope failures settle calls recorded while sending and their retries', async () => {
  const { batch, send } = fixture([200]);
  const failure = Object.assign(new Error('envelope failed'), {
    response: { status: 406, headers: { accept: 'application/corrected+xml' } },
  });
  const domain = new AdtClient(batch).getDomain();
  const first = domain.readMetadata({ domainName: 'Z_FIRST' });
  let second: typeof first;
  once(send, async () => {
    second = domain.readMetadata({ domainName: 'Z_SECOND' });
    throw failure;
  });
  assert.equal(await rejectionOf(batch.execute()), failure);
  assert.equal((await first).ok, false);
  assert.equal((await second!).ok, false);
  assert.equal((await batch.execute()).status, 204);
});

each(test, ['parse', 'count'] as const)(
  '%s failure rejects unsent runs and restores the wrapped mode',
  async (kind) => {
    const { connection, send, session } = fixture([200]);
    const batch = new AdtBatchConnection(
      { ...connection, getSessionType: () => 'stateful' } as IAbapConnection,
      { endpoint: 'communication' },
    );
    batch.setSessionType('stateless');
    const failed = batch.makeAdtRequest(req).catch((error) => error);
    batch.setSessionType('stateful');
    const unsent = batch.makeAdtRequest(req).catch((error) => error);
    const answer = await send({});
    clearMock(send);
    resolvesOnce(send, {
      ...answer,
      headers: (kind === 'parse'
        ? {}
        : answer.headers) as typeof answer.headers,
      data: kind === 'parse' ? 'invalid' : '',
    });
    await assertRejects(
      batch.execute(),
      kind === 'parse' ? 'missing multipart boundary' : 'part count',
    );
    assertInstanceOf(await failed, Error);
    assertContains((await unsent).message, 'not sent');
    assertCalledTimes(send, 1);
    assertEqual(callsOf(session).at(-1), ['stateful']);
  },
);

describe('a bodyless inner answer', () => {
  it("parses an UNLOCK's 200 whose empty line's CRLF belongs to the next delimiter", () => {
    // Bytes as an on-premise system answered 100 UNLOCKs (2026-10-16).
    const body =
      '--b\r\ncontent-type: application/http\r\ncontent-transfer-encoding: binary\r\n\r\n' +
      'HTTP/1.1 200  OK\r\n~server_protocol: HTTP/1.1\r\n\r\n' +
      '--b\r\ncontent-type: application/http\r\ncontent-transfer-encoding: binary\r\n\r\n' +
      'HTTP/1.1 200  OK\r\n~server_protocol: HTTP/1.1\r\n\r\n--b--\r\n';
    const parts = parseBatchResponse({
      status: 202,
      statusText: 'Accepted',
      headers: { 'content-type': 'multipart/mixed; boundary=b; charset=utf-8' },
      data: body,
    } as any);
    assertEqual(
      parts.map((p) => [p.status, p.data]),
      [
        [200, ''],
        [200, ''],
      ],
    );
  });
});

test('communication defaults to stateless on a stateful wrapped connection, while lock stays stateful', async () => {
  const { connection, send, session } = fixture([200]);
  const batch = new AdtBatchConnection(
    { ...connection, getSessionType: () => 'stateful' } as IAbapConnection,
    { endpoint: 'communication' },
  );
  const domain = new AdtClient(batch).getDomain();
  const config = { domainName: 'Z_TEST' };
  const pending = [
    domain.readMetadata(config),
    domain.lock(config),
    domain.readMetadata(config),
  ];
  await batch.execute();
  await Promise.all(pending);
  assertCalledTimes(send, 3);
  const bodies = callsOf(send).map(([request]) => (request as any).data);
  assertNotContains(bodies[0], 'stateful');
  assertContains(bodies[1], '_action=LOCK');
  assertContains(bodies[1], 'X-sap-adt-sessiontype: stateful');
  assertNotContains(bodies[2], 'stateful');
  assertEqual(callsOf(session), [
    ['stateless'],
    ['stateful'],
    ['stateless'],
    ['stateful'],
  ]);
});

each(test, ['stateful', 'stateless'] as const)(
  'debugger defaults to stateful with a %s wrapped connection',
  async (mode) => {
    const { connection, send, session } = fixture([200, 200]);
    const batch = new AdtBatchConnection(
      { ...connection, getSessionType: () => mode } as IAbapConnection,
      { endpoint: 'debugger' },
    );
    const api = new AbapDebugger(batch, { results: abapDebuggerDocuments });
    const pending = [
      api.getStack(),
      api.getVariables(['id'], { headers: headersOf(api, 'getVariables') }),
    ];
    await batch.execute();
    await Promise.all(pending);
    assertCalledTimes(send, 1);
    assertLength(
      (callsOf(send)[0][0] as any).data.match(
        /X-sap-adt-sessiontype: stateful/g,
      ),
      2,
    );
    assertEqual(callsOf(session), [['stateful'], [mode]]);
  },
);

each(test, ['\r\n', '\n'])(
  'parses headerless, bodyless and boundary-like bodies together with %j lines',
  (eol) => {
    const body = `inline --answer${eol}--answersuffix${eol}--answer--suffix${eol}last`;
    const parts = parseBatchResponse({
      status: 202,
      statusText: 'Accepted',
      headers: { 'content-type': 'multipart/mixed; boundary=answer' },
      data: [
        '--answer',
        'Content-Type: application/http',
        '',
        'HTTP/1.1 200 OK',
        '',
        'payload',
        '--answer',
        'Content-Type: application/http',
        '',
        'HTTP/1.1 200 OK',
        '~server_protocol: HTTP/1.1',
        '',
        '--answer',
        'Content-Type: application/http',
        '',
        'HTTP/1.1 200 OK',
        'Content-Type: text/plain',
        '',
        body,
        '--answer--',
        '',
      ].join(eol),
    });
    assertEqual(
      parts.map(({ status, headers, data }) => ({ status, headers, data })),
      [
        { status: 200, headers: {}, data: 'payload' },
        { status: 200, headers: { '~server_protocol': 'HTTP/1.1' }, data: '' },
        { status: 200, headers: { 'content-type': 'text/plain' }, data: body },
      ],
    );
  },
);

each(test, ['../integration/runtime/debugger/DebuggerBatch.test.ts'])(
  '%s names no system',
  (file) => {
    const source = readFileSync(join(sourceDirOf(__dirname), file), 'utf8');
    const rule = readFileSync(
      join(sourceDirOf(__dirname), 'notesNameNoSystem.test.ts'),
      'utf8',
    );
    const expression = /const FORBIDDEN =\s*(\/.*\/i);/.exec(rule)![1];
    const forbidden = new RegExp(expression.slice(1, -2), 'i');
    assertNotMatch(source, forbidden);
    assertNotMatch(source, /\b[A-Z][A-Z0-9]{2}K\d+\b/);
  },
);

/**
 * Nothing corrects or resends (since 36.0.0 there is no accept negotiation):
 * an envelope SAP answers 406/415 is sent once, and the parts see that answer,
 * whether the batch wraps the connection an AdtClient was built over, a
 * consumer's wrapper over a batch, or a forwarder of the consumer's.
 */
describe('a refused envelope is sent once', () => {
  function refusing(status: 406 | 415) {
    const refusal = Object.assign(new Error(`status ${status}`), {
      response: {
        status,
        statusText: 'Refused',
        headers: {},
        data:
          status === 406
            ? '<message lang="EN">The message content is not acceptable. Accepted content types: multipart/alternative</message>'
            : '',
      },
    });
    const send = mockFn(async (_request: unknown) => {
      throw refusal;
    });
    const connection = {
      makeAdtRequest: send,
      setSessionType: mockFn(),
      connect: mockFn(),
      getBaseUrl: async () => 'https://example.test',
      getSessionId: () => 'session',
    } as unknown as IAbapConnection;
    // An AdtClient built over the connection used to wrap it; nothing does.
    new AdtClient(connection, undefined);
    return { connection, send, refusal };
  }

  each(it, [406, 415] as const)(
    'sends an envelope answered %s once, and the parts see that answer',
    async (status) => {
      const { connection, send, refusal } = refusing(status);
      const batch = new AdtBatchConnection(connection, {
        endpoint: 'communication',
      });
      const part = batch.makeAdtRequest({
        ...req,
        method: 'POST',
        data: '<x/>',
        headers: { 'Content-Type': 'application/xml' },
      });
      const settled = part.catch((error: unknown) => error);

      assert.equal(await rejectionOf(batch.execute()), refusal);
      assertCalledTimes(send, 1);
      assert.equal(await settled, refusal);
    },
  );

  it('a forwarder over the connection sends the envelope once', async () => {
    const { connection, send, refusal } = refusing(406);
    const forwarder = {
      makeAdtRequest: (r: Parameters<IAbapConnection['makeAdtRequest']>[0]) =>
        connection.makeAdtRequest(r),
      setSessionType: (mode: 'stateful' | 'stateless') =>
        connection.setSessionType(mode),
      connect: () => connection.connect(),
      getBaseUrl: () => connection.getBaseUrl(),
      getSessionId: () => connection.getSessionId(),
    } as unknown as IAbapConnection;
    const batch = new AdtBatchConnection(forwarder, {
      endpoint: 'communication',
    });
    const part = batch.makeAdtRequest(req).catch((e: unknown) => e);
    assert.equal(await rejectionOf(batch.execute()), refusal);
    assertCalledTimes(send, 1);
    assert.equal(await part, refusal);
  });

  it("a consumer wrapper over a batch: a part answered 406 is that call's answer", async () => {
    const { batch, send } = fixture([200]);
    const success = await send({});
    clearMock(send);
    resolvesOnce(send, {
      ...success,
      data: '--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 406 Unsupported\r\nContent-Type: application/xml\r\n\r\n<message>The message content is not acceptable. Accepted content types: application/corrected+xml</message>\r\n--answer--\r\n',
    });
    const wrapper = {
      makeAdtRequest: (
        request: Parameters<IAbapConnection['makeAdtRequest']>[0],
      ) => batch.makeAdtRequest(request),
      setSessionType: (mode: 'stateful' | 'stateless') =>
        batch.setSessionType(mode),
      connect: () => batch.connect(),
      getBaseUrl: () => batch.getBaseUrl(),
      getSessionId: () => batch.getSessionId(),
    } as unknown as IAbapConnection;
    const pending = new AdtClient(wrapper, undefined)
      .getDomain()
      .readMetadata({ domainName: 'Z_TEST' });
    await batch.execute();
    assertCalledTimes(send, 1);
    assert.equal((await pending).ok, false);
  });
});

describe('an envelope that fails as a whole', () => {
  // Every part goes through the request trace, which writes the part's own
  // request onto what it throws. The envelope's failure is one object shared
  // by every part, so each part wrote over the one before it and all of them
  // ended up naming the last part — a request never sent on its own.
  const parts = [
    { method: 'GET', url: '/sap/bc/adt/ddic/domains/z_first', timeout: 0 },
    { method: 'GET', url: '/sap/bc/adt/ddic/domains/z_second', timeout: 0 },
    { method: 'GET', url: '/sap/bc/adt/ddic/domains/z_third', timeout: 0 },
  ];

  each(it, [
    [
      'an outer 500',
      () =>
        Object.assign(new Error('Request failed with status code 500'), {
          response: { status: 500, statusText: 'Internal', headers: {} },
        }),
    ],
    [
      'a transport throw',
      () =>
        Object.assign(new Error('socket hang up'), {
          request: { aNativeRequestObject: true },
        }),
    ],
  ])(
    'rejects every part with the same object, naming the envelope POST (%s)',
    async (_name, make) => {
      const { batch, send } = fixture();
      const failure = make();
      rejectsOnce(send, failure);
      const traced = withRequestTrace(batch);
      const settled = parts.map((part) =>
        traced.makeAdtRequest(part).catch((error: unknown) => error),
      );

      assert.equal(await rejectionOf(batch.execute()), failure);
      const errors = await Promise.all(settled);

      assertEqual(errors, [failure, failure, failure]);
      for (const error of errors) assert.equal(error, failure);
      assert.equal(failure.message, make().message);
      assertEqual((failure as { request?: unknown }).request, {
        method: 'POST',
        url: '/sap/bc/adt/communication/batch',
      });
    },
  );

  each(it, [
    ['recorded directly', false],
    ['through the request trace', true],
  ])(
    'settles every part with a frozen failure as it came (%s)',
    async (_name, trace) => {
      // A failure that cannot be written onto: the annotation must not stop the
      // parts from settling, nor replace what `execute()` throws.
      const { batch, send } = fixture();
      const failure = Object.freeze(new Error('offline'));
      rejectsOnce(send, failure);
      const connection = trace ? withRequestTrace(batch) : batch;
      const outcomes: unknown[] = parts.map(() => 'pending');
      const settled = parts.map((part, index) =>
        connection.makeAdtRequest(part).then(
          (answer: unknown) => {
            outcomes[index] = answer;
          },
          (error: unknown) => {
            outcomes[index] = error;
          },
        ),
      );

      assert.equal(await rejectionOf(batch.execute()), failure);
      await new Promise<void>((resolve) => setImmediate(resolve));
      assertEqual(outcomes, [failure, failure, failure]);
      for (const outcome of outcomes) assert.equal(outcome, failure);
      await Promise.all(settled);
    },
  );

  it('leaves the "not sent" failure of a later envelope naming no part', async () => {
    const { batch, send } = fixture([200]);
    const failure = new Error('offline');
    const traced = withRequestTrace(batch);
    const failed = traced.makeAdtRequest(parts[0]).catch((e: unknown) => e);
    batch.setSessionType('stateful');
    const lock = { ...parts[1], url: `${parts[1].url}?_action=LOCK` };
    const unsent = [
      traced.makeAdtRequest(lock).catch((e: unknown) => e),
      traced
        .makeAdtRequest({ ...parts[2], url: `${parts[2].url}?_action=LOCK` })
        .catch((e: unknown) => e),
    ];
    rejectsOnce(send, failure);

    assert.equal(await rejectionOf(batch.execute()), failure);
    assert.equal(await failed, failure);
    const [a, b] = (await Promise.all(unsent)) as Error[];
    assert.equal(a, b);
    assertMatch(a.message, /not sent/);
    assert.equal((a as { request?: unknown }).request, undefined);
    assert.equal(a.cause, failure);
  });
});

describe("the envelope answer's session mark", () => {
  // Each part's request travelled in the envelope, so the envelope's answer
  // is its answer: a mark on it (connection 23.0.0) marks every part.
  const REPLACED = 'ADT_SESSION_REPLACED' as const;

  async function partsOf(marked: boolean) {
    const { batch, send } = fixture([200, 500]);
    const single = await send({});
    clearMock(send);
    // The fixture's mock is typed by its first answer; a marked one is that
    // answer with the connection's own field beside it.
    resolves(
      // The fixture's mock is typed by its first answer; a marked one is that
      // answer with the connection's own field beside it.
      send,
      (marked ? { ...single, sessionLost: REPLACED } : single) as typeof single,
    );
    const settled = [
      batch.makeAdtRequest(req),
      batch.makeAdtRequest({ ...req, url: '/test2' }),
    ].map((p) =>
      p.then(
        (answer) => answer,
        (error: unknown) => error,
      ),
    );
    await batch.execute();
    return Promise.all(settled);
  }

  it('a marked envelope marks the resolved part and the refused part', async () => {
    const [answer, refusal] = await partsOf(true);

    assert.equal((answer as IAdtWireResponse).status, 200);
    assert.equal((answer as IAdtWireResponse).sessionLost, REPLACED);
    assertInstanceOf(refusal, Error);
    assert.equal((refusal as { sessionLost?: unknown }).sessionLost, REPLACED);
    assert.equal(
      (refusal as { response?: IAdtWireResponse }).response?.status,
      500,
    );
  });

  it('an unmarked envelope marks no part', async () => {
    const [answer, refusal] = await partsOf(false);

    assert.equal('sessionLost' in (answer as object), false);
    assert.equal('sessionLost' in (refusal as object), false);
  });

  it('an envelope rejected with a marked refusal rejects every part with that object', async () => {
    const { batch, send } = fixture();
    const failure = Object.assign(
      new Error('Request failed with status code 400'),
      {
        response: { status: 400, statusText: 'x', headers: {}, data: '' },
        sessionLost: REPLACED,
      },
    );
    rejectsOnce(send, failure);
    const settled = [batch.makeAdtRequest(req), batch.makeAdtRequest(req)].map(
      (p) => p.catch((error: unknown) => error),
    );

    assert.equal(await rejectionOf(batch.execute()), failure);
    const errors = await Promise.all(settled);

    for (const error of errors) {
      assert.equal(error, failure);
      assert.equal((error as { sessionLost?: unknown }).sessionLost, REPLACED);
    }
  });
});

describe('execute() settles every part and is usable again', () => {
  // Whatever fails — reading the wrapped mode, the envelope, restoring the
  // mode — every recorded part settles, execute() rejects with what failed
  // first, nothing is sent again, and the same instance runs the next batch.
  type Box = { settled: boolean; value?: unknown; reason?: unknown };
  function track(promise: Promise<IAdtWireResponse>): Box {
    const box: Box = { settled: false };
    promise.then(
      (value) => {
        box.settled = true;
        box.value = value;
      },
      (reason: unknown) => {
        box.settled = true;
        box.reason = reason;
      },
    );
    return box;
  }
  async function turns(): Promise<void> {
    for (let turn = 0; turn < 3; turn++)
      await new Promise<void>((resolve) => setImmediate(resolve));
  }
  function notSentBy(box: Box, cause: unknown): void {
    assert.equal(box.settled, true);
    assertInstanceOf(box.reason, Error);
    assertMatch(
      (box.reason as Error).message,
      /not sent because an earlier batch envelope failed/,
    );
    assert.equal((box.reason as Error).cause, cause);
  }
  /** A stateless part and a LOCK: two envelopes. */
  function record(batch: AdtBatchConnection): [Box, Box] {
    const first = track(batch.makeAdtRequest(req));
    batch.setSessionType('stateful');
    const lock = track(
      batch.makeAdtRequest({ ...req, url: '/test?_action=LOCK' }),
    );
    return [first, lock];
  }
  async function runsAgain(batch: AdtBatchConnection, send: unknown) {
    const before = callsOf(send as Parameters<typeof callsOf>[0]).length;
    const part = batch.makeAdtRequest(req);
    assert.equal((await batch.execute()).status, 202);
    assert.equal((await part).status, 200);
    assertCalledTimes(
      send as Parameters<typeof assertCalledTimes>[0],
      before + 1,
    );
  }
  const refusal = () =>
    new AuthRefusedError({} as never, 'request', new Error('gave up'));

  each(it, [
    ['getSessionType()', 'an error'],
    ['getSessionType()', 'a credential refusal'],
    ['getSessionMode()', 'an error'],
    ['getSessionMode()', 'a credential refusal'],
  ] as const)(
    'reading the wrapped mode with %s throwing %s settles every part, sends nothing, restores nothing',
    async (getter, what) => {
      const { connection, send, session } = fixture([200]);
      const thrown = what === 'an error' ? new Error('no mode') : refusal();
      let broken = true;
      const read = () => {
        if (broken) throw thrown;
        return 'stateless' as const;
      };
      const batch = new AdtBatchConnection(
        { ...connection, [getter.slice(0, -2)]: read } as IAbapConnection,
        { endpoint: 'communication' },
      );
      const parts = record(batch);

      assert.equal(await rejectionOf(batch.execute()), thrown);
      await turns();
      for (const part of parts)
        if (what === 'an error') notSentBy(part, thrown);
        else assert.equal(part.reason, thrown);
      assertCalledTimes(send, 0);
      assertEqual(callsOf(session), []);
      broken = false;
      await runsAgain(batch, send);
    },
  );

  it('a restore failing after a successful batch rejects execute(); the parts keep their answers', async () => {
    const { connection, send } = fixture([200]);
    const restoreFailure = new Error('restore failed');
    let calls = 0;
    const batch = new AdtBatchConnection(
      {
        ...connection,
        getSessionType: () => 'stateful',
        setSessionType: () => {
          calls += 1;
          // The envelope's switch is call 1; the restore is call 2.
          if (calls === 2) throw restoreFailure;
        },
      } as IAbapConnection,
      { endpoint: 'communication' },
    );
    const part = track(batch.makeAdtRequest(req));

    assert.equal(await rejectionOf(batch.execute()), restoreFailure);
    await turns();
    assert.equal(part.settled, true);
    assert.equal((part.value as IAdtWireResponse).status, 200);
    assertCalledTimes(send, 1);
    await runsAgain(batch, send);
  });

  each(it, [
    ['an error', (): unknown => new Error('offline')],
    ['undefined', (): unknown => undefined],
  ] as const)(
    'an envelope failing with %s and a failing restore and logger: execute() rejects with the envelope failure',
    async (_name, make) => {
      const { connection, send } = fixture([200]);
      const failure = make();
      rejectsOnce(send, failure);
      const restoreFailure = new Error('restore failed');
      let calls = 0;
      const throwing = (): never => {
        throw new Error('logger failed');
      };
      const warn = mockFn(throwing);
      const batch = new AdtBatchConnection(
        {
          ...connection,
          getSessionType: () => 'stateless',
          setSessionType: () => {
            calls += 1;
            if (calls === 2) throw restoreFailure;
          },
        } as IAbapConnection,
        {
          endpoint: 'communication',
          logger: {
            debug: () => {},
            info: throwing,
            warn,
            error: throwing,
          },
        },
      );
      const [sent, unsent] = record(batch);

      assert.equal(await rejectionOf(batch.execute()), failure);
      await turns();
      assert.equal(sent.settled, true);
      assert.equal(sent.reason, failure);
      notSentBy(unsent, failure);
      assertCalledTimes(send, 1);
      assert.equal(calls, 2);
      // The restore's failure is not lost: logged once, in fixed words.
      assertEqual(callsOf(warn), [
        [
          'ADT batch failed, and restoring the session mode failed too',
          { endpoint: 'communication' },
        ],
      ]);
      await runsAgain(batch, send);
    },
  );

  each(it, [
    ['getOwnPropertyDescriptor', 'getOwnPropertyDescriptor'],
    ['defineProperty', 'defineProperty'],
  ] as const)(
    'an envelope failure whose %s trap throws settles every part with it',
    async (_name, trap) => {
      const { batch, send } = fixture([200]);
      const failure = new Proxy(new Error('offline'), {
        [trap]: () => {
          throw new Error(`${trap} trap`);
        },
      });
      rejectsOnce(send, failure);
      const [sent, unsent] = record(batch);

      assert.equal(await rejectionOf(batch.execute()), failure);
      await turns();
      assert.equal(sent.settled, true);
      assert.equal(sent.reason, failure);
      notSentBy(unsent, failure);
      assertCalledTimes(send, 1);
      await runsAgain(batch, send);
    },
  );

  it('a follow-up queue too long to spread is sent, and every follow-up settles', async () => {
    const { batch, send } = fixture([200]);
    const followUps: Box[] = [];
    const first = batch.makeAdtRequest(req).then((answer) => {
      for (let index = 0; index < 200_000; index++)
        followUps.push(track(batch.makeAdtRequest(req)));
      return answer;
    });

    // The second envelope carries every follow-up; the fixture answers one
    // part, so the rest reject with the part-count error.
    await assertRejects(batch.execute(), 'part count mismatch');
    await first;
    await turns();
    assertLength(followUps, 200_000);
    assert.equal(
      followUps.every((box) => box.settled),
      true,
    );
    assertCalledTimes(send, 2);
    await runsAgain(batch, send);
  });

  it('a client member over the batch answers a Proxy failure whose descriptor trap throws, not the trap', async () => {
    const { batch, send } = fixture([200]);
    const failure = new Proxy(new Error('offline'), {
      getOwnPropertyDescriptor: () => {
        throw new Error('getOwnPropertyDescriptor trap');
      },
    });
    rejectsOnce(send, failure);
    const pending = new AdtClient(batch)
      .getDomain()
      .readMetadata({ domainName: 'Z_TEST' });
    const outcome = pending.then(
      (response) => ({ response }),
      (reason: unknown) => ({ reason }),
    );

    assert.equal(await rejectionOf(batch.execute()), failure);
    const settled = await outcome;
    assert.equal('reason' in settled, false);
    if ('response' in settled) assert.equal(settled.response.ok, false);
  });

  each(it, [
    ['logger.debug()', 'logger'],
    ["the envelope's mode switch", 'switch'],
  ] as const)(
    'a failure of %s before anything is sent: every part is "not sent", the failure names no POST',
    async (_name, where) => {
      const { connection, send } = fixture([200]);
      const failure = new Error(`${where} failed`);
      let switches = 0;
      const batch = new AdtBatchConnection(
        {
          ...connection,
          getSessionType: () => 'stateless',
          setSessionType: () => {
            switches += 1;
            if (where === 'switch' && switches === 1) throw failure;
          },
        } as IAbapConnection,
        {
          endpoint: 'communication',
          logger: {
            debug: () => {
              if (where === 'logger') throw failure;
            },
            info: () => {},
            warn: () => {},
            error: () => {},
          },
        },
      );
      const [first, lock] = record(batch);

      assert.equal(await rejectionOf(batch.execute()), failure);
      await turns();
      notSentBy(first, failure);
      notSentBy(lock, failure);
      assert.equal(first.reason, lock.reason);
      assert.equal(Object.hasOwn(failure, 'request'), false);
      assertCalledTimes(send, 0);
    },
  );

  it('an unanswered credential refusal is inspected once: nothing is written onto it', async () => {
    const { batch, send } = fixture([200]);
    const target = refusal();
    // Answers the first full inspection, then throws on every later one.
    let inspected = false;
    const thrown = new Proxy(target, {
      getOwnPropertyDescriptor: (holder, key) => {
        if (inspected) throw new Error('second inspection');
        if (key === 'cause') inspected = true;
        return Reflect.getOwnPropertyDescriptor(holder, key);
      },
    });
    rejectsOnce(send, thrown);
    const [sent, unsent] = record(batch);

    assert.equal(await rejectionOf(batch.execute()), thrown);
    await turns();
    assert.equal(sent.reason, thrown);
    assert.equal(unsent.reason, thrown);
    assert.equal(Object.hasOwn(target, 'request'), false);
  });

  it('a makeAdtRequest that cannot be looked up sends nothing: every part is "not sent", the failure names no POST', async () => {
    const { connection, send } = fixture([200]);
    const failure = new Error('no makeAdtRequest');
    const wrapped = { ...connection } as IAbapConnection;
    Object.defineProperty(wrapped, 'makeAdtRequest', {
      get: () => {
        throw failure;
      },
    });
    const batch = new AdtBatchConnection(wrapped, {
      endpoint: 'communication',
    });
    const [first, lock] = record(batch);

    assert.equal(await rejectionOf(batch.execute()), failure);
    await turns();
    notSentBy(first, failure);
    notSentBy(lock, failure);
    assert.equal(Object.hasOwn(failure, 'request'), false);
    assertCalledTimes(send, 0);
  });

  it('a makeAdtRequest whose call property throws is still called: the envelope is sent and answered', async () => {
    const { connection, send } = fixture([200]);
    Object.defineProperty(send, 'call', {
      get: () => {
        throw new Error('no call property');
      },
    });
    const batch = new AdtBatchConnection(connection, {
      endpoint: 'communication',
    });
    const first = track(batch.makeAdtRequest(req));

    await batch.execute();
    await turns();
    assert.equal(first.settled, true);
    assert.equal(first.reason, undefined);
    assert.equal((first.value as IAdtWireResponse).status, 200);
    assertCalledTimes(send, 1);
  });
});
