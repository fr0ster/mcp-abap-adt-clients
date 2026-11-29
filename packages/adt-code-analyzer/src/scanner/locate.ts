/**
 * `BlockEndScanner.locate` (design §5.1, §5.2, §5.4): the block that opens
 * at a start, checked against the whole address, its end derived from the
 * text, and the boundary check.
 *
 * - **Identity** from the lexer's own reading: the statement at the start
 *   is the row's opening statement for the kind and side (`type`, `side`),
 *   its name token the element's (`name`, case-insensitive), the stack of
 *   enclosing blocks the address's `scope`. The `include` is the caller's to
 *   check: the text is the include's.
 * - **End**: a block's own terminator (the walk's); a declaration's end is
 *   its statement's, or its part's in a chain. SAP's end is only compared:
 *   another line is `end_mismatch`.
 */

import type { Statement, Token } from '../lexer/lexer';
import { refuse } from '../refusals';
import type { FullAddress, LocatedBlock, SourcePoint } from '../types';
import { sharesOf } from './boundary';
import { expectationOf, isMethodDeclaration } from './identity';
import type { WalkedStatement } from './nesting';
import { nestingRefusal, prepare, statementAt } from './prepare';

type Field = 'type' | 'side' | 'name' | 'scope';

/** The element's name in a declaration: a part's first word, or `BEGIN OF <name>`. */
function partOf(statement: Statement, name: string): number {
  return statement.parts.findIndex((part) => {
    const [first, second, third] = part;
    if (first?.upper === name) return true;
    return (
      first?.upper === 'BEGIN' &&
      second?.upper === 'OF' &&
      third?.upper === name
    );
  });
}

function scopeMatches(walked: WalkedStatement, scope: readonly string[]) {
  return (
    walked.stack.length === scope.length &&
    walked.stack.every(
      (open, index) => open.name.toUpperCase() === scope[index]?.toUpperCase(),
    )
  );
}

/** Which field of the address the statement at the start contradicts, if any. */
export function identityField(
  walked: WalkedStatement,
  address: FullAddress,
): Field | undefined {
  const expectation = expectationOf(address);
  if (expectation === undefined) return 'type';
  const { role, statement } = walked;
  const name = address.name.toUpperCase();
  if (expectation.kind === 'block') {
    if (role.kind !== 'opener' || role.block !== expectation.block) {
      if (role.kind === 'opener' && role.block === expectation.other)
        return 'side';
      if (
        expectation.block === 'METHOD' &&
        isMethodDeclaration(
          statement.keyword.map((word) => word.upper).join(' '),
        )
      )
        return 'side';
      return 'type';
    }
    if (role.name.toUpperCase() !== name) return 'name';
  } else {
    const keyword = statement.keyword.map((word) => word.upper).join(' ');
    if (!expectation.keywords.has(keyword)) {
      if (role.kind === 'opener' && role.block === expectation.other)
        return 'side';
      return 'type';
    }
    if (partOf(statement, name) === -1) return 'name';
  }
  if (!scopeMatches(walked, address.scope)) return 'scope';
  return undefined;
}

function lastWord(statement: Statement): Token {
  return statement.words[statement.words.length - 1] ?? statement.first;
}

export function locate(
  text: string,
  start: SourcePoint,
  address: FullAddress,
  sapEnd?: SourcePoint,
): LocatedBlock {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') return prepared;
  const { walk } = prepared;
  const statements = prepared.lexed.statements;
  const index = statementAt(prepared, start);
  if (index === -1) return refuse.startMismatch(address, 'type', start.line);
  if (walk.error !== undefined && walk.error.index <= index)
    return nestingRefusal(walk.error, address);
  const walked = walk.statements[index];
  const opening = statements[index];
  if (walked === undefined || opening === undefined)
    return refuse.startMismatch(address, 'type', start.line);
  if (walked.inMacro) return refuse.insideMacro(address, opening.first.line);
  const field = identityField(walked, address);
  if (field !== undefined)
    return refuse.startMismatch(address, field, opening.first.line);
  const checkEnd = (derived: number): LocatedBlock | undefined =>
    sapEnd !== undefined && sapEnd.line !== derived
      ? refuse.endMismatch(address, sapEnd.line, derived)
      : undefined;
  if (walked.role.kind === 'opener') {
    const end = walk.ends.get(index);
    if (end === undefined)
      return walk.error === undefined
        ? refuse.noEnd(address)
        : nestingRefusal(walk.error, address);
    const terminator = statements[end];
    if (terminator === undefined) return refuse.noEnd(address);
    const mismatch = checkEnd(lastWord(terminator).line);
    if (mismatch !== undefined) return mismatch;
    const lastLine = terminator.period.line;
    return {
      kind: 'ok',
      firstLine: opening.first.line,
      lastLine,
      shares: sharesOf(statements, index, end, lastLine, false),
    };
  }
  // A declaration: its statement, or its part of a chain.
  const chainShared = opening.chained && opening.parts.length > 1;
  const part = partOf(opening, address.name.toUpperCase());
  const words = opening.parts[part] ?? [];
  const final = words[words.length - 1] ?? lastWord(opening);
  const isLastPart = part === opening.parts.length - 1;
  const mismatch = checkEnd(chainShared ? final.line : lastWord(opening).line);
  if (mismatch !== undefined) return mismatch;
  const lastLine =
    chainShared && !isLastPart ? final.line : opening.period.line;
  return {
    kind: 'ok',
    firstLine: opening.first.line,
    lastLine,
    shares: sharesOf(statements, index, index, lastLine, chainShared),
  };
}
