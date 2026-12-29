/**
 * Check variant name validation: one `POST` to the validation collection, the
 * name, package and description as query parameters and no body, as measured
 * on SAP_BASIS 816 (2026-12-29: `200`, `asx` `CHECK_RESULT` `X` for a free
 * name; a taken one `400` `InvalidObjName` "… already exists"). It creates
 * nothing. Every value is sent as the caller gave it.
 */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_VALIDATION } from '../../constants/contentTypes';
import { CHECK_VARIANT } from '../../endpoints/objects';

export async function validateCheckVariantName(
  connection: IAbapConnection,
  checkVariantName: string,
  packageName?: string,
  description?: string,
): Promise<IAdtWireResponse> {
  const query = new URLSearchParams({ objname: checkVariantName });
  if (packageName) query.append('packagename', packageName);
  if (description) query.append('description', description);
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.validation}?${query.toString()}`,
    method: 'POST',
    timeout: 0,
    headers: { Accept: ACCEPT_VALIDATION },
  });
}
