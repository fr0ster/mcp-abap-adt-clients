/**
 * Declaration blocks (`BEGIN OF <name>` … `END OF <name>`): a declaration
 * whose part opens one ends at the period that closes the matching
 * `END OF <name>`, for `TYPES`, `DATA`, `CONSTANTS`, `STATICS` and
 * `CLASS-DATA`, nested, chained, with `INCLUDE TYPE | STRUCTURE` inside, and
 * the `ENUM` and `MESH` forms of `TYPES` (ABAP keyword documentation,
 * `ABAPTYPES_ENUM`, `ABAPTYPES_MESH`). A mismatched name or an `END OF`
 * without its `BEGIN OF` is `unbalanced`; a block with no `END OF` is
 * `no_end`.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { locate } from '../scanner/locate';
import type { FullAddress, LocatedBlock } from '../types';

const MAIN = '/sap/bc/adt/oo/classes/zcl_a/source/main';

function located(result: LocatedBlock) {
  if (result.kind === 'ok')
    return `${result.firstLine}-${result.lastLine} ${result.shares}`;
  const { code, message: _message, ...payload } = result.refusal;
  return { code, ...payload };
}

/** The declarations inside a class definition: the first one is at line 3. */
function inClass(...declarations: string[]): string {
  return [
    'CLASS zcl_a DEFINITION PUBLIC.',
    '  PUBLIC SECTION.',
    ...declarations,
    'ENDCLASS.',
  ].join('\n');
}

const element = (type: string, name: string): FullAddress => ({
  include: MAIN,
  type,
  name,
  scope: ['ZCL_A'],
  side: 'definition',
});
const type = (name: string) => element('CLAS/OT', name);
const attribute = (name: string) => element('CLAS/OA', name);
/** A positioned code outside the known table: any declaration statement. */
const declaration = (name: string) => element('CLAS/OX', name);
const START = { line: 3, column: 4 };

describe('a declaration block runs to the period of its END OF', () => {
  it('TYPES as separate statements, SAP’s end on the END OF accepted', () => {
    const text = inClass(
      '    TYPES BEGIN OF ty.',
      '    TYPES f TYPE i.',
      '    TYPES END OF ty.',
    );
    assert.equal(located(locate(text, START, type('TY'))), '3-5 none');
    assert.equal(
      located(locate(text, START, type('TY'), { line: 5, column: 19 })),
      '3-5 none',
    );
  });
  it('SAP’s end on another line is end_mismatch against the END OF', () => {
    const text = inClass(
      '    TYPES BEGIN OF ty.',
      '    TYPES f TYPE i.',
      '    TYPES END OF ty.',
    );
    assert.deepEqual(
      located(locate(text, START, type('TY'), { line: 3, column: 21 })),
      {
        code: 'end_mismatch',
        address: type('TY'),
        sap_end_line: 3,
        derived_end_line: 5,
      },
    );
  });
  it('DATA, CONSTANTS and CLASS-DATA', () => {
    for (const keyword of ['DATA', 'CONSTANTS', 'CLASS-DATA']) {
      const text = inClass(
        `    ${keyword} BEGIN OF s.`,
        `    ${keyword} f TYPE i VALUE 1.`,
        `    ${keyword} END OF s.`,
      );
      assert.equal(
        located(locate(text, START, attribute('S'))),
        '3-5 none',
        keyword,
      );
    }
  });
  it('STATICS', () => {
    const text = inClass(
      '    STATICS BEGIN OF s.',
      '    STATICS f TYPE i.',
      '    STATICS END OF s.',
    );
    assert.equal(located(locate(text, START, declaration('S'))), '3-5 none');
  });
  it('nested blocks close the outer one at its own END OF', () => {
    const text = inClass(
      '    TYPES BEGIN OF a.', //  3
      '    TYPES BEGIN OF b.', //  4
      '    TYPES f TYPE i.', //    5
      '    TYPES END OF b.', //    6
      '    TYPES g TYPE i.', //    7
      '    TYPES END OF a.', //    8
      '    TYPES other TYPE i.', //9
    );
    assert.equal(located(locate(text, START, type('A'))), '3-8 none');
  });
  it('the chained form in one statement', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,',
      '             f TYPE i,',
      '           END OF a.',
    );
    assert.equal(located(locate(text, START, type('A'))), '3-5 none');
  });
  it('INCLUDE TYPE and INCLUDE STRUCTURE inside, and a nested chain', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,', //               3
      '             f TYPE i.', //               4
      '    INCLUDE TYPE s.', //                  5
      '    INCLUDE STRUCTURE s2 AS x.', //       6
      '    TYPES: BEGIN OF b, g TYPE i, END OF b,', // 7
      '           END OF a.', //                 8
    );
    assert.equal(located(locate(text, START, type('A'))), '3-8 none');
  });
});

