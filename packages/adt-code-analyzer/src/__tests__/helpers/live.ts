/**
 * The live tests' boundary oracle: what a part's last line must be, found by
 * a plain scan of the include's lines, independent of the scanner.
 */
import * as assert from 'node:assert/strict';
import type { LocatedPart } from '../../types';

/**
 * The first line at or after `from` (from 1) whose statement begins with
 * `terminator`, comment lines and comments aside; `undefined` when none.
 */
export function endOf(
  text: string,
  from: number,
  terminator: string,
): number | undefined {
  const lines = text.split('\n');
  for (let index = from - 1; index < lines.length; index += 1) {
    if (tokensOf(lines[index] ?? '')[0] === terminator) return index + 1;
  }
  return undefined;
}

/** A part's lines, its first and last. */
export function edgesOf(part: LocatedPart): { first: string; last: string } {
  const lines = part.text.split('\n').map((line) => line.replace('\r', ''));
  return {
    first: (lines[part.firstLine - 1] ?? '').trim(),
    last: (lines[part.lastLine - 1] ?? '').trim(),
  };
}

/**
 * A block part is exactly its lines: it starts at SAP's start line with its
 * opening statement and ends at the first terminator after it.
 */
export function assertBlock(
  part: LocatedPart,
  sapStart: { include: string; line: number },
  opener: string,
  terminator: string,
  label: string,
): void {
  const { first } = edgesOf(part);
  assert.equal(
    part.include,
    sapStart.include,
    `${label}: the include SAP names`,
  );
  assert.equal(part.firstLine, sapStart.line, `${label}: SAP's start`);
  assert.ok(opensWith(first, opener), `${label}: ${first}`);
  assert.equal(
    part.lastLine,
    endOf(part.text, part.firstLine, terminator),
    `${label}: its terminator`,
  );
}

const HANDLERS = [
  'LOAD-OF-PROGRAM',
  'INITIALIZATION',
  'START-OF-SELECTION',
  'END-OF-SELECTION',
  'TOP-OF-PAGE',
  'END-OF-PAGE',
  'AT SELECTION-SCREEN',
  'AT LINE-SELECTION',
  'AT USER-COMMAND',
];

/** A line's code, comments aside, in upper case; `''` for a comment line. */
function codeOf(raw: string): string {
  const line = raw.replace('\r', '');
  if (line.startsWith('*')) return '';
  return (line.includes('"') ? line.slice(0, line.indexOf('"')) : line)
    .trim()
    .toUpperCase();
}

/**
 * A handler's last line, by a plain scan (a program with no logical
 * database): the last code line before the next line that opens a handler,
 * a FORM, a MODULE, a FUNCTION or a CLASS … IMPLEMENTATION, or the include's end.
 */
export function handlerEndOf(text: string, from: number): number {
  const lines = text.split('\n');
  let last = from;
  for (let index = from; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const tokens = tokensOf(line);
    if (tokens.length === 0) continue;
    const [first, , third] = tokens;
    const opens =
      HANDLERS.some((keyword) => opensWith(line, keyword)) ||
      (first === 'AT' && isPfKey(tokens[1] ?? '')) ||
      ['FORM', 'MODULE', 'FUNCTION'].includes(first ?? '') ||
      (first === 'CLASS' && third === 'IMPLEMENTATION');
    if (opens) break;
    last = index + 1;
  }
  return last;
}

/** A line's statement tokens, comments aside, upper case, without `.`, `,` and `:`. */
export function tokensOf(raw: string): string[] {
  return wordsOf(codeOf(raw))
    .map((token) => {
      let end = token.length;
      while (end > 0 && '.,:'.includes(token.charAt(end - 1))) end -= 1;
      return token.slice(0, end);
    })
    .filter((token) => token !== '');
}

/** Whether a line's statement begins with exactly the tokens of `opener`. */
export function opensWith(line: string, opener: string): boolean {
  const tokens = tokensOf(line);
  const expected = wordsOf(opener.toUpperCase());
  return expected.every((token, index) => tokens[index] === token);
}

/** The lines (from 1) whose statement is exactly the event `name`, in order. */
export function handlerStarts(text: string, name: string): number[] {
  const expected = wordsOf(name.toUpperCase());
  const starts: number[] = [];
  for (const [index, line] of text.split('\n').entries()) {
    const tokens = tokensOf(line);
    if (
      tokens.length === expected.length &&
      expected.every((token, at) => tokens[at] === token)
    )
      starts.push(index + 1);
  }
  return starts;
}

/** A text split on ABAP whitespace (blanks, tabs, line breaks), empty pieces dropped. */
function wordsOf(text: string): string[] {
  const words: string[] = [];
  let word = '';
  for (const character of text) {
    if (
      character === ' ' ||
      character === '\t' ||
      character === '\n' ||
      character === '\r'
    ) {
      if (word !== '') words.push(word);
      word = '';
    } else word += character;
  }
  if (word !== '') words.push(word);
  return words;
}

/** `PF` and digits: an `AT PF<nn>` handler's key. */
function isPfKey(token: string): boolean {
  if (!token.startsWith('PF') || token.length === 2) return false;
  for (const character of token.slice(2))
    if (character < '0' || character > '9') return false;
  return true;
}
