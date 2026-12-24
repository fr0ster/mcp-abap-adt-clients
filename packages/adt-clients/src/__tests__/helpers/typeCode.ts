/**
 * A type code read from outside the type system — a test configuration, an
 * ADT answer — checked once against the ADT type tables.
 */
import {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
  type AdtParentedTypeCode,
  type AdtSourceTypeCode,
  type AdtTypeCode,
} from '@mcp-abap-adt/interfaces-adt';
import type { AdtModernVariant } from '../../clients/variant';
import {
  type AdtActivationCode,
  type AdtMetadataReadCode,
  type AdtSourceReadCode,
  type AdtStructureCode,
  METADATA_READ_CODE,
  SOURCE_READ_CODE,
} from '../../core/shared/codeSets';
import { codeHas } from '../../endpoints/codes';

const CODES: ReadonlySet<string> = new Set(
  [ADT_TYPES_ONPREM, ADT_TYPES_CLOUD, ADT_TYPES_BASIS_740].flatMap((table) =>
    Object.values(table).flatMap((entry) => Object.keys(entry.codes)),
  ),
);

/** The codes of one table. */
const codesOf = (
  table: typeof ADT_TYPES_ONPREM | typeof ADT_TYPES_CLOUD,
): ReadonlySet<string> =>
  new Set(Object.values(table).flatMap((entry) => Object.keys(entry.codes)));

/**
 * The codes a modern client's structure reads are asked of: those both modern
 * tables list, and `DEVC/K` (`AdtStructureCode<AdtModernVariant>`). A code one
 * table alone lists — `SFPF/5F`, on premise only — is not among them.
 */
const MODERN_STRUCTURE_CODES: ReadonlySet<string> = (() => {
  const cloud = codesOf(ADT_TYPES_CLOUD);
  return new Set([
    'DEVC/K',
    ...[...codesOf(ADT_TYPES_ONPREM)].filter((code) => cloud.has(code)),
  ]);
})();

/** Whether `value` is a code of the tables. */
export function isAdtTypeCode(value: string): value is AdtTypeCode {
  return CODES.has(value);
}

/** `value` as a code of the tables; throws for any other text. */
export function adtTypeCode(value: string): AdtTypeCode {
  if (!isAdtTypeCode(value)) {
    throw new Error(`'${value}' is no code of the ADT type tables`);
  }
  return value;
}

/**
 * Whether `code` is one a modern client's node and object structure reads are
 * asked of.
 */
function isModernStructureCode(
  code: AdtTypeCode,
): code is AdtStructureCode<AdtModernVariant> {
  return MODERN_STRUCTURE_CODES.has(code);
}

/**
 * `value` as a code a modern client's structure reads take; throws for any
 * other — a code of one modern table alone included.
 */
export function modernStructureCode(
  value: string,
): AdtStructureCode<AdtModernVariant> {
  const code = adtTypeCode(value);
  if (!isModernStructureCode(code)) {
    throw new Error(
      `'${value}' is not a code both modern tables list, so a modern client's structure read takes none`,
    );
  }
  return code;
}

/** Whether a table lists `source` for `code`. */
export function isSourceTypeCode(code: AdtTypeCode): code is AdtSourceTypeCode {
  return codeHas(code, 'source');
}

/** `value` as a code `readObjectSource` reads; throws for any other. */
export function sourceReadCode(value: string): AdtSourceReadCode {
  const code = SOURCE_READ_CODE.get(value);
  if (code === undefined) {
    throw new Error(`readObjectSource reads no '${value}'`);
  }
  return code;
}

/** `value` as a code `readObjectMetadata` reads; throws for any other. */
export function metadataReadCode(value: string): AdtMetadataReadCode {
  const code = METADATA_READ_CODE.get(value);
  if (code === undefined) {
    throw new Error(`readObjectMetadata reads no '${value}'`);
  }
  return code;
}

/** A code a modern group activation activates with no parent to name. */
export type UnparentedActivationCode = Exclude<
  Extract<AdtActivationCode<AdtModernVariant>, AdtTypeCode>,
  AdtParentedTypeCode
>;

/**
 * Whether `code` is one a modern group activation activates and whose
 * reference needs no parent — a function module's names its group, which a
 * bare code does not carry.
 */
function isActivationCode(code: AdtTypeCode): code is UnparentedActivationCode {
  if (code === 'FUGR/FF' || code === 'FUGR/I') return false;
  return code === 'DEVC/K' || (code !== 'MSAG/NN' && codeHas(code, 'activate'));
}

/**
 * `value` as a code a group activation activates without a parent; throws for
 * any other — a parented one (`FUGR/FF`) included, whose reference needs its
 * group.
 */
export function activationCode(value: string): UnparentedActivationCode {
  const code = adtTypeCode(value);
  if (!isActivationCode(code)) {
    throw new Error(
      `a group activation activates no '${value}' from a code alone`,
    );
  }
  return code;
}
