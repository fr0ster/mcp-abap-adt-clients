/**
 * The boundary check (design §5.4): whether a part's whole lines hold that
 * element alone. Before its start on the first line only blanks; after its
 * end on the last line only the closing period, blanks, a `"` comment and
 * pragmas; and its statement no chain carrying another element.
 */

import type { Statement } from '../lexer/lexer';
import type { Shares } from '../types';

/**
 * The part from statement `first` to statement `last` (indexes into
 * `statements`), its last line `lastLine`; `chainShared` when its statement
 * is a chain of several elements.
 */
export function sharesOf(
  statements: readonly Statement[],
  first: number,
  last: number,
  lastLine: number,
  chainShared: boolean,
): Shares {
  if (chainShared) return 'statement';
  const opening = statements[first];
  if (opening === undefined) return 'none';
  const before = statements[first - 1];
  if (before !== undefined && before.period.line === opening.first.line)
    return 'line';
  for (let index = last + 1; index < statements.length; index += 1) {
    const after = statements[index];
    if (after === undefined || after.first.line > lastLine) break;
    if (
      after.tokens.some(
        (token) => token.kind !== 'pragma' && token.line === lastLine,
      )
    )
      return 'line';
  }
  return 'none';
}
