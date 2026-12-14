import type {
  AdtObjectIdentity,
  IDomainConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { DOMAIN, versionsUri } from '../../endpoints/objects';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

/**
 * The version history of the domain — the Atom feed, as it arrived. A domain
 * has no source, so the feed hangs off the object itself:
 * `…/domains/{name}/versions` (measured on premise, SAP_BASIS 816,
 * 2026-12-14). `objectVersions` in @mcp-abap-adt/adt-strategies reads it into
 * entries. The list is all there is: SAP refuses an entry's content with
 * `403 ExceptionActionNotSupported`, so there is no member that reads it. A
 * system without the resource answers 404 or 406, which comes back as the
 * transport's failure.
 */
export async function getDomainVersions(
  connection: IAbapConnection,
  config: AdtObjectIdentity<IDomainConfig, 'domainName'>,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(DOMAIN.uri(config.domainName)),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}
