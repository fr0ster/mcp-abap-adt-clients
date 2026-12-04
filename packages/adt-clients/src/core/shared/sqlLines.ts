/**
 * A freestyle SQL statement with each line longer than 255 wrapped.
 *
 * **Why.** The freestyle data preview (`/datapreview/freestyle`) keeps the first
 * 255 characters of each line of the statement and drops the rest of the line
 * without a word (measured on premise, mcp-abap-adt#350; SAP's handler casts
 * the lines to `SEO_SECTION_SOURCE`, whose line is CHAR 255): a string literal
 * that crosses the mark is refused as "longer than 255 characters", and a
 * condition past it is silently lost — the query answers rows the caller did
 * not ask for. A statement whose lines fit is read whole.
 *
 * **Why CRLF is the default line break.** SAP_BASIS 751 ends a line of the statement
 * only at CRLF: an LF does not end it there, so a statement broken with LF was
 * one line, refused as "Maximum number of character exceeds 255 in line 1",
 * and the same break as CRLF was answered with the second line's conditions
 * applied (measured by the reporter, mcp-abap-adt#363). Newer releases replace
 * CRLF and CR by LF and split at LF (`CL_ADT_REST_PLAIN_TEXT_HANDLER`,
 * `deserialize`, read in SAP's source), so there LF, CR and CRLF are the same
 * and CRLF ends a line too. So every line break goes out as one line break,
 * CRLF by default (`lineBreak`, {@link SqlLineBreak}; `lf` on request): the
 * ones inserted here and the caller's (LF, CR or CRLF), wherever they stand —
 * inside a literal as well, since SAP splits the text there on every release.
 *
 * **Why 255 and not less.** A line that fits is sent as it is — as before
 * #350 — and only a line SAP would cut is broken.
 *
 * **What is changed.** Line breaks, and where whitespace is: a line whose code
 * is longer than {@link SQL_LINE_WIDTH} is broken at a run of blanks (the run
 * replaced by one line break) or right after a comma (one inserted), taking the
 * last such point at or before the width, else the first after it. Never
 * inside a `'…'` or
 * `` `…` `` literal (a literal is never cut, whatever its length), never inside
 * a `"` comment, never before a `*` (the line would become a comment line) or a
 * comment (it would leave its line), never among a line's leading blanks. A
 * token with no break point within the width goes on a line of its own, as it
 * is — longer than 255, and SAP's answer is the caller's. A comment that ends a
 * line is not counted and is left where it is. Lengths are as written.
 *
 * **What is not.** A statement with no line break whose line fits is returned
 * as the same string. Nothing is refused: a literal longer than 255 characters, a `"` inside
 * a literal, are sent as they are, and SAP's answer is the caller's.
 *
 * One pass over the statement in plain code; no regular expression.
 */

/** The width a line's code is wrapped to: SAP's line, CHAR 255. */
export const SQL_LINE_WIDTH = 255;

/**
 * The line break every line of the statement is sent with: `crlf` (the
 * default — SAP_BASIS 751 ends a line only at CRLF) or `lf`.
 */
export type SqlLineBreak = 'crlf' | 'lf';

const LINE_BREAKS: Record<SqlLineBreak, string> = { crlf: '\r\n', lf: '\n' };

/** Where the scanner is: in code, or inside a literal (which a line break does not end). */
type ScanState = 'code' | 'quote' | 'backtick';

/** A place a line may be broken: the output line ends at `end`, the next starts at `resume`. */
interface BreakPoint {
  end: number;
  resume: number;
}

/** What one physical line of the statement holds. */
interface ScannedLine {
  /** Where the line's code ends: at its comment, or at its line break. */
  codeEnd: number;
  /** Where the line's line break starts, or the end of the statement. */
  end: number;
  /** Where the next physical line starts (after this one's line break). */
  next: number;
  /** In order of position. */
  breakPoints: BreakPoint[];
  /** The state the next line starts in. */
  state: ScanState;
}

function isBlank(ch: string): boolean {
  return ch === ' ' || ch === '\t';
}

