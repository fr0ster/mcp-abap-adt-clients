/**
 * The lexer (design §5.2): an include's text split into statements, read
 * from its first line so the lexical state at any start is known. Plain
 * string code, a character loop, no regular expression.
 *
 * It knows full-line `*` comments and `"` comments; `'…'` and `` `…` ``
 * literals with their doubled-quote escapes; `|…|` templates with their
 * escapes and `{ … }` embedded expressions; `##` pragmas; chained statements
 * (`:` and `,`); and the `.` that ends a statement. A keyword inside a
 * literal or a comment counts for nothing. A literal or template still open
 * at the end of its line, or a statement still open at the end of the
 * include, makes the include unlexable, naming the line.
 */

import type { SourcePoint } from '../types';

export interface Token {
  /** The token as written. */
  text: string;
  /** `text` in upper case, for the case-insensitive keyword comparison. */
  upper: string;
  kind: 'word' | 'literal' | 'template' | 'pragma' | 'colon' | 'comma';
  /** Line from 1, column from 0, of the first character. */
  line: number;
  column: number;
  /** Line and column (exclusive) after the last character. */
  endLine: number;
  endColumn: number;
}

export interface Statement {
  /** Every token, in order: words, literals, templates, pragmas, `:` and `,`. */
  tokens: Token[];
  /** The words, literals and templates: what the statement says. */
  words: Token[];
  /** The statement's first token. */
  first: Token;
  /** Where its closing `.` stands. */
  period: SourcePoint;
  /** A `:` makes it a chain. */
  chained: boolean;
  /** The words before the chain's `:`, or the first word alone. */
  keyword: Token[];
  /** The chain's parts after the `:`, split at `,`; unchained, the words after the first. */
  parts: Token[][];
}

export type Lexed =
  | { kind: 'ok'; lines: string[]; statements: Statement[] }
  | {
      kind: 'unlexable';
      line: number;
      open: 'literal' | 'template' | 'statement';
    };

/** The text's lines without their line ends (`\n`, a `\r` before it dropped). */
export function splitLines(text: string): string[] {
  const lines = text.split('\n');
  return lines.map((line) => (line.endsWith('\r') ? line.slice(0, -1) : line));
}

const BLANK = ' \t\f\v ';
/** Characters that end a word. */
const WORD_END = '.,:"\'`|';

function isBlank(character: string): boolean {
  return BLANK.includes(character);
}

/** The index after a `'…'` or `` `…` `` literal opening at `from`, or -1 when open at the line end. */
function literalEnd(line: string, from: number): number {
  const quote = line.charAt(from);
  let index = from + 1;
  while (index < line.length) {
    if (line.charAt(index) === quote) {
      if (line.charAt(index + 1) === quote) {
        index += 2;
        continue;
      }
      return index + 1;
    }
    index += 1;
  }
  return -1;
}

/**
 * The index after a `|…|` template opening at `from`, with its escapes and
 * nested `{ … }` expressions (which may hold literals and templates), or -1
 * when anything is still open at the line end.
 */
function templateEnd(line: string, from: number): number {
  const modes: ('text' | 'expression')[] = ['text'];
  let index = from + 1;
  while (index < line.length) {
    const mode = modes[modes.length - 1];
    const character = line.charAt(index);
    if (mode === 'text') {
      if (character === '\\') index += 2;
      else if (character === '|') {
        modes.pop();
        index += 1;
        if (modes.length === 0) return index;
      } else if (character === '{') {
        modes.push('expression');
        index += 1;
      } else index += 1;
    } else if (character === '}') {
      modes.pop();
      index += 1;
    } else if (character === '|') {
      modes.push('text');
      index += 1;
    } else if (character === "'" || character === '`') {
      const end = literalEnd(line, index);
      if (end === -1) return -1;
      index = end;
    } else index += 1;
  }
  return -1;
}

function token(
  text: string,
  kind: Token['kind'],
  line: number,
  column: number,
): Token {
  return {
    text,
    upper: text.toUpperCase(),
    kind,
    line,
    column,
    endLine: line,
    endColumn: column + text.length,
  };
}

function statementOf(tokens: Token[], period: SourcePoint): Statement {
  const words = tokens.filter(
    (each) =>
      each.kind === 'word' ||
      each.kind === 'literal' ||
      each.kind === 'template',
  );
  const colon = tokens.findIndex((each) => each.kind === 'colon');
  const first = tokens[0] ?? token('', 'word', period.line, period.column);
  if (colon === -1) {
    const [head, ...rest] = words;
    return {
      tokens,
      words,
      first,
      period,
      chained: false,
      keyword: head === undefined ? [] : [head],
      parts: [rest],
    };
  }
  const keyword = tokens.slice(0, colon).filter((each) => words.includes(each));
  const parts: Token[][] = [[]];
  for (const each of tokens.slice(colon + 1)) {
    if (each.kind === 'comma') parts.push([]);
    else if (words.includes(each)) parts[parts.length - 1]?.push(each);
  }
  return { tokens, words, first, period, chained: true, keyword, parts };
}

/** The include's statements, or the first line that makes it unlexable. */
export function lex(text: string): Lexed {
  const lines = splitLines(text);
  const statements: Statement[] = [];
  let open: Token[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const number = index + 1;
    if (line.startsWith('*')) continue;
    let column = 0;
    while (column < line.length) {
      const character = line.charAt(column);
      if (isBlank(character)) {
        column += 1;
      } else if (character === '"') {
        break;
      } else if (character === "'" || character === '`') {
        const end = literalEnd(line, column);
        if (end === -1)
          return { kind: 'unlexable', line: number, open: 'literal' };
        open.push(token(line.slice(column, end), 'literal', number, column));
        column = end;
      } else if (character === '|') {
        const end = templateEnd(line, column);
        if (end === -1)
          return { kind: 'unlexable', line: number, open: 'template' };
        open.push(token(line.slice(column, end), 'template', number, column));
        column = end;
      } else if (character === '.') {
        if (open.length > 0)
          statements.push(statementOf(open, { line: number, column }));
        open = [];
        column += 1;
      } else if (character === ':') {
        open.push(token(':', 'colon', number, column));
        column += 1;
      } else if (character === ',') {
        open.push(token(',', 'comma', number, column));
        column += 1;
      } else {
        let end = column;
        while (
          end < line.length &&
          !isBlank(line.charAt(end)) &&
          !WORD_END.includes(line.charAt(end))
        )
          end += 1;
        const text = line.slice(column, end);
        open.push(
          token(
            text,
            text.startsWith('##') ? 'pragma' : 'word',
            number,
            column,
          ),
        );
        column = end;
      }
    }
  }
  const unfinished = open[0];
  if (unfinished !== undefined)
    return { kind: 'unlexable', line: unfinished.line, open: 'statement' };
  return { kind: 'ok', lines, statements };
}
