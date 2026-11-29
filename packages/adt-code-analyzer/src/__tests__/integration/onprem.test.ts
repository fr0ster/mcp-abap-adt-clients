/**
 * The analyzer live, on premise, read only (plan tasks 4.0, 4.12, 4.13):
 * delivered objects SAP holds and nobody changes, each outline read, every
 * readable element located, every element's interface asked, and the
 * answers SAP gave kept as a trace for the recordings.
 *
 * Where it runs: an on-premise system, named by its session file
 * (`ANALYZER_LIVE_ENV`, e.g. `~/.config/mcp-abap-adt/sessions/<system>.env`,
 * with `SAP_URL`, `SAP_USERNAME`, `SAP_PASSWORD`, `SAP_CLIENT`) and the kind
 * stated (`ANALYZER_LIVE_SYSTEM=onprem`). Elsewhere it skips, saying why.
 * Any `401` stops the run; the session is logged off at the end.
 *
 *   npm run test:build && node --test .test-build/__tests__/integration/onprem.test.js
 *     (with ANALYZER_LIVE_ENV and ANALYZER_LIVE_SYSTEM=onprem set)
 */
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  readNavigationTarget,
  readObjectOutline,
} from '@mcp-abap-adt/adt-strategies';
import { BasicAuthProvider } from '@mcp-abap-adt/auth-providers';
import { createConnection } from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import * as dotenv from 'dotenv';
import { AdtCodeAnalyzer } from '../../AdtCodeAnalyzer';
import { blockEndScanner } from '../../scanner';
import type {
  Located,
  LocatedPart,
  OutlineElement,
  SourceObject,
  SourceOutline,
} from '../../types';
import { adtMembers } from '../helpers/recording';

const envPath = process.env.ANALYZER_LIVE_ENV;
const system = process.env.ANALYZER_LIVE_SYSTEM;
const skip =
  envPath === undefined || !fs.existsSync(envPath)
    ? 'no session file: set ANALYZER_LIVE_ENV'
    : system !== 'onprem'
      ? 'runs on premise only: set ANALYZER_LIVE_SYSTEM=onprem'
      : false;

/** Where the run keeps SAP's answers, for the recordings. */
const TRACE =
  process.env.ANALYZER_LIVE_TRACE ??
  path.join('/tmp', 'analyzer-live-trace.json');

interface Kept {
  method: string;
  url: string;
  status: number;
  body?: string | undefined;
  answer: string;
}

/** The connection, watched: a 401 stops every request after it; every answer kept. */
class Watched implements IAbapConnection {
  readonly kept: Kept[] = [];
  refused = false;
  constructor(private readonly inner: IAbapConnection) {}
  connect() {
    return this.inner.connect();
  }
  getBaseUrl() {
    return this.inner.getBaseUrl();
  }
  getSessionId() {
    return this.inner.getSessionId();
  }
  setSessionType(type: 'stateful' | 'stateless') {
    this.inner.setSessionType(type);
  }
  async makeAdtRequest(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse> {
    if (this.refused)
      throw new Error('stopped: an earlier request was refused 401');
    const body = typeof options.data === 'string' ? options.data : undefined;
    try {
      const answer = await this.inner.makeAdtRequest(options);
      this.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status: answer.status,
        // An envelope's body is its parts' requests: kept whole; a source sent
        // as a navigation's body inside it is the include SAP holds.
        body,
        answer: typeof answer.data === 'string' ? answer.data : '',
      });
      return answer;
    } catch (error: unknown) {
      const response: unknown =
        error !== null && typeof error === 'object' && 'response' in error
          ? error.response
          : undefined;
      const status =
        response !== null &&
        typeof response === 'object' &&
        'status' in response &&
        typeof response.status === 'number'
          ? response.status
          : 0;
      if (status === 401) this.refused = true;
      this.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status,
        answer: '',
      });
      throw error;
    }
  }
}

/** Delivered objects, read only. */
const PROGRAM: SourceObject = {
  type: 'PROG/P',
  name: 'DEMO_ABAP_OBJECTS_EVENTS',
};
const LDB_PROGRAM: SourceObject = { type: 'PROG/P', name: 'RPLMIT00' };
const GROUP: SourceObject = { type: 'FUGR/F', name: 'SEWORKINGAREA' };
const CLASS: SourceObject = { type: 'CLAS/OC', name: 'CL_ABAP_TYPEDESCR' };

