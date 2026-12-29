/**
 * Check variant create: one `POST` of a `chkv:checkvariant` to the collection,
 * as measured on SAP_BASIS 816 (2026-12-29: `201`, `Location` the object's
 * address, the body its document; the variant is inactive and holds no
 * check). The checks are written afterwards, by `updateMetadata`.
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
import { CHECK_VARIANT } from '../../endpoints/objects';
import { createRequestHeaders } from '../../utils/requestHeaders';
import { escapeXmlAttr, languageAttributes } from '../../utils/xml';
import type { ICreateCheckVariantParams } from './types';

export async function createCheckVariant(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  args: ICreateCheckVariantParams,
): Promise<IAdtWireResponse> {
  const corrNr = args.transport_request
    ? `?corrNr=${encodeURIComponent(args.transport_request)}`
    : '';
  const description = escapeXmlAttr(args.description ?? '');
  const name = escapeXmlAttr(args.check_variant_name);
  const body = `<?xml version="1.0" encoding="UTF-8"?><chkv:checkvariant xmlns:chkv="http://www.sap.com/wbobj/atc/chkv" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="${description}"${languageAttributes(args.masterLanguage)} adtcore:name="${name}" adtcore:type="${TYPE_CODE.checkVariant}"><adtcore:packageRef adtcore:name="${escapeXmlAttr(args.package_name)}"/></chkv:checkvariant>`;
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.collection}${corrNr}`,
    method: 'POST',
    timeout: 0,
    data: body,
    headers: createRequestHeaders(headers, args.masterLanguage),
  });
}
