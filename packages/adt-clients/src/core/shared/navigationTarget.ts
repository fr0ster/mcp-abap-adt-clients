/**
 * Where a reference leads — `POST /sap/bc/adt/navigation/target?uri=…`.
 *
 * Measured on premise and on ABAP cloud (2026-11-28): an outline's name
 * fragment (`<include>/source/main#type=PROG%2FPU;name=…`) answers `200` with
 * an `adtcore:objectReference` whose `uri` is `<include>#start=line,column` —
 * the line of the element's statement, the column of its name. Several such
 * requests share one `/communication/batch` envelope on both systems, each
 * part answered as alone. A function group's local method's definition link is
 * refused on both (`400`, EU/061); a one-include program's answers a start on
 * premise. The start's include is the answer's: it may be another include of
 * the same object than the link's.
 */

import type { IAdtNavigationTargetOptions } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { NAVIGATION } from '../../endpoints/objects';
import { buildQueryString } from '../../utils/internalUtils';

/** The Accept the target answers by default (discovery lists `application/xml`). */
export const ACCEPT_NAVIGATION_TARGET = 'application/xml';

/** The body's type when the source is sent: SAP's handler reads it as plain text. */
export const CONTENT_TYPE_NAVIGATION_SOURCE = 'text/plain; charset=utf-8';

/**
 * One request. `uri` is the reference as given, encoded once as a query
 * value; `filter` and `fullname` only when given. `source`, when given, is
 * sent as the body exactly as it is, `text/plain`: SAP's handler
 * (`CL_SEDI_ADT_RES_NAVIGATION=>POST`) reads it as `source_code` and
 * navigates from the cursor in it (measured on premise, 2026-11-29: a local
 * class's link answers its `CLASS … DEFINITION` with its include's source,
 * its `IMPLEMENTATION` without). No `source`, no body and no `Content-Type`.
 */
export async function getNavigationTarget(
  connection: IAbapConnection,
  uri: string,
  options?: IAdtNavigationTargetOptions,
): Promise<IAdtWireResponse> {
  const query = buildQueryString({
    uri,
    filter: options?.filter,
    fullname: options?.fullname,
  });
  const accept = options?.accept ?? ACCEPT_NAVIGATION_TARGET;
  const source = options?.source;
  if (source === undefined)
    return connection.makeAdtRequest({
      url: `${NAVIGATION.target}?${query}`,
      method: 'POST',
      timeout: 0,
      headers: { Accept: accept },
    });
  return connection.makeAdtRequest({
    url: `${NAVIGATION.target}?${query}`,
    method: 'POST',
    timeout: 0,
    data: source,
    headers: {
      Accept: accept,
      'Content-Type': CONTENT_TYPE_NAVIGATION_SOURCE,
    },
  });
}
