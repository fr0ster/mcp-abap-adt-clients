/**
 * A large outline (fr0ster/mcp-abap-adt-clients, a program of ~1,900
 * includes and ~5,700 forms such as SAPMV45A): the outline in use is indexed
 * once per call, so matching targets costs work in proportion to the targets
 * and the outline, not their product; the index answers each lookup exactly
 * as a walk over every element did; and a form, a dialog module and a local
 * interface are located by their statement, with no navigation.
 *
 * Work is counted, never timed: the outline's elements stand behind a proxy
 * that counts every read of an element by its index.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtCodeAnalyzer } from '../AdtCodeAnalyzer';
import { addressKey, buildOutline, intendedAddressOf } from '../outline';
import { readNavigationTarget } from '../readings/navigation';
import { readObjectOutline } from '../readings/outline';
import {
  definitionKey,
  indexOutline,
  matchTarget,
  siblings,
} from '../resolution';
import { blockEndScanner } from '../scanner';
import type {
  FullAddress,
  OutlineElement,
  SourceObject,
  SourceOutline,
  Target,
} from '../types';
import { fixture } from './helpers/fixtures';
import { adtMembers, RecordingConnection } from './helpers/recording';
import {
  groupEvents,
  identicalRuns,
  PROGRAM,
  twoRuns,
  world,
} from './helpers/scenarios';

const PROG: SourceObject = { type: 'PROG/P', name: 'ZPROG' };
const FUGR: SourceObject = { type: 'FUGR/F', name: 'ZFG' };
const upper = (text: string) => text.toUpperCase();

/** `outline` with its elements behind a proxy counting each read by index. */
function counted(outline: SourceOutline): {
  outline: SourceOutline;
  reads: () => number;
} {
  let reads = 0;
  const elements = new Proxy([...outline.elements], {
    get(target, key, receiver) {
      if (typeof key === 'string' && key !== '' && !Number.isNaN(Number(key)))
        reads += 1;
      return Reflect.get(target, key, receiver);
    },
  });
  return { outline: { ...outline, elements }, reads: () => reads };
}

/** A program of `includes` includes, `perInclude` forms each, its outline and sources. */
function played(includes: number, perInclude: number) {
  const include = (i: number) =>
    `/sap/bc/adt/programs/includes/zbig_i${String(i).padStart(4, '0')}/source/main`;
  const texts: Record<string, string> = {};
  const lines: [string, number][] = [];
  let elements = '';
  for (let i = 0; i < includes; i += 1) {
    const text: string[] = [`* include ${i}`];
    for (let j = 0; j < perInclude; j += 1) {
      const name = `F_${i}_${j}`;
      text.push(`FORM ${name.toLowerCase()} USING iv TYPE i.`);
      lines.push([name, text.length]);
      text.push('  DATA lv TYPE i.', 'ENDFORM.');
      elements += `<abapsource:objectStructureElement adtcore:name="${name}" adtcore:type="PROG/PU"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${include(i)}#type=PROG%2FPU;name=${name}"/></abapsource:objectStructureElement>`;
    }
    texts[include(i)] = `${text.join('\n')}\n`;
  }
  const document = `<abapsource:objectStructureElement xml:base="${PROGRAM}" adtcore:name="ZPROG" adtcore:type="PROG/P" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" xmlns:atom="http://www.w3.org/2005/Atom">${elements}</abapsource:objectStructureElement>`;
  return {
    outline: buildOutline(PROG, document, readObjectOutline(document)),
    texts,
    lines,
    include,
  };
}

