/**
 * ATC check runs: the check variant, a worklist, the run, its status, its
 * findings — one request each; and a stored result loaded into a worklist and
 * read by object set.
 *
 * Four contract capabilities and two members of its own. A check run is not
 * created, updated, locked, activated or versioned — it is run, and then read.
 *
 * **Nothing here reads a verdict into an answer.** Each answer a run depends on
 * carries one thing the next step cannot work without — a check variant, a
 * worklist id, a run id in `Location`, `FINDING_STATS`, `runs:status`. Whether
 * its absence is a failure is the caller's `analyse` to say, and what the
 * answer becomes is the result strategy this was constructed with. The
 * readings that pull those values out are `atcSystemCheckVariant`,
 * `atcWorklistId`, `atcStartedRun`, `atcWaitingRun` and `atcRunStatus` (a caller's
 * strategy); none of them defaults a missing value, so a
 * missing `FINDING_STATS` never becomes a confident `"0,0,0"`.
 */

import {
  AdtObjectErrorCodes,
  type IAdtAnalyseOptions,
  type IAdtError,
  type IAdtResponse,
  type IAnalyse,
  type IAtcFindings,
  type IAtcResultListOptions,
  type IAtcResultsReadable,
  type IAtcRunOptions,
  type IAtcRunStatusReadable,
  type IAtcRunTarget,
  type IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtLoggedOptions } from '../../core/shared/handlerOptions';
import { AdtOperationError } from '../../utils/adtErrors';
import { answering } from '../../utils/adtResponse';
import { type ResultValuesOf, rawDocument } from '../../utils/resultStrategy';
import { getAtcResult, listAtcResults } from './results';
import {
  buildAtcObjectUri,
  createAtcWorklist,
  getAtcCustomizing,
  getAtcRunStatus,
  getAtcWorklist,
  getAtcWorklistObjectSet,
  listAtcCheckVariants,
  loadAtcResultIntoWorklist,
  startAtcRun,
} from './run';

/** One strategy per distinct answer of an ATC run. */
export interface IAtcResults {
  /** `/atc/customizing` — `resolveCheckVariant`. */
  readonly checkVariant: IResultStrategy<unknown>;
  /** `/atc/variants`, `nameditem:namedItemList` — `listCheckVariants`. */
  readonly checkVariants: IResultStrategy<unknown>;
  /** `/atc/worklists` POST, a bare id in `text/plain` — `createWorklist`. */
  readonly worklist: IResultStrategy<unknown>;
  /**
   * A run started with `wait: false`: 201, an empty body, the run id in
   * `Location`. `rawDocument` reads the body, so it answers `''` — a caller who
   * wants the run id passes `atcStartedRun`.
   */
  readonly startedRun: IResultStrategy<unknown>;
  /** A run started with `wait: true`: 200, `<atcworklist:worklistRun>`. */
  readonly waitingRun: IResultStrategy<unknown>;
  /** The run resource — `getRunStatus`. */
  readonly runStatus: IResultStrategy<unknown>;
  /** The worklist — `getFindings`. */
  readonly findings: IResultStrategy<unknown>;
  /** `/atc/results`, `atcresult:resultList` without objects — `listResults`. */
  readonly resultList: IResultStrategy<unknown>;
  /** `/atc/results/{displayId}`, one result with its objects — `getResult`. */
  readonly result: IResultStrategy<unknown>;
  /**
   * `PUT /atc/result/worklist/{worklistId}/{displayId}`: 200 with an empty
   * body, also for a display id SAP holds no result for — `loadResult`.
   * Optional (49.8.0): left out, the member answers `rawDocument`'s value.
   */
  readonly loadedResult?: IResultStrategy<unknown>;
  /**
   * `/atc/worklists/{worklistId}/{objectSetName}`, `atcworklist:worklist` of
   * that one set — `getObjectSet`. Optional (49.8.0): left out, the member
   * answers `rawDocument`'s value.
   */
  readonly objectSet?: IResultStrategy<unknown>;
}

