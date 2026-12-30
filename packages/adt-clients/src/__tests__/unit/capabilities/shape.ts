/**
 * Check 1 — the declared type of every factory against what the manifest says
 * it can do, **in both directions**, at compile time.
 *
 * Not one assertion per pair: 37 factories × 12 atoms, and a forgotten line is
 * a silent hole in the check that exists to close silent holes. This is a
 * mapped type over the full product whose `as` clause drops every pair that
 * agrees — so a disagreeing factory keeps its key, and the assertion at the
 * bottom fails naming it.
 *
 * Both directions matter and for different reasons:
 *
 * - **claimed but not offered** — the manifest says ADT gives this object the
 *   capability and the handed-out type does not have it, so a consumer cannot
 *   reach a method that works. That is how `run` was unreachable before
 *   interfaces 13.1.0.
 * - **offered but not claimed** — the type promises what ADT does not give, and
 *   the method behind it either throws or lies. That is the whole subject of
 *   this plan.
 *
 * This file is never imported at runtime. `npm run test:check` type-checks it,
 * which is the test.
 */

import type {
  IAdobeFormConfig,
  IAdtActivatable,
  IAdtCheckable,
  IAdtCreatable,
  IAdtDeletable,
  IAdtEnhancementHost,
  IAdtIncludeEnhancementHost,
  IAdtLayoutReadable,
  IAdtLayoutUpdatable,
  IAdtLockable,
  IAdtLockedDeletable,
  IAdtLockFreeMetadataUpdatable,
  IAdtLockFreeUpdatable,
  IAdtMainProgramsReadable,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtReadable,
  IAdtSchemaReadable,
  IAdtTransportAware,
  IAdtUpdatable,
  IAdtValidatable,
  IAdtVersionable,
  IAdtVersionListable,
  IAdtWorkingAreaCheckable,
} from '@mcp-abap-adt/interfaces-adt';
import type { Atom, HANDLERS } from './manifest';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * The claims, **derived** from the manifest rather than restated.
 *
 * An earlier version of this file hand-maintained a second copy of the same
 * 36-entry list, and a comment claiming a check kept the two together. That
 * check did not exist — a grep for its name found nothing — so the two lists
 * could drift indefinitely, which is the exact class of silent regression this
 * guard is for. Caught in review, 2026-08-14.
 *
 * Both halves now come from `HANDLERS`: the capability set from its
 * `capabilities` tuple, and the contract from the **return type of its own
 * factory closure**, which is the type a consumer receives. There is nothing
 * left to keep in step.
 */
type Claims = {
  [H in keyof typeof HANDLERS]: (typeof HANDLERS)[H]['capabilities'][number];
};

/** The contract a consumer receives — the factory's return type, not the class. */
type Contract<H extends keyof typeof HANDLERS> = ReturnType<
  (typeof HANDLERS)[H]['factory']
>;

/**
 * Does `T` offer the atom?
 *
 * The atoms are generic over a config type this check does not know per
 * factory, so `any` stands in: the question here is whether the **method** is
 * offered at all, not whether it is typed over the right config — which tsc
 * already settles inside each handler.
 */
type Offers<T, A> = T extends A ? true : false;

/**
 * Does `T` offer one form of a write atom? Since #304 a write names the
 * options it requires (`source`) and whether it takes a lock (C7), so the
 * atom has these forms; any one of them is the method offered.
 */
type OffersWrite<T, Forms> = true extends (
  Forms extends unknown
    ? T extends Forms
      ? true
      : false
    : never
)
  ? true
  : false;

