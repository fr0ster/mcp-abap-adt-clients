/**
 * Function Group ADT operation parameter interfaces (snake_case, low-level)
 */

import type { IResultStrategy } from './IAdtResponse';

// Builder configuration (camelCase)
// Note: packageName is required for create operations (validated in builder methods)
// description is required for create/validate operations
export interface IFunctionGroupConfig {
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
  functionGroupName: string; // Required
  masterLanguage?: string | undefined; // Original/master language for create; falls back to systemContext (SAP_LANGUAGE); with neither, none is sent and SAP takes its logon language
  packageName?: string | undefined; // Required for create operations, optional for others
  transportRequest?: string | undefined; // Only optional parameter
  /** Read by the create's request (33.0.0: required, #304); optional where a member addresses the object. */
  description: string;
  masterSystem?: string | undefined; // SAP system ID (three characters) — required on on-premise where systeminfo endpoint is unavailable
  responsible?: string | undefined; // User responsible for the object — falls back to SAP_USERNAME env var
}

/** One strategy per member of a functionGroup implementation. See `IClassResults`. */
export interface IFunctionGroupResults {
  readonly created: IResultStrategy<unknown>;
  readonly source: IResultStrategy<unknown>;
  readonly metadata: IResultStrategy<unknown>;
  /** Enhancement implementations in the host's source. */
  readonly enhancementElements: IResultStrategy<unknown>;
  /** Places in the host that can be enhanced. */
  readonly enhancementOptions: IResultStrategy<unknown>;
  readonly check: IResultStrategy<unknown>;
  readonly activation: IResultStrategy<unknown>;
  readonly validation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
  readonly metadataUpdated: IResultStrategy<unknown>;
  /** What writing the function pool's main source answers (`update`). */
  readonly updated: IResultStrategy<unknown>;
  readonly transport: IResultStrategy<unknown>;
  /** What a deletion check answers: `del:checkResponse`. */
  readonly deletionCheck: IResultStrategy<unknown>;
  /**
   * The version history of the function pool's main source — an Atom feed;
   * `objectVersions` reads it. Its resource is
   * `…/functions/groups/{name}/source/main/versions`, on premise and on
   * SAP_BASIS 7.40 SP04; the group's own `…/{name}/versions` answered `404`
   * on premise (34.5.0), and `…/svim/versions` on 7.40 (2026-12-14).
   * Optional, so a results set written before 34.5.0 still is one; an
   * implementation that serves `getVersions` requires it in its own set.
   */
  readonly versions?: IResultStrategy<unknown>;
  /**
   * One version's content, read from an entry's `contentUri`: the main
   * source, `text/plain` (measured on premise and on SAP_BASIS 7.40 SP04,
   * 2026-12-14).
   * Optional, as `versions`.
   */
  readonly versionSource?: IResultStrategy<unknown>;
}
