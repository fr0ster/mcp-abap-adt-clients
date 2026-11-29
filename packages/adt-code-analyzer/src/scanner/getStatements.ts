/**
 * The `GET` rule (spec §2.1, the owner's rule). `GET <node>` opens a logical
 * database's event handler, and `GET` also begins ordinary statements
 * (`GET TIME`, …). Whether a program has a logical database is not read
 * from its metadata: measured on premise (2026-11-29), that attribute is set
 * on programs with none (`D$S`). SAP's outline names each handler among the
 * program's events (`GET PERNR` as a `PROG/PE`), so a `GET` statement opens
 * a handler exactly when its words, blanks collapsed and compared
 * case-insensitively, equal one of those names; every other `GET` is an
 * ordinary statement and ends nothing.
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

/** Whether a `GET` statement opens a handler the outline names. */
export function opensGetHandler(
  statement: Statement,
  getHandlers: GetHandlers,
): boolean {
  if (statement.chained) return false;
  const words = statementWords(statement);
  return getHandlers.some((name) => collapsed(name) === words);
}
