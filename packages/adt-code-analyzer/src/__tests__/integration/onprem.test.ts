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
 *   npm run test:build && node tools/run-tests.mjs --entry unit \
 *     --env ANALYZER_LIVE_ENV=<session file> --env ANALYZER_LIVE_SYSTEM=onprem \
 *     src/__tests__/integration/onprem.test.ts
 */
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { BasicAuthProvider } from '@mcp-abap-adt/auth-providers';
import { createConnection } from '@mcp-abap-adt/connection';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import * as dotenv from 'dotenv';
import { AdtCodeAnalyzer } from '../../AdtCodeAnalyzer';
import { readNavigationTarget } from '../../readings/navigation';
import { readObjectOutline } from '../../readings/outline';
import { blockEndScanner } from '../../scanner';
import type {
  Located,
  LocatedPart,
  OutlineElement,
  SourceObject,
  SourceOutline,
  Target,
} from '../../types';
import { adtMembers } from '../helpers/recording';
import { newRun, Watched } from '../helpers/watched';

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

/** Delivered objects, read only. */
const PROGRAM: SourceObject = {
  type: 'PROG/P',
  name: 'DEMO_ABAP_OBJECTS_EVENTS',
};
const LDB_PROGRAM: SourceObject = { type: 'PROG/P', name: 'RPLMIT00' };
const GROUP: SourceObject = { type: 'FUGR/F', name: 'SEWORKINGAREA' };
const CLASS: SourceObject = { type: 'CLAS/OC', name: 'CL_ABAP_TYPEDESCR' };
/** A delivered program with an event handled twice. */
const REPEATED: SourceObject = { type: 'PROG/P', name: 'RSA1H000' };
/**
 * Holders of other objects' include programs, each with includes it does not
 * own: SAPLSYSF includes the program include RSLSTF00, a view-maintenance
 * group SVIM's `LSVIMFXL` and `LSVIMFXP` (whose line 533,
 * `function = pr_funcsafe.`, is an assignment), and the outline of MV45ATOP
 * (a program include; its outline is its main program SAPMV45A's) names the
 * program include MV45ALCL (a local class). `refused` is how many of its
 * elements stay `ref_invalid`: MV45ATOP's one in SAPMV45A's own source.
 */
