/**
 * A new-form slot types its member's result by its key's optionality, the
 * same with `exactOptionalPropertyTypes` on (`tsconfig.test.exact.json`) and
 * off (`tsconfig.test.json`; both compile this file): a required reader gives
 * its own result, an optional one its result or the default facts (it may be
 * absent at run time), an omitted slot the default facts — through `create`
 * and through `new` with its values map. Imported as a consumer imports it,
 * from the built declarations (`npm run build` first). Nothing here runs.
 */

import {
  type AbapGitDefaultFacts,
  type AbapGitValuesOf,
  AdtAbapGitClient,
  abapGitDocuments,
  abapGitFactsDefaults,
  type IAbapGitFactsOf,
} from '@mcp-abap-adt/adt-clients/abapgit';
import type { IAbapGitFactsResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';

type IAbapGitReposFacts = IAbapGitFactsOf['reposFacts'];

/** `true` only when `A` and `B` are the same type. */
type Equal<A, B> =
  (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2
    ? true
    : false;

type ValueOf<P> =
  P extends Promise<infer A>
    ? A extends { ok: true; getResult(): { value: infer V } }
      ? V
      : never
    : never;

declare const connection: IAbapConnection;

const count = (answer: IAbapGitFactsResponse<IAbapGitReposFacts>): number =>
  answer.facts.repos.length;

const required = { ...abapGitDocuments, reposFacts: count };
const optional: typeof abapGitDocuments & {
  readonly reposFacts?: typeof count;
} = abapGitDocuments;
const omitted = abapGitDocuments;

type Default = AbapGitDefaultFacts<'reposFacts'>;

// Through `create`.
const createdRequired = AdtAbapGitClient.create(connection, {
  results: required,
});
const createdOptional = AdtAbapGitClient.create(connection, {
  results: optional,
});
const createdOmitted = AdtAbapGitClient.create(connection, {
  results: omitted,
});
export const createRequired: Equal<
  ValueOf<ReturnType<typeof createdRequired.listReposQuiet>>,
  number
> = true;
export const createOptional: Equal<
  ValueOf<ReturnType<typeof createdOptional.listReposQuiet>>,
  number | Default
> = true;
export const createOmitted: Equal<
  ValueOf<ReturnType<typeof createdOmitted.listReposQuiet>>,
  Default
> = true;
const createdShipped = AdtAbapGitClient.create(connection);
export const createShipped: Equal<
  ValueOf<ReturnType<typeof createdShipped.listReposQuiet>>,
  Default
> = true;

// Through `new`, with the values map.
const newRequired = new AdtAbapGitClient<AbapGitValuesOf<typeof required>>(
  connection,
  { results: { ...abapGitFactsDefaults, ...required } },
);
// A direct `new` passes every facts reader (#304, D4): an optional slot is the
// defaults overlaid by it, and its values are that set's.
const optionalSet = { ...abapGitFactsDefaults, ...optional };
const newOptional = new AdtAbapGitClient<AbapGitValuesOf<typeof optionalSet>>(
  connection,
  { results: optionalSet },
);
const newOmitted = new AdtAbapGitClient<AbapGitValuesOf<typeof omitted>>(
  connection,
  { results: { ...abapGitFactsDefaults, ...omitted } },
);
export const constructRequired: Equal<
  ValueOf<ReturnType<typeof newRequired.listReposQuiet>>,
  number
> = true;
export const constructOptional: Equal<
  ValueOf<ReturnType<typeof newOptional.listReposQuiet>>,
  number | Default
> = true;
export const constructOmitted: Equal<
  ValueOf<ReturnType<typeof newOmitted.listReposQuiet>>,
  Default
> = true;

// The reader's own `undefined` is its value, apart from whether the slot is
// there: a reader of `number | undefined` keeps it, required or optional, and
// a reader of `number` gains no `undefined` from an optional slot.
const maybe = (answer: IAbapGitFactsResponse<IAbapGitReposFacts>) =>
  answer.facts.repos.length > 0 ? answer.facts.repos.length : undefined;
const requiredMaybe = { ...abapGitDocuments, reposFacts: maybe };
const optionalMaybe: typeof abapGitDocuments & {
  readonly reposFacts?: typeof maybe;
} = abapGitDocuments;
const createdRequiredMaybe = AdtAbapGitClient.create(connection, {
  results: requiredMaybe,
});
const createdOptionalMaybe = AdtAbapGitClient.create(connection, {
  results: optionalMaybe,
});
const optionalMaybeSet = { ...abapGitFactsDefaults, ...optionalMaybe };
const newOptionalMaybe = new AdtAbapGitClient<
  AbapGitValuesOf<typeof optionalMaybeSet>
>(connection, { results: optionalMaybeSet });
export const requiredKeepsUndefined: Equal<
  ValueOf<ReturnType<typeof createdRequiredMaybe.listReposQuiet>>,
  number | undefined
> = true;
export const optionalKeepsUndefined: Equal<
  ValueOf<ReturnType<typeof createdOptionalMaybe.listReposQuiet>>,
  number | undefined | Default
> = true;
export const constructOptionalKeepsUndefined: Equal<
  ValueOf<ReturnType<typeof newOptionalMaybe.listReposQuiet>>,
  number | undefined | Default
> = true;
