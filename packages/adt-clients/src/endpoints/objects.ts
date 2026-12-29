/**
 * Where each kind of ADT object lives — the one place an object address is
 * built.
 *
 * Every module used to build its own: 369 literals in 237 files, and five
 * type-to-address tables that had drifted apart (an enhancement sent to the
 * XSLT collection, an interface known by a type code ADT does not use). A
 * record per kind, with exactly the arguments its address needs, is what keeps
 * a program include, a function include and a class include from being taken
 * for one another — ATC finds a function include under its group and not under
 * `/programs/includes/`, measured on an on-premise and a cloud system
 * (2026-10-01).
 *
 * Paths are written out in full on purpose: the enforcement test reads every
 * string field of every record and forbids it anywhere else in `src/`.
 * `validation` is stated per kind because it is not derivable from the
 * collection. There is no lock builder: the `_action` query differs by module
 * and is not an address.
 *
 * Internal. Nothing here is exported from the package.
 */

import type { EnhancementType } from '@mcp-abap-adt/interfaces-adt';

/**
 * The only way a name enters an address: lowercased and percent-encoded, as in
 * the addresses ADT itself answers with. A namespace `/ABC/` becomes
 * `%2Fabc%2F`: encodeURIComponent's uppercase hex, which RFC 3986 makes
 * equivalent to the `%2f` ADT writes.
 */
export function seg(name: string): string {
  return encodeURIComponent(name.toLowerCase());
}

export const sourceUri = (objectUri: string): string =>
  `${objectUri}/source/main`;
export const versionsUri = (resourceUri: string): string =>
  `${resourceUri}/versions`;
export const transportUri = (objectUri: string): string =>
  `${objectUri}/transport`;

export type ClassIncludeKind =
  | 'definitions'
  | 'implementations'
  | 'macros'
  | 'testclasses'
  | 'main';

export type ODataServiceType = 'odatav2' | 'odatav4';

export const PROGRAM = {
  collection: '/sap/bc/adt/programs/programs',
  validation: '/sap/bc/adt/programs/validation',
  uri: (name: string) => `/sap/bc/adt/programs/programs/${seg(name)}`,
  enhancementElements: (name: string) =>
    `${PROGRAM.uri(name)}/source/main/enhancements/elements`,
  enhancementOptions: (name: string) =>
    `${PROGRAM.uri(name)}/enhancements/options`,
} as const;

export const PROGRAM_INCLUDE = {
  collection: '/sap/bc/adt/programs/includes',
  validation: '/sap/bc/adt/includes/validation',
  uri: (name: string) => `/sap/bc/adt/programs/includes/${seg(name)}`,
  enhancementElements: (name: string) =>
    `${PROGRAM_INCLUDE.uri(name)}/source/main/enhancements/elements`,
  enhancementOptions: (name: string) =>
    `${PROGRAM_INCLUDE.uri(name)}/enhancements/options`,
  mainPrograms: (name: string) => `${PROGRAM_INCLUDE.uri(name)}/mainprograms`,
} as const;

export const CLASS = {
  collection: '/sap/bc/adt/oo/classes',
  validation: '/sap/bc/adt/oo/validation/objectname',
  uri: (name: string) => `/sap/bc/adt/oo/classes/${seg(name)}`,
  enhancementElements: (name: string) =>
    `${CLASS.uri(name)}/source/main/enhancements/elements`,
  enhancementOptions: (name: string) =>
    `${CLASS.uri(name)}/enhancements/options`,
} as const;

export const CLASS_INCLUDE = {
  uri: (className: string, kind: ClassIncludeKind) =>
    `${CLASS.uri(className)}/includes/${kind}`,
} as const;

export const INTERFACE = {
  collection: '/sap/bc/adt/oo/interfaces',
  validation: '/sap/bc/adt/oo/validation/objectname',
  uri: (name: string) => `/sap/bc/adt/oo/interfaces/${seg(name)}`,
} as const;

