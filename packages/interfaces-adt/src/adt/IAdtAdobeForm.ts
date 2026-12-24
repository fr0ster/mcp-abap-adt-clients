/**
 * Adobe form (`SFPF/5F`) parameter interfaces.
 */

import type { IResultStrategy } from './IAdtResponse';

/**
 * An Adobe form: a name of at most 30 characters (the table's
 * `nameMaxLength`), its package and description. The measured create carries
 * `adtcore:type="SFPF/5F"`, the name, the description and the package, and
 * nothing that selects a kind, so there is no subtype field. Its source
 * (`source/main`, a JSON document) is read by `read` and written by `update`
 * (`options.source`), its layout (the XDP) is written by `updateLayout`, so
 * neither is a config field.
 */
export interface IAdobeFormConfig {
  adobeFormName: string;
  packageName?: string | undefined;
  description?: string | undefined;
  transportRequest?: string | undefined;
  masterLanguage?: string | undefined; // Original/master language for create; with none, none is sent
  /**
   * ABAP language version for create: sent as `adtcore:abapLanguageVersion`.
   * Measured on an on-premise system: a form created with none (the standard
   * version) was refused by SAP's form reader as a legacy form; one created
   * with `cloudDevelopment` printed. With none, none is sent.
   */
  abapLanguageVersion?: 'standard' | 'cloudDevelopment' | undefined;
}

/**
 * One strategy per member of an Adobe form implementation. See
 * `IClassResults`. Lock and unlock have no slot: they answer the handle and
 * nothing. None is measured for a check, a transport, a deletion check or a
 * version history, so none has a slot.
 */
export interface IAdobeFormResults {
  /** What a name validation answers. */
  readonly validation: IResultStrategy<unknown>;
  readonly created: IResultStrategy<unknown>;
  /** The `blue:blueSource` document. */
  readonly metadata: IResultStrategy<unknown>;
  /** `source/main`: a JSON document. */
  readonly source: IResultStrategy<unknown>;
  /** What the `source/main` write answers: SAP echoes the JSON it kept. */
  readonly updated: IResultStrategy<unknown>;
  /** What the `download` action answers: its result carries the XDP. */
  readonly layout: IResultStrategy<unknown>;
  /**
   * What the object metadata write (`updateMetadata`, a `PUT` of the
   * `blue:blueSource` document) answers: SAP echoes the document it kept.
   */
  readonly metadataUpdated: IResultStrategy<unknown>;
  /** What the `upload` action answers. */
  readonly layoutUpdated: IResultStrategy<unknown>;
  /** What the `downloadxsd` action answers: its result carries the XSD. */
  readonly schema: IResultStrategy<unknown>;
  /** The activation's checklist, as SAP answered it. */
  readonly activation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
}
