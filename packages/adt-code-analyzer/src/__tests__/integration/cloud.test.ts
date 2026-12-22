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
import { TokenAuthProvider } from '@mcp-abap-adt/auth-providers';
import { createConnection } from '@mcp-abap-adt/connection';
import * as dotenv from 'dotenv';
import { AdtCodeAnalyzer } from '../../AdtCodeAnalyzer';
import { includeOf, parseInclude, readInclude, textOf } from '../../includes';
import { readNavigationTarget } from '../../readings/navigation';
import { readObjectOutline } from '../../readings/outline';
import { decodeRef } from '../../ref';
import { blockEndScanner } from '../../scanner';
import type {
  Located,
  LocatedPart,
  SourceObject,
  SourceOutline,
  Target,
} from '../../types';
import {
  assertBlock,
  endOf,
  handlerEndOf,
  handlerStarts,
  opensWith,
} from '../helpers/live';
import { adtMembers } from '../helpers/recording';
import { newRun, Watched } from '../helpers/watched';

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
const GROUPS: readonly { object: SourceObject; procedures: boolean }[] = [
  // A delivered group with local classes, forms and modules.
  { object: { type: 'FUGR/F', name: 'SEWORKINGAREA' }, procedures: true },
  // The shared group: a function module only.
  { object: { type: 'FUGR/F', name: 'ZAC_SHR_FUGR' }, procedures: false },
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
    watched = new Watched(connection, newRun());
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
    try {
      if (
        watched !== undefined &&
        process.env.ANALYZER_LIVE_TRACE !== undefined
      )
        fs.writeFileSync(
          process.env.ANALYZER_LIVE_TRACE,
          JSON.stringify(watched.kept, null, 1),
        );
      if (process.env.ANALYZER_LIVE_RECORD !== undefined)
        fs.writeFileSync(
          process.env.ANALYZER_LIVE_RECORD,
          `${JSON.stringify(record, null, 1)}\n`,
        );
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

  /** The line SAP's navigation answers for a link, with the source of the link's include as the body or without. */
  async function navigatedLine(
    link: string,
    withBody: boolean,
  ): Promise<{ include: string; line: number; text: string } | undefined> {
    const members = adtMembers(watched);
    let source: string | undefined;
    if (withBody) {
      const ref = parseInclude(includeOf(link));
      if (ref === undefined) return undefined;
      const read = await readInclude(members.sources, ref, 'active');
      if (!read.ok) return undefined;
      source = textOf(read.getResult().value).text;
    }
    const answer =
      source === undefined
        ? await members.navigation.getNavigationTarget(link)
        : await members.navigation.getNavigationTarget(link, { source });
    if (!answer.ok) return undefined;
    const start = readNavigationTarget(answer.getResult().value);
    if (start === undefined) return undefined;
    const ref = parseInclude(includeOf(start.include));
    if (ref === undefined) return undefined;
    const read = await readInclude(members.sources, ref, 'active');
    if (!read.ok) return undefined;
    return {
      include: includeOf(start.include),
      line: start.start.line,
      text: textOf(read.getResult().value).text,
    };
  }

  /**
   * SAP's start line for a program element's part: its link navigated
   * (a local class with the body and without, the answer at its opener).
   */
  async function sapStartOf(
    link: string,
    opener: string,
    local: boolean,
  ): Promise<{ include: string; line: number } | undefined> {
    for (const withBody of local ? [true, false] : [false]) {
      const answer = await navigatedLine(link, withBody);
      if (answer === undefined) continue;
      const line = answer.text.split('\n')[answer.line - 1] ?? '';
      if (opensWith(line, opener))
        return { include: answer.include, line: answer.line };
    }
    return undefined;
  }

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
      assert.ok(
        method !== undefined,
        `${object.name}: a method implementation in the outline`,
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

  for (const { object, procedures } of GROUPS)
    it(`${object.name}: every part, the interfaces${procedures ? ", a local class's two sides, a method, a form and a module" : ''}`, async () => {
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
      // Every function module the group lists: read, its whole source from
      // FUNCTION to ENDFUNCTION.
      const modules = outline.elements.filter(
        (each) => each.type === 'FUGR/FF' && each.ref !== undefined,
      );
      assert.ok(
        modules.length > 0,
        `${object.name}: a function module in the outline`,
      );
      const sources = await analyzer.part(
        object,
        modules.map((each) => ({ ref: each.ref ?? '' })),
        { version: 'active', outline },
      );
      assert.equal(sources.kind, 'ok');
      if (sources.kind !== 'ok') return;
      assert.equal(sources.value.length, modules.length);
      for (const [index, part] of sources.value.entries()) {
        const expected = modules[index];
        assert.equal(
          part.kind,
          'ok',
          `${expected?.name}: ${JSON.stringify(part).slice(0, 300)}`,
        );
        if (part.kind !== 'ok' || expected === undefined) continue;
        keep('function module', object, part.value);
        assert.equal(part.value.include, expected.address?.include);
        const lines = part.value.text.split('\n');
        const count =
          lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
        const opening =
          lines.findIndex((line) =>
            opensWith(line, `FUNCTION ${expected.name}`),
          ) + 1;
        assert.ok(opening > 0, `${expected.name}: its FUNCTION statement`);
        assert.ok(
          endOf(part.value.text, opening, 'ENDFUNCTION') !== undefined,
          `${expected.name}: its ENDFUNCTION`,
        );
        assert.deepEqual(
          [part.value.firstLine, part.value.lastLine],
          [1, count],
          `${expected.name}: its whole source`,
        );
      }
      if (!procedures) return;
      assert.ok(
        local !== undefined && owner !== undefined,
        `${object.name}: a local method`,
      );
      assert.ok(form !== undefined, `${object.name}: a form`);
      assert.ok(module !== undefined, `${object.name}: a module`);
      const asked: [string, Target, string][] = [];
      const linkOf = (type: string, name: string, side?: string) => {
        const element = outline.elements.find(
          (each) =>
            each.type === type &&
            each.name === name &&
            (side === undefined || each.address?.side === side),
        );
        return (
          element?.link ??
          (element?.ref === undefined
            ? ''
            : (decodeRef(element.ref)?.link ?? ''))
        );
      };
      if (local !== undefined && owner !== undefined) {
        asked.push([
          'local class definition',
          { address: { type: 'FUGR/PL', name: owner, side: 'definition' } },
          linkOf('FUGR/PL', owner, 'definition'),
        ]);
        asked.push([
          'local class implementation',
          { address: { type: 'FUGR/PL', name: owner, side: 'implementation' } },
          linkOf('FUGR/PL', owner, 'implementation'),
        ]);
        asked.push([
          'local method',
          { address: { type: 'FUGR/PLM', name: local.name, scope: [owner] } },
          local.link ?? '',
        ]);
      }
      if (form !== undefined)
        asked.push([
          'form',
          { ref: form.ref ?? '' },
          linkOf('FUGR/PU', form.name),
        ]);
      if (module !== undefined)
        asked.push([
          'module',
          { ref: module.ref ?? '' },
          linkOf('FUGR/PM', module.name),
        ]);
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
      for (const [index, [kind, , link]] of asked.entries()) {
        const part: Located<LocatedPart> | undefined = read.value[index];
        assert.equal(part?.kind, 'ok', `${kind}: ${JSON.stringify(part)}`);
        if (part?.kind !== 'ok') continue;
        keep(kind, object, part.value);
        const [open, close] = opening[kind] ?? ['', ''];
        const start = await sapStartOf(
          link,
          open,
          kind.startsWith('local class'),
        );
        assert.ok(start !== undefined, `${kind}: SAP's start`);
        assertBlock(
          part.value,
          start ?? { include: '', line: 0 },
          open,
          close,
          `${object.name} ${kind}`,
        );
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
      assert.equal(
        parts.value.length,
        targets.length,
        `${object.name}: one part per target`,
      );
      const blocks: Record<
        string,
        (name: string, side: string) => [string, string]
      > = {
        PL: (name, side) => [
          `CLASS ${name} ${side === 'definition' ? 'DEFINITION' : 'IMPLEMENTATION'}`,
          'ENDCLASS',
        ],
        PLM: (name) => [`METHOD ${name}`, 'ENDMETHOD'],
        PU: (name) => [`FORM ${name}`, 'ENDFORM'],
        PM: (name) => [`MODULE ${name}`, 'ENDMODULE'],
        PN: (name) => [`INTERFACE ${name}`, 'ENDINTERFACE'],
      };
      for (const [index, part] of parts.value.entries()) {
        assert.equal(
          part.kind,
          'ok',
          `${object.name}: ${JSON.stringify(part).slice(0, 300)}`,
        );
        if (part.kind !== 'ok') continue;
        const { address } = part.value;
        // The branch is the requested target's (its ref's address, not the
        // answer's), so a target answered as another kind fails.
        const asked = targets[index];
        const requested =
          asked !== undefined && 'ref' in asked
            ? decodeRef(asked.ref)?.address
            : undefined;
        const kind = (requested ?? address).type.slice(5);
        if (kind === 'PE') {
          // The occurrence-th statement of that event in that include, found
          // independently.
          assert.ok(
            requested !== undefined,
            `${object.name}: the requested handler`,
          );
          if (requested === undefined) continue;
          assert.deepEqual(
            address,
            requested,
            `${requested.name} #${requested.occurrence}: the address asked`,
          );
          assert.equal(part.value.include, requested.include);
          const starts = handlerStarts(part.value.text, requested.name);
          assert.equal(
            part.value.firstLine,
            starts[(requested.occurrence ?? 1) - 1],
            `${requested.name} #${requested.occurrence}: its statement`,
          );
          assert.equal(
            part.value.lastLine,
            handlerEndOf(part.value.text, part.value.firstLine),
            `${address.name} #${address.occurrence}: its end`,
          );
          continue;
        }
        const block = blocks[kind];
        assert.ok(
          block !== undefined,
          `${object.name}: a kind of the table, ${kind}`,
        );
        if (block === undefined) continue;
        const [open, close] = block(address.name.toUpperCase(), address.side);
        const target = targets[index];
        const link =
          target !== undefined && 'ref' in target
            ? (decodeRef(target.ref)?.link ?? '')
            : (outline.elements.find(
                (each) =>
                  each.provisional !== undefined &&
                  each.name === address.name &&
                  each.scope.join('/') === address.scope.join('/'),
              )?.link ?? '');
        const start = await sapStartOf(link, open, kind === 'PL');
        assert.ok(
          start !== undefined,
          `${object.name} ${address.name}: SAP's start`,
        );
        assertBlock(
          part.value,
          start ?? { include: '', line: 0 },
          open,
          close,
          `${object.name} ${address.type} ${address.name}`,
        );
      }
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