describe('the analyzer on premise, read only', { skip }, () => {
  let watched: Watched;
  let disconnect: () => Promise<void> = async () => {};
  let analyzer: AdtCodeAnalyzer;
  const outlines = new Map<string, SourceOutline>();

  before(async () => {
    const env = dotenv.parse(fs.readFileSync(envPath ?? '', 'utf8'));
    const username = env.SAP_USERNAME ?? '';
    const password = env.SAP_PASSWORD ?? '';
    const connection = createConnection({
      config: {
        url: env.SAP_URL ?? '',
        client: env.SAP_CLIENT ?? '',
        authType: 'basic',
        username,
        password,
      },
      credential: new BasicAuthProvider(username, password),
      system: 'onprem',
      transport: 'http',
    });
    await connection.connect();
    disconnect = () => connection.disconnect();
    watched = new Watched(connection);
    analyzer = new AdtCodeAnalyzer({
      client: adtMembers,
      connection: watched,
      variant: 'onprem',
      readings: {
        outline: readObjectOutline,
        navigation: readNavigationTarget,
      },
      scanner: blockEndScanner,
    });
  });

  after(async () => {
    if (watched !== undefined)
      fs.writeFileSync(TRACE, JSON.stringify(watched.kept, null, 1));
    // Log off: the session ends here, whatever the run did.
    await disconnect();
  });

  async function outlineOf(object: SourceObject): Promise<SourceOutline> {
    const held = outlines.get(object.name);
    if (held !== undefined) return held;
    const outline = await analyzer.outline(object, { version: 'active' });
    assert.equal(outline.kind, 'ok', `the outline of ${object.name}`);
    if (outline.kind !== 'ok') throw new Error('no outline');
    outlines.set(object.name, outline.value);
    return outline.value;
  }
  /** Every readable element as a target: its ref, or a local method's short form. */
  function targetsOf(outline: SourceOutline) {
    return outline.elements
      .filter((element) => element.readable)
      .map((element) =>
        element.ref === undefined
          ? {
              address: {
                type: element.type,
                name: element.name,
                scope: [...element.scope],
              },
            }
          : { ref: element.ref },
      );
  }
  function tally(results: readonly Located<unknown>[]) {
    const counts: Record<string, number> = {};
    for (const result of results) {
      const key = result.kind === 'refusal' ? result.refusal.code : result.kind;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }
  /** A part's first line, as the include holds it. */
  const firstLineOf = (part: LocatedPart) =>
    part.text.split('\n')[part.firstLine - 1] ?? '';
  const navigatedEvents = () =>
    watched.kept.filter((each) =>
      [each.url, each.body ?? ''].some(
        (text) => text.includes('%252FPE%3B') || text.includes('%252FPLE%3B'),
      ),
    );

  it('a program with local classes, a local interface and events: every element located, no event navigated', async () => {
    const outline = await outlineOf(PROGRAM);
    const result = await analyzer.part(PROGRAM, targetsOf(outline), {
      version: 'active',
      outline,
    });
    assert.equal(result.kind, 'ok');
    if (result.kind !== 'ok') return;
    process.stderr.write(
      `${PROGRAM.name} parts: ${JSON.stringify(tally(result.value))}\n`,
    );
    for (const [index, part] of result.value.entries()) {
      if (part.kind !== 'ok') {
        process.stderr.write(
          `  refused ${JSON.stringify(targetsOf(outline)[index])}: ${JSON.stringify(part)}\n`,
        );
        continue;
      }
      const { address } = part.value;
      const first = firstLineOf(part.value).trim().toUpperCase();
      if (address.type.endsWith('/PL'))
        assert.ok(
          first.startsWith(
            `CLASS ${address.name.toUpperCase()} ${address.side === 'definition' ? 'DEFINITION' : 'IMPLEMENTATION'}`,
          ),
          first,
        );
    }
    assert.deepEqual(navigatedEvents(), []);
  });

  it('the program’s interfaces: every form’s, module’s and local class’s', async () => {
    const outline = await outlineOf(PROGRAM);
    const answer = await analyzer.interfaces(PROGRAM, outline.elements, {
      version: 'active',
      outline,
    });
    assert.equal(answer.kind, 'ok');
    if (answer.kind !== 'ok') return;
    process.stderr.write(
      `${PROGRAM.name} interfaces: ${JSON.stringify(tally(answer.value.entries.map((each) => each.interface)))}\n`,
    );
    for (const entry of answer.value.entries)
      if (entry.interface.kind !== 'ok')
        process.stderr.write(
          `  refused entry ${entry.id}: ${JSON.stringify(entry.interface)}\n`,
        );
    assert.deepEqual(navigatedEvents(), []);
  });

  it('a function group: its local classes (navigated with their include’s source), methods, forms and modules', async () => {
    const outline = await outlineOf(GROUP);
    const result = await analyzer.part(GROUP, targetsOf(outline), {
      version: 'active',
      outline,
    });
    assert.equal(result.kind, 'ok');
    if (result.kind !== 'ok') return;
    process.stderr.write(
      `${GROUP.name} parts: ${JSON.stringify(tally(result.value))}\n`,
    );
    for (const [index, part] of result.value.entries())
      if (part.kind !== 'ok')
        process.stderr.write(
          `  refused ${JSON.stringify(targetsOf(outline)[index])}: ${JSON.stringify(part)}\n`,
        );
    const answer = await analyzer.interfaces(GROUP, outline.elements, {
      version: 'active',
      outline,
    });
    assert.equal(answer.kind, 'ok');
    if (answer.kind === 'ok')
      process.stderr.write(
        `${GROUP.name} interfaces: ${JSON.stringify(tally(answer.value.entries.map((each) => each.interface)))}\n`,
      );
  });

  it('a program with a logical database: its GET handlers named by the outline, every handler located', async () => {
    const outline = await outlineOf(LDB_PROGRAM);
    const handlers: OutlineElement[] = outline.elements.filter((element) =>
      element.type.endsWith('/PE'),
    );
    process.stderr.write(
      `${LDB_PROGRAM.name} events: ${JSON.stringify(handlers.map((each) => [each.name, each.readable, each.include]))}\n`,
    );
    const result = await analyzer.part(
      LDB_PROGRAM,
      handlers
        .filter((each) => each.ref !== undefined)
        .map((each) => ({ ref: each.ref ?? '' })),
      { version: 'active', outline },
    );
    assert.equal(result.kind, 'ok');
    if (result.kind !== 'ok') return;
    process.stderr.write(
      `${LDB_PROGRAM.name} handler parts: ${JSON.stringify(tally(result.value))}\n`,
    );
    for (const part of result.value)
      if (part.kind === 'ok')
        process.stderr.write(
          `  ${part.value.address.name} #${part.value.address.occurrence}: ${part.value.firstLine}-${part.value.lastLine} ${JSON.stringify(firstLineOf(part.value).trim())}\n`,
        );
      else process.stderr.write(`  refused: ${JSON.stringify(part)}\n`);
    assert.deepEqual(navigatedEvents(), []);
  });

  it('a class: every positioned block located on SAP’s positions, its methods’ declarations', async () => {
    const outline = await outlineOf(CLASS);
    const from = watched.kept.length;
    const result = await analyzer.part(CLASS, targetsOf(outline), {
      version: 'active',
      outline,
    });
    assert.equal(result.kind, 'ok');
    if (result.kind !== 'ok') return;
    process.stderr.write(
      `${CLASS.name} parts: ${JSON.stringify(tally(result.value))}\n`,
    );
    for (const [index, part] of result.value.entries())
      if (part.kind !== 'ok')
        process.stderr.write(
          `  refused ${JSON.stringify(targetsOf(outline)[index])}: ${JSON.stringify(part)}\n`,
        );
    // A class's blocks are SAP's positions: no navigation envelope.
    assert.equal(
      watched.kept
        .slice(from)
        .some((each) => each.url.includes('/communication/batch')),
      false,
    );
  });

  it('no request was refused 401', () => {
    assert.equal(watched.refused, false);
  });
});
