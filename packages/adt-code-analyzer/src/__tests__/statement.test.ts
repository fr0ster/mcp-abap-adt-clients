/**
 * `statement` (spec §4.2, the scanner's interface cases): a form's or a
 * module's opening statement, identity first, then its extent through the
 * closing period.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { statement } from '../scanner/statement';
import type { FullAddress } from '../types';

const INCLUDE = '/sap/bc/adt/programs/includes/zinc/source/main';
const form = (name: string, type = 'PROG/PU'): FullAddress => ({
  include: INCLUDE,
  type,
  name,
  scope: [],
  side: 'implementation',
});
function read(
  text: string,
  start: { line: number; column: number },
  address: FullAddress,
) {
  const result = statement(text, start, address);
  if (result.kind === 'ok') return { start: result.start, end: result.end };
  const { code, message: _message, ...payload } = result.refusal;
  return { code, ...payload };
}

describe('statement', () => {
  it('a FORM statement over several lines, with comments and a literal holding a period', () => {
    const text = [
      'WRITE x.',
      'FORM calc USING a TYPE i " the first',
      '* a comment line',
      "           b TYPE c DEFAULT 'x.y'",
      '      CHANGING c TYPE i',
      '      TABLES t',
      '      RAISING cx_x.',
      '  c = a.',
      'ENDFORM.',
    ].join('\n');
    assert.deepEqual(read(text, { line: 2, column: 5 }, form('CALC')), {
      start: { line: 2, column: 0 },
      end: { line: 7, column: 19 },
    });
  });
  it('MODULE … INPUT. and MODULE … OUTPUT.', () => {
    const text =
      'MODULE user_command INPUT.\nENDMODULE.\n  MODULE status OUTPUT.\nENDMODULE.';
    assert.deepEqual(
      read(text, { line: 1, column: 7 }, form('USER_COMMAND', 'PROG/PM')),
      {
        start: { line: 1, column: 0 },
        end: { line: 1, column: 26 },
      },
    );
    assert.deepEqual(
      read(text, { line: 3, column: 9 }, form('STATUS', 'FUGR/PM')),
      {
        start: { line: 3, column: 2 },
        end: { line: 3, column: 23 },
      },
    );
  });
  it('a start on another statement: a navigated PERFORM', () => {
    const text =
      'START-OF-SELECTION.\n  PERFORM calc USING 1.\nFORM calc USING a.\nENDFORM.';
    assert.deepEqual(read(text, { line: 2, column: 10 }, form('CALC')), {
      code: 'start_mismatch',
      address: form('CALC'),
      field: 'type',
      line: 2,
    });
  });
  it('another name', () => {
    assert.deepEqual(
      read('FORM other.\nENDFORM.', { line: 1, column: 5 }, form('CALC')),
      {
        code: 'start_mismatch',
        address: form('CALC'),
        field: 'name',
        line: 1,
      },
    );
  });
  it('a kind with no opening statement of its own', () => {
    assert.deepEqual(
      read(
        'FORM calc.\nENDFORM.',
        { line: 1, column: 5 },
        form('CALC', 'PROG/PL'),
      ),
      {
        code: 'start_mismatch',
        address: form('CALC', 'PROG/PL'),
        field: 'type',
        line: 1,
      },
    );
  });
  it('no period: no_end', () => {
    assert.deepEqual(
      read('WRITE x.\nFORM calc USING a', { line: 2, column: 5 }, form('CALC')),
      {
        code: 'no_end',
        address: form('CALC'),
      },
    );
  });
  it('an unlexable include', () => {
    assert.deepEqual(
      read(
        "FORM calc.\nWRITE 'x.\nENDFORM.",
        { line: 1, column: 5 },
        form('CALC'),
      ),
      {
        code: 'unlexable',
        include: INCLUDE,
        line: 2,
      },
    );
  });
  it('a start inside a macro', () => {
    assert.deepEqual(
      read(
        'DEFINE m.\nFORM calc.\nENDFORM.\nEND-OF-DEFINITION.',
        { line: 2, column: 5 },
        form('CALC'),
      ),
      { code: 'inside_macro', address: form('CALC'), line: 2 },
    );
  });
});
