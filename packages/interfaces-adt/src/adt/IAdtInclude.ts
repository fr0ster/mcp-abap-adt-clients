/**
 * Standalone `PROG/I` include parameters — a resource of its own, not a program.
 *
 * Measured: an include answers with `include:abapInclude`, its own namespace,
 * `adtcore:type="PROG/I"` and `include:contextRefCount`; a program answers with
 * `program:abapProgram`, `program:programType` and `PROG/P`. The two
 * collections even accept different content types. Modelling an include as a
 * program would therefore build the wrong document and post it to the wrong
 * place, which is why these types exist rather than a flag on the program ones.
 *
 * Creation is a **modern on-prem** capability: only there does discovery give
 * the includes collection an `app:accept`, and a collection without one is not
 * a POST target. The types are the same everywhere; what varies is whether the
 * system will accept the request.
 */

import type { IResultStrategy } from './IAdtResponse';

// Deliberately NOT here: a main-program context. A read include carries
// `include:contextRefCount`, so the system tracks how many programs include
// this one — but nothing measured says the *create* call accepts a context, and
// an optional field the server ignores is indistinguishable, to a consumer,
// from one it honours. It is additive if a capture of Eclipse creating an
// include shows one.

// Builder configuration (camelCase)
// Note: packageName is required for create operations (validated in builder methods)
// description is required for create/validate operations
export interface IIncludeConfig {
  includeName: string;
  masterLanguage?: string | undefined; // Original/master language for create; falls back to systemContext (SAP_LANGUAGE); with neither, none is sent and SAP takes its logon language
  packageName?: string | undefined; // Required for create operations, optional for others
  transportRequest?: string | undefined; // Only optional parameter
  description?: string | undefined; // Required for create/validate operations, optional for others
  source?: string | undefined;
  onLock?: ((lockHandle: string) => void) | undefined;
}

/** One strategy per member of a include implementation. See `IClassResults`. */
export interface IIncludeResults {
  readonly created: IResultStrategy<unknown>;
  readonly source: IResultStrategy<unknown>;
  readonly metadata: IResultStrategy<unknown>;
  /** Enhancement implementations in the host's source. */
  readonly enhancementElements: IResultStrategy<unknown>;
  /** Places in the host that can be enhanced. */
  readonly enhancementOptions: IResultStrategy<unknown>;
  /**
   * The programs that include this one (`readMainPrograms`):
   * `adtcore:objectReferences`.
   */
  readonly mainPrograms: IResultStrategy<unknown>;
  readonly activation: IResultStrategy<unknown>;
  readonly validation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
  readonly updated: IResultStrategy<unknown>;
  /** What writing the object's whole metadata document answers (`updateMetadata`). */
  readonly metadataUpdated: IResultStrategy<unknown>;
  /** What a deletion check answers: `del:checkResponse`. */
  readonly deletionCheck: IResultStrategy<unknown>;
  /**
   * The version history of the include's source — an Atom feed;
   * `objectVersions` reads it. Its resource is
   * `…/programs/includes/{name}/source/main/versions`.
   * Optional, so a results set written before 34.5.0 still is one; an
   * implementation that serves `getVersions` requires it in its own set.
   */
  readonly versions?: IResultStrategy<unknown>;
  /**
   * One version's content, read from an entry's `contentUri`: the source,
   * `text/plain` (measured on premise and on SAP_BASIS 7.40 SP04,
   * 2026-12-14).
   * Optional, as `versions`.
   */
  readonly versionSource?: IResultStrategy<unknown>;
}