describe('a large outline: work in proportion, not quadratic', () => {
  it('5,700 forms by full address: each element read a bounded number of times, every form located by its statement, no navigation', async () => {
    const { outline, texts, lines } = played(1900, 3);
    assert.equal(outline.elements.length, 5700);
    const { outline: watched, reads } = counted(outline);
    // The includes' sources alone: a navigation has no answer here.
    const connection = new RecordingConnection((request) => {
      const text = texts[request.url.split('?')[0] ?? ''];
      if (request.method !== 'GET' || text === undefined)
        throw new Error(`no answer for ${request.method} ${request.url}`);
      return {
        status: 200,
        data: text,
        headers: { 'content-type': 'text/plain; charset=utf-8', etag: 'e' },
      };
    });
    const analyzer = new AdtCodeAnalyzer({
      client: adtMembers,
      connection,
      variant: 'onprem',
      readings: {
        outline: readObjectOutline,
        navigation: readNavigationTarget,
      },
      scanner: blockEndScanner,
    });
    const result = await analyzer.part(
      PROG,
      outline.elements.map((element) => {
        const { address } = element;
        if (address === undefined) throw new Error('no address');
        return { address };
      }),
      { version: 'active', outline: watched },
    );
    // A walk per target read ~16 million elements here (5,700² / 2).
    const elements = outline.elements.length;
    assert.ok(
      reads() <= 2 * elements,
      `${reads()} element reads for ${elements} targets`,
    );
    assert.equal(result.kind, 'ok');
    const parts = result.kind === 'ok' ? result.value : [];
    assert.deepEqual(
      parts.map((part) =>
        part.kind === 'ok'
          ? [part.value.address.name, part.value.firstLine]
          : part.kind,
      ),
      lines,
    );
    assert.equal(
      connection.trace.filter((each) => each.url.includes('navigation')).length,
      0,
    );
    // Each include read once.
    assert.equal(connection.trace.length, 1900);
  });

  it('5,700 forms by short address: the same bound', () => {
    const { outline } = played(1900, 3);
    const { outline: watched, reads } = counted(outline);
    const index = indexOutline(watched);
    for (const element of outline.elements)
      matchTarget(
        PROG,
        { address: { type: element.type, name: element.name } },
        index,
      );
    assert.ok(reads() <= 2 * outline.elements.length, `${reads()} reads`);
  });
});

/** The lookups as a walk over every element answered them (0.2.1). */
const walked = {
  part(outline: SourceOutline, address: FullAddress) {
    const key = addressKey(address);
    return outline.elements.find(
      (element) =>
        element.address !== undefined && addressKey(element.address) === key,
    );
  },
  informational(outline: SourceOutline, address: FullAddress) {
    const key = addressKey(address);
    return outline.elements.find((element) => {
      const intended = element.readable
        ? undefined
        : intendedAddressOf(element);
      return intended !== undefined && addressKey(intended) === key;
    });
  },
  siblings(outline: SourceOutline, of: FullAddress) {
    return outline.elements.filter(
      (element) =>
        element.provisional !== undefined &&
        element.link !== undefined &&
        upper(element.provisional.type) === upper(of.type) &&
        upper(element.provisional.name) === upper(of.name) &&
        element.provisional.scope.length === of.scope.length &&
        element.provisional.scope.every(
          (name, i) => upper(name) === upper(of.scope[i] ?? ''),
        ) &&
        element.provisional.side === of.side,
    );
  },
  definition(
    outline: SourceOutline,
    type: string,
    name: string,
    scope: readonly string[],
  ) {
    return outline.elements.find(
      (element) =>
        element.address?.side === 'definition' &&
        upper(element.type) === upper(type) &&
        upper(element.name) === upper(name) &&
        element.scope.length === scope.length &&
        element.scope.every((each, i) => upper(each) === upper(scope[i] ?? '')),
    );
  },
};

function outlines(): [string, SourceObject, SourceOutline][] {
  const of = (object: SourceObject, document: string, inner?: string) =>
    buildOutline(
      object,
      document,
      readObjectOutline(document),
      inner === undefined ? undefined : readObjectOutline(inner),
    );
  const group = fixture('group-outline.xml');
  const program = fixture('program-outline.xml');
  // Every element twice: each address duplicated, so informational.
  const close = program.lastIndexOf('</');
  const doubled = `${program.slice(0, close)}${program.slice(program.indexOf('>') + 1, close)}${program.slice(close)}`;
  return [
    ['program', PROG, of(PROG, program)],
    ['program, every element twice', PROG, of(PROG, doubled)],
    ['report', PROG, of(PROG, fixture('report-events-outline.xml'))],
    ['group', FUGR, of(FUGR, group, fixture('group-include-outline.xml'))],
    ['group, two runs', FUGR, of(FUGR, group, twoRuns())],
    ['group, identical runs', FUGR, of(FUGR, group, identicalRuns())],
    ['group, events', FUGR, of(FUGR, group, groupEvents())],
  ];
}

