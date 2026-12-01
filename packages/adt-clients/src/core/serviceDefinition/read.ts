import type { AdtReadVersion } from '@mcp-abap-adt/interfaces-adt';
/**
 * ServiceDefinition read operations
 */

import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import {
  ACCEPT_SOURCE,
  ACCEPT_TRANSPORT,
  CT_SERVICE_DEFINITION,
} from '../../constants/contentTypes';
import {
  SERVICE_DEFINITION,
  sourceUri,
  transportUri,
} from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import type { IReadOptions } from '../shared/types';

/**
 * Get ABAP service definition
 */
export async function getServiceDefinition(
  connection: IAbapConnection,
  serviceDefinitionName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
  logger?: ILogger,
): Promise<IAdtWireResponse> {
  const url = `${SERVICE_DEFINITION.uri(serviceDefinitionName)}${readQuery(version, options?.withLongPolling)}`;

  return sendRead(
    connection,
    {
      url,
      method: 'GET',
      timeout: 0,
      headers: {
        Accept: options?.accept ?? CT_SERVICE_DEFINITION,
      },
    },
    options,
  );
}

/**
 * Get service definition source code
 */
export async function getServiceDefinitionSource(
  connection: IAbapConnection,
  serviceDefinitionName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
  logger?: ILogger,
): Promise<IAdtWireResponse> {
  const queryParams: string[] = [];
  if (version) {
    queryParams.push(`version=${version}`);
  }
  if (options?.withLongPolling) {
    queryParams.push('withLongPolling=true');
  }
  const query = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
  const url = `${sourceUri(SERVICE_DEFINITION.uri(serviceDefinitionName))}${query}`;

  return sendRead(
    connection,
    {
      url,
      method: 'GET',
      timeout: 0,
      headers: {
        Accept: options?.accept ?? ACCEPT_SOURCE,
      },
    },
    options,
  );
}

/**
 * Get transport request for ABAP service definition
 * @param connection - SAP connection
 * @param serviceDefinitionName - Service definition name
 * @returns Transport request information
 */
export async function getServiceDefinitionTransport(
  connection: IAbapConnection,
  serviceDefinitionName: string,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  const query = options?.withLongPolling ? '?withLongPolling=true' : '';
  const url = `${transportUri(SERVICE_DEFINITION.uri(serviceDefinitionName))}${query}`;

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: options?.accept ?? ACCEPT_TRANSPORT,
    },
  });
}