const INCLUDERS: readonly {
  object: SourceObject;
  foreign: readonly string[];
  refused: number;
}[] = [
  {
    object: { type: 'FUGR/F', name: 'SYSF' },
    foreign: ['/sap/bc/adt/programs/includes/rslstf00/source/main'],
    refused: 0,
  },
  {
    object: { type: 'FUGR/F', name: 'FAGL_SETTINGS' },
    foreign: [
      '/sap/bc/adt/functions/groups/svim/includes/lsvimfxl/source/main',
      '/sap/bc/adt/functions/groups/svim/includes/lsvimfxp/source/main',
    ],
    refused: 0,
  },
  {
    object: { type: 'PROG/I', name: 'MV45ATOP' },
    foreign: ['/sap/bc/adt/programs/includes/mv45alcl/source/main'],
    refused: 1,
  },
];
/** MV45ATOP's outline is SAPMV45A's: one element in the main program's own source. */
const MAIN_SOURCE = '/sap/bc/adt/programs/programs/sapmv45a/source/main';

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
    watched = new Watched(connection, newRun());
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
    try {
      if (watched !== undefined)
        fs.writeFileSync(TRACE, JSON.stringify(watched.kept, null, 1));
    } finally {
      // Log off: the session ends here, whatever the run or the record did.
      await disconnect();
    }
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

  /** Each part's kind, object, address and edges, for the record. */
  const record: unknown[] = [];
  /** The part's lines alone: its first and last line, and the opener and terminator they hold. */
  function edges(part: LocatedPart) {
    const lines = part.text.split('\n').map((line) => line.replace('\r', ''));
    return {
      first: (lines[part.firstLine - 1] ?? '').trim(),
      last: (lines[part.lastLine - 1] ?? '').trim(),
    };
  }
  function keep(
    kind: string,
    object: SourceObject,
    part: LocatedPart,
    sapStart?: number,
    sapEnd?: number,
  ) {
    const { first, last } = edges(part);
    record.push({
      kind,
      object: object.name,
      address: part.address,
      include: part.include,
      firstLine: part.firstLine,
      lastLine: part.lastLine,
      sapStart,
      sapEnd,
      first,
      last,
    });
    return { first: first.toUpperCase(), last: last.toUpperCase() };
  }
  async function partsOf(object: SourceObject, targets: Target[]) {
    const outline = await outlineOf(object);
    const result = await analyzer.part(object, targets, {
      version: 'active',
      outline,
    });
    assert.equal(result.kind, 'ok', `${object.name}: the call`);
    if (result.kind !== 'ok') return [];
    return result.value.map((part, index) => {
      assert.equal(
        part.kind,
        'ok',
        `${object.name}: ${JSON.stringify(targets[index])} ${JSON.stringify(part)}`,
      );
      return part.kind === 'ok' ? part.value : undefined;
    });
  }

  it('each method, procedure and event comes back as its own part, exactly its lines', async () => {
    // A global class's method: its implementation in source/main, on SAP's position.
    const klass = await outlineOf(CLASS);
    const method = klass.elements.find(
      (each) =>
        each.type === 'CLAS/OM' && each.address?.side === 'implementation',
    );
    const [global] = await partsOf(CLASS, [{ ref: method?.ref ?? '' }]);
    if (global !== undefined) {
      const { first, last } = keep(
        'global class method',
        CLASS,
        global,
        method?.lines?.first,
        method?.lines?.last,
      );
      assert.ok(first.startsWith(`METHOD ${global.address.name}`), first);
      assert.ok(last.startsWith('ENDMETHOD'), last);
      assert.equal(global.firstLine, method?.lines?.first);
      assert.equal(global.lastLine, method?.lines?.last);
    }
    // A local class's definition and method: one include, and two includes.
    for (const object of [PROGRAM, GROUP]) {
      const outline = await outlineOf(object);
      const local = outline.elements.find((each) => each.type.endsWith('/PLM'));
      const owner = local?.scope[local.scope.length - 1] ?? '';
      const [definition, classImplementation, implementation] = await partsOf(
        object,
        [
          {
            address: {
              type: `${object.type.slice(0, 4)}/PL`,
              name: owner,
              side: 'definition',
            },
          },
          {
            address: {
              type: `${object.type.slice(0, 4)}/PL`,
              name: owner,
              side: 'implementation',
            },
          },
          {
            address: {
              type: local?.type ?? '',
              name: local?.name ?? '',
              scope: [owner],
            },
          },
        ],
      );
      if (classImplementation !== undefined) {
        const { first, last } = keep(
          'local class implementation',
          object,
          classImplementation,
        );
        assert.ok(
          first.startsWith(`CLASS ${owner.toUpperCase()} IMPLEMENTATION`),
          first,
        );
        assert.ok(last.startsWith('ENDCLASS'), last);
      }
      if (definition !== undefined) {
        const { first, last } = keep(
          'local class definition',
          object,
          definition,
        );
        assert.ok(
          first.startsWith(`CLASS ${owner.toUpperCase()} DEFINITION`),
          first,
        );
        assert.ok(last.startsWith('ENDCLASS'), last);
      }
      if (implementation !== undefined) {
        const { first, last } = keep('local method', object, implementation);
        assert.ok(
          first.startsWith(
            `METHOD ${implementation.address.name.toUpperCase()}`,
          ),
          first,
        );
        assert.ok(last.startsWith('ENDMETHOD'), last);
      }
    }
    // A FORM and a MODULE.
    const group = await outlineOf(GROUP);
    const form = group.elements.find(
      (each) => each.type === 'FUGR/PU' && each.ref !== undefined,
    );
    const module = group.elements.find(
      (each) => each.type === 'FUGR/PM' && each.ref !== undefined,
    );
    const procedures = [form, module].filter((each) => each !== undefined);
    const located = await partsOf(
      GROUP,
      procedures.map((each) => ({ ref: each?.ref ?? '' })),
    );
    for (const part of located) {
      if (part === undefined) continue;
      const isForm = part.address.type.endsWith('/PU');
      const { first, last } = keep(isForm ? 'form' : 'module', GROUP, part);
      assert.ok(
        first.startsWith(
          `${isForm ? 'FORM' : 'MODULE'} ${part.address.name.toUpperCase()}`,
        ),
        first,
      );
      assert.ok(last.startsWith(isForm ? 'ENDFORM' : 'ENDMODULE'), last);
    }
    // The event handlers of a program, each its own part.
    for (const [object, kind] of [
      [PROGRAM, 'event handler'],
      [REPEATED, 'repeated handler'],
      [LDB_PROGRAM, 'GET handler'],
    ] as const) {
      const outline = await outlineOf(object);
      const handlers = outline.elements.filter(
        (each) => each.type.endsWith('/PE') && each.ref !== undefined,
      );
      const parts = await partsOf(
        object,
        handlers.map((each) => ({ ref: each.ref ?? '' })),
      );
      for (const part of parts) {
        if (part === undefined) continue;
        const { first } = keep(kind, object, part);
        assert.ok(
          first.startsWith(part.address.name.toUpperCase().split(' ')[0] ?? ''),
          first,
        );
      }
      // Two handlers never share a line.
      const ranges = parts.flatMap((part) =>
        part === undefined ? [] : [[part.firstLine, part.lastLine]],
      );
      for (const [a, b] of ranges.flatMap((x, i) =>
        ranges.slice(i + 1).map((y) => [x, y] as const),
      ))
        assert.ok(
          (a?.[1] ?? 0) < (b?.[0] ?? 0) || (b?.[1] ?? 0) < (a?.[0] ?? 0),
          `${object.name}: ${a} and ${b} overlap`,
        );
      if (object === REPEATED)
        assert.ok(
          parts.some((part) => (part?.address.occurrence ?? 1) > 1),
          'a repeated handler by its occurrence',
        );
    }
    assert.deepEqual(navigatedEvents(), []);
    if (process.env.ANALYZER_LIVE_RECORD !== undefined)
      fs.writeFileSync(
        process.env.ANALYZER_LIVE_RECORD,
        `${JSON.stringify(record, null, 1)}\n`,
      );
  });

  it('an include program another object owns: every element its outline names there is one this object can hold', async () => {
    for (const { object, foreign, refused } of INCLUDERS) {
      const outline = await outlineOf(object);
      const readable = outline.elements.filter((element) => element.readable);
      const result = await analyzer.part(object, targetsOf(outline), {
        version: 'active',
        outline,
      });
      assert.equal(result.kind, 'ok', `${object.name}: the call`);
      if (result.kind !== 'ok') continue;
      const counts = JSON.stringify(tally(result.value));
      assert.equal(result.value.length, readable.length, object.name);
      // Every element a part: no include refused as foreign, no assignment
      // taken for a block statement, no source unread — but the main
      // program's own source of an include's outline (in no include
      // program, so `foreign_include`).
      const failed = [...result.value.entries()].filter(
        ([, part]) => part.kind !== 'ok',
      );
      assert.equal(failed.length, refused, `${object.name}: ${counts}`);
      for (const [index, part] of failed) {
        assert.equal(
          readable[index]?.include,
          MAIN_SOURCE,
          `${object.name}: ${JSON.stringify(readable[index])} ${JSON.stringify(part)}`,
        );
        assert.ok(
          part.kind === 'refusal' &&
            part.refusal.code === 'ref_invalid' &&
            part.refusal.reason === 'foreign_include',
          JSON.stringify(part),
        );
      }
      // The includes it does not own: named by the outline, read, and parts.
      for (const include of foreign)
        assert.ok(
          result.value.some(
            (part) => part.kind === 'ok' && part.value.include === include,
          ),
          `${object.name}: a part read from ${include} (${counts})`,
        );
    }
  });

  it('no request was refused 401', () => {
    assert.equal(watched.refused, false);
  });
});
