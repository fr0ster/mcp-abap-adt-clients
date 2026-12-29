/**
 * The client reference's example of a stored result in a worklist ("ATC
 * check runs"), copied whole and compiled against the shipped result set,
 * with nothing supplied but `atc` and `displayId`.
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

  const worklist = await atc.getFindings(worklistId);
  if (!worklist.ok) throw new Error(worklist.getError().message);

  // The name of the set of kind ALL, from the worklist's objectSets. A reading
  // of your own, sketched here in plain string code; this package exports none.
  const setNameOfKind = (document: string, kind: string): string | undefined =>
    document
      .split('<atcworklist:objectSet ')
      .slice(1)
      .find((entry) => entry.includes(`atcworklist:kind="${kind}"`))
      ?.split('atcworklist:name="')[1]
      ?.split('"')[0];
  const allSetName = setNameOfKind(worklist.getResult().value, 'ALL');
  if (allSetName === undefined) throw new Error('no ALL set');
  const all = await atc.getObjectSet(worklistId, allSetName);
  if (!all.ok) throw new Error(all.getError().message);
  return all.getResult().value;
}
