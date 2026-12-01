import type {
  AdtReadVersion,
  AdtRequiredUpdateOptions,
  IAdtLockedWrite,
  IAnalyse,
} from '@mcp-abap-adt/interfaces-adt';
/**
 * AdtFunctionInclude - CRUD for `FUGR/I` function-group includes.
 *
 * **Not the same thing as a standalone `PROG/I` include** — see
 * `src/core/include/index.ts` for the comparison. This one is a sub-resource of
 * a function group, so every request needs both names and there is no
 * validation collection of its own.
 *
 * Every member answers `IAdtResponse<T>`, where T is what the result set given
 * at construction makes of that endpoint's answer.
 */

import type {
  AdtObjectIdentity,
  AdtVariant,
  IAdtActivatable,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtCheckable,
  IAdtContentTypes,
  IAdtCreatable,
  IAdtCreateOptions,
  IAdtDeletable,
  IAdtError,
  IAdtHeaders,
  IAdtLockable,
  IAdtMetadataReadable,
  IAdtOperationOptions,
  IAdtReadable,
  IAdtResponse,
  IAdtSystemContext,
  IAdtUpdatable,
  IAdtUpdateOptions,
  IAdtValidatable,
  IAdtVersionable,
  IFunctionIncludeResults,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtModernVariant, AdtPerformedBy } from '../../clients/variant';
import { answering } from '../../utils/adtResponse';
import { withCallTimeout } from '../../utils/callTimeout';
import { lockHandleOf } from '../../utils/lockHandle';
import {
  nothing,
  type ResultStrategiesOf,
  type ResultValuesOf,
} from '../../utils/resultStrategy';
import { inStatefulSession } from '../shared/capabilities/statefulSession';
import { isConditionalRead } from '../shared/conditionalRead';
import type { AdtHandlerOptions } from '../shared/handlerOptions';
import type { LockRegistry } from '../shared/LockRegistry';
import { failedWireStatus, grantedLockIsSuccess } from '../shared/LockRegistry';
import type { IReadOptions } from '../shared/types';
import { activateFunctionInclude } from './activation';
import { checkFunctionInclude } from './check';
import { create as createFunctionInclude } from './create';
import {
  checkDeletion,
  deleteFunctionInclude,
  type IDeleteFunctionIncludeParams,
} from './delete';
import { lockFunctionInclude } from './lock';
import { readFunctionInclude } from './read';
import { readFunctionIncludeSource } from './readSource';
import type {
  functionIncludeDocuments,
  ICreateFunctionIncludeParams,
  IFunctionIncludeConfig,
} from './types';
import { unlockFunctionInclude } from './unlock';
import { updateFunctionInclude } from './update';
import { uploadFunctionIncludeSource } from './updateSource';
import { validateFunctionIncludeName } from './validation';
import {
  getFunctionIncludeVersionSource,
  getFunctionIncludeVersions,
} from './versions';

/** What each slot of the result set answers. */
export type FunctionIncludeValues = {
  readonly [K in keyof IFunctionIncludeResults]: unknown;
};

export class AdtFunctionInclude<
  T extends FunctionIncludeValues = ResultValuesOf<
    typeof functionIncludeDocuments
  >,
  V extends AdtVariant = AdtModernVariant,
