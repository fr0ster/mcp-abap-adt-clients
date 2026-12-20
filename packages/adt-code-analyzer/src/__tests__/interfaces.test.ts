/**
 * `interfaces` over a recording connection (spec §4.2, "Per call"
 * `interfaces`): every row of its entry table, design §4.5's interfaces
 * sequence exactly, each refusal planted beside elements that answer.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdtCodeAnalyzer } from '../AdtCodeAnalyzer';
import type {
  InterfaceAnswer,
  Located,
  OutlineElement,
  SourceObject,
  SourceOutline,
} from '../types';
import { fixture } from './helpers/fixtures';
import {
  CLASS,
  CLASS_DEFINITIONS,
  CLASS_MAIN,
  D01,
  D02,
  INCLUDE,
  identicalRuns,
  P01,
  PROGRAM,
  type Refusals,
  twoRuns,
  world,
} from './helpers/scenarios';

const PROG: SourceObject = { type: 'PROG/P', name: 'ZPROG' };
const FUGR: SourceObject = { type: 'FUGR/F', name: 'ZFG' };
const CLAS: SourceObject = { type: 'CLAS/OC', name: 'ZMCP_D1_276D_CL' };

async function outlineOf(
  object: SourceObject,
  refusals: Refusals = {},
): Promise<SourceOutline> {
  const outline = await world(refusals).analyzer.outline(object, {
    version: 'active',
  });
  if (outline.kind !== 'ok') throw new Error('no outline');
  return outline.value;
}

/** The kept elements: those the filter names, as the outline answered them. */
function kept(outline: SourceOutline, ...names: string[]): OutlineElement[] {
  return outline.elements.filter((element) => names.includes(element.name));
}

async function ask(
  object: SourceObject,
  pick: (outline: SourceOutline) => OutlineElement[],
  refusals: Refusals = {},
) {
  const outline = await outlineOf(object, refusals);
  const elements = pick(outline);
  const {
    connection,
    analyzer,
  }: {
    connection: ReturnType<typeof world>['connection'];
    analyzer: AdtCodeAnalyzer;
  } = world(refusals);
  const answer = await analyzer.interfaces(object, elements, {
    version: 'active',
    outline,
  });
  return { answer, connection, elements };
}

/** Each entry in words: a statement's text, a definition's include and lines, or the refusal. */
function entries(answer: Located<InterfaceAnswer>) {
  if (answer.kind !== 'ok') return answer.kind;
  return answer.value.entries.map(({ id, interface: entry }) => {
    if (entry.kind === 'sap') return [id, 'sap'];
    if (entry.kind === 'refusal') {
      const { message: _message, ...payload } = entry.refusal;
      return [id, payload];
    }
    const value = entry.value;
    return value.kind === 'statement'
      ? [
          id,
          'statement',
          value.include,
          value.firstLine,
          value.lastLine,
          value.text,
        ]
      : [
          id,
          'definition',
          value.part.include,
          value.part.firstLine,
          value.part.lastLine,
          value.part.shares,
        ];
  });
}
/** Each asked element: its name, its entry, its address's include or refusal. */
function named(
  answer: Located<InterfaceAnswer>,
  elements: readonly OutlineElement[],
) {
  if (answer.kind !== 'ok') return answer.kind;
  return answer.value.elements.map(({ index, entry, address }) => [
    elements[index]?.name,
    entry,
    address === undefined
      ? 'no address'
      : address.kind === 'ok'
        ? address.value.address.include
        : address.kind === 'refusal'
          ? address.refusal.code
          : 'sap',
  ]);
}

