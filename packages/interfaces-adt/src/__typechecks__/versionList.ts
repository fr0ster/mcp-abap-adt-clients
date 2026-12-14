// Compile-only assertions. If these stop compiling, the types regressed.
//
// 34.6.0: a domain's and a data element's version feed is served on premise
// and an entry's content is refused (`403` for every revision and `Accept`
// tried, one object of each, SAP_BASIS 816, measured 2026-12-14). The
// tables say so with `versionList` — `getVersions` alone — on `DOMA/DD` and
// `DTEL/DE`, never `versions`, the pair; the list is its own atom,
// `IAdtVersionListable`; and their results name one optional slot,
// `versions`, with no `versionSource` to type.

import type {
  AdtApiWith,
  AdtTypeCodeWith,
  AdtVariant,
} from '../adt/AdtTypeTables';
import type {
  IAdtVersionable,
  IAdtVersionListable,
} from '../adt/IAdtCapabilities';
import type { IDataElementResults } from '../adt/IAdtDataElement';
import type { IDomainResults } from '../adt/IAdtDomain';
import type { IResultStrategy } from '../adt/IAdtResponse';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type Two = 'DOMA/DD' | 'DTEL/DE';

// The rows: the two codes list `versionList` on premise and nothing else
// does; ABAP cloud is not measured, and 7.40 answered `404` for both feeds
// of `MANDT` (2026-12-14) and has neither API, so neither lists it; neither
// code lists `versions`, and no code of any table lists both.
export type VersionListRows = [
  Assert<Equal<AdtTypeCodeWith<'onprem', 'versionList'>, Two>>,
  Assert<Equal<AdtApiWith<'onprem', 'versionList'>, 'domain' | 'dataElement'>>,
  Assert<Equal<AdtTypeCodeWith<'cloud', 'versionList'>, never>>,
  Assert<Equal<AdtTypeCodeWith<'basis740', 'versionList'>, never>>,
  Assert<
    Equal<
      Extract<
        { [V in AdtVariant]: AdtTypeCodeWith<V, 'versions'> }[AdtVariant],
        Two
      >,
      never
    >
  >,
  Assert<
    Equal<
      {
        [V in AdtVariant]: AdtTypeCodeWith<V, 'versions' | 'versionList'>;
      }[AdtVariant],
      never
    >
  >,
];

type Cfg = { name?: string | undefined; other?: string | undefined };
type List = IAdtVersionListable<Cfg, 'feed', 'name'>;
type Pair = IAdtVersionable<Cfg, 'feed', 'content', 'name'>;

// The atom: `getVersions` alone, the very member the pair declares; an
// implementation of the list is not one of the pair.
export type VersionListAtom = [
  Assert<Equal<keyof List, 'getVersions'>>,
  Assert<Equal<List['getVersions'], Pair['getVersions']>>,
  Assert<List extends Pair ? false : true>,
];

/** `versions` is an optional key of `R`, and `versionSource` is no key. */
type ListSlotOnly<R> = 'versions' extends keyof R
  ? Record<string, never> extends Pick<R, 'versions'>
    ? 'versionSource' extends keyof R
      ? false
      : true
    : false
  : false;

type Callable = { readonly versions: IResultStrategy<unknown> };

export type VersionListSlots = [
  Assert<ListSlotOnly<IDataElementResults>>,
  Assert<ListSlotOnly<IDomainResults>>,
  // A results set written before 34.6.0 still is one.
  Assert<
    Omit<IDataElementResults, 'versions'> extends IDataElementResults
      ? true
      : false
  >,
  Assert<
    Omit<IDomainResults, 'versions'> extends IDomainResults ? true : false
  >,
  // The implementing client's recipe: `Required<Pick<…>>` gives the slot
  // exactly `IResultStrategy<unknown>` — callable as typed, no `undefined`.
  Assert<Equal<Required<Pick<IDataElementResults, 'versions'>>, Callable>>,
  Assert<Equal<Required<Pick<IDomainResults, 'versions'>>, Callable>>,
];
