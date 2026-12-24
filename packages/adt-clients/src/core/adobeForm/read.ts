/**
 * Adobe form reads: the `blue:blueSource` document and the source
 * (`source/main`, a JSON document), one `GET` each, as measured on S/4HANA
 * 2025 (2026-12-24).
 */
import type { AdtReadVersion } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  ACCEPT_ADOBE_FORM,
  ACCEPT_ADOBE_FORM_SOURCE,
} from '../../constants/contentTypes';
import { ADOBE_FORM, sourceUri } from '../../endpoints/objects';
import { sendRead } from '../shared/conditionalRead';
import { readQuery } from '../shared/readQuery';
import type { IReadOptions } from '../shared/types';

/** The `blue:blueSource` document. */
export async function getAdobeForm(
  connection: IAbapConnection,
  adobeFormName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  return sendRead(
    connection,
    {
      url: `${ADOBE_FORM.uri(adobeFormName)}${readQuery(version, options?.withLongPolling)}`,
      method: 'GET',
      timeout: 0,
      headers: { Accept: options?.accept ?? ACCEPT_ADOBE_FORM },
    },
    options,
  );
}

/**
 * The source, `source/main`: a JSON document. The transport parses a JSON
 * answer, and the shipped `rawDocument` serialises it again.
 */
export async function getAdobeFormSource(
  connection: IAbapConnection,
  adobeFormName: string,
  version?: AdtReadVersion,
  options?: IReadOptions,
): Promise<IAdtWireResponse> {
  return sendRead(
    connection,
    {
      url: `${sourceUri(ADOBE_FORM.uri(adobeFormName))}${readQuery(version, options?.withLongPolling)}`,
      method: 'GET',
      timeout: 0,
      headers: { Accept: options?.accept ?? ACCEPT_ADOBE_FORM_SOURCE },
    },
    options,
  );
}
