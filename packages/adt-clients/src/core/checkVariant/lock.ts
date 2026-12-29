/** Check variant LOCK: one `POST ?_action=LOCK&accessMode=MODIFY`. */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_LOCK } from '../../constants/contentTypes';
import { CHECK_VARIANT } from '../../endpoints/objects';

export async function lockCheckVariant(
  connection: IAbapConnection,
  checkVariantName: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.uri(checkVariantName)}?_action=LOCK&accessMode=MODIFY`,
    method: 'POST',
    timeout: 0,
    headers: { Accept: ACCEPT_LOCK },
  });
}
