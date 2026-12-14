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
  // The implementing client's recipe: `Required<Pick<…>>` leaves no
  // `undefined` in either slot, so its strategies are callable as typed.
  // (Written out per contract: a generic form evaluated to `false` here.)
  Assert<
    undefined extends Required<Pick<IIncludeResults, Slots>>[Slots]
      ? false
      : true
  >,
  Assert<
    undefined extends Required<Pick<IFunctionGroupResults, Slots>>[Slots]
      ? false
      : true
  >,
  Assert<
    undefined extends Required<Pick<IServiceResults, Slots>>[Slots]
      ? false
      : true
  >,
];

// The three codes serve `versions` on premise, and not on ABAP cloud, where
// nothing was measured.
type Three = 'PROG/I' | 'FUGR/F' | 'SRVB/SVB';
export type VersionRows = [
  Assert<Equal<Extract<AdtTypeCodeWith<'onprem', 'versions'>, Three>, Three>>,
  Assert<Equal<Extract<AdtTypeCodeWith<'cloud', 'versions'>, Three>, never>>,
];
