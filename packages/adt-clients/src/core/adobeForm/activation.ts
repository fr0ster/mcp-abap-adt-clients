/**
 * Adobe form activation: one `POST /sap/bc/adt/activation` naming the form.
 *
 * Its checklist is the answer, as SAP gave it. Measured on S/4HANA 2025
 * (2026-12-24): a form with no data provider answers `200` with
 * `activationExecuted="false"` and `SWB_TOOL(004)` "Data Provider is empty";
 * the form stays inactive. Whether that is a failure is the caller's
 * `analyse` to say.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ADOBE_FORM } from '../../endpoints/objects';
import { requestHeaders } from '../../utils/requestHeaders';
import { escapeXmlAttr } from '../../utils/xml';

export async function activateAdobeForm(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  adobeFormName: string,
  preauditRequested: boolean,
): Promise<IAdtWireResponse> {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:uri="${escapeXmlAttr(ADOBE_FORM.uri(adobeFormName))}" adtcore:name="${escapeXmlAttr(adobeFormName)}"/>
</adtcore:objectReferences>`;
  return connection.makeAdtRequest({
    url: `/sap/bc/adt/activation?method=activate&preauditRequested=${preauditRequested}`,
    method: 'POST',
    timeout: 0,
    data: body,
    headers: requestHeaders(headers),
  });
}
