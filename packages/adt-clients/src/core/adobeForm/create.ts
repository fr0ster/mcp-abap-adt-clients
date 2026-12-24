/**
 * Adobe form create: one `POST` of a `blue:blueSource` to the collection, as
 * measured on S/4HANA 2025 (2026-12-24: `201`, `Location` the object's
 * address, the body its document; the form is inactive, with no layout).
 *
 * Every value is sent as the caller gave it, XML-escaped: no case change, no
 * truncation — the name's length (at most 30) is SAP's to refuse.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { TYPE_CODE } from '../../constants/typeCodes';
import { ADOBE_FORM } from '../../endpoints/objects';
import { createRequestHeaders } from '../../utils/requestHeaders';
import { escapeXmlAttr, languageAttributes } from '../../utils/xml';
import type { ICreateAdobeFormParams } from './types';

export async function createAdobeForm(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  args: ICreateAdobeFormParams,
): Promise<IAdtWireResponse> {
  const corrNr = args.transport_request
    ? `?corrNr=${encodeURIComponent(args.transport_request)}`
    : '';
  const description = escapeXmlAttr(args.description ?? '');
  const name = escapeXmlAttr(args.adobe_form_name);
  const languageVersion =
    args.abapLanguageVersion === undefined
      ? ''
      : ` adtcore:abapLanguageVersion="${escapeXmlAttr(args.abapLanguageVersion)}"`;
  const body = `<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="${description}"${languageVersion}${languageAttributes(args.masterLanguage)} adtcore:name="${name}" adtcore:type="${TYPE_CODE.adobeForm}">
  <adtcore:packageRef adtcore:name="${escapeXmlAttr(args.package_name)}"/>
</blue:blueSource>`;
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.collection}${corrNr}`,
    method: 'POST',
    timeout: 0,
    data: body,
    headers: createRequestHeaders(headers, args.masterLanguage),
  });
}
