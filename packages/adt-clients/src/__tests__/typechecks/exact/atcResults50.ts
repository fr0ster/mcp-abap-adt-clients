/**
 * `IAtcResults` requires `loadedResult` and `objectSet` since 50.0.0. A
 * complete set types each of the two members by its own strategy's output,
 * through `getAtc` and the constructor; a set without them — a 49.7.0 set
 * written out — is refused by the compiler, which is the break 50.0.0
 * states. Both test configs compile this file; imported from the built
 * declarations. Nothing here runs.
 */

import {
  AdtAtc,
  type AdtRuntimeClient,
  atcDocuments,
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

declare const loadedReading: IResultStrategy<{ readonly loaded: true }>;
const setReading = (): number => 42;

const complete = {
  ...atcDocuments,
  loadedResult: loadedReading,
  objectSet: setReading,
};

export async function eachSlotItsOwnType(): Promise<void> {
  const atc = runtime.getAtc(complete);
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

  const constructed = new AdtAtc<ResultValuesOf<typeof complete>>(connection, {
    logger,
    results: complete,
  });
  const viaNew = await constructed.getObjectSet('W', 'S');
  if (viaNew.ok) {
    const value = viaNew.getResult().value;
    exactly<typeof value, number>(true);
  }
}

export async function shippedDefault(): Promise<void> {
  const set = await runtime.getAtc().getObjectSet('W', 'S');
  if (set.ok) {
    const value = set.getResult().value;
    exactly<typeof value, string>(true);
  }
}

// A 49.7.0 set written out: every slot that release had, neither new one.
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

export function setWithoutTheSlotsRefused(): void {
  // @ts-expect-error IAtcResults requires loadedResult and objectSet (50.0.0)
  runtime.getAtc(results497);
  new AdtAtc<ResultValuesOf<typeof atcDocuments>>(connection, {
    logger,
    // @ts-expect-error the constructor's set requires them too
    results: results497,
  });
}