describe('a block that shares its statement with other chain items', () => {
  it('the period of END OF after other chain items, on the next line', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,',
      '             f TYPE i,',
      '           END OF a,',
      '           other TYPE i.',
    );
    assert.equal(located(locate(text, START, type('A'))), '3-5 statement');
    assert.equal(
      located(locate(text, START, type('A'), { line: 5, column: 19 })),
      '3-5 statement',
    );
  });
  it('the period of END OF after other chain items on its own line', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,',
      '           END OF a, other TYPE i.',
    );
    assert.equal(located(locate(text, START, type('A'))), '3-4 statement');
  });
  it('a chain item before BEGIN OF', () => {
    const text = inClass(
      '    TYPES: other TYPE i,',
      '           BEGIN OF a,',
      '             f TYPE i,',
      '           END OF a.',
    );
    assert.equal(located(locate(text, START, type('A'))), '3-6 statement');
  });
});

describe('ENUM and MESH (ABAPTYPES_ENUM, ABAPTYPES_MESH)', () => {
  it('TYPES BEGIN OF ENUM … END OF ENUM, separate and chained', () => {
    const separate = inClass(
      '    TYPES BEGIN OF ENUM e STRUCTURE s BASE TYPE i.',
      '    TYPES v1 VALUE IS INITIAL.',
      '    TYPES END OF ENUM e STRUCTURE s.',
    );
    assert.equal(located(locate(separate, START, type('E'))), '3-5 none');
    const chained = inClass(
      '    TYPES: BEGIN OF ENUM e,',
      '             v1, v2,',
      '           END OF ENUM e.',
    );
    assert.equal(located(locate(chained, START, type('E'))), '3-5 none');
  });
  it('TYPES BEGIN OF MESH … END OF MESH', () => {
    const text = inClass(
      '    TYPES BEGIN OF MESH m.',
      '    TYPES n TYPE t_itab.',
      '    TYPES END OF MESH m.',
    );
    assert.equal(located(locate(text, START, type('M'))), '3-5 none');
  });
  it('a structure named ENUM is a structure', () => {
    const text = inClass(
      '    TYPES BEGIN OF enum.',
      '    TYPES f TYPE i.',
      '    TYPES END OF enum.',
    );
    assert.equal(located(locate(text, START, type('ENUM'))), '3-5 none');
  });
  it('END OF <name> does not close BEGIN OF ENUM <name>', () => {
    const text = inClass(
      '    TYPES BEGIN OF ENUM e.',
      '    TYPES v1.',
      '    TYPES END OF e.',
    );
    assert.deepEqual(located(locate(text, START, type('E'))), {
      code: 'unbalanced',
      address: type('E'),
      line: 5,
      terminator: 'END OF',
    });
  });
});

describe('ENUM and MESH close only with their own qualifier', () => {
  const refused = (name: string, line: number) => ({
    code: 'unbalanced',
    address: type(name),
    line,
    terminator: 'END OF',
  });
  it('END OF <name> does not close BEGIN OF MESH <name>', () => {
    const text = inClass(
      '    TYPES BEGIN OF MESH m.',
      '    TYPES n TYPE t_itab.',
      '    TYPES END OF m.',
    );
    assert.deepEqual(located(locate(text, START, type('M'))), refused('M', 5));
  });
  it('END OF MESH <name> does not close BEGIN OF ENUM <name>', () => {
    const text = inClass(
      '    TYPES BEGIN OF ENUM e.',
      '    TYPES v1.',
      '    TYPES END OF MESH e.',
    );
    assert.deepEqual(located(locate(text, START, type('E'))), refused('E', 5));
  });
  it('END OF ENUM <name> does not close BEGIN OF MESH <name>', () => {
    const text = inClass(
      '    TYPES BEGIN OF MESH m.',
      '    TYPES n TYPE t_itab.',
      '    TYPES END OF ENUM m.',
    );
    assert.deepEqual(located(locate(text, START, type('M'))), refused('M', 5));
  });
});

describe('only the five declaration keywords open a block', () => {
  for (const keyword of ['METHODS', 'EVENTS', 'ALIASES', 'INTERFACES']) {
    it(`${keyword} BEGIN OF <name> is no block`, () => {
      const text = inClass(
        `    ${keyword} BEGIN OF a.`,
        `    ${keyword} END OF a.`,
      );
      assert.deepEqual(located(locate(text, START, declaration('A'))), {
        code: 'start_mismatch',
        address: declaration('A'),
        field: 'name',
        line: 3,
      });
    });
    it(`${keyword} END OF <name> is no stray END OF`, () => {
      const text = inClass(`    ${keyword} END OF a.`);
      assert.deepEqual(located(locate(text, START, declaration('A'))), {
        code: 'start_mismatch',
        address: declaration('A'),
        field: 'name',
        line: 3,
      });
    });
  }
});