/** Every address an element names, an absent one beside it, upper and lower case. */
function addressesOf(element: OutlineElement): FullAddress[] {
  const named = [element.address, element.provisional, element.intended].filter(
    (each): each is FullAddress => each !== undefined,
  );
  return named.flatMap((address) => [
    address,
    { ...address, name: address.name.toLowerCase() },
    { ...address, include: `${address.include}x` },
    {
      ...address,
      side: address.side === 'definition' ? 'implementation' : 'definition',
    },
  ]);
}

describe('the index answers as the walk did', () => {
  for (const [title, object, outline] of outlines()) {
    it(`${title}: parts, informational elements, siblings and definitions`, () => {
      const index = indexOutline(outline);
      for (const element of outline.elements) {
        for (const address of addressesOf(element)) {
          const key = addressKey(address);
          assert.equal(index.parts.get(key), walked.part(outline, address));
          assert.equal(
            index.intended.get(key),
            walked.informational(outline, address),
          );
          assert.deepEqual(
            siblings(index, address).map((each) => each.element),
            walked.siblings(outline, address),
          );
        }
        assert.equal(
          index.definitions.get(
            definitionKey(element.type, element.name, element.scope),
          ),
          walked.definition(outline, element.type, element.name, element.scope),
        );
      }
      // And a target matched: the same answer by full address, ref and short form.
      const targets: Target[] = outline.elements.flatMap((element) => [
        ...addressesOf(element).map((address) => ({ address })),
        ...(element.ref === undefined ? [] : [{ ref: element.ref }]),
        { address: { type: element.type, name: element.name } },
        {
          address: {
            type: element.type.toLowerCase(),
            name: element.name.toLowerCase(),
            include: element.include,
          },
        },
      ]);
      const answers = targets.map((target) =>
        matchTarget(object, target, index),
      );
      // A second index of the same outline answers alike: nothing is kept between calls.
      assert.deepEqual(
        targets.map((target) =>
          matchTarget(object, target, indexOutline(outline)),
        ),
        answers,
      );
      assert.ok(answers.length > 0);
    });
  }
});

describe('openings: a form, a module and a local interface by their statement', () => {
  it('top-level openers only, in order, upper-cased, with their first token', () => {
    const text = [
      'REPORT z.',
      'INTERFACE lif.',
      '  METHODS m.',
      'ENDINTERFACE.',
      'INTERFACE lif_later DEFERRED.',
      'CLASS lcl DEFINITION.',
      '  PUBLIC SECTION.',
      'ENDCLASS.',
      'DEFINE mac.',
      '  FORM in_macro.',
      '  ENDFORM.',
      'END-OF-DEFINITION.',
      '  form Calc using iv.',
      'ENDFORM.',
      'MODULE user_command INPUT.',
      'ENDMODULE.',
      'MODULE user_command OUTPUT.',
      'ENDMODULE.',
      'form = 1.',
    ].join('\n');
    assert.deepEqual(blockEndScanner.openings(text), [
      { block: 'INTERFACE', name: 'LIF', start: { line: 2, column: 0 } },
      { block: 'FORM', name: 'CALC', start: { line: 13, column: 2 } },
      {
        block: 'MODULE',
        name: 'USER_COMMAND',
        start: { line: 15, column: 0 },
      },
      {
        block: 'MODULE',
        name: 'USER_COMMAND',
        start: { line: 17, column: 0 },
      },
    ]);
  });
  it('none in a text that does not lex, none past where the walk stops', () => {
    assert.deepEqual(blockEndScanner.openings("FORM a.\nWRITE 'x.\n"), []);
    assert.deepEqual(
      blockEndScanner.openings('FORM a.\nFORM b.\nENDFORM.\nFORM c.\nENDFORM.'),
      [{ block: 'FORM', name: 'A', start: { line: 1, column: 0 } }],
    );
  });
  it('a module named twice (INPUT and OUTPUT) is navigated, not guessed', async () => {
    const text = `${fixture('zprog.abap.txt')}MODULE user_command OUTPUT.\nENDMODULE.\n`;
    const { connection, analyzer } = world({ texts: { [PROGRAM]: text } });
    await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PM', name: 'USER_COMMAND' } }],
      { version: 'active' },
    );
    assert.deepEqual(
      connection.trace
        .filter((each) => each.url.includes('navigation'))
        .map((each) => each.url.slice(each.url.indexOf('#'))),
      ['#type=PROG%2FPM;name=USER_COMMAND'],
    );
  });
});
