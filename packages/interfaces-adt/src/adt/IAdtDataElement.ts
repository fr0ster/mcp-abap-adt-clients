/**
 * Data Element ADT operation parameter interfaces (snake_case, low-level)
 */

import type { IResultStrategy } from './IAdtResponse';

export type DataElementTypeKind =
  | 'domain'
  | 'predefinedAbapType'
  | 'refToPredefinedAbapType'
  | 'refToDictionaryType'
  | 'refToClifType';

export interface ICreateDataElementParams {
  data_element_name: string;
  description?: string;
  package_name: string;
  transport_request?: string;
  masterSystem?: string;
  responsible?: string;
  masterLanguage?: string;
}

// Builder configuration (camelCase)
// Note: packageName is required for create operations (validated in builder methods)
// description is required for create/validate operations
export interface IDataElementConfig {
  /**
   * **No `source` here, and that is the point.** This type's write takes its
   * body from `IAdtOperationOptions.source`, which is where the capability
   * atoms say a write's body goes. It used to be declared on this config as
   * well, with a comment telling the caller to pass the document "here" — two
   * channels, two sentences, and an implementation forced to guess. Nothing on
   * this type read it but the write: it has no `check` and no `validate` that
   * compiles a source the server does not hold yet, which is the one job a
   * `source` on a config still has.
   */

  dataElementName: string;
  masterLanguage?: string | undefined; // Original/master language for create; falls back to systemContext (SAP_LANGUAGE); with neither, none is sent and SAP takes its logon language
  packageName?: string | undefined; // Required for create operations, optional for others
  transportRequest?: string | undefined; // Only optional parameter
  description?: string | undefined; // Required for create/validate operations, optional for others
  dataType?: string | undefined;
  length?: number | undefined;
  typeKind?:
    | 'domain'
    | 'predefinedAbapType'
    | 'refToPredefinedAbapType'
    | 'refToDictionaryType'
    | 'refToClifType'
    | undefined;
}

/** One strategy per member of a dataElement implementation. See `IClassResults`. */
export interface IDataElementResults {
  readonly created: IResultStrategy<unknown>;
  readonly source: IResultStrategy<unknown>;
  readonly metadata: IResultStrategy<unknown>;
  readonly check: IResultStrategy<unknown>;
  readonly activation: IResultStrategy<unknown>;
  readonly validation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
  readonly metadataUpdated: IResultStrategy<unknown>;
  readonly transport: IResultStrategy<unknown>;
  /** What a deletion check answers: `del:checkResponse`. */
  readonly deletionCheck: IResultStrategy<unknown>;
  /**
   * The version history of the data element — an Atom feed; `objectVersions`
   * reads it. Its resource is `…/ddic/dataelements/{name}/versions`.
   * Optional, so a results set written before 34.6.0 still is one; an
   * implementation that serves `getVersions` requires it in its own set.
   *
   * **No `versionSource`.** SAP refused an entry's content: on premise, for
   * one data element (SAP_BASIS 816, measured 2026-12-14), every revision and
   * `Accept` tried answered `403` `ExceptionActionNotSupported`, "Request
   * version for DTEL is not supported", so there is no reading to type: the type is
   * `IAdtVersionListable`, `versionList` in the type tables.
   */
  readonly versions?: IResultStrategy<unknown>;
}
