/**
 * One include lexed and walked for a scanner call: every call lexes the
 * text it is given. Nothing outlives the call (spec §4.1: no cache).
 */

import { type Lexed, lex } from '../lexer/lexer';
import { refuse } from '../refusals';
import type { AnalyzerRefusal, FullAddress, SourcePoint } from '../types';
import { type NestingError, type Walk, walk } from './nesting';

export interface Prepared {
  kind: 'prepared';
  lexed: Extract<Lexed, { kind: 'ok' }>;
  walk: Walk;
}

/** The include's statements and walk, or the unlexable refusal. */
export function prepare(
  text: string,
  address: FullAddress,
): Prepared | AnalyzerRefusal {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') return refuse.unlexable(address.include, lexed.line);
  const walked = walk(lexed.statements);
  return { kind: 'prepared', lexed, walk: walked };
}

/** The walk's refusal as the address's. */
export function nestingRefusal(
  error: NestingError,
  address: FullAddress,
): AnalyzerRefusal {
  return error.kind === 'bad_nesting'
    ? refuse.badNesting(address, error.line, error.keyword)
    : refuse.unbalanced(address, error.line, error.keyword);
}

function less(a: SourcePoint, b: SourcePoint): boolean {
  return a.line < b.line || (a.line === b.line && a.column < b.column);
}

/**
 * The statement that holds `start` (from its first token through its
 * period), else the first statement that begins on `start`'s line at or
 * after its column; -1 when there is none.
 */
export function statementAt(prepared: Prepared, start: SourcePoint): number {
  const { statements } = prepared.lexed;
  let low = 0;
  let high = statements.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const statement = statements[middle];
    if (statement === undefined) break;
    if (less(statement.period, start)) low = middle + 1;
    else high = middle - 1;
  }
  const found = statements[low];
  if (found === undefined) return -1;
  if (!less(start, found.first)) return low;
  return found.first.line === start.line ? low : -1;
}
