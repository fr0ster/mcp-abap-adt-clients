/**
 * `BlockEndScanner.anchors` (spec §5.6, design §7.3): where an insert goes,
 * for a container already located in the text the call works on.
 *
 * - an include: after its last statement's last line (trailing comment lines
 *   stay after the new code);
 * - a class's method: its declaration after the last statement of the
 *   section asked, its implementation before the implementation's
 *   `ENDCLASS` line;
 * - an interface's method: before the `ENDINTERFACE` line.
 *
 * A section the definition lacks is `section_missing`; a section's last
 * statement or the terminator sharing its line with another statement is
 * `shares_lines`.
 */

import { lex, type Statement } from '../lexer/lexer';
import { refuse } from '../refusals';
import type {
  AnalyzerRefusal,
  ContainerBlock,
  InsertAnchors,
  InsertElement,
  LocatedPart,
} from '../types';

type Anchored = { kind: 'ok'; anchors: InsertAnchors } | AnalyzerRefusal;

const SECTIONS = {
  public: 'PUBLIC',
  protected: 'PROTECTED',
  private: 'PRIVATE',
} as const;

function words(statement: Statement): string {
  return statement.words.map((word) => word.upper).join(' ');
}

/** The statements whose first line lies inside a located part. */
function within(
  statements: readonly Statement[],
  part: LocatedPart,
): Statement[] {
  return statements.filter(
    (statement) =>
      statement.first.line >= part.firstLine &&
      statement.period.line <= part.lastLine,
  );
}

/** Whether another statement stands on the line of this one's period. */
function sharesLastLine(
  statements: readonly Statement[],
  index: number,
): boolean {
  const statement = statements[index];
  if (statement === undefined) return false;
  const after = statements[index + 1];
  const before = statements[index - 1];
  return (
    (after !== undefined &&
      after.tokens.some(
        (token) =>
          token.kind !== 'pragma' && token.line === statement.period.line,
      )) ||
    (before !== undefined && before.period.line === statement.first.line)
  );
}

export function anchors(
  text: string,
  container: ContainerBlock,
  element: InsertElement,
): Anchored {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') {
    const include =
      container.kind === 'include' ? '' : container.definition.include;
    return refuse.unlexable(include, lexed.line);
  }
  const { statements } = lexed;
  if (container.kind === 'include') {
    const last = statements[statements.length - 1];
    return {
      kind: 'ok',
      anchors: { kind: 'include', afterLine: last?.period.line ?? 0 },
    };
  }
  const definition = within(statements, container.definition);
  const terminator = (part: LocatedPart): Anchored | number => {
    let index = -1;
    for (let at = statements.length - 1; at >= 0; at -= 1) {
      const statement = statements[at];
      if (
        statement !== undefined &&
        statement.period.line === part.lastLine &&
        statement.first.line >= part.firstLine
      ) {
        index = at;
        break;
      }
    }
    const found = statements[index];
    if (found === undefined) return refuse.noEnd(part.address);
    if (sharesLastLine(statements, index))
      return refuse.sharesLines(part.address, 'line');
    return found.first.line;
  };
  if (container.kind === 'interface') {
    const before = terminator(container.definition);
    if (typeof before !== 'number') return before;
    return {
      kind: 'ok',
      anchors: { kind: 'interface', definitionBeforeLine: before },
    };
  }
  const section = element.type === 'method' ? element.section : undefined;
  if (section === undefined)
    return refuse.sectionMissing(container.definition.address, 'public');
  const keyword = `${SECTIONS[section]} SECTION`;
  const start = definition.findIndex(
    (statement) => words(statement) === keyword,
  );
  if (start === -1)
    return refuse.sectionMissing(container.definition.address, section);
  let last = start;
  for (let index = start + 1; index < definition.length; index += 1) {
    const statement = definition[index];
    if (statement === undefined) break;
    const said = words(statement);
    if (said.endsWith(' SECTION') || statement.words[0]?.upper === 'ENDCLASS')
      break;
    last = index;
  }
  const lastStatement = definition[last];
  if (lastStatement === undefined)
    return refuse.sectionMissing(container.definition.address, section);
  if (sharesLastLine(statements, statements.indexOf(lastStatement)))
    return refuse.sharesLines(container.definition.address, 'line');
  const before = terminator(container.implementation);
  if (typeof before !== 'number') return before;
  return {
    kind: 'ok',
    anchors: {
      kind: 'class',
      definitionAfterLine: lastStatement.period.line,
      implementationBeforeLine: before,
    },
  };
}
