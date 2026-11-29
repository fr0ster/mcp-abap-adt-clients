/**
 * The nesting walk (design §5.2, "Nesting"): a stack of open blocks, each
 * closed by its own terminator only; what each block permits inside it; and
 * macro bodies, skipped as text up to `END-OF-DEFINITION`. The walk stops at
 * the first refusal and records it.
 *
 * | Block | May contain |
 * |---|---|
 * | `FORM`, `MODULE`, `FUNCTION`, `METHOD` | no block of the table |
 * | `CLASS … DEFINITION`, `INTERFACE` | no block of the table |
 * | `CLASS … IMPLEMENTATION` | `METHOD` … `ENDMETHOD`, none nested |
 *
 * An event statement opens no block, and may stand only where none is open.
 */

import type { Statement } from '../lexer/lexer';
import { type BlockKind, roleOf, type StatementRole } from './blocks';

export interface OpenBlock {
  block: BlockKind;
  name: string;
  /** The opener's statement index. */
  index: number;
}

export interface WalkedStatement {
  statement: Statement;
  role: StatementRole;
  /** Inside a `DEFINE` … `END-OF-DEFINITION` body (its end statements excluded). */
  inMacro: boolean;
  /** The blocks open before this statement, outermost first. */
  stack: readonly OpenBlock[];
}

export interface NestingError {
  /** The statement index where the walk stopped. */
  index: number;
  kind: 'bad_nesting' | 'unbalanced';
  line: number;
  /** The statement's first keyword. */
  keyword: string;
}

export interface Walk {
  /** Every statement up to the first refusal (that one left out). */
  statements: WalkedStatement[];
  /** Each opener's statement index → its terminator's. */
  ends: Map<number, number>;
  error?: NestingError | undefined;
}

function permits(open: OpenBlock | undefined, block: BlockKind): boolean {
  if (open === undefined) return block !== 'METHOD';
  return open.block === 'CLASS_IMPLEMENTATION' && block === 'METHOD';
}

/** The include's statements walked from the first. */
export function walk(statements: readonly Statement[]): Walk {
  const walked: WalkedStatement[] = [];
  const ends = new Map<number, number>();
  const stack: OpenBlock[] = [];
  let inMacro = false;
  for (const [index, statement] of statements.entries()) {
    const role = roleOf(statement);
    const keyword = statement.words[0]?.upper ?? '';
    const refuse = (kind: NestingError['kind']): Walk => ({
      statements: walked,
      ends,
      error: { index, kind, line: statement.first.line, keyword },
    });
    if (inMacro) {
      if (role.kind === 'macro_end') {
        inMacro = false;
        walked.push({ statement, role, inMacro: false, stack: [...stack] });
      } else walked.push({ statement, role, inMacro: true, stack: [...stack] });
      continue;
    }
    const top = stack[stack.length - 1];
    if (role.kind === 'opener') {
      if (!permits(top, role.block)) return refuse('bad_nesting');
      walked.push({ statement, role, inMacro: false, stack: [...stack] });
      stack.push({ block: role.block, name: role.name, index });
      continue;
    }
    if (role.kind === 'terminator') {
      if (top === undefined || !role.closes.includes(top.block))
        return refuse('unbalanced');
      walked.push({ statement, role, inMacro: false, stack: [...stack] });
      stack.pop();
      ends.set(top.index, index);
      continue;
    }
    if (role.kind === 'event' && top !== undefined)
      return refuse('bad_nesting');
    if (role.kind === 'macro_start') inMacro = true;
    walked.push({ statement, role, inMacro: false, stack: [...stack] });
  }
  return { statements: walked, ends };
}
