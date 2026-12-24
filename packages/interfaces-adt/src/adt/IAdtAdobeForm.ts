/**
 * Adobe form (`SFPF/5F`) parameter interfaces.
 */

import type { IResultStrategy } from './IAdtResponse';

/**
 * An Adobe form: a name of at most 30 characters (the table's
 * `nameMaxLength`), its package and description. The measured create carries
 * `adtcore:type="SFPF/5F"`, the name, the description and the package, and
 * nothing that selects a kind, so there is no subtype field. Its source
 * (`source/main`, a JSON document) is read — a write of it is not measured;
 * its layout (the XDP)
 * is written by `updateLayout`, so neither is a config field.
 */
export interface IAdobeFormConfig {
  adobeFormName: string;
  packageName?: string | undefined;
  description?: string | undefined;
  transportRequest?: string | undefined;
  masterLanguage?: string | undefined; // Original/master language for create; with none, none is sent
}

/**
 * One strategy per member of an Adobe form implementation. See
 * `IClassResults`. Lock and unlock have no slot: they answer the handle and
 * nothing. None is measured for a source write, a check, a metadata write,
 * a transport, a deletion check or a version history, so none has a slot.
 */
export interface IAdobeFormResults {
  /** What a name validation answers. */
  readonly validation: IResultStrategy<unknown>;
  readonly created: IResultStrategy<unknown>;
  /** The `blue:blueSource` document. */
  readonly metadata: IResultStrategy<unknown>;
  /** `source/main`: a JSON document. */
  readonly source: IResultStrategy<unknown>;
  /** What the `download` action answers: its result carries the XDP. */
  readonly layout: IResultStrategy<unknown>;
  /** What the `upload` action answers. */
  readonly layoutUpdated: IResultStrategy<unknown>;
  /** The activation's checklist, as SAP answered it. */
  readonly activation: IResultStrategy<unknown>;
  readonly deletion: IResultStrategy<unknown>;
}
