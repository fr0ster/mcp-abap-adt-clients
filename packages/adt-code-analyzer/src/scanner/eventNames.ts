/**
 * An outline names an event handler the way SAP abbreviates it: a run of
 * words as `...`, a word cut and ended with `...`, a part before a `-` for a
 * hyphenated word, and a name of any other kind cut at 30 characters
 * (measured, `fixtures/report-events-outline.xml`). The scanner compares such
 * a name with a statement's collapsed event name ({@link eventName}).
 */

import { collapsed } from './getStatements';

const ELLIPSIS = '...';
/** The length at which SAP cuts an outline name that has no `...`. */
const CUT_LENGTH = 30;

/** Whether an outline event name stands for the statement's `header`. */
export function matchesOutlineName(
  outlineName: string,
  header: string,
): boolean {
  const outline = collapsed(outlineName);
  const statement = collapsed(header);
  if (outline === statement) return true;
  if (outline.includes(ELLIPSIS)) {
    return matchesWords(outline.split(' '), statement.split(' '), 0, 0);
  }
  return outline.length === CUT_LENGTH && statement.startsWith(outline);
}

function matchesWords(
  outline: readonly string[],
  header: readonly string[],
  at: number,
  from: number,
): boolean {
  const word = outline[at];
  if (word === undefined) return from === header.length;
  const own = header[from];
  if (own === undefined) return false;
  if (word === ELLIPSIS) return matchesAfterRun(outline, header, at, from);
  if (word.endsWith(ELLIPSIS)) {
    const stem = word.slice(0, word.length - ELLIPSIS.length);
    return own.startsWith(stem) && matchesAfterRun(outline, header, at, from);
  }
  const hyphen = own.indexOf('-');
  const beforeHyphen = hyphen < 0 ? own : own.slice(0, hyphen);
  return (
    (own === word || beforeHyphen === word) &&
    matchesWords(outline, header, at + 1, from + 1)
  );
}

/** The header word at `from` is taken; further ones may follow it. */
function matchesAfterRun(
  outline: readonly string[],
  header: readonly string[],
  at: number,
  from: number,
): boolean {
  for (let next = from + 1; next <= header.length; next += 1) {
    if (matchesWords(outline, header, at + 1, next)) return true;
  }
  return false;
}
