// Compile-only assertions. If these stop compiling, the types regressed.
//
// 34.5.0: the on-premise table lists `versions` for `PROG/I`, `FUGR/F` and
// `SRVB/SVB`, and their results contracts name the two readings — `versions`
// and `versionSource` — as optional slots, so a results set written before
// 34.5.0 still is one. An implementation that serves the versions requires
// them in its own set (`Required<Pick<…>>`).

import type { AdtTypeCodeWith } from '../adt/AdtTypeTables';
import type { IFunctionGroupResults } from '../adt/IAdtFunctionGroup';
import type { IIncludeResults } from '../adt/IAdtInclude';
import type { IResultStrategy } from '../adt/IAdtResponse';
import type { IServiceResults } from '../adt/IAdtServiceBinding';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type Slots = 'versions' | 'versionSource';

/** Both slots are keys of `R`, and neither is required. */
type OptionalSlots<R> = [Slots] extends [keyof R]
  ? Record<string, never> extends Pick<R, Slots>
    ? true
    : false
  : false;

/** Both slots, each exactly a result strategy. */
type Callable = {
  readonly versions: IResultStrategy<unknown>;
  readonly versionSource: IResultStrategy<unknown>;
};

/** A results set without the two slots — what was written before 34.5.0. */
type Before<R> = Omit<R, Slots>;

export type VersionResultSlots = [
  Assert<OptionalSlots<IIncludeResults>>,
  Assert<OptionalSlots<IFunctionGroupResults>>,
  Assert<OptionalSlots<IServiceResults>>,
  Assert<Before<IIncludeResults> extends IIncludeResults ? true : false>,
  Assert<
    Before<IFunctionGroupResults> extends IFunctionGroupResults ? true : false
  >,
  Assert<Before<IServiceResults> extends IServiceResults ? true : false>,
  // The implementing client's recipe: `Required<Pick<…>>` gives each slot
  // exactly `IResultStrategy<unknown>` — callable as typed, no `undefined`.
  Assert<Equal<Required<Pick<IIncludeResults, Slots>>, Callable>>,
  Assert<Equal<Required<Pick<IFunctionGroupResults, Slots>>, Callable>>,
  Assert<Equal<Required<Pick<IServiceResults, Slots>>, Callable>>,
];

// The three codes list `versions` on premise; ABAP cloud is not measured for
// them and lists none. On SAP_BASIS 7.40 SP04 the include and the function
// group list it (measured 2026-12-14, 34.7.0). The 7.40 table has no binding
// API (`…/bindings/x/versions` answered `404`, a name not known to exist).
type Three = 'PROG/I' | 'FUGR/F' | 'SRVB/SVB';
export type VersionRows = [
  Assert<Equal<Extract<AdtTypeCodeWith<'onprem', 'versions'>, Three>, Three>>,
  Assert<Equal<Extract<AdtTypeCodeWith<'cloud', 'versions'>, Three>, never>>,
  Assert<
    Equal<
      Extract<AdtTypeCodeWith<'basis740', 'versions'>, Three>,
      'PROG/I' | 'FUGR/F'
    >
  >,
];
