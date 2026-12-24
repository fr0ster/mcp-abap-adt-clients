/**
 * Adobe form (`SFPF/5F`) types: the result set's default and the low-level
 * parameters.
 */
import type { IAdobeFormResults } from '@mcp-abap-adt/interfaces-adt';
import { rawDocument } from '../../utils/resultStrategy';

export type {
  IAdobeFormConfig,
  IAdobeFormResults,
} from '@mcp-abap-adt/interfaces-adt';

/**
 * The documents as they arrived, one slot per member. The layout slots and
 * `schema` answer the action's `actions:actionResult` whole: the XDP (the XSD)
 * is in it, encoded, and reading it out is the caller's (README, "Adobe
 * forms").
 */
export const adobeFormDocuments = {
  validation: rawDocument,
  created: rawDocument,
  metadata: rawDocument,
  source: rawDocument,
  updated: rawDocument,
  metadataUpdated: rawDocument,
  layout: rawDocument,
  layoutUpdated: rawDocument,
  schema: rawDocument,
  activation: rawDocument,
  deletion: rawDocument,
} satisfies IAdobeFormResults;

/** What `create` sends, each value as the caller gave it. */
export interface ICreateAdobeFormParams {
  adobe_form_name: string;
  package_name: string;
  description?: string | undefined;
  transport_request?: string | undefined;
  masterLanguage?: string | undefined;
  abapLanguageVersion?: 'standard' | 'cloudDevelopment' | undefined;
}

/** What `update` and `updateMetadata` send, under the caller's lock: the document as given. */
export interface IUpdateAdobeFormParams {
  adobe_form_name: string;
  source: string;
  transport_request?: string | undefined;
}

/** What `delete` sends, under the caller's lock. */
export interface IDeleteAdobeFormParams {
  adobe_form_name: string;
  transport_request?: string | undefined;
}
