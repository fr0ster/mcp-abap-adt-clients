/**
 * `AdtCodeAnalyzer`'s read calls over a recording connection (spec §4.2,
 * "Per call"): `outline`, `resolve` and `part`, each call's requests design
 * §4.5's row exactly, each refusal planted beside a target that answers.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decodeRef, encodeRef } from '../ref';
import type {
  FullAddress,
  Located,
  LocatedPart,
  SourceObject,
  Target,
} from '../types';
import { fixture } from './helpers/fixtures';
import {
  CLASS,
  CLASS_DEFINITIONS,
  CLASS_IMPLEMENTATIONS,
  CLASS_MAIN,
  D01,
  E01,
  F01,
  GROUP,
  groupEvents,
  INCLUDE,
  identicalRuns,
  MODULE,
  P01,
  PROGRAM,
  REPORT,
  world,
} from './helpers/scenarios';

const PROG: SourceObject = { type: 'PROG/P', name: 'ZPROG' };
const FUGR: SourceObject = { type: 'FUGR/F', name: 'ZFG' };
const CLAS: SourceObject = { type: 'CLAS/OC', name: 'ZMCP_D1_276D_CL' };

const OUTLINE =
  'GET /sap/bc/adt/programs/programs/zprog/objectstructure?version=active';
const SOURCE = (include: string) => `GET ${include}?version=active`;
const NAV = (envelope: number, link: string) =>
  `[${envelope}] POST /sap/bc/adt/navigation/target?uri=${link}`;
const link = (include: string, type: string, name: string) =>
  `${include}#type=${type.replace('/', '%2F')};name=${name}`;
const padded = (owner: string, name: string) =>
  `${owner}${'%20'.repeat(30 - owner.length)}${name}`;

const at = (
  include: string,
  type: string,
  name: string,
  side: FullAddress['side'],
  scope: string[] = [],
  occurrence?: number,
): FullAddress =>
  occurrence === undefined
    ? { include, type, name, scope, side }
    : { include, type, name, scope, side, occurrence };

/** Each inner answer: its lines and shares, or its refusal's code and payload, or SAP's. */
function shape(result: Located<readonly Located<LocatedPart>[]>) {
  if (result.kind !== 'ok')
    return result.kind === 'sap' ? 'sap' : result.refusal.code;
  return result.value.map((inner) => {
    if (inner.kind === 'ok')
      return `${inner.value.include} ${inner.value.firstLine}-${inner.value.lastLine} ${inner.value.shares}`;
    if (inner.kind === 'sap') return 'sap';
    const { message: _message, ...payload } = inner.refusal;
    return payload;
  });
}

describe('outline', () => {
  it('a program: one request', async () => {
    const { connection, analyzer } = world();
    const outline = await analyzer.outline(PROG, { version: 'active' });
    assert.equal(outline.kind, 'ok');
    assert.deepEqual(connection.lines(), [OUTLINE]);
  });
  it('a function group: its own, then its first listed include’s', async () => {
    const { connection, analyzer } = world();
    const outline = await analyzer.outline(FUGR, { version: 'inactive' });
    assert.equal(outline.kind, 'ok');
    assert.deepEqual(connection.lines(), [
      `GET ${GROUP}/objectstructure?version=inactive`,
      'GET /sap/bc/adt/programs/includes/lzfgtop/objectstructure?version=inactive',
    ]);
  });
  it('a function module: none', async () => {
    const { connection, analyzer } = world();
    const outline = await analyzer.outline(
      { type: 'FUGR/FF', name: 'Z_FG_RUN', group: 'ZFG' },
      { version: 'active' },
    );
    assert.equal(
      outline.kind === 'ok' && outline.value.elements[0]?.address?.include,
      MODULE,
    );
    assert.deepEqual(connection.lines(), []);
  });
  it('SAP refusing the outline is the call’s answer', async () => {
    const { analyzer } = world({ outline: true });
    const outline = await analyzer.outline(PROG, { version: 'active' });
    assert.equal(outline.kind, 'sap');
  });
});

