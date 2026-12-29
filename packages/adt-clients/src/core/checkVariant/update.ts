/**
 * Check variant document write: one `PUT` of the variant's own address under
 * the caller's lock, with `lockHandle` and, when given, `corrNr`. As measured
 * on SAP_BASIS 816 (2026-12-29, a `$TMP` variant): the read document with one
 * check added to `chkv:content`, sent as
 * `application/vnd.sap.adt.chkvv4+xml` (`Content-Type` and `Accept`),
 * answered `200` with the document SAP kept (the check in it) and a new ETag;
 * the variant stayed inactive until `activate`.
 *
 * The body is the caller's document, sent as its UTF-8 bytes: nothing here
 * builds, parses or corrects it. **The whole content, every time** — this is
 * a replace, never a merge: a check the document leaves out is not kept by
 * anything here. The answer is read with `rawText`, so the `metadataUpdated`
 * strategy gets the text SAP sent.
 *
 * The ETag carries the media type (`…application/vnd.sap.adt.chkvv4+xml…`,
 * measured), so a guarded write (`ifMatch`) drops the `charset` of the
 * `Content-Type` (`'dropped'`). A guarded write is not measured.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { CHECK_VARIANT } from '../../endpoints/objects';
import { writeQuery } from '../../utils/internalUtils';
import { updateRequestHeaders } from '../../utils/requestHeaders';
import type { IUpdateCheckVariantParams } from './types';

export async function updateCheckVariant(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  ifMatch: string | undefined,
  args: IUpdateCheckVariantParams,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.uri(args.check_variant_name)}${writeQuery(lockHandle, args.transport_request)}`,
    method: 'PUT',
    timeout: 0,
    data: Buffer.from(args.source, 'utf8'),
    headers: updateRequestHeaders(headers, ifMatch, 'dropped'),
    rawText: true,
  });
}
