import type { AdtReadVersion } from '@mcp-abap-adt/interfaces-adt';
/**
 * TableType read operations
 */

import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { HttpError } from '@mcp-abap-adt/interfaces-network';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import {
  ACCEPT_SOURCE,
  ACCEPT_TRANSPORT,
  CT_TABLE_TYPE,
} from '../../constants/contentTypes';
import { sourceUri, TABLE_TYPE, transportUri } from '../../endpoints/objects';
import { propertyOf } from '../../utils/ownValue';
import { sendRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import type { IReadOptions } from '../shared/types';

/**
 * Get ABAP table type metadata (without source code)
 */
export async function getTableTypeMetadata(
  connection: IAbapConnection,
  tableTypeName: string,
  options?: IReadOptions,
  logger?: ILogger,
): Promise<IAdtWireResponse> {
  const url = `${TABLE_TYPE.uri(tableTypeName)}${readQuery(options?.version, options?.withLongPolling)}`;
  const acceptHeader = options?.accept ?? CT_TABLE_TYPE;

  try {
    return await sendRead(
      connection,
      {
        url,
        method: 'GET',
        timeout: 0,
        headers: {
          Accept: acceptHeader,
        },
      },
      options,
    );
  } catch (error: unknown) {
    const response = propertyOf(error, 'response');
    const data = propertyOf(response, 'data');
    // Output full error response as-is for debugging
    const status = propertyOf(response, 'status') || 'unknown';
    const statusText = propertyOf(response, 'statusText') || '';
    const responseHeaders = JSON.stringify(
      propertyOf(response, 'headers') || {},
      null,
      2,
    );
    const responseData = data
      ? typeof data === 'string'
        ? data
        : JSON.stringify(data, null, 2)
      : propertyOf(error, 'message') || 'No response data';

    const fullError = `getTableTypeMetadata failed for ${tableTypeName}
HTTP Status: ${status} ${statusText}
Response Headers: ${responseHeaders}
Response Data: ${responseData}
Request URL: ${url}
Request Headers: ${JSON.stringify({ Accept: acceptHeader }, null, 2)}`;

    logger?.error?.(fullError);

    throw error;
  }
}

/**
 * Get ABAP table type source code (DDL)
 */
export async function getTableTypeSource(
  connection: IAbapConnection,
  tableTypeName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
  logger?: ILogger,
): Promise<IAdtWireResponse> {
  const versionParam = version ? `version=${version}` : '';
  const longPollingParam = options?.withLongPolling
    ? 'withLongPolling=true'
    : '';

  const queryParams = [versionParam, longPollingParam]
    .filter(Boolean)
    .join('&');
  const query = queryParams ? `?${queryParams}` : '';

  const url = `${sourceUri(TABLE_TYPE.uri(tableTypeName))}${query}`;

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: options?.accept ?? ACCEPT_SOURCE,
    },
  });
}

/**
 * Get transport request for ABAP table type
 * @param connection - SAP connection
 * @param tableTypeName - Table type name
 * @returns Transport request information
 */
export async function getTableTypeTransport(
  connection: IAbapConnection,
  tableTypeName: string,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  const query = options?.withLongPolling ? '?withLongPolling=true' : '';
  const url = `${transportUri(TABLE_TYPE.uri(tableTypeName))}${query}`;

  return connection.makeAdtRequest({
    url,
    method: 'GET',
    timeout: 0,
    headers: {
      Accept: options?.accept ?? ACCEPT_TRANSPORT,
    },
  });
}
