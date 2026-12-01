/**
 * Include read.
 *
 * Metadata comes back as `include:abapInclude`; source is the usual
 * `source/main`. Note that a source read answers `200` with an EMPTY body when
 * the object exists but has no active version — it never 404s — so absence is
 * told by content, not by status.
 */

import type {
  AdtReadVersion,
  IReadOptions,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { conditionalRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import { CT_INCLUDE } from './create';
import { includeUrl } from './lock';

export async function getIncludeMetadata(
  connection: IAbapConnection,
  includeName: string,
  version?: AdtReadVersion,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${includeUrl(includeName)}${readQuery(version, undefined)}`,
    method: 'GET',
    timeout: 0,
    headers: { Accept: CT_INCLUDE },
  });
}

export async function getIncludeSource(
  connection: IAbapConnection,
  includeName: string,
  version?: AdtReadVersion,
  options?: Pick<IReadOptions, 'ifNoneMatch'>,
): Promise<IAdtWireResponse> {
  const query = version ? `?version=${version}` : '';
  const { headers: conditionalHeaders, ...admission } =
    conditionalRead(options);
  return connection.makeAdtRequest({
    url: `${includeUrl(includeName)}/source/main${query}`,
    method: 'GET',
    timeout: 0,
    headers: { ...conditionalHeaders, Accept: 'text/plain' },
    ...admission,
  });
}
