/**
 * Check variant delete: one `DELETE` on its own address under the caller's
 * lock, as measured on SAP_BASIS 816 (2026-12-29: `200` with an empty body,
 * then the read answers `404` "Error while importing object … from the
 * database").
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { CHECK_VARIANT } from '../../endpoints/objects';
import { writeQuery } from '../../utils/internalUtils';
import { requestHeaders } from '../../utils/requestHeaders';
import type { IDeleteCheckVariantParams } from './types';

export async function deleteCheckVariant(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  args: IDeleteCheckVariantParams,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.uri(args.check_variant_name)}${writeQuery(lockHandle, args.transport_request)}`,
    method: 'DELETE',
    timeout: 0,
    headers: requestHeaders(headers),
  });
}