describe('part: a program', () => {
  it('every program row in one call, one envelope, each include read once; forms, modules and local interfaces by their statement', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      PROG,
      [
        { address: at(PROGRAM, 'PROG/PU', 'CALC', 'implementation') },
        { address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } },
        { address: { type: 'PROG/PL', name: 'LCL', side: 'implementation' } },
        { address: { type: 'PROG/PLM', name: 'GO' } },
        { address: { type: 'PROG/PN', name: 'LIF' } },
        { address: { type: 'PROG/PM', name: 'USER_COMMAND' } },
        {
          address: { type: 'PROG/PE', name: 'END-OF-SELECTION', occurrence: 2 },
        },
        { address: { type: 'PROG/PE', name: 'GET PERNR' } },
        { address: { type: 'PROG/PU', name: 'INC_FORM' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      `${PROGRAM} 23-27 none`,
      `${PROGRAM} 5-10 none`,
      `${PROGRAM} 11-17 none`,
      `${PROGRAM} 12-14 none`,
      `${PROGRAM} 2-4 none`,
      `${PROGRAM} 32-33 none`,
      `${PROGRAM} 28-29 none`,
      `${INCLUDE} 3-4 none`,
      `${INCLUDE} 1-2 none`,
    ]);
    assert.deepEqual(connection.lines(), [
      OUTLINE,
      SOURCE(PROGRAM),
      // CALC, LIF and USER_COMMAND by their statement in ZPROG, INC_FORM by
      // its statement in its include: no navigation.
      SOURCE(INCLUDE),
      // A local class's link with its include's source as the body answers
      // the definition, for both sides; the implementation then comes from
      // the bare link, in round 2.
      NAV(1, link(PROGRAM, 'PROG/PL', 'LCL')),
      NAV(1, link(PROGRAM, 'PROG/PLM', padded('LCL', 'GO'))),
      NAV(2, link(PROGRAM, 'PROG/PL', 'LCL')),
    ]);
  });

  it('a local class’s definition is navigated with its link include’s source as the body', async () => {
    const { connection, analyzer } = world();
    await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } }],
      {
        version: 'active',
      },
    );
    const navigation = connection.trace.find((each) =>
      each.url.includes('PROG%2FPL;'),
    );
    assert.equal(navigation?.body, fixture('zprog.abap.txt'));
    assert.equal(navigation?.contentType, 'text/plain; charset=utf-8');
    assert.deepEqual(connection.lines(), [
      OUTLINE,
      SOURCE(PROGRAM),
      NAV(1, link(PROGRAM, 'PROG/PL', 'LCL')),
    ]);
  });

  it('the part carries the include’s text and its etag', async () => {
    const { analyzer } = world();
    const result = await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PU', name: 'CALC' } }],
      { version: 'active' },
    );
    const [part] = result.kind === 'ok' ? result.value : [];
    assert.equal(
      part?.kind === 'ok' && part.value.text,
      fixture('zprog.abap.txt'),
    );
    assert.equal(part?.kind === 'ok' && part.value.etag, 'etag-zprog.abap.txt');
  });

  it('a handler by ref: the include’s source alone, the ref’s count and GET handlers, no outline, no navigation', async () => {
    const setup = world();
    const outline = await setup.analyzer.outline(PROG, { version: 'active' });
    const get =
      outline.kind === 'ok'
        ? outline.value.elements.find((each) => each.name === 'GET PERNR')
        : undefined;
    const { connection, analyzer } = world();
    const result = await analyzer.part(PROG, [{ ref: get?.ref ?? '' }], {
      version: 'active',
    });
    assert.deepEqual(shape(result), [`${INCLUDE} 3-4 none`]);
    assert.deepEqual(connection.lines(), [SOURCE(INCLUDE)]);
  });

  it('a handler whose count the include no longer holds: event_count_mismatch', async () => {
    const { analyzer } = world({
      texts: {
        [PROGRAM]: `${fixture('zprog.abap.txt')}END-OF-SELECTION.\n  WRITE 'three'.\n`,
      },
    });
    const result = await analyzer.part(
      PROG,
      [
        {
          address: { type: 'PROG/PE', name: 'END-OF-SELECTION', occurrence: 1 },
        },
        { address: { type: 'PROG/PU', name: 'CALC' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      {
        code: 'event_count_mismatch',
        address: at(
          PROGRAM,
          'PROG/PE',
          'END-OF-SELECTION',
          'implementation',
          [],
          1,
        ),
        include: PROGRAM,
        outline_count: 2,
        found_count: 3,
      },
      `${PROGRAM} 23-27 none`,
    ]);
  });
});

