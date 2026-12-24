/**
 * Adobe form delete: one `DELETE` on its own address under the caller's lock,
 * as measured on S/4HANA 2025 (2026-12-24: `200` with an empty body, then the
 * read answers `404`).
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ADOBE_FORM } from '../../endpoints/objects';
import { writeQuery } from '../../utils/internalUtils';
import { requestHeaders } from '../../utils/requestHeaders';
import type { IDeleteAdobeFormParams } from './types';

export async function deleteAdobeForm(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  args: IDeleteAdobeFormParams,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.uri(args.adobe_form_name)}${writeQuery(lockHandle, args.transport_request)}`,
    method: 'DELETE',
    timeout: 0,
    headers: requestHeaders(headers),
  });
}
