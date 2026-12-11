/**
 * The segment walk over one source (#353): a handler's body walked by
 * `handler`'s own end rule (`walkBody`), except that a top-level
 * `INCLUDE <program> [IF FOUND]` ends the step instead of being refused, so
 * the caller can walk on in the included source (`continueWalk`) and then
 * back after the `INCLUDE` statement (`resumeWalk`).
 *
 * A step's `firstLine` is the handler statement's line on the first step,
 * line 1 on an included source's first step, and the line after the
 * `INCLUDE` statement's period on a resumed step: segments are line ranges,
 * so a statement on the `INCLUDE` statement's line stays in the step before.
 * Its `lastLine` is its last statement's period, the `INCLUDE` statement's
 * when it ends there; a step with no statement after `firstLine` has
 * `lastLine < firstLine`. A closed end names its closing statement's line,
 * so the caller can end an included source's segment just before it.
 *
 * A chained `INCLUDE: a, b.` yields every include, in order. Refusals are
 * `handler`'s own and name the address the caller passes: the handler's,
 * its `include` naming the source being walked (for `continueWalk` /
 * `resumeWalk`, the included source's link).
 */

import type { Statement } from '../lexer/lexer';
import { refuse } from '../refusals';
import type {
  FullAddress,
  GetHandlers,
  HandlerWalkStep,
  IncludedProgram,
  WalkStep,
} from '../types';
import { findHandler, walkBody } from './handlers';
import { nestingRefusal, type Prepared, prepare } from './prepare';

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
 * One step: its body walked from statement `from`, its lines from
 * `firstLine` to the last statement's period (the `INCLUDE` statement's when
 * the step ends there).
 */
function step(
  prepared: Prepared,
  address: FullAddress,
  firstLine: number,
  from: number,
  getHandlers: GetHandlers,
): WalkStep {
  const statements = prepared.lexed.statements;
  const stop = walkBody(prepared.walk.statements, from, getHandlers);
  if (stop.kind === 'end') {
    const lastLine = statements[stop.last]?.period.line ?? firstLine - 1;
    if (!stop.closed)
      return {
        kind: 'ok',
        firstLine,
        lastLine,
        next: { kind: 'end', closed: false },
      };
    const closer = statements[stop.last + 1];
    if (closer === undefined) return refuse.badNesting(address, 0, '');
    return {
      kind: 'ok',
      firstLine,
      lastLine,
      next: { kind: 'end', closed: true, line: closer.first.line },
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

/**
 * The source walked from statement `from`, the step starting on line
 * `firstLine(statements)`.
 */
function walkFrom(
  text: string,
  address: FullAddress,
  from: number,
  firstLine: (statements: readonly Statement[]) => number,
  getHandlers: GetHandlers,
): WalkStep {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') return prepared;
  if (prepared.walk.error !== undefined)
    return nestingRefusal(prepared.walk.error, address);
  return step(
    prepared,
    address,
    firstLine(prepared.lexed.statements),
    from,
    getHandlers,
  );
}

/** The first step of the handler `address` names, from its statement on. */
export function handlerWalk(
  text: string,
  address: FullAddress,
  outlineCount: number,
  getHandlers: GetHandlers,
  eventNames: readonly string[],
): HandlerWalkStep {
  const found = findHandler(
    text,
    address,
    outlineCount,
    getHandlers,
    eventNames,
  );
  if (found.kind === 'refusal') return found;
  const { prepared, start, header } = found;
  const first = step(
    prepared,
    address,
    prepared.lexed.statements[start]?.first.line ?? 0,
    start + 1,
    getHandlers,
  );
  return first.kind === 'ok' ? { ...first, header } : first;
}

/** The walk over an included source, from its first statement; the step from line 1. */
export function continueWalk(
  text: string,
  address: FullAddress,
  getHandlers: GetHandlers,
): WalkStep {
  return walkFrom(text, address, 0, () => 1, getHandlers);
}

/**
 * The walk resumed at statement `resumeAt`, the one after an `INCLUDE`; the
 * step from the line after the `INCLUDE` statement's period, so a statement
 * on that line stays in the step before.
 */
export function resumeWalk(
  text: string,
  address: FullAddress,
  resumeAt: number,
  getHandlers: GetHandlers,
): WalkStep {
  return walkFrom(
    text,
    address,
    resumeAt,
    (statements) => (statements[resumeAt - 1]?.period.line ?? 0) + 1,
    getHandlers,
  );
}
