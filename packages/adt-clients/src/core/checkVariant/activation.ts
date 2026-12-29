/**
 * Check variant activation: one `POST /sap/bc/adt/activation` naming the
 * variant.
 *
 * Its checklist is the answer, as SAP gave it. Measured on SAP_BASIS 816
 * (2026-12-29): a variant holding one check answered `200` with
 * `activationExecuted="true"` and no message. Whether an answer is a failure
 * is the caller's `analyse` to say.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { CHECK_VARIANT } from '../../endpoints/objects';
import { requestHeaders } from '../../utils/requestHeaders';
import { escapeXmlAttr } from '../../utils/xml';

export async function activateCheckVariant(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  checkVariantName: string,
  preauditRequested: boolean,
): Promise<IAdtWireResponse> {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:uri="${escapeXmlAttr(CHECK_VARIANT.uri(checkVariantName))}" adtcore:name="${escapeXmlAttr(checkVariantName)}"/>
</adtcore:objectReferences>`;
  return connection.makeAdtRequest({
    url: `/sap/bc/adt/activation?method=activate&preauditRequested=${preauditRequested}`,
    method: 'POST',
    timeout: 0,
    data: body,
    headers: requestHeaders(headers),
  });
}
