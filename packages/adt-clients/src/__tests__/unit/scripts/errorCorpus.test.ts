/**
 * The error corpus (tools/header-probe): the authorization stop, the
 * discovery parsing, the clients recording, what `none` puts on the wire, the
 * report and summary, and the cleanup of a write that created something. No
 * SAP system: a fake one answers, envelopes included; the wire measurement
 * runs the real connection against a local HTTP server.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import { after, before, describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  cleanupOf,
  current,
  gate,
  type ICapture,
  onTheWire,
  RequestRefused,
  runCalls,
  send,
  traced,
} from '../../../../tools/header-probe/capture';
import {
  authorizationProblem,
  buildHeaderCorpus,
  classifyNeeds,
  contentTypeContrasts,
  discoveryProbes,
  emptyNamed,
  existenceOf,
  existencePerEndpoint,
  headerShape,
  type ICorpus,
  type ICorpusRow,
  type IEvidence,
  isLongPoll,
  isMediaType,
  isolationKeys,
  judge,
  LONG_POLL_ENDPOINTS,
  LONG_POLL_SKIP,
  namedPerEndpoint,
  needsLines,
  notSent,
  PROBE_NAME,
  parseDiscovery,
  refusedCorpusPairs,
  renderCorpusMarkdown,
  renderHeaderCorpus,
  renderNamedSummary,
  selfCheck,
  stats,
  t100Of,
  wireNote,
  withContrast,
  workingContentTypes,
} from '../../../../tools/header-probe/corpus';
import {
  defaultOutputDir,
  headersFor,
  outputDir,
  removalOutcome,
  runCorpus,
  runFull,
  systemFolder,
} from '../../../../tools/header-probe/corpusRun';
import { parseArgs } from '../../../../tools/header-probe/errorCorpus';
import {
  Interrupt,
  Interrupted,
  Ledger,
} from '../../../../tools/header-probe/ledger';
import {
  clientsOn,
  DEBUGGERS,
  handlerSpecs,
  LOCK_SKIP,
  pairOf,
  prototypeMembers,
  recordingConnection,
  recordMembers,
  standInParameters,
} from '../../../../tools/header-probe/members';
import {
  coverageOf,
  runOnTemporaryObjects,
  stepOf,
} from '../../../../tools/header-probe/objectRun';
import { KNOWN_PAIRS } from '../../../../tools/header-probe/pairs';
import { phase2Refusal } from '../../../../tools/header-probe/phase2Refusal';
import { PROBE_TYPE } from '../../../../tools/header-probe/record';
import {
  evidenceOfRows,
  measureUpdates,
  runWriteCycle,
  verdictOf,
} from '../../../../tools/header-probe/writeCycle';
import {
  arrayContaining,
  assertCloseTo,
  assertCompare,
  assertContains,
  assertContainsEqual,
  assertEqual,
  assertInstanceOf,
  assertLength,
  assertMatch,
  assertMatchObject,
  assertNotContains,
  assertRejects,
  assertThrows,
  objectContaining,
  rejectionOf,
  stringMatching,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { isolatedRegistry } from '../../helpers/isolatedRegistry';
import { sourceDirOf } from '../../helpers/packagePaths';

const SAMPLE = path.resolve(
  sourceDirOf(__dirname),
  '../../../../docs/architecture/discovery.xml',
);

interface ISeen {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  /** Inside an envelope. */
  part: boolean;
}

type Answer = { status: number; body?: string; contentType?: string };

/** A system that answers each request, envelope parts one by one. */
function fakeSystem(answer: (request: ISeen) => Answer): {
  connection: IAbapConnection;
  seen: ISeen[];
} {
  const seen: ISeen[] = [];
  const wire = (a: Answer): IAdtWireResponse => ({
    status: a.status,
    statusText: '',
    headers: { 'content-type': a.contentType ?? 'application/xml' },
    data: a.body ?? '',
  });
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'http://fake.invalid',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (request: IAbapRequestOptions) => {
      const headers = Object.fromEntries(
        Object.entries(request.headers ?? {}).map(([k, v]) => [
          k.toLowerCase(),
          String(v),
        ]),
      );
      if (request.url === '/sap/bc/adt/communication/batch') {
        const boundary = headers['content-type'].split('boundary=')[1];
        const parts = String(request.data)
          .split(`--${boundary}`)
          .filter((chunk) => chunk.includes('HTTP/1.1'));
        let out = '';
        for (const part of parts) {
          const inner = part.slice(part.indexOf('\r\n\r\n') + 4);
          const [head, ...rest] = inner.split('\r\n\r\n');
          const [line, ...lines] = head.split('\r\n');
          const [method, url] = line.split(' ');
          const partHeaders: Record<string, string> = {};
          for (const h of lines) {
            const colon = h.indexOf(':');
            partHeaders[h.slice(0, colon).trim().toLowerCase()] = h
              .slice(colon + 1)
              .trim();
          }
          const one: ISeen = {
            method,
            url,
            headers: partHeaders,
            body: rest.join('\r\n\r\n').replace(/\r\n$/, ''),
            part: true,
          };
          seen.push(one);
          const a = answer(one);
          out += `--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${a.status} X\r\nContent-Type: ${a.contentType ?? 'application/xml'}\r\n\r\n${a.body ?? ''}\r\n`;
        }
        return {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'multipart/mixed; boundary=answer' },
          data: `${out}--answer--\r\n`,
        };
      }
      const one: ISeen = {
        method: request.method,
        url: request.url,
        headers,
        body: request.data == null ? '' : String(request.data),
        part: false,
      };
      seen.push(one);
      const a = answer(one);
      if (a.status >= 400)
        throw Object.assign(new Error(`status ${a.status}`), {
          response: wire(a),
        });
      return wire(a);
    },
  } as unknown as IAbapConnection;
  return { connection, seen };
}

const DISCOVERY = `<?xml version="1.0" encoding="utf-8"?>
<app:service xmlns:app="http://www.w3.org/2007/app" xmlns:atom="http://www.w3.org/2005/Atom">
  <app:workspace>
    <atom:title>Probe</atom:title>
    <app:collection href="/sap/bc/adt/probe/things">
      <atom:title>Things</atom:title>
      <app:accept>application/vnd.probe.thing+xml</app:accept>
    </app:collection>
    <app:collection href="/sap/bc/adt/probe/reads">
      <atom:title>Reads</atom:title>
    </app:collection>
  </app:workspace>
</app:service>`;

const NOT_ACCEPTABLE = (types: string) =>
  '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
  '<namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/>' +
  `<message lang="EN">Accepted content types: ${types}</message></exc:exception>`;

function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'error-corpus-'));
}

function output() {
  const lines: string[] = [];
  const loud: string[] = [];
  return {
    lines,
    loud,
    out: {
      progress: (line: string) => lines.push(line),
      loud: (line: string) => loud.push(line),
    },
  };
}

const AUTH_EXCEPTION = (type: string, message: string) =>
  `<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="${type}"/><message lang="EN">${message}</message></exc:exception>`;

describe('the authorization check', () => {
  each(it, [
    [401, '', 'no SAP exception'],
    [
      403,
      AUTH_EXCEPTION(
        'ExceptionResourceNoAuthorization',
        'You are not authorized',
      ),
      'ExceptionResourceNoAuthorization',
    ],
  ])(
    'a %i at the discovery read stops the run: the Oops, exit 2, nothing more sent, the report marked',
    async (status, body, kind) => {
      const system = fakeSystem(() => ({ status, body }));
      const dir = tempDir();
      const { lines, out } = output();
      let asked = false;
      const result = await runCorpus({
        connection: system.connection,
        source: 'clients',
        mode: 'corpus',
        interrupt: new Interrupt(),
        outDir: dir,
        clientOptions: async () => {
          asked = true;
          return {};
        },
        out,
      });
      assert.equal(result.exitCode, 2);
      assert.equal(
        lines[lines.length - 1],
        `Oops: authorization problem (${status}, ${kind}) at GET /sap/bc/adt/discovery — fix it and run again`,
      );
      assertLength(system.seen, 1);
      assert.equal(system.seen[0].url, '/sap/bc/adt/discovery');
      assert.equal(asked, false);
      assertMatch(result.corpus?.error, /^stopped: authorization/);
      assertLength(fs.readdirSync(dir), 2);
    },
  );

  it('a 403 that is not an authorization refusal is a status, not a stop', async () => {
    const system = fakeSystem(() => ({ status: 403, body: 'Forbidden' }));
    const dir = tempDir();
    const { lines, out } = output();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: dir,
      clientOptions: async () => ({}),
      out,
    });
    assert.equal(result.exitCode, 1);
    assert.equal(lines[0], 'The discovery read answered 403');
    // The report is always written, marked with what ended the run.
    assert.equal(
      result.corpus.error,
      'failed: The discovery read answered 403 (discovery none)',
    );
    assertLength(fs.readdirSync(dir), 2);
  });

  it('prints the status of any other refusal and stops', async () => {
    const system = fakeSystem(() => ({ status: 500 }));
    const { lines, out } = output();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
    });
    assert.equal(result.exitCode, 1);
    assert.equal(lines[0], 'The discovery read answered 500');
    assertLength(system.seen, 1);
    assertMatch(
      result.corpus.endedBy,
      /^failed: The discovery read answered 500/,
    );
  });
});

describe('the discovery document', () => {
  const collections = parseDiscovery(fs.readFileSync(SAMPLE, 'utf8'));

  it('reads every collection of the saved sample, its accept types and template links', () => {
    assertLength(collections, 919);
    const repos = collections.find(
      (c) => c.href === '/sap/bc/adt/abapgit/repos',
    );
    assert.ok(repos?.workspace);
    assertEqual(repos?.accept, [
      'application/abapgit.adt.repo.v1+xml',
      'application/abapgit.adt.repo.v2+xml',
      'application/abapgit.adt.repo.v3+xml',
      'application/abapgit.adt.repo.v4+xml',
    ]);
    const typed = collections
      .flatMap((c) => c.templates)
      .find((t) => t.type?.includes('serverdriven.schema'));
    assertContains(typed?.template, '{?relatedObjectUri}');
    // An empty <app:accept> is not a type.
    const bopf = collections.find(
      (c) => c.href === '/sap/bc/adt/bopf/businessobjects',
    );
    assertEqual(bopf?.accept, []);
  });

  it('plans a GET per collection and a POST where it lists app:accept; corpus: a row per type', () => {
    const methods = (accept: string[]) =>
      accept.length ? ['GET', 'POST'] : ['GET'];
    let none = 0;
    let corpus = 0;
    let bogus = 0;
    for (const c of collections)
      for (const method of methods(c.accept)) {
        const skipped = Boolean(notSent(c.href, method));
        none += 1;
        corpus +=
          skipped || method === 'GET' || !c.accept.length ? 1 : c.accept.length;
        bogus += skipped || method === 'GET' ? 1 : 2;
      }
    assertLength(discoveryProbes(collections, 'none'), none);
    assertLength(discoveryProbes(collections, 'corpus'), corpus);
    assertLength(discoveryProbes(collections, 'bogus'), bogus);
  });

  it('corpus: a request without a body gets no Content-Type, and the row records the one not sent', () => {
    const corpus = discoveryProbes(parseDiscovery(DISCOVERY), 'corpus');
    const get = corpus.find(
      (p) =>
        p.method === 'GET' && p.collection.href === '/sap/bc/adt/probe/things',
    );
    const post = corpus.find((p) => p.method === 'POST');
    // app:accept is the body's type: a Content-Type, never an Accept.
    assertEqual(get?.asked, {});
    assert.equal(
      get?.contentTypeNotSent,
      'not sent: no body (application/vnd.probe.thing+xml)',
    );
    assertEqual(post?.asked, {
      contentType: 'application/vnd.probe.thing+xml',
    });
    assert.equal(post?.contentTypeNotSent, undefined);
  });

  it('bogus: one header per request, the other as in corpus; Content-Type only with a body', () => {
    const planned = discoveryProbes(parseDiscovery(DISCOVERY), 'bogus');
    const of = (href: string, method: string) =>
      planned
        .filter((p) => p.collection.href === href && p.method === method)
        .map((p) => ({ bogus: p.bogus, asked: p.asked }));
    const type = 'application/vnd.probe.thing+xml';
    assertEqual(of('/sap/bc/adt/probe/things', 'GET'), [
      { bogus: 'accept', asked: { accept: PROBE_TYPE } },
    ]);
    assertEqual(of('/sap/bc/adt/probe/things', 'POST'), [
      { bogus: 'accept', asked: { accept: PROBE_TYPE, contentType: type } },
      {
        bogus: 'content-type',
        asked: { contentType: PROBE_TYPE },
      },
    ]);
    assertEqual(of('/sap/bc/adt/probe/reads', 'GET'), [
      { bogus: 'accept', asked: { accept: PROBE_TYPE } },
    ]);
  });

  it('does not send what answers a logon ticket, attaches a debugger or switches a trace on', () => {
    const planned = discoveryProbes(collections, 'none');
    const of = (href: string, method: string) =>
      planned.find((p) => p.collection.href === href && p.method === method);
    assertMatch(
      of('/sap/bc/adt/security/reentranceticket', 'GET')?.skipped,
      /secret/,
    );
    assertMatch(
      of('/sap/bc/adt/debugger/listeners', 'GET')?.skipped,
      /debugger/,
    );
    assert.equal(of('/sap/bc/adt/abapgit/repos', 'POST')?.skipped, undefined);
  });
});

describe('the clients source', () => {
  let recorded: Awaited<ReturnType<typeof recordMembers>>;
  before(async () => {
    recorded = await recordMembers();
  });
  const find = (handler: string, member: string) =>
    recorded.members.find((m) => m.handler === handler && m.member === member);

  it('takes each endpoint from the request the member builds, sending nothing', () => {
    assertEqual(find('getClass()', 'create')?.requests, [
      { method: 'POST', path: '/sap/bc/adt/oo/classes' },
    ]);
    assert.notEqual(find('getClass()', 'create')?.pair, undefined);
    assertEqual(find('getProgram()', 'lock')?.requests, [
      {
        method: 'POST',
        path: '/sap/bc/adt/programs/programs/{name}',
        action: 'LOCK',
      },
    ]);
    assert.notEqual(find('getClass()', 'readMetadata')?.call, undefined);
  });

  it('lists every member it cannot record, with the reason, and drops none', () => {
    assertMatch(
      find('getRequest()', 'create')?.skipped,
      /^skipped: the server assigns/,
    );
    assertMatch(
      find('getClass()', 'getVersionSource')?.skipped,
      /^skipped: needs a URI/,
    );
    for (const spec of DEBUGGERS)
      for (const member of prototypeMembers(spec.prototype))
        assertMatch(find(spec.label, member)?.skipped, /debugging session/);
    const clients = clientsOn(recordingConnection());
    for (const spec of handlerSpecs(clients)) {
      const handler = spec.of(clients);
      for (
        let level = Object.getPrototypeOf(handler);
        level && level !== Object.prototype;
        level = Object.getPrototypeOf(level)
      )
        for (const name of Object.getOwnPropertyNames(level)) {
          if (name === 'constructor') continue;
          if (
            typeof Object.getOwnPropertyDescriptor(level, name)?.value !==
            'function'
          )
            continue;
          const listed =
            Boolean(find(spec.label, name)) ||
            recorded.helpers.includes(`${spec.label}.${name}`);
          assert.equal(
            `${spec.label}.${name}: ${listed}`,
            `${spec.label}.${name}: true`,
          );
        }
    }
    // A call for every member sent; a skipped one has none, but a member
    // that sends a LOCK keeps its call for a temporary object.
    for (const member of recorded.members)
      assert.equal(
        Boolean(member.call) !== Boolean(member.skipped) ||
          member.skipped === LOCK_SKIP,
        true,
      );
  });
});

describe('what goes on the wire', () => {
  it('none: an envelope part carries neither header', async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 400, body: '' },
    );
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const probes = system.seen.filter(
      (s) => s.part && !s.url.endsWith(PROBE_NAME.toLowerCase()),
    );
    assertEqual(
      probes.map((p) => `${p.method} ${p.url}`),
      [
        'GET /sap/bc/adt/probe/things',
        'POST /sap/bc/adt/probe/things',
        'GET /sap/bc/adt/probe/reads',
      ],
    );
    for (const probe of probes) {
      assert.equal(probe.headers.accept, undefined);
      assert.equal(probe.headers['content-type'], undefined);
    }
    const rows = result.corpus?.rows ?? [];
    for (const row of rows) {
      assertEqual(row.onWire, [{ accept: null, contentType: null }]);
      assert.equal(row.wireNote, 'none on the wire');
      assert.equal(row.ran, 'batched');
    }
  });

  it('bogus: each part carries the probe type in its one header, the other as in corpus', async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : {
            status: 406,
            body: NOT_ACCEPTABLE('application/vnd.probe.thing+xml'),
          },
    );
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'bogus',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const probes = system.seen.filter(
      (s) => s.part && !s.url.endsWith(PROBE_NAME.toLowerCase()),
    );
    const type = 'application/vnd.probe.thing+xml';
    assertEqual(
      probes.map((p) => [
        p.method,
        p.url,
        p.headers.accept,
        p.headers['content-type'],
      ]),
      [
        ['GET', '/sap/bc/adt/probe/things', PROBE_TYPE, undefined],
        ['POST', '/sap/bc/adt/probe/things', PROBE_TYPE, type],
        ['POST', '/sap/bc/adt/probe/things', undefined, PROBE_TYPE],
        ['GET', '/sap/bc/adt/probe/reads', PROBE_TYPE, undefined],
      ],
    );
    assertEqual(
      result.corpus?.needs?.map((n) => [n.endpoint, n.needs]),
      [
        ['GET /sap/bc/adt/probe/reads', 'accept'],
        ['GET /sap/bc/adt/probe/things', 'accept'],
        ['POST /sap/bc/adt/probe/things', 'accept'],
      ],
    );
    const row = result.corpus?.rows[0] as ICorpusRow;
    assert.equal(
      row.named.acceptedText,
      'Accepted content types: application/vnd.probe.thing+xml',
    );
  });

  describe('a request of its own, through the real connection', () => {
    let server: http.Server;
    let url = '';
    const received: http.IncomingHttpHeaders[] = [];
    before(async () => {
      server = http.createServer((request, response) => {
        request.resume();
        request.on('end', () => {
          if (request.url?.startsWith('/sap/bc/adt/x'))
            received.push(request.headers);
          response.writeHead(200, {
            'content-type': 'text/plain',
            'x-csrf-token': 'token',
            // The session the connection's logon expects to be opened.
            'set-cookie': 'SAP_SESSIONID_X=1; path=/',
          });
          response.end('ok');
        });
      });
      await new Promise<void>((resolve) =>
        server.listen(0, '127.0.0.1', resolve),
      );
      const address = server.address() as { port: number };
      url = `http://127.0.0.1:${address.port}`;
    });
    after(() => new Promise<void>((resolve) => server.close(() => resolve())));

    it('none: no Accept; a body keeps the Content-Type the connection adds, and the row says so', async () => {
      const { createConnection } = require('@mcp-abap-adt/connection');
      const { BasicAuthProvider } = require('@mcp-abap-adt/auth-providers');
      const connection = onTheWire(
        createConnection({
          config: {
            url,
            authType: 'basic',
            username: 'u',
            password: 'p',
            client: '001',
          },
          credential: new BasicAuthProvider('u', 'p'),
          system: 'onprem',
          transport: 'http',
        }),
      ) as IAbapConnection & { disconnect?: () => Promise<void> };
      await connection.connect();
      const shaped = traced(gate(connection, {}), {
        shape: headerShape('none', false),
      });
      const send = async (request: IAbapRequestOptions): Promise<ICapture> => {
        const capture: ICapture = { requests: [] };
        await current.run(capture, () => shaped.makeAdtRequest(request));
        return capture;
      };
      received.length = 0;
      const get = await send({
        url: '/sap/bc/adt/x',
        method: 'GET',
        timeout: 0,
        headers: { Accept: '', 'Content-Type': '' },
      });
      const post = await send({
        url: '/sap/bc/adt/x',
        method: 'POST',
        timeout: 0,
        data: 'fake',
        headers: { Accept: '', 'Content-Type': '' },
      });
      assert.equal(received[0].accept, undefined);
      assert.equal(received[0]['content-type'], undefined);
      assertEqual(get.onWire, [{ accept: null, contentType: null }]);
      assert.equal(wireNote('none', get.onWire ?? []), 'none on the wire');
      assert.equal(received[1].accept, undefined);
      assert.equal(received[1]['content-type'], 'text/plain; charset=utf-8');
      assertEqual(post.onWire, [
        { accept: null, contentType: 'text/plain; charset=utf-8' },
      ]);
      assert.equal(
        wireNote('none', post.onWire ?? []),
        'defaults-not-removable',
      );
    });
  });
});

function row(overrides: Partial<ICorpusRow>): ICorpusRow {
  return {
    source: 'clients',
    group: 'getClass()',
    label: 'create',
    endpoint: { method: 'POST', path: '/sap/bc/adt/oo/classes' },
    requests: [{ method: 'POST', path: '/sap/bc/adt/oo/classes' }],
    onWire: [],
    named: emptyNamed(),
    ran: 'batched',
    ...overrides,
  };
}

