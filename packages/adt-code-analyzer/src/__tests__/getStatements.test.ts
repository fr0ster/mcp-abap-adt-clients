/**
 * The `GET` rule (spec §2.1, the owner's rule): a `GET` statement opens a
 * handler exactly when the outline names it among the program's events.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lex } from '../lexer/lexer';
import { isGetHandlerName, opensGetHandler } from '../scanner/getStatements';

function opens(text: string, names: readonly string[]) {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') throw new Error('unlexable');
  const [statement] = lexed.statements;
  if (statement === undefined) throw new Error('no statement');
  return opensGetHandler(statement, names);
}

describe('opensGetHandler', () => {
  it('a GET the outline names opens a handler, case and blanks aside', () => {
    assert.equal(opens('GET pernr.', ['GET PERNR']), true);
    assert.equal(opens('get   PERNR.', ['GET PERNR']), true);
    assert.equal(
      opens('GET pernr LATE.', ['GET PERNR', 'GET PERNR LATE']),
      true,
    );
  });
  it('a GET the outline does not name is ordinary', () => {
    assert.equal(opens('GET TIME.', ['GET PERNR']), false);
    assert.equal(opens('GET TIME FIELD t.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr LATE.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr.', []), false);
  });
  it('a chain is no handler', () => {
    assert.equal(opens('GET: pernr.', ['GET PERNR']), false);
  });
});

describe('isGetHandlerName', () => {
  it('names an outline event a GET handler by its first word', () => {
    assert.equal(isGetHandlerName('GET PERNR'), true);
    assert.equal(isGetHandlerName('get  pernr late'), true);
    assert.equal(isGetHandlerName('START-OF-SELECTION'), false);
    assert.equal(isGetHandlerName('GETX'), false);
  });
});