describe('part: refusals beside a target that answers', () => {
  const calc = { address: { type: 'PROG/PU', name: 'CALC' } };
  const answered = `${PROGRAM} 23-27 none`;
  async function refusedWith(target: Target, refusals = {}) {
    const { connection, analyzer } = world(refusals);
    const result = await analyzer.part(PROG, [target, calc], {
      version: 'active',
    });
    const [refused, other] = shape(result);
    assert.equal(other, answered);
    return { refused, connection };
  }

  it('a local interface method by address: not_readable by its type, and alone no request at all', async () => {
    const address = at(PROGRAM, 'PROG/PNM', 'DO', 'definition', ['LIF']);
    const { refused } = await refusedWith({ address });
    assert.deepEqual(refused, {
      code: 'not_readable',
      address,
      reason: 'informational',
    });
    const { connection, analyzer } = world();
    const alone = await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PNM', name: 'DO' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(alone), [
      { code: 'not_readable', type: 'PROG/PNM', reason: 'informational' },
    ]);
    assert.deepEqual(connection.lines(), []);
  });
  it('a local class’s event: not_readable, never navigated', async () => {
    const { refused, connection } = await refusedWith({
      address: { type: 'PROG/PLE', name: 'CLICKED' },
    });
    assert.deepEqual(refused, {
      code: 'not_readable',
      type: 'PROG/PLE',
      reason: 'informational',
    });
    assert.equal(
      connection.trace.some((each) => each.url.includes('%2FPLE;')),
      false,
    );
  });
  it('an abbreviated handler name: a part, its statement found by the name', async () => {
    const { refused } = await refusedWith({
      address: { type: 'PROG/PE', name: 'AT ... VALUE ... P_A' },
    });
    assert.equal(refused, `${PROGRAM} 30-31 none`);
  });
  it('a short form with no match: not_found', async () => {
    const target = { address: { type: 'PROG/PU', name: 'NONE' } };
    const { refused } = await refusedWith(target);
    assert.deepEqual(refused, { code: 'not_found', target });
  });
  it('a full address the outline does not hold: not_found', async () => {
    const target = {
      address: at(INCLUDE, 'PROG/PU', 'CALC', 'implementation'),
    };
    const { refused } = await refusedWith(target);
    assert.deepEqual(refused, { code: 'not_found', target });
  });
  it('a handler short form of two handlers: ambiguous, each by its occurrence', async () => {
    const target = { address: { type: 'PROG/PE', name: 'END-OF-SELECTION' } };
    const { refused } = await refusedWith(target);
    assert.deepEqual(refused, {
      code: 'ambiguous',
      target,
      matches: [
        at(PROGRAM, 'PROG/PE', 'END-OF-SELECTION', 'implementation', [], 1),
        at(PROGRAM, 'PROG/PE', 'END-OF-SELECTION', 'implementation', [], 2),
      ],
    });
  });
  it('a ref that does not decode, and one of another object’s include', async () => {
    assert.deepEqual((await refusedWith({ ref: 'garbage!' })).refused, {
      code: 'ref_invalid',
      reason: 'undecodable',
    });
    const foreign = Buffer.from(
      JSON.stringify({
        v: 1,
        address: at(
          '/sap/bc/adt/programs/programs/other/source/main',
          'PROG/PU',
          'CALC',
          'implementation',
        ),
        link: 'x',
      }),
    ).toString('base64url');
    assert.deepEqual((await refusedWith({ ref: foreign })).refused, {
      code: 'ref_invalid',
      reason: 'foreign_include',
    });
  });
  it('a module its include holds no statement of, navigated into another include: start_mismatch include, and no request follows', async () => {
    const { refused, connection } = await refusedWith(
      { address: { type: 'PROG/PM', name: 'USER_COMMAND' } },
      {
        texts: {
          [PROGRAM]: fixture('zprog.abap.txt').replace(
            'MODULE user_command INPUT.',
            'MODULE user_command_2 INPUT.',
          ),
        },
        moved: {
          'PROG/PM;name=USER_COMMAND': [
            '/sap/bc/adt/programs/includes/zother/source/main',
            3,
            7,
          ],
        },
      },
    );
    assert.deepEqual(refused, {
      code: 'start_mismatch',
      address: at(PROGRAM, 'PROG/PM', 'USER_COMMAND', 'implementation'),
      field: 'include',
      line: 3,
      answered_include: '/sap/bc/adt/programs/includes/zother/source/main',
    });
    assert.equal(
      connection.lines().some((each) => each.includes('zother')),
      false,
    );
  });
  it('a local class’s implementation navigated to its definition: start_mismatch side', async () => {
    const { refused } = await refusedWith(
      { address: { type: 'PROG/PL', name: 'LCL', side: 'implementation' } },
      { moved: { 'PROG/PL;name=LCL': [PROGRAM, 5, 6] } },
    );
    assert.deepEqual(refused, {
      code: 'start_mismatch',
      address: at(PROGRAM, 'PROG/PL', 'LCL', 'implementation'),
      field: 'side',
      line: 5,
    });
  });
  it('SAP refusing one navigation: that target alone gets SAP’s answer', async () => {
    const { refused } = await refusedWith(
      { address: { type: 'PROG/PN', name: 'LIF' } },
      {
        // No INTERFACE lif statement: the local interface is navigated.
        texts: {
          [PROGRAM]: fixture('zprog.abap.txt').replace(
            'INTERFACE lif.',
            'INTERFACE lif_2.',
          ),
        },
        navigation: ['name=LIF'],
      },
    );
    assert.equal(refused, 'sap');
  });
  it('SAP refusing one include’s source: the targets that needed it', async () => {
    const { refused } = await refusedWith(
      { address: { type: 'PROG/PU', name: 'INC_FORM' } },
      { source: [INCLUDE] },
    );
    assert.equal(refused, 'sap');
  });
  it('an unlexable include and a block with no end', async () => {
    const { analyzer } = world({
      texts: { [INCLUDE]: "FORM inc_form.\nWRITE 'x.\n" },
    });
    const result = await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PU', name: 'INC_FORM' } }, calc],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      { code: 'unlexable', include: INCLUDE, line: 2 },
      answered,
    ]);
    const ended = world({ texts: { [INCLUDE]: 'FORM inc_form.\nWRITE x.\n' } });
    const open = await ended.analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PU', name: 'INC_FORM' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(open), [
      {
        code: 'no_end',
        address: at(INCLUDE, 'PROG/PU', 'INC_FORM', 'implementation'),
      },
    ]);
  });
  it('the outline and the envelope refused: the call’s answer', async () => {
    assert.equal(
      shape(
        await world({ outline: true }).analyzer.part(PROG, [calc], {
          version: 'active',
        }),
      ),
      'sap',
    );
    assert.equal(
      shape(
        await world({ envelope: true }).analyzer.part(
          PROG,
          [{ address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } }],
          { version: 'active' },
        ),
      ),
      'sap',
    );
    // A form located by its statement sends no envelope to refuse.
    assert.deepEqual(
      shape(
        await world({ envelope: true }).analyzer.part(PROG, [calc], {
          version: 'active',
        }),
      ),
      [answered],
    );
  });
  it('no call navigates an event, over every handler target', async () => {
    const { connection, analyzer } = world();
    await analyzer.part(
      PROG,
      [
        { address: { type: 'PROG/PE', name: 'START-OF-SELECTION' } },
        {
          address: { type: 'PROG/PE', name: 'END-OF-SELECTION', occurrence: 1 },
        },
        { address: { type: 'PROG/PE', name: 'GET PERNR' } },
        { address: { type: 'PROG/PLE', name: 'CLICKED' } },
      ],
      { version: 'active' },
    );
    assert.equal(
      connection.trace.some((each) => each.method === 'POST'),
      false,
    );
  });
});

