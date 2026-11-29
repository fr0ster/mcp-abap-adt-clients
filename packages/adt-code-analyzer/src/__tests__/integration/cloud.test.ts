/**
 * The analyzer live, on ABAP cloud, read only (plan tasks 4.0, 4.12, 4.13,
 * the cloud half): a class's outline with each piece's interface and every
 * block located on SAP's positions, a method's part, and function groups
 * (programs have no outline on the cloud), their local classes by variant A.
 *
 * Where it runs: ABAP cloud, named by its session file (`ANALYZER_LIVE_ENV`,
 * with `SAP_URL` and `SAP_JWT_TOKEN`) and the kind stated
 * (`ANALYZER_LIVE_SYSTEM=cloud`). Elsewhere it skips, saying why. Any `401`
 * stops the run; the session is logged off at the end.
 *
 *   npm run test:build && node tools/run-tests.mjs --entry unit \
 *     --env ANALYZER_LIVE_ENV=<session file> --env ANALYZER_LIVE_SYSTEM=cloud \
 *     src/__tests__/integration/cloud.test.ts
 */
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { after, before, describe, it } from 'node:test';
import {
  readNavigationTarget,
  readObjectOutline,
} from '@mcp-abap-adt/adt-strategies';
import { TokenAuthProvider } from '@mcp-abap-adt/auth-providers';
import { createConnection } from '@mcp-abap-adt/connection';
import * as dotenv from 'dotenv';
import { AdtCodeAnalyzer } from '../../AdtCodeAnalyzer';
import { blockEndScanner } from '../../scanner';
import type {
  Located,
  LocatedPart,
  SourceObject,
  SourceOutline,
  Target,
} from '../../types';
import { adtMembers } from '../helpers/recording';
import { Watched } from '../helpers/watched';

const envPath = process.env.ANALYZER_LIVE_ENV;
const system = process.env.ANALYZER_LIVE_SYSTEM;
const skip =
  envPath === undefined || !fs.existsSync(envPath)
    ? 'no session file: set ANALYZER_LIVE_ENV'
    : system !== 'cloud'
      ? 'runs on ABAP cloud only: set ANALYZER_LIVE_SYSTEM=cloud'
      : false;

/** A delivered class, a shared one, a delivered function group and a shared one: read only. */
const CLASSES: readonly SourceObject[] = [
  { type: 'CLAS/OC', name: 'CL_ABAP_TYPEDESCR' },
  { type: 'CLAS/OC', name: 'ZAC_SHR_RUN01' },
];
/** Delivered programs: readable on the cloud, not creatable (owner, measured 2026-11-29). */
const PROGRAMS: readonly SourceObject[] = [
  { type: 'PROG/P', name: 'DEMO_ABAP_OBJECTS_EVENTS' },
  { type: 'PROG/P', name: 'RSA1H000' },
];
const GROUPS: readonly SourceObject[] = [
  { type: 'FUGR/F', name: 'SEWORKINGAREA' },
  { type: 'FUGR/F', name: 'ZAC_SHR_FUGR' },
];

