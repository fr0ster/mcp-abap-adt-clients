/**
 * Adobe form name validation: one `POST` to the validation collection, the
 * name, package and description as query parameters and no body, as measured
 * on S/4HANA 2025 (2026-12-24: `200`, `asx` `CHECK_RESULT` `X` for a free
 * name). Every value is sent as the caller gave it.
 */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_VALIDATION } from '../../constants/contentTypes';
import { ADOBE_FORM } from '../../endpoints/objects';

export async function validateAdobeFormName(
  connection: IAbapConnection,
  adobeFormName: string,
  packageName?: string,
  description?: string,
): Promise<IAdtWireResponse> {
  const query = new URLSearchParams({ objname: adobeFormName });
  if (packageName) query.append('packagename', packageName);
  if (description) query.append('description', description);
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.validation}?${query.toString()}`,
    method: 'POST',
    timeout: 0,
    headers: { Accept: ACCEPT_VALIDATION },
  });
}
