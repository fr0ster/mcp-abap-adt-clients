// Compile-only assertions. If these stop compiling, the types regressed.
//
// Adobe forms (`SFPF/5F`): their config, their result set, the two layout
// atoms and the schema atom they are the first to use, the source write, and
// the rows — on premise as measured on
// S/4HANA 2025 (2026-12-24), on ABAP cloud none, so a row edit changes one of
// these on purpose.

import type {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
  AdtTypeCodeWith,
} from '../adt/AdtTypeTables';
import type { IAdobeFormConfig, IAdobeFormResults } from '../adt/IAdtAdobeForm';
import type {
  IAdtLayoutReadable,
  IAdtLayoutUpdatable,
  IAdtMetadataUpdatable,
  IAdtSchemaReadable,
  IAdtUpdatable,
} from '../adt/IAdtCapabilities';
import type { IAdtHeaders } from '../adt/IAdtContentTypes';
import type {
  IAdtError,
  IAdtResponse,
  IResultStrategy,
} from '../adt/IAdtResponse';
import type { AdtApiName } from '../adt/IAdtTypeTable';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

const headers: IAdtHeaders = {
  accept: 'application/xml',
  contentType: 'application/xml',
};

function answered<T, E extends IAdtError = IAdtError>(
  value: T,
): IAdtResponse<T, E> {
  return { ok: true, getResult: () => ({ value }) };
}

// ── The API name ────────────────────────────────────────────────────────────

export type AdobeFormIsAnApi = Assert<
  Equal<Extract<AdtApiName, 'adobeForm'>, 'adobeForm'>
>;

// ── The config ──────────────────────────────────────────────────────────────

const _nameOnly: IAdobeFormConfig = { adobeFormName: 'ZFORM1' };
void _nameOnly;

const _whole: IAdobeFormConfig = {
  adobeFormName: 'ZFORM1',
  packageName: '$TMP',
  description: 'a form',
  transportRequest: undefined,
  masterLanguage: 'EN',
};
void _whole;

// @ts-expect-error the name is required
const _noName: IAdobeFormConfig = { packageName: '$TMP' };
void _noName;

const _noSource: IAdobeFormConfig = {
  adobeFormName: 'ZFORM1',
  // @ts-expect-error a form's source is `update`'s option, not the config's
  source: '{}',
};
void _noSource;

const _noLayout: IAdobeFormConfig = {
  adobeFormName: 'ZFORM1',
  // @ts-expect-error the layout is `updateLayout`'s option, not the config's
  layout: '<xdp:xdp/>',
};
void _noLayout;

// ── The result set: exactly eleven slots ────────────────────────────────────

declare const slot: IResultStrategy<unknown>;
const _results: IAdobeFormResults = {
  validation: slot,
  created: slot,
  metadata: slot,
  source: slot,
  updated: slot,
  metadataUpdated: slot,
  layout: slot,
  layoutUpdated: slot,
  schema: slot,
  activation: slot,
  deletion: slot,
};
void _results;

export type ResultSlots = Assert<
  Equal<
    keyof IAdobeFormResults,
    | 'validation'
    | 'created'
    | 'metadata'
    | 'source'
    | 'updated'
    | 'metadataUpdated'
    | 'layout'
    | 'layoutUpdated'
    | 'schema'
    | 'activation'
    | 'deletion'
  >
>;

const _extra: IAdobeFormResults = {
  ..._results,
  // @ts-expect-error a check is not measured, so it has no slot
  check: slot,
};
void _extra;

// ── The source write ────────────────────────────────────────────────────────

const _source: IAdtUpdatable<
  IAdobeFormConfig,
  string,
  'adobeFormName',
  'source'
> = {
  update: async () => answered(''),
};
void _source.update(
  { adobeFormName: 'ZFORM1' },
  { headers, source: '{}', lockHandle: 'HANDLE' },
);
void _source.update(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the write runs under the caller's lock: the handle is required
  { headers, source: '{}' },
);
void _source.update(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the JSON to write is required
  { headers, lockHandle: 'HANDLE' },
);

// ── The object metadata write ───────────────────────────────────────────────

const _metadata: IAdtMetadataUpdatable<
  IAdobeFormConfig,
  string,
  'adobeFormName',
  'source'
> = {
  updateMetadata: async () => answered(''),
};
void _metadata.updateMetadata(
  { adobeFormName: 'ZFORM1' },
  { headers, source: '<blue:blueSource/>', lockHandle: 'HANDLE' },
);
void _metadata.updateMetadata(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the write runs under the caller's lock: the handle is required
  { headers, source: '<blue:blueSource/>' },
);
void _metadata.updateMetadata(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the document to write is required
  { headers, lockHandle: 'HANDLE' },
);