describe('the report and the summary', () => {
  const refused = row({
    status: 406,
    asked: { accept: 'application/a+xml', contentType: 'application/c+xml' },
    named: {
      ...emptyNamed(),
      acceptedText:
        'Accepted content types: application/vnd.sap.adt.oo.classes.v4+xml',
      supportedAccept: ['application/vnd.sap.adt.oo.classes.v4+xml'],
    },
  });
  const unsupported = row({
    label: 'update',
    endpoint: {
      method: 'PUT',
      path: '/sap/bc/adt/oo/classes/{name}/source/main',
    },
    status: 415,
    asked: { accept: 'text/plain', contentType: 'application/x' },
    sapMessage: 'Supported: text/plain',
    named: {
      ...emptyNamed(),
      inMessage: ['text/plain'],
      supportedContentType: ['application/xml'],
    },
  });
  const corpus: ICorpus = {
    source: 'clients',
    headers: 'corpus',
    startedAt: '2026-10-18T00:00:00.000Z',
    rows: [
      refused,
      unsupported,
      row({ label: 'read', status: 404 }),
      row({ label: 'lock', status: 404 }),
      row({ label: 'getVersionSource', skipped: 'skipped: needs a URI' }),
      row({
        label: 'activate',
        status: 200,
        afterWrite: { exists: true, status: 200 },
      }),
    ],
    removals: [
      {
        label: 'clients: getClass() Z_HPEC_PROBE',
        removed: true,
        detail: 'deleted (200)',
      },
    ],
  };

  it('counts per status, lists every endpoint per status and every 406 and 415 with what was named', () => {
    const md = renderCorpusMarkdown(corpus);
    assertContains(md, '| 404 | 2 |');
    assertContains(md, '| skipped | 1 |');
    assertContains(md, '#### 404');
    assertContains(md, '- POST /sap/bc/adt/oo/classes — getClass().read');
    assertContains(
      md,
      '| 406 | POST /sap/bc/adt/oo/classes — getClass().create | Accept: application/a+xml; Content-Type: application/c+xml | Accepted content types: application/vnd.sap.adt.oo.classes.v4+xml | application/vnd.sap.adt.oo.classes.v4+xml |',
    );
    assertContains(
      md,
      '| 415 | PUT /sap/bc/adt/oo/classes/{name}/source/main — getClass().update',
    );
    assertContains(md, '**exists: created, removed in the cleanup**');
    assertContains(
      md,
      '- removed: clients: getClass() Z_HPEC_PROBE — deleted (200)',
    );
  });

  it('lists every corpus pair the system refused', () => {
    assertEqual(
      refusedCorpusPairs(corpus).map((r) => r.label),
      ['create', 'update'],
    );
    assertEqual(refusedCorpusPairs({ ...corpus, headers: 'bogus' }), []);
    assertContains(
      renderCorpusMarkdown(corpus),
      '- 406 POST /sap/bc/adt/oo/classes — getClass().create: sent Accept: application/a+xml; Content-Type: application/c+xml; named application/vnd.sap.adt.oo.classes.v4+xml',
    );
  });

  it('shows per endpoint the values named in any mode', () => {
    const bogus: ICorpus = {
      ...corpus,
      headers: 'bogus',
      rows: [
        row({
          status: 415,
          named: {
            ...emptyNamed(),
            supportedText:
              'Supported Media Types: application/vnd.sap.adt.oo.classes.v4+xml',
          },
        }),
      ],
    };
    const named = namedPerEndpoint([corpus, bogus]);
    const create = named.find(
      (entry) => entry.endpoint === 'clients: POST /sap/bc/adt/oo/classes',
    );
    assertEqual(create?.accept, ['application/vnd.sap.adt.oo.classes.v4+xml']);
    assertEqual(create?.contentType, [
      'application/vnd.sap.adt.oo.classes.v4+xml',
    ]);
    assertEqual(create?.seenIn, ['corpus: 406', 'bogus: 415']);
    assertContains(
      renderNamedSummary([corpus, bogus]),
      '| clients: POST /sap/bc/adt/oo/classes | application/vnd.sap.adt.oo.classes.v4+xml | application/vnd.sap.adt.oo.classes.v4+xml |',
    );
  });
});

describe('a write that created something', () => {
  it('is recorded, removed in the finally, and listed loudly', async () => {
    let exists = false;
    const system = fakeSystem((request) => {
      const uri = `/sap/bc/adt/probe/things/${PROBE_NAME.toLowerCase()}`;
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (
        request.method === 'POST' &&
        request.url === '/sap/bc/adt/probe/things'
      ) {
        exists = true;
        return { status: 201 };
      }
      if (request.url === uri)
        return exists
          ? { status: 200, body: `<thing name="${PROBE_NAME}"/>` }
          : { status: 404 };
      if (request.url === '/sap/bc/adt/deletion/delete') {
        assertContains(request.body, `adtcore:uri="${uri}"`);
        exists = false;
        return { status: 200 };
      }
      return { status: 404 };
    });
    const { loud, out } = output();
    const dir = tempDir();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'corpus',
      interrupt: new Interrupt(),
      outDir: dir,
      clientOptions: async () => ({}),
      out,
    });
    const post = result.corpus?.rows.find((r) => r.endpoint?.method === 'POST');
    assert.equal(post?.afterWrite?.exists, true);
    assertEqual(result.corpus?.removals, [objectContaining({ removed: true })]);
    assert.equal(exists, false);
    assertContains(loud.join('\n'), '1 write probe(s) created the probe name');
    assertContains(
      fs.readFileSync(result.files[1], 'utf8'),
      '**exists: created, removed in the cleanup**',
    );
  });

  it('a removal that fails is listed loudly as not removed', async () => {
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (request.url.endsWith(PROBE_NAME.toLowerCase()))
        return { status: 200, body: PROBE_NAME };
      return { status: request.method === 'POST' ? 201 : 404 };
    });
    const { loud, out } = output();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
    });
    assertEqual(result.corpus?.removals, [
      objectContaining({ removed: false }),
    ]);
    assertContains(loud.join('\n'), 'could not be removed');
  });
});

describe('every member of a header-taking contract', () => {
  it('has a row: probed, or skipped with its reason', async () => {
    const { members } = await recordMembers();
    const has = (handler: string, member: string) =>
      members.find(
        (m) =>
          m.handler === handler &&
          m.member === member &&
          (m.call !== undefined || /^skipped: \S/.test(m.skipped ?? '')),
      );
    const label = (handler: string, member: string): [string, string] => {
      if (handler === 'getClass() / getLocal*()') return ['getClass()', member];
      if (handler === 'executors (scheduleTrace)')
        return ['getClassExecutor()', member];
      return [handler, member];
    };
    const missing = KNOWN_PAIRS.map((pair) => label(pair.handler, pair.member))
      .filter(([handler, member]) => !has(handler, member))
      .map(([handler, member]) => `${handler}.${member}`);
    assertEqual(missing, []);
    for (const handler of [
      'getPackage()',
      'getAppendStructure()',
      'getAuthorizationField()',
      'getBehaviorDefinition()',
      'getBehaviorImplementation()',
      'getEnhancement()',
      'getFunctionInclude()',
      'getScalarFunction()',
      'getScalarFunctionImplementation()',
      'getServiceBinding()',
    ])
      assert.equal(
        members.some((m) => m.handler === handler),
        true,
      );
  });
});

describe('what each endpoint needs', () => {
  const bogusRow = (
    label: string,
    bogus: 'accept' | 'content-type',
    status: number | undefined,
    extra: Partial<ICorpusRow> = {},
  ) => row({ label, bogus, status, ...extra });

  it("classifies accept, content-type, both, neither and unknown, by the order of SAP's REST framework", () => {
    const dump =
      '<html><head><style>x{}</style></head><body>Application Server Error 500 Internal Server Error Dereferencing of the NULL reference Server time: 1</body></html>';
    const rows = [
      bogusRow('a', 'accept', 406, {
        named: {
          ...emptyNamed(),
          acceptedText: 'Accepted content types: application/a+xml',
        },
      }),
      bogusRow('a', 'content-type', 200),
      bogusRow('c', 'accept', 200),
      bogusRow('c', 'content-type', 415, {
        named: { ...emptyNamed(), supportedContentType: ['application/c+xml'] },
      }),
      bogusRow('b', 'accept', 406, {
        named: {
          ...emptyNamed(),
          acceptedText: 'Accepted content types: application/b+xml',
        },
      }),
      bogusRow('b', 'content-type', 415),
      bogusRow('n', 'accept', 200, {
        pair: { accept: 'application/n+xml', contentType: 'application/n+xml' },
      }),
      bogusRow('n', 'content-type', 201),
      // A content error is no proof the header was let through.
      bogusRow('i', 'accept', 400, { sapType: 'ExceptionInvalidData' }),
      bogusRow('i', 'content-type', 200),
      bogusRow('x', 'accept', 500, { body: dump }),
      bogusRow('m', 'accept', 405),
      bogusRow('u', 'accept', 404),
      bogusRow('g', 'accept', 200, {
        pair: { contentType: 'application/g+xml' },
      }),
      row({ label: 's', skipped: 'skipped: needs a URI' }),
      bogusRow('h', 'accept', 400, { sapType: 'ExceptionResourceBadRequest' }),
    ];
    // A none run's 400 acceptHeaderMissing shows the Accept check.
    const none = [
      row({
        label: 'h',
        status: 400,
        sapMessage:
          'Request could not be understood by the server due to malformed syntax: Accept header missing',
      }),
    ];
    const needs = Object.fromEntries(
      classifyNeeds(rows, none).map((entry) => [
        entry.endpoint.split('.')[1].split(' ')[0],
        entry,
      ]),
    );
    assert.equal(needs.a.needs, 'accept');
    assertEqual(needs.a.namedAccept, ['application/a+xml']);
    assert.equal(needs.c.needs, 'content-type');
    assertEqual(needs.c.namedContentType, ['application/c+xml']);
    assert.equal(needs.b.needs, 'both');
    assert.equal(needs.n.needs, 'neither');
    assert.equal(
      needs.n.detail,
      'Accept: not checked (200); Content-Type: not checked (201)',
    );
    assertEqual(needs.n.tableNotes, [
      'the pair table lists Accept application/n+xml; the resource does not check Accept (a bogus one got 200)',
      'the pair table lists Content-Type application/n+xml; the resource does not check Content-Type (a bogus one got 201)',
    ]);
    assert.equal(needs.i.needs, 'unknown');
    assertContains(needs.i.detail, '400 ExceptionInvalidData');
    assert.equal(needs.x.needs, 'unknown');
    assert.equal(
      needs.x.detail,
      'Accept: unknown (500 dump or router: Dereferencing of the NULL reference); Content-Type: no body',
    );
    assertContains(needs.m.detail, '405 method not implemented');
    assert.equal(needs.u.needs, 'unknown');
    assertContains(needs.u.detail, '404 (no SAP exception)');
    assert.equal(needs.g.needs, 'neither');
    assertEqual(needs.g.tableNotes, [
      'the pair table lists Content-Type application/g+xml for a request without a body',
    ]);
    assert.equal(needs.s.needs, 'unknown');
    assertContains(needs.s.detail, 'skipped: needs a URI');
    assert.equal(needs.h.needs, 'accept');
    assert.equal(
      needs.h.accept.reason,
      '400 acceptHeaderMissing without Accept',
    );
    const md = needsLines(classifyNeeds(rows)).join('\n');
    assertContains(md, '| both | 1 |');
    assertContains(md, '#### needs: accept');
  });
});

describe('a clients run', () => {
  it('sends writes with a fake body, no LOCK, and Content-Type only with a body', async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 404 },
    );
    const result = await runCorpus({
      connection: system.connection,
      source: 'clients',
      mode: 'corpus',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const parts = system.seen.filter((s) => s.part);
    assert.equal(
      parts.some((p) => p.url.includes('_action=LOCK')),
      false,
    );
    const create = parts.find(
      (p) => p.method === 'POST' && p.url === '/sap/bc/adt/oo/classes',
    );
    assertContains(create?.body, 'probe:errorCorpus');
    assert.notEqual(create?.headers['content-type'], undefined);
    const read = parts.find(
      (p) =>
        p.method === 'GET' &&
        p.url ===
          `/sap/bc/adt/oo/classes/${PROBE_NAME.toLowerCase()}/source/main`,
    );
    assert.notEqual(read, undefined);
    assert.equal(read?.headers['content-type'], undefined);
    const lock = result.corpus?.rows.find(
      (r) => r.group === 'getClass()' && r.label === 'lock',
    );
    assertMatch(lock?.skipped, /takes no locks/);
    assert.equal(
      result.corpus?.removals.every((r) => r.removed),
      true,
    );
  });
});

describe('the header corpus', () => {
  it('puts the Content-Type discovery lists beside what the none and bogus runs named', () => {
    const [things] = parseDiscovery(DISCOVERY);
    const at = (
      headers: 'corpus' | 'none' | 'bogus',
      rows: ICorpusRow[],
    ): ICorpus => ({
      source: 'discovery',
      headers,
      startedAt: '2026-10-18T00:00:00.000Z',
      rows,
      removals: [],
    });
    const base = {
      source: 'discovery' as const,
      group: 'Probe',
      label: 'Things',
      endpoint: { method: 'POST', path: '/sap/bc/adt/probe/things' },
      collection: things,
    };
    const md = renderNamedSummary([
      at('corpus', [row({ ...base, status: 400 })]),
      at('none', [
        row({
          ...base,
          status: 406,
          named: {
            ...emptyNamed(),
            acceptedText:
              'Accepted content types: application/vnd.probe.result+xml',
          },
        }),
      ]),
      at('bogus', [
        row({
          ...base,
          bogus: 'accept',
          status: 406,
          named: { ...emptyNamed(), supportedAccept: ['application/x+xml'] },
        }),
        row({
          ...base,
          bogus: 'content-type',
          status: 415,
          named: {
            ...emptyNamed(),
            inMessage: ['application/vnd.probe.thing+xml'],
          },
        }),
      ]),
    ]);
    assertContains(
      md,
      '| POST /sap/bc/adt/probe/things | Content-Type application/vnd.probe.thing+xml | application/vnd.probe.result+xml |  | application/x+xml | application/vnd.probe.thing+xml | both (Accept: checked (406); Content-Type: checked (415)) |',
    );
  });
});

describe('time', () => {
  const run = (sequential: boolean) =>
    runCorpus({
      connection: fakeSystem((request) =>
        request.url === '/sap/bc/adt/discovery'
          ? { status: 200, body: DISCOVERY }
          : { status: 404 },
      ).connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      sequential,
    });

  it('records each envelope: parts, bytes, ms, ms per part; each row its envelope', async () => {
    const { corpus } = await run(false);
    assertLength(corpus?.envelopes, 1);
    const [envelope] = corpus?.envelopes ?? [];
    // Three probes and the read after the POST.
    assert.equal(envelope.parts, 4);
    assertCompare(envelope.bytes, '>', 0);
    assertCloseTo(envelope.msPerPart, envelope.ms / 4);
    for (const r of corpus?.rows ?? []) {
      assert.equal(r.envelope, envelope.id);
      assert.equal(r.ms, envelope.msPerPart);
    }
    assertContains(
      renderCorpusMarkdown(corpus as ICorpus),
      '| parts per envelope | 1 | 4 | 4 | 4 |',
    );
  });

  it('--sequential: no envelope, the wall time of each request', async () => {
    const { corpus } = await run(true);
    assertEqual(corpus?.envelopes, []);
    assert.equal(corpus?.sequential, true);
    for (const r of corpus?.rows ?? []) {
      assert.equal(r.envelope, undefined);
      assert.equal(typeof r.ms, 'number');
      assert.equal(r.ran, 'sequential: --sequential');
    }
  });

  it('gives total, median and p95', () => {
    assertEqual(stats([5, 1, 3, 2, 4]), {
      count: 5,
      total: 15,
      median: 3,
      p95: 5,
    });
    assertEqual(stats([]), { count: 0, total: 0, median: 0, p95: 0 });
  });
});

describe('a refused corpus pair', () => {
  it('is a 406 to the Accept sent, or a 415 to the Content-Type sent — nothing else', () => {
    const corpus = (rows: ICorpusRow[]): ICorpus => ({
      source: 'discovery',
      headers: 'corpus',
      startedAt: '',
      rows,
      removals: [],
    });
    const refused = refusedCorpusPairs(
      corpus([
        row({
          label: 'a',
          status: 406,
          asked: { contentType: 'application/x' },
        }),
        row({
          label: 'b',
          status: 415,
          asked: { contentType: 'application/x' },
        }),
        row({ label: 'c', status: 406, asked: { accept: 'application/y' } }),
        row({ label: 'd', status: 415, asked: { accept: 'application/y' } }),
      ]),
    );
    assertEqual(
      refused.map((r) => r.label),
      ['b', 'c'],
    );
  });
});

describe('a call that throws on the answer', () => {
  it('keeps the answer it threw with', async () => {
    const wire = { status: 404, statusText: '', headers: {}, data: 'gone' };
    const [capture] = await runCalls({
      calls: [
        async () => {
          throw Object.assign(
            new Error('Request failed with status code 404'),
            {
              response: wire,
            },
          );
        },
      ],
      batched: false,
      connection: recordingConnection(),
      direct: undefined,
      onBatch: () => undefined,
    });
    assert.equal(capture.wire, wire);
    assert.equal(capture.failure, 'Request failed with status code 404');
  });
});

/** A discovery document of `count` GET-only collections, `/sap/bc/adt/probe/c<n>`. */
function manyCollections(count: number, withAccept = false): string {
  let collections = '';
  for (let n = 1; n <= count; n++)
    collections += `<app:collection href="/sap/bc/adt/probe/c${n}"><atom:title>C${n}</atom:title>${withAccept ? '<app:accept>application/x+xml</app:accept>' : ''}</app:collection>`;
  return `<?xml version="1.0" encoding="utf-8"?><app:service xmlns:app="http://www.w3.org/2007/app" xmlns:atom="http://www.w3.org/2005/Atom"><app:workspace><atom:title>Probe</atom:title>${collections}</app:workspace></app:service>`;
}

const DUMP =
  '<html><body>Application Server Error 500 Internal Server Error Dereferencing of the NULL reference</body></html>';

/** A system where the part `bad` dumps, and its dump answers for every part of its envelope. */
function dumpingSystem(document: string, bad: string) {
  let envelope: string[] = [];
  const system = fakeSystem((request) => {
    if (request.url === '/sap/bc/adt/discovery')
      return { status: 200, body: document };
    if (request.part && envelope.includes(bad))
      return { status: 500, body: DUMP };
    return request.url === bad ? { status: 500, body: DUMP } : { status: 404 };
  });
  const make = system.connection.makeAdtRequest.bind(system.connection);
  (system.connection as { makeAdtRequest: unknown }).makeAdtRequest = (
    request: IAbapRequestOptions,
  ) => {
    // Which parts this envelope carries, before the fake answers them.
    envelope =
      request.url === '/sap/bc/adt/communication/batch'
        ? String(request.data)
            .split('\r\n')
            .filter((line) => / HTTP\/1\.1$/.test(line))
            .map((line) => line.split(' ')[1])
        : [];
    return make(request);
  };
  return system;
}

describe('a poisoned envelope', () => {
  const splitRun = (count: number, badIndex: number) => {
    const bad = `/sap/bc/adt/probe/c${badIndex}`;
    const system = dumpingSystem(manyCollections(count), bad);
    return {
      bad,
      system,
      run: runCorpus({
        connection: system.connection,
        source: 'discovery',
        mode: 'none',
        interrupt: new Interrupt(),
        outDir: tempDir(),
        clientOptions: async () => ({}),
        out: output().out,
        envelopeProbes: count,
      }),
    };
  };

  each(it, [
    // probes, the bad one, envelopes the splitting sends, calls sent alone
    [100, 37, 10 + 10, 1],
    [29, 17, 10 + 3, 1],
  ])(
    'of %i probes is split in tens until the one dumping call is found',
    async (count, badIndex, envelopes, alone) => {
      const { bad, system, run } = splitRun(count, badIndex);
      const { corpus } = await run;
      assertEqual(corpus?.splits, [
        objectContaining({
          parts: count,
          envelopes,
          requestsAlone: alone,
          causes: [`GET ${bad}`],
        }),
      ]);
      // One first envelope, then the splitting's.
      assertLength(corpus?.envelopes, 1 + envelopes);
      // Nothing but the dumping call is sent on its own.
      const direct = system.seen.filter(
        (s) => !s.part && s.url.startsWith('/sap/bc/adt/probe/'),
      );
      assertEqual(
        direct.map((s) => s.url),
        [bad],
      );
      for (const r of corpus?.rows ?? []) {
        if (r.endpoint?.path === bad) {
          assert.equal(r.poisonCause, true);
          assert.equal(r.status, 500);
          continue;
        }
        assert.equal(r.status, 404);
        assertMatch(r.settled?.path, /^env 1 → group \d+( → group \d+)?$/);
        assertMatch(r.ran, /^batched: env 1 → group/);
      }
    },
  );

  it('only when every part answered 500 with the same text: distinct 500s are answers', async () => {
    let n = 0;
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: manyCollections(5) }
        : { status: 500, body: `endpoint error ${n++}` },
    );
    const { corpus } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    assertEqual(corpus?.splits, []);
    assertLength(corpus?.envelopes, 1);
    assert.equal(
      corpus?.rows.every((r) => r.status === 500 && r.ran === 'batched'),
      true,
    );
  });

  it('an envelope with no answer is neither split nor resent', async () => {
    const system = fakeSystem(() => ({
      status: 200,
      body: manyCollections(5),
    }));
    const make = system.connection.makeAdtRequest.bind(system.connection);
    (system.connection as { makeAdtRequest: unknown }).makeAdtRequest = (
      request: IAbapRequestOptions,
    ) =>
      request.url === '/sap/bc/adt/communication/batch'
        ? Promise.reject(new Error('socket hang up'))
        : make(request);
    const { corpus } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    assertEqual(
      system.seen.filter((s) => s.url !== '/sap/bc/adt/discovery'),
      [],
    );
    for (const r of corpus?.rows ?? [])
      assert.equal(r.failure, 'envelope failed: socket hang up');
  });

  it('never resends a write', async () => {
    const bad = '/sap/bc/adt/probe/c2';
    const system = dumpingSystem(manyCollections(4, true), bad);
    const { corpus } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const posts = system.seen.filter(
      (s) => s.method === 'POST' && s.url.startsWith('/sap/bc/adt/probe/'),
    );
    // Each POST probe went out once, in the first envelope.
    assertLength(posts, 4);
    for (const r of corpus?.rows ?? [])
      if (r.endpoint?.method === 'POST')
        assert.equal(r.failure, 'poisoned, not resent: write; after: absent');
  });
});

describe('the ledger holds every write before it is sent', () => {
  it('Ctrl-C during a write that creates: the read never goes, the finally still deletes', async () => {
    const interrupt = new Interrupt();
    let exists = false;
    const uri = `/sap/bc/adt/probe/things/${PROBE_NAME.toLowerCase()}`;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (
        request.method === 'POST' &&
        request.url === '/sap/bc/adt/probe/things'
      ) {
        exists = true;
        interrupt.stop();
        return { status: 201 };
      }
      if (request.url === uri)
        return exists ? { status: 200, body: PROBE_NAME } : { status: 404 };
      if (request.url === '/sap/bc/adt/deletion/delete') {
        exists = false;
        return { status: 200 };
      }
      return { status: 404 };
    });
    const { corpus } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt,
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      sequential: true,
    });
    assert.equal(corpus?.error, 'interrupted (SIGINT)');
    assert.equal(exists, false);
    assertEqual(corpus?.removals, [objectContaining({ removed: true })]);
  });

  it('a read that fails after the write: the finally still deletes', async () => {
    let exists = false;
    const uri = `/sap/bc/adt/probe/things/${PROBE_NAME.toLowerCase()}`;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (
        request.method === 'POST' &&
        request.url === '/sap/bc/adt/probe/things'
      ) {
        exists = true;
        return { status: 201 };
      }
      if (request.url === uri)
        return exists ? { status: 500 } : { status: 404 };
      if (request.url === '/sap/bc/adt/deletion/delete') {
        exists = false;
        return { status: 200 };
      }
      return { status: 404 };
    });
    const { corpus } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const post = corpus?.rows.find((r) => r.endpoint?.method === 'POST');
    assert.equal(post?.afterWrite?.exists, 'unknown');
    assert.equal(exists, false);
    assertEqual(corpus?.removals, [objectContaining({ removed: true })]);
  });
});

