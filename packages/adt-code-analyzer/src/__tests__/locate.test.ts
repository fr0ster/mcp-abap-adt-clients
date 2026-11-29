/**
 * `locate` (spec §4.2: "Identity", "Derived end", "Boundary"): each address
 * field changed alone, the derived end against SAP's, and whether a part's
 * whole lines hold it alone.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { locate } from '../scanner/locate';
import type { FullAddress, LocatedBlock } from '../types';

const MAIN = '/sap/bc/adt/oo/classes/zcl_a/source/main';
const PROGRAM = '/sap/bc/adt/programs/programs/zp/source/main';
const lines = (...text: string[]) => text.join('\n');

function located(result: LocatedBlock) {
  if (result.kind === 'ok')
    return `${result.firstLine}-${result.lastLine} ${result.shares}`;
  const { code, message: _message, ...payload } = result.refusal;
  return { code, ...payload };
}

const CLASS = lines(
  'CLASS zcl_a DEFINITION PUBLIC.', //  1
  '  PUBLIC SECTION.', //               2
  '    "! Documentation of pub', //     3
  '    METHODS pub IMPORTING x TYPE i.', // 4
  '    METHODS: a, b.', //              5
  '    TYPES BEGIN OF ty.', //          6
  '    TYPES f TYPE i.', //             7
  '    TYPES END OF ty.', //            8
  'ENDCLASS.', //                       9
  'CLASS zcl_a IMPLEMENTATION.', //     10
  '  METHOD pub.', //                   11
  '    WRITE x.', //                    12
  '  ENDMETHOD.', //                    13
  '  METHOD a.', //                     14
  '  ENDMETHOD. METHOD b.', //          15
  '  ENDMETHOD. " done ##NEEDED', //    16
  'ENDCLASS.', //                       17
);
const method = (name: string, side: FullAddress['side']): FullAddress => ({
  include: MAIN,
  type: 'CLAS/OM',
  name,
  scope: ['ZCL_A'],
  side,
});

describe('a class on SAP’s positions', () => {
  it('a method implementation, its end derived and equal to SAP’s', () => {
    assert.equal(
      located(
        locate(
          CLASS,
          { line: 11, column: 2 },
          method('PUB', 'implementation'),
          { line: 13, column: 11 },
        ),
      ),
      '11-13 none',
    );
  });
  it('a declaration leaves the ABAP Doc above it out', () => {
    assert.equal(
      located(
        locate(CLASS, { line: 4, column: 4 }, method('PUB', 'definition'), {
          line: 4,
          column: 34,
        }),
      ),
      '4-4 none',
    );
  });
  it('the class’s own definition and implementation', () => {
    const own = (side: FullAddress['side']): FullAddress => ({
      include: MAIN,
      type: 'CLAS/OC',
      name: 'ZCL_A',
      scope: [],
      side,
    });
    assert.equal(
      located(
        locate(CLASS, { line: 1, column: 0 }, own('definition'), {
          line: 9,
          column: 8,
        }),
      ),
      '1-9 none',
    );
    assert.equal(
      located(
        locate(CLASS, { line: 10, column: 0 }, own('implementation'), {
          line: 17,
          column: 8,
        }),
      ),
      '10-17 none',
    );
  });
});

describe('identity: each field changed alone is start_mismatch with that field', () => {
  const start = { line: 11, column: 2 };
  it('type', () => {
    assert.deepEqual(
      located(
        locate(CLASS, start, {
          ...method('PUB', 'implementation'),
          type: 'CLAS/OC',
        }),
      ),
      {
        code: 'start_mismatch',
        address: { ...method('PUB', 'implementation'), type: 'CLAS/OC' },
        field: 'type',
        line: 11,
      },
    );
  });
  it('side: a start on the METHODS declaration while implementation is asked, and the reverse', () => {
    assert.deepEqual(
      located(
        locate(CLASS, { line: 4, column: 4 }, method('PUB', 'implementation')),
      ),
      {
        code: 'start_mismatch',
        address: method('PUB', 'implementation'),
        field: 'side',
        line: 4,
      },
    );
    assert.deepEqual(
      located(locate(CLASS, start, method('PUB', 'definition'))),
      {
        code: 'start_mismatch',
        address: method('PUB', 'definition'),
        field: 'side',
        line: 11,
      },
    );
  });
  it('name', () => {
    assert.deepEqual(
      located(locate(CLASS, start, method('A', 'implementation'))),
      {
        code: 'start_mismatch',
        address: method('A', 'implementation'),
        field: 'name',
        line: 11,
      },
    );
  });
  it('name, on a declaration', () => {
    assert.deepEqual(
      located(locate(CLASS, { line: 4, column: 4 }, method('A', 'definition'))),
      {
        code: 'start_mismatch',
        address: method('A', 'definition'),
        field: 'name',
        line: 4,
      },
    );
  });
  it('scope: a stale position on a same-named method of another local class', () => {
    const text = lines(
      'CLASS lcl_one IMPLEMENTATION.',
      '  METHOD run.',
      '  ENDMETHOD.',
      'ENDCLASS.',
      'CLASS lcl_two IMPLEMENTATION.',
      '  METHOD run.',
      '  ENDMETHOD.',
      'ENDCLASS.',
    );
    const address: FullAddress = {
      include: PROGRAM,
      type: 'PROG/PLM',
      name: 'RUN',
      scope: ['LCL_TWO'],
      side: 'implementation',
    };
    assert.equal(
      located(locate(text, { line: 6, column: 9 }, address)),
      '6-7 none',
    );
    assert.deepEqual(located(locate(text, { line: 2, column: 9 }, address)), {
      code: 'start_mismatch',
      address,
      field: 'scope',
      line: 2,
    });
  });
  it('a start on no statement', () => {
    assert.deepEqual(
      located(
        locate(
          'FORM f.\nENDFORM.\n\n',
          { line: 3, column: 0 },
          {
            include: PROGRAM,
            type: 'PROG/PU',
            name: 'F',
            scope: [],
            side: 'implementation',
          },
        ),
      ),
      {
        code: 'start_mismatch',
        address: {
          include: PROGRAM,
          type: 'PROG/PU',
          name: 'F',
          scope: [],
          side: 'implementation',
        },
        field: 'type',
        line: 3,
      },
    );
  });
});

describe('identity tells declaration kinds apart', () => {
  it('an attribute’s address on a TYPES statement, a type’s on DATA, an event’s on METHODS: start_mismatch type', () => {
    const text = lines(
      'CLASS zcl_a DEFINITION PUBLIC.',
      '  PUBLIC SECTION.',
      '    TYPES x TYPE i.',
      '    DATA y TYPE i.',
      '    METHODS z.',
      'ENDCLASS.',
    );
    const of = (type: string, name: string): FullAddress => ({
      include: MAIN,
      type,
      name,
      scope: ['ZCL_A'],
      side: 'definition',
    });
    assert.deepEqual(
      located(locate(text, { line: 3, column: 4 }, of('CLAS/OA', 'X'))),
      {
        code: 'start_mismatch',
        address: of('CLAS/OA', 'X'),
        field: 'type',
        line: 3,
      },
    );
    assert.deepEqual(
      located(locate(text, { line: 4, column: 4 }, of('CLAS/OT', 'Y'))),
      {
        code: 'start_mismatch',
        address: of('CLAS/OT', 'Y'),
        field: 'type',
        line: 4,
      },
    );
    assert.deepEqual(
      located(locate(text, { line: 5, column: 4 }, of('CLAS/OE', 'Z'))),
      {
        code: 'start_mismatch',
        address: of('CLAS/OE', 'Z'),
        field: 'type',
        line: 5,
      },
    );
    assert.equal(
      located(locate(text, { line: 3, column: 4 }, of('CLAS/OT', 'X'))),
      '3-3 none',
    );
    assert.equal(
      located(locate(text, { line: 4, column: 4 }, of('CLAS/OA', 'Y'))),
      '4-4 none',
    );
  });
});

describe('the derived end', () => {
  it('a class position with the right start and an end at a later method’s ENDMETHOD is end_mismatch', () => {
    assert.deepEqual(
      located(
        locate(
          CLASS,
          { line: 11, column: 2 },
          method('PUB', 'implementation'),
          { line: 16, column: 11 },
        ),
      ),
      {
        code: 'end_mismatch',
        address: method('PUB', 'implementation'),
        sap_end_line: 16,
        derived_end_line: 13,
      },
    );
  });
  it('a declaration whose SAP end spans TYPES BEGIN OF … END OF as separate statements ends at the END OF', () => {
    const address: FullAddress = {
      include: MAIN,
      type: 'CLAS/OT',
      name: 'TY',
      scope: ['ZCL_A'],
      side: 'definition',
    };
    assert.equal(
      located(
        locate(CLASS, { line: 6, column: 4 }, address, { line: 8, column: 19 }),
      ),
      '6-8 none',
    );
    assert.deepEqual(
      located(
        locate(CLASS, { line: 6, column: 4 }, address, { line: 6, column: 21 }),
      ),
      {
        code: 'end_mismatch',
        address,
        sap_end_line: 6,
        derived_end_line: 8,
      },
    );
  });
});

describe('the boundary', () => {
  it('ENDMETHOD. METHOD b. shares a line, on both sides', () => {
    assert.equal(
      located(
        locate(CLASS, { line: 14, column: 2 }, method('A', 'implementation')),
      ),
      '14-15 line',
    );
    assert.equal(
      located(
        locate(CLASS, { line: 15, column: 13 }, method('B', 'implementation')),
      ),
      '15-16 line',
    );
  });
  it('a chained declaration shares its statement', () => {
    assert.equal(
      located(locate(CLASS, { line: 5, column: 4 }, method('A', 'definition'))),
      '5-5 statement',
    );
    assert.equal(
      located(locate(CLASS, { line: 5, column: 4 }, method('B', 'definition'))),
      '5-5 statement',
    );
  });
  it('a trailing comment and a pragma after the end are accepted', () => {
    const text = lines(
      'FORM f.',
      'ENDFORM. " end',
      'FORM g.',
      'ENDFORM. ##NEEDED',
      'WRITE x.',
    );
    const form = (name: string): FullAddress => ({
      include: PROGRAM,
      type: 'PROG/PU',
      name,
      scope: [],
      side: 'implementation',
    });
    assert.equal(
      located(locate(text, { line: 1, column: 5 }, form('F'))),
      '1-2 none',
    );
    assert.equal(
      located(locate(text, { line: 3, column: 5 }, form('G'))),
      '3-4 none',
    );
  });
});

describe('program elements from a navigated start (the name’s column)', () => {
  const text = lines(
    'REPORT zp.', //                       1
    'INTERFACE lif.', //                   2
    '  METHODS m.', //                     3
    'ENDINTERFACE.', //                    4
    'CLASS lcl DEFINITION.', //            5
    '  PUBLIC SECTION.', //                6
    '    METHODS go.', //                  7
    'ENDCLASS.', //                        8
    'CLASS lcl IMPLEMENTATION.', //        9
    '  METHOD go.', //                     10
    '  ENDMETHOD.', //                     11
    'ENDCLASS.', //                        12
    'MODULE m INPUT.', //                  13
    'ENDMODULE.', //                       14
    'FORM f USING a.', //                  15
    'ENDFORM.', //                         16
  );
  const at = (
    type: string,
    name: string,
    side: FullAddress['side'],
    scope: string[] = [],
  ): FullAddress => ({
    include: PROGRAM,
    type,
    name,
    scope,
    side,
  });
  it('every program row of the table', () => {
    assert.equal(
      located(
        locate(
          text,
          { line: 2, column: 10 },
          at('PROG/PN', 'LIF', 'definition'),
        ),
      ),
      '2-4 none',
    );
    assert.equal(
      located(
        locate(
          text,
          { line: 5, column: 6 },
          at('PROG/PL', 'LCL', 'definition'),
        ),
      ),
      '5-8 none',
    );
    assert.equal(
      located(
        locate(
          text,
          { line: 9, column: 6 },
          at('PROG/PL', 'LCL', 'implementation'),
        ),
      ),
      '9-12 none',
    );
    assert.equal(
      located(
        locate(
          text,
          { line: 10, column: 9 },
          at('PROG/PLM', 'GO', 'implementation', ['LCL']),
        ),
      ),
      '10-11 none',
    );
    assert.equal(
      located(
        locate(
          text,
          { line: 13, column: 7 },
          at('PROG/PM', 'M', 'implementation'),
        ),
      ),
      '13-14 none',
    );
    assert.equal(
      located(
        locate(
          text,
          { line: 15, column: 5 },
          at('FUGR/PU', 'F', 'implementation'),
        ),
      ),
      '15-16 none',
    );
  });
  it('a local class implementation navigated to its definition is side', () => {
    assert.deepEqual(
      located(
        locate(
          text,
          { line: 5, column: 6 },
          at('PROG/PL', 'LCL', 'implementation'),
        ),
      ),
      {
        code: 'start_mismatch',
        address: at('PROG/PL', 'LCL', 'implementation'),
        field: 'side',
        line: 5,
      },
    );
  });
  it('a local method navigated to its declaration is side', () => {
    assert.deepEqual(
      located(
        locate(
          text,
          { line: 7, column: 12 },
          at('PROG/PLM', 'GO', 'implementation', ['LCL']),
        ),
      ),
      {
        code: 'start_mismatch',
        address: at('PROG/PLM', 'GO', 'implementation', ['LCL']),
        field: 'side',
        line: 7,
      },
    );
  });
  it('a kind outside the table is type', () => {
    assert.deepEqual(
      located(
        locate(
          text,
          { line: 15, column: 5 },
          at('PROG/PD', 'F', 'implementation'),
        ),
      ),
      {
        code: 'start_mismatch',
        address: at('PROG/PD', 'F', 'implementation'),
        field: 'type',
        line: 15,
      },
    );
  });
});

describe('the fail-closed rules through locate', () => {
  const form: FullAddress = {
    include: PROGRAM,
    type: 'PROG/PU',
    name: 'F',
    scope: [],
    side: 'implementation',
  };
  it('no end before the include’s end', () => {
    assert.deepEqual(
      located(locate('FORM f.\n  WRITE x.', { line: 1, column: 5 }, form)),
      { code: 'no_end', address: form },
    );
  });
  it('a start inside a macro body', () => {
    assert.deepEqual(
      located(
        locate(
          'DEFINE m.\nFORM f.\nENDFORM.\nEND-OF-DEFINITION.',
          { line: 2, column: 5 },
          form,
        ),
      ),
      { code: 'inside_macro', address: form, line: 2 },
    );
  });
  it('a terminator inside a macro body ends nothing', () => {
    assert.equal(
      located(
        locate(
          'FORM f.\nDEFINE m.\nENDFORM.\nEND-OF-DEFINITION.\nENDFORM.',
          { line: 1, column: 5 },
          form,
        ),
      ),
      '1-5 none',
    );
  });
  it('bad_nesting and unbalanced inside the block', () => {
    assert.deepEqual(
      located(
        locate('FORM f.\nFORM g.\nENDFORM.', { line: 1, column: 5 }, form),
      ),
      {
        code: 'bad_nesting',
        address: form,
        line: 2,
        statement: 'FORM',
      },
    );
    assert.deepEqual(
      located(
        locate('FORM f.\nENDMETHOD.\nENDFORM.', { line: 1, column: 5 }, form),
      ),
      {
        code: 'unbalanced',
        address: form,
        line: 2,
        terminator: 'ENDMETHOD',
      },
    );
  });
  it('a nesting refusal before the block refuses it', () => {
    assert.deepEqual(
      located(
        locate('ENDMETHOD.\nFORM f.\nENDFORM.', { line: 2, column: 5 }, form),
      ),
      {
        code: 'unbalanced',
        address: form,
        line: 1,
        terminator: 'ENDMETHOD',
      },
    );
  });
  it('a nesting refusal after the block refuses nothing', () => {
    assert.equal(
      located(
        locate('FORM f.\nENDFORM.\nENDMETHOD.', { line: 1, column: 5 }, form),
      ),
      '1-2 none',
    );
  });
  it('unlexable, naming its line', () => {
    assert.deepEqual(
      located(
        locate("FORM f.\nWRITE 'x.\nENDFORM.", { line: 1, column: 5 }, form),
      ),
      {
        code: 'unlexable',
        include: PROGRAM,
        line: 2,
      },
    );
  });
});