// ── The schema atom ─────────────────────────────────────────────────────────

const _schema: IAdtSchemaReadable<IAdobeFormConfig, string, 'adobeFormName'> = {
  readSchema: async () => answered(''),
};
void _schema.readSchema(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}' },
);
void _schema.readSchema(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}', analyse: () => ({ kind: 'none' }) as never },
);
// @ts-expect-error the action sends the form's source: it is required
void _schema.readSchema({ adobeFormName: 'ZFORM1' }, { headers });
// @ts-expect-error the name addresses the form
void _schema.readSchema({}, { headers, modelSource: '{}' });

// ── The layout atoms ────────────────────────────────────────────────────────

const _layout: IAdtLayoutReadable<IAdobeFormConfig, string, 'adobeFormName'> &
  IAdtLayoutUpdatable<IAdobeFormConfig, string, 'adobeFormName'> = {
  readLayout: async () => answered(''),
  updateLayout: async () => answered(''),
};
void _layout;

void _layout.readLayout(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}' },
);
void _layout.readLayout(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}', analyse: () => ({ kind: 'none' }) as never },
);
// @ts-expect-error the action sends the form's source: it is required
void _layout.readLayout({ adobeFormName: 'ZFORM1' }, { headers });
// @ts-expect-error the name addresses the form
void _layout.readLayout({}, { headers, modelSource: '{}' });
void _layout.readLayout(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}', version: 'active' },
);
void _layout.readLayout(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the actions' model version is active or inactive: workingArea is not measured
  { headers, modelSource: '{}', version: 'workingArea' },
);
void _schema.readSchema(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}', version: 'inactive' },
);

void _layout.updateLayout(
  { adobeFormName: 'ZFORM1' },
  { headers, modelSource: '{}', layout: '<xdp:xdp/>', lockHandle: 'HANDLE' },
);
void _layout.updateLayout(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the write runs under the caller's lock: the handle is required
  { headers, modelSource: '{}', layout: '<xdp:xdp/>' },
);
void _layout.updateLayout(
  { adobeFormName: 'ZFORM1' },
  // @ts-expect-error the layout to write is required
  { headers, modelSource: '{}', lockHandle: 'HANDLE' },
);

// ── The rows ────────────────────────────────────────────────────────────────

type Ops<T> = T extends {
  readonly adobeForm: {
    readonly codes: {
      readonly 'SFPF/5F': { readonly operations: readonly (infer O)[] };
    };
  };
}
  ? O
  : never;

type Facts<T> = T extends {
  readonly adobeForm: { readonly codes: { readonly 'SFPF/5F': infer F } };
}
  ? F
  : never;

export type Rows = [
  Assert<
    Equal<
      Ops<typeof ADT_TYPES_ONPREM>,
      | 'validate'
      | 'create'
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'updateMetadata'
      | 'lock'
      | 'unlock'
      | 'readLayout'
      | 'updateLayout'
      | 'readSchema'
      | 'activate'
      | 'delete'
    >
  >,
  Assert<Equal<Facts<typeof ADT_TYPES_ONPREM>['nameMaxLength'], 30>>,
  Assert<Equal<Facts<typeof ADT_TYPES_ONPREM>['main'], 'SFPF'>>,
  Assert<
    Equal<
      Facts<typeof ADT_TYPES_ONPREM>['evidence'],
      'system-description-s4-2025--07-typestructure'
    >
  >,
  Assert<
    Equal<
      (typeof ADT_TYPES_ONPREM)['adobeForm']['collection'],
      '/sap/bc/adt/formobjects/sfpf5f'
    >
  >,
  // Not measured on ABAP cloud, absent on 7.40: neither table has the API.
  Assert<Equal<Extract<keyof typeof ADT_TYPES_CLOUD, 'adobeForm'>, never>>,
  Assert<Equal<Extract<keyof typeof ADT_TYPES_BASIS_740, 'adobeForm'>, never>>,
  Assert<
    Equal<Extract<AdtTypeCodeWith<'cloud', 'readLayout'>, 'SFPF/5F'>, never>
  >,
  // The layout and schema operations are the form's alone.
  Assert<Equal<AdtTypeCodeWith<'onprem', 'readLayout'>, 'SFPF/5F'>>,
  Assert<Equal<AdtTypeCodeWith<'onprem', 'updateLayout'>, 'SFPF/5F'>>,
  Assert<Equal<AdtTypeCodeWith<'onprem', 'readSchema'>, 'SFPF/5F'>>,
  // The source write is measured (2026-12-24), so `update` is listed.
  Assert<
    Equal<Extract<AdtTypeCodeWith<'onprem', 'update'>, 'SFPF/5F'>, 'SFPF/5F'>
  >,
];
