/**
 * The client reference's example of a stored result in a worklist ("ATC
 * check runs"), copied whole and compiled against the shipped result set.
 *
 * Compiled by `npm run test:check` under `tsconfig.test.exact.json`, against
 * the built declarations (`npm run build` first). Nothing here runs.
 */

import type { AdtRuntimeClient } from '@mcp-abap-adt/adt-clients';

declare const runtime: AdtRuntimeClient;
declare const displayId: string;

export async function resultInAWorklist(): Promise<string> {
  const atc = runtime.getAtc();
  const created = await atc.createWorklist();
  if (!created.ok) throw new Error(created.getError().message);
  const worklistId = created.getResult().value.trim();

  const put = await atc.loadResult(worklistId, displayId);
  if (!put.ok) throw new Error(put.getError().message);

  // The PUT answers 200 for a Display ID SAP holds no result for, too: its
  // status proves nothing. Read the worklist and compare it with the result.
  const result = await atc.getResult(displayId);
  const loaded = await atc.getFindings(worklistId);
  if (!result.ok) throw new Error(result.getError().message);
  if (!loaded.ok) throw new Error(loaded.getError().message);
  const findingsIn = (document: string) =>
    document.split('<atcfinding:finding ').length - 1;
  const expected = findingsIn(result.getResult().value);

  let worklist = loaded.getResult().value;
  if (findingsIn(worklist) !== expected) {
    // The loaded set can leave objects out; the set of kind ALL holds them.
    // Its name is in the worklist's objectSets — read it by its kind.
    const allName = worklist
      .split('<atcworklist:objectSet ')
      .slice(1)
      .find((entry) => entry.includes('atcworklist:kind="ALL"'))
      ?.split('atcworklist:name="')[1]
      ?.split('"')[0];
    if (allName === undefined) throw new Error('no set of kind ALL');
    const all = await atc.getObjectSet(worklistId, allName);
    if (!all.ok) throw new Error(all.getError().message);
    worklist = all.getResult().value;
  }
  if (findingsIn(worklist) !== expected) {
    // Not the result: keep the result document's (short) texts.
  }
  return worklist;
}
