// Compile-only assertions. If these stop compiling, the types regressed.

import type {
  IAdtMetadataReadable,
  IAdtReadable,
} from '../adt/IAdtCapabilities';
import type { IAnalyse } from '../adt/IAdtObject';
import type { IAdtError, IAdtResponse, IAdtResult } from '../adt/IAdtResponse';
import type { IReadOptions } from '../shared/IReadOptions';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
const assertTrue = <_T extends true>(): void => undefined;

declare const source: IAdtReadable<{ name: string }, string, 'name'>;
declare const metadata: IAdtMetadataReadable<{ name: string }, string, 'name'>;
interface IOwnError extends IAdtError {
  readonly own: true;
}
declare const analyse: IAnalyse<IOwnError>;
const etag = '202611030852340001';
declare const widened: string | boolean | undefined;
declare const exact: string | undefined;

// The plain overload of `read`: with the ETag, without it, explicitly absent.
void source.read({ name: 'X' });
void source.read({ name: 'X' }, 'active', { ifNoneMatch: etag });
void source.read({ name: 'X' }, undefined, { ifNoneMatch: undefined });
void source.read({ name: 'X' }, undefined, { ifNoneMatch: exact });
// @ts-expect-error a number is not an ETag
void source.read({ name: 'X' }, 'active', { ifNoneMatch: 1 });
// @ts-expect-error the type is exactly string | undefined, not wider
void source.read({ name: 'X' }, 'active', { ifNoneMatch: widened });

// The generic overload of `read`, the one that requires `analyse`. Each
// accepted call is pinned to it by its answer, which carries the strategy's
// error: the plain overload would answer another type, so a call the generic
// overload refuses cannot fall through unnoticed.
type GenericAnswer = Promise<IAdtResponse<string, IOwnError | IAdtError>>;
const _genericRead = source.read({ name: 'X' }, 'active', { analyse });
const _genericReadEtag = source.read({ name: 'X' }, 'active', {
  analyse,
  ifNoneMatch: etag,
});
const _genericReadUndefined = source.read({ name: 'X' }, 'active', {
  analyse,
  ifNoneMatch: undefined,
});
const _genericReadExact = source.read({ name: 'X' }, 'active', {
  analyse,
  ifNoneMatch: exact,
});
assertTrue<Equal<typeof _genericRead, GenericAnswer>>();
assertTrue<Equal<typeof _genericReadEtag, GenericAnswer>>();
assertTrue<Equal<typeof _genericReadUndefined, GenericAnswer>>();
assertTrue<Equal<typeof _genericReadExact, GenericAnswer>>();
// @ts-expect-error a number is not an ETag
void source.read({ name: 'X' }, 'active', { analyse, ifNoneMatch: 1 });
// @ts-expect-error the type is exactly string | undefined, not wider
void source.read({ name: 'X' }, 'active', { analyse, ifNoneMatch: widened });

// The plain overload of `readMetadata`.
void metadata.readMetadata({ name: 'X' });
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: etag });
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: undefined });
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: exact });
// @ts-expect-error a number is not an ETag
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: 1 });
// @ts-expect-error the type is exactly string | undefined, not wider
void metadata.readMetadata({ name: 'X' }, { ifNoneMatch: widened });

// The generic overload of `readMetadata`, pinned the same way.
const _genericMetadata = metadata.readMetadata({ name: 'X' }, { analyse });
const _genericMetadataEtag = metadata.readMetadata(
  { name: 'X' },
  { analyse, ifNoneMatch: etag },
);
const _genericMetadataUndefined = metadata.readMetadata(
  { name: 'X' },
  { analyse, ifNoneMatch: undefined },
);
const _genericMetadataExact = metadata.readMetadata(
  { name: 'X' },
  { analyse, ifNoneMatch: exact },
);
assertTrue<Equal<typeof _genericMetadata, GenericAnswer>>();
assertTrue<Equal<typeof _genericMetadataEtag, GenericAnswer>>();
assertTrue<Equal<typeof _genericMetadataUndefined, GenericAnswer>>();
assertTrue<Equal<typeof _genericMetadataExact, GenericAnswer>>();
// @ts-expect-error a number is not an ETag
void metadata.readMetadata({ name: 'X' }, { analyse, ifNoneMatch: 1 });
// @ts-expect-error the type is exactly string | undefined, not wider
void metadata.readMetadata({ name: 'X' }, { analyse, ifNoneMatch: widened });

// IReadOptions: the exact type, and an explicit undefined.
assertTrue<Equal<IReadOptions['ifNoneMatch'], string | undefined>>();
const _readOptions: IReadOptions = { ifNoneMatch: etag };
const _readOptionsUndefined: IReadOptions = { ifNoneMatch: undefined };
void _readOptions;
void _readOptionsUndefined;
// @ts-expect-error a number is not an ETag
const _numeric: IReadOptions = { ifNoneMatch: 202611030852 };
void _numeric;

// A result says it was not modified, only ever with `true`, or says nothing.
assertTrue<Equal<IAdtResult<string>['notModified'], true | undefined>>();
const _marked: IAdtResult<string> = { value: '', notModified: true };
const _unmarked: IAdtResult<string> = { value: '', notModified: undefined };
void _marked;
void _unmarked;
// @ts-expect-error `false` is never answered: the field is absent instead
const _false: IAdtResult<string> = { value: '', notModified: false };
void _false;