describe('the logon is the authorization check', () => {
  each(it, [
    // What the connection's connect() throws, measured against a local server.
    [
      401,
      Object.assign(new Error('the user or password was refused'), {
        cause: { status: 401 },
      }),
    ],
    [
      403,
      Object.assign(new Error('Request failed with status code 403'), {
        status: 403,
      }),
    ],
  ])(
    'a %i at connect prints the Oops and sends nothing else',
    async (status, thrown) => {
      let opened = 0;
      const dir = tempDir();
      const { lines, out } = output();
      let asked = false;
      const result = await runCorpus({
        open: async () => {
          opened++;
          throw thrown;
        },
        source: 'discovery',
        mode: 'none',
        interrupt: new Interrupt(),
        outDir: dir,
        clientOptions: async () => {
          asked = true;
          return {};
        },
        out,
      });
      assert.equal(result.exitCode, 2);
      assert.equal(
        lines[lines.length - 1],
        `Oops: no authorization (${status})`,
      );
      assert.equal(opened, 1);
      assert.equal(asked, false);
      // Nothing else was sent; the report is written, marked.
      assert.equal(
        result.corpus.error,
        `stopped: authorization (${status}, logon) at logon`,
      );
      assertLength(fs.readdirSync(dir), 2);
    },
  );
});

describe('a poisoned write', () => {
  it('is read after, recorded `after: exists`, listed, and deleted by the cleanup', async () => {
    const bad = '/sap/bc/adt/probe/c2';
    const created = new Set<string>();
    let envelope: string[] = [];
    const document = manyCollections(3, true);
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: document };
      if (request.method === 'POST' && request.url === '/sap/bc/adt/probe/c1')
        created.add(`/sap/bc/adt/probe/c1/${PROBE_NAME.toLowerCase()}`);
      if (request.url === '/sap/bc/adt/deletion/delete') {
        created.clear();
        return { status: 200 };
      }
      if (request.part && envelope.includes(bad))
        return { status: 500, body: DUMP };
      if (created.has(request.url)) return { status: 200, body: PROBE_NAME };
      return request.url === bad
        ? { status: 500, body: DUMP }
        : { status: 404 };
    });
    const make = system.connection.makeAdtRequest.bind(system.connection);
    (system.connection as { makeAdtRequest: unknown }).makeAdtRequest = (
      request: IAbapRequestOptions,
    ) => {
      envelope =
        request.url === '/sap/bc/adt/communication/batch'
          ? String(request.data)
              .split('\r\n')
              .filter((line) => / HTTP\/1\.1$/.test(line))
              .map((line) => line.split(' ')[1])
          : [];
      return make(request);
    };
    const { corpus, files } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const post = corpus?.rows.find(
      (r) =>
        r.endpoint?.path === '/sap/bc/adt/probe/c1' &&
        r.endpoint.method === 'POST',
    );
    assert.equal(post?.failure, 'poisoned, not resent: write; after: exists');
    assertEqual(corpus?.splits?.[0].writesThatExist, [
      'POST /sap/bc/adt/probe/c1',
    ]);
    assert.equal(created.size, 0);
    assertEqual(
      corpus?.removals.find((r) => r.label.includes('/probe/c1/')),
      objectContaining({ removed: true }),
    );
    assertContains(
      fs.readFileSync(files[1], 'utf8'),
      'Poisoned writes whose object exists after them: POST /sap/bc/adt/probe/c1.',
    );
  });
});

describe('the full run', () => {
  it('phase 1 on the probe name and on temporary objects, phase 2 the write cycle and the update measurement, one header corpus with the time of each phase', async () => {
    const system = objectSystem((request) => {
      // A temporary class checks Accept and names it.
      if (
        request.method === 'GET' &&
        /^\/sap\/bc\/adt\/oo\/classes\/zhp[a-z0-9]+$/.test(request.url) &&
        request.headers.accept === PROBE_TYPE
      )
        return {
          status: 406,
          body: NOT_ACCEPTABLE('application/vnd.sap.adt.oo.classes.v4+xml'),
        };
      return undefined;
    });
    const dir = tempDir();
    const cycles: string[][] = [];
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: dir,
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
      writeCycle: async ({ unknown }) => {
        cycles.push([...unknown]);
        return { evidence: [], removals: [] };
      },
      updateMeasure: async () => ({
        updates: [
          { type: 'class', member: 'update', status: 406, applied: true },
        ],
        removals: [],
      }),
    });
    assert.equal(result.exitCode, 0);
    const file = result.file as NonNullable<typeof result.file>;
    assertEqual(
      file.phases.map((phase) => phase.name.split(':')[0]),
      ['phase 1', 'phase 2', 'phase 2'],
    );
    assertEqual(file.updates, [
      { type: 'class', member: 'update', status: 406, applied: true },
    ]);
    assertCompare(file.totalMs, '>', 0);
    const entry = file.entries.find(
      (e) => e.endpoint === 'GET /sap/bc/adt/oo/classes/{name}',
    );
    assert.equal(entry?.needs, 'accept');
    assert.equal(entry?.settledBy, 'phase 1');
    assert.equal(entry?.exists, 'yes');
    assertEqual(entry?.namedAccept, [
      'application/vnd.sap.adt.oo.classes.v4+xml',
    ]);
    // The writes still unknown went to the cycle, and only those.
    for (const keys of cycles)
      assert.equal(
        keys.every((key) => /— (POST|PUT|DELETE) /.test(key)),
        true,
      );
    const names = fs.readdirSync(dir);
    assert.equal(
      names.some((n) => /^header-corpus-.*\.json$/.test(n)),
      true,
    );
    const md = fs.readFileSync(result.files[result.files.length - 1], 'utf8');
    assertContains(md, '| accept |');
    assertContains(md, '| class | update | 406 | yes |');
    assertContains(md, '## Temporary objects');
    assertContains(md, '## Coverage');
  });

  it('a 401 at the logon is the Oops, and nothing runs', async () => {
    const { lines, out } = output();
    const result = await runFull({
      open: async () => {
        throw Object.assign(new Error('refused'), { cause: { status: 401 } });
      },
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
    });
    assert.equal(result.exitCode, 2);
    assert.equal(lines[lines.length - 1], 'Oops: no authorization (401)');
    assert.equal(
      result.file?.endedBy,
      'stopped: authorization (401, logon) at logon',
    );
  });
});

describe('the write cycle evidence', () => {
  it('judges the bad probes of the temporary objects, for the wanted members only', () => {
    const answer = (
      probe: 'known' | 'badAccept' | 'badContentType',
      status: number,
    ) => ({
      probe,
      sent: { accept: 'a', contentType: 'c' },
      mode: 'batched',
      requests: [{ method: 'POST', path: '/sap/bc/adt/oo/classes' }],
      status,
      supportedAccept:
        status === 406 ? ['application/vnd.sap.adt.oo.classes.v4+xml'] : [],
      supportedContentType: [],
    });
    const evidence = evidenceOfRows(
      [
        {
          objectType: 'class',
          member: 'create',
          probes: [
            answer('known', 201),
            answer('badContentType', 415),
            answer('badAccept', 406),
          ],
        },
        {
          objectType: 'class',
          member: 'check',
          probes: [answer('known', 200)],
        },
      ],
      new Set(['getClass().create']),
    );
    assertLength(evidence, 1);
    assert.equal(evidence[0].endpoint, 'POST /sap/bc/adt/oo/classes');
    assert.equal(evidence[0].accept.verdict, 'checked');
    assert.equal(evidence[0].contentType.verdict, 'checked');
    assertEqual(evidence[0].namedAccept, [
      'application/vnd.sap.adt.oo.classes.v4+xml',
    ]);
  });
});

describe('a removal proves what it claims', () => {
  it('removed only on positive evidence; unreadable or a failed delete may remain', () => {
    assert.equal(removalOutcome('absent', 403, 404, 'x').removed, true);
    assert.equal(removalOutcome('not found', 200, 200, 'x').removed, true);
    assert.equal(removalOutcome('not found', 403, 200, 'x').removed, 'unknown');
    assert.equal(
      removalOutcome('unreadable', 200, 403, 'x').removed,
      'unknown',
    );
    assertMatch(
      removalOutcome('unreadable', 403, 403, 'x').detail,
      /^unknown 403: .*may remain$/,
    );
    assert.equal(removalOutcome('exists', 200, 200, 'x').removed, false);
  });

  it('a discovery write whose reads and delete answer 403 is listed loudly as may remain', async () => {
    const uri = `/sap/bc/adt/probe/things/${PROBE_NAME.toLowerCase()}`;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (
        request.method === 'POST' &&
        request.url === '/sap/bc/adt/probe/things'
      )
        return { status: 201 };
      if (request.url === uri || request.url === '/sap/bc/adt/deletion/delete')
        return { status: 403 };
      return { status: 404 };
    });
    const { loud, out } = output();
    const { corpus, files } = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
    });
    assertEqual(corpus?.removals, [objectContaining({ removed: 'unknown' })]);
    assertContains(loud.join('\n'), 'could not be removed or may remain');
    assertContains(loud.join('\n'), `MAY REMAIN discovery: ${uri}`);
    assertContains(fs.readFileSync(files[1], 'utf8'), '**MAY REMAIN**');
  });
});

describe('phase 2 writes', () => {
  it('probe only the members still unknown: the class update, its create as a prerequisite, the cleanup', async () => {
    const created = new Set<string>();
    const bogusSent: string[] = [];
    let locks = 0;
    let unlocks = 0;
    const system = fakeSystem((request) => {
      const { method, url } = request;
      if (Object.values(request.headers).includes(PROBE_TYPE))
        bogusSent.push(`${method} ${url.split('?')[0]}`);
      const name = url.split('/')[6]?.split('?')[0];
      if (method === 'POST' && url === '/sap/bc/adt/oo/classes') {
        const match = /adtcore:name="([^"]+)"/.exec(request.body);
        if (match) created.add(match[1].toLowerCase());
        return { status: 201 };
      }
      if (url.includes('_action=LOCK')) {
        locks++;
        return {
          status: 200,
          body: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>',
        };
      }
      if (url.includes('_action=UNLOCK')) {
        unlocks++;
        return { status: 200 };
      }
      if (url === '/sap/bc/adt/deletion/delete') {
        for (const n of [...created])
          if (request.body.toLowerCase().includes(n)) created.delete(n);
        return { status: 200, body: '<del:deletionResult/>' };
      }
      if (url.startsWith('/sap/bc/adt/oo/classes/') && name)
        return created.has(name.toLowerCase())
          ? {
              status: 200,
              body: url.includes('/source/main')
                ? 'CLASS x DEFINITION. ENDCLASS.'
                : `<class:abapClass adtcore:name="${name}" adtcore:version="inactive"/>`,
            }
          : { status: 404 };
      return { status: 200 };
    });
    const result = await runWriteCycle({
      connection: gate(system.connection, {}),
      clientOptions: {},
      interrupt: new Interrupt(),
      unknown: new Set([
        'getClass().update — PUT /sap/bc/adt/oo/classes/{name}/source/main',
      ]),
      packageName: 'ZPKG',
      transportRequest: '',
    });
    // The bogus headers went to the update alone.
    assertCompare(bogusSent.length, '>', 0);
    assertEqual(
      new Set(
        bogusSent.map((s) => s.replace(/classes\/[^/]+/, 'classes/{name}')),
      ),
      new Set(['PUT /sap/bc/adt/oo/classes/{name}/source/main']),
    );
    assert.equal(locks, unlocks);
    assert.equal(created.size, 0);
    assert.equal(
      result.removals.every((r) => r.removed === true),
      true,
    );
    assertEqual(
      result.evidence.map((e) => e.who.split(' ')[0]),
      ['getClass().update'],
    );
  });
});

describe('the write cycle settles a delete like the object run', () => {
  it('a delete proven by a 404 retires the entry: a name someone makes again is not deleted by the cleanup', async () => {
    // After the delete probes took our class, someone else makes the name again.
    const theirs = new Set<string>();
    const deletes = new Map<string, number>();
    let cleanupTouched = false;
    const system = objectSystem((request) => {
      const url = request.url.split('?')[0].toLowerCase();
      const body = request.body.toLowerCase();
      const known = body.match(/\/oo\/classes\/(zhp[a-z0-9]+clk)/)?.[1];
      if (url === '/sap/bc/adt/deletion/delete' && known) {
        if (theirs.has(known)) cleanupTouched = true;
        const count = (deletes.get(known) ?? 0) + 1;
        deletes.set(known, count);
        // The last delete probe (the known pair): the name is theirs after it.
        if (count === 3) theirs.add(known);
        return undefined;
      }
      for (const name of theirs)
        if (
          url === `/sap/bc/adt/oo/classes/${name}` &&
          request.method === 'GET'
        )
          return { status: 200, body: '<class/>' };
      return undefined;
    });
    const result = await runWriteCycle({
      connection: gate(system.connection, {}),
      clientOptions: {},
      interrupt: new Interrupt(),
      unknown: new Set([
        'getClass().delete — POST /sap/bc/adt/deletion/delete',
      ]),
      packageName: 'ZPKG',
      transportRequest: '',
    });
    assertCompare(theirs.size, '>', 0);
    assert.equal(cleanupTouched, false);
    assert.equal(
      result.removals.some(
        (removal) =>
          removal.removed === true &&
          /deleted by the .* delete probe \(read 404 after\)/.test(
            removal.detail,
          ),
      ),
      true,
    );
  });
});

describe('an authorization problem', () => {
  const exc = (type: string, message: string) =>
    `<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="${type}"/><message lang="EN">${message}</message></exc:exception>`;
  const wire = (
    status: number,
    data: string,
    headers: Record<string, string> = {},
  ) => ({
    status,
    data,
    headers,
  });

  it('is a 401, a CSRF refusal, or a 403 naming authorization — not a missing object or package', () => {
    assertEqual(authorizationProblem(wire(401, '')), {
      status: 401,
      kind: 'no SAP exception',
    });
    assertEqual(
      authorizationProblem(wire(403, 'CSRF token validation failed')),
      {
        status: 403,
        kind: 'CSRF',
      },
    );
    assert.equal(
      authorizationProblem(wire(403, '', { 'x-csrf-token': 'Required' }))?.kind,
      'CSRF',
    );
    assertEqual(
      authorizationProblem(
        wire(
          403,
          exc(
            'ExceptionResourceNoAuthorization',
            'You are not authorized to display this object',
          ),
        ),
      ),
      { status: 403, kind: 'ExceptionResourceNoAuthorization' },
    );
    // Measured 403s that are not the user's authorization:
    assert.equal(
      authorizationProblem(
        wire(
          403,
          exc(
            'ExceptionNoToggleAuthorization',
            'Package failure occurs for toggle Z_HPEC_PROBE',
          ),
        ),
      ),
      undefined,
    );
    assert.equal(
      authorizationProblem(
        wire(
          403,
          exc(
            'ExceptionResourceNoAccess',
            'Tunnel is disabled in ATC settings.',
          ),
        ),
      ),
      undefined,
    );
    assert.equal(
      authorizationProblem(
        wire(
          403,
          exc(
            'ExceptionResourceCreationFailure',
            'Package Z_HPEC_NO_PACKAGE does not exist',
          ),
        ),
      ),
      undefined,
    );
    assert.equal(authorizationProblem(wire(404, '')), undefined);
  });

  it('in the middle of phase 1 stops the run: no new probe, the cleanup runs, the Oops, exit 2, the files marked', async () => {
    const denied = '/sap/bc/adt/probe/c3';
    const document = manyCollections(6, true);
    let exists = false;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: document };
      if (request.url === denied)
        return {
          status: 403,
          body: exc(
            'ExceptionResourceNoAuthorization',
            'You are not authorized',
          ),
        };
      if (request.method === 'POST' && request.url === '/sap/bc/adt/probe/c1') {
        exists = true;
        return { status: 201 };
      }
      if (request.url === `/sap/bc/adt/probe/c1/${PROBE_NAME.toLowerCase()}`)
        return exists ? { status: 200, body: PROBE_NAME } : { status: 404 };
      if (request.url === '/sap/bc/adt/deletion/delete') {
        exists = false;
        return { status: 200 };
      }
      return { status: 404 };
    });
    const { lines, out } = output();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
      // One probe (and its read) per envelope: the stop falls between envelopes.
      envelopeProbes: 1,
    });
    assert.equal(result.exitCode, 2);
    assert.equal(
      lines[lines.length - 1],
      `Oops: authorization problem (403, ExceptionResourceNoAuthorization) at GET ${denied} — fix it and run again`,
    );
    assert.equal(
      result.corpus?.error,
      `stopped: authorization (403, ExceptionResourceNoAuthorization) at GET ${denied}`,
    );
    // Nothing after the refused probe.
    assert.equal(
      system.seen.some((s) => s.url.startsWith('/sap/bc/adt/probe/c4')),
      false,
    );
    // The cleanup ran: what the POST before it created is gone.
    assert.equal(exists, false);
    assertContainsEqual(
      result.corpus?.removals,
      objectContaining({ removed: true }),
    );
    assertContains(
      fs.readFileSync(result.files[1], 'utf8'),
      'stopped: authorization',
    );
  });
});

describe('an authorization type decides first', () => {
  it('"not authorized to modify this package" with an authorization type is a stop', () => {
    assertEqual(
      authorizationProblem({
        status: 403,
        data: AUTH_EXCEPTION(
          'ExceptionResourceNoAuthorization',
          'You are not authorized to modify this package',
        ),
        headers: {},
      }),
      { status: 403, kind: 'ExceptionResourceNoAuthorization' },
    );
    // A type that only mentions authorization is decided by its text.
    assert.equal(
      authorizationProblem({
        status: 403,
        data: AUTH_EXCEPTION(
          'ExceptionNoToggleAuthorization',
          'Package failure occurs for toggle Z_HPEC_PROBE',
        ),
        headers: {},
      }),
      undefined,
    );
  });
});

