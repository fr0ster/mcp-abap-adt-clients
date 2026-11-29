/**
 * Declaration blocks (design §5.2, "End"): a declaration whose part opens
 * `BEGIN OF <name>` ends at the period of the statement that holds its
 * matching `END OF <name>` — for `TYPES`, `DATA`, `CONSTANTS`, `STATICS`
 * and `CLASS-DATA`, nested, chained (`TYPES: BEGIN OF a, … END OF a.`) or
 * as separate statements, with `INCLUDE TYPE | STRUCTURE` statements
 * between. `TYPES BEGIN OF ENUM <name>` and `TYPES BEGIN OF MESH <name>`
 * are declared the same way (ABAP keyword documentation, `ABAPTYPES_ENUM`,
 * `ABAPTYPES_MESH`) and close only with `END OF ENUM <name>` /
 * `END OF MESH <name>`.
 *
 * The words are the lexer's tokens, so a `BEGIN OF` or `END OF` inside a
 * comment, a literal or a template counts for nothing, and blanks, tabs and
 * line breaks between them are alike. Plain string code, no regular
 * expression.
 */

import type { Statement, Token } from '../lexer/lexer';

/** `BEGIN OF <name>` or `END OF <name>` at the head of a part, its name in upper case. */
export type Marker =
  | { kind: 'begin'; name: string }
  | { kind: 'end'; name: string; line: number };

/** The declarations whose statements may open and close a block (`BEGIN OF` … `END OF`). */
const BLOCK_KEYWORDS: ReadonlySet<string> = new Set([
  'TYPES',
  'DATA',
  'CONSTANTS',
  'STATICS',
  'CLASS-DATA',
]);

/** The words that qualify a block of `TYPES` (`ENUM`, `MESH`) before its name. */
const QUALIFIERS: ReadonlySet<string> = new Set(['ENUM', 'MESH']);

/** The part's word at `index` in upper case, or `undefined` for none or a literal. */
function wordAt(part: readonly Token[], index: number): string | undefined {
  const token = part[index];
  return token?.kind === 'word' ? token.upper : undefined;
}

/** The statement's keyword in upper case (`TYPES`, `CLASS-DATA`, …). */
export function keywordOf(statement: Statement): string {
  return statement.keyword.map((word) => word.upper).join(' ');
}

/**
 * The marker a part opens with, read under the statement's keyword: only
 * under the five block keywords ({@link BLOCK_KEYWORDS}); the `ENUM` and
 * `MESH` qualifiers only for `TYPES` and only when a name follows them
 * (`TYPES BEGIN OF enum.` is a structure named `ENUM`).
 */
export function markerOf(
  keyword: string,
  part: readonly Token[],
): Marker | undefined {
  if (!BLOCK_KEYWORDS.has(keyword)) return undefined;
  const first = wordAt(part, 0);
  const third = wordAt(part, 2);
  if (wordAt(part, 1) !== 'OF' || third === undefined) return undefined;
  if (first !== 'BEGIN' && first !== 'END') return undefined;
  const fourth = keyword === 'TYPES' ? wordAt(part, 3) : undefined;
  const name =
    fourth !== undefined && QUALIFIERS.has(third)
      ? `${third} ${fourth}`
      : third;
  if (first === 'BEGIN') return { kind: 'begin', name };
  return { kind: 'end', name, line: part[0]?.line ?? 0 };
}

/** The name a `BEGIN OF` part declares: `<name>`, the qualifier dropped. */
export function declaredName(marker: Marker): string {
  const space = marker.name.indexOf(' ');
  return space === -1 ? marker.name : marker.name.slice(space + 1);
}

function isIncludeType(statement: Statement): boolean {
  const [first, second] = statement.words;
  return (
    first?.upper === 'INCLUDE' &&
    (second?.upper === 'TYPE' || second?.upper === 'STRUCTURE')
  );
}

export type BlockEnd =
  /** The statement and its part that hold the matching `END OF`. */
  | { kind: 'end'; statement: number; part: number }
  /** An `END OF` whose name is not the innermost open block's. */
  | { kind: 'unbalanced'; line: number }
  /** No `END OF` before the include ends or another statement intervenes. */
  | { kind: 'no_end' };

/**
 * Where the block opened by part `part` of statement `index` ends. Inside
 * the block stand only statements of the opener's keyword and
 * `INCLUDE TYPE | STRUCTURE`; any other statement before the matching
 * `END OF` is `no_end`.
 */
export function blockEnd(
  statements: readonly Statement[],
  index: number,
  part: number,
): BlockEnd {
  const opening = statements[index];
  if (opening === undefined) return { kind: 'no_end' };
  const keyword = keywordOf(opening);
  // The blocks open before the located one in its opening statement.
  const open: string[] = [];
  const before = follow(keyword, opening.parts.slice(0, part), open);
  if (before !== undefined) return { kind: 'unbalanced', line: before };
  const outer = open.length;
  for (let at = index; at < statements.length; at += 1) {
    const statement = statements[at];
    if (statement === undefined) break;
    if (at > index) {
      if (isIncludeType(statement)) continue;
      if (keywordOf(statement) !== keyword) return { kind: 'no_end' };
    }
    const from = at === index ? part : 0;
    for (let each = from; each < statement.parts.length; each += 1) {
      const marker = markerOf(keyword, statement.parts[each] ?? []);
      if (marker === undefined) continue;
      const mismatch = apply(open, marker);
      if (mismatch !== undefined) return { kind: 'unbalanced', line: mismatch };
      if (marker.kind === 'begin' || open.length > outer) continue;
      // The located block is closed: the rest of its statement is checked too.
      const after = follow(keyword, statement.parts.slice(each + 1), open);
      if (after !== undefined) return { kind: 'unbalanced', line: after };
      return { kind: 'end', statement: at, part: each };
    }
  }
  return { kind: 'no_end' };
}

/**
 * The one rule for a marker, before, inside and after the block: a
 * `BEGIN OF` opens a block; an `END OF` closes the innermost open one only
 * when its name and qualifier are that block's. The line of an `END OF`
 * that does not, else `undefined`.
 */
function apply(open: string[], marker: Marker): number | undefined {
  if (marker.kind === 'begin') {
    open.push(marker.name);
    return undefined;
  }
  if (open[open.length - 1] !== marker.name) return marker.line;
  open.pop();
  return undefined;
}

/** Every marker of the parts applied to `open` in order; the first mismatch's line. */
function follow(
  keyword: string,
  parts: readonly Token[][],
  open: string[],
): number | undefined {
  for (const part of parts) {
    const marker = markerOf(keyword, part);
    if (marker === undefined) continue;
    const mismatch = apply(open, marker);
    if (mismatch !== undefined) return mismatch;
  }
  return undefined;
}
