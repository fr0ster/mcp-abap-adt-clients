import type { AdtReadVersion, IAnalyse } from '@mcp-abap-adt/interfaces-adt';
/**
 * AdtUtils - Utility Functions Wrapper
 *
 * Provides access to cross-cutting ADT utility functions that are NOT CRUD operations.
 * These functions don't implement IAdtObject interface because they are not object-specific CRUD operations.
 *
 * Utility functions include:
 * - Search operations
 * - Where-used analysis
 * - Inactive objects management
 * - Group activation/deletion
 * - Object metadata and source code reading
 * - SQL queries and table contents
 *
 * Usage:
 * ```typescript
 * const client = new AdtClient(connection, logger);
 * const utils = client.getUtils();
 *
 * // Search for objects
 * const searchResult = await utils.search({ query: 'Z*', objectType: 'CLAS' });
 *
 * // Get where-used references
 * const whereUsed = await utils.getWhereUsed({ object_name: 'ZMY_CLASS', object_type: 'CLAS/OC' });
 *
 * // Group activation
 * await utils.activateObjectsGroup([{ type: 'DOMA/DD', name: 'ZMY_DOMAIN' }]);
 * ```
 *
 * ## Six members removed, and what went with them
 *
 * `getTypeInfo`, `getTransaction`, `getBdef`, `getEnhancements`,
 * `getEnhancementSpot` and `getEnhancementImpl` had no callers. Not "few" —
 * every occurrence of those names in this repository and its siblings was their
 * own `@example` block, plus one legacy override that existed only to refuse
 * `getTransaction`.
 *
 * Three were a second door to a handler that is already typed, so nothing was
 * lost by closing them:
 *
 * | removed | same request, still available |
 * |---|---|
 * | `getBdef` | `AdtClient.getBehaviorDefinition().read()` |
 * | `getEnhancementImpl` | `AdtClient.getEnhancement().read()` |
 * | `getEnhancementSpot` | `AdtClient.getEnhancement().readMetadata()` |
 *
 * `getTypeInfo` was a fourth of that kind wearing a disguise: it asked
 * `/ddic/domains/{n}/source/main`, then `/ddic/dataelements/{n}`, then
 * `/ddic/tabletypes/{n}`, keeping whichever answered — three resources that
 * `getDomain()`, `getDataElement()` and `getTableType()` each read directly and
 * without guessing. Only its last resort was its own.
 *
 * That last resort is the one capability actually removed, and it is one
 * endpoint rather than two:
 *
 * ```
 * GET /sap/bc/adt/repository/informationsystem/objectproperties/values?uri={objectUri}
 * ```
 *
 * `getTypeInfo` reached it with a domain's uri and `getTransaction` with
 * `/sap/bc/adt/transactions/{name}` — the same request about different objects,
 * which is what made two members of it.
 *
 * It is exposed again as {@link AdtUtils.getObjectProperties}: one member for
 * the one endpoint, taking any object uri. A transaction is asked about by its
 * workbench uri, `/sap/bc/adt/vit/wb/object_type/trant/object_name/{name}`;
 * the `/sap/bc/adt/transactions/{name}` uri `getTransaction` sent is refused
 * with `422` (`SADT_RESOURCE` 042) on premise (SAP_BASIS 816, measured
 * 2026-10-21).
 *
 * The enhancement endpoint formerly
 * recorded here is now exposed by the typed host handlers:
 *
 * ```
 * GET /sap/bc/adt/oo/classes/{name}/source/main/enhancements/elements
 * ```
 *
 * Enhancement hosts now expose this through `readEnhancementElements` on
 * AdtClass, AdtProgram, AdtFunctionGroup and AdtInclude. Their
 * `readEnhancementOptions` member lists the places that can be enhanced.
 */