describe('interfaces: a program', () => {
  it('every row, each text once, by design §4.5’s sequence', async () => {
    const { answer, connection, elements } = await ask(PROG, (outline) => [
      ...outline.elements,
    ]);
    assert.deepEqual(entries(answer), [
      [0, 'definition', PROGRAM, 2, 4, 'none'],
      [1, 'definition', PROGRAM, 5, 10, 'none'],
      [
        2,
        'statement',
        PROGRAM,
        23,
        25,
        'FORM calc USING iv TYPE i " input\n* comment\n          CHANGING cv TYPE string.',
      ],
      [3, 'statement', INCLUDE, 1, 1, 'FORM inc_form.'],
      [4, 'statement', PROGRAM, 32, 32, 'MODULE user_command INPUT.'],
    ]);
    assert.deepEqual(named(answer, elements), [
      ['LIF', 0, PROGRAM],
      ['DO', 0, 'no address'],
      ['LCL', 1, PROGRAM],
      ['LCL', 1, PROGRAM],
      ['GO', 1, PROGRAM],
      ['CALC', 2, PROGRAM],
      ['INC_FORM', 3, INCLUDE],
      ['USER_COMMAND', 4, PROGRAM],
    ]);
    const nav = (link: string) =>
      `[1] POST /sap/bc/adt/navigation/target?uri=${link}`;
    // LIF, CALC, INC_FORM and USER_COMMAND by their statement: only the
    // local class and its method are navigated.
    assert.deepEqual(connection.lines(), [
      `GET ${PROGRAM}?version=active`,
      `GET ${INCLUDE}?version=active`,
      nav(`${PROGRAM}#type=PROG%2FPL;name=LCL`),
      nav(`${PROGRAM}#type=PROG%2FPLM;name=LCL${'%20'.repeat(27)}GO`),
    ]);
    assert.equal(connection.trace[2]?.body, fixture('zprog.abap.txt'));
    assert.equal(connection.trace[3]?.body, undefined);
  });

  it('a filter keeping one local method: its class’s definition, the method navigated for its canonical address', async () => {
    const { answer, connection, elements } = await ask(PROG, (outline) =>
      kept(outline, 'GO'),
    );
    assert.deepEqual(entries(answer), [
      [0, 'definition', PROGRAM, 5, 10, 'none'],
    ]);
    assert.deepEqual(named(answer, elements), [['GO', 0, PROGRAM]]);
    assert.equal(
      connection.lines().filter((each) => each.includes('POST')).length,
      2,
    );
  });

  it('a local interface method alone: its interface by its statement, the method not navigated, no address', async () => {
    const { answer, connection, elements } = await ask(PROG, (outline) =>
      kept(outline, 'DO'),
    );
    assert.deepEqual(entries(answer), [
      [0, 'definition', PROGRAM, 2, 4, 'none'],
    ]);
    assert.deepEqual(named(answer, elements), [['DO', 0, 'no address']]);
    assert.deepEqual(connection.lines(), [`GET ${PROGRAM}?version=active`]);
  });

  it('a local interface its include holds no statement of: navigated without a body', async () => {
    const text = fixture('zprog.abap.txt').replace(
      'INTERFACE lif.',
      'INTERFACE lif_2.',
    );
    const { answer, connection } = await ask(
      PROG,
      (outline) => kept(outline, 'DO'),
      {
        texts: { [PROGRAM]: text },
        moved: { 'PROG/PN;name=LIF': [PROGRAM, 2, 0] },
      },
    );
    assert.deepEqual(entries(answer), [
      [
        0,
        {
          code: 'start_mismatch',
          address: {
            include: PROGRAM,
            type: 'PROG/PN',
            name: 'LIF',
            scope: [],
            side: 'definition',
          },
          field: 'name',
          line: 2,
        },
      ],
    ]);
    assert.deepEqual(
      connection.lines().filter((each) => each.includes('POST')),
      [
        `[1] POST /sap/bc/adt/navigation/target?uri=${PROGRAM}#type=PROG%2FPN;name=LIF`,
      ],
    );
  });

  it('handlers and informational elements other than PNM only: zero requests', async () => {
    const { answer, connection } = await ask(PROG, (outline) =>
      outline.elements.filter(
        (element) =>
          element.type === 'PROG/PE' ||
          element.type === 'PROG/PD' ||
          element.type === 'PROG/PLE',
      ),
    );
    assert.deepEqual(entries(answer), []);
    assert.deepEqual(connection.lines(), []);
  });

  it('a form no statement locates, navigated to a PERFORM: start_mismatch, beside the elements that answer', async () => {
    const { answer } = await ask(
      PROG,
      (outline) => kept(outline, 'CALC', 'USER_COMMAND'),
      {
        // CALC inside a macro body: no statement at the top locates it.
        texts: {
          [PROGRAM]: fixture('zprog.abap.txt')
            .replace('\nFORM calc USING', '\nDEFINE m.\nFORM calc USING')
            .replace(
              "  cv = 'x.y'.\nENDFORM.",
              "  cv = 'x.y'.\nENDFORM.\nEND-OF-DEFINITION.",
            ),
        },
        moved: { 'PROG/PU;name=CALC': [PROGRAM, 20, 10] },
      },
    );
    assert.deepEqual(entries(answer), [
      [
        0,
        {
          code: 'start_mismatch',
          address: {
            include: PROGRAM,
            type: 'PROG/PU',
            name: 'CALC',
            scope: [],
            side: 'implementation',
          },
          field: 'type',
          line: 20,
        },
      ],
      [1, 'statement', PROGRAM, 34, 34, 'MODULE user_command INPUT.'],
    ]);
  });

  it('SAP refusing one navigation and one GET', async () => {
    const refused = await ask(
      PROG,
      (outline) => kept(outline, 'CALC', 'USER_COMMAND'),
      {
        texts: {
          [PROGRAM]: fixture('zprog.abap.txt').replace(
            '\nFORM calc USING',
            '\nFORM calc_2 USING',
          ),
        },
        navigation: ['name=CALC'],
      },
    );
    assert.deepEqual(entries(refused.answer).slice(0, 1), [[0, 'sap']]);
    const unread = await ask(
      PROG,
      (outline) => kept(outline, 'INC_FORM', 'CALC'),
      { source: [INCLUDE] },
    );
    assert.deepEqual(entries(unread.answer)[1], [1, 'sap']);
  });

  it('every element of an unlexable include refused unlexable', async () => {
    const { answer } = await ask(PROG, (outline) => kept(outline, 'INC_FORM'), {
      texts: { [INCLUDE]: "FORM inc_form.\nWRITE 'x.\nENDFORM.\n" },
    });
    assert.deepEqual(entries(answer), [
      [0, { code: 'unlexable', include: INCLUDE, line: 2 }],
    ]);
  });

  it('the envelope refused: the call’s answer', async () => {
    const { answer } = await ask(PROG, (outline) => kept(outline, 'LCL'), {
      envelope: true,
    });
    assert.equal(answer.kind, 'sap');
  });

  it('a form located by its statement: no envelope to refuse', async () => {
    const { answer, connection } = await ask(
      PROG,
      (outline) => kept(outline, 'CALC'),
      { envelope: true },
    );
    assert.equal(entries(answer)[0]?.[1], 'statement');
    assert.deepEqual(connection.lines(), [`GET ${PROGRAM}?version=active`]);
  });
});

