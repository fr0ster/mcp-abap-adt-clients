// Compile-only assertions. If these stop compiling, the types regressed.
//
// `originalLanguage` is a write option a member may require, beside `source`
// (`AdtUpdateOptionKey`): the object's original language, sent as the write's
// `sap-language`. A member that does not name it is called without it, as
// before; a member that names it cannot be called without it.

import type {
  AdtRequiredUpdateOptions,
  AdtUpdateOptionKey,
  IAdtMetadataUpdatable,
} from '../adt/IAdtCapabilities';
import type { IAdtHeaders } from '../adt/IAdtContentTypes';
import type {
  IAdtTableSettingsUpdatable,
  ITableSettings,
} from '../adt/IAdtTableSettings';

declare const headers: IAdtHeaders;
declare const settings: ITableSettings;

const _key: AdtUpdateOptionKey = 'originalLanguage';
void _key;

const _required: AdtRequiredUpdateOptions<'originalLanguage'> = {
  originalLanguage: 'EN',
};
void _required;
// @ts-expect-error the option is required
const _missing: AdtRequiredUpdateOptions<'originalLanguage'> = {};
void _missing;

// ── Table settings ───────────────────────────────────────────────────────────

// Without the third parameter nothing changes: no original language is asked.
declare const plain: IAdtTableSettingsUpdatable<string>;
void plain.updateMetadata(
  { tableName: 'ZTABLE', description: 'A table', settings },
  { headers, lockHandle: 'HANDLE' },
);

declare const named: IAdtTableSettingsUpdatable<
  string,
  'onprem',
  'originalLanguage'
>;
void named.updateMetadata(
  { tableName: 'ZTABLE', description: 'A table', settings },
  { headers, lockHandle: 'HANDLE', originalLanguage: 'DE' },
);
void named.updateMetadata(
  { tableName: 'ZTABLE', description: 'A table', settings },
  // @ts-expect-error the original language is required
  { headers, lockHandle: 'HANDLE' },
);

// ── Metadata of any other kind ───────────────────────────────────────────────

interface IConfig {
  name: string;
}
declare const metadata: IAdtMetadataUpdatable<
  IConfig,
  string,
  'name',
  'originalLanguage'
>;
void metadata.updateMetadata(
  { name: 'ZX' },
  { headers, lockHandle: 'HANDLE', originalLanguage: 'EN' },
);
void metadata.updateMetadata(
  { name: 'ZX' },
  // @ts-expect-error the original language is required
  { headers, lockHandle: 'HANDLE' },
);
