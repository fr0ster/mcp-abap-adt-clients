/**
 * Include module type definitions.
 *
 * `IIncludeState` is gone with the other state bags: a member now answers what
 * its own endpoint produced, and a failure carries the request that produced it.
 * What each member answers is declared here, beside the implementation that
 * produces it, because a result is the implementation's to name — the contract
 * says only that it is answered.
 */

import type { IIncludeResults } from '@mcp-abap-adt/interfaces-adt';
import { nothing, rawDocument } from '../../utils/resultStrategy';

// Types defined in @mcp-abap-adt/interfaces
export type { IIncludeConfig } from '@mcp-abap-adt/interfaces-adt';

/**
 * What ADT answers when a `PROG/I` include is created: the created object's
 * metadata document, as it arrived.
 */
export type IncludeCreated = string;

/**
 * The include's ABAP source, from `/source/main`.
 *
 * Empty is a legitimate answer and a legitimate include — an empty include is a
 * real object here — so an empty body is not, on its own, absence. A caller who
 * needs those told apart supplies `analyse`.
 */
export type IncludeSource = string;

/**
 * The include's metadata document, from the object resource itself.
 */
export type IncludeMetadata = string;

/**
 * The main programs of this include, from `…/mainprograms`:
 * `adtcore:objectReferences`, one `adtcore:objectReference` each — a program
 * (`PROG/P`), or a function group (`FUGR/F`) for its includes — empty when no
 * program includes it directly.
 */
export type IncludeMainPrograms = string;

/**
 * What activation answers: `chkl:messages`.
 *
 * `activationExecuted="false"` means no work was done, not that work failed.
 */
export type IncludeActivationResult = string;

/**
 * What `/sap/bc/adt/includes/validation` answers.
 *
 * Measured: it does **not** police `objtype` — posting `PROG/P` to the includes
 * validation also answers `200 X`. So a success says the name is free, not that
 * the type was understood.
 */
export type IncludeValidationResult = string;

/**
 * What the DELETE answers.
 *
 * Measured : a successful DELETE does **not** release the
 * lock with the object. The editing registration on the name stays, and the next
 * create for that name is answered 403 `ExceptionResourceNoAuthorization`. So the
 * unlock still has to run afterwards.
 */
export type IncludeDeletionResult = string;

/**
 * A source upload writes; ADT answers it with nothing worth reading.
 */
export type IncludeUpdated = undefined;

/**
 * The result set `AdtInclude` takes: interfaces-adt's `IIncludeResults` with
 * the version slots required — `getVersions` and `getVersionSource` read their
 * answers through them, so a set without them would leave a member with no
 * reading. interfaces-adt keeps them optional so a set written before them
 * still is an `IIncludeResults`; here a set names them, spreading
 * `includeDocuments` or giving its own.
 */
export type AdtIncludeResults = IIncludeResults &
  Required<Pick<IIncludeResults, 'versions' | 'versionSource'>>;

/**
 * The shipped default: every member answers its document as it arrived.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const includeDocuments = {
  created: rawDocument,
  source: rawDocument,
  metadata: rawDocument,
  enhancementElements: rawDocument,
  enhancementOptions: rawDocument,
  mainPrograms: rawDocument,
  activation: rawDocument,
  validation: rawDocument,
  deletion: rawDocument,
  updated: nothing,
  metadataUpdated: rawDocument,
  deletionCheck: rawDocument,
  versions: rawDocument,
  versionSource: rawDocument,
} satisfies AdtIncludeResults;

/**
 * The shape of the create builder's argument, formerly in
 * `@mcp-abap-adt/interfaces`. See decision 30 there: nobody outside this
 * package accepted it, and it belongs beside the function that reads it.
 */
export interface ICreateIncludeParams {
  includeName: string;
  description?: string;
  packageName: string;
  transportRequest?: string;
  masterSystem?: string;
  responsible?: string;
  masterLanguage?: string;
}