describe('interfaces: a function group', () => {
  it('a local method named canonical by its navigation (…P01); its class’s definition read from …D01', async () => {
    const { answer, connection, elements } = await ask(FUGR, (outline) =>
      kept(outline, 'RUN', 'FG_FORM'),
    );
    assert.deepEqual(named(answer, elements), [
      ['RUN', 0, P01],
      [
        'FG_FORM',
        1,
        '/sap/bc/adt/functions/groups/zfg/includes/lzfgf01/source/main',
      ],
    ]);
    assert.deepEqual(entries(answer)[0], [0, 'definition', D01, 1, 4, 'none']);
    assert.equal(connection.lines()[0], `GET ${D01}?version=active`);
  });
});

describe('interfaces: duplicates and moves', () => {
  it('a kept local method whose filtered-out sibling SAP places at its canonical address: duplicate_address, the sibling navigated', async () => {
    const { answer, connection, elements } = await ask(
      FUGR,
      (outline) => kept(outline, 'RUN').slice(0, 1),
      { groupIncludeOutline: twoRuns() },
    );
    assert.deepEqual(named(answer, elements), [
      ['RUN', 0, 'duplicate_address'],
    ]);
    assert.equal(
      connection.lines().filter((each) => each.includes('FUGR%2FPLM')).length,
      2,
    );
  });
  it('a form its include holds no statement of, navigated into another include: start_mismatch include, no GET of that include', async () => {
    const other = '/sap/bc/adt/programs/includes/zother/source/main';
    const { answer, connection } = await ask(
      PROG,
      (outline) => kept(outline, 'CALC'),
      {
        texts: {
          [PROGRAM]: fixture('zprog.abap.txt').replace(
            '\nFORM calc USING',
            '\nFORM calc_2 USING',
          ),
        },
        moved: { 'PROG/PU;name=CALC': [other, 4, 5] },
      },
    );
    assert.deepEqual(entries(answer), [
      [
        0,
        {
          code: 'start_mismatch',
          address: {
            include: PROGRAM,
            type: 'PROG/PU',
            name: 'CALC',
            scope: [],
            side: 'implementation',
          },
          field: 'include',
          line: 4,
          answered_include: other,
        },
      ],
    ]);
    assert.equal(
      connection
        .lines()
        .some((each) => each.includes('zother/source/main?version')),
      false,
    );
  });
});

