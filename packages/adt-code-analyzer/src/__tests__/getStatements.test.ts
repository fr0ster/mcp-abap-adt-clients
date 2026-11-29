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
  it('GET <node>. as the outline names it, case and blanks aside', () => {
    assert.equal(opens('GET pernr.', ['GET PERNR']), true);
    assert.equal(opens('get   PERNR.', ['get pernr']), true);
  });
  it('GET <node> LATE. as GET <node> LATE', () => {
    assert.equal(opens('get pernr late.', ['GET PERNR LATE']), true);
    assert.equal(opens('GET pernr LATE.', ['GET PERNR']), false);
  });
  it('GET <node> FIELDS …. as GET <node>, without the list', () => {
    assert.equal(
      opens('GET lfa1 FIELDS lifnr name1 kunnr.', ['GET LFA1']),
      true,
    );
    assert.equal(
      opens('GET lfa1 FIELDS lifnr.', ['GET LFA1 FIELDS LIFNR']),
      false,
    );
  });
  it('GET <node> LATE FIELDS …. as GET <node> LATE (inferred)', () => {
    assert.equal(opens('GET lfa1 LATE FIELDS lifnr.', ['GET LFA1 LATE']), true);
    assert.equal(opens('GET lfa1 LATE FIELDS lifnr.', ['GET LFA1']), false);
  });
  it('the spec’s list: GET SPFLI and GET SPFLI LATE named', () => {
    const named = ['GET SPFLI', 'GET SPFLI LATE'];
    assert.equal(opens('get  SPFLI .', named), true);
    assert.equal(opens('GET spfli FIELDS carrid connid.', named), true);
    assert.equal(opens('GET spfli LATE FIELDS carrid.', named), true);
    assert.equal(opens('GET spfli LATE.', ['GET SPFLI']), false);
    assert.equal(opens('GET sflight.', named), false);
    assert.equal(opens('GET TIME STAMP FIELD ts.', named), false);
  });
  it('with GET TIME named, GET TIME. a start and GET TIME FIELD t. ordinary', () => {
    assert.equal(opens('GET TIME.', ['GET TIME']), true);
    assert.equal(opens('GET TIME FIELD t.', ['GET TIME']), false);
  });
  it('a node the outline does not name is ordinary', () => {
    assert.equal(opens('GET pernr.', []), false);
    assert.equal(opens('GET pernr.', ['GET PERNR LATE']), false);
  });
  it('GET TIME and its kind fail on the shape or on the name', () => {
    assert.equal(opens('GET TIME.', ['GET PERNR']), false);
    assert.equal(opens('GET TIME FIELD t.', ['GET TIME']), false);
    assert.equal(opens('GET RUN TIME FIELD r.', ['GET RUN']), false);
    assert.equal(opens('GET REFERENCE OF x INTO r.', ['GET REFERENCE']), false);
  });
  it('a node or a field that is no name fails the shape', () => {
    assert.equal(opens('GET pernr-x.', ['GET PERNR-X']), false);
    assert.equal(opens('GET (pernr).', ['GET (PERNR)']), false);
    assert.equal(opens('GET pernr FIELDS a-b.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr FIELDS a, b.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr ##NEEDED.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr FIELDS =.', ['GET PERNR']), false);
    assert.equal(opens('GET /ns/node.', ['GET /NS/NODE']), true);
  });
  it('another shape fails: no node, a list without names, a literal, a chain', () => {
    assert.equal(opens('GET.', ['GET']), false);
    assert.equal(opens('GET lfa1 FIELDS.', ['GET LFA1']), false);
    assert.equal(opens("GET 'pernr'.", ["GET 'PERNR'"]), false);
    assert.equal(opens('GET: pernr.', ['GET PERNR']), false);
    assert.equal(opens('GET pernr INTO x.', ['GET PERNR']), false);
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