export const FUNCTION_GROUP = {
  collection: '/sap/bc/adt/functions/groups',
  validation: '/sap/bc/adt/functions/validation',
  uri: (name: string) => `/sap/bc/adt/functions/groups/${seg(name)}`,
  enhancementElements: (name: string) =>
    `${FUNCTION_GROUP.uri(name)}/source/main/enhancements/elements`,
  enhancementOptions: (name: string) =>
    `${FUNCTION_GROUP.uri(name)}/enhancements/options`,
} as const;

export const FUNCTION_MODULE = {
  validation: '/sap/bc/adt/functions/validation',
  collection: (group: string) => `${FUNCTION_GROUP.uri(group)}/fmodules`,
  uri: (group: string, name: string) =>
    `${FUNCTION_GROUP.uri(group)}/fmodules/${seg(name)}`,
} as const;

export const FUNCTION_INCLUDE = {
  collection: (group: string) => `${FUNCTION_GROUP.uri(group)}/includes`,
  uri: (group: string, name: string) =>
    `${FUNCTION_GROUP.uri(group)}/includes/${seg(name)}`,
} as const;

export const PACKAGE = {
  collection: '/sap/bc/adt/packages',
  validation: '/sap/bc/adt/packages/validation',
  uri: (name: string) => `/sap/bc/adt/packages/${seg(name)}`,
} as const;

export const DDL_SOURCE = {
  collection: '/sap/bc/adt/ddic/ddl/sources',
  validation: '/sap/bc/adt/ddic/ddl/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/ddl/sources/${seg(name)}`,
} as const;

/** A classic DDIC view (`VIEW/DV`) — group operations address it here. */
export const DDIC_VIEW = {
  collection: '/sap/bc/adt/ddic/views',
  uri: (name: string) => `/sap/bc/adt/ddic/views/${seg(name)}`,
} as const;

export const TABLE = {
  collection: '/sap/bc/adt/ddic/tables',
  validation: '/sap/bc/adt/ddic/tables/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/tables/${seg(name)}`,
} as const;

/**
 * A table's technical settings (`TABL/DTT`): their own resource, beside the
 * table's, with their own lock.
 */
export const TABLE_SETTINGS = {
  collection: '/sap/bc/adt/ddic/db/settings',
  uri: (name: string) => `/sap/bc/adt/ddic/db/settings/${seg(name)}`,
} as const;

/**
 * The text elements of a program, a class or a function group: one address
 * per object, one sub-resource per part (`source/symbols`,
 * `source/selections`, `source/headings`). A function group goes by its plain
 * name (`…/functiongroups/{group}`; the `sapl{group}` form answers 404,
 * measured on premise).
 */
export const TEXT_ELEMENTS = {
  programs: '/sap/bc/adt/textelements/programs',
  classes: '/sap/bc/adt/textelements/classes',
  functionGroups: '/sap/bc/adt/textelements/functiongroups',
  uri: (kind: 'program' | 'class' | 'functionGroup', name: string) =>
    kind === 'program'
      ? `/sap/bc/adt/textelements/programs/${seg(name)}`
      : kind === 'class'
        ? `/sap/bc/adt/textelements/classes/${seg(name)}`
        : `/sap/bc/adt/textelements/functiongroups/${seg(name)}`,
} as const;

/** Structures, append structures included — ADT keeps both in one collection. */
export const STRUCTURE = {
  collection: '/sap/bc/adt/ddic/structures',
  validation: '/sap/bc/adt/ddic/structures/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/structures/${seg(name)}`,
  /** The DDIC element info: every component, includes and appends marked. */
  elementInfoCollection: '/sap/bc/adt/ddic/elementinfo',
  elementInfo: (name: string) =>
    `${STRUCTURE.elementInfoCollection}?path=${seg(name)}`,
} as const;

export const DOMAIN = {
  collection: '/sap/bc/adt/ddic/domains',
  validation: '/sap/bc/adt/ddic/domains/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/domains/${seg(name)}`,
} as const;

export const DATA_ELEMENT = {
  collection: '/sap/bc/adt/ddic/dataelements',
  validation: '/sap/bc/adt/ddic/dataelements/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/dataelements/${seg(name)}`,
} as const;

export const TABLE_TYPE = {
  collection: '/sap/bc/adt/ddic/tabletypes',
  validation: '/sap/bc/adt/ddic/tabletypes/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/tabletypes/${seg(name)}`,
} as const;

