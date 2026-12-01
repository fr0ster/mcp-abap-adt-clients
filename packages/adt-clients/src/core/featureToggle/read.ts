import type {
  AdtReadVersion,
  IReadOptions,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { ACCEPT_FEATURE_TOGGLE_METADATA } from '../../constants/contentTypes';
import { FEATURE_TOGGLE } from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';

// NOTE: withLongPolling is intentionally not accepted here. The SFW feature-
// toggle endpoint's support for it is unverified (on-prem only), so readiness
// reads are a plain GET. The public AdtFeatureToggle.read()/readMetadata()
// still accept withLongPolling to satisfy IAdtObject, but it is not forwarded.
export async function readFeatureToggle(
  connection: IAbapConnection,
  name: string,
  version?: AdtReadVersion,
  options?: Pick<IReadOptions, 'ifNoneMatch'>,
): Promise<IAdtWireResponse> {
  return sendRead(
    connection,
    {
      method: 'GET',
      url: `${FEATURE_TOGGLE.uri(name)}`,
      timeout: 0,
      params: version ? { version } : undefined,
      headers: { Accept: ACCEPT_FEATURE_TOGGLE_METADATA },
    },
    options,
  );
}