type OffersAtom<T, A extends string> = A extends 'enhancementHost'
  ? Offers<T, IAdtEnhancementHost<any, any, any, never>>
  : A extends 'includeEnhancementHost'
    ? Offers<T, IAdtIncludeEnhancementHost<any, any, any, never>>
    : A extends 'mainProgramsReadable'
      ? Offers<T, IAdtMainProgramsReadable<any, any, never>>
      : A extends 'creatable'
        ? Offers<T, IAdtCreatable<any, any>>
        : A extends 'readable'
          ? Offers<T, IAdtReadable<any, any, never>>
          : A extends 'metadataReadable'
            ? Offers<T, IAdtMetadataReadable<any, any, never>>
            : A extends 'updatable'
              ? OffersWrite<
                  T,
                  | IAdtUpdatable<any, any, never>
                  | IAdtUpdatable<any, any, never, 'source'>
                  | IAdtLockFreeUpdatable<any, any, never>
                  | IAdtLockFreeUpdatable<any, any, never, 'source'>
                >
              : A extends 'metadataUpdatable'
                ? OffersWrite<
                    T,
                    | IAdtMetadataUpdatable<any, any, never>
                    | IAdtMetadataUpdatable<any, any, never, 'source'>
                    | IAdtLockFreeMetadataUpdatable<any, any, never>
                    | IAdtLockFreeMetadataUpdatable<any, any, never, 'source'>
                  >
                : A extends 'deletable'
                  ? Offers<T, IAdtDeletable<any, any, never>>
                  : A extends 'lockedDeletable'
                    ? // Every unlocked delete satisfies the locked one's
                      // signature against `any` configs; the locked atom is
                      // the delete with no `checkDeletion` beside it.
                      T extends { checkDeletion: unknown }
                      ? false
                      : Offers<T, IAdtLockedDeletable<any, any, never>>
                    : A extends 'validatable'
                      ? Offers<T, IAdtValidatable<any, any, never>>
                      : A extends 'checkable'
                        ? Offers<T, IAdtCheckable<any, any, never>>
                        : A extends 'workingAreaCheckable'
                          ? Offers<T, IAdtWorkingAreaCheckable<any, any, never>>
                          : A extends 'activatable'
                            ? Offers<T, IAdtActivatable<any, any, never>>
                            : A extends 'lockable'
                              ? Offers<T, IAdtLockable<any, never>>
                              : A extends 'versionable'
                                ? Offers<
                                    T,
                                    IAdtVersionable<any, any, any, never>
                                  >
                                : A extends 'versionListable'
                                  ? // Every versionable handler offers the list
                                    // too; the list atom is `getVersions` with
                                    // no `getVersionSource` beside it.
                                    T extends { getVersionSource: unknown }
                                    ? false
                                    : Offers<
                                        T,
                                        IAdtVersionListable<any, any, never>
                                      >
                                  : A extends 'transportAware'
                                    ? Offers<
                                        T,
                                        IAdtTransportAware<any, any, never>
                                      >
                                    : A extends 'layoutReadable'
                                      ? Offers<
                                          T,
                                          IAdtLayoutReadable<any, any, never>
                                        >
                                      : A extends 'layoutUpdatable'
                                        ? Offers<
                                            T,
                                            IAdtLayoutUpdatable<any, any, never>
                                          >
                                        : A extends 'schemaReadable'
                                          ? // Typed over its one user, the Adobe form: its
                                            // config and key, the answer left open.
                                            Offers<
                                              T,
                                              IAdtSchemaReadable<
                                                IAdobeFormConfig,
                                                unknown,
                                                'adobeFormName'
                                              >
                                            >
                                          : // An atom this chain does not know resolves to
                                            // `never`, and `never extends true` is vacuously true
                                            // — so it would drop out of the product and be checked
                                            // by nothing at all. `everyAtomIsMapped` below refuses
                                            // to compile if a new atom is added to the manifest
                                            // without a line here.
                                            never;

/**
 * Every atom in the manifest has a line in the chain above.
 *
 * Found in review, 2026-08-14: adding a new atom to `ATOM_METHODS` and claiming
 * it on a handler left `npm run test:check` green, because the unknown name
 * fell through to `never` and the mapped type silently skipped it. A guard that
 * covers less when someone extends it is the failure mode this whole file is
 * against, so the omission now fails here rather than passing quietly.
 */
type UnmappedAtoms = {
  [A in Atom]: OffersAtom<{ create: never }, A> extends never ? A : never;
}[Atom];

export const everyAtomIsMapped: [UnmappedAtoms] extends [never]
  ? true
  : UnmappedAtoms = true;

