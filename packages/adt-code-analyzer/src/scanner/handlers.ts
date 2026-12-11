/**
 * Event handlers (spec §2.1). The code holds an event's handler, not the
 * event; each handler is its own part, addressed by its occurrence among
 * that event's handlers in the include the outline names. Its start is
 * found here, by its statement, never by navigation.
 *
 * - **Identity**: the statement's words up to its `.`, blanks collapsed,
 *   are the outline's name, whole or as SAP abbreviates it
 *   (`matchesOutlineName`), compared case-insensitively. A statement that
 *   another, different outline name of the include also fits is ambiguous
 *   (`abbreviation_ambiguous`).
 * - **Count**: the handlers of that event found must number the outline's,
 *   else every one is refused (`event_count_mismatch`).
 * - **End**: the last statement before the next statement that opens a
 *   handler (a `GET <node>` the outline names included), or `FORM`, `MODULE`,
 *   `FUNCTION`, `CLASS … IMPLEMENTATION`, or before the include's end.
 * - **Refused inside its range**: `CLASS … DEFINITION`, `INTERFACE`, `DEFINE`
 *   (`bad_nesting`); `INCLUDE` (`crosses_include`).
 *
 * Statements before the first handler (the implicit `START-OF-SELECTION`)
 * are no handler. The outline's `GET` handlers are given: the scanner reads
 * nothing.
 */

import { refuse } from '../refusals';
import type {
  AnalyzerRefusal,
  FullAddress,
  GetHandlers,
  LocatedBlock,
} from '../types';
import { sharesOf } from './boundary';
import { matchesOutlineName } from './eventNames';
import { collapsed, eventName, opensGetHandler } from './getStatements';
import type { WalkedStatement } from './nesting';
import { nestingRefusal, type Prepared, prepare } from './prepare';

function atTop(walked: WalkedStatement): boolean {
  return !walked.inMacro && walked.stack.length === 0;
}

function opensHandler(
  walked: WalkedStatement,
  getHandlers: GetHandlers,
): boolean {
  if (walked.role.kind === 'event') return true;
  return (
    walked.role.kind === 'get' && opensGetHandler(walked.statement, getHandlers)
  );
}

/** The handler `address` names, found: its source prepared, its opening statement's index and header. */
export interface FoundHandler {
  kind: 'found';
  prepared: Prepared;
  start: number;
  header: string;
}

/** The handler `address` names, in `text`, the include the outline names, by its statement. */
export function findHandler(
  text: string,
  address: FullAddress,
  outlineCount: number,
  getHandlers: GetHandlers,
  eventNames: readonly string[],
): FoundHandler | AnalyzerRefusal {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') return prepared;
  const { walk } = prepared;
  if (walk.error !== undefined) return nestingRefusal(walk.error, address);
  const name = collapsed(address.name);
  const found: number[] = [];
  const ambiguous: number[] = [];
  for (const [index, walked] of walk.statements.entries()) {
    if (!atTop(walked) || !opensHandler(walked, getHandlers)) continue;
    const header = eventName(walked.statement);
    if (!matchesOutlineName(address.name, header)) continue;
    found.push(index);
    if (
      eventNames.some(
        (other) =>
          collapsed(other) !== name && matchesOutlineName(other, header),
      )
    )
      ambiguous.push(walked.statement.first.line);
  }
  if (found.length === 0) return refuse.eventNotFound(address);
  if (ambiguous.length > 0)
    return refuse.abbreviationAmbiguous(address, ambiguous);
  if (found.length !== outlineCount)
    return refuse.eventCountMismatch(address, outlineCount, found.length);
  const start = found[(address.occurrence ?? 1) - 1];
  if (start === undefined) return refuse.eventNotFound(address);
  const opening = walk.statements[start];
  if (opening === undefined) return refuse.eventNotFound(address);
  return {
    kind: 'found',
    prepared,
    start,
    header: eventName(opening.statement),
  };
}

/**
 * How a handler's body, walked from statement `from`, stops (the end rule):
 * `end` before a statement that opens a handler or a `FORM`, `MODULE`,
 * `FUNCTION`, `CLASS … IMPLEMENTATION` (`closed`), or at the source's end,
 * `last` its last statement's index (`from - 1` when it has none); `include` at a
 * top-level `INCLUDE <program>`; `bad_nesting` at another block opener, a
 * single `CLASS` / `INTERFACE` statement or a macro start.
 */
export type BodyStop =
  | { kind: 'end'; last: number; closed: boolean }
  | { kind: 'include'; index: number }
  | { kind: 'bad_nesting'; index: number };

/** The body of a handler in `statements`, walked from `from` by the end rule. */
export function walkBody(
  statements: readonly WalkedStatement[],
  from: number,
  getHandlers: GetHandlers,
): BodyStop {
  let last = from - 1;
  for (let index = from; index < statements.length; index += 1) {
    const walked = statements[index];
    if (walked === undefined) break;
    const { role } = walked;
    if (opensHandler(walked, getHandlers))
      return { kind: 'end', last, closed: true };
    if (
      role.kind === 'opener' &&
      (role.block === 'FORM' ||
        role.block === 'MODULE' ||
        role.block === 'FUNCTION' ||
        role.block === 'CLASS_IMPLEMENTATION')
    )
      return { kind: 'end', last, closed: true };
    if (
      role.kind === 'opener' ||
      role.kind === 'single' ||
      role.kind === 'macro_start'
    )
      return { kind: 'bad_nesting', index };
    if (role.kind === 'include') return { kind: 'include', index };
    last = index;
  }
  return { kind: 'end', last, closed: false };
}

/** The handler `address` names, in `text`, the include the outline names. */
export function handler(
  text: string,
  address: FullAddress,
  outlineCount: number,
  getHandlers: GetHandlers,
  eventNames: readonly string[],
): LocatedBlock {
  const found = findHandler(
    text,
    address,
    outlineCount,
    getHandlers,
    eventNames,
  );
  if (found.kind === 'refusal') return found;
  const { prepared, start, header } = found;
  const statements = prepared.lexed.statements;
  const stop = walkBody(prepared.walk.statements, start + 1, getHandlers);
  if (stop.kind !== 'end') {
    const statement = statements[stop.index];
    const line = statement?.first.line ?? 0;
    return stop.kind === 'include'
      ? refuse.crossesInclude(address, line)
      : refuse.badNesting(address, line, statement?.words[0]?.upper ?? '');
  }
  const end = stop.last;
  const lastLine = statements[end]?.period.line ?? 0;
  return {
    kind: 'ok',
    firstLine: statements[start]?.first.line ?? 0,
    lastLine,
    shares: sharesOf(statements, start, end, lastLine, false),
    header,
  };
}