/**
 * The shipped default: every member answers its document as it arrived.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const atcDocuments = {
  checkVariant: rawDocument,
  checkVariants: rawDocument,
  worklist: rawDocument,
  startedRun: rawDocument,
  waitingRun: rawDocument,
  runStatus: rawDocument,
  findings: rawDocument,
  resultList: rawDocument,
  result: rawDocument,
  loadedResult: rawDocument,
  objectSet: rawDocument,
} satisfies IAtcResults;

/** What each slot of the result set answers. */
export type AtcValues = {
  readonly [K in keyof IAtcResults]: unknown;
};

/** The slots added in 49.8.0, optional so that a 49.7.0 result set still fits. */
type AtcOptionalSlot = 'loadedResult' | 'objectSet';

/** What `rawDocument` answers: an optional slot left out answers it. */
type RawDocumentValue = ResultValuesOf<{
  readonly raw: typeof rawDocument;
}>['raw'];

/**
 * Whether `K` is an optional key of `T` — by the key, not by `undefined` in
 * its type, so the answer is the same with `exactOptionalPropertyTypes` on
 * and off.
 */
type IsOptional<T, K extends keyof T> =
  Record<never, never> extends Pick<T, K> ? true : false;

declare const atcSlotValue: unique symbol;

/**
 * An optional slot's value in a values map: the strategy's value `X`, boxed,
 * so the `undefined` an optional key adds (with `exactOptionalPropertyTypes`
 * off) never mixes with an `undefined` the strategy itself answers. A type
 * only: nothing of this shape is ever built.
 */
export interface AtcSlotBox<X> {
  readonly [atcSlotValue]: X;
}

/**
 * The value a slot of a values map holds: a box's content, or the value
 * itself for a slot the map names plainly (`ResultValuesOf` of a set that
 * gives the slot). An absent slot's `undefined` is no box and no value.
 */
type Unboxed<V> = V extends AtcSlotBox<infer X> ? X : Exclude<V, undefined>;

/** The value a strategy answers; a slot left out (`undefined`) answers none. */
type StrategyValue<S> =
  Exclude<S, undefined> extends IResultStrategy<infer X> ? X : never;

/**
 * The values a result set answers, slot by slot — `ResultValuesOf`, except
 * that a slot the set's type names as optional holds its strategy's value
 * boxed. Homomorphic, so a slot keeps its optionality; `AtcSlotValue` reads
 * an optional one as its strategy's value or the raw document.
 */
export type AtcValuesOf<R> = {
  readonly [K in keyof R]: K extends AtcOptionalSlot
    ? IsOptional<R, K> extends true
      ? AtcSlotBox<StrategyValue<R[K]>>
      : StrategyValue<R[K]>
    : R[K] extends IResultStrategy<infer X>
      ? X
      : never;
};

/**
 * The result strategies that answer the values `T`, slot by slot: an optional
 * slot's strategy answers its unboxed value. Homomorphic over `T`, so a slot
 * optional in `T` is optional here.
 */
export type AtcStrategiesOf<T> = {
  readonly [K in keyof T]: K extends AtcOptionalSlot
    ? IResultStrategy<Unboxed<T[K]>>
    : IResultStrategy<T[K]>;
};

/**
 * What a member of an optional slot answers for the values `T`: the slot's
 * value when `T` names it, the raw document when `T` leaves it out, either
 * when `T` names it as optional — it may be absent at run time. Never the
 * `undefined` an optional key adds.
 */
export type AtcSlotValue<T, K extends AtcOptionalSlot> = K extends keyof T
  ? IsOptional<T, K> extends true
    ? Unboxed<T[K]> | RawDocumentValue
    : Unboxed<T[K]>
  : RawDocumentValue;

/** A strategy for each optional slot, typed by what its member answers. */
type AtcOptionalReaders<T> = {
  readonly [K in AtcOptionalSlot]: IResultStrategy<AtcSlotValue<T, K>>;
};

/**
 * The optional slots' strategies: the result set's own, or `rawDocument` for
 * one it leaves out.
 *
 * The generic signature is what callers see; the implementation reads the
 * slots of any set, as `getAtc`'s does.
 */
function optionalReaders<T extends AtcValues>(
  results: AtcStrategiesOf<T>,
): AtcOptionalReaders<T>;
function optionalReaders(
  results: AtcStrategiesOf<AtcValues>,
): AtcOptionalReaders<AtcValues> {
  return {
    loadedResult: results.loadedResult ?? rawDocument,
    objectSet: results.objectSet ?? rawDocument,
  };
}

