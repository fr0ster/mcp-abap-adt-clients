/**
 * The statements that open an event handler (spec §2.1), a closed list from
 * the ABAP keyword documentation's event keywords (*Event blocks*,
 * `ABENEVENT_BLOCKS`), compared case-insensitively by their leading words.
 * `GET <node>` is the `GET` rule's (`getStatements.ts`); `AT` with anything
 * else (`AT FIRST`, `AT NEW`, `AT END OF`, `AT LAST`) is a control level in a
 * loop and opens nothing.
 */

const ALONE: ReadonlySet<string> = new Set([
  'LOAD-OF-PROGRAM',
  'INITIALIZATION',
  'START-OF-SELECTION',
  'END-OF-SELECTION',
  'TOP-OF-PAGE',
  'END-OF-PAGE',
]);

function isPfKey(word: string): boolean {
  if (!word.startsWith('PF') || word.length === 2) return false;
  for (const character of word.slice(2))
    if (character < '0' || character > '9') return false;
  return true;
}

/** Whether a statement's upper-case words open an event handler (`GET` aside). */
export function opensEvent(words: readonly string[]): boolean {
  const [first, second, third] = words;
  if (first === undefined) return false;
  if (ALONE.has(first)) return true;
  if (first !== 'AT' || second === undefined) return false;
  if (second === 'SELECTION-SCREEN')
    return third === undefined || third === 'OUTPUT' || third === 'ON';
  if (second === 'LINE-SELECTION' || second === 'USER-COMMAND') return true;
  return isPfKey(second);
}
