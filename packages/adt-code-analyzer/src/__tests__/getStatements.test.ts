/**
 * The `GET` rule's classification (spec §2.1): the closed table of ordinary
 * forms, the logical-database handler shape, and the refused `GET`s.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lex } from '../lexer/lexer';
import { classifyGet, ORDINARY_GET_FORMS } from '../scanner/getStatements';

function classify(text: string) {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') throw new Error('unlexable');
  const [statement] = lexed.statements;
  if (statement === undefined) throw new Error('no statement');
  return classifyGet(statement);
}

describe('classifyGet', () => {
  it('every row of the table names its keyword-documentation page', () => {
    for (const form of ORDINARY_GET_FORMS)
      assert.ok(form.page.startsWith('ABAP'));
    assert.deepEqual(
      ORDINARY_GET_FORMS.map((form) => form.word),
      [
        'BADI',
        'BIT',
        'CURSOR',
        'DATASET',
        'LOCALE',
        'PARAMETER',
        'PERMISSIONS',
        'PF-STATUS',
        'PROPERTY',
        'REFERENCE',
        'RUN',
        'TIME',
      ],
    );
  });

  for (const ordinary of [
    'GET TIME FIELD t.',
    'GET TIME STAMP FIELD ts.',
    'GET RUN TIME FIELD r.',
    'GET BIT 1 OF x INTO b.',
    'GET BADI b.',
    'GET CURSOR FIELD f.',
    'GET DATASET d POSITION p.',
    'GET LOCALE LANGUAGE l COUNTRY c MODIFIER m.',
    'GET PARAMETER ID p FIELD f.',
    'GET PF-STATUS s.',
    'GET PROPERTY OF o p = v.',
    'GET REFERENCE OF x INTO r.',
    'GET PERMISSIONS ONLY GLOBAL AUTHORIZATION ENTITY e REQUEST r RESULT x.',
    'get time field t.',
  ])
    it(`${ordinary} is ordinary`, () => {
      assert.equal(classify(ordinary), 'ordinary');
    });

  for (const handler of [
    'GET spfli.',
    'GET spfli LATE.',
    'GET spfli FIELDS carrid connid.',
    'GET spfli LATE FIELDS carrid.',
  ])
    it(`${handler} is a logical-database handler`, () => {
      assert.equal(classify(handler), 'handler');
    });

  it('GET TIME. reads both ways: both', () => {
    assert.equal(classify('GET TIME.'), 'both');
  });
  it('GET spfli INTO x., GET., GET spfli FIELDS. and a chain are neither', () => {
    assert.equal(classify('GET spfli INTO x.'), 'neither');
    assert.equal(classify('GET.'), 'neither');
    assert.equal(classify('GET spfli FIELDS.'), 'neither');
    assert.equal(classify('GET: spfli, sflight.'), 'neither');
    assert.equal(classify("GET 'spfli'."), 'neither');
  });
});
