/**
 * Event handlers (spec §2.1). The code holds an event's handler, not the
 * event; each handler is its own part, addressed by its occurrence among
 * that event's handlers in the include the outline names. Its start is
 * found here, by its statement, never by navigation.
 *
 * - **Identity**: the statement's words up to its `.`, blanks collapsed,
 *   equal the outline's name, compared case-insensitively.
 * - **Count**: the handlers of that event found must number the outline's,
 *   else every one is refused (`event_count_mismatch`).
 * - **End**: the last statement before the next statement that opens a
 *   handler (a classified `GET <node>` included), or `FORM`, `MODULE`,
 *   `FUNCTION`, `CLASS … IMPLEMENTATION`, or before the include's end.
 * - **Refused inside its range**: `CLASS … DEFINITION`, `INTERFACE`, `DEFINE`
 *   (`bad_nesting`); `INCLUDE` (`crosses_include`); a `GET` the rule cannot
 *   classify (`get_unclassified`).
 *
 * Statements before the first handler (the implicit `START-OF-SELECTION`)
 * are no handler. The `GET` context is given: the scanner reads nothing.
 */

import { refuse } from '../refusals';
import type { FullAddress, GetContext, LocatedBlock } from '../types';
import { sharesOf } from './boundary';
import { classifyGet } from './getStatements';
import type { WalkedStatement } from './nesting';
import { nestingRefusal, prepare } from './prepare';

/** Words joined by one blank, in upper case. */
export function collapsed(text: string): string {
  return text
    .split(' ')
    .flatMap((part) => part.split('\t'))
    .flatMap((part) => part.split('\n'))
    .filter((part) => part !== '')
    .join(' ')
    .toUpperCase();
}

type GetReading =
  | { kind: 'opens' }
  | { kind: 'ordinary' }
  | { kind: 'refused'; reason: 'neither' | 'both' | 'no_context' };

function readGet(walked: WalkedStatement, context: GetContext): GetReading {
  if (context.kind === 'no_logical_database') return { kind: 'ordinary' };
  if (context.kind === 'unknown')
    return { kind: 'refused', reason: 'no_context' };
  const verdict = classifyGet(walked.statement);
  if (verdict === 'handler') return { kind: 'opens' };
  if (verdict === 'ordinary') return { kind: 'ordinary' };
  return { kind: 'refused', reason: verdict };
}

function atTop(walked: WalkedStatement): boolean {
  return !walked.inMacro && walked.stack.length === 0;
}

function opensHandler(walked: WalkedStatement, context: GetContext): boolean {
  if (walked.role.kind === 'event') return true;
  return (
    walked.role.kind === 'get' && readGet(walked, context).kind === 'opens'
  );
}

/** The handler `address` names, in `text`, the include the outline names. */
export function handler(
  text: string,
  address: FullAddress,
  outlineCount: number,
  context: GetContext,
): LocatedBlock {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') return prepared;
  const { walk } = prepared;
  if (walk.error !== undefined) return nestingRefusal(walk.error, address);
  const name = collapsed(address.name);
  const words = (walked: WalkedStatement) =>
    walked.statement.words.map((word) => word.upper).join(' ');
  const found: number[] = [];
  for (const [index, walked] of walk.statements.entries()) {
    if (!atTop(walked) || words(walked) !== name) continue;
    if (walked.role.kind === 'get') {
      const reading = readGet(walked, context);
      if (reading.kind === 'refused')
        return refuse.getUnclassified(
          address,
          walked.statement.first.line,
          reading.reason,
        );
    }
    if (opensHandler(walked, context)) found.push(index);
  }
  if (found.length === 0) return refuse.eventNotFound(address);
  if (found.length !== outlineCount)
    return refuse.eventCountMismatch(address, outlineCount, found.length);
  const start = found[(address.occurrence ?? 1) - 1];
  if (start === undefined) return refuse.eventNotFound(address);
  let end = start;
  for (let index = start + 1; index < walk.statements.length; index += 1) {
    const walked = walk.statements[index];
    if (walked === undefined) break;
    const { role } = walked;
    const line = walked.statement.first.line;
    const keyword = walked.statement.words[0]?.upper ?? '';
    if (role.kind === 'event') break;
    if (role.kind === 'get') {
      const reading = readGet(walked, context);
      if (reading.kind === 'opens') break;
      if (reading.kind === 'refused')
        return refuse.getUnclassified(address, line, reading.reason);
    }
    if (
      role.kind === 'opener' &&
      (role.block === 'FORM' ||
        role.block === 'MODULE' ||
        role.block === 'FUNCTION' ||
        role.block === 'CLASS_IMPLEMENTATION')
    )
      break;
    if (
      role.kind === 'opener' ||
      role.kind === 'single' ||
      role.kind === 'macro_start'
    )
      return refuse.badNesting(address, line, keyword);
    if (role.kind === 'include') return refuse.crossesInclude(address, line);
    end = index;
  }
  const statements = prepared.lexed.statements;
  const lastLine = statements[end]?.period.line ?? 0;
  return {
    kind: 'ok',
    firstLine: statements[start]?.first.line ?? 0,
    lastLine,
    shares: sharesOf(statements, start, end, lastLine, false),
  };
}
