/**
 * The client reference's example of a stored result in a worklist ("ATC
 * check runs"), copied whole and compiled against the shipped result set.
 * `setNameOfKind` is the caller's own reading, declared here as the
 * reference names it.
 *
 * Compiled by `npm run test:check` under `tsconfig.test.exact.json`, against
 * the built declarations (`npm run build` first). Nothing here runs.
 */

import type { AdtRuntimeClient } from '@mcp-abap-adt/adt-clients';

declare const runtime: AdtRuntimeClient;
declare const displayId: string;
declare function setNameOfKind(worklist: string, kind: 'ALL'): string;

export async function resultInAWorklist(): Promise<string> {
  const atc = runtime.getAtc();
  const created = await atc.createWorklist();
  if (!created.ok) throw new Error(created.getError().message);
  const worklistId = created.getResult().value.trim();

  const put = await atc.loadResult(worklistId, displayId);
  if (!put.ok) throw new Error(put.getError().message);

  const worklist = await atc.getFindings(worklistId);
  if (!worklist.ok) throw new Error(worklist.getError().message);

  // The name of the set of kind ALL, read from the worklist's objectSets:
  // your reading, not a member of this package.
  const allSetName = setNameOfKind(worklist.getResult().value, 'ALL');
  const all = await atc.getObjectSet(worklistId, allSetName);
  if (!all.ok) throw new Error(all.getError().message);
  return all.getResult().value;
}