describe('part: a report’s abbreviated handler by its ref (recorded, #352)', () => {
  const REPORT_PROG: SourceObject = { type: 'PROG/P', name: 'ZPROBE_EVT_ABBR' };
  it('AT ... VALUE ... P_A: its two lines and the statement as its header, only the program read (the ref needs no outline)', async () => {
    const outline = await world().analyzer.outline(REPORT_PROG, {
      version: 'active',
    });
    const value =
      outline.kind === 'ok'
        ? outline.value.elements.find(
            (each) => each.name === 'AT ... VALUE ... P_A',
          )
        : undefined;
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      REPORT_PROG,
      [{ ref: value?.ref ?? '' }],
      {
        version: 'active',
      },
    );
    assert.deepEqual(shape(result), [`${REPORT} 17-18 none`]);
    const [part] = result.kind === 'ok' ? result.value : [];
    assert.equal(
      part?.kind === 'ok' && part.value.header,
      'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A',
    );
    assert.deepEqual(connection.lines(), [SOURCE(REPORT)]);
  });
  it('the ref’s event names reach the scanner: another name in them that fits the statement is abbreviation_ambiguous', async () => {
    const outline = await world().analyzer.outline(REPORT_PROG, {
      version: 'active',
    });
    const value =
      outline.kind === 'ok'
        ? outline.value.elements.find(
            (each) => each.name === 'AT ... VALUE ... P_A',
          )
        : undefined;
    const content = decodeRef(value?.ref ?? '');
    if (content === undefined) return assert.fail('no ref');
    const ref = encodeRef({
      ...content,
      event_names: [...(content.event_names ?? []), 'AT ... P_A'],
    });
    const result = await world().analyzer.part(REPORT_PROG, [{ ref }], {
      version: 'active',
    });
    assert.deepEqual(shape(result), [
      {
        code: 'abbreviation_ambiguous',
        address: content.address,
        include: REPORT,
        lines: [17],
      },
    ]);
  });
});