describe('a stop in any phase of the full run', () => {
  const full = (
    answer: (request: ISeen) => Answer,
    writeCycle?: Parameters<typeof runFull>[0]['writeCycle'],
    interrupt = new Interrupt(),
  ) => {
    const system = fakeSystem(answer);
    const dir = tempDir();
    const { lines, out } = output();
    return runFull({
      open: async () => system.connection,
      interrupt,
      outDir: dir,
      clientOptions: async () => ({}),
      out,
      ...(writeCycle ? { writeCycle } : {}),
    }).then((result) => ({ result, lines, dir, system }));
  };
  const denied = { status: 401 };
  const search = (request: ISeen) =>
    request.url.startsWith('/sap/bc/adt/repository/informationsystem/search')
      ? {
          status: 200,
          body: '<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core"><adtcore:objectReference adtcore:name="CL_REAL_ONE"/></adtcore:objectReferences>',
        }
      : undefined;

  it('at the first discovery read: the report, marked, exit 2', async () => {
    const { result, lines, dir } = await full(() => denied);
    assert.equal(result.exitCode, 2);
    assertMatch(result.file?.error, /^stopped: authorization \(401/);
    assertEqual(result.file?.phases, []);
    assertMatch(
      lines[lines.length - 1],
      /^Oops: authorization problem \(401, .*\) at GET \/sap\/bc\/adt\/discovery/,
    );
    assert.equal(
      fs.readdirSync(dir).some((n) => n.startsWith('header-corpus-')),
      true,
    );
  });

  it("at a later run's discovery read: no later run, exit 2", async () => {
    let reads = 0;
    const { result, system } = await full((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return ++reads >= 3 ? denied : { status: 200, body: DISCOVERY };
      return { status: 404 };
    });
    assert.equal(result.exitCode, 2);
    assertMatch(result.file?.error, /^stopped: authorization \(401/);
    // The third read (the second run's) stopped it: no fourth.
    assertLength(
      system.seen.filter((s) => s.url === '/sap/bc/adt/discovery'),
      3,
    );
  });

  it('on a temporary object: the report, exit 2', async () => {
    const system = objectSystem((request) =>
      // The bogus mode's read of the temporary class is refused; the cleanup's is not.
      /^\/sap\/bc\/adt\/oo\/classes\/zhp[a-z0-9]+$/.test(request.url) &&
      request.method === 'GET' &&
      request.headers.accept === PROBE_TYPE
        ? denied
        : undefined,
    );
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });
    assert.equal(result.exitCode, 2);
    assertMatch(result.file?.error, /^stopped: authorization \(401/);
    // The cleanup still ran, and proved the objects gone.
    assertEqual(unprovenOf(result.file?.removals ?? []), []);
  });

  it('in phase 2 writes: the report, exit 2', async () => {
    const { result } = await full(
      (request) =>
        request.url === '/sap/bc/adt/discovery'
          ? { status: 200, body: DISCOVERY }
          : request.url === '/sap/bc/adt/write-denied'
            ? denied
            : { status: 404 },
      async ({ connection }) => {
        await traced(connection)
          .makeAdtRequest({
            url: '/sap/bc/adt/write-denied',
            method: 'POST',
            timeout: 0,
            data: 'x',
          })
          .catch(() => undefined);
        throw new Interrupted();
      },
    );
    assert.equal(result.exitCode, 2);
    assertMatch(
      result.file?.error,
      /^stopped: authorization \(401, .*\) at POST \/sap\/bc\/adt\/write-denied/,
    );
  });

  it('Ctrl-C in phase 2: the report, exit 130', async () => {
    const interrupt = new Interrupt();
    const { result } = await full(
      (request) =>
        request.url === '/sap/bc/adt/discovery'
          ? { status: 200, body: DISCOVERY }
          : { status: 404 },
      async () => {
        interrupt.stop();
        throw new Interrupted();
      },
      interrupt,
    );
    assert.equal(result.exitCode, 130);
    assert.equal(result.file?.error, 'interrupted (SIGINT)');
  });
});

/** The source of every tools/header-probe file but the gate's own module, comments removed. */
function toolSources(): { file: string; text: string }[] {
  const dir = path.resolve(
    sourceDirOf(__dirname),
    '../../../../tools/header-probe',
  );
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.ts') && name !== 'capture.ts')
    .map((name) => {
      const raw = fs.readFileSync(path.join(dir, name), 'utf8');
      // Block and line comments out: a comment may name what code may not do.
      let text = '';
      for (let i = 0; i < raw.length; i++) {
        if (raw.startsWith('/*', i)) {
          const end = raw.indexOf('*/', i + 2);
          i = end === -1 ? raw.length : end + 1;
          continue;
        }
        if (raw.startsWith('//', i) && raw[i - 1] !== ':') {
          const end = raw.indexOf('\n', i);
          i = end === -1 ? raw.length : end - 1;
          continue;
        }
        text += raw[i];
      }
      return { file: name, text };
    });
}

/** Every request in tools/header-probe goes through the gate (capture.ts): what a scan can see. */
function gateViolations(
  sources: readonly { file: string; text: string }[],
): string[] {
  const found: string[] = [];
  for (const { file, text } of sources) {
    const lines = text.split('\n');
    const say = (index: number, why: string) =>
      found.push(`${file}:${index + 1}: ${why}`);
    const tracedNames = new Set(
      [...text.matchAll(/const (\w+) = traced\(/g)].map((m) => m[1]),
    );
    for (const [index, line] of lines.entries()) {
      if (
        /\.makeAdtRequest\s*[(<]/.test(line) ||
        /makeAdtRequest\.(call|apply|bind)/.test(line)
      )
        say(
          index,
          'makeAdtRequest outside the gate (use send() on a gated or traced connection)',
        );
      if (/new\s+AdtBatchConnection\s*\(/.test(line))
        say(index, 'an envelope built outside the gate (runCalls builds it)');
      if (/\bgetSystemInformation\s*\(/.test(line))
        say(index, 'getSystemInformation outside the gate');
      for (const match of line.matchAll(/\bclientsOn\(\s*([\w.]*)/g)) {
        if (/export function clientsOn\(/.test(line)) continue;
        const argument = match[1];
        const next = argument ? argument : (lines[index + 1] ?? '').trim();
        if (!(next.startsWith('traced') || tracedNames.has(argument)))
          say(index, 'clientsOn on a connection that is not traced');
      }
      if (
        /new\s+Adt(Client|RuntimeClient|Executor|AbapGitClient)\s*\(/.test(line)
      ) {
        const inClientsOn =
          file === 'members.ts' && /^\s+\w+: new Adt/.test(line);
        const inProbeClient =
          file === 'probe.ts' && /return new AdtClient\(connection,/.test(line);
        if (!inClientsOn && !inProbeClient)
          say(index, 'a client built outside clientsOn / Probe.client');
      }
      if (
        /\bresolveSystemContext\(/.test(line) &&
        !/\bimport\b|resolveSystemContext,$/.test(line)
      ) {
        const context = lines
          .slice(Math.max(0, index - 2), index + 1)
          .join(' ');
        if (
          !(
            /resolveSystemContext\(gated\b/.test(line) ||
            /clientOptions/.test(context)
          )
        )
          say(index, 'the system context read off the gate');
      }
      if (
        /\bcreateTestConnection\(/.test(line) &&
        !/\bimport\b|createTestConnection,$/.test(line)
      ) {
        const context = lines
          .slice(Math.max(0, index - 3), index + 1)
          .join(' ');
        if (!/\bopen\b|gateConnect\(/.test(context))
          say(index, 'a connection opened outside gateConnect');
      }
    }
  }
  return found;
}

describe('the gate', () => {
  it('is the one way any request leaves tools/header-probe', () => {
    assertEqual(gateViolations(toolSources()), []);
  });

  it('the scan sees a direct call', () => {
    const sources = [
      ...toolSources(),
      {
        file: 'added.ts',
        text: 'export const x = (c: any) => c.makeAdtRequest({ url: "/x" });\n',
      },
    ];
    assertEqual(gateViolations(sources), [
      'added.ts:1: makeAdtRequest outside the gate (use send() on a gated or traced connection)',
    ]);
  });

  it('traced, clientsOn and runCalls refuse a connection that is not gated', () => {
    const raw = fakeSystem(() => ({ status: 200 })).connection;
    assertThrows(() => traced(raw), /does not send through the gate/);
    assertThrows(() => clientsOn(raw), /does not send through the gate/);
    assert.doesNotThrow(() => traced(gate(raw, {})));
  });

  it('asks the interrupt before every request; its cleanup sibling does not', async () => {
    const system = fakeSystem(() => ({ status: 200 }));
    const interrupt = new Interrupt();
    const gated = gate(system.connection, { interrupt });
    interrupt.stop();
    assertThrows(
      () => gated.makeAdtRequest({ url: '/x', method: 'GET', timeout: 0 }),
      Interrupted,
    );
    await gated
      .cleanup()
      .makeAdtRequest({ url: '/x', method: 'GET', timeout: 0 });
    assertEqual(
      system.seen.map((s) => s.url),
      ['/x'],
    );
  });
});

describe('the run decides its exit once, from its state', () => {
  it('the system context goes through the gate: a 401 there is the authorization stop', async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : request.url === '/sap/bc/adt/core/http/systeminformation'
          ? { status: 401 }
          : { status: 404 },
    );
    const { lines, out } = output();
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async (connection) => {
        // What resolveSystemContext does on cloud.
        await send(connection, {
          url: '/sap/bc/adt/core/http/systeminformation',
          method: 'GET',
          timeout: 0,
        }).catch(() => undefined);
        return {};
      },
      out,
    });
    assert.equal(result.exitCode, 2);
    assertMatch(
      lines[lines.length - 1],
      /^Oops: authorization problem \(401, .*\) at GET \/sap\/bc\/adt\/core\/http\/systeminformation/,
    );
    assert.equal(
      system.seen.some((s) => s.url.startsWith('/sap/bc/adt/probe/')),
      false,
    );
  });

  it('Ctrl-C during the discovery read: the system context is not sent, exit 130, the report marked', async () => {
    const interrupt = new Interrupt();
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery') {
        interrupt.stop();
        return { status: 200, body: DISCOVERY };
      }
      return { status: 404 };
    });
    const result = await runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'none',
      interrupt,
      outDir: tempDir(),
      clientOptions: async (connection) => {
        await send(connection, {
          url: '/sap/bc/adt/core/http/systeminformation',
          method: 'GET',
          timeout: 0,
        });
        return {};
      },
      out: output().out,
    });
    assert.equal(result.exitCode, 130);
    assert.equal(result.corpus.endedBy, 'interrupted (SIGINT)');
    assertEqual(
      system.seen.map((s) => s.url),
      ['/sap/bc/adt/discovery'],
    );
  });

  it('a later discovery read that fails: exit 1, in the full report, no later run', async () => {
    let reads = 0;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return ++reads === 3
          ? { status: 500 }
          : { status: 200, body: DISCOVERY };
      return { status: 404 };
    });
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    assert.equal(result.exitCode, 1);
    assert.equal(
      result.file?.endedBy,
      'failed: The discovery read answered 500 (discovery none)',
    );
    assertLength(
      system.seen.filter((s) => s.url === '/sap/bc/adt/discovery'),
      3,
    );
  });

  each(it, ['single', 'full'] as const)(
    'the first discovery read failing after Ctrl-C (%s run): exit 130, the report written',
    async (kind) => {
      const interrupt = new Interrupt();
      const system = fakeSystem(() => {
        interrupt.stop();
        return { status: 500 };
      });
      const dir = tempDir();
      const common = {
        interrupt,
        outDir: dir,
        clientOptions: async () => ({}),
        out: output().out,
      };
      const result =
        kind === 'single'
          ? await runCorpus({
              ...common,
              connection: system.connection,
              source: 'discovery',
              mode: 'none',
            })
          : await runFull({ ...common, open: async () => system.connection });
      assert.equal(result.exitCode, 130);
      assertCompare(fs.readdirSync(dir).length, '>', 0);
    },
  );
});

describe('the command', () => {
  it('npm run header:discovery is the error corpus; the old probe has no command', () => {
    const scripts = JSON.parse(
      fs.readFileSync(
        path.resolve(sourceDirOf(__dirname), '../../../../package.json'),
        'utf8',
      ),
    ).scripts as Record<string, string>;
    assert.equal(
      scripts['header:discovery'],
      'ts-node tools/header-probe/errorCorpus.ts',
    );
    assert.equal(scripts['header:discovery:next'], undefined);
    assert.equal(
      Object.values(scripts).some((command) =>
        command.includes('header-probe/probe.ts'),
      ),
      false,
    );
    const probe = fs.readFileSync(
      path.resolve(
        sourceDirOf(__dirname),
        '../../../../tools/header-probe/probe.ts',
      ),
      'utf8',
    );
    assert.equal(probe.includes('require.main'), false);
  });
});

describe('--isolate', () => {
  it('sends alone from the start the calls an earlier run found poisoning; the rest batched, no split', async () => {
    const bad = '/sap/bc/adt/probe/c17';
    const once = async (isolate?: ReadonlySet<string>) => {
      const system = dumpingSystem(manyCollections(29), bad);
      const { corpus } = await runCorpus({
        connection: system.connection,
        source: 'discovery',
        mode: 'none',
        interrupt: new Interrupt(),
        outDir: tempDir(),
        clientOptions: async () => ({}),
        out: output().out,
        envelopeProbes: 29,
        ...(isolate ? { isolate } : {}),
      });
      return { corpus, system };
    };
    const first = await once();
    assertEqual(first.corpus.splits?.[0].causes, [`GET ${bad}`]);
    const keys = isolationKeys([first.corpus]);
    const second = await once(keys);
    assertEqual(second.corpus.splits, []);
    assertLength(second.corpus.envelopes, 1);
    const row = second.corpus.rows.find((r) => r.endpoint?.path === bad);
    assert.equal(
      row?.ran,
      'sequential: isolated: an earlier run found it poisoning its envelope (--isolate)',
    );
    assert.equal(row?.status, 500);
    for (const r of second.corpus.rows)
      if (r.endpoint?.path !== bad) {
        assert.equal(r.ran, 'batched');
        assert.equal(r.status, 404);
      }
  });
});

describe('endpoint existence', () => {
  const r = (status: number | undefined, extra: Partial<ICorpusRow> = {}) =>
    row({ status, ...extra });
  it('no from a router 404, the ICF service missing, or a 405; yes from the resource; else unknown', () => {
    assert.equal(
      existenceOf(r(404, { body: 'No suitable resource found' })).exists,
      'no',
    );
    assert.equal(
      existenceOf(
        r(404, { body: '<html><title>Service cannot be reached</title>' }),
      ).exists,
      'no',
    );
    assert.equal(
      existenceOf(r(405, { sapType: 'ExceptionMethodNotSupported' })).exists,
      'no',
    );
    // The resource said the object is missing: the endpoint is there.
    assert.equal(
      existenceOf(r(404, { sapType: 'ExceptionResourceNotFound' })).exists,
      'yes',
    );
    for (const status of [200, 400, 406, 415, 409])
      assert.equal(existenceOf(r(status)).exists, 'yes');
    assert.equal(existenceOf(r(500, { body: 'dump' })).exists, 'unknown');
    assert.equal(existenceOf(r(401)).exists, 'unknown');
    assert.equal(existenceOf(r(undefined, { failure: 'x' })).exists, 'unknown');
  });

  it('per endpoint: any answer from the resource wins; every row is kept', () => {
    const rows = [
      r(405, { endpoint: { method: 'GET', path: '/a' } }),
      r(406, { endpoint: { method: 'GET', path: '/a' } }),
      // A later "no" does not undo an earlier "yes".
      r(405, { endpoint: { method: 'GET', path: '/a' } }),
      r(405, { endpoint: { method: 'POST', path: '/a' } }),
      r(500, { endpoint: { method: 'GET', path: '/b' } }),
    ];
    const by = existencePerEndpoint(rows);
    assert.equal(by.get('GET /a')?.exists, 'yes');
    assertEqual(by.get('POST /a'), {
      exists: 'no',
      reason: '405 method not implemented',
    });
    assert.equal(by.get('GET /b')?.exists, 'unknown');
    assertLength(rows, 5);
  });
});

describe('the output folder', () => {
  it('defaults, as the auth chain keeps its sessions, to ~/.config on Linux and macOS and Documents on Windows, per system', () => {
    const target = { url: 'http://127.0.0.1:8000', client: '100' };
    assert.equal(
      defaultOutputDir({ platform: 'linux', home: '/home/u', ...target }),
      '/home/u/.config/mcp-abap-adt-clients/header-probe/127.0.0.1-8000-100',
    );
    assert.equal(
      defaultOutputDir({ platform: 'darwin', home: '/Users/u', ...target }),
      '/Users/u/.config/mcp-abap-adt-clients/header-probe/127.0.0.1-8000-100',
    );
    assert.equal(
      defaultOutputDir({ platform: 'win32', home: 'C:\\Users\\u', ...target }),
      'C:\\Users\\u\\Documents\\mcp-abap-adt-clients\\header-probe\\127.0.0.1-8000-100',
    );
  });

  it('names the system folder from host and client, lowercased, the rest replaced', () => {
    assert.equal(
      systemFolder('https://My.Host.example:44300/sap', '001'),
      'my.host.example-44300-001',
    );
    assert.equal(systemFolder(undefined, undefined), 'unknown-system');
  });

  it('--out overrides the whole path; absolute and created', () => {
    const chosen = path.join(tempDir(), 'nested', 'out');
    assert.equal(outputDir(chosen), chosen);
    assert.equal(fs.existsSync(chosen), true);
    const relative = path.relative(process.cwd(), path.join(tempDir(), 'rel'));
    assert.equal(path.isAbsolute(outputDir(relative)), true);
  });
});

describe('the update measurement', () => {
  const classSystem = (applies: boolean) => {
    const sources = new Map<string, string>();
    let locks = 0;
    let unlocks = 0;
    const system = fakeSystem((request) => {
      const { method, url } = request;
      const name = url.split('/')[6]?.split('?')[0]?.toLowerCase();
      if (method === 'POST' && url === '/sap/bc/adt/oo/classes') {
        const match = /adtcore:name="([^"]+)"/.exec(request.body);
        if (match)
          sources.set(match[1].toLowerCase(), 'CLASS x DEFINITION. ENDCLASS.');
        return { status: 201 };
      }
      if (url.includes('_action=LOCK')) {
        locks++;
        return {
          status: 200,
          body: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>',
        };
      }
      if (url.includes('_action=UNLOCK')) {
        unlocks++;
        return { status: 200 };
      }
      if (url === '/sap/bc/adt/deletion/delete') {
        for (const n of [...sources.keys()])
          if (request.body.toLowerCase().includes(n)) sources.delete(n);
        return { status: 200 };
      }
      if (name && url.startsWith('/sap/bc/adt/oo/classes/')) {
        if (!sources.has(name)) return { status: 404 };
        if (method === 'PUT') {
          if (applies) sources.set(name, request.body);
          return { status: 406, body: NOT_ACCEPTABLE('text/plain') };
        }
        return url.includes('/source/main')
          ? { status: 200, body: sources.get(name) ?? '' }
          : { status: 200, body: `<class:abapClass adtcore:name="${name}"/>` };
      }
      return { status: 404 };
    });
    return { system, sources, counts: () => ({ locks, unlocks }) };
  };

  each(it, [
    [true, true],
    [false, false],
  ])(
    'an update the system applies despite its 406 (%s) is recorded applied: %s; unlocked, cleaned, no content kept',
    async (applies, applied) => {
      const { system, sources, counts } = classSystem(applies);
      const result = await measureUpdates({
        connection: gate(system.connection, {}),
        clientOptions: {},
        interrupt: new Interrupt(),
        packageName: 'ZPKG',
        transportRequest: '',
        only: ['class'],
      });
      assertEqual(result.updates, [
        objectContaining({
          type: 'class',
          member: 'update',
          status: 406,
          applied,
        }),
      ]);
      assert.equal(counts().locks, 1);
      assert.equal(counts().unlocks, 1);
      assert.equal(sources.size, 0);
      assert.equal(
        result.removals.every((r) => r.removed === true),
        true,
      );
      // Hashes only: neither content reaches the record.
      assertNotContains(JSON.stringify(result), 'error corpus update');
      assertNotContains(JSON.stringify(result), 'ENDCLASS');
      // The update went with the bogus Accept.
      const put = system.seen.find((s) => s.method === 'PUT');
      assert.equal(put?.headers.accept, PROBE_TYPE);
    },
  );
});

describe('a failed unlock', () => {
  const run = (unlockAnswers: number[]) => {
    // The class system of the update measurement, its UNLOCK answering as told.
    const sources = new Map<string, string>();
    let unlocks = 0;
    const system = fakeSystem((request) => {
      const { method, url } = request;
      const name = url.split('/')[6]?.split('?')[0]?.toLowerCase();
      if (method === 'POST' && url === '/sap/bc/adt/oo/classes') {
        const match = /adtcore:name="([^"]+)"/.exec(request.body);
        if (match)
          sources.set(match[1].toLowerCase(), 'CLASS x DEFINITION. ENDCLASS.');
        return { status: 201 };
      }
      if (url.includes('_action=LOCK'))
        return {
          status: 200,
          body: '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>',
        };
      if (url.includes('_action=UNLOCK')) {
        unlocks++;
        return { status: unlockAnswers.shift() ?? 200 };
      }
      if (url === '/sap/bc/adt/deletion/delete') {
        for (const n of [...sources.keys()])
          if (request.body.toLowerCase().includes(n)) sources.delete(n);
        return { status: 200 };
      }
      if (name && url.startsWith('/sap/bc/adt/oo/classes/')) {
        if (!sources.has(name)) return { status: 404 };
        if (method === 'PUT')
          return { status: 406, body: NOT_ACCEPTABLE('text/plain') };
        return url.includes('/source/main')
          ? { status: 200, body: sources.get(name) ?? '' }
          : { status: 200, body: `<class:abapClass adtcore:name="${name}"/>` };
      }
      return { status: 404 };
    });
    return measureUpdates({
      connection: gate(system.connection, {}),
      clientOptions: {},
      interrupt: new Interrupt(),
      packageName: 'ZPKG',
      transportRequest: '',
      only: ['class'],
    }).then((result) => ({ result, unlocks: () => unlocks, sources, system }));
  };

  it('fails the run, keeps its handle, and the cleanup unlocks again before it deletes', async () => {
    const { result, unlocks, sources, system } = await run([500]);
    assertMatch(
      result.error,
      /^unlock failed: class .*: the unlock answered 500/,
    );
    assert.equal(unlocks(), 2);
    const locked = result.removals.find((r) =>
      r.label.startsWith('(locked) class'),
    );
    assertEqual(locked, objectContaining({ removed: true }));
    // The unlock came before the deletion.
    const order = system.seen
      .filter(
        (s) =>
          s.url.includes('_action=UNLOCK') ||
          s.url === '/sap/bc/adt/deletion/delete',
      )
      .map((s) => (s.url.includes('UNLOCK') ? 'unlock' : 'delete'));
    assertEqual(order, ['unlock', 'unlock', 'delete']);
    assert.equal(sources.size, 0);
  });

  it('still refused in the cleanup: MAY REMAIN (locked)', async () => {
    const { result } = await run([500, 500]);
    const locked = result.removals.find((r) =>
      r.label.startsWith('(locked) class'),
    );
    assert.equal(locked?.removed, 'unknown');
    assertMatch(
      locked?.detail,
      /^MAY REMAIN \(locked\): the unlock answered 500 again/,
    );
  });

  it('ends the full run failed: exit 1', async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 404 },
    );
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      updateMeasure: async () => ({
        updates: [],
        removals: [
          {
            label: '(locked) class Z',
            removed: 'unknown',
            detail: 'MAY REMAIN (locked): x',
          },
        ],
        error: 'unlock failed: class Z: the unlock answered 500',
      }),
    });
    assert.equal(result.exitCode, 1);
    assert.equal(
      result.file?.endedBy,
      'failed: unlock failed: class Z: the unlock answered 500',
    );
  });
});

describe('every phase counts', () => {
  it('a resource answer of the write cycle or the update measurement settles exists, and the update its Accept', async () => {
    let n = 0;
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 500, body: `dump ${n++}` },
    );
    const update = {
      method: 'PUT',
      path: '/sap/bc/adt/oo/classes/{name}/source/main',
    };
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      writeCycle: async () => ({
        evidence: [],
        rows: [
          row({
            endpoint: { method: 'POST', path: '/sap/bc/adt/oo/classes' },
            status: 415,
          }),
        ],
        removals: [],
      }),
      updateMeasure: async () => ({
        updates: [
          { type: 'class', member: 'update', status: 406, applied: false },
        ],
        rows: [
          row({
            endpoint: update,
            status: 406,
            sapType: 'ExceptionResourceNotAcceptable',
            body: '<exc:exception><properties><entry key="T100KEY-ID">SADT_RESOURCE</entry><entry key="T100KEY-NO">044</entry></properties></exc:exception>',
          }),
        ],
        removals: [],
      }),
    });
    const of = (endpoint: string) =>
      result.file?.entries.find((e) => e.endpoint === endpoint);
    // Phase 1 saw only 500s on these.
    assert.equal(
      of('PUT /sap/bc/adt/oo/classes/{name}/source/main')?.exists,
      'yes',
    );
    assert.equal(
      of('PUT /sap/bc/adt/oo/classes/{name}/source/main')?.accept.verdict,
      'checked',
    );
    assert.equal(of('POST /sap/bc/adt/oo/classes')?.exists, 'yes');
  });
});

describe('knownWorking', () => {
  it("records what the client's own Accept got on a temporary object", async () => {
    const system = objectSystem((request) =>
      request.method === 'GET' &&
      /^\/sap\/bc\/adt\/oo\/classes\/zhp[a-z0-9]+$/.test(request.url) &&
      request.headers.accept === PROBE_TYPE
        ? {
            status: 406,
            body: AUTH_EXCEPTION(
              'ExceptionResourceNotAcceptable',
              'The message content is not acceptable',
            ),
          }
        : undefined,
    );
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });
    const entry = result.file?.entries.find(
      (e) => e.endpoint === 'GET /sap/bc/adt/oo/classes/{name}',
    );
    assertEqual(entry?.namedAccept, []);
    assertCompare(entry?.workingAccept.length, '>', 0);
    assert.equal(
      entry?.knownWorking.some((text) => text.endsWith('→ 200 (works)')),
      true,
    );
    // The corpus-mode read went to the temporary class with the client's own Accept.
    const corpusRead = system.seen.find(
      (s) =>
        /^\/sap\/bc\/adt\/oo\/classes\/zhp[a-z0-9]+$/.test(s.url) &&
        s.headers.accept &&
        s.headers.accept !== PROBE_TYPE,
    );
    assert.notEqual(corpusRead, undefined);
  });
});

