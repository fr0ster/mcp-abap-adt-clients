import type { AdtObjectIdentity } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { SERVICE_BINDING, versionsUri } from '../../endpoints/objects';
import type { IServiceBindingConfig } from './types';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

/**
 * The version history of the binding's document — the Atom feed, as it
 * arrived. A binding has no source, so the feed hangs off the object itself:
 * `…/bindings/{name}/versions` (measured on premise, SAP_BASIS 816,
 * 2026-12-14). `objectVersions` in @mcp-abap-adt/adt-strategies reads it into
 * entries. A system without the resource answers 404 or 406, which comes back
 * as the transport's failure.
 */
export async function getServiceBindingVersions(
  connection: IAbapConnection,
  config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(SERVICE_BINDING.uri(config.bindingName)),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}

/**
 * The content of one version, by the `contentUri` its entry carried. It is
 * JSON — `formatVersion`, `header`, `bindingType`, `bindingTypeCategory`,
 * `services` (measured on premise, 2026-12-14) — while the binding's own
 * document is XML.
 */
export async function getServiceBindingVersionSource(
  connection: IAbapConnection,
  contentUri: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: contentUri,
    method: 'GET',
    timeout: 0,
    headers: { Accept: 'application/json' },
    // The content is the text SAP sent: without this the HTTP wire parses
    // the JSON body, and `rawDocument` would answer it serialised again.
    rawText: true,
  });
}