export const BEHAVIOR_DEFINITION = {
  collection: '/sap/bc/adt/bo/behaviordefinitions',
  validation: '/sap/bc/adt/bo/behaviordefinitions/validation',
  uri: (name: string) => `/sap/bc/adt/bo/behaviordefinitions/${seg(name)}`,
} as const;

export const SERVICE_DEFINITION = {
  collection: '/sap/bc/adt/ddic/srvd/sources',
  validation: '/sap/bc/adt/ddic/srvd/sources/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/srvd/sources/${seg(name)}`,
  /** The service definition's element info: its exposed entities. */
  elementInfoCollection: '/sap/bc/adt/ddic/srvd/elementinfo',
  elementInfo: (name: string) =>
    `${SERVICE_DEFINITION.elementInfoCollection}?path=${seg(name)}`,
} as const;

export const SERVICE_BINDING = {
  /**
   * The root the jobs and OData addresses hang off. Declared as a string so the
   * enforcement test sees it: the builders below are functions of the service
   * type, and a test that read only string fields would miss them.
   */
  root: '/sap/bc/adt/businessservices',
  release: '/sap/bc/adt/businessservices/release',
  collection: '/sap/bc/adt/businessservices/bindings',
  bindingTypes: '/sap/bc/adt/businessservices/bindings/bindingtypes',
  uri: (name: string) => `/sap/bc/adt/businessservices/bindings/${seg(name)}`,
  publishJobs: (type: ODataServiceType) =>
    `/sap/bc/adt/businessservices/${type}/publishjobs`,
  unpublishJobs: (type: ODataServiceType) =>
    `/sap/bc/adt/businessservices/${type}/unpublishjobs`,
  /**
   * The published OData service a binding exposes. The name goes in as given:
   * one caller uppercases a binding name, the other passes an object name
   * through, and neither case was measured.
   */
  odataService: (type: ODataServiceType, name: string) =>
    `/sap/bc/adt/businessservices/${type}/${encodeURIComponent(name)}`,
} as const;

export const ACCESS_CONTROL = {
  collection: '/sap/bc/adt/acm/dcl/sources',
  validation: '/sap/bc/adt/acm/dcl/validation',
  uri: (name: string) => `/sap/bc/adt/acm/dcl/sources/${seg(name)}`,
} as const;

/**
 * An Adobe form (`SFPF/5F`), on premise. The object's address is the one its
 * create answered in `Location`: the name lowercased under the collection
 * (measured 2026-12-24, one form created in `$TMP` and deleted).
 */
export const ADOBE_FORM = {
  collection: '/sap/bc/adt/formobjects/sfpf5f',
  validation: '/sap/bc/adt/formobjects/sfpf5f/validation',
  uri: (name: string) => `/sap/bc/adt/formobjects/sfpf5f/${seg(name)}`,
} as const;

/**
 * An ATC check variant (`CHKV/TYP`), on premise. The object's address is the
 * one its create answered in `Location`: the name lowercased under the
 * collection (measured on SAP_BASIS 816, 2026-12-29, one variant created in
 * `$TMP` and deleted). The form template — the check catalogue — lives under
 * the same collection and addresses no variant.
 */
export const CHECK_VARIANT = {
  collection: '/sap/bc/adt/atc/checkvariants',
  validation: '/sap/bc/adt/atc/checkvariants/validation',
  formTemplate: '/sap/bc/adt/atc/checkvariants/formtemplate',
  uri: (name: string) => `/sap/bc/adt/atc/checkvariants/${seg(name)}`,
} as const;

export const METADATA_EXTENSION = {
  collection: '/sap/bc/adt/ddic/ddlx/sources',
  validation: '/sap/bc/adt/ddic/ddlx/sources/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/ddlx/sources/${seg(name)}`,
} as const;

export const TRANSFORMATION = {
  collection: '/sap/bc/adt/xslt/transformations',
  /**
   * What the module sends, and wrong: it answers 404 on an on-premise and a
   * cloud system. Discovery documents
   * `/sap/bc/adt/xslt/transformations/{transformationname}/validation`, which
   * answers 400 asking for a `transformation` document in the body — a request
   * shape the module does not send, so the fix is not an address change.
   */
  validation: '/sap/bc/adt/xslt/validation',
  uri: (name: string) => `/sap/bc/adt/xslt/transformations/${seg(name)}`,
} as const;

