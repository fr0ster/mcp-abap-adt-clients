/**
 * The lexer (spec §4.2, "Lexer"): every lexical form of design §5.2 and each
 * `unlexable` case with its line.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lex, type Statement } from '../lexer/lexer';

function statementsOf(text: string): Statement[] {
  const lexed = lex(text);
  assert.equal(lexed.kind, 'ok');
  return lexed.kind === 'ok' ? lexed.statements : [];
}
const wordsOf = (statement: Statement | undefined) =>
  (statement?.words ?? []).map((token) => token.text);

describe('lex', () => {
  it('splits statements at the period and keeps their positions', () => {
    const [first, second] = statementsOf('FORM a.\n  WRITE x.\nENDFORM.');
    assert.deepEqual(wordsOf(first), ['FORM', 'a']);
    assert.deepEqual(first?.first, {
      text: 'FORM',
      upper: 'FORM',
      kind: 'word',
      line: 1,
      column: 0,
      endLine: 1,
      endColumn: 4,
    });
    assert.deepEqual(first?.period, { line: 1, column: 6 });
    assert.deepEqual(wordsOf(second), ['WRITE', 'x']);
    assert.deepEqual(second?.first.column, 2);
  });

  it('skips a full-line * comment and a " comment', () => {
    const statements = statementsOf(
      '* FORM x. comment\nWRITE a. " ENDFORM. here\n*ENDFORM.\nWRITE b.',
    );
    assert.deepEqual(statements.map(wordsOf), [
      ['WRITE', 'a'],
      ['WRITE', 'b'],
    ]);
  });

  it('a * not in column 0 is no comment', () => {
    assert.deepEqual(statementsOf('x = a * b.').map(wordsOf), [
      ['x', '=', 'a', '*', 'b'],
    ]);
  });

  it("reads '…' and `…` literals with their doubled escapes; a . inside counts for nothing", () => {
    const [statement] = statementsOf(
      "WRITE 'it''s. ENDFORM.' `a``b. c` 'x\"y'.",
    );
    assert.deepEqual(
      statement?.words.map((token) => [token.kind, token.text]),
      [
        ['word', 'WRITE'],
        ['literal', "'it''s. ENDFORM.'"],
        ['literal', '`a``b. c`'],
        ['literal', "'x\"y'"],
      ],
    );
  });

  it('reads |…| templates with \\| \\{ and nested { … } expressions', () => {
    const [statement, next] = statementsOf(
      "x = |a \\| b. \\{ { y } { |in. { z }| } { 'q}.' }|.\nWRITE x.",
    );
    assert.deepEqual(
      statement?.words.map((token) => [token.kind, token.text]),
      [
        ['word', 'x'],
        ['word', '='],
        ['template', "|a \\| b. \\{ { y } { |in. { z }| } { 'q}.' }|"],
      ],
    );
    assert.deepEqual(wordsOf(next), ['WRITE', 'x']);
  });

  it('keeps ## pragmas apart from the words', () => {
    const [statement] = statementsOf('DATA x TYPE i ##NEEDED ##SHADOW[y].');
    assert.deepEqual(wordsOf(statement), ['DATA', 'x', 'TYPE', 'i']);
    assert.deepEqual(
      statement?.tokens
        .filter((token) => token.kind === 'pragma')
        .map((token) => token.text),
      ['##NEEDED', '##SHADOW[y]'],
    );
  });

  it('reads a chain as one statement with its keyword and parts', () => {
    const [statement] = statementsOf('METHODS: a IMPORTING x TYPE i,\n  b.');
    assert.equal(statement?.chained, true);
    assert.deepEqual(
      statement?.keyword.map((token) => token.text),
      ['METHODS'],
    );
    assert.deepEqual(
      statement?.parts.map((part) => part.map((token) => token.text)),
      [['a', 'IMPORTING', 'x', 'TYPE', 'i'], ['b']],
    );
  });

  it('an unchained statement has one part after its keyword', () => {
    const [statement] = statementsOf('METHODS a IMPORTING x TYPE i.');
    assert.equal(statement?.chained, false);
    assert.deepEqual(
      statement?.parts.map((part) => part.map((token) => token.text)),
      [['a', 'IMPORTING', 'x', 'TYPE', 'i']],
    );
  });

  it('a statement over several lines, with comments between, is one', () => {
    const [statement] = statementsOf(
      'FORM f USING a " the first\n* a comment line\n  CHANGING b.\nENDFORM.',
    );
    assert.deepEqual(wordsOf(statement), [
      'FORM',
      'f',
      'USING',
      'a',
      'CHANGING',
      'b',
    ]);
    assert.deepEqual(statement?.period, { line: 3, column: 12 });
  });

  it('CRLF line ends are line ends; columns ignore the CR', () => {
    const [first, second] = statementsOf('WRITE a.\r\n  WRITE b.\r\n');
    assert.deepEqual(first?.period, { line: 1, column: 7 });
    assert.deepEqual(second?.first.column, 2);
    assert.equal(second?.first.line, 2);
  });

  it('an empty text and blank lines lex to no statement', () => {
    assert.deepEqual(statementsOf(''), []);
    assert.deepEqual(statementsOf('\n\n  \n'), []);
  });
});

describe('unlexable', () => {
  it('a literal open at the end of its line, naming the line', () => {
    assert.deepEqual(lex("WRITE a.\nWRITE 'open.\nWRITE b'."), {
      kind: 'unlexable',
      line: 2,
      open: 'literal',
    });
  });
  it('a backquote literal open at the end of its line', () => {
    assert.deepEqual(lex('WRITE `open.'), {
      kind: 'unlexable',
      line: 1,
      open: 'literal',
    });
  });
  it('a template open at the end of its line', () => {
    assert.deepEqual(lex('\n\nx = |open { y.\n}|.'), {
      kind: 'unlexable',
      line: 3,
      open: 'template',
    });
  });
  it('a statement open at the end of the include, naming its first line', () => {
    assert.deepEqual(lex('WRITE a.\nFORM f\n  USING x'), {
      kind: 'unlexable',
      line: 2,
      open: 'statement',
    });
  });
});