/** The length of the line break at `at` (LF, CR, CRLF), or 0. */
function lineBreakAt(text: string, at: number): number {
  const ch = text.charAt(at);
  if (ch === '\n') return 1;
  if (ch === '\r') return text.charAt(at + 1) === '\n' ? 2 : 1;
  return 0;
}

/** The index of the next line break at or after `from`, or the end. */
function lineEnd(text: string, from: number): number {
  let at = from;
  while (at < text.length && lineBreakAt(text, at) === 0) at += 1;
  return at;
}

/** May an output line start at `at`: code that is neither `*` nor a comment? */
function mayStartLine(text: string, at: number): boolean {
  if (at >= text.length || lineBreakAt(text, at) > 0) return false;
  const ch = text.charAt(at);
  return !isBlank(ch) && ch !== '*' && ch !== '"';
}

function scanLine(
  text: string,
  start: number,
  startState: ScanState,
): ScannedLine {
  let state = startState;
  const breakPoints: BreakPoint[] = [];
  if (state === 'code') {
    let first = start;
    while (first < text.length && isBlank(text.charAt(first))) first += 1;
    if (text.charAt(first) === '*') {
      const end = lineEnd(text, first);
      return {
        codeEnd: start,
        end,
        next: end + lineBreakAt(text, end),
        breakPoints,
        state,
      };
    }
  }
  // A line that starts inside a literal starts with code already.
  let seenCode = state !== 'code';
  let codeEnd = -1;
  let at = start;
  while (at < text.length && lineBreakAt(text, at) === 0) {
    const ch = text.charAt(at);
    if (state !== 'code') {
      const delimiter = state === 'quote' ? "'" : '`';
      if (ch === delimiter) {
        if (text.charAt(at + 1) === delimiter) {
          at += 2;
          continue;
        }
        state = 'code';
      }
      at += 1;
      continue;
    }
    if (ch === '"') {
      codeEnd = at;
      at = lineEnd(text, at);
      break;
    }
    if (isBlank(ch)) {
      const runStart = at;
      while (at < text.length && isBlank(text.charAt(at))) at += 1;
      if (seenCode && mayStartLine(text, at)) {
        breakPoints.push({ end: runStart, resume: at });
      }
      continue;
    }
    seenCode = true;
    if (ch === "'") state = 'quote';
    else if (ch === '`') state = 'backtick';
    else if (ch === ',' && mayStartLine(text, at + 1)) {
      breakPoints.push({ end: at + 1, resume: at + 1 });
    }
    at += 1;
  }
  return {
    codeEnd: codeEnd < 0 ? at : codeEnd,
    end: at,
    next: at + lineBreakAt(text, at),
    breakPoints,
    state,
  };
}

/**
 * The statement with every line whose code is longer than
 * {@link SQL_LINE_WIDTH} wrapped and every line break as `lineBreak` (CRLF
 * when not given); the same string when it has no line break and its line fits.
 */
export function wrapSqlLines(
  statement: string,
  lineBreak: SqlLineBreak = 'crlf',
): string {
  const breakText = LINE_BREAKS[lineBreak];
  const parts: string[] = [];
  let state: ScanState = 'code';
  let start = 0;
  while (start < statement.length) {
    const line = scanLine(statement, start, state);
    let from = start;
    let next = 0;
    while (line.codeEnd - from > SQL_LINE_WIDTH) {
      // The last break point within the width; else the first beyond it.
      let chosen: BreakPoint | undefined;
      let index = next;
      for (; index < line.breakPoints.length; index += 1) {
        const point = line.breakPoints[index];
        if (point === undefined) break;
        if (point.end - from <= SQL_LINE_WIDTH) {
          chosen = point;
          continue;
        }
        if (chosen === undefined) {
          chosen = point;
          index += 1;
        }
        break;
      }
      if (chosen === undefined) break;
      parts.push(statement.slice(from, chosen.end), breakText);
      from = chosen.resume;
      next = index;
    }
    parts.push(statement.slice(from, line.end));
    if (line.next > line.end) parts.push(breakText);
    state = line.state;
    start = line.next;
  }
  return parts.join('');
}
