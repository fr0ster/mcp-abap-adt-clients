/**
 * The ATC check catalogue: two reads of the check variants' collection that
 * address no variant, one `GET` each, as measured on SAP_BASIS 816
 * (2026-12-29):
 *
 * - the form template — every check category and every check (`CHKO`) a
 *   variant can hold, each check with its parameters' definitions
 *   (`chkvFormTemplate:formTemplate`, about 335 KB). It answers
 *   `application/xml`; the type the discovery names,
 *   `application/vnd.sap.adt.chkvformtemplate+xml`, is refused `406`.
 *   `chkvName` changed nothing (the same bytes, measured), so none is sent.
 * - one check's defaults, `?test=<check>` — a JSON document (`checkName`,
 *   `parameters[]` of `name` and `value`) sent as `text/plain`, the shape a
 *   variant's `chkvcheck:parameterValueXml` holds.
 *
 * The check's name is sent as the caller gave it.
 */
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  ACCEPT_ATC_CHECK_DEFAULTS,
  ACCEPT_ATC_FORM_TEMPLATE,
} from '../../constants/contentTypes';
import { CHECK_VARIANT } from '../../endpoints/objects';

export async function getAtcFormTemplate(
  connection: IAbapConnection,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: CHECK_VARIANT.formTemplate,
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_ATC_FORM_TEMPLATE },
  });
}

export async function getAtcCheckDefaults(
  connection: IAbapConnection,
  checkName: string,
): Promise<IAdtWireResponse> {
  return connection.makeAdtRequest({
    url: `${CHECK_VARIANT.formTemplate}?test=${encodeURIComponent(checkName)}`,
    method: 'GET',
    timeout: 0,
    headers: { Accept: ACCEPT_ATC_CHECK_DEFAULTS },
    // The content is the text SAP sent: without this the HTTP wire parses
    // the JSON body, and `rawDocument` would answer it serialised again.
    rawText: true,
  });
}
