import type {
  IAdtAnalyseOptions,
  IAdtError,
  IAdtResponse,
  IAnalyse,
  IDumpIncludeAddress,
  IDumpIncludeLocatable,
  IResultStrategy,
  IRuntimeDumpReadOptions,
  IRuntimeDumps,
  IRuntimeDumpsListOptions,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtLoggedOptions } from '../../core/shared/handlerOptions';
import { answering } from '../../utils/adtResponse';
import {
  type ResultStrategiesOf,
  type ResultValuesOf,
  rawDocument,
} from '../../utils/resultStrategy';
import {
  buildDumpIdPrefix,
  buildRuntimeDumpsUserQuery,
  getRuntimeDumpById,
  listRuntimeDumps,
  listRuntimeDumpsByUser,
  locateDumpInclude,
} from './read';

/** One strategy per distinct answer of the runtime-dumps resource. */
export interface IRuntimeDumpsResults {
  /** The dumps feed — `list` and `listByUser`. */
  readonly list: IResultStrategy<unknown>;
  /** One dump — `getById`. */
  readonly dump: IResultStrategy<unknown>;
  /** An include's place — `locateInclude`; left out, the document as it arrived. */
  readonly location?: IResultStrategy<unknown>;
}

/**
 * The shipped default: every member answers its document as it arrived —
 * `locateInclude` too, which needs no slot for it.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const runtimeDumpsDocuments = {
  list: rawDocument,
  dump: rawDocument,
} satisfies IRuntimeDumpsResults;

/** What each required slot of the result set answers; `location` may stand beside them. */
export type RuntimeDumpsValues = {
  readonly [K in Exclude<keyof IRuntimeDumpsResults, 'location'>]: unknown;
};

/** What `locateInclude` answers: the slot's value, or the document where the set has no such slot. */
export type DumpLocationOf<T> = T extends unknown
  ? 'location' extends keyof T
    ? T extends { readonly location: infer X }
      ? X
      : unknown
    : string
  : never;

export class RuntimeDumps<
  T extends RuntimeDumpsValues = ResultValuesOf<typeof runtimeDumpsDocuments>,
> implements
    IRuntimeDumps<T['list'], T['dump']>,
    IDumpIncludeLocatable<DumpLocationOf<T>>
{
  readonly kind = 'runtimeDumps' as const;
  private readonly results: ResultStrategiesOf<T>;
  private readonly location: IResultStrategy<unknown>;
  private readonly logger: ILogger;

  constructor(
    private readonly connection: IAbapConnection,
    options: AdtLoggedOptions<ResultStrategiesOf<T>>,
  ) {
    this.logger = options.logger;
    this.results = options.results;
    const results: IRuntimeDumpsResults = options.results;
    this.location = results.location ?? rawDocument;
  }

  list<E extends IAdtError>(
    options: IRuntimeDumpsListOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['list'], E | IAdtError>>;
  list(
    options?: IRuntimeDumpsListOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['list'], IAdtError>>;
  async list<E extends IAdtError = IAdtError>(
    options?: IRuntimeDumpsListOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['list'], E | IAdtError>> {
    return answering(
      () => listRuntimeDumps(this.connection, options ?? {}),
      this.results.list,
      options?.analyse,
    );
  }

  listByUser<E extends IAdtError>(
    user: string | undefined,
    options: Omit<IRuntimeDumpsListOptions, 'query'> &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['list'], E | IAdtError>>;
  listByUser(
    user?: string,
    options?: Omit<IRuntimeDumpsListOptions, 'query'> &
      IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['list'], IAdtError>>;
  async listByUser<E extends IAdtError = IAdtError>(
    user?: string,
    options?: Omit<IRuntimeDumpsListOptions, 'query'> & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['list'], E | IAdtError>> {
    return answering(
      () => listRuntimeDumpsByUser(this.connection, user, options),
      this.results.list,
      options?.analyse,
    );
  }

  getById<E extends IAdtError>(
    dumpId: string,
    options: IRuntimeDumpReadOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['dump'], E | IAdtError>>;
  getById(
    dumpId: string,
    options?: IRuntimeDumpReadOptions & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['dump'], IAdtError>>;
  async getById<E extends IAdtError = IAdtError>(
    dumpId: string,
    options?: IRuntimeDumpReadOptions & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['dump'], E | IAdtError>> {
    return answering(
      () => getRuntimeDumpById(this.connection, dumpId, options),
      this.results.dump,
      options?.analyse,
    );
  }

  /** Where the source of an include the dump names is read: its object and the line. */
  locateInclude<E extends IAdtError>(
    address: IDumpIncludeAddress,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<DumpLocationOf<T>, E | IAdtError>>;
  locateInclude(
    address: IDumpIncludeAddress,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<DumpLocationOf<T>, IAdtError>>;
  async locateInclude<E extends IAdtError = IAdtError>(
    address: IDumpIncludeAddress,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<unknown, E | IAdtError>> {
    return answering(
      () => locateDumpInclude(this.connection, address),
      this.location,
      options?.analyse,
    );
  }

  buildIdPrefix(
    datetime: string,
    hostname: string,
    sysid: string,
    instance: string,
  ): string {
    return buildDumpIdPrefix(datetime, hostname, sysid, instance);
  }

  buildUserQuery(user?: string): string | undefined {
    return buildRuntimeDumpsUserQuery(user);
  }
}