describe('stand-in arguments', () => {
  it('spots a parameter a stand-in produced', () => {
    assertEqual(
      standInParameters([
        { url: '/x?query=undefined&objectType=program&maxResults=1' },
        {
          url: '/y?objectType=PROG/P&lockHandle=H',
          params: { profilerId: undefined },
        },
      ]),
      ['query=undefined', 'objectType=program', 'profilerId=undefined'],
    );
  });

  it('the search goes as a real call does; what still carries a stand-in is marked', async () => {
    const { members } = await recordMembers();
    const of = (handler: string, member: string) =>
      members.find((m) => m.handler === handler && m.member === member);
    assert.equal(of('getUtils()', 'search')?.standIn, undefined);
    assert.equal(of('getProgram()', 'update')?.standIn, undefined);
    const marked = members
      .filter((m) => m.standIn && !m.skipped)
      .map((m) => `${m.handler}.${m.member}: ${m.standIn?.join(', ')}`);
    // Left marked: a profiler id the system assigns; a service version the
    // service binding's internal publish helpers take positionally.
    assertEqual(marked, [
      'getServiceBinding().publishByServiceType: serviceversion=undefined',
      'getServiceBinding().unpublishByServiceType: serviceversion=undefined',
      'getClassExecutor().runWithProfiler: profilerId=undefined',
      'getProgramExecutor().runWithProfiler: profilerId=undefined',
    ]);
  });
});

describe('a 406 with T100 SADT_RESOURCE 037', () => {
  const exc037 =
    '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">The message content is not acceptable</message><properties><entry key="T100KEY-ID">SADT_RESOURCE</entry><entry key="T100KEY-NO">037</entry></properties></exc:exception>';
  const exc044 =
    '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">The message content is not acceptable. Accepted content types: application/xml</message><properties><entry key="T100KEY-ID">SADT_RESOURCE</entry><entry key="T100KEY-NO">044</entry></properties></exc:exception>';
  const bogus406 = (label: string, body: string) =>
    row({
      label,
      bogus: 'accept',
      status: 406,
      body,
      named: {
        ...emptyNamed(),
        ...(body === exc044
          ? { acceptedText: 'Accepted content types: application/xml' }
          : {}),
      },
    });
  it('is unknown — unless another Accept on the same endpoint got a 2xx or a 404; 044 is checked', () => {
    const needs = Object.fromEntries(
      classifyNeeds(
        [
          bogus406('g', exc037),
          bogus406('c', exc037),
          bogus406('f', exc044),
          bogus406('n', exc037),
        ],
        [
          // The client's own Accept (corpus) got a 404 here: the contrast.
          row({
            label: 'c',
            status: 404,
            sapType: 'ExceptionResourceNotFound',
          }),
          // And here every Accept got 037: no contrast.
          row({ label: 'n', status: 406, body: exc037 }),
        ],
      ).map((entry) => [entry.endpoint.split('.')[1].split(' ')[0], entry]),
    );
    assert.equal(needs.g.needs, 'unknown');
    assert.equal(
      needs.g.accept.reason,
      '406 generic (T100 037): not necessarily the Accept',
    );
    assert.equal(needs.c.needs, 'accept');
    assertContains(needs.c.detail, 'checked (037, inferred from the contrast)');
    assert.equal(needs.f.needs, 'accept');
    assert.equal(needs.n.needs, 'unknown');
    assertEqual(t100Of(exc037), { id: 'SADT_RESOURCE', no: '037' });
  });
});

describe('the write cycle verdicts', () => {
  it('judge a bad probe that carries no named lists (a 406/037 included)', () => {
    const body =
      '<exc:exception><properties><entry key="T100KEY-ID">SADT_RESOURCE</entry><entry key="T100KEY-NO">037</entry></properties></exc:exception>';
    const answer = {
      probe: 'badAccept' as const,
      sent: { accept: 'a', contentType: 'c' },
      mode: 'batched',
      requests: [],
      status: 406,
      body,
      supportedAccept: [],
      supportedContentType: [],
    };
    assert.equal(verdictOf(answer, 406).verdict, 'unknown');
    assert.equal(
      verdictOf(
        { ...answer, body: 'Accepted content types: application/xml' },
        406,
      ).verdict,
      'checked',
    );
  });
});

const t100Body = (id: string, no: string) =>
  `<exc:exception><properties><entry key="T100KEY-ID">${id}</entry><entry key="T100KEY-NO">${no}</entry></properties></exc:exception>`;

describe('a 406 is checked only when it names the Accept', () => {
  it('T100 044 or a list: checked; 037, another T100 or none: unknown with its T100', () => {
    const at = (extra: Partial<ICorpusRow>) =>
      judge(row({ bogus: 'accept', status: 406, ...extra }), 406);
    assert.equal(
      at({ body: t100Body('SADT_RESOURCE', '044') }).verdict,
      'checked',
    );
    assert.equal(
      at({ named: { ...emptyNamed(), supportedAccept: ['application/a+xml'] } })
        .verdict,
      'checked',
    );
    assert.equal(
      at({
        named: {
          ...emptyNamed(),
          acceptedText: 'Accepted content types: application/a+xml',
        },
      }).verdict,
      'checked',
    );
    assertEqual(at({}), {
      verdict: 'unknown',
      status: 406,
      reason: '406 without a list (no T100): not necessarily the Accept',
      unnamed406: true,
    });
    assert.equal(
      at({ body: t100Body('SADT_RESOURCE', '037') }).reason,
      '406 generic (T100 037): not necessarily the Accept',
    );
    assertEqual(at({ body: t100Body('SWB_TOOL', '012') }), {
      verdict: 'unknown',
      status: 406,
      reason:
        '406 without a list (T100 SWB_TOOL 012): not necessarily the Accept',
      unnamed406: true,
    });
  });

  it('an unnamed 406 is checked by contrast in classifyNeeds, with its T100 in the reason', () => {
    const needs = classifyNeeds(
      [row({ label: 'q', bogus: 'accept', status: 406 })],
      [row({ label: 'q', status: 200 })],
    );
    assertEqual(needs[0].accept, {
      verdict: 'checked',
      status: 406,
      reason: '406 without a list (no T100), inferred from the contrast',
    });
  });
});

describe('the contrast on the write cycle and the update measurement', () => {
  const answer = (
    probe: 'known' | 'badAccept' | 'badContentType',
    status: number,
  ) => ({
    probe,
    sent: { accept: 'a', contentType: 'c' },
    mode: 'batched',
    requests: [
      { method: 'PUT', path: '/sap/bc/adt/oo/classes/{name}/source/main' },
    ],
    status,
    ...(status === 406 ? { body: t100Body('SADT_RESOURCE', '037') } : {}),
    supportedAccept: [],
    supportedContentType: [],
  });
  const cycle = (known: number) =>
    evidenceOfRows(
      [
        {
          objectType: 'class',
          member: 'update',
          probes: [answer('known', known), answer('badAccept', 406)],
        },
      ],
      new Set(['getClass().update']),
    )[0];

  it('the cycle: a 406/037 to the bogus Accept beside a 2xx or a 404 to the known one is checked', () => {
    assertEqual(cycle(200).accept, {
      verdict: 'checked',
      status: 406,
      reason: '037, inferred from the contrast',
    });
    assert.equal(cycle(404).accept.verdict, 'checked');
    assert.equal(cycle(500).accept.verdict, 'unknown');
  });

  it('phase 2 evidence: an unnamed 406 is checked when another row of the endpoint got a 2xx or a 404 without the bogus Accept', () => {
    const endpoint = 'PUT /sap/bc/adt/oo/classes/{name}/source/main';
    const path = '/sap/bc/adt/oo/classes/{name}/source/main';
    const item = {
      endpoint,
      source: 'clients' as const,
      phase: 2 as const,
      who: 'getClass().update (update measurement, temporary object)',
      accept: judge(
        row({
          bogus: 'accept',
          status: 406,
          body: t100Body('SADT_RESOURCE', '037'),
        }),
        406,
      ),
      contentType: { verdict: 'unknown' as const, reason: 'x' },
      namedAccept: [],
      namedContentType: [],
      text: 'x',
    };
    const known = row({ endpoint: { method: 'PUT', path }, status: 200 });
    assert.equal(withContrast([item], [known])[0].accept.verdict, 'checked');
    // The bogus Accept's own 2xx elsewhere is no contrast.
    assert.equal(
      withContrast([item], [{ ...known, bogus: 'accept' }])[0].accept.verdict,
      'unknown',
    );
    // A refused answer is no contrast.
    assert.equal(
      withContrast([item], [{ ...known, status: 500 }])[0].accept.verdict,
      'unknown',
    );
  });

  it("a full run: the update measurement's 406/037 is checked by the write cycle's known answer", async () => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 500, body: 'dump' },
    );
    const update = {
      method: 'PUT',
      path: '/sap/bc/adt/oo/classes/{name}/source/main',
    };
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      writeCycle: async () => ({
        evidence: [],
        rows: [row({ endpoint: update, status: 200 })],
        removals: [],
      }),
      updateMeasure: async () => ({
        updates: [
          { type: 'class', member: 'update', status: 406, applied: false },
        ],
        rows: [
          row({
            endpoint: update,
            bogus: 'accept',
            status: 406,
            body: t100Body('SADT_RESOURCE', '037'),
          }),
        ],
        removals: [],
      }),
    });
    const entry = result.file?.entries.find(
      (e) => e.endpoint === 'PUT /sap/bc/adt/oo/classes/{name}/source/main',
    );
    assert.equal(entry?.accept.verdict, 'checked');
  });
});

describe('a list counts only with a type after the marker', () => {
  it('a bare marker without T100 044 is unknown; T100 044 is checked with an empty list too', () => {
    const at = (extra: Partial<ICorpusRow>) =>
      judge(row({ bogus: 'accept', status: 406, ...extra }), 406).verdict;
    const bare =
      '<exc:exception><message lang="EN">Accepted content types:</message></exc:exception>';
    assert.equal(at({ body: bare }), 'unknown');
    assert.equal(
      at({
        named: { ...emptyNamed(), acceptedText: 'Accepted content types: ' },
      }),
      'unknown',
    );
    assert.equal(
      at({
        body: `${t100Body('SADT_RESOURCE', '044')}${bare}`,
        named: { ...emptyNamed(), acceptedText: 'Accepted content types:' },
      }),
      'checked',
    );
    assert.equal(
      at({
        body: '<exc:exception><message lang="EN">Accepted content types: application/a+xml</message></exc:exception>',
      }),
      'checked',
    );
  });
});

describe('the final contrast takes every source and phase', () => {
  it("discovery's unnamed 406 is checked by the client's known 200 on the endpoint, its bogus probe a 500", async () => {
    const discovery = DISCOVERY.replace(
      '/sap/bc/adt/probe/things',
      '/sap/bc/adt/oo/classes',
    );
    const generic =
      '<exc:exception><type id="ExceptionResourceNotAcceptable"/><message lang="EN">The message content is not acceptable</message></exc:exception>';
    // Discovery runs first; the clients start with their known Accept.
    let clients = false;
    const system = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: discovery };
      if (request.method !== 'POST' || request.url !== '/sap/bc/adt/oo/classes')
        return { status: 500, body: 'dump' };
      const accept = request.headers.accept;
      if (accept === 'application/vnd.sap.adt.oo.classes.v4+xml') {
        clients = true;
        return { status: 200, body: '' };
      }
      if (accept === PROBE_TYPE && !clients)
        return { status: 406, body: generic };
      return { status: 500, body: 'dump' };
    });
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const entry = result.file?.entries.find(
      (e) => e.endpoint === 'POST /sap/bc/adt/oo/classes',
    );
    assertMatchObject(entry?.accept, {
      verdict: 'checked',
      reason: '406 without a list (no T100), inferred from the contrast',
    });
    assertEqual(result.file?.selfCheck?.settledWithoutEvidence, []);
  });
});

const FUNCTION_GROUP_SENTENCE =
  "System expected the element '{http://www.sap.com/adt/functions/groups}abapFunctionGroup'";

describe('only media types count in a list', () => {
  it('a list item is type/subtype with optional parameters, in plain string code', () => {
    assert.equal(
      isMediaType('application/vnd.sap.adt.oo.classes.v4+xml'),
      true,
    );
    assert.equal(isMediaType('text/plain; charset=utf-8'), true);
    assert.equal(isMediaType('*/*'), true);
    assert.equal(isMediaType('none'), false);
    assert.equal(isMediaType(FUNCTION_GROUP_SENTENCE), false);
    assert.equal(isMediaType('a/b/c'), false);
    assert.equal(isMediaType('text/plain; charset'), false);
  });

  it('a 406 whose list is `none` or a sentence names nothing; with T100 044 it is still the Accept check', () => {
    for (const listed of ['none', FUNCTION_GROUP_SENTENCE]) {
      const body = `<exc:exception><message lang="EN">Accepted content types: ${listed}</message></exc:exception>`;
      const at = (extra: Partial<ICorpusRow>) =>
        judge(
          row({
            bogus: 'accept',
            status: 406,
            body,
            named: {
              ...emptyNamed(),
              acceptedText: `Accepted content types: ${listed}`,
              // What the client's parser returns: the text after the marker.
              supportedAccept: [listed],
            },
            ...extra,
          }),
          406,
        );
      assert.equal(at({}).verdict, 'unknown');
      assert.equal(at({}).unnamed406, true);
      assert.equal(
        at({ body: `${t100Body('SADT_RESOURCE', '044')}${body}` }).verdict,
        'checked',
      );
      const needs = classifyNeeds([
        row({
          label: 'z',
          bogus: 'accept',
          status: 406,
          body,
          named: { ...emptyNamed(), supportedAccept: [listed] },
        }),
      ]);
      assertEqual(needs[0].namedAccept, []);
    }
  });
});

const evidenceItem = (overrides: Partial<IEvidence>): IEvidence => ({
  endpoint: 'GET /sap/bc/adt/probe/x',
  source: 'clients',
  phase: 1,
  who: 'getProbe().read',
  accept: { verdict: 'unknown', reason: 'x' },
  contentType: { verdict: 'no body' },
  namedAccept: [],
  namedContentType: [],
  text: 'x',
  ...overrides,
});
const extras = { discoveryContentType: new Map(), pairs: new Map() };

describe('settledBy names the phase whose answers decided', () => {
  const unnamed = judge(row({ bogus: 'accept', status: 406 }), 406);
  const rows = (status: number) => [
    row({ endpoint: { method: 'GET', path: '/sap/bc/adt/probe/x' }, status }),
  ];

  it("a phase-1 406 settled by phase 2's contrast is settled by phase 2", () => {
    const [item] = withContrast(
      [evidenceItem({ accept: unnamed })],
      [],
      rows(200),
    );
    assert.equal(item.accept.verdict, 'checked');
    const [entry] = buildHeaderCorpus([item], extras);
    assert.equal(entry.needs, 'accept');
    assert.equal(entry.settledBy, 'phase 2');
    assertEqual(selfCheck([entry]).settledWithoutEvidence, []);
  });

  it("the same 406 settled by phase 1's own contrast is settled by phase 1", () => {
    const [item] = withContrast(
      [evidenceItem({ accept: unnamed })],
      rows(200),
      rows(200),
    );
    const [entry] = buildHeaderCorpus([item], extras);
    assert.equal(entry.settledBy, 'phase 1');
  });
});

describe('the self-check', () => {
  it('lists a record settled by a phase without its verdict, and a marker followed by no media type', () => {
    const [entry] = buildHeaderCorpus(
      [
        evidenceItem({
          accept: { verdict: 'unknown', status: 404, reason: '404' },
          text: `Accept: unknown (404) | Accepted content types: ${FUNCTION_GROUP_SENTENCE}`,
        }),
        evidenceItem({
          phase: 2,
          accept: { verdict: 'checked', status: 406 },
          text: 'Accepted content types: application/a+xml',
        }),
      ],
      extras,
    );
    assert.equal(entry.settledBy, 'phase 2');
    assertEqual(selfCheck([entry]), {
      settledWithoutEvidence: [],
      markerWithoutMediaType: [
        {
          endpoint: 'GET /sap/bc/adt/probe/x',
          status: 404,
          marker: 'Accepted content types:',
          text: FUNCTION_GROUP_SENTENCE,
        },
      ],
    });
    // A record whose claim the lines do not show.
    const wrong = { ...entry, settledBy: 'phase 1' as const };
    assertEqual(selfCheck([wrong]).settledWithoutEvidence, [
      {
        endpoint: 'GET /sap/bc/adt/probe/x',
        settledBy: 'phase 1',
        accept: 'checked',
        contentType: 'no body',
      },
    ]);
  });

  it('is in the .md and the .json; an empty check prints 0', () => {
    const [entry] = buildHeaderCorpus(
      [evidenceItem({ accept: { verdict: 'checked', status: 406 } })],
      extras,
    );
    const file = {
      startedAt: 'x',
      phases: [],
      totalMs: 0,
      counts: {
        phase1: {
          accept: 1,
          'content-type': 0,
          both: 0,
          neither: 0,
          unknown: 0,
        },
        phase2: {
          accept: 1,
          'content-type': 0,
          both: 0,
          neither: 0,
          unknown: 0,
        },
      },
      entries: [entry],
      corpora: [],
      removals: [],
      objects: [],
      selfCheck: selfCheck([entry]),
    };
    const md = renderHeaderCorpus(file);
    assertContains(md, '### settledBy without evidence: 0');
    assertContains(md, '### A marker followed by no media type: 0');
    assertEqual(JSON.parse(JSON.stringify(file)).selfCheck, {
      settledWithoutEvidence: [],
      markerWithoutMediaType: [],
    });
  });
});

describe('long-poll endpoints', () => {
  const run = async (mode: 'corpus' | 'bogus' | 'none') => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 404 },
    );
    const result = await runCorpus({
      connection: system.connection,
      source: 'clients',
      mode,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    const runStatus = (url: string) =>
      url.startsWith('/sap/bc/adt/abapunit/runs/');
    return {
      sent: system.seen.filter((s) => s.method === 'GET' && runStatus(s.url)),
      rows: (result.corpus?.rows ?? []).filter(
        (r) => r.group === 'getClassTestRunner()' && r.label === 'getStatus',
      ),
    };
  };

  it('in corpus mode a long-poll endpoint is not sent and records the skip', async () => {
    const { sent, rows } = await run('corpus');
    assertEqual(sent, []);
    assertCompare(rows.length, '>', 0);
    for (const r of rows) assert.equal(r.skipped, LONG_POLL_SKIP);
  });

  it('in bogus and none mode it is sent as before', async () => {
    for (const mode of ['bogus', 'none'] as const) {
      const { sent, rows } = await run(mode);
      assertCompare(sent.length, '>', 0);
      for (const r of rows) assert.equal(r.skipped, undefined);
    }
  });

  it('the list matches by method and segments', () => {
    assert.equal(isLongPoll('GET', '/sap/bc/adt/abapunit/runs/{name}'), true);
    assert.equal(isLongPoll('GET', '/sap/bc/adt/abapunit/runs/ABC123'), true);
    assert.equal(isLongPoll('POST', '/sap/bc/adt/abapunit/runs/{name}'), false);
    assert.equal(isLongPoll('GET', '/sap/bc/adt/abapunit/runs'), false);
    assert.equal(
      LONG_POLL_ENDPOINTS.every((entry) => entry.what.length > 0),
      true,
    );
  });
});

describe('the Content-Type contrast', () => {
  const path = '/sap/bc/adt/packages/settings';
  const working = 'application/vnd.sap.adt.packages.settings.v2+xml';
  const at = (
    extra: Partial<ICorpusRow>,
    accept: string | null,
    contentType: string | null,
  ) =>
    row({
      source: 'discovery',
      endpoint: { method: 'POST', path },
      onWire: [{ accept, contentType }],
      ...extra,
    });
  // The measured shape: Accept absent in all three calls.
  const bogus = (accept: string | null = null) => [
    at(
      { bogus: 'accept', status: 400, sapType: 'ExceptionInvalidData' },
      PROBE_TYPE,
      working,
    ),
    at({ bogus: 'content-type', status: 406 }, accept, PROBE_TYPE),
  ];
  const none = at({ status: 406 }, null, null);
  const corpus = (status: number, accept: string | null = null) =>
    at({ status, sapType: 'ExceptionInvalidData' }, accept, working);

  it('the packages/settings shape: Content-Type checked, inferred from the contrast', () => {
    const [entry] = classifyNeeds(bogus(), [none, corpus(400)]);
    assertEqual(entry.contentType, {
      verdict: 'checked',
      status: 406,
      reason:
        'inferred from the contrast: 406 without a working Content-Type, 400 with one',
    });
    assert.equal(entry.needs, 'content-type');
    // The Accept verdict is not changed by it.
    assert.equal(entry.accept.verdict, 'unknown');
  });

  it('a different Accept between the two answers gives no inference', () => {
    const [entry] = classifyNeeds(bogus(), [
      at({ status: 406 }, 'application/xml', null),
      corpus(400, 'text/plain'),
    ]);
    assert.equal(entry.contentType.verdict, 'unknown');
  });

  it('both answers 406 give no inference', () => {
    const [entry] = classifyNeeds(bogus(), [none, corpus(406)]);
    assert.equal(entry.contentType.verdict, 'unknown');
  });

  it('a 406 to a working Content-Type is no refused side', () => {
    const rows = [
      at({ status: 406 }, null, 'application/a+xml'),
      at({ status: 400 }, null, 'application/b+xml'),
    ].map((r) => ({ row: r, phase: 1 as const }));
    assert.equal(
      contentTypeContrasts(rows, (r) => r.endpoint?.path ?? '').size,
      0,
    );
  });

  it('in the final pass a pair completed by phase 2 is decided in phase 2', () => {
    const item = evidenceItem({
      endpoint: `POST ${path}`,
      contentType: { verdict: 'unknown', status: 406, reason: '406' },
    });
    const [p2] = withContrast([item], [none], [corpus(400)]);
    assertMatchObject(p2.contentType, { verdict: 'checked', decidedIn: 2 });
    const [entry] = buildHeaderCorpus([p2], extras);
    assert.equal(entry.settledBy, 'phase 2');
    const [p1] = withContrast([item], [none, corpus(400)], []);
    assert.equal(p1.contentType.verdict, 'checked');
    assert.equal(p1.contentType.decidedIn, undefined);
    assert.equal(buildHeaderCorpus([p1], extras)[0].settledBy, 'phase 1');
  });
});

const LOCKED =
  '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>';
const TEMPORARY = { packageName: 'ZHP_PKG', transportRequest: '' };

/**
 * A system that keeps the temporary objects the run makes: a create makes
 * one, a DELETE removes it, a read answers 404 after; LOCK answers a handle.
 * The probe name is never there.
 */
