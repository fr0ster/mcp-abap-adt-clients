/**
 * The `GET` rule (spec §2.1). A `GET <node>` opens an event handler only in
 * an executable program with a logical database attached (keyword
 * documentation, `ABAPGET-`); `GET` also begins ordinary statements. With a
 * logical database, a statement whose first word is `GET` is:
 *
 * - **ordinary** when its second word is one of {@link ORDINARY_GET_FORMS};
 * - **a handler** when it is exactly `GET <node> [LATE] [FIELDS f1 f2 …].`,
 *   `<node>` one name;
 * - **refused** otherwise (`neither`), or when both readings fit (`both`:
 *   `GET TIME.`). Never guessed.
 */

import type { Statement } from '../lexer/lexer';

/**
 * The ordinary `GET` forms: the `GET` entries of the alphabetical statement
 * list (`ABENABAP_SHORTREF`), plus the EML `GET PERMISSIONS` it lacks. That
 * list states it is out of maintenance and not guaranteed complete, so this
 * is a closed table of the package, changed only with a documentation
 * reference: each row names its page.
 */
export const ORDINARY_GET_FORMS: readonly {
  word: string;
  page: string;
}[] = [
  { word: 'BADI', page: 'ABAPGET_BADI' },
  { word: 'BIT', page: 'ABAPGET_BIT' },
  { word: 'CURSOR', page: 'ABAPGET_CURSOR' },
  { word: 'DATASET', page: 'ABAPGET_DATASET' },
  { word: 'LOCALE', page: 'ABAPGET_LOCALE' },
  { word: 'PARAMETER', page: 'ABAPGET_PARAMETER' },
  { word: 'PERMISSIONS', page: 'ABAPGET_PERMISSIONS_SHORT' },
  { word: 'PF-STATUS', page: 'ABAPGET_PF' },
  { word: 'PROPERTY', page: 'ABAPGET_PROPERTY' },
  { word: 'REFERENCE', page: 'ABAPGET_REFERENCE' },
  /** `GET RUN TIME`. */
  { word: 'RUN', page: 'ABAPGET_RUN_TIME' },
  /** `GET TIME`, `GET TIME STAMP`. */
  { word: 'TIME', page: 'ABAPGET_TIME' },
];

const ORDINARY = new Set(ORDINARY_GET_FORMS.map((form) => form.word));

export type GetVerdict = 'ordinary' | 'handler' | 'neither' | 'both';

/** Exactly `GET <node> [LATE] [FIELDS f1 f2 …]`, each a name. */
function isHandlerShape(statement: Statement): boolean {
  if (statement.chained) return false;
  const { words } = statement;
  if (words.some((word) => word.kind !== 'word')) return false;
  if (words.length < 2) return false;
  let index = 2;
  if (words[index]?.upper === 'LATE') index += 1;
  if (words[index]?.upper === 'FIELDS') {
    if (index + 1 >= words.length) return false;
    return true;
  }
  return index === words.length;
}

/** A `GET` statement read under a logical database. */
export function classifyGet(statement: Statement): GetVerdict {
  const second = statement.words[1];
  const ordinary =
    !statement.chained && second !== undefined && ORDINARY.has(second.upper);
  const handler = isHandlerShape(statement);
  if (ordinary && handler) return 'both';
  if (ordinary) return 'ordinary';
  if (handler) return 'handler';
  return 'neither';
}