describe('part: a function group (the local class defined in …D01, implemented in …P01)', () => {
  it('a local method’s short form: navigated once, its start kept, read from …P01 only', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      FUGR,
      [{ address: { type: 'FUGR/PLM', name: 'RUN' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [`${P01} 2-3 none`]);
    assert.deepEqual(connection.lines(), [
      `GET ${GROUP}/objectstructure?version=active`,
      'GET /sap/bc/adt/programs/includes/lzfgtop/objectstructure?version=active',
      NAV(1, link(D01, 'FUGR/PLM', padded('LCL_FG', 'RUN'))),
      SOURCE(P01),
    ]);
  });
  it('the canonical …P01 address resolves; the link’s …D01 is start_mismatch include', async () => {
    const { analyzer } = world();
    const result = await analyzer.part(
      FUGR,
      [
        { address: at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']) },
        { address: at(D01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']) },
        { address: { type: 'FUGR/PLM', name: 'RUN', include: D01 } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      `${P01} 2-3 none`,
      {
        code: 'start_mismatch',
        address: at(D01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']),
        field: 'include',
        line: 2,
        answered_include: P01,
      },
      {
        code: 'not_found',
        target: { address: { type: 'FUGR/PLM', name: 'RUN', include: D01 } },
      },
    ]);
  });
  it('a local method’s short form matching methods of two classes: ambiguous, both canonical addresses', async () => {
    const two = fixture('group-include-outline.xml').replace(
      '<abapsource:objectStructureElement adtcore:name="FG_FORM"',
      `<abapsource:objectStructureElement adtcore:name="LCL_TWO" include="LZFGD01" adtcore:type="FUGR/PL"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${D01}#type=FUGR%2FPL;name=LCL_TWO"/><abapsource:objectStructureElement adtcore:name="RUN" clif_name="LCL_TWO" adtcore:type="FUGR/PLM"><atom:link rel="http://www.sap.com/adt/relations/source/implementationIdentifier" href="${D01}#type=FUGR%2FPLM;name=LCL_TWO%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20RUN"/></abapsource:objectStructureElement></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="FG_FORM"`,
    );
    const { analyzer } = world({ groupIncludeOutline: two });
    const target = { address: { type: 'FUGR/PLM', name: 'RUN' } };
    const result = await analyzer.part(FUGR, [target], { version: 'active' });
    assert.deepEqual(shape(result), [
      {
        code: 'ambiguous',
        target,
        matches: [
          at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']),
          at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_TWO']),
        ],
      },
    ]);
  });
  it('a local method SAP refuses to navigate: not_found carrying it in dropped', async () => {
    const { analyzer } = world({ navigation: ['name=LCL_FG'] });
    const target = { address: { type: 'FUGR/PLM', name: 'RUN' } };
    const result = await analyzer.part(
      FUGR,
      [target, { address: { type: 'FUGR/PU', name: 'FG_FORM' } }],
      { version: 'active' },
    );
    const [refused, form] = result.kind === 'ok' ? result.value : [];
    assert.equal(form?.kind, 'ok');
    assert.equal(
      refused?.kind === 'refusal' && refused.refusal.code,
      'not_found',
    );
    const dropped =
      refused?.kind === 'refusal' && refused.refusal.code === 'not_found'
        ? refused.refusal.dropped
        : undefined;
    assert.deepEqual(
      dropped?.map((each) => [each.address.include, each.answer.kind]),
      [[D01, 'sap']],
    );
  });
  it('two provisional siblings SAP places at one canonical address: both duplicate_address', async () => {
    const twice = fixture('group-include-outline.xml').replace(
      '<abapsource:objectStructureElement adtcore:name="FG_FORM"',
      `<abapsource:objectStructureElement adtcore:name="LCL_FG" include="LZFGD02" adtcore:type="FUGR/PL"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${GROUP}/includes/lzfgd02/source/main#type=FUGR%2FPL;name=LCL_FG"/><abapsource:objectStructureElement adtcore:name="RUN" clif_name="LCL_FG" adtcore:type="FUGR/PLM"><atom:link rel="http://www.sap.com/adt/relations/source/implementationIdentifier" href="${GROUP}/includes/lzfgd02/source/main#type=FUGR%2FPLM;name=LCL_FG%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20RUN"/></abapsource:objectStructureElement></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="FG_FORM"`,
    );
    const { connection, analyzer } = world({ groupIncludeOutline: twice });
    const canonical = at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']);
    const result = await analyzer.part(
      FUGR,
      [
        { address: canonical },
        { address: { type: 'FUGR/PLM', name: 'RUN', include: P01 } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      { code: 'duplicate_address', address: canonical },
      { code: 'duplicate_address', address: canonical },
    ]);
    assert.equal(
      connection.lines().filter((each) => each.includes('FUGR%2FPLM')).length,
      2,
    );
  });
  it('a form and a module; a function module by address and by ref, never navigated', async () => {
    const { connection, analyzer } = world();
    const outline = await analyzer.outline(FUGR, { version: 'active' });
    const module =
      outline.kind === 'ok'
        ? outline.value.elements.find((each) => each.type === 'FUGR/FF')
        : undefined;
    const { connection: byRef, analyzer: reader } = world();
    const read = await reader.part(FUGR, [{ ref: module?.ref ?? '' }], {
      version: 'active',
    });
    assert.deepEqual(shape(read), [`${MODULE} 1-4 none`]);
    assert.deepEqual(byRef.lines(), [SOURCE(MODULE)]);
    const mixed = await analyzer.part(
      FUGR,
      [
        { address: { type: 'FUGR/PU', name: 'FG_FORM' } },
        { address: { type: 'FUGR/PM', name: 'FG_MODULE' } },
        { address: { type: 'FUGR/FF', name: 'Z_FG_RUN' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(mixed), [
      `${F01} 1-2 none`,
      `${GROUP}/includes/lzfgi01/source/main 1-2 none`,
      `${MODULE} 1-4 none`,
    ]);
    assert.equal(
      connection
        .lines()
        .some((each) => each.includes('fmodules') && each.includes('POST')),
      false,
    );
  });
});

describe('part: a class on SAP’s positions', () => {
  it('a method’s two sides, the class’s definition and a local class’s method: no navigation, one GET per include', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      CLAS,
      [
        { address: { type: 'CLAS/OM', name: 'PUB', side: 'implementation' } },
        { address: { type: 'CLAS/OM', name: 'PUB', side: 'definition' } },
        {
          address: {
            type: 'CLAS/OC',
            name: 'ZMCP_D1_276D_CL',
            side: 'definition',
          },
        },
        { address: { type: 'CLAS/OLD', name: 'HELP', side: 'implementation' } },
        { address: { type: 'CLAS/OLT', name: 'TY_LOCAL' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      `${CLASS_MAIN} 10-13 none`,
      `${CLASS_MAIN} 3-3 none`,
      `${CLASS_MAIN} 1-7 none`,
      `${CLASS_IMPLEMENTATIONS} 3-5 none`,
      `${CLASS_DEFINITIONS} 2-2 none`,
    ]);
    assert.deepEqual(connection.lines(), [
      `GET ${CLASS}/objectstructure?version=active`,
      SOURCE(CLASS_MAIN),
      SOURCE(CLASS_IMPLEMENTATIONS),
      SOURCE(CLASS_DEFINITIONS),
    ]);
  });
  it('a position whose end lies at a later method: end_mismatch', async () => {
    const stale = Buffer.from(
      JSON.stringify({
        v: 1,
        address: at(CLASS_MAIN, 'CLAS/OM', 'PUB', 'implementation', [
          'ZMCP_D1_276D_CL',
        ]),
        link: `${CLASS_MAIN}#start=10,2;end=15,11`,
        position: { start: [10, 2], end: [15, 11] },
      }),
    ).toString('base64url');
    const { analyzer } = world();
    const result = await analyzer.part(CLAS, [{ ref: stale }], {
      version: 'active',
    });
    assert.deepEqual(shape(result), [
      {
        code: 'end_mismatch',
        address: at(CLASS_MAIN, 'CLAS/OM', 'PUB', 'implementation', [
          'ZMCP_D1_276D_CL',
        ]),
        sap_end_line: 15,
        derived_end_line: 13,
      },
    ]);
  });
  it('a ref round trip: the outline’s ref reads the same part with no outline request', async () => {
    const setup = world();
    const outline = await setup.analyzer.outline(CLAS, { version: 'active' });
    const pub =
      outline.kind === 'ok'
        ? outline.value.elements.find(
            (each) =>
              each.name === 'PUB' && each.address?.side === 'implementation',
          )
        : undefined;
    assert.deepEqual(decodeRef(pub?.ref ?? '')?.address, pub?.address);
    const { connection, analyzer } = world();
    assert.deepEqual(
      shape(
        await analyzer.part(CLAS, [{ ref: pub?.ref ?? '' }], {
          version: 'active',
        }),
      ),
      [`${CLASS_MAIN} 10-13 none`],
    );
    assert.deepEqual(connection.lines(), [SOURCE(CLASS_MAIN)]);
  });
});

describe('resolve', () => {
  it('a local method’s short form in one envelope, its start kept', async () => {
    const setup = world();
    const outline = await setup.analyzer.outline(FUGR, { version: 'active' });
    if (outline.kind !== 'ok') return assert.fail('no outline');
    const { connection, analyzer } = world();
    const result = await analyzer.resolve(
      FUGR,
      [
        { address: { type: 'FUGR/PLM', name: 'RUN' } },
        { address: { type: 'FUGR/PU', name: 'FG_FORM' } },
      ],
      { version: 'active', outline: outline.value },
    );
    assert.equal(result.kind, 'ok');
    const [method, form] = result.kind === 'ok' ? result.value : [];
    assert.deepEqual(
      method?.kind === 'ok' && method.value.address,
      at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']),
    );
    assert.deepEqual(method?.kind === 'ok' && method.value.start, {
      include: P01,
      start: { line: 2, column: 9 },
    });
    assert.deepEqual(
      form?.kind === 'ok' && form.value.address,
      at(F01, 'FUGR/PU', 'FG_FORM', 'implementation'),
    );
    assert.equal(form?.kind === 'ok' && form.value.start, undefined);
    assert.deepEqual(connection.lines(), [
      NAV(1, link(D01, 'FUGR/PLM', padded('LCL_FG', 'RUN'))),
    ]);
  });
  it('a full address matched in the outline: no request', async () => {
    const setup = world();
    const outline = await setup.analyzer.outline(PROG, { version: 'active' });
    if (outline.kind !== 'ok') return assert.fail('no outline');
    const { connection, analyzer } = world();
    const result = await analyzer.resolve(
      PROG,
      [{ address: at(PROGRAM, 'PROG/PU', 'CALC', 'implementation') }],
      {
        version: 'active',
        outline: outline.value,
      },
    );
    assert.equal(result.kind === 'ok' && result.value[0]?.kind, 'ok');
    assert.deepEqual(connection.lines(), []);
  });
  it('the envelope refused: the call’s answer', async () => {
    const setup = world();
    const outline = await setup.analyzer.outline(FUGR, { version: 'active' });
    if (outline.kind !== 'ok') return assert.fail('no outline');
    const { analyzer } = world({ envelope: true });
    const result = await analyzer.resolve(
      FUGR,
      [{ address: { type: 'FUGR/PLM', name: 'RUN' } }],
      {
        version: 'active',
        outline: outline.value,
      },
    );
    assert.equal(result.kind, 'sap');
  });
});

describe('part: no cap', () => {
  it('500 forms no statement locates (each inside a macro body): in one envelope', async () => {
    const forms = Array.from({ length: 500 }, (_, index) => `F${index}`);
    const text = `DEFINE m.\n${forms
      .map((name) => `FORM ${name.toLowerCase()}.\nENDFORM.`)
      .join('\n')}\nEND-OF-DEFINITION.`;
    const outline = `<abapsource:objectStructureElement xml:base="${PROGRAM}" adtcore:name="ZPROG" adtcore:type="PROG/P" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" xmlns:atom="http://www.w3.org/2005/Atom">${forms
      .map(
        (name) =>
          `<abapsource:objectStructureElement adtcore:name="${name}" adtcore:type="PROG/PU"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${PROGRAM}#type=PROG%2FPU;name=${name}"/></abapsource:objectStructureElement>`,
      )
      .join('')}</abapsource:objectStructureElement>`;
    const { readObjectOutline } = await import('@mcp-abap-adt/adt-strategies');
    const { buildOutline } = await import('../outline');
    const given = buildOutline(PROG, outline, readObjectOutline(outline));
    const { connection, analyzer } = world({ texts: { [PROGRAM]: text } });
    const result = await analyzer.part(
      PROG,
      forms.map((name) => ({ address: { type: 'PROG/PU', name } })),
      { version: 'active', outline: given },
    );
    assert.equal(result.kind, 'ok');
    assert.equal(
      connection.trace.filter((each) => each.envelope === 1).length,
      500,
    );
    assert.equal(
      connection.trace.some((each) => each.envelope === 2),
      false,
    );
  });
});

describe('review: identical provisional entries, a failed body read, the group’s GET handlers, informational fields', () => {
  it('two identical provisional entries (one link): both duplicate_address', async () => {
    const { analyzer } = world({ groupIncludeOutline: identicalRuns() });
    const canonical = at(P01, 'FUGR/PLM', 'RUN', 'implementation', ['LCL_FG']);
    const result = await analyzer.part(
      FUGR,
      [{ address: { type: 'FUGR/PLM', name: 'RUN' } }, { address: canonical }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      { code: 'duplicate_address', address: canonical },
      { code: 'duplicate_address', address: canonical },
    ]);
  });
  it('a local class’s link include SAP refuses to read: that target gets SAP’s answer, nothing is navigated for it, the others answer', async () => {
    const { connection, analyzer } = world({ source: [D01] });
    const result = await analyzer.part(
      FUGR,
      [
        { address: { type: 'FUGR/PL', name: 'LCL_FG', side: 'definition' } },
        { address: { type: 'FUGR/PU', name: 'FG_FORM' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), ['sap', `${F01} 1-2 none`]);
    assert.equal(
      connection.trace.some((each) => each.url.includes('FUGR%2FPL;')),
      false,
    );
  });
  it('a group’s GET handler named in its include’s outline ends the handler before it, by address and by ref alike', async () => {
    const setup = world({ groupIncludeOutline: groupEvents() });
    const outline = await setup.analyzer.outline(FUGR, { version: 'active' });
    const start =
      outline.kind === 'ok'
        ? outline.value.elements.find(
            (each) => each.name === 'START-OF-SELECTION',
          )
        : undefined;
    const { analyzer } = world({ groupIncludeOutline: groupEvents() });
    const byAddress = await analyzer.part(
      FUGR,
      [{ address: { type: 'FUGR/PE', name: 'START-OF-SELECTION' } }],
      { version: 'active' },
    );
    const byRef = await analyzer.part(FUGR, [{ ref: start?.ref ?? '' }], {
      version: 'active',
    });
    assert.deepEqual(shape(byAddress), [`${E01} 1-2 none`]);
    assert.deepEqual(shape(byRef), [`${E01} 1-2 none`]);
  });
  it('a full address of an abbreviated handler with another occurrence: not_found, its own occurrence a part', async () => {
    const { analyzer } = world();
    const other = at(
      PROGRAM,
      'PROG/PE',
      'AT ... VALUE ... P_A',
      'implementation',
      [],
      2,
    );
    const same = at(
      PROGRAM,
      'PROG/PE',
      'AT ... VALUE ... P_A',
      'implementation',
      [],
      1,
    );
    const result = await analyzer.part(
      PROG,
      [{ address: other }, { address: same }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      { code: 'not_found', target: { address: other } },
      `${PROGRAM} 30-31 none`,
    ]);
  });
});

describe('review: standalone resolve refusals', () => {
  it('an undecodable and a foreign ref, an informational match, a stale full address, two of one canonical address', async () => {
    const outline = await (async () => {
      const read = await world({
        groupIncludeOutline: identicalRuns(),
      }).analyzer.outline(FUGR, { version: 'active' });
      if (read.kind !== 'ok') throw new Error('no outline');
      return read.value;
    })();
    const { analyzer } = world({ groupIncludeOutline: identicalRuns() });
    const foreign = Buffer.from(
      JSON.stringify({
        v: 1,
        // Another group's module: no INCLUDE pulls it in (another group's
        // include is an include program the group may hold, since 0.2.1).
        address: at(
          '/sap/bc/adt/functions/groups/zother/fmodules/z_other/source/main',
          'FUGR/PU',
          'X',
          'implementation',
        ),
        link: 'x',
      }),
    ).toString('base64url');
    const stale = at(D01, 'FUGR/PU', 'FG_FORM', 'implementation');
    const result = await analyzer.resolve(
      FUGR,
      [
        { ref: '***' },
        { ref: foreign },
        { address: { type: 'FUGR/I', name: 'LZFGTOP' } },
        { address: stale },
        { address: { type: 'FUGR/PLM', name: 'RUN' } },
        { address: { type: 'FUGR/PU', name: 'FG_FORM' } },
      ],
      { version: 'active', outline },
    );
    const codes =
      result.kind === 'ok'
        ? result.value.map((each) =>
            each.kind === 'refusal' ? each.refusal.code : each.kind,
          )
        : result.kind;
    assert.deepEqual(codes, [
      'ref_invalid',
      'ref_invalid',
      'not_readable',
      'not_found',
      'duplicate_address',
      'ok',
    ]);
  });
});

describe('a local class’s definition: with the body first, then without (owner, variant A)', () => {
  it('a one-include program: the body answers CLASS … DEFINITION, one navigation', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [`${PROGRAM} 5-10 none`]);
    assert.deepEqual(
      connection.lines().filter((each) => each.includes('POST')),
      [NAV(1, link(PROGRAM, 'PROG/PL', 'LCL'))],
    );
  });
  it('definitions in an include of their own (SEWORKINGAREA): the body answers the implementation, the bare link the definition', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      FUGR,
      [{ address: { type: 'FUGR/PL', name: 'LCL_FG', side: 'definition' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [`${D01} 1-4 none`]);
    const navigations = connection.trace.filter((each) =>
      each.url.includes('FUGR%2FPL;'),
    );
    assert.deepEqual(
      navigations.map((each) => [
        each.envelope,
        each.body === undefined ? 'bare' : 'body',
      ]),
      [
        [1, 'body'],
        [2, 'bare'],
      ],
    );
  });
  it('neither answer at CLASS … DEFINITION: refused', async () => {
    const { analyzer } = world({
      moved: { 'FUGR/PL;name=LCL_FG': [P01, 1, 6] },
    });
    const result = await analyzer.part(
      FUGR,
      [
        { address: { type: 'FUGR/PL', name: 'LCL_FG', side: 'definition' } },
        { address: { type: 'FUGR/PU', name: 'FG_FORM' } },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      {
        code: 'start_mismatch',
        address: at(D01, 'FUGR/PL', 'LCL_FG', 'definition'),
        field: 'side',
        line: 1,
      },
      `${F01} 1-2 none`,
    ]);
  });
});

describe('a local class’s implementation: with the body first, then without (owner, variant A)', () => {
  it('a one-include program: the body answers the definition, the bare link the implementation', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      PROG,
      [{ address: { type: 'PROG/PL', name: 'LCL', side: 'implementation' } }],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [`${PROGRAM} 11-17 none`]);
    assert.deepEqual(
      connection.trace
        .filter((each) => each.url.includes('PROG%2FPL;'))
        .map((each) => [
          each.envelope,
          each.body === undefined ? 'bare' : 'body',
        ]),
      [
        [1, 'body'],
        [2, 'bare'],
      ],
    );
  });
  it('definitions in an include of their own: the body answers the implementation in …P01, one navigation', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.part(
      FUGR,
      [
        {
          address: { type: 'FUGR/PL', name: 'LCL_FG', side: 'implementation' },
        },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [`${P01} 1-4 none`]);
    assert.equal(
      connection.trace.filter((each) => each.url.includes('FUGR%2FPL;')).length,
      1,
    );
  });
  it('neither answer at CLASS … IMPLEMENTATION: refused', async () => {
    const { analyzer } = world({
      moved: { 'FUGR/PL;name=LCL_FG': [D01, 1, 6] },
    });
    const result = await analyzer.part(
      FUGR,
      [
        {
          address: { type: 'FUGR/PL', name: 'LCL_FG', side: 'implementation' },
        },
      ],
      { version: 'active' },
    );
    assert.deepEqual(shape(result), [
      {
        code: 'start_mismatch',
        address: at(D01, 'FUGR/PL', 'LCL_FG', 'implementation'),
        field: 'side',
        line: 1,
      },
    ]);
  });
});

describe('an outline’s elements carry everything they resolve by (third review of #343)', () => {
  it('a structured clone of the outline resolves a local method and an abbreviated handler the same way', async () => {
    const read = await world().analyzer.outline(FUGR, { version: 'active' });
    const program = await world().analyzer.outline(PROG, { version: 'active' });
    if (read.kind !== 'ok' || program.kind !== 'ok')
      return assert.fail('no outline');
    const run = { address: { type: 'FUGR/PLM', name: 'RUN' } };
    const asGiven = await world().analyzer.resolve(FUGR, [run], {
      version: 'active',
      outline: read.value,
    });
    const cloned = await world().analyzer.resolve(FUGR, [run], {
      version: 'active',
      outline: structuredClone(read.value),
    });
    assert.deepEqual(cloned, asGiven);
    assert.equal(cloned.kind === 'ok' && cloned.value[0]?.kind, 'ok');
    const abbreviated = {
      address: at(
        PROGRAM,
        'PROG/PE',
        'AT ... VALUE ... P_A',
        'implementation',
        [],
        1,
      ),
    };
    const viaClone = await world().analyzer.part(PROG, [abbreviated], {
      version: 'active',
      outline: structuredClone(program.value),
    });
    assert.deepEqual(shape(viaClone), [`${PROGRAM} 30-31 none`]);
  });
});