function objectSystem(
  answer: (request: ISeen) => Answer | undefined = () => undefined,
) {
  const deleted = new Set<string>();
  const existing = new Set<string>();
  const collisions: string[] = [];
  const pathOf = (url: string) => url.split('?')[0].toLowerCase();
  const temporaryName = (path: string) =>
    path
      .split('/')
      .some(
        (part) => /^(l?z_?hp)/.test(part) && part !== PROBE_NAME.toLowerCase(),
      );
  const system = fakeSystem((request) => {
    const own = answer(request);
    if (own) return own;
    if (request.url === '/sap/bc/adt/discovery')
      return { status: 200, body: DISCOVERY };
    const path = pathOf(request.url);
    if (request.url.includes('_action=LOCK'))
      return { status: 200, body: LOCKED };
    if (request.method === 'DELETE') {
      deleted.add(path);
      existing.delete(path);
      return { status: 200 };
    }
    // The deletion resource: the object URIs in its body.
    if (request.method === 'POST' && path.includes('/deletion/delete')) {
      for (const part of request.body.split('adtcore:uri="').slice(1)) {
        const gone = pathOf(part.slice(0, part.indexOf('"')));
        deleted.add(gone);
        existing.delete(gone);
      }
      return { status: 200 };
    }
    if (request.method === 'POST' && path.includes('/deletion/'))
      return { status: 200 };
    if (request.method === 'GET') {
      if (path.includes(PROBE_NAME.toLowerCase())) return { status: 404 };
      // A temporary name is there only once a create made it.
      if (
        temporaryName(path) &&
        ![...existing].some(
          (object) => path === object || path.startsWith(`${object}/`),
        )
      )
        return { status: 404 };
      return {
        status: 200,
        body: '<adtcore:objectReference xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="x" adtcore:version="inactive"/>',
      };
    }
    if (request.method === 'POST' && !request.url.includes('_action=')) {
      // A create names its object: it is there again.
      const at = request.body.indexOf('adtcore:name="');
      if (at !== -1) {
        const name = request.body
          .slice(at + 14, request.body.indexOf('"', at + 14))
          .toLowerCase();
        for (const gone of [...deleted])
          if (gone.endsWith(`/${name}`)) deleted.delete(gone);
        // A create of a name that is there: two objects took one name.
        const create =
          !request.body.includes('objectReference') &&
          !request.body.includes('checkObject') &&
          !path.endsWith(`/${name}`);
        if (
          create &&
          /^l?z_?hp/.test(name) &&
          name !== PROBE_NAME.toLowerCase()
        ) {
          // Keyed by the object's path: a behavior definition shares its
          // root entity's name by design, not its path.
          const object = `${path}/${name}`;
          if (existing.has(object)) collisions.push(object);
          existing.add(object);
        }
      }
      return { status: 201 };
    }
    return { status: 200 };
  });
  // A transport seam as the real connection has: `onTheWire` reads what goes out there.
  const connection = system.connection as IAbapConnection & {
    transport: { send: (request: unknown) => Promise<unknown> };
  };
  connection.transport = { send: async (request) => request };
  const make = connection.makeAdtRequest.bind(connection);
  connection.makeAdtRequest = (async (request: IAbapRequestOptions) => {
    if (request.url !== '/sap/bc/adt/communication/batch')
      await connection.transport.send({ headers: request.headers });
    return make(request);
  }) as typeof connection.makeAdtRequest;
  return { ...system, connection, deleted, collisions, existing };
}

describe('members on temporary objects', () => {
  const run = (system: ReturnType<typeof objectSystem>) =>
    runFull({
      // As the command opens it: what went on the wire is recorded.
      open: async () => onTheWire(system.connection),
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });

  it('runs the object members on objects it makes, in every mode, and proves each removed', async () => {
    const system = objectSystem();
    const result = await run(system);
    const file = result.file as NonNullable<typeof result.file>;
    assert.equal(file.endedBy, 'complete');
    assert.equal(result.exitCode, 0);
    const classes = file.objects.filter((object) => object.type === 'class');
    assertEqual(classes.map((object) => object.handler).sort(), [
      'clients bogus',
      'clients corpus',
      'clients none',
    ]);
    for (const object of classes) assertMatch(object.name, /^ZHP/);
    assertCompare(file.removals.length, '>', 0);
    assertEqual(unprovenOf(file.removals), []);
  });

  const objectOf = (
    file: NonNullable<Awaited<ReturnType<typeof run>>['file']>,
    type: string,
    mode = 'corpus',
  ) =>
    String(
      file.objects.find(
        (object) =>
          object.type === type && object.handler === `clients ${mode}`,
      )?.name,
    ).toLowerCase();

  it('per object: create, the reads in envelopes, LOCK, the writes, UNLOCK, the lock members, the deletes last; a 404 read after the cleanup', async () => {
    const system = objectSystem();
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'program');
    const on = system.seen
      .map((seen, index) => ({ ...seen, index }))
      .filter((seen) =>
        `${seen.url} ${seen.body}`.toLowerCase().includes(name),
      );
    const first = (test: (seen: ISeen) => boolean) =>
      on.find(test)?.index ?? -1;
    const last = (test: (seen: ISeen) => boolean) =>
      on.filter(test).pop()?.index ?? -1;
    const created = first(
      (seen) =>
        (seen.method === 'POST' &&
          seen.url.startsWith('/sap/bc/adt/programs/programs?')) ||
        (seen.method === 'POST' &&
          seen.url === '/sap/bc/adt/programs/programs'),
    );
    const read = first((seen) => seen.method === 'GET' && seen.part);
    const locked = first((seen) => seen.url.includes('_action=LOCK'));
    const written = first((seen) => seen.method === 'PUT');
    const deletes = first(
      (seen) =>
        seen.method === 'DELETE' ||
        (seen.url.includes('/deletion/delete') && !seen.part),
    );
    assertCompare(created, '>', -1);
    assertCompare(read, '>', created);
    assertCompare(locked, '>', read);
    assertCompare(written, '>', locked);
    assertCompare(deletes, '>', written);
    // The cleanup's read answered 404: the object is gone.
    const removal = file.removals.find(
      (r) => r.label.toLowerCase() === `program ${name}`,
    );
    assert.equal(removal?.removed, true);
    assertCompare(
      last((seen) => seen.method === 'GET'),
      '>',
      deletes,
    );
    // Writes go one by one, never in an envelope.
    assert.equal(
      on.some((seen) => seen.method === 'PUT' && seen.part),
      false,
    );
  });

  it('a temporary object there after a write is not reported as the probe name created', async () => {
    const system = objectSystem();
    const { loud, out } = output();
    await runFull({
      open: async () => onTheWire(system.connection),
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
      temporaryObjects: TEMPORARY,
    });
    assert.equal(
      loud.some((line) => line.includes('created the probe name')),
      false,
    );
  });

  it('activation runs once every lock on the object is released; a lock refusal then is an answer naming the holder, not our lock', async () => {
    const system = objectSystem((request) =>
      request.url.startsWith('/sap/bc/adt/activation') &&
      request.body.toLowerCase().includes('/programs/programs/zhp') &&
      request.headers.accept === PROBE_TYPE
        ? {
            status: 403,
            body: AUTH_EXCEPTION(
              'ExceptionResourceNoAccess',
              'User X is currently editing ZHP',
            ),
          }
        : undefined,
    );
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'program');
    const on = system.seen.filter((seen) =>
      `${seen.url} ${seen.body}`
        .toLowerCase()
        .includes(`/programs/programs/${name}`),
    );
    // Walk the object's requests: a member's activation (after the first
    // LOCK; the make's own comes before) finds no lock of ours held.
    let held = false;
    let locked = false;
    let activations = 0;
    for (const seen of on) {
      if (seen.url.includes('_action=LOCK')) {
        held = true;
        locked = true;
      } else if (
        seen.url.includes('_action=UNLOCK') ||
        seen.method === 'DELETE' ||
        seen.url.includes('/deletion/delete')
      )
        held = false;
      else if (locked && seen.url.startsWith('/sap/bc/adt/activation')) {
        activations++;
        assert.equal(held, false);
      }
    }
    assertCompare(activations, '>', 0);
    const bogus = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-bogus-[0-9].*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ) as ICorpus;
    const refused = bogus.rows.filter(
      (r) =>
        r.temporary?.startsWith('program ') &&
        r.label === 'activate' &&
        r.bogus === 'accept',
    );
    assertCompare(refused.length, '>', 0);
    // No lock of ours held then: an answer, its message naming who holds it.
    for (const r of refused) {
      assert.equal(r.status, 403);
      assert.equal(r.blocked, undefined);
      assertContains(r.sapMessage, 'User X is currently editing');
    }
  });

  it('a 403 lock refusal while our lock is held is "blocked by our own lock", no verdict', async () => {
    const system = objectSystem((request) =>
      request.method === 'PUT' &&
      /\/ddic\/domains\/zhp/.test(request.url.toLowerCase())
        ? {
            status: 403,
            body: AUTH_EXCEPTION(
              'ExceptionResourceNoAccess',
              'User X is currently editing ZHP',
            ),
          }
        : undefined,
    );
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const rows = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-corpus-[0-9].*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ).rows as ICorpusRow[];
    const blocked = rows.filter(
      (r) => r.temporary?.startsWith('domain ') && r.label === 'updateMetadata',
    );
    assertCompare(blocked.length, '>', 0);
    for (const r of blocked) assert.equal(r.blocked, 'blocked by our own lock');
    const entry = file.entries.find(
      (e) => e.endpoint === 'PUT /sap/bc/adt/ddic/domains/{name}',
    );
    assertContains(entry?.evidence.join(' '), 'blocked by our own lock');
  });

  const corpusOf = (
    file: NonNullable<Awaited<ReturnType<typeof run>>['file']>,
    mode: string,
  ) =>
    JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          new RegExp(`corpus-clients-${mode}-[0-9].*\\.json$`).test(f),
        ) as string,
        'utf8',
      ),
    ) as ICorpus;

  it('a 423 on our object while our lock is held is "blocked by our own lock"; one on the probe name, or with no lock of ours, is an answer', async () => {
    const activated = new Set<string>();
    const system = objectSystem((request) => {
      const url = request.url.toLowerCase();
      // Our domain's metadata write, under our LOCK.
      if (request.method === 'PUT' && /\/ddic\/domains\/zhp/.test(url))
        return { status: 423 };
      // Our program's activation, no lock of ours held (after the make's
      // own activation, which must go through).
      if (
        url.startsWith('/sap/bc/adt/activation') &&
        request.body.toLowerCase().includes('/programs/programs/zhp')
      ) {
        const at = request.body.toLowerCase().indexOf('/programs/programs/zhp');
        const program = request.body.toLowerCase().slice(at, at + 40);
        if (activated.has(program)) return { status: 423 };
        activated.add(program);
      }
      // The probe name, not coverable.
      if (request.method === 'PUT' && url.includes('/enhancements/enhoxhb/'))
        return { status: 423 };
      return undefined;
    });
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const rows = corpusOf(file, 'corpus').rows;
    const domain = rows.filter(
      (r) => r.temporary?.startsWith('domain ') && r.label === 'updateMetadata',
    );
    assertCompare(domain.length, '>', 0);
    for (const r of domain) assert.equal(r.blocked, 'blocked by our own lock');
    const activation = rows.filter(
      (r) => r.temporary?.startsWith('program ') && r.label === 'activate',
    );
    assertCompare(activation.length, '>', 0);
    for (const r of activation) {
      assert.equal(r.status, 423);
      assert.equal(r.blocked, undefined);
    }
    const enhancement = rows.filter(
      (r) => r.group === 'getEnhancement()' && r.label === 'updateMetadata',
    );
    assertCompare(enhancement.length, '>', 0);
    for (const r of enhancement) {
      assert.equal(r.status, 423);
      assert.equal(r.blocked, undefined);
    }
  });

  it("a metadata write sends the object's metadata back unchanged, with the pair's Content-Type", async () => {
    const metadata = '<domain:domain adtcore:name="probe-metadata"/>';
    const system = objectSystem((request) =>
      request.method === 'GET' &&
      /^\/sap\/bc\/adt\/ddic\/domains\/zhp[a-z0-9]+$/.test(request.url) &&
      system.existing.has(request.url)
        ? { status: 200, body: metadata }
        : undefined,
    );
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'domain');
    const puts = system.seen.filter(
      (seen) =>
        seen.method === 'PUT' &&
        seen.url.toLowerCase().startsWith(`/sap/bc/adt/ddic/domains/${name}?`),
    );
    assertCompare(puts.length, '>', 0);
    for (const put of puts) {
      assert.equal(put.body, metadata);
      assert.equal(
        put.headers['content-type'],
        pairOf('getDomain()', 'updateMetadata')?.contentType,
      );
    }
    // Bogus mode has a Content-Type row too: the write has a body.
    const bogus = corpusOf(file, 'bogus').rows.filter(
      (r) => r.temporary?.startsWith('domain ') && r.label === 'updateMetadata',
    );
    assertEqual(bogus.map((r) => r.bogus).sort(), ['accept', 'content-type']);
  });

  it('a write gets a real lock handle, is sent once per row and read back', async () => {
    const system = objectSystem();
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'program');
    // The source write and, since the program has one, the metadata write
    // (`PUT …/programs/programs/<name>?lockHandle=…`).
    const puts = system.seen.filter((seen) => {
      if (seen.method !== 'PUT') return false;
      const url = seen.url.toLowerCase();
      return (
        url.includes(`/programs/programs/${name}/source/main`) ||
        url.startsWith(`/sap/bc/adt/programs/programs/${name}?`)
      );
    });
    assertCompare(puts.length, '>', 0);
    for (const put of puts) assertContains(put.url, 'lockHandle=H1');
    const corpus = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-corpus-.*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ) as ICorpus;
    const rows = corpus.rows.filter(
      (r) =>
        r.temporary === `program ${name.toUpperCase()}` &&
        r.endpoint?.method === 'PUT',
    );
    assert.equal(rows.length, puts.length);
    for (const r of rows)
      assert.equal(
        r.afterWrite?.note,
        'the temporary program read back after the write',
      );
  });

  it('a lock member on the object is released; the members that take no object keep the probe name; the not coverable say why', async () => {
    const system = objectSystem();
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'interface');
    // Every LOCK granted is released (UNLOCK) or ends with the object (a
    // delete) before the next LOCK: none is left held.
    let held = false;
    let locks = 0;
    for (const seen of system.seen) {
      const url = seen.url.toLowerCase();
      const own =
        url.includes(`/oo/interfaces/${name}`) ||
        seen.body.toLowerCase().includes(`/oo/interfaces/${name}`);
      if (!own) continue;
      if (seen.url.includes('_action=LOCK')) {
        assert.equal(held, false);
        held = true;
        locks++;
      } else if (
        seen.url.includes('_action=UNLOCK') ||
        seen.method === 'DELETE' ||
        url.includes('/deletion/delete')
      )
        held = false;
    }
    assertCompare(locks, '>', 0);
    assert.equal(held, false);
    assertContainsEqual(file.coverage, {
      member: 'getRequest().readMetadata',
      coverage: stringMatching(/^not coverable: transport requests/),
    });
    assertContainsEqual(file.coverage, {
      member: 'getInterface().read',
      coverage: 'temporary interface',
    });
    assert.equal(
      file.coverage?.find((c) => c.member === 'getUtils().searchObject')
        ?.coverage ?? 'no object: the probe name',
      'no object: the probe name',
    );
  });

  it('every temporary object has a name of its own, parents of parents included', async () => {
    const system = objectSystem();
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    // No create of a name another object still holds.
    assertEqual(system.collisions, []);
    const binding = file.objects.find(
      (object) =>
        object.type === 'serviceBinding' && object.handler === 'clients corpus',
    );
    const definition = file.objects.find(
      (object) =>
        object.type === 'serviceDefinition' &&
        object.handler === 'clients corpus',
    );
    assert.notEqual(binding?.parent, undefined);
    assert.notEqual(binding?.parent, definition?.name);
  });

  it('a name that is there already is not ours: another name is made, that object is never touched', async () => {
    const foreign = /^\/sap\/bc\/adt\/oo\/classes\/zhp[a-z0-9]{4}clk(\/|$|\?)/;
    const system = objectSystem((request) =>
      foreign.test(request.url.toLowerCase())
        ? request.method === 'GET'
          ? { status: 200, body: '<class/>' }
          : { status: 500 }
        : undefined,
    );
    const result = await run(system);
    assert.equal(result.file?.endedBy, 'complete');
    const classes = (result.file?.objects ?? []).filter(
      (object) => object.type === 'class',
    );
    for (const object of classes) assertMatch(object.name, /CLKX$/);
    // Nothing but reads ever went to the name that was there.
    const touched = system.seen.filter(
      (seen) =>
        (foreign.test(seen.url.toLowerCase()) && seen.method !== 'GET') ||
        /\/oo\/classes\/zhp[a-z0-9]{4}clk"/.test(seen.body.toLowerCase()),
    );
    assertEqual(touched, []);
  });

  it('a create that failed while the name now reads as there: possibly ours, not deleted, and the run ends failed', async () => {
    const made = new Set<string>();
    const system = objectSystem((request) => {
      const path = request.url.split('?')[0].toLowerCase();
      if (
        request.method === 'POST' &&
        path === '/sap/bc/adt/programs/programs' &&
        request.body.includes('adtcore:name="ZHP')
      ) {
        const at = request.body.indexOf('adtcore:name="') + 14;
        made.add(
          `/sap/bc/adt/programs/programs/${request.body.slice(at, request.body.indexOf('"', at)).toLowerCase()}`,
        );
        return { status: 500 };
      }
      if (request.method === 'GET' && made.has(path))
        return { status: 200, body: '<program/>' };
      return undefined;
    });
    const result = await run(system);
    assert.equal(result.exitCode, 1);
    assertMatch(
      result.file?.endedBy,
      /possibly ours, not deleted: program ZHP/,
    );
    // Not deleted: no delete of it was sent.
    assert.equal(
      system.seen.some(
        (seen) =>
          (seen.method === 'DELETE' || seen.url.includes('/deletion/delete')) &&
          [...made].some((path) =>
            `${seen.url} ${seen.body}`.toLowerCase().includes(path),
          ),
      ),
      false,
    );
  });

  it('a create that failed, the name still free: nothing to report', async () => {
    const system = objectSystem((request) =>
      request.method === 'POST' &&
      request.url.split('?')[0] === '/sap/bc/adt/programs/programs' &&
      request.body.includes('adtcore:name="ZHP')
        ? { status: 500 }
        : undefined,
    );
    const result = await run(system);
    assert.equal(result.file?.endedBy, 'complete');
    assertMatch(
      result.file?.objects.find((object) => object.type === 'program')?.reason,
      /^the create answered 500/,
    );
  });

  it('after a delete took our object, a name made again by a failed create is not ours: nothing deletes it, and the run ends failed', async () => {
    const pathOf = (url: string) => url.split('?')[0].toLowerCase();
    const programs = /\/sap\/bc\/adt\/programs\/programs\/zhp[a-z0-9]+/;
    const deletedOnce = new Set<string>();
    const foreign = new Set<string>();
    let failedAt = -1;
    const system = objectSystem((request) => {
      const path = pathOf(request.url);
      const named = `${request.url} ${request.body}`
        .toLowerCase()
        .match(programs)?.[0];
      if (request.method === 'GET' && foreign.has(path))
        return { status: 200, body: '<program/>' };
      if (
        named &&
        (request.method === 'DELETE' || path.includes('/deletion/delete'))
      ) {
        deletedOnce.add(named);
        return undefined;
      }
      if (
        request.method === 'POST' &&
        path === '/sap/bc/adt/programs/programs'
      ) {
        const at = request.body.indexOf('adtcore:name="') + 14;
        const target = `/sap/bc/adt/programs/programs/${request.body.slice(at, request.body.indexOf('"', at)).toLowerCase()}`;
        if (deletedOnce.has(target)) {
          // The make-again fails, and the name now reads as there.
          foreign.add(target);
          failedAt = system.seen.length;
          return { status: 500 };
        }
      }
      return undefined;
    });
    const result = await run(system);
    assertCompare(failedAt, '>', -1);
    assert.equal(result.exitCode, 1);
    assertMatch(
      result.file?.endedBy,
      /possibly ours, not deleted: program ZHP/,
    );
    // Nothing after the failed make-again deletes that name.
    const after = system.seen.slice(failedAt);
    assert.equal(
      after.some(
        (seen) =>
          (seen.method === 'DELETE' || seen.url.includes('/deletion/delete')) &&
          [...foreign].some((path) =>
            `${seen.url} ${seen.body}`.toLowerCase().includes(path),
          ),
      ),
      false,
    );
  });

  it('a metadata write whose read fails is not sent', async () => {
    let failing = true;
    const system = objectSystem((request) => {
      const path = request.url.split('?')[0].toLowerCase();
      // Until a delete of our domain: then its reads answer again.
      if (
        (path.includes('/deletion/delete') || request.method === 'DELETE') &&
        /\/ddic\/domains\/zhp/.test(
          `${request.url} ${request.body}`.toLowerCase(),
        )
      )
        failing = false;
      return failing &&
        request.method === 'GET' &&
        /^\/sap\/bc\/adt\/ddic\/domains\/zhp[a-z0-9]+$/.test(path) &&
        system.existing.has(path)
        ? { status: 500 }
        : undefined;
    });
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const rows = corpusOf(file, 'corpus').rows.filter(
      (r) => r.temporary?.startsWith('domain ') && r.label === 'updateMetadata',
    );
    assertCompare(rows.length, '>', 0);
    for (const r of rows)
      assert.equal(r.skipped, 'skipped: metadata could not be read (500)');
    // No PUT went to the corpus mode's domain.
    const name = objectOf(file, 'domain');
    assert.equal(
      system.seen.some(
        (seen) =>
          seen.method === 'PUT' &&
          seen.url.toLowerCase().startsWith(`/sap/bc/adt/ddic/domains/${name}`),
      ),
      false,
    );
  });

  it('a delete row that took the object: it is made again for the next row', async () => {
    const system = objectSystem();
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'program', 'bogus');
    const creates = system.seen.filter(
      (seen) =>
        seen.method === 'POST' &&
        seen.url.split('?')[0] === '/sap/bc/adt/programs/programs' &&
        seen.body.toLowerCase().includes(`"${name}"`),
    );
    assertCompare(creates.length, '>', 1);
    const corpus = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-bogus-[0-9].*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ) as ICorpus;
    const deletes = corpus.rows.filter(
      (r) =>
        r.temporary === `program ${name.toUpperCase()}` && r.label === 'delete',
    );
    assertCompare(deletes.length, '>', 1);
    for (const r of deletes) assert.equal(r.skipped, undefined);
  });

  it('any LOCK attempt on the object is followed by a LOCK and UNLOCK that free it, a refused one included', async () => {
    // A classic LOCK takes the lock, then refuses the bogus Accept.
    const system = objectSystem((request) =>
      request.url.includes('_action=LOCK') &&
      request.headers.accept === PROBE_TYPE
        ? { status: 406 }
        : undefined,
    );
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const name = objectOf(file, 'program', 'bogus');
    const on = system.seen.filter((seen) =>
      seen.url.toLowerCase().includes(`/programs/programs/${name}?`),
    );
    const refused = on.findIndex(
      (seen) =>
        seen.url.includes('_action=LOCK') && seen.headers.accept === PROBE_TYPE,
    );
    assertCompare(refused, '>', -1);
    assertContains(on[refused + 1]?.url, '_action=LOCK');
    assert.notEqual(on[refused + 1]?.headers.accept, PROBE_TYPE);
    assertContains(on[refused + 2]?.url, '_action=UNLOCK');
  });

  it('a LOCK member runs on a session of its own, closed after: a lock it holds with no handle is freed with it', async () => {
    // A classic LOCK takes the lock and refuses the bogus Accept; while it is
    // held another LOCK is refused; a session's logoff frees its locks.
    const held = new Map<string, number>();
    const closed: number[] = [];
    let sessions = 0;
    const systemFor = (session: number) =>
      objectSystem((request) => {
        if (
          request.method === 'DELETE' ||
          request.url.includes('/deletion/delete')
        )
          for (const path of [...held.keys()])
            if (`${request.url} ${request.body}`.toLowerCase().includes(path))
              held.delete(path);
        if (!request.url.includes('_action=')) return undefined;
        const path = request.url.split('?')[0].toLowerCase();
        if (request.url.includes('_action=UNLOCK')) {
          held.delete(path);
          return { status: 200 };
        }
        if (!request.url.includes('_action=LOCK')) return undefined;
        if (held.has(path)) return { status: 403 };
        held.set(path, session);
        return request.headers.accept === PROBE_TYPE
          ? { status: 406 }
          : { status: 200, body: LOCKED };
      });
    const main = systemFor(0);
    const connections = new Map<unknown, number>();
    const result = await runFull({
      open: async () => {
        const session = sessions++;
        const connection =
          session === 0 ? main.connection : systemFor(session).connection;
        connections.set(connection, session);
        return onTheWire(connection);
      },
      close: async (connection) => {
        const session = connections.get(connection) ?? -1;
        closed.push(session);
        for (const [path, owner] of [...held])
          if (owner === session) held.delete(path);
      },
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });
    assertCompare(sessions, '>', 1);
    assert.equal(closed.filter((session) => session > 0).length, sessions - 1);
    assert.equal(result.file?.endedBy, 'complete');
    assertEqual(
      [...held.values()].filter((owner) => owner > 0),
      [],
    );
  });

  describe('every session the run opens ends with a logoff, on every path', () => {
    const sessionsOf = (stopAt: (opened: number) => void) => {
      const opened: unknown[] = [];
      const closed: unknown[] = [];
      return {
        opened,
        closed,
        open: async () => {
          const connection = objectSystem().connection;
          opened.push(connection);
          stopAt(opened.length);
          return onTheWire(connection);
        },
        close: async (connection: IAbapConnection) => {
          closed.push(connection);
        },
      };
    };

    it("a run interrupted while a LOCK member's own session is open", async () => {
      const interrupt = new Interrupt();
      // The third session is a LOCK member's own: Ctrl-C comes there.
      const sessions = sessionsOf((count) => {
        if (count === 3) interrupt.stop();
      });
      const result = await runFull({
        open: sessions.open,
        close: sessions.close,
        interrupt,
        outDir: tempDir(),
        clientOptions: async () => ({}),
        out: output().out,
        temporaryObjects: TEMPORARY,
      });
      assertCompare(sessions.opened.length, '>=', 3);
      assertLength(sessions.closed, sessions.opened.length);
      for (const connection of sessions.opened)
        assertContains(sessions.closed, connection);
      assert.equal(result.exitCode, 130);
      assert.equal(result.file?.endedBy, 'interrupted (SIGINT)');
    });

    it('a run that fails while it works on the temporary objects', async () => {
      const sessions = sessionsOf(() => undefined);
      const { out } = output();
      let reads = 0;
      const result = await runFull({
        open: sessions.open,
        close: sessions.close,
        interrupt: new Interrupt(),
        outDir: tempDir(),
        clientOptions: async () => ({}),
        out: {
          ...out,
          progress: (line: string) => {
            // The third object's reads: the run breaks there.
            if (/: \d+ reads$/.test(line) && ++reads === 3)
              throw new Error('the run broke');
            out.progress(line);
          },
        },
        temporaryObjects: TEMPORARY,
      });
      assert.equal(result.exitCode, 1);
      assertCompare(sessions.opened.length, '>', 1);
      assertLength(sessions.closed, sessions.opened.length);
    });
  });

  it('once the proof LOCK and UNLOCK show the object free, a later 423 is an answer, not our lock', async () => {
    const activated = new Set<string>();
    const sessions: unknown[] = [];
    const answer = (request: ISeen) => {
      const body = request.body.toLowerCase();
      if (
        request.url.startsWith('/sap/bc/adt/activation') &&
        body.includes('/programs/programs/zhp')
      ) {
        const at = body.indexOf('/programs/programs/zhp');
        const program = body.slice(at, at + 40);
        if (activated.has(program)) return { status: 423 };
        activated.add(program);
      }
      return undefined;
    };
    const result = await runFull({
      open: async () => {
        const connection = objectSystem(answer).connection;
        sessions.push(connection);
        return onTheWire(connection);
      },
      close: async () => undefined,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });
    // LOCK members ran on sessions of their own.
    assertCompare(sessions.length, '>', 1);
    const file = result.file as NonNullable<typeof result.file>;
    const rows = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-corpus-[0-9].*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ).rows as ICorpusRow[];
    const activation = rows.filter(
      (r) => r.temporary?.startsWith('program ') && r.label === 'activate',
    );
    assertCompare(activation.length, '>', 0);
    for (const r of activation) {
      assert.equal(r.status, 423);
      assert.equal(r.blocked, undefined);
    }
  });

  it('a proof UNLOCK that failed keeps the object marked as locked by us: a later 423 is ours', async () => {
    let ownSessions = 0;
    const activated = new Set<string>();
    const answer = (request: ISeen) => {
      const url = request.url.toLowerCase();
      const body = request.body.toLowerCase();
      // Once a LOCK member ran on its own session, our UNLOCKs of the
      // program are refused.
      if (
        ownSessions > 0 &&
        url.includes('/programs/programs/zhp') &&
        url.includes('_action=unlock')
      )
        return { status: 500 };
      if (
        url.startsWith('/sap/bc/adt/activation') &&
        body.includes('/programs/programs/zhp')
      ) {
        const at = body.indexOf('/programs/programs/zhp');
        const program = body.slice(at, at + 40);
        if (activated.has(program)) return { status: 423 };
        activated.add(program);
      }
      return undefined;
    };
    let opened = 0;
    const result = await runFull({
      open: async () => {
        opened++;
        if (opened > 1) ownSessions++;
        return onTheWire(objectSystem(answer).connection);
      },
      close: async () => undefined,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
    });
    assertCompare(ownSessions, '>', 0);
    const file = result.file as NonNullable<typeof result.file>;
    const rows = JSON.parse(
      fs.readFileSync(
        file.corpora.find((f) =>
          /corpus-clients-corpus-[0-9].*\.json$/.test(f),
        ) as string,
        'utf8',
      ),
    ).rows as ICorpusRow[];
    const activation = rows.filter(
      (r) => r.temporary?.startsWith('program ') && r.label === 'activate',
    );
    assertCompare(activation.length, '>', 0);
    for (const r of activation)
      assert.equal(r.blocked, 'blocked by our own lock');
    assert.equal(result.exitCode, 1);
  });

  it('without a session to end, a lock that cannot be freed ends the run failed', async () => {
    const held = new Set<string>();
    const system = objectSystem((request) => {
      if (!request.url.includes('_action=LOCK')) return undefined;
      const path = request.url.split('?')[0].toLowerCase();
      if (held.has(path)) return { status: 403 };
      if (request.headers.accept === PROBE_TYPE) {
        held.add(path);
        return { status: 406 };
      }
      return undefined;
    });
    const result = await run(system);
    assert.equal(result.exitCode, 1);
    assertMatch(result.file?.endedBy, /the object stays locked/);
  });

  it('an object left behind is reported and the run ends failed', async () => {
    // Nothing deletes the temporary programs: not a delete row, not the cleanup.
    const system = objectSystem((request) =>
      (request.method === 'POST' &&
        request.url.includes('/deletion/') &&
        /\/programs\/programs\/zhp/.test(request.body.toLowerCase())) ||
      (request.method === 'DELETE' &&
        /\/programs\/programs\/zhp/.test(request.url.toLowerCase()))
        ? { status: 500 }
        : undefined,
    );
    const result = await run(system);
    assert.equal(result.exitCode, 1);
    assertMatch(result.file?.endedBy, /^failed: .*may remain: .*program ZHP/);
    assert.equal(
      unprovenOf(result.file?.removals ?? []).some((l) =>
        l.startsWith('program ZHP'),
      ),
      true,
    );
  });

  it('records a Content-Type that got through: workingContentType', async () => {
    const system = objectSystem((request) =>
      request.method === 'PUT' &&
      /\/ddic\/ddl\/sources\/zhp/.test(request.url.toLowerCase()) &&
      request.headers['content-type'] === PROBE_TYPE
        ? { status: 415 }
        : undefined,
    );
    const file = (await run(system)).file as NonNullable<
      Awaited<ReturnType<typeof run>>['file']
    >;
    const entry = file.entries.find(
      (e) =>
        e.endpoint === 'PUT /sap/bc/adt/ddic/ddl/sources/{name}/source/main',
    );
    assertCompare(entry?.workingContentType.length, '>', 0);
    assertNotContains(entry?.workingContentType, PROBE_TYPE);
  });
});

