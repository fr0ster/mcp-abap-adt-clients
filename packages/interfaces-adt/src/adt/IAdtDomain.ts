/**
 * Domain ADT operation parameter interfaces (snake_case, low-level)
 */

import type { IResultStrategy } from './IAdtResponse';

export interface IFixedValue {
  low: string;
  text: string;
}

// Builder configuration (camelCase)
// Note: packageName is required for create/update operations (validated in builder methods)
// description is required for create/update/validate operations
export interface IDomainConfig {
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

  domainName: string;
  masterLanguage?: string | undefined; // Original/master language for create; falls back to systemContext (SAP_LANGUAGE); with neither, none is sent and SAP takes its logon language
  packageName?: string | undefined; // Required for create/update operations, optional for others
  transportRequest?: string | undefined; // Only optional parameter
  description?: string | undefined; // Required for create/update/validate operations, optional for others
}

/** One strategy per member of a domain implementation. See `IClassResults`. */
export interface IDomainResults {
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
   * The version history of the domain — an Atom feed; `objectVersions`
   * reads it. Its resource is `…/ddic/domains/{name}/versions`.
   * Optional, so a results set written before 34.6.0 still is one; an
   * implementation that serves `getVersions` requires it in its own set.
   *
   * **No `versionSource`.** SAP refused an entry's content: on premise, for
   * one domain (SAP_BASIS 816, measured 2026-12-14), every revision and
   * `Accept` tried answered `403` `ExceptionActionNotSupported`, so there is no reading to type: the type is
   * `IAdtVersionListable`, `versionList` in the type tables.
   */
  readonly versions?: IResultStrategy<unknown>;
}
