/**
 * The segment walk over one source (#353): a handler's body walked by
 * `handler`'s own end rule (`walkBody`), except that a top-level
 * `INCLUDE <program> [IF FOUND]` ends the step instead of being refused, so
 * the caller can walk on in the included source (`continueWalk`) and then
 * back after the `INCLUDE` statement (`resumeWalk`).
 *
 * A step's `lastLine` is its last statement's period, the `INCLUDE`
 * statement's when it ends there; a step with no statement has
 * `lastLine < firstLine`. A chained `INCLUDE: a, b.` yields every include,
 * in order. Refusals are `handler`'s own and name the address the caller
 * passes: the handler's, its `include` naming the source being walked
 * (for `continueWalk` / `resumeWalk`, the included source's link).
 */

import type { Statement } from '../lexer/lexer';
import { refuse } from '../refusals';
import type { AnalyzerRefusal, FullAddress, GetHandlers } from '../types';
import { findHandler, walkBody } from './handlers';
import { nestingRefusal, type Prepared, prepare } from './prepare';

/** One include an `INCLUDE` statement names. */
export interface IncludedProgram {
  /** The included program, in upper case. */
  name: string;
  /** `INCLUDE … IF FOUND`: an absent include is no gap. */
  ifFound: boolean;
}

export type WalkNext =
  | {
      kind: 'end';
      /**
       * A statement that opens a handler or a `FORM`, `MODULE`, `FUNCTION`,
       * `CLASS … IMPLEMENTATION` ended the body: the handler is over. `false`
       * when the source ran out first, so an included source's caller walks on
       * after its `INCLUDE`.
       */
      closed: boolean;
    }
  | {
      kind: 'include';
      /** Every include the statement names, in order: one unless chained. */
      includes: readonly IncludedProgram[];
      /** The `INCLUDE` statement's line. */
      line: number;
      /** The index of the statement after the `INCLUDE` statement. */
      resumeAt: number;
    };

export type WalkStep =
  | {
      kind: 'ok';
      firstLine: number;
      lastLine: number;
      /** The handler's statement, blanks collapsed: the first step only. */
      header?: string;
      next: WalkNext;
    }
  | AnalyzerRefusal;

/** The included programs and `IF FOUND`, one per part of the `INCLUDE` statement. */
function included(statement: Statement): IncludedProgram[] {
  return statement.parts.map((part) => {
    const [name, second, third] = part;
    return {
      name: name?.upper ?? '',
      ifFound: second?.upper === 'IF' && third?.upper === 'FOUND',
    };
  });
}

/**
 * One step: from the handler's statement `opening` when given, its body
 * walked from `from`; else from statement `from` itself.
 */
function step(
  prepared: Prepared,
  address: FullAddress,
  opening: number | undefined,
  from: number,
  getHandlers: GetHandlers,
): WalkStep {
  const statements = prepared.lexed.statements;
  const first = opening ?? from;
  const firstLine =
    statements[first]?.first.line ??
    (statements[first - 1]?.period.line ?? 0) + 1;
  const stop = walkBody(prepared.walk.statements, from, getHandlers);
  if (stop.kind === 'end') {
    const last = stop.last >= first ? statements[stop.last] : undefined;
    return {
      kind: 'ok',
      firstLine,
      lastLine: last?.period.line ?? firstLine - 1,
      next: { kind: 'end', closed: stop.closed },
    };
  }
  const statement = statements[stop.index];
  if (statement === undefined) return refuse.badNesting(address, 0, '');
  const line = statement.first.line;
  if (stop.kind === 'bad_nesting')
    return refuse.badNesting(address, line, statement.words[0]?.upper ?? '');
  return {
    kind: 'ok',
    firstLine,
    lastLine: statement.period.line,
    next: {
      kind: 'include',
      includes: included(statement),
      line,
      resumeAt: stop.index + 1,
    },
  };
}

/** The source walked from statement `from`, the step starting there. */
function walkFrom(
  text: string,
  address: FullAddress,
  from: number,
  getHandlers: GetHandlers,
): WalkStep {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') return prepared;
  if (prepared.walk.error !== undefined)
    return nestingRefusal(prepared.walk.error, address);
  return step(prepared, address, undefined, from, getHandlers);
}

/** The first step of the handler `address` names, from its statement on. */
export function handlerWalk(
  text: string,
  address: FullAddress,
  outlineCount: number,
  getHandlers: GetHandlers,
  eventNames: readonly string[],
): WalkStep {
  const found = findHandler(
    text,
    address,
    outlineCount,
    getHandlers,
    eventNames,
  );
  if (found.kind === 'refusal') return found;
  const { prepared, start, header } = found;
  const first = step(prepared, address, start, start + 1, getHandlers);
  return first.kind === 'ok' ? { ...first, header } : first;
}

/** The walk over an included source, from its first statement. */
export function continueWalk(
  text: string,
  address: FullAddress,
  getHandlers: GetHandlers,
): WalkStep {
  return walkFrom(text, address, 0, getHandlers);
}

/** The walk resumed at statement `resumeAt`, the one after an `INCLUDE`. */
export function resumeWalk(
  text: string,
  address: FullAddress,
  resumeAt: number,
  getHandlers: GetHandlers,
): WalkStep {
  return walkFrom(text, address, resumeAt, getHandlers);
}
