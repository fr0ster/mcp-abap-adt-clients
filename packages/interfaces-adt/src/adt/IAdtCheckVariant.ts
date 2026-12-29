/**
 * ATC check variant (`CHKV/TYP`) parameter interfaces.
 */

import type { IResultStrategy } from './IAdtResponse';

/**
 * An ATC check variant of the repository kind (`R3TR CHKV`): a name of at
 * most 30 characters (the table's `nameMaxLength`), its package and
 * description. The measured create carries `adtcore:type="CHKV/TYP"`, the
 * name, the description and the package, and nothing that selects a kind, so
 * there is no subtype field. Its checks and their parameter values live in
 * its document (`chkv:content`), written whole by `updateMetadata`, so none
 * is a config field.
 *
 * A classic (SCI) global variant is not this object: ADT serves no content
 * of one (measured on SAP_BASIS 816, 2026-12-29: `404` "Error while
 * importing object … from the database").
 */
export interface ICheckVariantConfig {
  checkVariantName: string;
  packageName?: string | undefined;
  description?: string | undefined;
  transportRequest?: string | undefined;
  masterLanguage?: string | undefined; // Original/master language for create; with none, none is sent
}

/**
 * One strategy per member of a check variant implementation. See
 * `IClassResults`. Lock and unlock have no slot: they answer the handle and
 * nothing. None is measured for a source, a check, a transport or a deletion
 * check, so none has a slot.
 */
export interface ICheckVariantResults {
  /** What a name validation answers: `asx` `CHECK_RESULT` `X` when free. */
  readonly validation: IResultStrategy<unknown>;
  readonly created: IResultStrategy<unknown>;
  /** The `chkv:checkvariant` document: its checks and parameter values. */
  readonly metadata: IResultStrategy<unknown>;
  /** What the document write answers: the document SAP kept. */
  readonly metadataUpdated: IResultStrategy<unknown>;
  /** The activation's checklist, as SAP answered it. */
  readonly activation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
  /** The version history — an Atom feed. */
  readonly versions: IResultStrategy<unknown>;
  /** One version's content: a JSON document. */
  readonly versionSource: IResultStrategy<unknown>;
}
