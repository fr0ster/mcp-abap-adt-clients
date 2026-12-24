/**
 * An Adobe form's layout (the XDP) and data schema (the XSD): the ADT actions
 * `download`, `upload` and `downloadxsd` of the server-driven framework, one
 * `POST` each, as measured on S/4HANA 2025 (2026-12-24, `$TMP` forms created
 * and deleted).
 *
 * - The action's address is the form's, with `/actions/<id>` and the query
 *   `objectUri` (the form's address), `OBJECT_NAME` (the name as the caller
 *   gave it) and `model_version` — `inactive` for the layout actions and
 *   `active` for `downloadxsd`, the versions measured.
 * - The body is an `actions:actionInput` whose `genericui:modelInstance`
 *   carries the form's `source/main` (the caller's `modelSource`), base64.
 * - `upload` adds an `actions:parameter` whose content is the base64 of the
 *   JSON `{"file": <base64 of the XDP>}`.
 * - `download` answers an `actions:actionResult` whose `genericui:content`
 *   is the base64 of the same JSON, `{}` when the form has no layout; `upload`
 *   one with `status="OK"` and a message; `downloadxsd` one shaped as
 *   `download`'s, whose `{file}` is the XSD (measured on an activated form
 *   with a data provider: a `schema` element naming the provider's entity).
 *
 * The answer is SAP's, as it came. The lock handle `upload` is given is not
 * sent: the measured upload, under a lock, carried none, and was read back
 * byte for byte; earlier research uploaded with no lock at all.
 */
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { CT_SERVER_DRIVEN_PARAMETER_CONTENT } from '../../constants/contentTypes';
import { ADOBE_FORM } from '../../endpoints/objects';
import { requestHeaders } from '../../utils/requestHeaders';

/** The actions of a form: its layout's two and its schema's. */
export type AdobeFormAction = 'download' | 'upload' | 'downloadxsd';

/** The model versions an action may be sent with. */
export type AdobeFormModelVersion = 'inactive' | 'active';

/**
 * The model version each action is sent with when the caller names none, as
 * measured: the layout's actions on the inactive model, the schema's on the
 * active one (the measured `downloadxsd` ran on an activated form).
 */
const MODEL_VERSION: Readonly<Record<AdobeFormAction, AdobeFormModelVersion>> =
  {
    download: 'inactive',
    upload: 'inactive',
    downloadxsd: 'active',
  };

/**
 * A text as the base64 of its UTF-8 bytes. The layout goes this way too,
 * whatever its XML declaration says: nothing here parses or transcodes it, so
 * its declaration must say UTF-8 or name no encoding (the contract's
 * `IAdtLayoutUpdatable.updateLayout`).
 */
const base64 = (text: string): string =>
  Buffer.from(text, 'utf8').toString('base64');

/** The action's body: the model instance, and for `upload` the file. */
export function layoutActionBody(
  modelSource: string,
  layout: string | undefined,
): string {
  const parameter =
    layout === undefined
      ? ''
      : `<actions:parameter><adtcore:content adtcore:type="${CT_SERVER_DRIVEN_PARAMETER_CONTENT}" adtcore:encoding="base64">${base64(JSON.stringify({ file: base64(layout) }))}</adtcore:content></actions:parameter>`;
  return `<?xml version="1.0" encoding="UTF-8"?><actions:actionInput xmlns:actions="http://www.sap.com/adt/actions" xmlns:genericui="http://www.sap.com/adt/genericui" xmlns:adtcore="http://www.sap.com/adt/core">${parameter}<genericui:modelInstance><genericui:source><adtcore:content adtcore:type="application/json" adtcore:encoding="base64">${base64(modelSource)}</adtcore:content></genericui:source></genericui:modelInstance></actions:actionInput>`;
}

export async function runAdobeFormAction(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  adobeFormName: string,
  action: AdobeFormAction,
  modelSource: string,
  layout: string | undefined,
  modelVersion: AdobeFormModelVersion | undefined,
): Promise<IAdtWireResponse> {
  const objectUri = ADOBE_FORM.uri(adobeFormName);
  const query = new URLSearchParams({
    objectUri,
    OBJECT_NAME: adobeFormName,
    model_version: modelVersion ?? MODEL_VERSION[action],
  });
  return connection.makeAdtRequest({
    url: `${objectUri}/actions/${action}?${query.toString()}`,
    method: 'POST',
    timeout: 0,
    data: layoutActionBody(modelSource, layout),
    headers: requestHeaders(headers),
  });
}