describe('review: interfaces refusals through the call', () => {
  const calc = {
    include: PROGRAM,
    type: 'PROG/PU',
    name: 'CALC',
    scope: [],
    side: 'implementation' as const,
  };
  const lcl = {
    include: PROGRAM,
    type: 'PROG/PL',
    name: 'LCL',
    scope: [],
    side: 'definition' as const,
  };
  const lif = {
    include: PROGRAM,
    type: 'PROG/PN',
    name: 'LIF',
    scope: [],
    side: 'definition' as const,
  };
  const base = fixture('zprog.abap.txt');
  it('bad_nesting, unbalanced, no_end and inside_macro of a definition', async () => {
    const nested = await ask(PROG, (outline) => kept(outline, 'LIF'), {
      texts: {
        [PROGRAM]: base.replace('  METHODS do.', '  METHODS do.\nFORM inner.'),
      },
    });
    assert.deepEqual(entries(nested.answer), [
      [0, { code: 'bad_nesting', address: lif, line: 4, statement: 'FORM' }],
    ]);
    const unbalanced = await ask(PROG, (outline) => kept(outline, 'LIF'), {
      texts: {
        [PROGRAM]: base.replace('  METHODS do.', '  METHODS do.\nENDFORM.'),
      },
    });
    assert.deepEqual(entries(unbalanced.answer), [
      [0, { code: 'unbalanced', address: lif, line: 4, terminator: 'ENDFORM' }],
    ]);
    const open = await ask(PROG, (outline) => kept(outline, 'LCL'), {
      texts: {
        [PROGRAM]: base.replace(
          '    EVENTS clicked.\nENDCLASS.',
          '    EVENTS clicked.',
        ),
      },
    });
    assert.deepEqual(entries(open.answer)[0], [
      0,
      { code: 'bad_nesting', address: lcl, line: 10, statement: 'CLASS' },
    ]);
    const macro = await ask(PROG, (outline) => kept(outline, 'CALC'), {
      moved: { 'PROG/PU;name=CALC': [PROGRAM, 24, 5] },
      texts: {
        [PROGRAM]: base
          .replace('\nFORM calc USING', '\nDEFINE m.\nFORM calc USING')
          .replace(
            "  cv = 'x.y'.\nENDFORM.",
            "  cv = 'x.y'.\nENDFORM.\nEND-OF-DEFINITION.",
          ),
      },
    });
    assert.deepEqual(entries(macro.answer), [
      [0, { code: 'inside_macro', address: calc, line: 24 }],
    ]);
  });
  it('no_end of a local interface left open at the include end', async () => {
    const { answer } = await ask(PROG, (outline) => kept(outline, 'LIF'), {
      texts: { [PROGRAM]: 'REPORT zprog.\nINTERFACE lif.\n  METHODS do.\n' },
    });
    assert.deepEqual(entries(answer), [[0, { code: 'no_end', address: lif }]]);
  });
  it('end_mismatch of a class method’s declaration', async () => {
    const { answer } = await ask(
      CLAS,
      (outline) => kept(outline, 'PRIV').slice(0, 1),
      {
        texts: {
          [CLASS_MAIN]: fixture('zcl_main.abap.txt').replace(
            '    METHODS priv IMPORTING iv TYPE i.',
            '    METHODS priv\n      IMPORTING iv TYPE i.',
          ),
        },
      },
    );
    assert.deepEqual(entries(answer), [
      [
        0,
        {
          code: 'end_mismatch',
          address: {
            include: CLASS_MAIN,
            type: 'CLAS/OM',
            name: 'PRIV',
            scope: ['ZMCP_D1_276D_CL'],
            side: 'definition',
          },
          sap_end_line: 6,
          derived_end_line: 7,
        },
      ],
    ]);
  });
  it('include_unknown: a form whose include has no shape this analyzer reads', async () => {
    const odd = '/sap/bc/adt/other/odd/source/main';
    const programOutline = fixture('program-outline.xml').replace(
      '<abapsource:objectStructureElement adtcore:name="USER_COMMAND"',
      `<abapsource:objectStructureElement adtcore:name="ODD" adtcore:type="PROG/PU"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${odd}#type=PROG%2FPU;name=ODD"/></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="USER_COMMAND"`,
    );
    const { answer } = await ask(
      PROG,
      (outline) => kept(outline, 'ODD', 'CALC'),
      { programOutline },
    );
    assert.deepEqual(entries(answer)[1], [
      1,
      { code: 'include_unknown', include: odd },
    ]);
    assert.equal(entries(answer)[0]?.[1], 'statement');
  });
  it('two identical provisional entries: both duplicate_address', async () => {
    const { answer, elements } = await ask(
      FUGR,
      (outline) => kept(outline, 'RUN'),
      { groupIncludeOutline: identicalRuns() },
    );
    assert.deepEqual(named(answer, elements), [
      ['RUN', 0, 'duplicate_address'],
      ['RUN', 0, 'duplicate_address'],
    ]);
  });
});