> implements
    IAdtCreatable<IFunctionIncludeConfig, T['created']>,
    IAdtReadable<
      IFunctionIncludeConfig,
      T['source'],
      'functionGroupName' | 'includeName'
    >,
    IAdtMetadataReadable<
      IFunctionIncludeConfig,
      T['metadata'],
      'functionGroupName' | 'includeName'
    >,
    IAdtUpdatable<
      Partial<IFunctionIncludeConfig>,
      T['updated'],
      'functionGroupName' | 'includeName',
      'source'
    >,
    IAdtDeletable<
      IFunctionIncludeConfig,
      T['deletion'],
      'functionGroupName' | 'includeName',
      T['deletionCheck']
    >,
    IAdtValidatable<
      IFunctionIncludeConfig,
      T['validation'],
      'functionGroupName' | 'includeName'
    >,
    IAdtCheckable<
      IFunctionIncludeConfig,
      T['check'],
      'functionGroupName' | 'includeName'
    >,
    IAdtActivatable<
      IFunctionIncludeConfig,
      T['activation'],
      'functionGroupName' | 'includeName'
    >,
    IAdtLockable<IFunctionIncludeConfig, 'functionGroupName' | 'includeName'>,
    IAdtVersionable<
      IFunctionIncludeConfig,
      T['versions'],
      T['versionSource'],
      'functionGroupName' | 'includeName'
    >
{
  /**
   * The release variant this serves, as a type only — never set. The
   * factories' and members' gates read it (see `clients/variant.ts`).
   */
  declare readonly variant?: V;
  protected readonly connection: IAbapConnection;
  protected readonly logger?: ILogger;
  protected readonly systemContext: IAdtSystemContext;
  protected readonly contentTypes?: IAdtContentTypes;
  private readonly lockRegistry?: LockRegistry;
  public readonly objectType: string = 'FunctionInclude';

  protected readonly results: ResultStrategiesOf<T>;

  constructor(
    connection: IAbapConnection,
    options: AdtHandlerOptions<
      ResultStrategiesOf<T>,
      'logger' | 'systemContext' | 'contentTypes' | 'lockRegistry'
    >,
  ) {
    const { logger, systemContext, contentTypes, lockRegistry } = options;
    this.results = options.results;
    this.connection = connection;
    this.logger = logger;
    this.systemContext = systemContext ?? {};
    this.contentTypes = contentTypes;
    this.lockRegistry = lockRegistry;
  }

  /** Registry key for a held lock (nested: group + include). */
  private lockKey(group: string, includeName: string): string {
    return `${this.objectType}/${group.toUpperCase()}/${includeName.toUpperCase()}`;
  }

  /** Record a held lock; the unlock thunk needs the parent function group. */
  private trackLock(
    group: string,
    includeName: string,
    lockHandle: string,
  ): void {
    // Raw unlock — LockRegistry.unlockAll() manages the session for the batch.
    this.lockRegistry?.track(this.lockKey(group, includeName), () =>
      unlockFunctionInclude(this.connection, group, includeName, lockHandle),
    );
  }

  /** Drop a lock from the registry after a clean unlock. */
  private untrackLock(group: string, includeName: string): void {
    this.lockRegistry?.untrack(this.lockKey(group, includeName));
  }

  /** Both names, or the caller's mistake. */
  private names(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
  ): {
    group: string;
    include: string;
  } {
    return {
      group: config.functionGroupName,
      include: config.includeName,
    };
  }

  /** Map camelCase config to the snake_case low-level params. */
  private buildCreateParams(
    config: IFunctionIncludeConfig,
  ): ICreateFunctionIncludeParams {
    return {
      function_group_name: config.functionGroupName,
      include_name: config.includeName,
      description: config.description,
      transport_request: config.transportRequest,
    };
  }

  private buildDeleteParams(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
  ): IDeleteFunctionIncludeParams {
    return {
      function_group_name: config.functionGroupName ?? '',
      include_name: config.includeName ?? '',
      transport_request: config.transportRequest,
    };
  }

  /**
   * Resolve source artifact content type — for the source-aware checkrun
   * payload. The source upload's own `Content-Type` is the caller's since
   * 36.0.0.
   */
  private sourceArtifactContentType(): string {
    return this.contentTypes?.sourceArtifactContentType() ?? 'text/plain';
  }

  /**
   * Validate by probing the parent function group's existence.
   *
   * There is no validation resource for a function include, so this is the only
   * thing that can be checked before the POST.
   */
  validate<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>>;
  validate(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['validation'], IAdtError>>;
  async validate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);

    return answering(
      () => validateFunctionIncludeName(connection, group, include),
      this.results.validation,
      options?.analyse,
    );
  }

  /** Create the include, and write and activate its source if any was given. */
  create<E extends IAdtError>(
    config: Omit<IFunctionIncludeConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: Omit<IFunctionIncludeConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: Omit<IFunctionIncludeConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E>,
  ): Promise<IAdtResponse<T['created'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    // Called for its guards: it throws when the name this member needs is
    // missing, which is the one thing checked before the request goes out.
    this.names(config);
    return answering(
      () =>
        createFunctionInclude(
          connection,
          options.headers,
          this.buildCreateParams(config),
        ),
      this.results.created,
      options?.analyse,
    );
  }

  /**
   * Read the include's source.
   *
   * `read()` is the source, as the contract says of an object that has one.
   * Historically it answered metadata, which disagreed with class, program and
   * function module.
   */
  read<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    version: AdtReadVersion | undefined,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['source'], E | IAdtError>>;
  read(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['source'], IAdtError>>;
  async read<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['source'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);

    return answering(
      () =>
        readFunctionIncludeSource(connection, group, include, version, options),
      this.results.source,
      options?.analyse,
      isConditionalRead(options),
    );
  }

  /**
   * Read the include's `finclude` metadata document.
   *
   * A different resource from the source, and the only one that takes
   * `withLongPolling` — which is why the readiness polls after a write read
   * this rather than the source.
   */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);

    return answering(
      () =>
        readFunctionInclude(
          connection,
          group,
          include,
          options?.version,
          options,
        ),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Update the include: its metadata, and its source when source was given.
   *
   * The write, under the lock the caller holds (`options.lockHandle`,
   * required); the lock and the unlock are the caller's own calls.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds, change what you mean to change, and pass the result:
   * anything left out is gone, because nothing is read here to keep it.
   */
  updateMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>>;
  updateMetadata(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite,
  ): Promise<IAdtResponse<T['metadataUpdated'], IAdtError>>;
  async updateMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> & IAdtLockedWrite,
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const params = this.buildCreateParams({
      ...config,
    });

    return answering(
      () =>
        updateFunctionInclude(
          connection,
          options.headers,
          options.ifMatch,
          params,
          options?.lockHandle,
          this.logger,
        ),
      this.results.metadataUpdated,
      options?.analyse,
    );
  }

  /**
   * Writes the include's `/source/main`.
   *
   * Its own member because it is its own endpoint: `update` writes the
   * `finclude` metadata, and a consumer that wants both issues both, in the
   * order it decides.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds, change what you mean to change, and pass the result:
   * anything left out is gone, because nothing is read here to keep it.
   */
  update<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>>;
  update(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], IAdtError>>;
  async update<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);
    // The source is the caller's, through `options.source`. This used to
    // fall back to `config.source` — two channels for one value, where the
    // contract documents one. `config.source` is `check`'s alone now: a
    // syntax check compiles a source that is not on the server yet, so it has
    // nowhere else to arrive.
    const source = options?.source;

    return answering(
      () =>
        uploadFunctionIncludeSource(
          connection,
          options.headers,
          options.ifMatch,
          group,
          include,
          source,
          options?.lockHandle,
          config.transportRequest,
        ),
      this.results.updated,
      options?.analyse,
    );
  }

  /**
   * Asks ADT whether the object can be deleted.
   *
   * Its own member because it is its own endpoint. `delete` no longer runs
   * it: a consumer that wants the check runs this first and decides what a
   * refusal means.
   */
  checkDeletion<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionInclude', 'deletionCheck'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  checkDeletion(
    this: this & AdtPerformedBy<'functionInclude', 'deletionCheck'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  async checkDeletion<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionInclude', 'deletionCheck'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    this.names(config);
    return answering(
      () =>
        checkDeletion(
          connection,
          options.headers,
          this.buildDeleteParams(config),
        ),
      this.results.deletionCheck,
      options?.analyse,
    );
  }

  /**
   * Delete the include.
   *
   * The deletion check is read, not merely performed — see AdtProgram.delete.
   */
  delete<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionInclude', 'delete'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  delete(
    this: this & AdtPerformedBy<'functionInclude', 'delete'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async delete<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionInclude', 'delete'>,
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    this.names(config);
    return answering(
      () =>
        deleteFunctionInclude(
          connection,
          options.headers,
          this.buildDeleteParams(config),
        ),
      this.results.deletion,
      options?.analyse,
    );
  }

  /** Activate the include. */
  activate<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activate(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);

    return answering(
      () =>
        activateFunctionInclude(
          connection,
          options.headers,
          group,
          include,
          options.preauditRequested ?? true,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /** Check the include. */
  check<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['check'], E | IAdtError>>;
  check(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['check'], IAdtError>>;
  async check<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['check'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const { group, include } = this.names(config);
    const version: 'active' | 'inactive' =
      status === 'active' ? 'active' : 'inactive';

    return answering(
      () =>
        checkFunctionInclude(
          connection,
          options.headers,
          group,
          include,
          version,
          config.source,
          this.sourceArtifactContentType(),
        ),
      this.results.check,
      options?.analyse,
    );
  }

  /**
   * Lock the include — one LOCK, its handle read by `lockHandleOf`. A 200
   * carrying no handle reads as `''`; whether that is a refusal is the
   * caller's `analyse` to say.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const { group, include } = this.names(config);
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockFunctionInclude(this.connection, group, include),
        );
        // The registry records SAP's state, not the caller's verdict: a lock
        // SAP granted (a 2xx carrying a handle) is recorded here, before any
        // `analyse` runs, so one it reports as a failure, or throws over, is
        // still released by `unlockAll`.
        const handle = lockHandleOf(locked);
        if (!failedWireStatus(locked) && handle) {
          this.trackLock(group, include, handle);
        }
        return locked;
      },
      lockHandleOf,
      grantedLockIsSuccess(options?.analyse),
    );
  }

  /** Unlock the include. */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const { group, include } = this.names(config);

    return answering(
      async () => {
        // UNLOCK must run stateful (older BASIS #106); stateless after.
        const result = await inStatefulSession(this.connection, () =>
          unlockFunctionInclude(this.connection, group, include, lockHandle),
        );
        // The registry records SAP's state, not the caller's verdict: the lock
        // leaves it only when SAP answered the UNLOCK with a 2xx, before any
        // `analyse` runs; a refused or unanswered one may leave it held.
        if (!failedWireStatus(result)) this.untrackLock(group, include);
        return result;
      },
      nothing,
      options?.analyse,
    );
  }

  /** Version history of the object's source. */
  getVersions<E extends IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  getVersions(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  async getVersions<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IFunctionIncludeConfig,
      'functionGroupName' | 'includeName'
    >,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    return answering(
      () => getFunctionIncludeVersions(this.connection, config),
      this.results.versions,
      options?.analyse,
    );
  }

  /** Source of one version, by the `contentUri` its entry carried. */
  getVersionSource<E extends IAdtError>(
    contentUri: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>>;
  getVersionSource(
    contentUri: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versionSource'], IAdtError>>;
  async getVersionSource<E extends IAdtError = IAdtError>(
    contentUri: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>> {
    return answering(
      () => getFunctionIncludeVersionSource(this.connection, contentUri),
      this.results.versionSource,
      options?.analyse,
    );
  }
}
