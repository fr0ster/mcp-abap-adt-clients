/**
 * DataElement module type definitions.
 *
 * `IDataElementState` is gone with the other state bags: a member now answers what
 * its own endpoint produced, and a failure carries the request that produced it.
 * What each member answers is declared here, beside the implementation that
 * produces it, because a result is the implementation's to name — the contract
 * says only that it is answered.
 */

import type { IDataElementResults } from '@mcp-abap-adt/interfaces-adt';
import { rawDocument } from '../../utils/resultStrategy';

// Types defined in @mcp-abap-adt/interfaces
export type {
  ICreateDataElementParams,
  IDataElementConfig,
} from '@mcp-abap-adt/interfaces-adt';

/**
 * What the create answers: the data element's XML document.
 */
export type DataElementCreated = string;

/**
 * What `read` answers: the object's XML document.
 *
 * This type has no source — `read` and `readMetadata` fetch the same resource,
 * and the `version` argument is accepted and ignored.
 *
 * Measured: a read of an object that is not ready answers 200 with an **empty**
 * body, which silently corrupts a read-modify-write. A caller doing one supplies
 * an `analyse` that calls an empty body a failure.
 */
export type DataElementSource = string;

/**
 * The data element's XML document — the same resource `read` fetches.
 */
export type DataElementMetadata = string;

/**
 * What a check run answers.
 *
 * Measured: for DDIC objects a check is not fully supported on every system —
 * some answer an "importing from database" error, which is the system declining
 * to check rather than a verdict about the object.
 */
export type DataElementCheckResult = string;

/**
 * What activation answers: `chkl:messages`.
 */
export type DataElementActivationResult = string;

/**
 * What name validation answers. The endpoint refuses an empty description.
 */
export type DataElementValidationResult = string;

/**
 * What the deletion answers.
 */
export type DataElementDeletionResult = string;

/**
 * What the XML write answers.
 *
 * The write is a read-modify-write: `updateDataElement` GETs the current
 * document, patches the changed fields and PUTs it back.
 */
export type DataElementUpdated = string;

/**
 * The transport document for the data element.
 */
export type DataElementTransport = string;

/**
 * The result set `AdtDataElement` takes: interfaces-adt's `IDataElementResults` with
 * the `versions` slot required — `getVersions` reads its answer through it, so
 * a set without it would leave the member with no reading. interfaces-adt
 * keeps it optional so a set written before it still is an `IDataElementResults`;
 * here a set names it, spreading `dataElementDocuments` or giving its own. There is
 * no `versionSource` slot: SAP refuses a data element's version content.
 */
export type AdtDataElementResults = IDataElementResults &
  Required<Pick<IDataElementResults, 'versions'>>;

/**
 * The shipped default: every member answers its document as it arrived.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const dataElementDocuments = {
  created: rawDocument,
  source: rawDocument,
  metadata: rawDocument,
  check: rawDocument,
  activation: rawDocument,
  validation: rawDocument,
  deletion: rawDocument,
  metadataUpdated: rawDocument,
  transport: rawDocument,
  deletionCheck: rawDocument,
  versions: rawDocument,
} satisfies AdtDataElementResults;

/**
 * The shapes below describe the argument of the request builders in this
 * module, and they used to be declared in `@mcp-abap-adt/interfaces`. Nobody
 * outside this package ever accepted them — no parameter, field or return
 * anywhere else was typed by one — and being nobody's contract is how 85 of
 * their fields came to be ignored by the very code that took them, for
 * releases, unnoticed. They live here now, beside the function that reads
 * them, which is the only place that can keep them honest. See decision 30 in
 * the interfaces repository.
 */

export interface IDeleteDataElementParams {
  data_element_name: string;
  transport_request?: string;
}

export interface IUpdateDataElementParams {
  data_element_name: string;
  transport_request?: string;
}
