/**
 * Group Activation operations - activate multiple objects with session support
 */

import type {
  IAdtHeaders,
  IAdtListedReference,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { AdtAddressableCode } from '../../endpoints/codes';
import { buildObjectUri } from '../../utils/activationUtils';
import { requestHeaders } from '../../utils/requestHeaders';
import { escapeXmlAttr } from '../../utils/xml';
import type { IAdtGroupReference } from './codeSets';

/**
 * What an activation run is doing — `/activation/runs/{runId}`.
 *
 * One request, and the document as it arrived. `withLongPolling` reaches the
 * wire, so it is a parameter: the server holds the request open rather than
 * answering immediately, which is how a caller waits without a tight loop.
 *
 * **The reading is the caller's.** The document carries `runs:status` —
 * `finished`, `error`, `failed`, or `running` while it runs, with its
 * progress in the separate attributes `progressMessage` and
 * `progressPercentage` (measured on premise and on the cloud) — and which of
 * those ends a wait is their decision. This package used to loop here
 * with a sixty-second ceiling and a one-second interval, treat `error` and
 * `failed` as a thrown exception, and answer nothing about the rest.
 */
export async function getActivationRun(
  connection: IAbapConnection,
  runId: string,
  options?: { withLongPolling?: boolean },
): Promise<IAdtWireResponse> {
  const query = options?.withLongPolling ? '?withLongPolling=true' : '';

  return connection.makeAdtRequest({
    url: `/sap/bc/adt/activation/runs/${runId}${query}`,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: 'application/xml, application/vnd.sap.adt.backgroundrun.v1+xml',
    },
  });
}

/**
 * Get activation results
 */
export async function getActivationResults(
  connection: IAbapConnection,
  runId: string,
): Promise<IAdtWireResponse> {
  const url = `/sap/bc/adt/activation/results/${runId}`;

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: 'application/xml',
    },
  });
}

/**
 * A reference's address: the one its code names, except a text elements
 * reference (`PROG/PX`) that carries its own `uri` — a function group's text
 * elements are `PROG/PX` at `/sap/bc/adt/textelements/functiongroups/{group}`
 * (measured on premise, the URI deciding), and the tables keep one
 * collection per code, so the reference's `uri` says which
 * (interfaces-adt 30.0.0: activation stays on `IObjectReference.uri`).
 */
function referenceUri(obj: IAdtGroupReference<AdtAddressableCode>): string {
  if (obj.type === 'PROG/PX' && obj.uri) return obj.uri;
  return buildObjectUri(obj.name, obj.type, obj.parentName);
}

/** What a group activation takes: an object by name, or SAP's own reference. */
export type ActivationReference =
  | IAdtGroupReference<AdtAddressableCode>
  | IAdtListedReference;

/** The references given by name: what this library addresses, and checks. */
export function byNameAmong(
  objects: readonly ActivationReference[],
): IAdtGroupReference<AdtAddressableCode>[] {
  const byName: IAdtGroupReference<AdtAddressableCode>[] = [];
  for (const object of objects) {
    if (!('listed' in object)) byName.push(object);
  }
  return byName;
}

/**
 * SAP's own reference: its uri, type and name as given, escaped. Nothing is
 * built, looked up or added — `adtcore:parentUri` least of all: with it SAP
 * activated a program's text elements alone, left the source inactive and
 * still answered `activationExecuted="true"` (measured on premise, 2026-12-30).
 */
function listedReference({ listed }: IAdtListedReference): string {
  return `  <adtcore:objectReference adtcore:uri="${escapeXmlAttr(listed.uri)}" adtcore:type="${escapeXmlAttr(listed.type)}" adtcore:name="${escapeXmlAttr(listed.name)}"/>`;
}

/**
 * The body of a group activation: one `adtcore:objectReference` per object,
 * with its uri, type and name, in the order given. Both group members send it —
 * `activateObjectsGroup` to `/activation/runs`, `activateObjects` to
 * `/activation` — so the two bodies cannot drift apart.
 */
function groupActivationBody(objects: readonly ActivationReference[]): string {
  const objectReferences = objects
    .map((obj) => {
      if ('listed' in obj) return listedReference(obj);
      const uri = referenceUri(obj);
      return `  <adtcore:objectReference adtcore:uri="${uri}" adtcore:type="${obj.type}" adtcore:name="${obj.name}"/>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
${objectReferences}
</adtcore:objectReferences>`;
}

/**
 * Activate multiple objects in a group (with session support)
 *
 * One POST — `/sap/bc/adt/activation/runs?method=activate` — answered as it
 * came: `202` with the run id in `Location`. Waiting on the run
 * (`getActivationRun`) and fetching what it produced (`getActivationResults`)
 * are the caller's next requests; `utilActivationRunId` and `extractRunId` (a caller's
 * strategy) read the id.
 *
 * This function allows activating multiple objects of different types in a single request.
 * Useful for activating related objects together (e.g., BDEF + CDS view).
 *
 * @param connection - ABAP connection instance
 * @param objects - Array of objects to activate
 * @param preauditRequested - Request pre-audit before activation (default: false)
 * @returns The answer to the POST, as it came
 *
 * @example
 * ```typescript
 * // Activate BDEF and related CDS view together
 * const objects = [
 *   {
 *     type: 'BDEF/BDO',
 *     name: 'ZDEMO_I_CDS_VIEW'
 *   },
 *   {
 *     type: 'DDLS/DF',
 *     name: 'ZDEMO_C_CDS_VIEW'
 *   }
 * ];
 *
 * const result = await activateObjectsGroup(connection, objects);
 * ```
 */
export async function activateObjectsGroup(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  objects: readonly ActivationReference[],
  preauditRequested: boolean = false,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `/sap/bc/adt/activation/runs?method=activate&preauditRequested=${preauditRequested}`,
    method: 'POST',
    timeout: 0,
    data: groupActivationBody(objects),
    headers: requestHeaders(headers),
  });
}

/**
 * Activate several objects synchronously — one POST to
 * `/sap/bc/adt/activation?method=activate`, with the body
 * {@link activateObjectsGroup} sends to `/activation/runs`. The answer is in
 * its body (`chkl:messages`, `ioc:inactiveObjects`, or nothing), as it came.
 * A system whose discovery does not list `/activation/runs` offers this one.
 */
export async function activateObjects(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  objects: readonly ActivationReference[],
  preauditRequested: boolean,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `/sap/bc/adt/activation?method=activate&preauditRequested=${preauditRequested}`,
    method: 'POST',
    timeout: 0,
    data: groupActivationBody(objects),
    headers: requestHeaders(headers),
  });
}
