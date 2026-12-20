/**
 * `BlockEndScanner.openings`: the statements that open a form, a dialog
 * module or a local interface at the top of an include — outside every
 * block and every macro body — found by the lexer's and the nesting walk's
 * own reading, in one pass. Which one an element is, and whether it is
 * the element at all, is the caller's: `locate` and `statement` check the
 * identity again at the start found.
 */

import { lex } from '../lexer/lexer';
import type { Opening } from '../types';
import { walk } from './nesting';

export function openings(text: string): readonly Opening[] {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') return [];
  const found: Opening[] = [];
  for (const walked of walk(lexed.statements).statements) {
    if (walked.inMacro || walked.stack.length !== 0) continue;
    const { role } = walked;
    if (role.kind !== 'opener') continue;
    if (
      role.block !== 'FORM' &&
      role.block !== 'MODULE' &&
      role.block !== 'INTERFACE'
    )
      continue;
    const { first } = walked.statement;
    found.push({
      block: role.block,
      name: role.name.toUpperCase(),
      start: { line: first.line, column: first.column },
    });
  }
  return found;
}
