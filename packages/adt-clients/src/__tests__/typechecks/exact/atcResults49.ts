/**
 * A 49.7.0 consumer's complete ATC result set — every slot that release had,
 * none of the two 49.8.0 added (`loadedResult`, `objectSet`) — still fits
 * `getAtc` and the constructor, and the two new members answer the raw
 * document for it. A slot given answers its own strategy's type. Both test
 * configs compile this file; imported from the built declarations. Nothing
 * here runs.
 */

import {
  AdtAtc,
  type AdtRuntimeClient,
  type AtcSlotValue,
  type AtcValues,
  type AtcValuesOf,
  type ResultValuesOf,
  rawDocument,
} from '@mcp-abap-adt/adt-clients';
import type { IResultStrategy } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';

declare const connection: IAbapConnection;
declare const logger: ILogger;
declare const runtime: AdtRuntimeClient;

type Equal<A, B> =
  (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2
    ? true
    : false;
/** Compiles only when `A` is exactly `B`. */
function exactly<A, B>(_proof: Equal<A, B>): void {}

// Written out as a 49.7.0 consumer wrote it: no spread of `atcDocuments`.
const results497 = {
  checkVariant: rawDocument,
  checkVariants: rawDocument,
  worklist: rawDocument,
  startedRun: rawDocument,
  waitingRun: rawDocument,
  runStatus: rawDocument,
  findings: rawDocument,
  resultList: rawDocument,
  result: rawDocument,
};

export async function completeSetOf497(): Promise<void> {
  const atc = runtime.getAtc(results497);
  await atc.createWorklist('DEFAULT');

  const loaded = await atc.loadResult('W', 'D');
  if (loaded.ok) {
    const value = loaded.getResult().value;
    exactly<typeof value, string>(true);
  }
  const set = await atc.getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, string>(true);
  }

  const constructed = new AdtAtc<ResultValuesOf<typeof results497>>(
    connection,
    { logger, results: results497 },
  );
  const viaNew = await constructed.loadResult('W', 'D');
  if (viaNew.ok) {
    const value = viaNew.getResult().value;
    exactly<typeof value, string>(true);
  }
}

declare const loadedReading: IResultStrategy<{ readonly loaded: true }>;
declare const setReading: IResultStrategy<number>;

export async function slotsGiven(): Promise<void> {
  const atc = runtime.getAtc({
    ...results497,
    loadedResult: loadedReading,
    objectSet: setReading,
  });
  const loaded = await atc.loadResult('W', 'D');
  if (loaded.ok) {
    const value = loaded.getResult().value;
    exactly<typeof value, { readonly loaded: true }>(true);
  }
  const set = await atc.getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, number>(true);
  }
}

export async function shippedDefault(): Promise<void> {
  const atc = runtime.getAtc();
  const set = await atc.getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, string>(true);
  }
}

/**
 * A result set whose type names the two new slots as optional, as
 * `IAtcResults` does. The answer follows the slot: a strategy the type names
 * answers its own value — with the raw document beside it, since the slot may
 * be absent at run time — never `undefined`; through `getAtc` and the
 * constructor alike.
 */
interface ResultsWithOptionalSlots {
  readonly checkVariant: typeof rawDocument;
  readonly checkVariants: typeof rawDocument;
  readonly worklist: typeof rawDocument;
  readonly startedRun: typeof rawDocument;
  readonly waitingRun: typeof rawDocument;
  readonly runStatus: typeof rawDocument;
  readonly findings: typeof rawDocument;
  readonly resultList: typeof rawDocument;
  readonly result: typeof rawDocument;
  readonly loadedResult?: () => { readonly loaded: true };
  readonly objectSet?: () => number;
}
declare const optionalSlots: ResultsWithOptionalSlots;

export async function optionalSlotsNamed(): Promise<void> {
  const atc = runtime.getAtc(optionalSlots);
  const loaded = await atc.loadResult('W', 'D');
  if (loaded.ok) {
    const value = loaded.getResult().value;
    exactly<typeof value, { readonly loaded: true } | string>(true);
  }
  const set = await atc.getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, number | string>(true);
  }

  const constructed = new AdtAtc<AtcValuesOf<ResultsWithOptionalSlots>>(
    connection,
    { logger, results: optionalSlots },
  );
  const viaNew = await constructed.getObjectSet('W', 'S');
  if (viaNew.ok) {
    const value = viaNew.getResult().value;
    exactly<typeof value, number | string>(true);
  }
}

export async function strategyGiven(): Promise<void> {
  const atc = runtime.getAtc({ ...results497, objectSet: () => 42 });
  const set = await atc.getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, number>(true);
  }
  const loaded = await atc.loadResult('W', 'D');
  if (loaded.ok) {
    const value = loaded.getResult().value;
    exactly<typeof value, string>(true);
  }

  const results = { ...results497, objectSet: () => 42 };
  const constructed = new AdtAtc<AtcValuesOf<typeof results>>(connection, {
    logger,
    results,
  });
  const viaNew = await constructed.getObjectSet('W', 'S');
  if (viaNew.ok) {
    const value = viaNew.getResult().value;
    exactly<typeof value, number>(true);
  }
}

/**
 * Each member reads its own slot by a typed key (`slotReader` in
 * `AdtAtc.ts`), so a member that read the other slot's strategy would answer
 * the other slot's value. That swap compiles only if the two answers were the
 * same type for some values `T`; they are not, and this says so. The run-time
 * half is `atcResultWorklist.test.ts`, "through a result set of the caller".
 */
export function otherSlotRefused<T extends AtcValues>(
  loaded: AtcSlotValue<T, 'loadedResult'>,
  set: AtcSlotValue<T, 'objectSet'>,
): [AtcSlotValue<T, 'objectSet'>, AtcSlotValue<T, 'loadedResult'>] {
  // @ts-expect-error the loadedResult answer is not the objectSet answer
  const asSet: AtcSlotValue<T, 'objectSet'> = loaded;
  // @ts-expect-error the objectSet answer is not the loadedResult answer
  const asLoaded: AtcSlotValue<T, 'loadedResult'> = set;
  return [asSet, asLoaded];
}
