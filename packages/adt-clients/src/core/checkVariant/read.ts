/**
 * Check variant read: the `chkv:checkvariant` document, one `GET`, as
 * measured on SAP_BASIS 816 (2026-12-29: `200`,
 * `application/vnd.sap.adt.chkvv4+xml`; `?version=inactive` and
 * `?version=active` answered too). A variant is its document — its checks and
 * their parameter values are in `chkv:content` — and has no `source/main`.
 */
import type { AdtReadVersion } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_CHECK_VARIANT } from '../../constants/contentTypes';
import { CHECK_VARIANT } from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import type { IReadOptions } from '../shared/types';

export async function getCheckVariant(
  connection: IAbapConnection,
  checkVariantName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  return sendRead(
    connection,
    {
      url: `${CHECK_VARIANT.uri(checkVariantName)}${readQuery(version, options?.withLongPolling)}`,
      method: 'GET',
      timeout: 0,
      headers: { Accept: options?.accept ?? ACCEPT_CHECK_VARIANT },
    },
    options,
  );
}
