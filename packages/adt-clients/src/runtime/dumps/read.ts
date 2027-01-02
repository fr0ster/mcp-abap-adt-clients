/**
 * Runtime Dumps (ABAP Short Dump Analysis)
 *
 * Provides functions for reading ABAP runtime dumps via ADT endpoints:
 * - List dumps feed with paging/query options
 * - List dumps by user
 * - Read dump by ID (default/summary/formatted view)
 * - Locate an include a dump names in its object's source
 */

import type {
  IDumpIncludeAddress,
  IRuntimeDumpReadOptions,
  IRuntimeDumpsListOptions,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';

// Declared once, in the contract; re-exported so importers here are unchanged.
// Declared once, in the contract; re-exported so importers here are unchanged.
// Declared once, in the contract; re-exported so importers here are unchanged.
export type {
  IRuntimeDumpReadOptions,
  IRuntimeDumpReadView,
  IRuntimeDumpsListOptions,
} from '@mcp-abap-adt/interfaces-adt';

function normalizeDumpId(dumpId: string): string {
  const normalized = dumpId?.trim();
  if (normalized.includes('/')) {
    throw new Error('Runtime dump ID must not contain "/"');
  }
  return normalized;
}

function appendIfDefined(
  params: URLSearchParams,
  key: string,
  value: string | number | undefined,
): void {
  if (value === undefined || value === null || value === '') {
    return;
  }
  params.set(key, String(value));
}

/**
 * Build a runtime dump ID prefix from its known components.
 *
 * The full dump ID is a compound key: `{datetime}{hostname}_{sysid}_{instance}{user}{client}{seq}`.
 * All fields except `seq` are typically available from external sources (e.g. CALM events).
 * Use this prefix with `from`/`to` time-range filtering to locate the exact dump entry.
 *
 * @example buildDumpIdPrefix('20260331215347', 'HOSTNAME', 'SID', '00')
 *          // => '20260331215347HOSTNAME_SID_00'
 */
export function buildDumpIdPrefix(
  datetime: string,
  hostname: string,
  sysid: string,
  instance: string,
): string {
  return `${datetime}${hostname}_${sysid}_${instance}`;
}

/**
 * Build ADT runtime dumps query expression for user filtering.
 *
 * @example and( equals( user, DEVELOPER ) )
 */
export function buildRuntimeDumpsUserQuery(user?: string): string | undefined {
  const normalized = user?.trim();
  if (!normalized) {
    return undefined;
  }
  return `and( equals( user, ${normalized} ) )`;
}

/**
 * List runtime dumps feed.
 */
export async function listRuntimeDumps(
  connection: IAbapConnection,
  options: IRuntimeDumpsListOptions = {},
): Promise<IAdtWireResponse> {
  const params = new URLSearchParams();

  appendIfDefined(params, '$query', options.query);
  appendIfDefined(params, '$inlinecount', options.inlinecount);
  appendIfDefined(params, '$top', options.top);
  appendIfDefined(params, '$skip', options.skip);
  appendIfDefined(params, '$orderby', options.orderby);
  appendIfDefined(params, 'from', options.from);
  appendIfDefined(params, 'to', options.to);

  const query = params.toString();
  const url = `/sap/bc/adt/runtime/dumps${query ? `?${query}` : ''}`;

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: 'application/atom+xml;type=feed',
    },
  });
}

/**
 * List runtime dumps filtered by user.
 */
export async function listRuntimeDumpsByUser(
  connection: IAbapConnection,
  user?: string,
  options: Omit<IRuntimeDumpsListOptions, 'query'> = {},
): Promise<IAdtWireResponse> {
  return listRuntimeDumps(connection, {
    ...options,
    query: buildRuntimeDumpsUserQuery(user),
  });
}

/**
 * Read a specific runtime dump by its dump ID.
 */
export async function getRuntimeDumpById(
  connection: IAbapConnection,
  dumpId: string,
  options: IRuntimeDumpReadOptions = {},
): Promise<IAdtWireResponse> {
  const normalized = normalizeDumpId(dumpId);
  const view = options.view || 'default';
  const suffix =
    view === 'summary' ? '/summary' : view === 'formatted' ? '/formatted' : '';
  const accept =
    view === 'summary'
      ? 'text/html'
      : view === 'formatted'
        ? 'text/plain'
        : 'application/vnd.sap.adt.runtime.dump.v1+xml';

  return connection.makeAdtRequest({
    url: `/sap/bc/adt/runtime/dump/${normalized}${suffix}`,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: accept,
    },
  });
}

/**
 * Where an include a dump's stack names is in its object's source: the
 * object and the line, as an object reference (`…/source/main#start=<line>`).
 *
 * The resource is the cross trace's (`/crosstrace/urimapping`), the one ADT
 * serves for a program, an include and a line. Measured on premise
 * 2027-01-02: a class pool's method include (`…CM003`, `…CM00D`) answers the
 * class and the line in its source, `…CCIMP` its local implementations, a
 * function group's include the function module.
 */
export async function locateDumpInclude(
  connection: IAbapConnection,
  address: IDumpIncludeAddress,
): Promise<IAdtWireResponse> {
  const params = new URLSearchParams();
  params.set('program', address.program);
  params.set('include', address.include);
  appendIfDefined(params, 'line', address.line);

  return connection.makeAdtRequest({
    url: `/sap/bc/adt/crosstrace/urimapping?${params.toString()}`,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: 'application/vnd.sap.adt.crosstrace.urimapping.v1+xml',
    },
  });
}
