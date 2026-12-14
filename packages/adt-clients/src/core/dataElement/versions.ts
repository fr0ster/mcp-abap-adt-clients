import type {
  AdtObjectIdentity,
  IDataElementConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { DATA_ELEMENT, versionsUri } from '../../endpoints/objects';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

/**
 * The version history of the data element — the Atom feed, as it arrived.
 * A data element has no source, so the feed hangs off the object itself:
 * `…/dataelements/{name}/versions` (measured on premise, SAP_BASIS 816,
 * 2026-12-14). `objectVersions` in @mcp-abap-adt/adt-strategies reads it into
 * entries. The list is all there is: SAP refuses an entry's content with
 * `403 ExceptionActionNotSupported` ("Request version for DTEL is not
 * supported"), so there is no member that reads it. A system without the
 * resource answers 404 or 406, which comes back as the transport's failure.
 */
export async function getDataElementVersions(
  connection: IAbapConnection,
  config: AdtObjectIdentity<IDataElementConfig, 'dataElementName'>,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(DATA_ELEMENT.uri(config.dataElementName)),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}
