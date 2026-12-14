/**
 * The closed table of blocks (design §5.2): which statement opens a block of
 * the table, which closes one, and the statements the scanner must see —
 * macros, `INCLUDE`, `GET` and the event statements. Keywords are compared
 * case-insensitively by the statement's leading words; an assignment (its
 * second word an assignment operator) and anything else is an ordinary
 * statement.
 */

import type { Statement } from '../lexer/lexer';
import { opensEvent } from './events';

export type BlockKind =
  | 'FORM'
  | 'MODULE'
  | 'FUNCTION'
  | 'METHOD'
  | 'CLASS_DEFINITION'
  | 'CLASS_IMPLEMENTATION'
  | 'INTERFACE';

export type StatementRole =
  | { kind: 'opener'; block: BlockKind; name: string }
  | { kind: 'terminator'; closes: readonly BlockKind[] }
  /** `CLASS … DEFINITION DEFERRED | LOAD | LOCAL FRIENDS`, `INTERFACE … DEFERRED | LOAD`. */
  | { kind: 'single'; of: 'CLASS' | 'INTERFACE' }
  | { kind: 'macro_start' }
  | { kind: 'macro_end' }
  /** `INCLUDE <program>` (not `INCLUDE TYPE | STRUCTURE`). */
  | { kind: 'include' }
  /** A statement whose first word is `GET`: the `GET` rule classifies it. */
  | { kind: 'get' }
  /** A statement that opens an event handler (spec §2.1's table, `GET` aside). */
  | { kind: 'event' }
  | { kind: 'other' };

const OPENERS: Readonly<Record<string, BlockKind>> = {
  FORM: 'FORM',
  MODULE: 'MODULE',
  FUNCTION: 'FUNCTION',
  METHOD: 'METHOD',
};

const TERMINATORS: Readonly<Record<string, readonly BlockKind[]>> = {
  ENDFORM: ['FORM'],
  ENDMODULE: ['MODULE'],
  ENDFUNCTION: ['FUNCTION'],
  ENDMETHOD: ['METHOD'],
  ENDCLASS: ['CLASS_DEFINITION', 'CLASS_IMPLEMENTATION'],
  ENDINTERFACE: ['INTERFACE'],
};

/** The statement's words in upper case. */
export function upperWords(statement: Statement): string[] {
  return statement.words.map((word) => word.upper);
}

function hasSequence(words: readonly string[], ...sequence: string[]): boolean {
  for (let index = 0; index + sequence.length <= words.length; index += 1)
    if (sequence.every((word, offset) => words[index + offset] === word))
      return true;
  return false;
}

/**
 * The assignment operators: a statement whose second word is one assigns to
 * a data object named by its first word (`function = pr_funcsafe.` in SVIM's
 * LSVIMFXP), whatever keyword that name spells.
 */
const ASSIGNMENTS: readonly string[] = [
  '=',
  '?=',
  '+=',
  '-=',
  '*=',
  '/=',
  '&&=',
];

/** What a statement is to the scanner. */
export function roleOf(statement: Statement): StatementRole {
  const words = upperWords(statement);
  const [first, second, third] = words;
  if (first === undefined) return { kind: 'other' };
  if (second !== undefined && ASSIGNMENTS.includes(second))
    return { kind: 'other' };
  const name = statement.words[1]?.text ?? '';
  const opener = OPENERS[first];
  if (opener !== undefined) return { kind: 'opener', block: opener, name };
  const closes = TERMINATORS[first];
  if (closes !== undefined) return { kind: 'terminator', closes };
  if (first === 'CLASS' && third === 'DEFINITION') {
    const rest = words.slice(3);
    if (
      rest.includes('DEFERRED') ||
      rest.includes('LOAD') ||
      hasSequence(rest, 'LOCAL', 'FRIENDS')
    )
      return { kind: 'single', of: 'CLASS' };
    return { kind: 'opener', block: 'CLASS_DEFINITION', name };
  }
  if (first === 'CLASS' && third === 'IMPLEMENTATION')
    return { kind: 'opener', block: 'CLASS_IMPLEMENTATION', name };
  if (first === 'INTERFACE' && second !== undefined) {
    const rest = words.slice(2);
    if (rest.includes('DEFERRED') || rest.includes('LOAD'))
      return { kind: 'single', of: 'INTERFACE' };
    return { kind: 'opener', block: 'INTERFACE', name };
  }
  if (first === 'DEFINE') return { kind: 'macro_start' };
  if (first === 'END-OF-DEFINITION') return { kind: 'macro_end' };
  if (first === 'INCLUDE' && second !== 'TYPE' && second !== 'STRUCTURE')
    return { kind: 'include' };
  if (first === 'GET') return { kind: 'get' };
  if (opensEvent(words)) return { kind: 'event' };
  return { kind: 'other' };
}
