/**
 * One include lexed and walked for a scanner call. The last include read is
 * kept while the next call passes the very same text, so several elements of
 * one include are located over one lexing; any other text is lexed afresh.
 * Nothing of SAP's is kept: only this computation over the text given.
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

let last: { text: string; lexed: Lexed; walk: Walk | undefined } | undefined;

/** The include's statements and walk, or the unlexable refusal. */
export function prepare(
  text: string,
  address: FullAddress,
): Prepared | AnalyzerRefusal {
  if (last === undefined || last.text !== text) {
    const lexed = lex(text);
    last = {
      text,
      lexed,
      walk: lexed.kind === 'ok' ? walk(lexed.statements) : undefined,
    };
  }
  const { lexed, walk: walked } = last;
  if (lexed.kind !== 'ok' || walked === undefined)
    return refuse.unlexable(
      address.include,
      lexed.kind === 'ok' ? 0 : lexed.line,
    );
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