describe('refused', () => {
  it('a stray END OF after the block closes, in the same chain', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,', //  3
      '             f TYPE i,', //  4
      '           END OF a,', //    5
      '           END OF b.', //    6
    );
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'unbalanced',
      address: type('A'),
      line: 6,
      terminator: 'END OF',
    });
  });
  it('an END OF before the block in its chain must name the block it closes', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,', //  3
      '           END OF z,', //    4
      '           BEGIN OF b,', //  5
      '             x TYPE i,', //  6
      '           END OF b.', //    7
    );
    assert.deepEqual(located(locate(text, START, type('B'))), {
      code: 'unbalanced',
      address: type('B'),
      line: 4,
      terminator: 'END OF',
    });
  });
  it('the END OF of an enclosing block must name it', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,', //  3
      '             BEGIN OF b,', // 4
      '               x TYPE i,', // 5
      '             END OF b,', //  6
      '           END OF z.', //    7
    );
    assert.deepEqual(located(locate(text, START, type('B'))), {
      code: 'unbalanced',
      address: type('B'),
      line: 7,
      terminator: 'END OF',
    });
  });
  it('the END OF of a block opened before it in the same chain is no stray', () => {
    const text = inClass(
      '    TYPES: BEGIN OF x,', //  3
      '             BEGIN OF a,', // 4
      '               f TYPE i,', // 5
      '             END OF a,', //  6
      '           END OF x.', //    7
    );
    assert.equal(located(locate(text, START, type('A'))), '3-6 statement');
  });
  it('a mismatched name is unbalanced at its END OF', () => {
    const text = inClass(
      '    TYPES BEGIN OF a.',
      '    TYPES f TYPE i.',
      '    TYPES END OF b.',
    );
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'unbalanced',
      address: type('A'),
      line: 5,
      terminator: 'END OF',
    });
  });
  it('a mismatched nested name is unbalanced', () => {
    const text = inClass(
      '    TYPES: BEGIN OF a,',
      '             BEGIN OF b,',
      '             END OF a,',
      '           END OF b.',
    );
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'unbalanced',
      address: type('A'),
      line: 5,
      terminator: 'END OF',
    });
  });
  it('an END OF without its BEGIN OF is unbalanced', () => {
    const text = inClass('    TYPES f TYPE i.', '    TYPES END OF ty.');
    assert.deepEqual(
      located(locate(text, { line: 4, column: 4 }, type('TY'))),
      {
        code: 'unbalanced',
        address: type('TY'),
        line: 4,
        terminator: 'END OF',
      },
    );
  });
  it('a missing END OF is no_end, at ENDCLASS', () => {
    const text = inClass('    TYPES BEGIN OF a.', '    TYPES f TYPE i.');
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'no_end',
      address: type('A'),
    });
  });
  it('a missing END OF is no_end, at another declaration statement', () => {
    const text = inClass(
      '    TYPES BEGIN OF a.',
      '    TYPES f TYPE i.',
      '    METHODS m.',
      '    TYPES END OF a.',
    );
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'no_end',
      address: type('A'),
    });
  });
  it('a missing END OF is no_end in a chain', () => {
    const text = inClass('    TYPES: BEGIN OF a, f TYPE i.');
    assert.deepEqual(located(locate(text, START, type('A'))), {
      code: 'no_end',
      address: type('A'),
    });
  });
});

describe('the words count only as words', () => {
  it('in comments and string literals they end nothing', () => {
    const text = inClass(
      '    CONSTANTS BEGIN OF c.', //                              3
      '* CONSTANTS END OF c.', //                                  4
      '    CONSTANTS x TYPE string VALUE `END OF c`. " END OF c', // 5
      "    CONSTANTS y TYPE c LENGTH 8 VALUE 'END OF c'.", //      6
      '    CONSTANTS z TYPE string VALUE |END OF c|.', //          7
      '    CONSTANTS END OF c.', //                                8
    );
    assert.equal(located(locate(text, START, attribute('C'))), '3-8 none');
  });
  it('a literal holding BEGIN OF opens nothing', () => {
    const text = inClass(
      '    CONSTANTS BEGIN OF c.',
      "    CONSTANTS x TYPE c LENGTH 10 VALUE 'BEGIN OF d'.",
      '    CONSTANTS END OF c.',
    );
    assert.equal(located(locate(text, START, attribute('C'))), '3-5 none');
  });
  it('tabs and line breaks separate the words', () => {
    const tabs = inClass(
      '\tTYPES\tBEGIN\tOF\tty.',
      '\tTYPES\tf\tTYPE\ti.',
      '\tTYPES\tEND\tOF\tty.',
    );
    assert.equal(
      located(locate(tabs, { line: 3, column: 1 }, type('TY'))),
      '3-5 none',
    );
    const breaks = inClass(
      '    TYPES BEGIN', //  3
      '      OF ty.', //     4
      '    TYPES f TYPE i.', // 5
      '    TYPES END', //    6
      '      OF', //         7
      '      ty.', //        8
    );
    assert.equal(located(locate(breaks, START, type('TY'))), '3-8 none');
    assert.equal(
      located(locate(breaks, START, type('TY'), { line: 8, column: 8 })),
      '3-8 none',
    );
  });
});
