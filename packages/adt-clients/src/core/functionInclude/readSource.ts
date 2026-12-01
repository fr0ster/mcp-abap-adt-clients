import type {
  AdtReadVersion,
  IReadOptions,
} from '@mcp-abap-adt/interfaces-adt';
/**
 * FunctionInclude (FUGR/I) source read operations
 */

import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_SOURCE } from '../../constants/contentTypes';
import { FUNCTION_INCLUDE, sourceUri } from '../../endpoints/objects';
import { conditionalRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';

/**
 * Read function include source code.
 */
export async function readFunctionIncludeSource(
  connection: IAbapConnection,
  groupName: string,
  includeName: string,
  version?: AdtReadVersion,
  options?: Pick<IReadOptions, 'ifNoneMatch'>,
): Promise<IAdtWireResponse> {
  const url = `${sourceUri(FUNCTION_INCLUDE.uri(groupName, includeName))}${readQuery(version, undefined)}`;
  const { headers: conditionalHeaders, ...admission } =
    conditionalRead(options);

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      ...conditionalHeaders,
      Accept: ACCEPT_SOURCE,
    },
    ...admission,
  });
}
