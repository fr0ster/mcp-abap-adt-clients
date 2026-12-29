/**
 * ATC check variant (`CHKV/TYP`) types: the result set's default and the
 * low-level parameters.
 */
import type { ICheckVariantResults } from '@mcp-abap-adt/interfaces-adt';
import { rawDocument } from '../../utils/resultStrategy';

export type {
  ICheckVariantConfig,
  ICheckVariantResults,
} from '@mcp-abap-adt/interfaces-adt';

/**
 * The documents as they arrived, one slot per member. `metadata` and
 * `metadataUpdated` answer the `chkv:checkvariant` document whole: its checks
 * and their parameter values (a JSON document per check) are in it, and
 * reading them out is the caller's.
 */
export const checkVariantDocuments = {
  validation: rawDocument,
  created: rawDocument,
  metadata: rawDocument,
  metadataUpdated: rawDocument,
  activation: rawDocument,
  deletion: rawDocument,
  versions: rawDocument,
  versionSource: rawDocument,
} satisfies ICheckVariantResults;

/** What `create` sends, each value as the caller gave it. */
export interface ICreateCheckVariantParams {
  check_variant_name: string;
  package_name: string;
  description?: string | undefined;
  transport_request?: string | undefined;
  masterLanguage?: string | undefined;
}

/** What `updateMetadata` sends, under the caller's lock: the document as given. */
export interface IUpdateCheckVariantParams {
  check_variant_name: string;
  source: string;
  transport_request?: string | undefined;
}

/** What `delete` sends, under the caller's lock. */
export interface IDeleteCheckVariantParams {
  check_variant_name: string;
  transport_request?: string | undefined;
}