const unprovenOf = (
  removals: readonly { removed: boolean | 'unknown'; label: string }[],
) =>
  removals
    .filter((removal) => removal.removed !== true)
    .map((removal) => removal.label);

describe('where a member runs', () => {
  const at = (handler: string, member: string, path = '/sap/bc/adt/x/{name}') =>
    coverageOf({ handler, member, requests: [{ method: 'GET', path }] });

  it('an object handler member on a temporary object, but create and validate', () => {
    assertEqual(at('getClass()', 'read'), { kind: 'object', type: 'class' });
    assertEqual(at('getClass()', 'create'), { kind: 'no object' });
    assertEqual(at('getClass()', 'validate'), { kind: 'no object' });
    assertEqual(at('getUtils()', 'getTableColumns', '/x'), {
      kind: 'object',
      type: 'table',
    });
    assertEqual(at('getUtils()', 'searchObject', '/x'), {
      kind: 'no object',
    });
  });

  it('what cannot be made and removed cleanly is not coverable, with its reason', () => {
    for (const [handler, member] of [
      ['getRequest()', 'readMetadata'],
      ['getAtcLog()', 'getExecutionLog'],
      ['AdtAbapGitClient', 'unlink'],
      ['getApplicationLog()', 'getObject'],
      ['getDumps()', 'getById'],
      ['getProfiler()', 'delete'],
      ['getFeatureToggle()', 'read'],
      ['getEnhancement()', 'lock'],
      ['getServiceBinding()', 'publishByServiceType'],
    ]) {
      const coverage = at(handler, member);
      assert.equal(coverage.kind, 'not coverable');
      assertCompare(
        coverage.kind === 'not coverable' && coverage.reason.length,
        '>',
        10,
      );
    }
    // The rest of the binding's members do run on one.
    assert.equal(at('getServiceBinding()', 'lock').kind, 'object');
  });

  it('the order: reads, writes, lock members, deletes', () => {
    const step = (member: string, method: string, action?: string) =>
      stepOf({
        member,
        requests: [{ method, path: '/x', ...(action ? { action } : {}) }],
      });
    assert.equal(step('read', 'GET'), 'read');
    assert.equal(step('update', 'PUT'), 'write');
    assert.equal(
      stepOf({
        member: 'update',
        requests: [{ method: 'PUT', path: '/x', lockHandle: true }],
      }),
      'locked',
    );
    assert.equal(step('activate', 'POST'), 'write');
    assert.equal(step('lock', 'POST', 'LOCK'), 'lock');
    assert.equal(step('unlock', 'POST', 'UNLOCK'), 'lock');
    assert.equal(step('delete', 'POST'), 'delete');
    assert.equal(step('remove', 'DELETE'), 'delete');
  });
});

describe('workingContentType', () => {
  it('a 2xx or a 400 about the body counts; a 415, a bogus type or no type does not', () => {
    const put = { method: 'PUT', path: '/sap/bc/adt/x/{name}' };
    const at = (status: number, contentType: string | null, sapType?: string) =>
      row({
        endpoint: put,
        status,
        onWire: [{ accept: null, contentType }],
        ...(sapType ? { sapType } : {}),
      });
    const found = workingContentTypes([
      at(200, 'text/plain'),
      at(400, 'application/a+xml', 'ExceptionInvalidData'),
      at(400, 'application/b+xml', 'ExceptionResourceBadRequest'),
      at(415, 'application/c+xml'),
      at(200, PROBE_TYPE),
      at(200, null),
    ]);
    assertEqual(found.get('PUT /sap/bc/adt/x/{name}'), [
      'text/plain',
      'application/a+xml',
    ]);
  });
});

describe('every lock the run takes is released on every path', () => {
  /** A system that tracks the locks: LOCK holds, UNLOCK and a delete free. */
  const lockingSystem = (
    answer: (request: ISeen) => Answer | undefined = () => undefined,
  ) => {
    const held = new Set<string>();
    const system = objectSystem((request) => {
      const path = request.url.split('?')[0].toLowerCase();
      const own = answer(request);
      if (own) return own;
      if (request.url.includes('_action=LOCK')) {
        held.add(path);
        return { status: 200, body: LOCKED };
      }
      if (request.url.includes('_action=UNLOCK')) held.delete(path);
      if (request.method === 'DELETE') held.delete(path);
      // The deletion resource: the object (and its lock) named in the body.
      if (path.includes('/deletion/delete'))
        for (const part of request.body.split('adtcore:uri="').slice(1))
          held.delete(part.slice(0, part.indexOf('"')).toLowerCase());
      return undefined;
    });
    return { ...system, held };
  };

  /** The program members, on a temporary program, with `send` throwing where told. */
  const runPrograms = async (
    system: ReturnType<typeof lockingSystem>,
    throwAt: (label: string) => boolean,
    interrupt = new Interrupt(),
  ) => {
    const connection = gate(onTheWire(system.connection), { interrupt });
    const { members } = await recordMembers();
    const programs = members.filter(
      (member) => member.handler === 'getProgram()',
    );
    const specs = new Map(
      handlerSpecs(clientsOn(traced(connection))).map((spec) => [
        spec.label,
        spec,
      ]),
    );
    type Target = { base: IAbapConnection; parts: boolean };
    // No cleanup: what releases the locks here is the object run's own
    // `finally`, not the ledger's deletes.
    const ledger = new Ledger(() => undefined);
    return runOnTemporaryObjects<Target>({
      connection,
      mode: 'corpus',
      members: programs,
      specs,
      clientOptions: {},
      interrupt,
      ledger,
      context: TEMPORARY,
      progress: () => undefined,
      rows: [],
      target: (on) => on,
      headersFor: (member) => headersFor('corpus', member),
      send: async (plans, _batched, on) => {
        for (const plan of plans) {
          if (throwAt(`${plan.row.label} before`))
            throw new Error('the run broke');
          const [capture] = await runCalls({
            calls: [plan.call],
            batched: false,
            connection,
            direct: { base: on ?? connection, parts: false },
            onBatch: (batch) => ({ base: batch, parts: true }),
            interrupt,
          });
          if (capture?.wire) plan.row.status = capture.wire.status;
          if (capture) plan.after?.(capture);
          if (throwAt(`${plan.row.label} after`))
            throw new Error('the run broke');
        }
      },
    });
  };

  for (const point of [
    'update before',
    'update after',
    'unlock before',
    'unlock after',
    'lock after',
    'delete before',
    'delete after',
  ])
    it(`a throw while a lock is held (${point}): released`, async () => {
      const system = lockingSystem();
      await assertRejects(
        runPrograms(system, (label) => label === point),
        'the run broke',
      );
      assertEqual([...system.held], []);
    });

  const interruptAt: [string, (request: ISeen) => boolean][] = [
    ['the write', (request) => request.method === 'PUT'],
    ['the unlock row', (request) => request.url.includes('_action=UNLOCK')],
    ['the delete', (request) => request.url.includes('/deletion/delete')],
  ];
  for (const [point, at] of interruptAt)
    it(`Ctrl-C at ${point}, the lock held: released`, async () => {
      const interrupt = new Interrupt();
      let stopped = false;
      const system = lockingSystem((request) => {
        if (!stopped && at(request)) {
          stopped = true;
          interrupt.stop();
        }
        return undefined;
      });
      // Interrupted, or done if nothing was left to stop.
      await runPrograms(system, () => false, interrupt).catch((error) => {
        if (!(error instanceof Interrupted)) throw error;
      });
      assert.equal(stopped, true);
      assertEqual([...system.held], []);
    });
});

describe("another package's client set", () => {
  /** The probe's members module, fresh, with a set registered. */
  const withSet = () => {
    let members: typeof import('../../../../tools/header-probe/members') =
      undefined as never;
    isolatedRegistry(() => {
      members = require('../../../../tools/header-probe/members');
    });
    const { AdtClient: Client } = require('../../../clients/AdtClient');
    members.registerClientSet({
      prefix: 'extra ',
      build: (connection) => ({ client: new Client(connection) }),
      pairOf: (handler, member) =>
        handler === 'extra getClass()' && member === 'delete'
          ? { accept: 'x/extra' }
          : undefined,
    });
    return members;
  };

  it('hands out its handlers with its prefix, its pairs from its own table', async () => {
    const members = withSet();
    const { members: rows } = await members.recordMembers();
    const row = rows.find(
      (m) => m.handler === 'extra getClass()' && m.member === 'delete',
    );
    assertEqual(row?.pair, { accept: 'x/extra' });
    assert.equal(
      rows.find((m) => m.handler === 'extra getClass()' && m.member === 'read')
        ?.pair,
      undefined,
    );
    assert.notEqual(members.pairOf('getClass()', 'delete'), undefined);
  });

  it("reads a set's handler as the base one, and only a word and a space as a prefix", () => {
    const members = withSet();
    assert.equal(members.baseHandler('extra getClass()'), 'getClass()');
    assert.equal(members.baseHandler('getClass()'), 'getClass()');
    assert.equal(members.isSetHandler('extra getClass()'), true);
    assert.equal(members.isSetHandler('getClass()'), false);
    assertThrows(
      () =>
        members.registerClientSet({
          prefix: 'bad',
          build: () => ({}),
          pairOf: () => undefined,
        }),
      'a word and a space',
    );
  });

  it('is not probed unless registered', async () => {
    let members: typeof import('../../../../tools/header-probe/members') =
      undefined as never;
    isolatedRegistry(() => {
      members = require('../../../../tools/header-probe/members');
    });
    const { members: rows } = await members.recordMembers();
    assert.equal(
      rows.some((m) => m.handler.startsWith('extra ')),
      false,
    );
  });
});

/** The reason the gate refuses a request to `url`, or undefined when it is sent (to the fake system). */
async function refusalOn(
  connection: IAbapConnection,
  url: string,
  method: 'GET' | 'PUT' = 'GET',
): Promise<string | undefined> {
  try {
    await send(connection, { url, method, timeout: 0 });
    return undefined;
  } catch (error) {
    return error instanceof RequestRefused ? error.reason : undefined;
  }
}