/**
 * **Not `IAdtRunnable` since 19.0.0.** That atom's `run` is one call, and an
 * ATC run is three: the check variant, a worklist for it, then the run itself.
 * A member that made all three chose the order and denied the caller a worklist
 * they could reuse. The atom stays in the contract for whoever composes them.
 */
export class AdtAtc<T extends AtcValues = ResultValuesOf<typeof atcDocuments>>
  implements
    IAtcRunStatusReadable<T['runStatus']>,
    IAtcFindings<T['findings']>,
    IAtcResultsReadable<T['resultList'], T['result']>
{
  private readonly results: AtcStrategiesOf<T>;
  private readonly optional: AtcOptionalReaders<T>;
  private readonly logger: ILogger;

  constructor(
    private readonly connection: IAbapConnection,
    options: AdtLoggedOptions<AtcStrategiesOf<T>>,
  ) {
    this.logger = options.logger;
    this.results = options.results;
    this.optional = optionalReaders<T>(options.results);
  }

  /**
   * Start a run against a worklist — `/atc/runs`.
   *
   * **One request.** This was `run(target, options)` until 19.0.0, and it made
   * three: the check variant out of customizing, a worklist for it, then the
   * run. The first two are members of their own now
   * ({@link resolveCheckVariant}, {@link createWorklist}) and the caller calls
   * them in the order they want — reusing a worklist across runs, or naming a
   * variant without asking the system for one.
   *
   * `wait` decides the shape of the answer, not just its timing, so it decides
   * which strategy reads it: `waitingRun` when the server held the request,
   * `startedRun` when it did not.
   */
  startRun<E extends IAdtError>(
    worklistId: string,
    target: IAtcRunTarget,
    options: IAtcRunOptions & { wait: true } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['waitingRun'], E | IAdtError>>;
  startRun(
    worklistId: string,
    target: IAtcRunTarget,
    options: IAtcRunOptions & { wait: true } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['waitingRun'], IAdtError>>;
  startRun<E extends IAdtError>(
    worklistId: string,
    target: IAtcRunTarget,
    options: (IAtcRunOptions & { wait?: false } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['startedRun'], E | IAdtError>>;
  startRun(
    worklistId: string,
    target: IAtcRunTarget,
    options?: IAtcRunOptions & { wait?: false } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['startedRun'], IAdtError>>;
  startRun<E extends IAdtError>(
    worklistId: string,
    target: IAtcRunTarget,
    options: IAtcRunOptions & IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['waitingRun'] | T['startedRun'], E | IAdtError>>;
  startRun(
    worklistId: string,
    target: IAtcRunTarget,
    options?: IAtcRunOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['waitingRun'] | T['startedRun'], IAdtError>>;
  async startRun<E extends IAdtError = IAdtError>(
    worklistId: string,
    target: IAtcRunTarget,
    options?: IAtcRunOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['waitingRun'] | T['startedRun'], E | IAdtError>> {
    const wait = options?.wait ?? false;
    // No cap of the library's (mcp-abap-adt#391): the caller's, or none —
    // SAP accepted a run payload without `maximumVerdicts` (BTP ABAP
    // environment, 2026-11-27). Until 48.0.0 a missing cap was sent as 100.
    const maximumVerdicts = options?.maximumVerdicts;

    this.assertTarget(target);
    if (maximumVerdicts !== undefined) {
      this.assertMaximumVerdicts(maximumVerdicts);
    }

    const uris = target.objects.map((o) => buildAtcObjectUri(o));

    const read: IResultStrategy<T['waitingRun'] | T['startedRun']> = wait
      ? this.results.waitingRun
      : this.results.startedRun;
    return answering(
      () =>
        startAtcRun(this.connection, worklistId, uris, maximumVerdicts, wait),
      read,
      options?.analyse,
    );
  }

  getRunStatus<E extends IAdtError>(
    runId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['runStatus'], E | IAdtError>>;
  getRunStatus(
    runId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['runStatus'], IAdtError>>;
  async getRunStatus<E extends IAdtError = IAdtError>(
    runId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['runStatus'], E | IAdtError>> {
    return answering(
      () => getAtcRunStatus(this.connection, runId),
      this.results.runStatus,
      options?.analyse,
    );
  }

  getFindings<E extends IAdtError>(
    worklistId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['findings'], E | IAdtError>>;
  getFindings(
    worklistId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['findings'], IAdtError>>;
  async getFindings<E extends IAdtError = IAdtError>(
    worklistId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['findings'], E | IAdtError>> {
    return answering(
      () => getAtcWorklist(this.connection, worklistId),
      this.results.findings,
      options?.analyse,
    );
  }

  /**
   * The results SAP holds for `createdBy` — `/atc/results`.
   *
   * One request, with only the parameters given (see `listAtcResults`).
   * `createdBy` is required by the type; an empty one, or one of spaces only,
   * is refused before any request, since SAP matches nobody for it.
   */
  listResults<E extends IAdtError>(
    options: IAtcResultListOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['resultList'], E | IAdtError>>;
  listResults(
    options: IAtcResultListOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['resultList'], IAdtError>>;
  async listResults<E extends IAdtError = IAdtError>(
    options: IAtcResultListOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['resultList'], E | IAdtError>> {
    this.assertCreatedBy(options.createdBy);
    return answering(
      () => listAtcResults(this.connection, options),
      this.results.resultList,
      options.analyse,
    );
  }

  /**
   * One result by its Display ID — `/atc/results/{displayId}`.
   *
   * One request; the Display ID is URI-encoded. The answer holds the result's
   * objects and their findings.
   */
  getResult<E extends IAdtError>(
    displayId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['result'], E | IAdtError>>;
  getResult(
    displayId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['result'], IAdtError>>;
  async getResult<E extends IAdtError = IAdtError>(
    displayId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['result'], E | IAdtError>> {
    return answering(
      () => getAtcResult(this.connection, displayId),
      this.results.result,
      options?.analyse,
    );
  }

  /**
   * ATC customizing, which carries the system's check variant —
   * `/atc/customizing`.
   *
   * One request. Public since 19.0.0 because {@link startRun} no longer fetches
   * it: which variant a run uses is the caller's choice, and asking for the
   * system default is one of the things they may choose. `atcSystemCheckVariant`
   * reads the variant out of it; a customizing without one reads as `''`.
   */
  resolveCheckVariant<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['checkVariant'], E | IAdtError>>;
  resolveCheckVariant(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['checkVariant'], IAdtError>>;
  async resolveCheckVariant<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['checkVariant'], E | IAdtError>> {
    return answering(
      () => getAtcCustomizing(this.connection),
      this.results.checkVariant,
      options?.analyse,
    );
  }

  /**
   * The check variants whose name matches the pattern — `/atc/variants`.
   *
   * One request. `name` is required because the list is empty without it;
   * `*` lists every variant. See `listAtcCheckVariants` for what the limit and
   * the answer's count do and do not say.
   */
  listCheckVariants<E extends IAdtError>(
    name: string,
    options: ({ maxItemCount?: number } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['checkVariants'], E | IAdtError>>;
  listCheckVariants(
    name: string,
    options?: { maxItemCount?: number } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['checkVariants'], IAdtError>>;
  async listCheckVariants<E extends IAdtError = IAdtError>(
    name: string,
    options?: { maxItemCount?: number } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['checkVariants'], E | IAdtError>> {
    return answering(
      () => listAtcCheckVariants(this.connection, name, options?.maxItemCount),
      this.results.checkVariants,
      options?.analyse,
    );
  }

  /**
   * A worklist — `/atc/worklists`, for a variant when one is given.
   *
   * One request, answering a bare id in its body (`atcWorklistId` trims it).
   * Public for the same reason as {@link resolveCheckVariant}: the run is a
   * sequence now, and this is one of its steps.
   *
   * Without a check variant (`createWorklist()`, or `undefined`) the POST
   * carries no query: the worklist a stored result is loaded into
   * ({@link loadResult}) needs none. Measured on SAP_BASIS 816 (2026-12-29):
   * `200`, a bare id and `Location`. A worklist is SAP's per-user session
   * data, kept seven days from its last read: ADT answers its `DELETE` with
   * `405`, and every read pushes the expiry forward.
   */
  createWorklist<E extends IAdtError>(
    checkVariant: string | undefined,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['worklist'], E | IAdtError>>;
  createWorklist(
    checkVariant?: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['worklist'], IAdtError>>;
  async createWorklist<E extends IAdtError = IAdtError>(
    checkVariant?: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['worklist'], E | IAdtError>> {
    return answering(
      () => createAtcWorklist(this.connection, checkVariant),
      this.results.worklist,
      options?.analyse,
    );
  }

  /**
   * Load a stored result into a worklist —
   * `PUT /atc/result/worklist/{worklistId}/{displayId}`.
   *
   * One request, no body; both ids URI-encoded, `contactPerson` sent only when
   * given. The worklist then answers the result's findings with SAP's full
   * texts, which the result document (`getResult`) shortens. Measured on
   * SAP_BASIS 816 (2026-12-29): `200` with an empty body, and the worklist
   * holds a new set of kind `IMPORTED_RESULT` and uses it. **The status proves
   * nothing**: a display id SAP holds no result for is answered `200` too and
   * loads nothing; reading the worklist tells. `contactPerson` narrows the
   * loaded set to that person's findings; the `ALL` set still holds them all.
   */
  loadResult<E extends IAdtError>(
    worklistId: string,
    displayId: string,
    options: ({ contactPerson?: string } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<AtcSlotValue<T, 'loadedResult'>, E | IAdtError>>;
  loadResult(
    worklistId: string,
    displayId: string,
    options?: { contactPerson?: string } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<AtcSlotValue<T, 'loadedResult'>, IAdtError>>;
  async loadResult<E extends IAdtError = IAdtError>(
    worklistId: string,
    displayId: string,
    options?: { contactPerson?: string } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<AtcSlotValue<T, 'loadedResult'>, E | IAdtError>> {
    return answering(
      () =>
        loadAtcResultIntoWorklist(
          this.connection,
          worklistId,
          displayId,
          options?.contactPerson,
        ),
      this.optional.loadedResult,
      options?.analyse,
    );
  }

  /**
   * One object set of a worklist, by its name —
   * `/atc/worklists/{worklistId}/{objectSetName}`.
   *
   * One request, both names URI-encoded, the Accept of {@link getFindings}.
   * The worklist's `objectSets` name each set and its kind. Measured on
   * SAP_BASIS 816 (2026-12-29): after a result was loaded, `getFindings`
   * answered the loaded set, which on one result left out three of its five
   * objects while saying `objectSetIsComplete="true"`; the set of kind `ALL`
   * read here answered all five. A name the worklist does not hold is
   * answered `200` with no object.
   */
  getObjectSet<E extends IAdtError>(
    worklistId: string,
    objectSetName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<AtcSlotValue<T, 'objectSet'>, E | IAdtError>>;
  getObjectSet(
    worklistId: string,
    objectSetName: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<AtcSlotValue<T, 'objectSet'>, IAdtError>>;
  async getObjectSet<E extends IAdtError = IAdtError>(
    worklistId: string,
    objectSetName: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<AtcSlotValue<T, 'objectSet'>, E | IAdtError>> {
    return answering(
      () => getAtcWorklistObjectSet(this.connection, worklistId, objectSetName),
      this.optional.objectSet,
      options?.analyse,
    );
  }

  // ---------------------------------------------------------------- private

  private assertTarget(target: IAtcRunTarget): void {
    // The tuple type stops a TypeScript caller; a JavaScript one arrives here
    // anyway, and an empty object set would start a run over nothing.
    if (!target?.objects?.length) {
      const error = new AdtOperationError(
        'ATC run needs at least one object to check.',
      );
      error.code = AdtObjectErrorCodes.VALIDATION_FAILED;
      throw error;
    }
  }

  private assertCreatedBy(createdBy: string): void {
    if (createdBy.trim() === '') {
      const error = new AdtOperationError(
        'createdBy must name a user, or * for every user: SAP matches nobody for an empty one.',
      );
      error.code = AdtObjectErrorCodes.VALIDATION_FAILED;
      throw error;
    }
  }

  private assertMaximumVerdicts(value: number): void {
    if (!Number.isInteger(value) || value < 1) {
      const error = new AdtOperationError(
        `maximumVerdicts must be a positive integer, got ${value}. The server answers 0 with a 400, and a client that can name the problem should not spend a round trip being told.`,
      );
      error.code = AdtObjectErrorCodes.VALIDATION_FAILED;
      throw error;
    }
  }
}