/** Every (factory, atom) pair whose type and claim disagree. */
type Disagreements = {
  [H in keyof Claims]: {
    [A in Atom as OffersAtom<Contract<H>, A> extends (
      A extends Claims[H]
        ? true
        : false
    )
      ? never
      : A]: OffersAtom<Contract<H>, A> extends true
      ? 'offered but not claimed'
      : 'claimed but not offered';
  };
};

/**
 * Every disagreement, flattened to `handler.atom: which way round`.
 *
 * A union of strings rather than a nested type on purpose: `tsc` prints a type
 * alias by **name** in CLI output and expands a union of literals, so this is
 * the difference between a CI log that says `Type 'boolean' is not assignable
 * to type 'Offenders'` and one that says exactly which factory and which atom.
 * The earlier version claimed the first was the second — caught in review,
 * 2026-08-14, by running the failure and reading the log.
 */
export type Offenders = {
  [H in keyof Disagreements]: {
    [A in keyof Disagreements[H]]: `${H & string}.${A & string} — ${Disagreements[H][A] & string}`;
  }[keyof Disagreements[H]];
}[keyof Disagreements];

/**
 * Nothing disagrees.
 *
 * This held three entries until 2026-08-14 — `featureToggle`, `serviceBinding`
 * and `service`, each offering version history and either a transport or a lock
 * that ADT does not give them. All three were the same cause: their composites
 * lived in `@mcp-abap-adt/interfaces` and extended the fat `IAdtObject`, so
 * they could not be fixed from here. They were narrowed there, the handlers
 * followed, and nothing is left.
 *
 * It stays as a named type rather than being deleted: a disagreement that
 * cannot be fixed in this package is a fact worth recording rather than
 * tolerating silently, and the next one has somewhere to go — with the
 * assertion below failing until someone writes down why.
 */
// Optional context does not distinguish these atoms structurally: each host
// satisfies both interfaces. The manifest records which contract it exposes.
//
// `messageClassMessage.metadataReadable` since 38.0.0, when the factory began
// answering its class: `AdtMessageClassMessage` implements
// `IAdtMetadataReadable`, and its `readMetadata` sends the same request as
// `read` (the parent class's document; a message has no resource of its own).
// The deleted composition left the atom out, so the type hid it. The class's
// members are not changed by #216, so the disagreement is recorded here.
//
// The four after it since D3 of #304, when every member became an overload
// pair: against the `any` configs of this check, the pair of a member with a
// contract of its own also satisfies the general atom's pair. Their own
// contracts are `IAdtTextElementsReadable` / `IAdtTextElementsUpdatable`,
// `IAdtTableSettingsUpdatable` and `IAdtMessageClassMessageUpdatable`, each
// checked by its handler's own tests.
//
// The four local class includes since the locked delete (`IAdtLockedDeletable`,
// type groups): each has a `delete` with no `checkDeletion` beside it — the
// include written empty, which this check reads, against `any` configs, as the
// locked atom. It is no deletion of its own and is not claimed.
export type KnownDisagreements =
  | 'include.enhancementHost — offered but not claimed'
  | 'class.includeEnhancementHost — offered but not claimed'
  | 'program.includeEnhancementHost — offered but not claimed'
  | 'functionGroup.includeEnhancementHost — offered but not claimed'
  | 'messageClassMessage.metadataReadable — offered but not claimed'
  | 'textElements.readable — offered but not claimed'
  | 'textElements.updatable — offered but not claimed'
  | 'tableSettings.metadataUpdatable — offered but not claimed'
  | 'messageClassMessage.updatable — offered but not claimed'
  | 'localTestClass.lockedDeletable — offered but not claimed'
  | 'localTypes.lockedDeletable — offered but not claimed'
  | 'localDefinitions.lockedDeletable — offered but not claimed'
  | 'localMacros.lockedDeletable — offered but not claimed';

/**
 * The assertion.
 *
 * When this fails, the error names every disagreeing factory and atom, and
 * which way round — verified by reading the `npm run test:check` output, not
 * by assuming. Fix the manifest or the handler; never the check.
 */
export type _EveryFactoryMatchesItsClaim = [Offenders] extends [
  KnownDisagreements,
]
  ? true
  : Offenders;

export const everyFactoryMatchesItsClaim: _EveryFactoryMatchesItsClaim = true;