/**
 * A type group (`TYPE/DG`). Its name goes into the path **as given**, encoded
 * and never case-folded: the measured requests address it in upper case and in
 * lower case alike, and the type group's own goal keeps every name as the
 * caller sent it.
 */
export const TYPE_GROUP = {
  collection: '/sap/bc/adt/ddic/typegroups',
  validation: '/sap/bc/adt/ddic/typegroups/validation',
  uri: (name: string) =>
    `/sap/bc/adt/ddic/typegroups/${encodeURIComponent(name)}`,
} as const;

export const MESSAGE_CLASS = {
  collection: '/sap/bc/adt/messageclass',
  validation: '/sap/bc/adt/messageclass/validation',
  uri: (name: string) => `/sap/bc/adt/messageclass/${seg(name)}`,
  /**
   * One message of the class (`MSAG/NN`), as ADT spells it in the class's
   * own document: the class lower-cased, the number in three digits
   * (`/sap/bc/adt/messageclass/fe/messages/001`). Where-used is the one
   * request that addresses a message alone. A number of digits shorter than
   * three is padded with zeros: measured on premise (2026-12-22),
   * `messages/1` answers 200 with no results for a message used in three
   * places, `messages/001` finds them. Any other number goes as given
   * (encoded): SAP answers for it itself.
   */
  message: (name: string, number: string) =>
    `${MESSAGE_CLASS.uri(name)}/messages/${encodeURIComponent(threeDigits(number))}`,
} as const;

export const FEATURE_TOGGLE = {
  collection: '/sap/bc/adt/sfw/featuretoggles',
  validation: '/sap/bc/adt/sfw/featuretoggles/validation',
  uri: (name: string) => `/sap/bc/adt/sfw/featuretoggles/${seg(name)}`,
  check: (name: string) => `${FEATURE_TOGGLE.uri(name)}/check`,
  states: (name: string) => `${FEATURE_TOGGLE.uri(name)}/states`,
  toggle: (name: string) => `${FEATURE_TOGGLE.uri(name)}/toggle`,
} as const;

/**
 * A message number in ADT's spelling: digits shorter than three padded with
 * leading zeros (`1` → `001`); anything else unchanged.
 */
function threeDigits(number: string): string {
  if (number.length >= 3) return number;
  for (const ch of number) {
    if (ch < '0' || ch > '9') return number;
  }
  return number.padStart(3, '0');
}

/**
 * A name in a definition read's address: percent-encoded, its case as given —
 * the name goes to SAP exactly as the caller wrote it (measured on ABAP cloud
 * and on premise, 2026-11-28: the definitions answer 200 at an uppercase,
 * a mixed-case and a lowercase address alike).
 */
function asGiven(name: string): string {
  return encodeURIComponent(name);
}

/** An application log object (`APLO/TYP`), read as its definition. */
export const APPLICATION_LOG = {
  collection: '/sap/bc/adt/applicationlog/objects',
  validation: '/sap/bc/adt/applicationlog/objects/validation',
  uri: (name: string) => `/sap/bc/adt/applicationlog/objects/${asGiven(name)}`,
} as const;

/** An application job catalog (`SAJC`), read as its definition. */
export const APPLICATION_JOB_CATALOG = {
  collection: '/sap/bc/adt/applicationjob/catalogs',
  uri: (name: string) => `/sap/bc/adt/applicationjob/catalogs/${asGiven(name)}`,
} as const;

/** An application job template (`SAJT`), read as its definition. */
export const APPLICATION_JOB_TEMPLATE = {
  collection: '/sap/bc/adt/applicationjob/templates',
  uri: (name: string) =>
    `/sap/bc/adt/applicationjob/templates/${asGiven(name)}`,
} as const;

/**
 * The ABAP keyword documentation: one collection, its forms told apart by
 * their query parameters (`query`, `object`, `uri`), none of them an address.
 */
export const KEYWORD_DOCUMENTATION = {
  collection: '/sap/bc/adt/docu/abap/langu',
} as const;

