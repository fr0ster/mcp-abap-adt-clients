/**
 * The `GET` rule (spec §2.1, the owner's rule). `GET <node>` opens a logical
 * database's event handler, and `GET` also begins ordinary statements
 * (`GET TIME`, …). Whether a program has a logical database is not read
 * from its metadata: measured on premise (2026-11-29), that attribute is set
 * on programs with none (`D$S`). SAP's outline names each handler among the
 * program's events (`GET PERNR` as a `PROG/PE`), so a `GET` statement opens
 * a handler exactly when it has the handler's shape and its outline name
 * ({@link getHandlerName}), blanks collapsed and compared case-insensitively,
 * equals one of those names; every other `GET` is an ordinary statement and
 * ends nothing.
 */

import type { Statement } from '../lexer/lexer';
import type { GetHandlers } from '../types';

/** Words joined by one blank, in upper case. */
export function collapsed(text: string): string {
  return text
    .split(' ')
    .flatMap((part) => part.split('\t'))
    .flatMap((part) => part.split('\n'))
    .flatMap((part) => part.split('\r'))
    .filter((part) => part !== '')
    .join(' ')
    .toUpperCase();
}

/** A statement's words, blanks collapsed, in upper case. */
export function statementWords(statement: Statement): string {
  return statement.words.map((word) => word.upper).join(' ');
}

/** Whether an outline event name is a `GET` handler's. */
export function isGetHandlerName(name: string): boolean {
  const words = collapsed(name);
  return words === 'GET' || words.startsWith('GET ');
}

/**
 * The name SAP's outline gives a `GET` handler statement of the shape
 * `GET <node> [LATE] [FIELDS f1 f2 …].`: `GET <node>`, then ` LATE` when
 * present, without the `FIELDS` list (measured on premise, 2026-11-29:
 * `get pernr late.` is `GET PERNR LATE`, `GET lfa1 FIELDS lifnr name1
 * kunnr.` is `GET LFA1`; `LATE` beside `FIELDS` is inferred). `undefined`
 * for a statement of another shape.
 */
export function getHandlerName(statement: Statement): string | undefined {
  // Words only: no literal, template, pragma, comma or colon.
  if (statement.tokens.some((token) => token.kind !== 'word')) return undefined;
  const { words } = statement;
  if (words[0]?.upper !== 'GET') return undefined;
  const node = words[1];
  if (node === undefined || !isName(node.text)) return undefined;
  if (words.slice(2).some((word) => !isName(word.text))) return undefined;
  let index = 2;
  const late = words[index]?.upper === 'LATE';
  if (late) index += 1;
  if (words[index]?.upper === 'FIELDS') {
    if (index + 1 >= words.length) return undefined;
  } else if (index !== words.length) return undefined;
  return late ? `GET ${node.upper} LATE` : `GET ${node.upper}`;
}

/**
 * A node or a field name: letters, digits, `_` and the `/` of a namespace,
 * not starting with a digit.
 */
function isName(text: string): boolean {
  if (text === '') return false;
  const first = text.charAt(0);
  if (first >= '0' && first <= '9') return false;
  for (const character of text) {
    const letter =
      (character >= 'A' && character <= 'Z') ||
      (character >= 'a' && character <= 'z');
    const digit = character >= '0' && character <= '9';
    if (!letter && !digit && character !== '_' && character !== '/')
      return false;
  }
  return true;
}

/** Whether a `GET` statement opens a handler the outline names. */
export function opensGetHandler(
  statement: Statement,
  getHandlers: GetHandlers,
): boolean {
  const name = getHandlerName(statement);
  return (
    name !== undefined &&
    getHandlers.some((handler) => collapsed(handler) === name)
  );
}

/**
 * The words an event statement is identified by against the outline's name:
 * a `GET` handler's outline name, any other statement's words.
 */
export function eventName(statement: Statement): string {
  return getHandlerName(statement) ?? statementWords(statement);
}
