import type {
  AdtObjectIdentity,
  IFunctionGroupConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  FUNCTION_GROUP,
  sourceUri,
  versionsUri,
} from '../../endpoints/objects';

const ACCEPT_VERSION_FEED = 'application/atom+xml;type=feed';

/**
 * The version history of the function group's main source — the Atom feed,
 * as it arrived.
 *
 * Measured on premise (SAP_BASIS 816, 2026-12-14): `…/source/main/versions`
 * answers the feed; `…/{name}/versions` is 404. Each entry's content is the
 * function pool's main source, `text/plain`. `objectVersions` in
 * @mcp-abap-adt/adt-strategies reads the feed into entries. A system without
 * the resource answers 404 or 406, which comes back as the transport's failure.
 */
export async function getFunctionGroupVersions(
  connection: IAbapConnection,
  config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: versionsUri(sourceUri(FUNCTION_GROUP.uri(config.functionGroupName))),
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_VERSION_FEED },
  });
}

/** The source of one version, by the `contentUri` its entry carried. */
export async function getFunctionGroupVersionSource(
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