export const AUTHORIZATION_FIELD = {
  collection: '/sap/bc/adt/aps/iam/auth',
  validation: '/sap/bc/adt/aps/iam/auth/validation',
  uri: (name: string) => `/sap/bc/adt/aps/iam/auth/${seg(name)}`,
} as const;

/** The subtype is a path segment: `/enhancements/enhoxhb/<name>`. */
export const ENHANCEMENT = {
  root: '/sap/bc/adt/enhancements',
  collection: (type: EnhancementType | undefined) =>
    `/sap/bc/adt/enhancements/${type}`,
  uri: (type: EnhancementType | undefined, name: string) =>
    `/sap/bc/adt/enhancements/${type}/${seg(name)}`,
} as const;

export const SCALAR_FUNCTION = {
  collection: '/sap/bc/adt/ddic/dsfd/sources',
  validation: '/sap/bc/adt/ddic/dsfd/sources/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/dsfd/sources/${seg(name)}`,
} as const;

export const SCALAR_FUNCTION_IMPLEMENTATION = {
  collection: '/sap/bc/adt/ddic/dsfi',
  validation: '/sap/bc/adt/ddic/dsfi/validation',
  uri: (name: string) => `/sap/bc/adt/ddic/dsfi/${seg(name)}`,
} as const;

export const TRANSPORT_REQUEST = {
  collection: '/sap/bc/adt/cts/transportrequests',
  /**
   * Not `seg`: a request number is case-sensitive in the address — as given it
   * answers 200, lowercased 404, on an on-premise and a cloud system alike
   * (2026-10-01).
   */
  uri: (number: string) =>
    `/sap/bc/adt/cts/transportrequests/${encodeURIComponent(number)}`,
  /** The organizer's *Sort and compress*, on a task. */
  sortAndCompress: (number: string) =>
    `/sap/bc/adt/cts/transportrequests/${encodeURIComponent(number)}/sortandcompress`,
  /** The organizer's *Move Objects*, on the source task. */
  moveObjects: (number: string) =>
    `/sap/bc/adt/cts/transportrequests/${encodeURIComponent(number)}/moveobjects`,
} as const;

/** Every record by name — what the enforcement test reads. */
export const RECORDS = {
  PROGRAM,
  PROGRAM_INCLUDE,
  CLASS,
  CLASS_INCLUDE,
  INTERFACE,
  FUNCTION_GROUP,
  FUNCTION_MODULE,
  FUNCTION_INCLUDE,
  PACKAGE,
  DDL_SOURCE,
  DDIC_VIEW,
  TABLE,
  TABLE_SETTINGS,
  TEXT_ELEMENTS,
  STRUCTURE,
  DOMAIN,
  DATA_ELEMENT,
  TABLE_TYPE,
  BEHAVIOR_DEFINITION,
  SERVICE_DEFINITION,
  SERVICE_BINDING,
  ACCESS_CONTROL,
  ADOBE_FORM,
  CHECK_VARIANT,
  METADATA_EXTENSION,
  TRANSFORMATION,
  TYPE_GROUP,
  MESSAGE_CLASS,
  FEATURE_TOGGLE,
  APPLICATION_LOG,
  APPLICATION_JOB_CATALOG,
  APPLICATION_JOB_TEMPLATE,
  KEYWORD_DOCUMENTATION,
  AUTHORIZATION_FIELD,
  ENHANCEMENT,
  SCALAR_FUNCTION,
  SCALAR_FUNCTION_IMPLEMENTATION,
  TRANSPORT_REQUEST,
} as const;

/**
 * Where a reference leads: `POST …?uri=<reference>` answers an
 * `adtcore:objectReference` with the include and the start (`#start=l,c`).
 * Its discovery template is `/sap/bc/adt/navigation/target{?uri,filter,fullname}`.
 */
export const NAVIGATION = {
  target: '/sap/bc/adt/navigation/target',
} as const;

export const DEBUGGER = '/sap/bc/adt/debugger';
export const BATCH = {
  communication: '/sap/bc/adt/communication/batch',
  debugger: `${DEBUGGER}/batch`,
} as const;
