/** Adobe form LOCK: one `POST ?_action=LOCK&accessMode=MODIFY`. */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_LOCK } from '../../constants/contentTypes';
import { ADOBE_FORM } from '../../endpoints/objects';

export async function lockAdobeForm(
  connection: IAbapConnection,
  adobeFormName: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${ADOBE_FORM.uri(adobeFormName)}?_action=LOCK&accessMode=MODIFY`,
    method: 'POST',
    timeout: 0,
    headers: { Accept: ACCEPT_LOCK },
  });
}
