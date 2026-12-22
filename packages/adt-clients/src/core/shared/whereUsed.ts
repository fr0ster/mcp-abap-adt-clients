/**
 * Where-used operations for ABAP objects
 */

import type {
  IAdtHeaders,
  TextElementsWhereUsedContainer,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { AdtAddressableCode } from '../../endpoints/codes';
import { MESSAGE_CLASS, TEXT_ELEMENTS } from '../../endpoints/objects';
import { buildObjectUri } from '../../utils/activationUtils';
import { requestHeaders } from '../../utils/requestHeaders';
import {
  isSelectedAttribute,
  nameAttribute,
  replaceTypeTags,
  scopeResultAsScope,
  typeTagNameEnd,
  withoutXmlDeclaration,
} from '../../utils/scan';
import type { AdtCodes } from './codeSets';

/**
 * Modify where-used scope to enable/disable specific object types
 *
 * @param scopeXml - Scope XML from getWhereUsedScope()
 * @param options - Modification options
 * @returns Modified scope XML
 *
 * @example
 * const scopeResponse = await getWhereUsedScope(connection, { object_name: 'ZMY_CLASS', object_type: 'CLAS/OC' });
 * let scopeXml = scopeResponse.data;
 *
 * // Enable all types
 * scopeXml = modifyWhereUsedScope(scopeXml, { enableAll: true });
 *
 * // Enable specific types only
 * scopeXml = modifyWhereUsedScope(scopeXml, {
 *   enableOnly: ['CLAS/OC', 'INTF/OI', 'FUGR/FF']
 * });
 *
 * // Enable additional types (keeps existing selections)
 * scopeXml = modifyWhereUsedScope(scopeXml, {
 *   enable: ['FUGR/FF', 'TABL/DT']
 * });
 *
 * // Disable specific types
 * scopeXml = modifyWhereUsedScope(scopeXml, {
 *   disable: ['PROG/I', 'DEVC/K']
 * });
 */
export function modifyWhereUsedScope(
  scopeXml: string,
  options: {
    enableAll?: boolean;
    enableOnly?: string[];
    enable?: string[];
    disable?: string[];
  },
): string {
  // Each available type is a self-closing <ns:type .../> tag. The namespace
  // PREFIX is system-dependent (usagereferences: vs usageReferences:), so match
  // any prefix — hard-coding one made the rewrite a silent no-op on the other.
  // We rewrite ONLY the isSelected attribute per tag and never touch the opaque
  // <ns:payload> blob or attribute ordering — SAP emits attributes as
  // `isDefault isSelected name`, so logic must read `name` wherever it appears,
  // not assume it precedes isSelected.
  return replaceTypeTags(scopeXml, (tag) => {
    const name = nameAttribute(tag) ?? '';

    let selected: boolean | undefined;
    if (options.enableAll) {
      selected = true;
    } else if (options.enableOnly) {
      selected = options.enableOnly.includes(name);
    } else {
      if (options.enable?.includes(name)) selected = true;
      if (options.disable?.includes(name)) selected = false;
    }

    if (selected === undefined) return tag;
    return setIsSelected(tag, selected);
  });
}

/**
 * Set the isSelected attribute on a single <ns:type> tag, inserting it if
 * absent. Leaves all other attributes and their order intact. The namespace
 * prefix is matched (and preserved) rather than hard-coded.
 */
function setIsSelected(typeTag: string, selected: boolean): string {
  const value = selected ? 'true' : 'false';
  const present = isSelectedAttribute(typeTag);
  if (present) {
    return `${typeTag.slice(0, present.index)}isSelected="${value}"${typeTag.slice(present.index + present.length)}`;
  }
  const name = typeTagNameEnd(typeTag);
  if (!name) return typeTag;
  return `${typeTag.slice(0, name.end)} isSelected="${value}"${typeTag.slice(name.end)}`;
}

/**
 * What where-used addresses: every addressable code but a function include,
 * whose group the parameters have no field for (`FUGR/FF` names its group as
 * `GROUP|FM`). `VIEW/DV` included, as before 38.0.0. And a message of a
 * message class (`MSAG/NN`), which no other operation addresses: named
 * `CLASS|NNN`, addressed under its class (`MESSAGE_CLASS.message`).
 */
export type WhereUsedAddressCode =
  | Exclude<AdtAddressableCode, AdtCodes<'FUGR/I'>>
  | AdtCodes<'MSAG/NN'>;

/**
 * What the where-used requests take: the object's name, an addressable code
 * and, for `PROG/PX`, the container its text elements belong to — the typed
 * parameters (`IAdtWhereUsedParamsOf<V>`) require it there and refuse it
 * elsewhere (interfaces-adt 30.0.0).
 */
export interface IWhereUsedScopeRequest {
  readonly object_name: string;
  readonly object_type: WhereUsedAddressCode;
  readonly container?: TextElementsWhereUsedContainer | undefined;
}
export interface IWhereUsedRequest extends IWhereUsedScopeRequest {
  readonly scopeXml?: string | undefined;
}

/**
 * The address a where-used request asks about.
 *
 * `objectType` is a code of the ADT type tables (`CLAS/OC`, `BDEF/BDO`, …).
 * The friendly names this used to accept beside the codes (`class`,
 * `structure`, …) went with interfaces-adt 21.0.0, whose `object_type` is an
 * `AdtTypeCode`: one of them, `structure`, mapped to `STRU/DS`, a code no
 * release lists. A function module is named `GROUP|FM`, because the
 * parameters carry no separate group; a message of a message class is named
 * `CLASS|NNN` the same way (`FE|752`), and addressed as ADT spells it in the
 * class's document: `/sap/bc/adt/messageclass/fe/messages/752`, a shorter
 * number padded to three digits.
 *
 * Throws for a function module without its group, or a message without its
 * class or number — the caller's argument, found before any request is made.
 */
export function whereUsedObjectUri(
  objectName: string,
  objectType: WhereUsedAddressCode,
  container?: TextElementsWhereUsedContainer,
): string {
  // `PROG/PX` is a program's text elements and a function group's: both
  // resolve to `PROG/PX` and both are served (measured on premise), and the
  // container says which address. The tables keep one collection per code.
  if (objectType === 'PROG/PX' && container === 'functionGroup') {
    return TEXT_ELEMENTS.uri('functionGroup', objectName);
  }
  if (objectType === 'FUGR/FF') {
    const [group, fm] = objectName.split('|');
    if (!group || !fm) {
      throw new Error(
        `A function module is named GROUP|FM_NAME for where-used; got ${objectName}`,
      );
    }
    return buildObjectUri(fm, objectType, group);
  }
  if (objectType === 'MSAG/NN') {
    const parts = objectName.split('|');
    const [messageClass, number] = parts;
    if (parts.length !== 2 || !messageClass || !number) {
      throw new Error(
        `A message is named CLASS|NUMBER for where-used (e.g. FE|752); got ${objectName}`,
      );
    }
    if (!isMessageNumber(number)) {
      throw new Error(
        `A message number is one to three decimal digits (e.g. 752, 001, 1); got ${number}`,
      );
    }
    return MESSAGE_CLASS.message(messageClass, number);
  }
  return buildObjectUri(objectName, objectType);
}

/**
 * Whether `text` is a message number as SAP keeps it — a three-character
 * NUMC — before padding: one to three decimal digits. Anything else
 * (`1000`, `A`, `0752`, which SAP answers `500`) is the caller's argument.
 */
function isMessageNumber(text: string): boolean {
  if (text.length < 1 || text.length > 3) return false;
  for (const ch of text) {
    if (ch < '0' || ch > '9') return false;
  }
  return true;
}

/**
 * Get where-used scope configuration (Step 1 of 2)
 *
 * Returns available object types for where-used search.
 * Consumer can modify isSelected attributes before passing to getWhereUsed()
 *
 * @param connection - ABAP connection
 * @param params - Scope parameters
 * @returns Scope configuration XML with available object types
 *
 * @example
 * // Step 1: Get scope
 * const scopeResponse = await getWhereUsedScope(connection, {
 *   object_name: 'ZMY_CLASS',
 *   object_type: 'CLAS/OC'
 * });
 *
 * // Modify scope XML to select/deselect object types
 * let scopeXml = scopeResponse.data;
 * scopeXml = scopeXml.replace(/name="FUGR\/FF" isSelected="false"/, 'name="FUGR/FF" isSelected="true"');
 *
 * // Step 2: Execute search with modified scope
 * const result = await getWhereUsed(connection, {
 *   object_name: 'ZMY_CLASS',
 *   object_type: 'CLAS/OC',
 *   scopeXml: scopeXml
 * });
 */
export async function getWhereUsedScope(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  params: IWhereUsedScopeRequest,
): Promise<IAdtWireResponse> {
  const objectUri = whereUsedObjectUri(
    params.object_name,
    params.object_type,
    params.container,
  );
  const scopeUrl = `/sap/bc/adt/repository/informationsystem/usageReferences/scope?uri=${encodeURIComponent(objectUri)}`;
  const scopeRequestBody =
    '<?xml version="1.0" encoding="UTF-8"?><usagereferences:usageScopeRequest xmlns:usagereferences="http://www.sap.com/adt/ris/usageReferences"><usagereferences:affectedObjects/></usagereferences:usageScopeRequest>';

  return connection.makeAdtRequest({
    url: scopeUrl,
    method: 'POST',
    timeout: 0,
    data: scopeRequestBody,
    headers: requestHeaders(headers),
  });
}

/**
 * Get where-used references for ABAP object
 *
 * Posts directly to /usageReferences (the request the Eclipse ADT client
 * sends). An optional scope can be supplied to narrow the searched object types
 * server-side; when omitted, SAP applies its default scope. This function never
 * calls the /usageReferences/scope sub-resource itself — that resource is not
 * available on every system (see getWhereUsedScope).
 *
 * @param connection - ABAP connection
 * @param params - Where-used parameters
 * @param params.scopeXml - Optional scope XML from getWhereUsedScope(). When omitted, the search runs against SAP's default scope (unscoped).
 * @returns Where-used references
 */
export async function getWhereUsed(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  params: IWhereUsedRequest,
): Promise<IAdtWireResponse> {
  const objectUri = whereUsedObjectUri(
    params.object_name,
    params.object_type,
    params.container,
  );

  // Step 2: perform the actual where-used search.
  // We do NOT auto-fetch a default scope here. The Eclipse ADT client posts
  // directly to /usageReferences with a minimal request body and lets SAP apply
  // its default scope; the /usageReferences/scope sub-resource is not exposed on
  // every system (some S/4 releases answer 404 "No suitable resource found"), so
  // depending on it would break an otherwise-supported search. An explicit
  // <scope> is embedded only when the caller supplied one (the optional 2-step
  // optimisation that narrows the searched object types server-side).
  const searchUrl = `/sap/bc/adt/repository/informationsystem/usageReferences?uri=${encodeURIComponent(objectUri)}`;

  // When a scope is provided, extract the inner content of usageScopeResult and
  // re-wrap it as <ns:scope>. The namespace prefix is system-dependent
  // (usagereferences: vs usageReferences:), so capture and reuse it, and KEEP the
  // open tag's attributes ($2, i.e. the xmlns declaration) on <scope> so the
  // re-wrapped element stays namespace-bound regardless of which prefix SAP used.
  const scopeContent = params.scopeXml
    ? scopeResultAsScope(withoutXmlDeclaration(params.scopeXml))
    : '';

  const searchRequestBody = `<?xml version="1.0" encoding="UTF-8"?><usagereferences:usageReferenceRequest xmlns:usagereferences="http://www.sap.com/adt/ris/usageReferences"><usagereferences:affectedObjects/>${scopeContent}</usagereferences:usageReferenceRequest>`;

  return connection.makeAdtRequest({
    url: searchUrl,
    method: 'POST',
    timeout: 0,
    data: searchRequestBody,
    headers: requestHeaders(headers),
  });
}
