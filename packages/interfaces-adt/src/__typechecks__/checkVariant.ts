// Compile-only assertions. If these stop compiling, the types regressed.
//
// ATC check variants (`CHKV/TYP`) and the ATC check catalogue: the config,
// the result set, the row — on premise as measured on SAP_BASIS 816
// (2026-12-29), on ABAP cloud none, so a row edit changes one of these on
// purpose — and the catalogue's contract.

import type {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
  AdtTypeCodeWith,
} from '../adt/AdtTypeTables';
import type { IAdtMetadataUpdatable } from '../adt/IAdtCapabilities';
import type {
  ICheckVariantConfig,
  ICheckVariantResults,
} from '../adt/IAdtCheckVariant';
import type { IAdtHeaders } from '../adt/IAdtContentTypes';
import type {
  IAdtError,
  IAdtResponse,
  IResultStrategy,
} from '../adt/IAdtResponse';
import type { AdtApiName } from '../adt/IAdtTypeTable';
import type { IAtcCheckCatalogue } from '../runtime/IAtcCheckCatalogue';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

const headers: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.chkvv4+xml',
  contentType: 'application/vnd.sap.adt.chkvv4+xml',
};

function answered<T, E extends IAdtError = IAdtError>(
  value: T,
): IAdtResponse<T, E> {
  return { ok: true, getResult: () => ({ value }) };
}

// ── The API name ────────────────────────────────────────────────────────────

export type CheckVariantIsAnApi = Assert<
  Equal<Extract<AdtApiName, 'checkVariant'>, 'checkVariant'>
>;

// ── The config ──────────────────────────────────────────────────────────────

const _nameOnly: ICheckVariantConfig = { checkVariantName: 'ZCHKV1' };
void _nameOnly;

const _whole: ICheckVariantConfig = {
  checkVariantName: 'ZCHKV1',
  packageName: '$TMP',
  description: 'a variant',
  transportRequest: undefined,
  masterLanguage: 'EN',
};
void _whole;

// @ts-expect-error the name is required
const _noName: ICheckVariantConfig = { packageName: '$TMP' };
void _noName;

const _noChecks: ICheckVariantConfig = {
  checkVariantName: 'ZCHKV1',
  // @ts-expect-error the checks are in the document `updateMetadata` writes, not the config
  checks: [],
};
void _noChecks;

// ── The result set: exactly eight slots ─────────────────────────────────────

declare const slot: IResultStrategy<unknown>;

const _results: ICheckVariantResults = {
  validation: slot,
  created: slot,
  metadata: slot,
  metadataUpdated: slot,
  activation: slot,
  deletion: slot,
  versions: slot,
  versionSource: slot,
};
void _results;

export type ResultSlots = Assert<
  Equal<
    keyof ICheckVariantResults,
    | 'validation'
    | 'created'
    | 'metadata'
    | 'metadataUpdated'
    | 'activation'
    | 'deletion'
    | 'versions'
    | 'versionSource'
  >
>;

const _extra: ICheckVariantResults = {
  ..._results,
  // @ts-expect-error a variant has no source/main, so it has no source slot
  source: slot,
};
void _extra;

// ── The document write ──────────────────────────────────────────────────────

const _write: IAdtMetadataUpdatable<
  ICheckVariantConfig,
  string,
  'checkVariantName',
  'source'
> = {
  updateMetadata: async () => answered(''),
};
void _write.updateMetadata(
  { checkVariantName: 'ZCHKV1' },
  { headers, source: '<chkv:checkvariant/>', lockHandle: 'HANDLE' },
);
void _write.updateMetadata(
  { checkVariantName: 'ZCHKV1' },
  // @ts-expect-error the write runs under the caller's lock: the handle is required
  { headers, source: '<chkv:checkvariant/>' },
);
void _write.updateMetadata(
  { checkVariantName: 'ZCHKV1' },
  // @ts-expect-error the document to write is required
  { headers, lockHandle: 'HANDLE' },
);

// ── The rows ────────────────────────────────────────────────────────────────

type Ops<T> = T extends {
  readonly checkVariant: {
    readonly codes: {
      readonly 'CHKV/TYP': { readonly operations: readonly (infer O)[] };
    };
  };
}
  ? O
  : never;

type Facts<T> = T extends {
  readonly checkVariant: { readonly codes: { readonly 'CHKV/TYP': infer F } };
}
  ? F
  : never;

export type Rows = [
  Assert<
    Equal<
      Ops<typeof ADT_TYPES_ONPREM>,
      | 'validate'
      | 'create'
      | 'readMetadata'
      | 'updateMetadata'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'versions'
      | 'delete'
    >
  >,
  Assert<Equal<Facts<typeof ADT_TYPES_ONPREM>['nameMaxLength'], 30>>,
  Assert<Equal<Facts<typeof ADT_TYPES_ONPREM>['main'], 'CHKV'>>,
  Assert<
    Equal<
      Facts<typeof ADT_TYPES_ONPREM>['evidence'],
      'system-description-s4-2025--07-typestructure'
    >
  >,
  Assert<
    Equal<
      (typeof ADT_TYPES_ONPREM)['checkVariant']['collection'],
      '/sap/bc/adt/atc/checkvariants'
    >
  >,
  // Not measured on ABAP cloud, absent on 7.40: neither table has the API.
  Assert<Equal<Extract<keyof typeof ADT_TYPES_CLOUD, 'checkVariant'>, never>>,
  Assert<
    Equal<Extract<keyof typeof ADT_TYPES_BASIS_740, 'checkVariant'>, never>
  >,
  // A variant is its document: no source, so no `read`.
  Assert<Equal<Extract<AdtTypeCodeWith<'onprem', 'read'>, 'CHKV/TYP'>, never>>,
];

// ── The check catalogue ─────────────────────────────────────────────────────

const _catalogue: IAtcCheckCatalogue<string, string> = {
  kind: 'atcCheckCatalogue',
  readFormTemplate: async () => answered(''),
  readCheckDefaults: async () => answered(''),
};
void _catalogue.readFormTemplate();
void _catalogue.readFormTemplate({
  analyse: () => ({ kind: 'none' }) as never,
});
void _catalogue.readCheckDefaults('CI_ANALYZE_WHERE');
// @ts-expect-error the check's name addresses its defaults
void _catalogue.readCheckDefaults();
