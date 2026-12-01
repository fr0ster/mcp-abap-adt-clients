/**
 * Transport read operations
 */

import type { IReadOptions } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { TRANSPORT_REQUEST } from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';

/**
 * Get ABAP transport request
 */
export async function getTransport(
  connection: IAbapConnection,
  transportNumber: string,
  options?: Pick<IReadOptions, 'ifNoneMatch'>,
): Promise<IAdtWireResponse> {
  const url = `${TRANSPORT_REQUEST.uri(transportNumber)}`;

  return sendRead(
    connection,
    {
      url,
      method: 'GET',
      timeout: 0,
      headers: {},
    },
    options,
  );
}