describe('the analyzer on ABAP cloud, read only', { skip }, () => {
  let watched: Watched;
  let disconnect: () => Promise<void> = async () => {};
  let analyzer: AdtCodeAnalyzer;
  const outlines = new Map<string, SourceOutline>();
  const record: unknown[] = [];

  before(async () => {
    const env = dotenv.parse(fs.readFileSync(envPath ?? '', 'utf8'));
    const token = env.SAP_JWT_TOKEN ?? '';
    const connection = createConnection({
      config: { url: env.SAP_URL ?? '', authType: 'jwt', jwtToken: token },
      credential: TokenAuthProvider.fixed(token),
      system: 'cloud',
      transport: 'http',
    });
    await connection.connect();
    disconnect = () => connection.disconnect();
    watched = new Watched(connection);
    analyzer = new AdtCodeAnalyzer({
      client: adtMembers,
      connection: watched,
      variant: 'cloud',
      readings: {
        outline: readObjectOutline,
        navigation: readNavigationTarget,
      },
      scanner: blockEndScanner,
    });
  });

  after(async () => {
    if (watched !== undefined && process.env.ANALYZER_LIVE_TRACE !== undefined)
      fs.writeFileSync(
        process.env.ANALYZER_LIVE_TRACE,
        JSON.stringify(watched.kept, null, 1),
      );
    if (process.env.ANALYZER_LIVE_RECORD !== undefined)
      fs.writeFileSync(
        process.env.ANALYZER_LIVE_RECORD,
        `${JSON.stringify(record, null, 1)}\n`,
      );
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
  function tally(results: readonly Located<unknown>[]) {
    const counts: Record<string, number> = {};
    for (const result of results) {
      const key = result.kind === 'refusal' ? result.refusal.code : result.kind;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }
  function edges(part: LocatedPart) {
    const lines = part.text.split('\n').map((line) => line.replace('\r', ''));
    return {
      first: (lines[part.firstLine - 1] ?? '').trim(),
      last: (lines[part.lastLine - 1] ?? '').trim(),
    };
  }
  function keep(kind: string, object: SourceObject, part: LocatedPart) {
    const { first, last } = edges(part);
    record.push({
      kind,
      object: object.name,
      address: part.address,
      include: part.include,
      firstLine: part.firstLine,
      lastLine: part.lastLine,
      first,
      last,
    });
    return { first: first.toUpperCase(), last: last.toUpperCase() };
  }
  const targetsOf = (outline: SourceOutline): Target[] =>
    outline.elements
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
  const report = (
    name: string,
    result: Located<readonly Located<unknown>[]>,
    targets: Target[],
  ) => {
    assert.equal(result.kind, 'ok', `${name}: the call`);
    if (result.kind !== 'ok') return;
    process.stderr.write(`${name}: ${JSON.stringify(tally(result.value))}\n`);
    for (const [index, part] of result.value.entries())
      if (part.kind !== 'ok')
        process.stderr.write(
          `  refused ${JSON.stringify(targets[index]).slice(0, 120)}: ${JSON.stringify(part).slice(0, 400)}\n`,
        );
  };

  for (const object of CLASSES)
    it(`${object.name}: the outline, every block on SAP's positions, each method's interface`, async () => {
      const outline = await outlineOf(object);
      const targets = targetsOf(outline);
      const from = watched.kept.length;
      const parts = await analyzer.part(object, targets, {
        version: 'active',
        outline,
      });
      report(`${object.name} parts`, parts, targets);
      const answer = await analyzer.interfaces(object, outline.elements, {
        version: 'active',
        outline,
      });
      assert.equal(answer.kind, 'ok');
      if (answer.kind === 'ok')
        process.stderr.write(
          `${object.name} interfaces: ${JSON.stringify(tally(answer.value.entries.map((each) => each.interface)))}\n`,
        );
      // A class's blocks are SAP's positions: no navigation envelope.
      assert.equal(
        watched.kept
          .slice(from)
          .some((each) => each.url.includes('/communication/batch')),
        false,
      );
      // A method's part: from METHOD to ENDMETHOD, SAP's lines.
      const method = outline.elements.find(
        (each) =>
          each.type === 'CLAS/OM' && each.address?.side === 'implementation',
      );
      if (method === undefined) return;
      const read = await analyzer.part(object, [{ ref: method.ref ?? '' }], {
        version: 'active',
      });
      const [part] = read.kind === 'ok' ? read.value : [];
      assert.equal(part?.kind, 'ok', JSON.stringify(part));
      if (part?.kind !== 'ok') return;
      const { first, last } = keep('global class method', object, part.value);
      assert.ok(first.startsWith(`METHOD ${part.value.address.name}`), first);
      assert.ok(last.startsWith('ENDMETHOD'), last);
      assert.equal(part.value.firstLine, method.lines?.first);
      assert.equal(part.value.lastLine, method.lines?.last);
    });

  for (const object of GROUPS)
    it(`${object.name}: every part, the interfaces, a local class's two sides, a method, a form and a module`, async () => {
      const outline = await outlineOf(object);
      const targets = targetsOf(outline);
      report(
        `${object.name} parts`,
        await analyzer.part(object, targets, { version: 'active', outline }),
        targets,
      );
      const answer = await analyzer.interfaces(object, outline.elements, {
        version: 'active',
        outline,
      });
      assert.equal(answer.kind, 'ok');
      if (answer.kind === 'ok')
        process.stderr.write(
          `${object.name} interfaces: ${JSON.stringify(tally(answer.value.entries.map((each) => each.interface)))}\n`,
        );
      const local = outline.elements.find((each) => each.type === 'FUGR/PLM');
      const owner = local?.scope[local.scope.length - 1];
      const form = outline.elements.find(
        (each) => each.type === 'FUGR/PU' && each.ref !== undefined,
      );
      const module = outline.elements.find(
        (each) => each.type === 'FUGR/PM' && each.ref !== undefined,
      );
      const asked: [string, Target][] = [];
      if (local !== undefined && owner !== undefined) {
        asked.push([
          'local class definition',
          { address: { type: 'FUGR/PL', name: owner, side: 'definition' } },
        ]);
        asked.push([
          'local class implementation',
          { address: { type: 'FUGR/PL', name: owner, side: 'implementation' } },
        ]);
        asked.push([
          'local method',
          { address: { type: 'FUGR/PLM', name: local.name, scope: [owner] } },
        ]);
      }
      if (form !== undefined) asked.push(['form', { ref: form.ref ?? '' }]);
      if (module !== undefined)
        asked.push(['module', { ref: module.ref ?? '' }]);
      const read = await analyzer.part(
        object,
        asked.map(([, target]) => target),
        { version: 'active', outline },
      );
      assert.equal(read.kind, 'ok');
      if (read.kind !== 'ok') return;
      const opening: Record<string, [string, string]> = {
        'local class definition': [
          `CLASS ${owner?.toUpperCase()} DEFINITION`,
          'ENDCLASS',
        ],
        'local class implementation': [
          `CLASS ${owner?.toUpperCase()} IMPLEMENTATION`,
          'ENDCLASS',
        ],
        'local method': [`METHOD ${local?.name.toUpperCase()}`, 'ENDMETHOD'],
        form: [`FORM ${form?.name.toUpperCase()}`, 'ENDFORM'],
        module: [`MODULE ${module?.name.toUpperCase()}`, 'ENDMODULE'],
      };
      for (const [index, [kind]] of asked.entries()) {
        const part: Located<LocatedPart> | undefined = read.value[index];
        assert.equal(part?.kind, 'ok', `${kind}: ${JSON.stringify(part)}`);
        if (part?.kind !== 'ok') continue;
        const { first, last } = keep(kind, object, part.value);
        const [open, close] = opening[kind] ?? ['', ''];
        assert.ok(first.startsWith(open), `${kind}: ${first}`);
        assert.ok(last.startsWith(close), `${kind}: ${last}`);
      }
    });

  for (const object of PROGRAMS)
    it(`${object.name}: a program's outline, every part, the interfaces, no event navigated`, async () => {
      const outline = await outlineOf(object);
      const targets = targetsOf(outline);
      const from = watched.kept.length;
      const parts = await analyzer.part(object, targets, {
        version: 'active',
        outline,
      });
      report(`${object.name} parts`, parts, targets);
      const answer = await analyzer.interfaces(object, outline.elements, {
        version: 'active',
        outline,
      });
      assert.equal(answer.kind, 'ok');
      if (answer.kind === 'ok')
        process.stderr.write(
          `${object.name} interfaces: ${JSON.stringify(tally(answer.value.entries.map((each) => each.interface)))}\n`,
        );
      const navigatedEvents = watched.kept
        .slice(from)
        .filter((each) =>
          [each.url, each.body ?? ''].some(
            (text) =>
              text.includes('%252FPE%3B') || text.includes('%252FPLE%3B'),
          ),
        );
      assert.deepEqual(navigatedEvents, []);
      if (parts.kind !== 'ok') return;
      for (const part of parts.value)
        if (part.kind === 'ok') {
          const kind = part.value.address.type.slice(5);
          const label: Record<string, string> = {
            PE: 'event handler',
            PL: `local class ${part.value.address.side}`,
            PLM: 'local method',
            PU: 'form',
            PM: 'module',
            PN: 'local interface',
          };
          keep(label[kind] ?? kind, object, part.value);
        }
    });

  it('no request was refused 401', () => {
    assert.equal(watched.refused, false);
  });
});
