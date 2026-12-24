/** Adobe form UNLOCK: one `POST ?_action=UNLOCK&lockHandle=…`. */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ADOBE_FORM } from '../../endpoints/objects';

export async function unlockAdobeForm(
  connection: IAbapConnection,
  adobeFormName: string,
  lockHandle: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.uri(adobeFormName)}?_action=UNLOCK&lockHandle=${encodeURIComponent(lockHandle)}`,
    method: 'POST',
    timeout: 0,
  });
}
