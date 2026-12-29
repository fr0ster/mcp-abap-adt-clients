/** Check variant UNLOCK: one `POST ?_action=UNLOCK&lockHandle=…`. */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { CHECK_VARIANT } from '../../endpoints/objects';

export async function unlockCheckVariant(
  connection: IAbapConnection,
  checkVariantName: string,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.uri(checkVariantName)}?_action=UNLOCK&lockHandle=${encodeURIComponent(lockHandle)}`,
    method: 'POST',
    timeout: 0,
  });
}