import type {
  AdtGroupOnlyCode,
  AdtOperation,
  AdtVariant,
  IAdtAnalyseOptions,
  IAdtCodedReference,
  IAdtDataPreview,
  IAdtDiscovery,
  IAdtError,
  IAdtGroupLifecycle,
  IAdtHeaders,
  IAdtListedReference,
  IAdtNavigationTargetOptions,
  IAdtNavigationTargetReadable,
  IAdtObjectAccess,
  IAdtObjectOutlineOptions,
  IAdtObjectOutlineReadable,
  IAdtObjectProperties,
  IAdtObjectSearch,
  IAdtOperationOptions,
  IAdtRepositoryStructure,
  IAdtResponse,
  IAdtSearchObjectsParamsOf,
  IAdtTypeCatalogue,
  IAdtVirtualFolders,
  IResultStrategy,
  IUtilResults,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { answering } from '../../utils/adtResponse';
import { withCallTimeout } from '../../utils/callTimeout';
import { withRequestTrace } from '../../utils/requestTrace';
import {
  type ResultStrategiesOf,
  type ResultValuesOf,
  rawDocument,
} from '../../utils/resultStrategy';
import { getAllTypes as getAllTypesUtil } from './allTypes';
import { getDiscovery as getDiscoveryUtil } from './discovery';
import {
  getServiceDefinitionElementInfo as getServiceDefinitionElementInfoUtil,
  getStructureElementInfo as getStructureElementInfoUtil,
} from './elementInfo';
import { fetchInactiveObjects } from './getInactiveObjects';
import {
  activateObjects,
  activateObjectsGroup,
  byNameAmong,
  getActivationResults,
  getActivationRun,
} from './groupActivation';
import { checkDeletionGroup, deleteObjectsGroup } from './groupDeletion';
import type { AdtLoggedOptions } from './handlerOptions';
import { getInclude as getIncludeUtil } from './include';
import { getNavigationTarget as getNavigationTargetUtil } from './navigationTarget';
import { fetchNodeStructure as fetchNodeStructureUtil } from './nodeStructure';
import { getObjectProperties as getObjectPropertiesUtil } from './objectProperties';
import {
  type AdtOutlineCode,
  getObjectOutline as getObjectOutlineUtil,
  getObjectStructure as getObjectStructureUtil,
} from './objectStructure';
import {
  getObjectMetadataUri,
  getObjectSourceUri,
  objectMetadataWire,
  objectSourceWire,
  supportsSourceCode,
} from './objectWire';
// Import utility functions
import { searchObjects } from './search';
import { getSqlQuery } from './sqlQuery';
import { getTableColumns, getTableContents } from './tableContents';
import { getTypeStructure as getTypeStructureUtil } from './typeStructure';
import { getVirtualFoldersContents } from './virtualFolders';
import {
  getWhereUsed,
  getWhereUsedScope,
  modifyWhereUsedScope,
  whereUsedObjectUri,
} from './whereUsed';

// Note: Application Logs and ATC Logs are in runtime/, not core
// They are accessed via AdtRuntime, not AdtUtils

// Note: DDIC Activation Graph is in runtime/logs/ddic.ts
// It is accessed via AdtRuntime.getDdicActivationGraph(), not AdtUtils

import type { AdtModernVariant } from '../../clients/variant';
import {
  type AdtAddressableCode,
  codeHas,
  isGroupOnlyCode,
} from '../../endpoints/codes';
import { buildObjectUri } from '../../utils/activationUtils';
// Import types
import {
  type AdtActivationCode,
  type AdtCodes,
  type AdtDeletionCheckCode,
  type AdtDeletionCode,
  type AdtMetadataReadCodeOf,
  type AdtSourceReadCode,
  type AdtSourceReadCodeOf,
  type AdtStructureCode,
  type AdtWhereUsedCode,
  type IAdtGroupReference,
  isActivatedWithoutTable,
  isMetadataReadCode,
  METADATA_READ,
  type ParentedArguments,
  type ParentedArgumentsBefore,
} from './codeSets';
import type {
  AdtSourceTypeCode,
  AdtTypeCode,
  IGetDiscoveryParams,
  IGetNodeContentsOptions,
  IGetSqlQueryParams,
  IGetTableContentsParams,
  IGetVirtualFoldersContentsParams,
  IGetWhereUsedParams,
  IGetWhereUsedScopeParams,
  IObjectReference,
  IReadOptions,
  ISearchObjectsParams,
} from './types';
import type { utilDocuments } from './utilResultSet';

/**
 * The codes a where-used parameter names on variant `V`: `AdtWhereUsedCode<V>`,
 * held to the contract's constraint (every code but `CLAS/OCX`, and the
 * group-only ones) so a generic `V` satisfies it — the two are the same set
 * per variant (`utilsTypedAtoms.test.ts`).
 */
type WhereUsedParamCode<V extends AdtVariant> = Extract<
  AdtWhereUsedCode<V>,
  Exclude<AdtTypeCode, AdtCodes<'CLAS/OCX'>> | AdtGroupOnlyCode
>;

/**
 * Declared against every atom, not only `IAdtSearchable`.
 *
 * `implements` here is what makes the compiler check this class against the
 * contract `getUtils()` hands out — the same reason decision 10 gives for a
 * factory returning a contract. Without it the class satisfies itself, and the
 * factory's declared type would be an assertion nobody verifies.
 *
 * **`IAdtSearchable` is no longer among them, and the compiler is why.** That
 * atom declares `search(criteria): Promise<ISearchResult[]>`; the information
 * system declares the same name answering `IAdtResponse`. One class cannot
 * satisfy both, and the disagreement is not cosmetic — it is the same member
 * described before and after this contract existed. `IAdtSearchable` migrates
 * with the rest of `@mcp-abap-adt/interfaces` (decision 19: member by member),
 * and until it does, the information system is the one this class answers to,
 * because that is what `getUtils()` hands out.
 *
 * **The package walk is gone, and with it `IAdtPackageBrowsing`.** A walk is
 * one node-structure request per object type plus a descent into subpackages,
 * so `IResultStrategy` — which takes one answer — could never be given for it,
 * and the class shipped one member per reading instead: a flat list and a tree.
 * That is the growth the strategy axis exists to prevent. The walk is assembled
 * by the caller over `fetchNodeStructure`, which is a single request and keeps
 * its `node` reading. The atom stays in `@mcp-abap-adt/interfaces` for whoever
 * implements it; this class no longer claims it.
 *
 * **Where-used and the group members answer to the typed atoms (39.0.0).**
 * They take `VIEW/DV` and require `parentName` for a parented code — the
 * references of `IAdtTypedWhereUsed<…, V>` and `IAdtTypedGroupLifecycle<…,
 * V>` — so the 21.0.0 atoms, whose `IObjectReference` holds only an
 * `AdtTypeCode`, are no longer declared for them: `IAdtWhereUsed` (and with
 * it `IAdtInformationSystem`, whose other three atoms are declared one by
 * one) and the three group members of `IAdtGroupLifecycle`. The typed atoms
 * are not in this list either, because the compiler cannot relate their code
 * sets to this class's while `V` is open; per variant they are held by
 * `utilsTypedAtoms.test.ts` — `AdtUtils<T, 'onprem'>`, `<T, 'cloud'>`
 * and `<T, 'basis740'>` each assignable to both.
 *
 * And it said a caller who needs another shape "passes a parser" to the sibling.
 * The parser overloads went in 30.0.0, when the reading became something
 * injected once rather than passed per call — and since 19.0.0 there is nothing
 * left that a reading cannot reach. Every member below that makes a request
 * takes its shape from a slot of the result set, all twenty-four of them. The three
 * that take none — `modifyWhereUsedScope`, `supportsSourceCode` and
 * `getObjectSourceUri` — make no request, so there is no answer for a strategy
 * to read.
 */

/**
 * Every object's address, built before a group request is sent. Inside
 * `answering` a type this library cannot address would come back as a resolved
 * `connection` failure — telling the caller to check the network about an
 * argument of theirs. Built here, it is thrown, as decision 15 wants for a
 * cause on the caller's side.
 */
function addressEvery(
  objects: readonly IAdtGroupReference<AdtAddressableCode>[],
): void {
  for (const o of objects) buildObjectUri(o.name, o.type, o.parentName);
}

/**
 * Every object's code lists `operation`, checked before a group request is
 * sent. The member's type admits only such codes; this answers a caller
 * outside the type system, whose code is thrown before any request.
 */
function performEvery(
  objects: readonly IAdtGroupReference<string>[],
  operation: AdtOperation,
): void {
  for (const o of objects) {
    if (isGroupOnlyCode(o.type) || codeHas(o.type, operation)) continue;
    throw new Error(
      `${o.type} ${o.name}: the ADT type tables list no ${operation} for it, so no group request is sent`,
    );
  }
}

/**
 * The result set `AdtUtils` takes: interfaces-adt's `IUtilResults` with the
 * outline's and the navigation's slots required — their members read their
 * answers through them, so a set without them would leave a member with no
 * reading. interfaces-adt keeps them optional so a set written before them
 * still is an `IUtilResults`; here a set names them, spreading `utilDocuments`
 * or giving its own.
 */
export type AdtUtilResults = IUtilResults &
  Required<Pick<IUtilResults, 'objectOutline' | 'navigationTarget'>>;

/** What each slot of the result set answers. */
export type UtilValues = {
  readonly [K in keyof AdtUtilResults]: unknown;
};

export class AdtUtils<
  T extends UtilValues = ResultValuesOf<typeof utilDocuments>,
  V extends AdtVariant = AdtModernVariant,
> implements
    IAdtObjectSearch<T['search']>,
    IAdtVirtualFolders<T['folders']>,
    IAdtTypeCatalogue<T['types']>,
    IAdtRepositoryStructure<T['node'], T['objectStructure']>,
    Pick<
      IAdtGroupLifecycle<
        T['inactive'],
        T['activation'],
        T['run'],
        T['results'],
        T['deletionCheck'],
        T['deletion']
      >,
      'getInactiveObjects' | 'getActivationRun' | 'getActivationResults'
    >,
    IAdtDataPreview<T['query'], T['columns'], T['contents']>,
    IAdtDiscovery<T['discovery']>,
    IAdtObjectAccess<T['source'], T['metadata'], T['include']>,
    IAdtObjectProperties<T['objectProperties']>,
    IAdtObjectOutlineReadable<T['objectOutline']>,
    IAdtNavigationTargetReadable<T['navigationTarget']>
{
  protected connection: IAbapConnection;
  private logger: ILogger;

  protected readonly results: ResultStrategiesOf<T>;

  constructor(
    connection: IAbapConnection,
    options: AdtLoggedOptions<ResultStrategiesOf<T>>,
  ) {
    this.results = options.results;
    // Wrapped once, here, where a connection enters the library. The wrapper
    // puts the request back on the answer and reads nothing: what a body means
    // is the caller's, through the `analyse` they pass.
    this.connection = withRequestTrace(connection);
    this.logger = options.logger;
  }

  /**
   * Objects matching a query.
   *
   * One member over one endpoint. `searchObjects` sat beside it until 31.0.0
   * issuing the identical request and handing back the envelope, and `search`
   * itself took a `parse` argument — so "how far the answer was parsed" was a
   * property of which method you called and what you passed it, rather than of
   * the implementation you were given.
   *
   * The default answers the document as it came — a recorded hit list runs to
   * 473 rows and 1.3MB. A caller who wants the hits passes `utilSearchHits`
   * (a caller's strategy) for `search` when constructing this.
   */
  search<E extends IAdtError>(
    criteria: IAdtSearchObjectsParamsOf<V>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['search'], E | IAdtError>>;
  search(
    criteria: IAdtSearchObjectsParamsOf<V>,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['search'], IAdtError>>;
  async search<E extends IAdtError = IAdtError>(
    criteria: IAdtSearchObjectsParamsOf<V>,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['search'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    return answering(
      () => searchObjects(connection, criteria),
      this.results.search,
      options?.analyse,
    );
  }

  /**
   * Fetch virtual folder contents for hierarchical browsing.
   *
   * @param params - Virtual folder request parameters
   * @returns Virtual folder contents in XML format
   */
  getVirtualFoldersContents<E extends IAdtError>(
    params: IGetVirtualFoldersContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['folders'], E | IAdtError>>;
  getVirtualFoldersContents(
    params: IGetVirtualFoldersContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['folders'], IAdtError>>;
  async getVirtualFoldersContents<E extends IAdtError = IAdtError>(
    params: IGetVirtualFoldersContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['folders'], E | IAdtError>> {
    return answering(
      () => getVirtualFoldersContents(this.connection, options.headers, params),
      this.results.folders,
      options?.analyse,
    );
  }

  /**
   * Where-used Step 1: fetch scope configuration.
   *
   * ADT exposes where-used as a two-step flow. First you request the "scope" XML
   * (available object types + default selections). You can then modify that XML
   * to include/exclude types before executing the search.
   *
   * Returns available object types that can be searched for where-used references.
   * Consumer can parse the XML response, present options to user, and modify selections.
   *
   * @param params - Scope parameters
   * @returns Scope XML with available object types (isSelected, isDefault attributes)
   *
   * @example
   * // Get scope for a class
   * const scopeResponse = await utils.getWhereUsedScope({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC'
   * });
   *
   * // Parse and display types to user, then modify XML
   * let scopeXml = scopeResponse.data;
   * // Enable function modules in search
   * scopeXml = scopeXml.replace(/name="FUGR\/FF" isSelected="false"/, 'name="FUGR/FF" isSelected="true"');
   *
   * // Execute search with modified scope
   * const result = await utils.getWhereUsed({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC',
   *   scopeXml: scopeXml
   * });
   */
  getWhereUsedScope<E extends IAdtError>(
    params: IGetWhereUsedScopeParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['whereUsedScope'], E | IAdtError>>;
  getWhereUsedScope(
    params: IGetWhereUsedScopeParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['whereUsedScope'], IAdtError>>;
  async getWhereUsedScope<E extends IAdtError = IAdtError>(
    params: IGetWhereUsedScopeParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['whereUsedScope'], E | IAdtError>> {
    // Built before the request: a type where-used cannot address is the
    // caller's argument, not something the server said.
    whereUsedObjectUri(
      params.object_name,
      params.object_type,
      params.container,
    );

    return answering(
      () => getWhereUsedScope(this.connection, options.headers, params),
      this.results.whereUsedScope,
      options?.analyse,
    );
  }

  /**
   * Where-used helper: modify scope XML.
   *
   * This is a local helper (no ADT call). It toggles `isSelected` flags in the scope
   * XML produced by `getWhereUsedScope`, so you can control which object types are
   * included when you call `getWhereUsed`.
   *
   * @param scopeXml - Scope XML from getWhereUsedScope()
   * @param options - Modification options
   * @returns Modified scope XML
   *
   * @example
   * const scopeResponse = await utils.getWhereUsedScope({ object_name: 'ZMY_CLASS', object_type: 'CLAS/OC' });
   * let scopeXml = scopeResponse.data;
   *
   * // Enable function modules in search
   * scopeXml = utils.modifyWhereUsedScope(scopeXml, { enable: ['FUGR/FF'] });
   *
   * // Search only in classes and interfaces
   * scopeXml = utils.modifyWhereUsedScope(scopeXml, { enableOnly: ['CLAS/OC', 'INTF/OI'] });
   *
   * const result = await utils.getWhereUsed({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC',
   *   scopeXml: scopeXml
   * });
   */
  modifyWhereUsedScope(
    scopeXml: string,
    options: {
      enableAll?: boolean;
      enableOnly?: string[];
      enable?: string[];
      disable?: string[];
    },
  ): string {
    return modifyWhereUsedScope(scopeXml, options);
  }

  /**
   * Where-used: execute search.
   *
   * Performs the where-used search for an object. When a scope XML is supplied
   * the search is narrowed to those object types; when omitted it runs unscoped
   * against SAP's default selection. This posts directly to /usageReferences and
   * does NOT fetch the /usageReferences/scope sub-resource, so it works on
   * systems that do not expose it.
   *
   * @param params - Where-used parameters
   * @param params.object_name - Name of the object to search
   * @param params.object_type - Type of the object (class, table, etc.)
   * @param params.scopeXml - Optional scope XML from getWhereUsedScope(). When omitted, the search runs unscoped (SAP's default selection); no scope is fetched.
   * @returns Where-used references in XML format
   *
   * @example
   * // Simple usage with default scope
   * const result = await utils.getWhereUsed({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC'
   * });
   *
   * // Advanced: use custom scope from getWhereUsedScope()
   * const scopeResponse = await utils.getWhereUsedScope({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC'
   * });
   * let scopeXml = scopeResponse.data;
   * // Modify selections...
   * const result = await utils.getWhereUsed({
   *   object_name: 'ZMY_CLASS',
   *   object_type: 'CLAS/OC',
   *   scopeXml: scopeXml
   *   searchInAllTypes: ['CLAS/OC', 'INTF/OI']
   * });
   */
  getWhereUsed<E extends IAdtError>(
    params: IGetWhereUsedParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['whereUsed'], E | IAdtError>>;
  getWhereUsed(
    params: IGetWhereUsedParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['whereUsed'], IAdtError>>;
  async getWhereUsed<E extends IAdtError = IAdtError>(
    params: IGetWhereUsedParams<WhereUsedParamCode<V>>,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['whereUsed'], E | IAdtError>> {
    // See getWhereUsedScope: an unknown type is thrown, not asked about.
    whereUsedObjectUri(
      params.object_name,
      params.object_type,
      params.container,
    );

    return answering(
      () => getWhereUsed(this.connection, options.headers, params),
      this.results.whereUsed,
      options?.analyse,
    );
  }

  /**
   * What is inactive right now — `/activation/inactiveobjects`.
   *
   * One GET, answered as it came; `utilInactiveObjects` (a caller's
   * strategy) reads it into references.
   */
  getInactiveObjects<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['inactive'], E | IAdtError>>;
  getInactiveObjects(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['inactive'], IAdtError>>;
  async getInactiveObjects<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['inactive'], E | IAdtError>> {
    return answering(
      () => fetchInactiveObjects(this.connection),
      this.results.inactive,
      options?.analyse,
    );
  }

  /**
   * Start an activation run — `/activation/runs`.
   *
   * One POST, answered as it came: `202`, the run id in `Location`, a body that
   * carries nothing. Both members that continue the sequence —
   * {@link getActivationRun} and {@link getActivationResults} — take that id,
   * so a caller who continues passes `utilActivationRunId` (a caller's
   * strategy) for the `activation` slot (or keeps the
   * exchange with `wireItself` and reads it with `extractRunId`).
   *
   * `objects` as {@link activateObjects} takes them: by name, or as the
   * system's worklist listed them.
   */
  activateObjectsGroup<E extends IAdtError>(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activateObjectsGroup(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activateObjectsGroup<E extends IAdtError = IAdtError>(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean = false,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    const byName = byNameAmong(objects);
    addressEvery(byName);
    performEvery(
      byName.filter((o) => !isActivatedWithoutTable(o.type)),
      'activate',
    );
    return answering(
      () =>
        activateObjectsGroup(
          this.connection,
          options.headers,
          objects,
          preauditRequested,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /**
   * Activate several objects synchronously — `POST /activation`.
   *
   * One POST with the body {@link activateObjectsGroup} sends to
   * `/activation/runs`, answered in its body (`chkl:messages`,
   * `ioc:inactiveObjects`, or nothing) and read through the
   * `objectActivation` slot. Which of the two endpoints a system offers is in
   * its discovery (`discovery()`; `utilDiscoveryCollections` and
   * `ACTIVATION_RUNS_COLLECTION` (a caller's strategy)), and
   * choosing the member is the caller's: this one reads no discovery.
   *
   * `preauditRequested` defaults to `false`, the group member's. One request,
   * whatever it answers (49.0.0): after a checklist that does not state its
   * outcome (`readUnstatedActivation` (a caller's strategy)), the
   * inactive list is the caller's to read with {@link getInactiveObjects} and
   * to hand to its `analyse` (`IAdtAnalyseContext`), with each object's
   * `buildObjectUri`.
   *
   * **A part of an object is named by SAP's own reference**,
   * `{ listed: { uri, type, name } }` (`IAdtListedReference`), among the
   * by-name ones, in the order given. It must come from the system's worklist
   * answer, which the caller reads itself with {@link getInactiveObjects} and
   * picks the entry from; it is not for a value an end consumer supplies,
   * because the uri is sent as it is, escaped, and checked against nothing.
   * Not measured on SAP_BASIS 7.40.
   */
  activateObjects<E extends IAdtError>(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['objectActivation'], E | IAdtError>>;
  activateObjects(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['objectActivation'], IAdtError>>;
  async activateObjects<E extends IAdtError = IAdtError>(
    objects: (IAdtCodedReference<AdtActivationCode<V>> | IAdtListedReference)[],
    preauditRequested: boolean = false,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['objectActivation'], E | IAdtError>> {
    const byName = byNameAmong(objects);
    addressEvery(byName);
    performEvery(
      byName.filter((o) => !isActivatedWithoutTable(o.type)),
      'activate',
    );
    return answering(
      () =>
        activateObjects(
          this.connection,
          options.headers,
          objects,
          preauditRequested,
        ),
      this.results.objectActivation,
      options?.analyse,
    );
  }

  /**
   * What an activation run is doing — `/activation/runs/{runId}`.
   *
   * One request. `withLongPolling` holds it open on the server rather than
   * answering immediately, so a caller waits without a tight loop. What the
   * document's `runs:status` means — and which value ends their wait — is
   * theirs to read.
   */
  getActivationRun<E extends IAdtError>(
    runId: string,
    options: ({
      withLongPolling?: boolean | undefined;
    } & IAdtAnalyseOptions<E>) & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['run'], E | IAdtError>>;
  getActivationRun(
    runId: string,
    options?: {
      withLongPolling?: boolean | undefined;
    } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['run'], IAdtError>>;
  async getActivationRun<E extends IAdtError = IAdtError>(
    runId: string,
    options?: { withLongPolling?: boolean | undefined } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['run'], E | IAdtError>> {
    return answering(
      () =>
        getActivationRun(this.connection, runId, {
          withLongPolling: options?.withLongPolling,
        }),
      this.results.run,
      options?.analyse,
    );
  }

  /**
   * What an activation run produced — `/activation/results/{runId}`.
   *
   * One request. How long to wait before asking is the caller's decision, which
   * is why this is a separate member rather than a step inside another.
   */
  getActivationResults<E extends IAdtError>(
    runId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['results'], E | IAdtError>>;
  getActivationResults(
    runId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['results'], IAdtError>>;
  async getActivationResults<E extends IAdtError = IAdtError>(
    runId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['results'], E | IAdtError>> {
    return answering(
      () => getActivationResults(this.connection, runId),
      this.results.results,
      options?.analyse,
    );
  }

  /**
   * Check if multiple objects can be deleted (group deletion check)
   *
   * @param objects - Array of object references to check
   * @returns Check result
   */
  checkDeletionGroup<E extends IAdtError>(
    objects: IAdtCodedReference<AdtDeletionCheckCode<V>>[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  checkDeletionGroup(
    objects: IAdtCodedReference<AdtDeletionCheckCode<V>>[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  async checkDeletionGroup<E extends IAdtError = IAdtError>(
    objects: IAdtCodedReference<AdtDeletionCheckCode<V>>[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    addressEvery(objects);
    performEvery(objects, 'deletionCheck');
    return answering(
      () => checkDeletionGroup(this.connection, options.headers, objects),
      this.results.deletionCheck,
      options?.analyse,
    );
  }

  /**
   * Delete multiple objects in a group — `/deletion/delete`.
   *
   * One POST, answered as it came. ADT answers **200** and reports per object,
   * `del:isDeleted="false"` with its reason for one it kept; which of that is a
   * failure is `analyseDeletion`'s (a caller's strategy) to say,
   * passed as `options.analyse`.
   *
   * @param objects - Array of object references to delete
   * @param transportRequest - Optional transport request
   */
  deleteObjectsGroup<E extends IAdtError>(
    objects: IAdtCodedReference<AdtDeletionCode<V>>[],
    transportRequest: string | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  deleteObjectsGroup(
    objects: IAdtCodedReference<AdtDeletionCode<V>>[],
    transportRequest: string | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async deleteObjectsGroup<E extends IAdtError = IAdtError>(
    objects: IAdtCodedReference<AdtDeletionCode<V>>[],
    transportRequest: string | undefined,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    addressEvery(objects);
    performEvery(objects, 'delete');
    return answering(
      () =>
        deleteObjectsGroup(
          this.connection,
          options.headers,
          objects,
          transportRequest,
        ),
      this.results.deletion,
      options?.analyse,
    );
  }

  /**
   * Read object metadata (without source code)
   *
   * @param objectType - Object type (e.g., 'CLAS', 'PROG', 'INTF')
   * @param objectName - Object name
   * @param functionGroup - Function group (required for function modules)
   * @param options - Optional read options
   * @param options.withLongPolling - If true, adds ?withLongPolling=true to wait for object to become available
   * @param options.accept - Optional Accept override for the metadata request
   * @returns Metadata response
   */
  readObjectMetadata<C extends AdtMetadataReadCodeOf<V>, E extends IAdtError>(
    objectType: C,
    objectName: string,
    ...[functionGroup, options]: ParentedArgumentsBefore<
      C,
      [options: IReadOptions & IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> }]
    >
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readObjectMetadata<C extends AdtMetadataReadCodeOf<V>>(
    objectType: C,
    objectName: string,
    ...[functionGroup, options]: ParentedArguments<
      C,
      [options?: IReadOptions & IAdtAnalyseOptions]
    >
  ): Promise<IAdtResponse<T['metadata']>>;
  async readObjectMetadata<
    C extends AdtMetadataReadCodeOf<V>,
    E extends IAdtError = IAdtError,
  >(
    objectType: C,
    objectName: string,
    ...[functionGroup, options]: ParentedArguments<
      C,
      [options?: IReadOptions & IAdtAnalyseOptions<E>]
    >
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // Refused before anything is asked: the member reads only the codes whose
    // request it sent before 38.0.0 (`METADATA_READ`), which its type holds; a
    // caller outside the type system gets the refusal, and no request.
    if (!isMetadataReadCode(objectType)) {
      throw new Error(
        `readObjectMetadata reads no ${objectType}; it reads ${Object.keys(METADATA_READ).join(', ')}`,
      );
    }
    // Built here, not inside the request: `getObjectMetadataUri` refuses an
    // object it cannot address (a function module without its group), and
    // that is the caller's mistake. Classified inside `answering` it would
    // come back as `origin: 'connection'`, pointing at a network nothing
    // reached.
    getObjectMetadataUri(objectType, objectName, functionGroup);

    return answering(
      () =>
        objectMetadataWire(
          this.connection,
          objectType,
          objectName,
          functionGroup,
          options,
          this.logger,
        ),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Read object source code
   * Only works for objects that have source code (class, program, interface, etc.)
   *
   * @param objectType - Object type (e.g., 'CLAS', 'PROG', 'INTF')
   * @param objectName - Object name
   * @param functionGroup - Function group (required for function modules)
   * @param version - 'active' or 'inactive'
   * @param options - Optional read options
   * @param options.withLongPolling - If true, adds ?withLongPolling=true to wait for object to become available
   * @param options.accept - Optional Accept override for the source request
   * @returns Source code response
   */
  readObjectSource<C extends AdtSourceReadCodeOf<V>, E extends IAdtError>(
    objectType: C,
    objectName: string,
    ...[functionGroup, version, options]: ParentedArgumentsBefore<
      C,
      [
        version: AdtReadVersion | undefined,
        options: IReadOptions &
          IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
      ]
    >
  ): Promise<IAdtResponse<T['source'], E | IAdtError>>;
  readObjectSource<C extends AdtSourceReadCodeOf<V>>(
    objectType: C,
    objectName: string,
    ...[functionGroup, version, options]: ParentedArguments<
      C,
      [version?: AdtReadVersion, options?: IReadOptions & IAdtAnalyseOptions]
    >
  ): Promise<IAdtResponse<T['source']>>;
  async readObjectSource<
    C extends AdtSourceReadCodeOf<V>,
    E extends IAdtError = IAdtError,
  >(
    objectType: C,
    objectName: string,
    ...[functionGroup, version, options]: ParentedArguments<
      C,
      [version?: AdtReadVersion, options?: IReadOptions & IAdtAnalyseOptions<E>]
    >
  ): Promise<IAdtResponse<T['source'], E | IAdtError>> {
    // Raised before anything is asked, rather than dressed as a verdict about
    // the server: a code this member does not read (`SOURCE_READ`, which its
    // type holds), and a function module with no function group, are both
    // the caller's mistake. `getObjectSourceUri` is pure, so building the URI
    // here is how its own guards surface as themselves — inside `answering`
    // they came back as `origin: 'connection'`, advice to check a network
    // nothing reached.
    if (!supportsSourceCode(objectType)) {
      throw new Error(
        `Object type ${objectType} does not support source code reading`,
      );
    }
    const code: AdtSourceReadCode = objectType;
    getObjectSourceUri(code, objectName, functionGroup, version);

    return answering(
      () =>
        objectSourceWire(
          this.connection,
          objectType,
          objectName,
          functionGroup,
          version,
          options,
          this.logger,
        ),
      this.results.source,
      options?.analyse,
    );
  }

  /**
   * Check if object type supports source code reading
   *
   * @param objectType - Object type to check
   * @returns true if object type supports source code reading
   */
  supportsSourceCode(objectType: AdtTypeCode): boolean {
    return supportsSourceCode(objectType);
  }

  /**
   * Get object source URI based on object type
   *
   * @param objectType - Object type
   * @param objectName - Object name
   * @param functionGroup - Function group (required for function modules)
   * @param version - 'active' or 'inactive'
   * @returns Source URI
   */
  getObjectSourceUri<C extends AdtSourceTypeCode>(
    objectType: C,
    objectName: string,
    ...[functionGroup, version]: ParentedArguments<
      C,
      [version?: AdtReadVersion]
    >
  ): string {
    const code: AdtSourceTypeCode = objectType;
    return getObjectSourceUri(code, objectName, functionGroup, version);
  }

  /**
   * Execute SQL query via ADT Data Preview API
   * ⚠️ ABAP Cloud Limitation: Only works on on-premise systems with basic auth
   *
   * @param params - SQL query parameters
   * @returns Query result
   */
  getSqlQuery<E extends IAdtError>(
    params: IGetSqlQueryParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['query'], E | IAdtError>>;
  getSqlQuery(
    params: IGetSqlQueryParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['query'], IAdtError>>;
  async getSqlQuery<E extends IAdtError = IAdtError>(
    params: IGetSqlQueryParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['query'], E | IAdtError>> {
    return answering(
      () => getSqlQuery(this.connection, options.headers, params),
      this.results.query,
      options?.analyse,
    );
  }

  /**
   * The columns a DDIC entity has — `/datapreview/ddic/{name}/metadata`.
   *
   * One request. It exists because {@link getTableContents} no longer makes it:
   * the statement is the caller's, and this is where they learn what they may
   * name in it.
   */
  getTableColumns<E extends IAdtError>(
    tableName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['columns'], E | IAdtError>>;
  getTableColumns(
    tableName: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['columns'], IAdtError>>;
  async getTableColumns<E extends IAdtError = IAdtError>(
    tableName: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['columns'], E | IAdtError>> {
    return answering(
      () => getTableColumns(this.connection, tableName),
      this.results.columns,
      options?.analyse,
    );
  }

  /**
   * Get table contents via ADT Data Preview API
   * ⚠️ ABAP Cloud Limitation: Only works on on-premise systems with basic auth
   *
   * @param params - Table contents parameters
   * @returns Table contents result
   */
  getTableContents<E extends IAdtError>(
    params: IGetTableContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['contents'], E | IAdtError>>;
  getTableContents(
    params: IGetTableContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['contents'], IAdtError>>;
  async getTableContents<E extends IAdtError = IAdtError>(
    params: IGetTableContentsParams,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['contents'], E | IAdtError>> {
    return answering(
      () => getTableContents(this.connection, options.headers, params),
      this.results.contents,
      options?.analyse,
    );
  }

  /**
   * Fetch ADT discovery document with endpoint catalog
   *
   * @param params - Optional request/timeout options
   * @returns Axios response with discovery XML
   */
  discovery<E extends IAdtError>(
    params: IGetDiscoveryParams | undefined,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['discovery'], E | IAdtError>>;
  discovery(
    params?: IGetDiscoveryParams,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['discovery'], IAdtError>>;
  async discovery<E extends IAdtError = IAdtError>(
    params: IGetDiscoveryParams = {},
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['discovery'], E | IAdtError>> {
    return answering(
      () => getDiscoveryUtil(this.connection, params),
      this.results.discovery,
      options?.analyse,
    );
  }

  /**
   * Fetch node structure from ADT repository
   *
   * Used for object tree navigation and structure discovery.
   *
   * @param parentType - Parent object type (e.g., 'CLAS/OC', 'PROG/P', 'DEVC/K')
   * @param parentName - Parent object name
   * @param nodeId - Optional node ID (default: '0000' for root)
   * @param withShortDescriptions - Include short descriptions (default: true)
   * @returns Axios response with XML containing node structure
   *
   * @example
   * ```typescript
   * const response = await utils.fetchNodeStructure('CLAS/OC', 'ZMY_CLASS', '0000');
   * ```
   */
  fetchNodeStructure<E extends IAdtError>(
    parentType: AdtStructureCode<V>,
    parentName: string,
    options: { headers: IAdtHeaders } & IGetNodeContentsOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['node'], E | IAdtError>>;
  fetchNodeStructure(
    parentType: AdtStructureCode<V>,
    parentName: string,
    options: { headers: IAdtHeaders } & IGetNodeContentsOptions &
      IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['node'], IAdtError>>;
  async fetchNodeStructure<E extends IAdtError = IAdtError>(
    parentType: AdtStructureCode<V>,
    parentName: string,
    options: { headers: IAdtHeaders } & IGetNodeContentsOptions &
      IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['node'], E | IAdtError>> {
    return answering(
      () =>
        fetchNodeStructureUtil(
          this.connection,
          options.headers,
          parentType,
          parentName,
          options?.nodeId,
          options?.withShortDescriptions ?? true,
        ),
      this.results.node,
      options?.analyse,
    );
  }

  /**
   * Get object structure from ADT repository
   *
   * Retrieves ADT object structure as compact JSON tree.
   *
   * @param objectType - Object type (e.g., 'CLAS/OC', 'PROG/P', 'DEVC/K')
   * @param objectName - Object name
   * @returns Axios response with XML containing object structure tree
   *
   * @example
   * ```typescript
   * const response = await utils.getObjectStructure('CLAS/OC', 'ZMY_CLASS');
   * ```
   */
  getObjectStructure<E extends IAdtError>(
    objectType: AdtStructureCode<V>,
    objectName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['objectStructure'], E | IAdtError>>;
  getObjectStructure(
    objectType: AdtStructureCode<V>,
    objectName: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['objectStructure'], IAdtError>>;
  async getObjectStructure<E extends IAdtError = IAdtError>(
    objectType: AdtStructureCode<V>,
    objectName: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['objectStructure'], E | IAdtError>> {
    return answering(
      () => getObjectStructureUtil(this.connection, objectType, objectName),
      this.results.objectStructure,
      options?.analyse,
    );
  }

  /**
   * An object's outline — `GET <object uri>/objectstructure`, one request:
   * its components (types, attributes, methods, events, local classes,
   * forms, includes, modules), each with its kind, name, visibility where SAP
   * gives one, and the links to where it is defined and implemented; for a
   * class and an interface each link names a source position.
   *
   * The kinds are the ones SAP serves an outline for (`AdtOutlineCode`):
   * class, interface, program, include and function group — measured on
   * premise and on ABAP cloud, the program and the include on premise
   * only. a caller's `readObjectOutline` reads the
   * answer into a tree.
   *
   * Its answer goes through the result set's `objectOutline` slot
   * (`rawDocument` in `utilDocuments`); `objectOutline` (a caller's strategy) is a
   * reading for it.
   *
   * @param options.version - Sent as `version`; SAP changes only the
   *   answer's `xml:base` with it (measured)
   * @param options.accept - The Accept to send; the one every kind answers
   *   is `application/vnd.sap.adt.objectstructure.v2+xml`, the default
   */
  getObjectOutline<E extends IAdtError>(
    objectType: AdtOutlineCode,
    objectName: string,
    options: IAdtObjectOutlineOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['objectOutline'], E | IAdtError>>;
  getObjectOutline(
    objectType: AdtOutlineCode,
    objectName: string,
    options?: IAdtObjectOutlineOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['objectOutline'], IAdtError>>;
  async getObjectOutline<E extends IAdtError = IAdtError>(
    objectType: AdtOutlineCode,
    objectName: string,
    options?: IAdtObjectOutlineOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['objectOutline'], E | IAdtError>> {
    return answering(
      () =>
        getObjectOutlineUtil(this.connection, objectType, objectName, {
          version: options?.version,
          accept: options?.accept,
        }),
      this.results.objectOutline,
      options?.analyse,
    );
  }

  /**
   * Where a reference leads — `POST /sap/bc/adt/navigation/target?uri=…`, one
   * request, with no body unless `source` is given. Given an outline's name fragment
   * (`<include>/source/main#type=PROG%2FPU;name=…`) SAP answers an
   * `adtcore:objectReference` whose `uri` names the include and the start,
   * `#start=line,column` (measured on premise and on ABAP cloud). The end is
   * not given. a caller's `readNavigationTarget` reads it.
   *
   * Its answer goes through the result set's `navigationTarget` slot
   * (`rawDocument` in `utilDocuments`); `navigationTarget` (a caller's strategy)
   * is a reading for it.
   *
   * @param uri - The reference, as the outline's link names it; sent as the
   *   `uri` query value, encoded once
   * @param options.filter - The template's `filter`, sent only when given
   * @param options.fullname - The template's `fullname`, sent only when given
   * @param options.accept - The Accept to send; `application/xml` by default
   * @param options.source - The source the navigation starts in, sent as the
   *   `text/plain; charset=utf-8` body exactly as given (SAP's handler reads
   *   it as `source_code`: a local class's link then answers its
   *   `CLASS … DEFINITION`, measured on premise); absent, no body
   */
  getNavigationTarget<E extends IAdtError>(
    uri: string,
    options: IAdtNavigationTargetOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['navigationTarget'], E | IAdtError>>;
  getNavigationTarget(
    uri: string,
    options?: IAdtNavigationTargetOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['navigationTarget'], IAdtError>>;
  async getNavigationTarget<E extends IAdtError = IAdtError>(
    uri: string,
    options?: IAdtNavigationTargetOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['navigationTarget'], E | IAdtError>> {
    return answering(
      () =>
        getNavigationTargetUtil(this.connection, uri, {
          filter: options?.filter,
          fullname: options?.fullname,
          accept: options?.accept,
          source: options?.source,
        }),
      this.results.navigationTarget,
      options?.analyse,
    );
  }

  /**
   * A structure's element info — `GET /sap/bc/adt/ddic/elementinfo?path=`,
   * one request: every component in order, each include and append as an
   * `.include` / `.append` element naming the included structure
   * (`ddicIncludeName`) and its URI, every field with its data element, type
   * and length and, inside an include, the include it is part of and its
   * level. Measured on premise and on ABAP cloud.
   * a caller's `readStructureElementInfo` reads it.
   *
   * **The document as it came, always**: `IUtilResults` of interfaces-adt
   * has no slot for this member. A name
   * that does not exist answers `200` with an element info naming nothing.
   *
   * @param options.accept - The Accept to send; SAP answers only
   *   `application/vnd.sap.adt.elementinfo+xml`, the default
   */
  getStructureElementInfo<E extends IAdtError>(
    structureName: string,
    options: ({ accept?: string } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  getStructureElementInfo(
    structureName: string,
    options?: { accept?: string } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async getStructureElementInfo<E extends IAdtError = IAdtError>(
    structureName: string,
    options?: { accept?: string } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    return answering(
      () =>
        getStructureElementInfoUtil(this.connection, structureName, {
          accept: options?.accept,
        }),
      rawDocument,
      options?.analyse,
    );
  }

  /**
   * A service definition's element info —
   * `GET /sap/bc/adt/ddic/srvd/elementinfo?path=`, one request: its exposed
   * entities, each with its name, its DDL source URI and its alias (absent
   * when the `expose` has no `as`), those of its extensions included, and a
   * link to each extension. Measured on premise and on ABAP cloud.
   * a caller's `readServiceDefinitionElementInfo` reads
   * it.
   *
   * **The document as it came, always**, as for `getObjectOutline`. A name
   * that does not exist answers `200` with an element info naming nothing.
   *
   * @param options.accept - The Accept to send; SAP answers only
   *   `application/vnd.sap.adt.elementinfo+xml`, the default
   */
  getServiceDefinitionElementInfo<E extends IAdtError>(
    serviceDefinitionName: string,
    options: ({ accept?: string } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  getServiceDefinitionElementInfo(
    serviceDefinitionName: string,
    options?: { accept?: string } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async getServiceDefinitionElementInfo<E extends IAdtError = IAdtError>(
    serviceDefinitionName: string,
    options?: { accept?: string } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    return answering(
      () =>
        getServiceDefinitionElementInfoUtil(
          this.connection,
          serviceDefinitionName,
          { accept: options?.accept },
        ),
      rawDocument,
      options?.analyse,
    );
  }

  /**
   * The properties of one repository object —
   * `/repository/informationsystem/objectproperties/values?uri={objectUri}`.
   *
   * One GET, any object the uri names. The answer is the
   * `opr:objectProperties` document: an `opr:object` with the object's `name`,
   * `type`, `text` and `package`, then one `opr:property` per facet
   * (`APPL`, `PACKAGE`, …). It is answered as it came through the
   * `objectProperties` slot.
   *
   * @param objectUri - The object's ADT uri, sent URL-encoded — for a
   *   transaction `/sap/bc/adt/vit/wb/object_type/trant/object_name/{name}`
   * @param options.analyse - The error strategy for the answer
   * @returns The properties document, read by the `objectProperties` slot
   *
   * @example
   * ```typescript
   * const answer = await utils.getObjectProperties(
   *   '/sap/bc/adt/vit/wb/object_type/trant/object_name/SE38',
   * );
   * if (answer.ok) answer.getResult().value; // the opr:objectProperties document
   * ```
   */
  getObjectProperties<E extends IAdtError>(
    objectUri: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['objectProperties'], E | IAdtError>>;
  getObjectProperties(
    objectUri: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['objectProperties'], IAdtError>>;
  async getObjectProperties<E extends IAdtError = IAdtError>(
    objectUri: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['objectProperties'], E | IAdtError>> {
    return answering(
      () => getObjectPropertiesUtil(this.connection, objectUri),
      this.results.objectProperties,
      options?.analyse,
    );
  }

  /**
   * Get include source code
   *
   * Retrieves source code of specific ABAP include file.
   *
   * @param includeName - Include name
   * @returns Axios response with source code (plain text)
   *
   * @example
   * ```typescript
   * const response = await utils.getInclude('ZMY_INCLUDE');
   * const sourceCode = response.data; // Include source code
   * ```
   */
  getInclude<E extends IAdtError>(
    includeName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['include'], E | IAdtError>>;
  getInclude(
    includeName: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['include'], IAdtError>>;
  async getInclude<E extends IAdtError = IAdtError>(
    includeName: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['include'], E | IAdtError>> {
    return answering(
      () => getIncludeUtil(this.connection, includeName),
      this.results.include,
      options?.analyse,
    );
  }

  /**
   * Get the repository's ADT object types
   *
   * Reads what SAP answers for the count given (`maxItemCount`), or for none
   * (SAP's own bound).
   *
   * @param maxItemCount - Maximum number of items to return, sent as given;
   *   none given, none is sent and SAP's own bound applies (100 on the BTP
   *   ABAP environment, 2026-11-27)
   * @param name - Name filter pattern (default: '*')
   * @param data - Data filter (default: 'usedByProvider')
   * @returns The object types list: as many types as `maxItemCount` asks
   *   for, or SAP's own bound (100) without one
   *
   * @example
   * ```typescript
   * // The bound the library used to send, 999, read all 375 types on the BTP
   * // ABAP environment (2026-11-27); 2147483647 is the largest SAP accepts.
   * const response = await utils.getAllTypes(2147483647);
   * ```
   */
  getAllTypes<E extends IAdtError>(
    maxItemCount: number | undefined,
    name: string | undefined,
    data: string | undefined,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['types'], E | IAdtError>>;
  getAllTypes(
    maxItemCount?: number,
    name?: string,
    data?: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['types'], IAdtError>>;
  async getAllTypes<E extends IAdtError = IAdtError>(
    maxItemCount?: number,
    name: string = '*',
    data: string = 'usedByProvider',
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['types'], E | IAdtError>> {
    return answering(
      () => getAllTypesUtil(this.connection, maxItemCount, name, data),
      this.results.types,
      options?.analyse,
    );
  }

  /**
   * The repository's object types, as the system states them —
   * `POST /sap/bc/adt/repository/typestructure`, no body.
   *
   * Each type's code, label, category, `URI_TEMPLATE`, parent type, name
   * length and capabilities: what the conformance check of the ADT type tables
   * holds the tables to.
   *
   * **The document as it came, always.** `IUtilResults` of interfaces-adt
   * 21.0.0 has no slot for this member, so no reading can be given for it;
   * adding a slot here would make the set this class takes wider than the one
   * a consumer composes from the contract package. It joins the set when the
   * contract package names it.
   *
   * @param options.headers - The Accept and Content-Type to send; the type
   *   list's own Accept, which S/4HANA 2025, ABAP cloud and SAP_BASIS 7.40 SP04
   *   answered, is `ACCEPT_TYPE_STRUCTURE`
   */
  getTypeStructure<E extends IAdtError>(
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  getTypeStructure(
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async getTypeStructure<E extends IAdtError = IAdtError>(
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    return answering(
      () => getTypeStructureUtil(this.connection, options.headers),
      rawDocument,
      options?.analyse,
    );
  }
}
