/**
 * `BlockEndScanner.statement` (spec §1.4, `interfaces`): the opening
 * statement of the form or module that opens at a start, checked against
 * the address as `locate` checks it, and its extent from its first keyword
 * through its closing period. A form's or a module's statement with no
 * period before the include ends is `no_end`.
 */

import { lex } from '../lexer/lexer';
import { refuse } from '../refusals';
import type { AnalyzerRefusal, FullAddress, SourcePoint } from '../types';
import { programKind } from './identity';
import { identityField } from './locate';
import { nestingRefusal, prepare, statementAt } from './prepare';

export function statement(
  text: string,
  start: SourcePoint,
  address: FullAddress,
): { kind: 'ok'; start: SourcePoint; end: SourcePoint } | AnalyzerRefusal {
  const prepared = prepare(text, address);
  if (prepared.kind === 'refusal') {
    const lexed = lex(text);
    if (
      lexed.kind === 'unlexable' &&
      lexed.open === 'statement' &&
      lexed.line <= start.line
    )
      return refuse.noEnd(address);
    return prepared;
  }
  const index = statementAt(prepared, start);
  if (index === -1) return refuse.startMismatch(address, 'type', start.line);
  const { walk } = prepared;
  if (walk.error !== undefined && walk.error.index <= index)
    return nestingRefusal(walk.error, address);
  const walked = walk.statements[index];
  if (walked === undefined)
    return refuse.startMismatch(address, 'type', start.line);
  const opening = walked.statement;
  if (walked.inMacro) return refuse.insideMacro(address, opening.first.line);
  const kind = programKind(address.type);
  if (kind !== 'PU' && kind !== 'PM')
    return refuse.startMismatch(address, 'type', opening.first.line);
  const field = identityField(walked, address);
  if (field !== undefined)
    return refuse.startMismatch(address, field, opening.first.line);
  return {
    kind: 'ok',
    start: { line: opening.first.line, column: opening.first.column },
    end: { line: opening.period.line, column: opening.period.column + 1 },
  };
}
