// Compile-only assertions. If these stop compiling, the types regressed.

import type {
  IAdtMetadataReadable,
  IAdtReadable,
} from '../adt/IAdtCapabilities';
import type { IAdtResult } from '../adt/IAdtResponse';
import type { IReadOptions } from '../shared/IReadOptions';

declare const source: IAdtReadable<{ name: string }, string, 'name'>;
declare const metadata: IAdtMetadataReadable<{ name: string }, string, 'name'>;

// A read compiles with and without the ETag it holds.
void source.read({ name: 'X' });
void source.read({ name: 'X' }, 'active', {
  ifNoneMatch: '202611030852340001',
});
void source.read({ name: 'X' }, undefined, { ifNoneMatch: undefined });
void metadata.readMetadata({ name: 'X' });
void metadata.readMetadata(
  { name: 'X' },
  { ifNoneMatch: '202611030852340001' },
);
const _options: IReadOptions = { ifNoneMatch: '202611030852340001' };
void _options;

// The ETag is a string.
// @ts-expect-error a number is not an ETag
const _numeric: IReadOptions = { ifNoneMatch: 202611030852 };
void _numeric;
// @ts-expect-error a number is not an ETag
void source.read({ name: 'X' }, 'active', { ifNoneMatch: 1 });
// @ts-expect-error a number is not an ETag
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: 1 });

// A result says it was not modified, and only ever with `true`.
declare const result: IAdtResult<string>;
const _notModified: true | undefined = result.notModified;
void _notModified;
const _marked: IAdtResult<string> = { value: '', notModified: true };
void _marked;
// @ts-expect-error `false` is never answered: the field is absent instead
const _false: IAdtResult<string> = { value: '', notModified: false };
void _false;
