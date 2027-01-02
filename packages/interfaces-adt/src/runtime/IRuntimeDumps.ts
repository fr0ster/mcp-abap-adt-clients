import type { IAdtAnalyseOptions, IAnalyse } from '../adt/IAdtObject';
import type { IAdtError, IAdtResponse } from '../adt/IAdtResponse';

export type IRuntimeDumpReadView = 'default' | 'summary' | 'formatted';

export interface IRuntimeDumpsListOptions {
  query?: string;
  inlinecount?: 'allpages' | 'none';
  top?: number;
  skip?: number;
  orderby?: string;
  from?: string;
  to?: string;
}

export interface IRuntimeDumpReadOptions {
  view?: IRuntimeDumpReadView;
}

export interface IRuntimeDumps<TList, TDump> {
  /** Which runtime resource this is, for a consumer narrowing a union of them. */
  readonly kind: 'runtimeDumps';

  /** The dumps this system holds. */
  list<E extends IAdtError>(
    options: IRuntimeDumpsListOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TList, E | IAdtError>>;
  list(
    options?: IRuntimeDumpsListOptions & IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TList>>;

  listByUser<E extends IAdtError>(
    user: string | undefined,
    options: Omit<IRuntimeDumpsListOptions, 'query'> &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TList, E | IAdtError>>;
  listByUser(
    user?: string,
    options?: Omit<IRuntimeDumpsListOptions, 'query'> & IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TList>>;
  getById<E extends IAdtError>(
    dumpId: string,
    options: IRuntimeDumpReadOptions &
      IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TDump, E | IAdtError>>;
  getById(
    dumpId: string,
    options?: IRuntimeDumpReadOptions & IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TDump>>;
}

/** A place in a program as a short dump's stack names it. */
export interface IDumpIncludeAddress {
  /** The main program: `CL_X=======…CP`, `SAPLGROUP`, `SAPMHTTP`. */
  program: string;
  /** The include: `CL_X=======…CM003`, `LGROUPU02`. */
  include: string;
  /** The line within the include; absent, the include's first. */
  line?: number | undefined;
}

/**
 * Where the source of an include a dump names is read. ADT refuses an include
 * name longer than 30 characters, which a class pool's includes have; SAP maps
 * the place to the object it belongs to and the line in that object's source.
 */
export interface IDumpIncludeLocatable<TLocation> {
  locateInclude<E extends IAdtError>(
    address: IDumpIncludeAddress,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TLocation, E | IAdtError>>;
  locateInclude(
    address: IDumpIncludeAddress,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TLocation>>;
}
