/**
 * An Adobe form's source write: one `PUT` of `source/main` under the caller's
 * lock, as measured on premise (2026-12-24, one `$TMP` form with a `$TMP`
 * data provider, activated and deleted).
 *
 * - The address is the source's, with `lockHandle` and, when given, `corrNr`.
 * - The body is the caller's JSON (the abap-file-formats `sfpf` document:
 *   `formatVersion`, `header`, `generalInformation`), sent as given: nothing
 *   here builds, parses or corrects it. The measured write sent
 *   `Content-Type: application/json; charset=utf-8`; the pair is the
 *   caller's.
 * - SAP answered `200`, the JSON it kept, and a new ETag.
 *
 * Byte for byte both ways. The body goes as its UTF-8 bytes: handed a string
 * under a JSON `Content-Type`, axios's default request transform trims it,
 * and wraps one that does not parse in a JSON string. Bytes it leaves alone,
 * and the RFC wire reads them as the same text. The answer is read with
 * `rawText`, so the HTTP wire does not parse it, and the `updated` strategy
 * gets the text SAP sent, its formatting included.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ADOBE_FORM, sourceUri } from '../../endpoints/objects';
import { writeQuery } from '../../utils/internalUtils';
import { updateRequestHeaders } from '../../utils/requestHeaders';
import type { IUpdateAdobeFormParams } from './types';

/**
 * Write the source.
 *
 * **The whole content, every time.** This is a replace, never a merge: SAP
 * rebuilds the form's settings from the JSON, so a field left out is gone.
 * Read what the form holds, change what you mean to change, and pass the
 * result.
 *
 * A guarded write (`ifMatch`) drops the `charset` of the `Content-Type`: the
 * form's ETag carries the media type (`…application/json_…`, measured on the
 * source read), which is the rule `'dropped'` states. Measured on premise
 * (2026-12-24): a guarded write with `application/json` (no `charset`)
 * answered `200`.
 */
export async function updateAdobeFormSource(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  ifMatch: string | undefined,
  args: IUpdateAdobeFormParams,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${sourceUri(ADOBE_FORM.uri(args.adobe_form_name))}${writeQuery(lockHandle, args.transport_request)}`,
    method: 'PUT',
    timeout: 0,
    data: Buffer.from(args.source, 'utf8'),
    headers: updateRequestHeaders(headers, ifMatch, 'dropped'),
    rawText: true,
  });
}

/**
 * Write the object metadata: one `PUT` of the form's own address (not
 * `source/main`) under the caller's lock, with `lockHandle` and, when given,
 * `corrNr`. The body is the caller's `blue:blueSource` document, sent as its
 * UTF-8 bytes, and the answer is read with `rawText`, for the reasons the
 * source write gives. The measured write sent
 * `application/vnd.sap.adt.blues.v1+xml` as both `Content-Type` and `Accept`;
 * the pair is the caller's.
 *
 * **The whole content, every time.** This is a replace, never a merge: what
 * the document leaves out is not kept by anything here.
 *
 * SAP's behaviour, measured on premise (2026-12-24, a `$TMP` form): on an
 * active form the write opens its inactive version — all four inactive rows,
 * the layout a copy of the active one — which a layout upload then
 * overwrites. SAP answered `200` with the document it kept and a new ETag,
 * whose media type is the `blues` one, so a guarded write drops the
 * `charset` (`'dropped'`).
 */
export async function updateAdobeFormMetadata(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  ifMatch: string | undefined,
  args: IUpdateAdobeFormParams,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.uri(args.adobe_form_name)}${writeQuery(lockHandle, args.transport_request)}`,
    method: 'PUT',
    timeout: 0,
    data: Buffer.from(args.source, 'utf8'),
    headers: updateRequestHeaders(headers, ifMatch, 'dropped'),
    rawText: true,
  });
}
