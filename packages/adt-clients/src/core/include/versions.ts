import type {
  AdtObjectIdentity,
  IIncludeConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  PROGRAM_INCLUDE,
  sourceUri,
  versionsUri,
} from '../../endpoints/objects';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

/**
 * The version history of the include's source — the Atom feed, as it arrived.
 *
 * Measured on premise (SAP_BASIS 816, 2026-12-14): `…/source/main/versions`
 * answers the feed, and each entry's content reads as `text/plain`. A class
 * enhancement's includes (`<ENHO>======E`, `…EIMP`) answer here too, while
 * their `/source/main` is refused. `objectVersions` in
 * @mcp-abap-adt/adt-strategies reads the feed into entries. A system without
 * the resource answers 404 or 406, which comes back as the transport's failure.
 */
export async function getIncludeVersions(
  connection: IAbapConnection,
  config: AdtObjectIdentity<IIncludeConfig, 'includeName'>,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(sourceUri(PROGRAM_INCLUDE.uri(config.includeName))),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}

/** The source of one version, by the `contentUri` its entry carried. */
export async function getIncludeVersionSource(
  connection: IAbapConnection,
  contentUri: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: contentUri,
    method: 'GET',
    timeout: 0,
    headers: { Accept: 'text/plain' },
  });
}
