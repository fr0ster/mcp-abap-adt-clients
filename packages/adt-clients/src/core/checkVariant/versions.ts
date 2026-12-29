/**
 * Check variant versions, as measured on SAP_BASIS 816 (2026-12-29): the feed
 * is the variant's own address plus `/versions` (an Atom feed, one entry per
 * version, its `atom:content` `src` the version's content); a version's
 * content is a JSON document (`formatVersion`, `header`, `selectedChecks`),
 * read on an existing variant.
 */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_CHECK_VARIANT_VERSION } from '../../constants/contentTypes';
import { CHECK_VARIANT, versionsUri } from '../../endpoints/objects';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

export async function getCheckVariantVersions(
  connection: IAbapConnection,
  checkVariantName: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(CHECK_VARIANT.uri(checkVariantName)),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}

export async function getCheckVariantVersionSource(
  connection: IAbapConnection,
  contentUri: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: contentUri,
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_CHECK_VARIANT_VERSION },
    // The content is the text SAP sent: without this the HTTP wire parses
    // the JSON body, and `rawDocument` would answer it serialised again.
    rawText: true,
  });
}