describe('--except', () => {
  it('is parsed as --only is: split on commas, empties dropped, both may be given', () => {
    assertEqual(parseArgs(['--except', 'a,,b']), { except: ['a', 'b'] });
    assertEqual(parseArgs(['--only', 'x', '--except', 'a,b']), {
      only: ['x'],
      except: ['a', 'b'],
    });
    assertEqual(parseArgs(['--except']), { except: [] });
  });

  const discoveryRun = (filter: { only?: string[]; except?: string[] }) => {
    const system = fakeSystem((request) =>
      request.url === '/sap/bc/adt/discovery'
        ? { status: 200, body: DISCOVERY }
        : { status: 404 },
    );
    return runCorpus({
      connection: system.connection,
      source: 'discovery',
      mode: 'corpus',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      ...filter,
    }).then((result) => ({
      ...result,
      sent: system.seen.filter((s) => s.url !== '/sap/bc/adt/discovery'),
    }));
  };

  it('discovery: a collection whose href matches is never sent, the others are', async () => {
    const { corpus, sent } = await discoveryRun({ except: ['probe/things'] });
    assertCompare(sent.length, '>', 0);
    assert.equal(
      sent.every((s) => !s.url.includes('/probe/things')),
      true,
    );
    assert.equal(
      sent.some((s) => s.url.includes('/probe/reads')),
      true,
    );
    assert.equal(
      corpus.rows.some((r) => r.endpoint?.path.includes('things')),
      false,
    );
    assertEqual(corpus.except, ['probe/things']);
  });

  it('discovery: with --only, an endpoint must pass --only and match no --except', async () => {
    const { sent } = await discoveryRun({
      only: ['/sap/bc/adt/probe'],
      except: ['reads'],
    });
    assertCompare(sent.length, '>', 0);
    assert.equal(
      sent.every((s) => s.url.includes('/probe/things')),
      true,
    );
    const none = await discoveryRun({ only: ['things'], except: ['things'] });
    assertLength(none.sent, 0);
  });

  it('clients: a member whose handler.member matches is dropped, the others kept', async () => {
    const run = (filter: { only?: string[]; except?: string[] }) => {
      const system = fakeSystem((request) =>
        request.url === '/sap/bc/adt/discovery'
          ? { status: 200, body: DISCOVERY }
          : { status: 404 },
      );
      return runCorpus({
        connection: system.connection,
        source: 'clients',
        mode: 'corpus',
        interrupt: new Interrupt(),
        outDir: tempDir(),
        clientOptions: async () => ({}),
        out: output().out,
        ...filter,
      });
    };
    const all = await run({ only: ['getClass()'] });
    const without = await run({
      only: ['getClass()'],
      except: ['getClass().create', 'getClass().update'],
    });
    const labels = (r: Awaited<ReturnType<typeof run>>) =>
      new Set(r.corpus.rows.map((row) => `${row.group}.${row.label}`));
    assert.equal(labels(all).has('getClass().create'), true);
    assert.equal(labels(all).has('getClass().update'), true);
    assert.equal(labels(without).has('getClass().create'), false);
    assert.equal(labels(without).has('getClass().update'), false);
    assert.equal(labels(without).has('getClass().readMetadata'), true);
    assertEqual(without.corpus.only, ['getClass()']);
  });

  it('the full run passes both down to phase 1 and phase 2, and records them', async () => {
    const system = objectSystem();
    const cycles: (string | undefined)[] = [];
    const measures: (string | undefined)[] = [];
    const classes: (string | undefined)[] = [];
    const result = await runFull({
      open: async () => system.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      temporaryObjects: TEMPORARY,
      only: ['getClass()', 'getProgram()'],
      except: ['getProgram()'],
      writeCycle: async ({ connection }) => {
        cycles.push(
          await refusalOn(connection, '/sap/bc/adt/programs/programs/zx'),
        );
        return { evidence: [], removals: [] };
      },
      updateMeasure: async ({ connection }) => {
        measures.push(
          await refusalOn(connection, '/sap/bc/adt/programs/programs/zx'),
        );
        classes.push(await refusalOn(connection, '/sap/bc/adt/oo/classes/zx'));
        return { updates: [], removals: [] };
      },
    });
    // Phase 1: no request for the excluded handler, in any run.
    assert.equal(
      system.seen.some((s) => s.url.startsWith('/sap/bc/adt/programs/')),
      false,
    );
    assert.equal(
      system.seen.some((s) => s.url.startsWith('/sap/bc/adt/oo/classes')),
      true,
    );
    // Phase 2: the gate refuses the excluded handler's endpoints, not the selected ones.
    const refused = 'excluded by --except: getProgram()';
    assert.equal(
      cycles.every((reason) => reason === refused),
      true,
    );
    assertEqual(measures, [refused]);
    assertEqual(classes, [undefined]);
    const file = result.file as NonNullable<typeof result.file>;
    assertEqual(file.only, ['getClass()', 'getProgram()']);
    assertEqual(file.except, ['getProgram()']);
    const md = fs.readFileSync(result.files[result.files.length - 1], 'utf8');
    assertContains(md, 'Excluded by --except: getProgram()');
    assertContains(md, 'Only: getClass(), getProgram()');
    for (const written of result.files.filter((f) => f.endsWith('.json')))
      if (!written.includes('header-corpus-'))
        assertEqual(JSON.parse(fs.readFileSync(written, 'utf8')).except, [
          'getProgram()',
        ]);
  });

  it('the refusal: unauthorized first, then --except (a member or a path text), then --only', () => {
    const members = new Map([
      [
        'getClass().read',
        [{ method: 'GET', path: '/sap/bc/adt/oo/classes/{name}/source/main' }],
      ],
      [
        'getClass().create',
        [{ method: 'POST', path: '/sap/bc/adt/oo/classes' }],
      ],
    ]);
    const refuse = phase2Refusal({
      only: ['getClass()'],
      except: ['getClass().read', '/bopf/'],
      members,
      unauthorized: [{ method: 'PUT', path: '/x/{name}' }],
    });
    const at = (method: string, url: string) =>
      refuse({ method: method as 'GET', url });
    assert.equal(
      at('PUT', '/x/zabc'),
      'not authorized for this user: PUT /x/{name}',
    );
    assert.equal(
      at('GET', '/sap/bc/adt/oo/classes/zabc/source/main'),
      'excluded by --except: getClass().read',
    );
    assert.equal(
      at('GET', '/sap/bc/adt/bopf/businessobjects'),
      'excluded by --except: /bopf/',
    );
    assert.equal(
      at('GET', '/sap/bc/adt/programs/programs/zp'),
      'not selected by --only',
    );
    assert.equal(at('POST', '/sap/bc/adt/oo/classes'), undefined);
    // The envelope itself is not a member's request: its parts are checked.
    assert.equal(at('POST', '/sap/bc/adt/communication/batch'), undefined);
  });
});

describe('the gate refuses what phase 2 may not send', () => {
  const LOCKED =
    '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>';
  /** Objects by name: a create (POST to a collection) makes one, the deletion endpoint removes it. */
  const system = () => {
    const created = new Set<string>();
    const fake = fakeSystem((request) => {
      const { method, url } = request;
      if (
        method === 'POST' &&
        /^\/sap\/bc\/adt\/(oo\/classes|ddic\/ddl\/sources|acm\/dcl\/sources|messageclass)$/.test(
          url,
        )
      ) {
        const match = /adtcore:name="([^"]+)"/.exec(request.body);
        if (match) created.add(match[1].toLowerCase());
        return { status: 201 };
      }
      if (url.includes('_action=LOCK')) return { status: 200, body: LOCKED };
      if (url.includes('_action=UNLOCK')) return { status: 200 };
      if (url === '/sap/bc/adt/deletion/delete') {
        for (const n of [...created])
          if (request.body.toLowerCase().includes(n)) created.delete(n);
        return { status: 200, body: '<del:deletionResult/>' };
      }
      const name = [...created].find((n) => url.toLowerCase().includes(n));
      if (
        /^\/sap\/bc\/adt\/(oo\/classes|ddic\/ddl\/sources|acm\/dcl\/sources|messageclass)\//.test(
          url,
        )
      )
        return name
          ? {
              status: 200,
              body: url.includes('/source/main')
                ? 'CLASS x DEFINITION. ENDCLASS.'
                : `<class:abapClass adtcore:name="${name}" adtcore:version="inactive"/>`,
            }
          : { status: 404 };
      return { status: 200 };
    });
    return { ...fake, created };
  };
  const gated = (
    fake: ReturnType<typeof system>,
    filter?: Parameters<typeof phase2Refusal>[0],
  ) =>
    gate(fake.connection, {
      ...(filter ? { refusal: { current: phase2Refusal(filter) } } : {}),
    });
  const none = { members: new Map<string, never[]>(), unauthorized: [] };
  const measure = (connection: IAbapConnection, type: string) =>
    measureUpdates({
      connection,
      clientOptions: {},
      interrupt: new Interrupt(),
      packageName: 'ZPKG',
      transportRequest: '',
      only: [type],
    });
  const cycle = (connection: IAbapConnection, unknown: string[]) =>
    runWriteCycle({
      connection,
      clientOptions: {},
      interrupt: new Interrupt(),
      packageName: 'ZPKG',
      transportRequest: '',
      unknown: new Set(unknown),
    });
  const UPDATE = 'PUT /sap/bc/adt/oo/classes/{name}/source/main';
  const CLASS_UPDATE = [
    'getClass().update — PUT /sap/bc/adt/oo/classes/{name}/source/main',
  ];
  const sent = (fake: ReturnType<typeof system>, method: string, url: RegExp) =>
    fake.seen.some((seen) => seen.method === method && url.test(seen.url));

  it('a refused request never reaches the connection; the cleanup sibling is exempt; a refused part of an envelope is not queued', async () => {
    const fake = system();
    const refusal = {
      current: phase2Refusal({
        ...none,
        except: ['/sap/bc/adt/probe/'],
      }),
    };
    const connection = gate(fake.connection, { refusal });
    assertInstanceOf(
      await rejectionOf(
        send(connection, {
          url: '/sap/bc/adt/probe/x',
          method: 'GET',
          timeout: 0,
        }),
      ),
      RequestRefused,
    );
    assertLength(fake.seen, 0);
    await send(cleanupOf(connection), {
      url: '/sap/bc/adt/probe/x',
      method: 'GET',
      timeout: 0,
    });
    assertLength(fake.seen, 1);
    // An envelope: the refused part is rejected, the other goes out.
    const captures = await runCalls({
      calls: [
        (on: IAbapConnection) =>
          send(on, { url: '/sap/bc/adt/probe/y', method: 'GET', timeout: 0 }),
        (on: IAbapConnection) =>
          send(on, { url: '/sap/bc/adt/other/z', method: 'GET', timeout: 0 }),
      ],
      batched: true,
      connection,
      direct: connection,
      onBatch: (batch) => batch,
      interrupt: new Interrupt(),
    });
    assert.equal(
      captures[0]?.failure,
      'skipped: excluded by --except: /sap/bc/adt/probe/',
    );
    assert.equal(
      fake.seen.some((seen) => seen.url === '/sap/bc/adt/other/z'),
      true,
    );
    assert.equal(
      fake.seen.some((seen) => seen.url === '/sap/bc/adt/probe/y'),
      false,
    );
  });

  it('an update unauthorized in phase 1 is not sent again, and is recorded skipped with the reason', async () => {
    const control = system();
    await measure(gated(control), 'class');
    assert.equal(sent(control, 'PUT', /\/source\/main/), true);
    const fake = system();
    const result = await measure(
      gated(fake, {
        ...none,
        unauthorized: [
          { method: 'PUT', path: '/sap/bc/adt/oo/classes/{name}/source/main' },
        ],
      }),
      'class',
    );
    assert.equal(sent(fake, 'PUT', /\/source\/main/), false);
    assertContains(
      result.updates[0]?.note,
      `not authorized for this user: ${UPDATE}`,
    );
    // What it created, it removed: the cleanup is not refused.
    assert.equal(fake.created.size, 0);
  });

  it('--except getClass().create: no class create in phase 2; the measurement and the cycle are skipped with the reason', async () => {
    const members = new Map([
      [
        'getClass().create',
        [{ method: 'POST', path: '/sap/bc/adt/oo/classes' }],
      ],
    ]);
    const filter = { ...none, members, except: ['getClass().create'] };
    const fake = system();
    const result = await measure(gated(fake, filter), 'class');
    assertContains(
      result.updates[0]?.note,
      'excluded by --except: getClass().create',
    );
    const cycled = system();
    const written = await cycle(gated(cycled, filter), CLASS_UPDATE);
    for (const run of [fake, cycled])
      assert.equal(sent(run, 'POST', /^\/sap\/bc\/adt\/oo\/classes$/), false);
    assertContains(
      written.skipped?.join(' '),
      'excluded by --except: getClass().create',
    );
    assert.equal(written.error, undefined);
  });

  it("an excluded read inside a write's recipe is not sent (the message class source)", async () => {
    const members = new Map([
      [
        'getMessageClassMessage().read',
        [{ method: 'GET', path: '/sap/bc/adt/messageclass/{name}' }],
      ],
    ]);
    const fake = system();
    const written = await cycle(
      gated(fake, {
        ...none,
        members,
        except: ['getMessageClassMessage().read'],
      }),
      ['getMessageClassMessage().update — PUT /sap/bc/adt/messageclass/{name}'],
    );
    assert.equal(sent(fake, 'GET', /\/sap\/bc\/adt\/messageclass\//), false);
    assertContains(
      written.skipped?.join(' '),
      'excluded by --except: getMessageClassMessage().read',
    );
  });

  it('an activation unauthorized in phase 1 skips the dependent measurement with that reason', async () => {
    const fake = system();
    const result = await measure(
      gated(fake, {
        ...none,
        unauthorized: [{ method: 'POST', path: '/sap/bc/adt/activation' }],
      }),
      'accessControl',
    );
    assert.equal(sent(fake, 'POST', /\/sap\/bc\/adt\/activation/), false);
    assert.equal(
      result.updates[0]?.note,
      'skipped: not authorized for this user: POST /sap/bc/adt/activation',
    );
    assert.equal(fake.created.size, 0);
  });

  it("a parent's refused update skips the dependent measurement with that reason, and activates nothing", async () => {
    const members = new Map([
      [
        'getDdl().update',
        [
          {
            method: 'PUT',
            path: '/sap/bc/adt/ddic/ddl/sources/{name}/source/main',
          },
        ],
      ],
    ]);
    const fake = system();
    const result = await measure(
      gated(fake, { ...none, members, except: ['getDdl().update'] }),
      'accessControl',
    );
    assert.equal(
      sent(fake, 'PUT', /\/ddic\/ddl\/sources\/.+\/source\/main/),
      false,
    );
    assert.equal(sent(fake, 'POST', /\/sap\/bc\/adt\/activation/), false);
    assert.equal(
      result.updates[0]?.note,
      'skipped: excluded by --except: getDdl().update',
    );
    assert.equal(fake.created.size, 0);
  });

  it('a refused read of the object to write back names its reason in the skip', async () => {
    const members = new Map([
      [
        'getClass().read',
        [{ method: 'GET', path: '/sap/bc/adt/oo/classes/{name}/source/main' }],
      ],
    ]);
    const fake = system();
    const written = await cycle(
      gated(fake, { ...none, members, except: ['getClass().read'] }),
      CLASS_UPDATE,
    );
    assert.equal(sent(fake, 'GET', /\/oo\/classes\/.+\/source\/main/), false);
    assertContains(
      written.skipped?.join(' '),
      'excluded by --except: getClass().read',
    );
    assertNotContains(
      written.skipped?.join(' '),
      'the object could not be read to write it back',
    );
    assert.equal(fake.created.size, 0);
  });

  it('what phase 2 made is still deleted and unlocked when those endpoints match --except', async () => {
    const fake = system();
    const written = await cycle(
      gated(fake, {
        ...none,
        except: ['/sap/bc/adt/deletion/', '_action=UNLOCK', 'UNLOCK'],
      }),
      CLASS_UPDATE,
    );
    assert.equal(sent(fake, 'POST', /^\/sap\/bc\/adt\/oo\/classes$/), true);
    assert.equal(fake.created.size, 0);
    assert.equal(
      written.removals.every((removal) => removal.removed === true),
      true,
    );
    assert.equal(
      fake.seen.some((seen) => seen.url === '/sap/bc/adt/deletion/delete'),
      true,
    );
  });

  it('phase 1 is unchanged: no gate refusal there', async () => {
    const fake = system();
    const result = await runCorpus({
      connection: fake.connection,
      source: 'clients',
      mode: 'corpus',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
    });
    assert.equal(
      result.corpus.rows.some((row) => row.failure?.startsWith('skipped: ')),
      false,
    );
  });
});

describe('--except, the summary', () => {
  it('the .md says what was excluded, and --summary lists the union once', () => {
    const base = {
      source: 'discovery' as const,
      headers: 'corpus' as const,
      startedAt: 'now',
      rows: [],
      removals: [],
    };
    const first: ICorpus = { ...base, except: ['bopf', 'atc'] };
    const second: ICorpus = { ...base, headers: 'none', except: ['bopf'] };
    assertContains(
      renderCorpusMarkdown(first),
      'Excluded by --except: bopf, atc',
    );
    assertNotContains(renderCorpusMarkdown(base), '--except');
    const summary = renderNamedSummary([first, second]);
    assertContains(summary, 'Excluded by --except: bopf, atc');
    assertLength(summary.split('Excluded by --except:'), 2);
  });
});

describe('--record-unauthorized', () => {
  const NO_AUTH = AUTH_EXCEPTION(
    'ExceptionResourceNoAuthorization',
    'No authorization for this resource',
  );
  const system = (denied: Answer) =>
    fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (request.url.startsWith('/sap/bc/adt/probe/things')) return denied;
      if (request.url.startsWith('/sap/bc/adt/probe/reads'))
        return { status: 200, body: '<ok/>' };
      return { status: 404 };
    });
  const discoveryRun = (
    denied: Answer,
    recordUnauthorized: boolean,
    mode: 'corpus' | 'bogus' = 'corpus',
  ) => {
    const fake = system(denied);
    const { lines, out } = output();
    return runCorpus({
      connection: fake.connection,
      source: 'discovery',
      mode,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
      ...(recordUnauthorized ? { recordUnauthorized } : {}),
    }).then((result) => ({ ...result, lines, seen: fake.seen }));
  };
  const FORBIDDEN = { status: 403, body: NO_AUTH };

  it('is parsed as a flag with no value', () => {
    assertEqual(parseArgs(['--record-unauthorized']), {
      recordUnauthorized: true,
    });
    assertEqual(parseArgs(['--record-unauthorized', '--except', 'a']), {
      recordUnauthorized: true,
      except: ['a'],
    });
  });

  it('without it an authorization 403 stops the run, as before', async () => {
    const { exitCode, corpus } = await discoveryRun(FORBIDDEN, false);
    assert.equal(exitCode, 2);
    assertMatch(corpus.endedBy, /^stopped: authorization \(403/);
    assert.equal(corpus.recordUnauthorized, undefined);
  });

  it('with it the row is recorded, marked, and the run goes on to the later rows', async () => {
    const { exitCode, corpus, lines } = await discoveryRun(FORBIDDEN, true);
    assert.equal(exitCode, 0);
    assert.equal(corpus.endedBy, 'complete');
    const things = corpus.rows.filter((r) =>
      r.endpoint?.path.endsWith('/things'),
    );
    assertCompare(things.length, '>', 0);
    for (const row of things) {
      assert.equal(row.status, 403);
      assert.equal(row.unauthorized, true);
    }
    const reads = corpus.rows.find((r) => r.endpoint?.path.endsWith('/reads'));
    assert.equal(reads?.status, 200);
    assert.equal(reads?.unauthorized, undefined);
    assert.equal(corpus.recordUnauthorized, true);
    assertEqual(
      corpus.unauthorized,
      arrayContaining(['GET /sap/bc/adt/probe/things']),
    );
    assert.equal(
      new Set(corpus.unauthorized).size,
      corpus.unauthorized?.length,
    );
    assertMatch(
      lines[lines.length - 1],
      /^\d+ endpoint\(s\) not authorized for this user — recorded, not judged$/,
    );
    const md = renderCorpusMarkdown(corpus);
    assertContains(md, '## Not authorized for this user');
    assertContains(md, '- GET /sap/bc/adt/probe/things');
  });

  it('a 401 still stops with it, and so does a CSRF 403', async () => {
    const unauthorized = await discoveryRun({ status: 401 }, true);
    assert.equal(unauthorized.exitCode, 2);
    assertMatch(unauthorized.corpus.endedBy, /^stopped: authorization \(401/);
    const csrf = await discoveryRun(
      { status: 403, body: 'CSRF token validation failed' },
      true,
    );
    assert.equal(csrf.exitCode, 2);
    assertMatch(csrf.corpus.endedBy, /^stopped: authorization \(403, CSRF\)/);
  });

  it('the first discovery read still stops with it', async () => {
    const fake = fakeSystem(() => FORBIDDEN);
    const result = await runCorpus({
      connection: fake.connection,
      source: 'discovery',
      mode: 'corpus',
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      recordUnauthorized: true,
    });
    assert.equal(result.exitCode, 2);
  });

  it('an unauthorized row is no header verdict: not in needs, not in the summary values', async () => {
    const { corpus } = await discoveryRun(FORBIDDEN, true, 'bogus');
    assert.equal(
      (corpus.needs ?? []).some((entry) => entry.endpoint.includes('/things')),
      false,
    );
    const named = namedPerEndpoint([
      {
        ...corpus,
        rows: corpus.rows.map((row) => ({
          ...row,
          named: { ...row.named, acceptedText: 'application/x+xml' },
        })),
      },
    ]);
    assert.equal(
      named.some((entry) => entry.endpoint.includes('/things')),
      false,
    );
    assert.equal(
      named.some((entry) => entry.endpoint.includes('/reads')),
      true,
    );
  });

  it('the summary lists the endpoints unauthorized in every file that probed them, apart from the table', () => {
    const row = (path: string, unauthorized: boolean): ICorpusRow => ({
      source: 'discovery',
      group: 'g',
      label: path,
      endpoint: { method: 'GET', path },
      requests: [],
      onWire: [],
      named: emptyNamed(),
      status: unauthorized ? 403 : 200,
      ...(unauthorized ? { unauthorized: true as const } : {}),
    });
    const base = {
      source: 'discovery' as const,
      startedAt: 'now',
      removals: [],
      recordUnauthorized: true as const,
    };
    const summary = renderNamedSummary([
      { ...base, headers: 'corpus', rows: [row('/a', true), row('/b', true)] },
      { ...base, headers: 'none', rows: [row('/a', true), row('/b', false)] },
    ]);
    const section = summary.split('## Not authorized for this user')[1] ?? '';
    assertContains(section, '- GET /a');
    assertNotContains(section, '- GET /b');
  });

  const fullRun = async (denied: boolean) => {
    const fake = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (denied && request.url.startsWith('/sap/bc/adt/oo/classes'))
        return FORBIDDEN;
      return { status: 404 };
    });
    const { lines, out } = output();
    const cycles: string[][] = [];
    const measured: number[] = [];
    const result = await runFull({
      open: async () => fake.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out,
      recordUnauthorized: true,
      writeCycle: async ({ unknown }) => {
        cycles.push([...unknown]);
        return { evidence: [], removals: [] };
      },
      updateMeasure: async () => {
        measured.push(1);
        return { updates: [], removals: [] };
      },
    });
    return { result, lines, cycles, measured };
  };
  const CREATE = 'getClass().create — POST /sap/bc/adt/oo/classes';

  it('phase 2 is handed the members phase 1 found unauthorized', async () => {
    const fake = fakeSystem((request) => {
      if (request.url === '/sap/bc/adt/discovery')
        return { status: 200, body: DISCOVERY };
      if (
        request.method === 'PUT' &&
        request.url.startsWith('/sap/bc/adt/oo/classes')
      )
        return FORBIDDEN;
      return { status: 404 };
    });
    const reasons: (string | undefined)[] = [];
    const result = await runFull({
      open: async () => fake.connection,
      interrupt: new Interrupt(),
      outDir: tempDir(),
      clientOptions: async () => ({}),
      out: output().out,
      recordUnauthorized: true,
      updateMeasure: async ({ connection }) => {
        reasons.push(
          await refusalOn(
            connection,
            '/sap/bc/adt/oo/classes/zx/source/main',
            'PUT',
          ),
        );
        return { updates: [], removals: [] };
      },
    });
    assert.equal(result.exitCode, 0);
    assertLength(reasons, 1);
    assert.equal(
      reasons[0],
      'not authorized for this user: PUT /sap/bc/adt/oo/classes/{name}/source/main',
    );
  });

  it('the full run records them in the header corpus and its .md, and phase 2 never tries them', async () => {
    // Control: the same endpoint answering 404 is still unknown after phase 1.
    const control = await fullRun(false);
    assertContains(control.cycles.flat(), CREATE);
    const { result, lines, cycles, measured } = await fullRun(true);
    assert.equal(result.exitCode, 0);
    const file = result.file as NonNullable<typeof result.file>;
    assert.equal(file.recordUnauthorized, true);
    assertEqual(
      file.unauthorized,
      arrayContaining(['POST /sap/bc/adt/oo/classes']),
    );
    assert.equal(new Set(file.unauthorized).size, file.unauthorized?.length);
    assert.equal(file.endedBy, 'complete');
    assertNotContains(cycles.flat(), CREATE);
    assertLength(measured, 1);
    assert.equal(
      file.entries.some((entry) => entry.endpoint === CREATE),
      false,
    );
    const md = fs.readFileSync(result.files[result.files.length - 1], 'utf8');
    assertContains(md, '## Not authorized for this user');
    assert.equal(
      lines[lines.length - 1],
      `${file.unauthorized?.length} endpoint(s) not authorized for this user — recorded, not judged`,
    );
  });
});
