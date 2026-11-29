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
  INCLUDE,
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
    assert.deepEqual(connection.lines(), [
      `GET ${PROGRAM}?version=active`,
      nav(`${PROGRAM}#type=PROG%2FPN;name=LIF`),
      nav(`${PROGRAM}#type=PROG%2FPL;name=LCL`),
      nav(`${PROGRAM}#type=PROG%2FPU;name=CALC`),
      nav(
        `${INCLUDE}?context=%2fsap%2fbc%2fadt%2fprograms%2fprograms%2fzprog#type=PROG%2FPU;name=INC_FORM`,
      ),
      nav(`${PROGRAM}#type=PROG%2FPM;name=USER_COMMAND`),
      nav(`${PROGRAM}#type=PROG%2FPLM;name=LCL${'%20'.repeat(27)}GO`),
      `GET ${INCLUDE}?version=active`,
    ]);
    assert.equal(connection.trace[2]?.body, fixture('zprog.abap.txt'));
    assert.equal(connection.trace[1]?.body, undefined);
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

  it('a local interface method alone: its interface navigated without a body, the method not, no address', async () => {
    const { answer, connection, elements } = await ask(PROG, (outline) =>
      kept(outline, 'DO'),
    );
    assert.deepEqual(entries(answer), [
      [0, 'definition', PROGRAM, 2, 4, 'none'],
    ]);
    assert.deepEqual(named(answer, elements), [['DO', 0, 'no address']]);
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

  it('a navigated PERFORM: start_mismatch, beside the elements that answer', async () => {
    const { answer } = await ask(
      PROG,
      (outline) => kept(outline, 'CALC', 'USER_COMMAND'),
      {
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
      [1, 'statement', PROGRAM, 32, 32, 'MODULE user_command INPUT.'],
    ]);
  });

  it('SAP refusing one navigation and one GET', async () => {
    const refused = await ask(
      PROG,
      (outline) => kept(outline, 'CALC', 'USER_COMMAND'),
      { navigation: ['name=CALC'] },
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
    const { answer } = await ask(PROG, (outline) => kept(outline, 'CALC'), {
      envelope: true,
    });
    assert.equal(answer.kind, 'sap');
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
  it('a form navigated into another include: start_mismatch include, no GET of that include', async () => {
    const other = '/sap/bc/adt/programs/includes/zother/source/main';
    const { answer, connection } = await ask(
      PROG,
      (outline) => kept(outline, 'CALC'),
      {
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