describe('interfaces: a definition SAP answers in another include', () => {
  it('the entry’s part and its address name the include SAP answered', async () => {
    const { answer } = await ask(FUGR, (outline) => kept(outline, 'RUN'), {
      movedWithBody: { 'FUGR/PL;name=LCL_FG': [P01, 1, 6] },
      moved: { 'FUGR/PL;name=LCL_FG': [D02, 1, 6] },
    });
    assert.equal(answer.kind, 'ok');
    const [entry] = answer.kind === 'ok' ? answer.value.entries : [];
    const value =
      entry?.interface.kind === 'ok' ? entry.interface.value : undefined;
    assert.equal(value?.kind === 'definition' && value.part.include, D02);
    assert.equal(
      value?.kind === 'definition' && value.part.address.include,
      D02,
    );
  });
});

describe('interfaces: a class', () => {
  it('methods’ declarations, one GET per include, no navigation; a local class’s method names its class’s entry', async () => {
    const { answer, connection, elements } = await ask(CLAS, (outline) =>
      kept(outline, 'PUB', 'PRIV', 'HELP', 'LCL_HELPER'),
    );
    assert.deepEqual(entries(answer), [
      [0, 'definition', CLASS_MAIN, 3, 3, 'none'],
      [1, 'definition', CLASS_MAIN, 6, 6, 'none'],
      [2, 'definition', CLASS_DEFINITIONS, 3, 6, 'none'],
    ]);
    assert.deepEqual(named(answer, elements), [
      ['PUB', 0, CLASS_MAIN],
      ['PUB', 0, CLASS_MAIN],
      ['PRIV', 1, CLASS_MAIN],
      ['PRIV', 1, CLASS_MAIN],
      ['LCL_HELPER', 2, CLASS_DEFINITIONS],
      ['LCL_HELPER', 2, `${CLASS}/includes/implementations`],
      ['HELP', 2, CLASS_DEFINITIONS],
      ['HELP', 2, `${CLASS}/includes/implementations`],
    ]);
    assert.deepEqual(connection.lines(), [
      `GET ${CLASS_MAIN}?version=active`,
      `GET ${CLASS_DEFINITIONS}?version=active`,
    ]);
  });
});
