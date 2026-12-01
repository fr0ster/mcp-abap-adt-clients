/**
 * Domain read operations
 */

import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_DOMAIN, ACCEPT_TRANSPORT } from '../../constants/contentTypes';
import { DOMAIN, transportUri } from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import type { IReadOptions } from '../shared/types';

/**
 * Get ABAP domain
 * @param connection - ABAP connection
 * @param domainName - Domain name
 * @param options - Optional read options
 * @param options.withLongPolling - If true, adds ?withLongPolling=true to wait for object to become available
 *                                  Useful after create/activate operations to wait until object is ready
 */
export async function getDomain(
  connection: IAbapConnection,
  domainName: string,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  const url = `${DOMAIN.uri(domainName)}${readQuery(options?.version, options?.withLongPolling)}`;

  return sendRead(
    connection,
    {
      url,
      method: 'GET',
      timeout: 0,
      headers: {
        Accept: options?.accept ?? ACCEPT_DOMAIN,
      },
    },
    options,
  );
}

/**
 * Get transport request for ABAP domain
 * @param connection - SAP connection
 * @param domainName - Domain name
 * @param options - Optional read options
 * @param options.withLongPolling - If true, adds ?withLongPolling=true to wait for object to become available
 *                                  Useful after create/activate operations to wait until object is ready
 * @returns Transport request information
 */
export async function getDomainTransport(
  connection: IAbapConnection,
  domainName: string,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  let url = `${transportUri(DOMAIN.uri(domainName))}`;
  if (options?.withLongPolling) {
    url += '?withLongPolling=true';
  }

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: options?.accept ?? ACCEPT_TRANSPORT,
    },
  });
}
