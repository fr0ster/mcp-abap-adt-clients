/**
 * AdtEnhancement - CRUD for enhancement implementations and spots.
 *
 * Every request needs the **type** as well as the name: the URI differs per
 * enhancement type (`enhoxhb`, `enhoxhh`, `enhsxsb`), so
 * a config without one cannot be turned into a request at all.
 *
 * Every member answers `IAdtResponse<T>`, where T is what the result set given
 * at construction makes of that endpoint's answer.
 */
import type {
  AdtObjectIdentity,
  AdtOperation,
  AdtReadVersion,
  AdtRequiredUpdateOptions,
  AdtTypeCodeWith,
  AdtVariant,
  IAdtActivatable,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtCheckable,
  IAdtCreatable,
  IAdtCreateOptions,
  IAdtDeletable,
  IAdtError,
  IAdtHeaders,
  IAdtLockable,
  IAdtLockedWrite,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtOperationOptions,
  IAdtReadable,
  IAdtResponse,
  IAdtSystemContext,
  IAdtTransportAware,
  IAdtUpdatable,
  IAdtUpdateOptions,
  IAdtValidatable,
  IAdtVersionable,
  IAnalyse,
  IEnhancementResults,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtModernVariant } from '../../clients/variant';
import { answering } from '../../utils/adtResponse';
import { withCallTimeout } from '../../utils/callTimeout';
import { lockHandleOf } from '../../utils/lockHandle';
import {
  nothing,
  type ResultStrategiesOf,
  type ResultValuesOf,
} from '../../utils/resultStrategy';
import { createLanguage } from '../../utils/xml';
import { inStatefulSession } from '../shared/capabilities/statefulSession';
import type { AdtHandlerOptions } from '../shared/handlerOptions';
import {
  createLockTracker,
  failedWireStatus,
  grantedLockIsSuccess,
  type LockTracker,
} from '../shared/LockRegistry';
import type { IReadOptions } from '../shared/types';
import { activateEnhancement } from './activation';
import { check as checkEnhancementSource } from './check';
import { create as createEnhancement } from './create';
import { checkDeletion, deleteEnhancement } from './delete';
import { lockEnhancement } from './lock';
import {
  getEnhancementMetadata,
  getEnhancementSource,
  getEnhancementTransport,
} from './read';
import type {
  ENHANCEMENT_TYPE_CODES,
  EnhancementType,
  enhancementDocuments,
  IEnhancementConfig,
} from './types';
import { unlockEnhancement } from './unlock';
import { updateEnhancement, updateEnhancementMetadata } from './update';
import { validate as validateEnhancement } from './validation';
import {
  getEnhancementVersionSource,
  getEnhancementVersions,
} from './versions';

/** The variants on which an enhancement subtype's code lists `Op`. */
type VariantsWith<T extends EnhancementType, Op extends AdtOperation> = {
  [W in AdtVariant]: (typeof ENHANCEMENT_TYPE_CODES)[T] extends AdtTypeCodeWith<
    W,
    Op
  >
    ? W
    : never;
}[AdtVariant];

/**
 * The subtypes whose code lists `Op` on every variant of `V` — the
 * intersection, for the default variant. One API, three codes, and only
 * `ENHO/XHH` has a source: `read` and `update` take this in their argument's
 * type, so a call for `enhoxhb` or `enhsxsb` does not compile.
 */
export type EnhancementTypeWith<
  V extends AdtVariant,
  Op extends AdtOperation,
> = {
  [T in EnhancementType]: [V] extends [VariantsWith<T, Op>] ? T : never;
}[EnhancementType];

/** What each slot of the result set answers. */
export type EnhancementValues = {
  readonly [K in keyof IEnhancementResults]: unknown;
};

export class AdtEnhancement<
  T extends EnhancementValues = ResultValuesOf<typeof enhancementDocuments>,
  V extends AdtVariant = AdtModernVariant,
> implements
    IAdtCreatable<IEnhancementConfig, T['created']>,
    IAdtReadable<IEnhancementConfig, T['source'], 'enhancementName'>,
    IAdtMetadataReadable<
      IEnhancementConfig,
      T['metadata'],
      'enhancementName' | 'enhancementType'
    >,
    IAdtMetadataUpdatable<
      IEnhancementConfig,
      T['metadataUpdated'],
      'enhancementName',
      'source'
    >,
    IAdtUpdatable<
      Partial<IEnhancementConfig>,
      T['updated'],
      'enhancementName',
      'source'
    >,
    IAdtDeletable<
      IEnhancementConfig,
      T['deletion'],
      'enhancementName',
      T['deletionCheck']
    >,
    IAdtValidatable<IEnhancementConfig, T['validation'], 'enhancementName'>,
    IAdtCheckable<IEnhancementConfig, T['check'], 'enhancementName'>,
    IAdtActivatable<IEnhancementConfig, T['activation'], 'enhancementName'>,
    IAdtLockable<IEnhancementConfig, 'enhancementName'>,
    IAdtTransportAware<IEnhancementConfig, T['transport'], 'enhancementName'>,
    IAdtVersionable<
      IEnhancementConfig,
      T['versions'],
      T['versionSource'],
      'enhancementName'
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
  private readonly lockTracker: LockTracker<EnhancementType | undefined>;
  /** The enhancement type each held lock was taken with. */
  public readonly objectType: string = 'Enhancement';

  protected readonly results: ResultStrategiesOf<T>;

  constructor(
    connection: IAbapConnection,
    options: AdtHandlerOptions<
      ResultStrategiesOf<T>,
      'logger' | 'systemContext' | 'lockRegistry'
    >,
  ) {
    const { logger, systemContext, lockRegistry } = options;
    this.results = options.results;
    this.connection = connection;
    this.logger = logger;
    this.systemContext = systemContext ?? {};
    this.lockTracker = createLockTracker<EnhancementType | undefined>(
      lockRegistry,
      this.objectType,
      // The type the lock was taken with, carried with the lock.
      (name, lockHandle, enhancementType) =>
        unlockEnhancement(this.connection, enhancementType, name, lockHandle),
    );
  }

  /**
   * The enhancement type, or the caller's mistake.
   *
   * Every URI in this module is built from it, so a config without one cannot
   * be turned into a request at all — which is a caller error, not something
   * to discover from a 404.
   */
  private enhancementType(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
  ): EnhancementType | undefined {
    // Not required beyond create (D1 of #304): an absent type is carried as
    // `undefined`, which a URI writes as the text `undefined`, as before.
    return config.enhancementType;
  }

  /**
   * The name as the caller gave it.
   *
   * No guard: the config's type says the field is there, and a `Partial<>` at
   * the call site is what widens it. A caller who passes nothing builds a URL
   * from nothing and the server answers — which is a reading a strategy can
   * take, where a sentence composed here would not be.
   */
  private name(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
  ): string {
    return config.enhancementName;
  }

  /** Validate the name before creating the object. */
  validate<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>>;
  validate(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['validation'], IAdtError>>;
  async validate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const type = this.enhancementType(config);

    return answering(
      () =>
        validateEnhancement(
          connection,
          type,
          name,
          config.packageName,
          config.description,
        ),
      this.results.validation,
      options?.analyse,
    );
  }

  /** Create the object. */
  create<E extends IAdtError>(
    config: Omit<IEnhancementConfig, 'source'> & {
      source?: never;
      packageName: string;
    },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: Omit<IEnhancementConfig, 'source'> & {
      source?: never;
      packageName: string;
    },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: Omit<IEnhancementConfig, 'source'> & {
      source?: never;
      packageName: string;
    },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E>,
  ): Promise<IAdtResponse<T['created'], E | IAdtError>> {
    // **The one guard this package keeps, and only on a create.**
    //
    // The type requires a package; this refuses an empty one, which the type
    // cannot rule out. SAP creates nothing without a package: most creates are
    // refused (CTS_WBO_API 018, "Object cannot be created without a package"),
    // and a message class is answered 201 Created with nothing created (read on
    // premise, 2026-11-02). Refused here, before any request, in words that say
    // why.
    if (!config.packageName) {
      throw new Error(
        'packageName is required for create: SAP creates nothing without one',
      );
    }

    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    // Required by the create's type (#304, D4): its builder reads it.
    const type = config.enhancementType;
    return answering(
      () =>
        createEnhancement(
          connection,
          options.headers,
          {
            enhancement_name: name,
            enhancement_type: type,
            package_name: config.packageName,
            description: config.description,
            transport_request: config.transportRequest,
            enhancement_spot: config.enhancementSpot,
            enhancedObject: config.enhancedObject,
            enhancementOption: config.enhancementOption,
            enhancementMode: config.enhancementMode,
            masterSystem: this.systemContext.masterSystem,
            responsible: this.systemContext.responsible,
            masterLanguage: createLanguage(
              config.masterLanguage,
              this.systemContext.masterLanguage,
            ),
          },
          this.logger,
        ),
      this.results.created,
      options?.analyse,
    );
  }

  /** Read the object. */
  read<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'read'>;
    },
    version: AdtReadVersion | undefined,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['source'], E | IAdtError>>;
  read(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'read'>;
    },
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['source'], IAdtError>>;
  async read<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'read'>;
    },
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['source'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    // No 404 special case: ADT answers a read for a missing object with 200 and
    // an empty body, so absence was never a status to branch on — and whether
    // an empty body *is* absence is the caller's reading, through `analyse`.
    return answering(
      () =>
        getEnhancementSource(
          connection,
          config.enhancementType,
          name,
          version,
          options,
        ),
      this.results.source,
      options?.analyse,
    );
  }

  /** Read the object's metadata document. */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<
      IEnhancementConfig,
      'enhancementName' | 'enhancementType'
    >,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<
      IEnhancementConfig,
      'enhancementName' | 'enhancementType'
    >,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<
      IEnhancementConfig,
      'enhancementName' | 'enhancementType'
    >,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        getEnhancementMetadata(
          connection,
          // Required (the owner, #304): the type names the Accept.
          config.enhancementType,
          name,
          options,
          this.logger,
        ),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Replace the whole object document supplied in `options.source`.
   * The caller owns the lock window; no document is read or merged here.
   * Measured for enhsxsb and enhoxhb; enhoxhh document PUT is unmeasured
   * (its discovery template allows it).
   */
  updateMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>>;
  updateMetadata(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], IAdtError>>;
  async updateMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    return answering(
      () =>
        updateEnhancementMetadata(
          connection,
          options.headers,
          options.ifMatch,
          this.enhancementType(config),
          this.name(config),
          options?.source,
          options?.lockHandle,
          config.transportRequest,
        ),
      this.results.metadataUpdated,
      options?.analyse,
    );
  }

  /** The transport request the object belongs to. */
  readTransport<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: ({ withLongPolling?: boolean } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>>;
  readTransport(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['transport'], IAdtError>>;
  async readTransport<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        getEnhancementTransport(
          connection,
          this.enhancementType(config),
          name,
          options?.withLongPolling !== undefined
            ? { withLongPolling: options.withLongPolling }
            : undefined,
        ),
      this.results.transport,
      options?.analyse,
    );
  }

  /**
   * Write the object.
   *
   * One request: the write, under the lock the caller holds
   * (`options.lockHandle`, required). The lock, the check and the unlock are
   * the caller's own calls of `lock`, `check` and `unlock`.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds, change what you mean to change, and pass the result:
   * anything left out is gone, because nothing is read here to keep it.
   */
  update<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'update'>;
    },
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>>;
  update(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'update'>;
    },
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], IAdtError>>;
  async update<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'> & {
      enhancementType: EnhancementTypeWith<V, 'update'>;
    },
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const type = this.enhancementType(config);
    // The source is the caller's, through `options.source`. This used to
    // fall back to `config.source` — two channels for one value, where the
    // contract documents one. `config.source` is `check`'s alone now: a
    // syntax check compiles a source that is not on the server yet, so it has
    // nowhere else to arrive.
    const source = options?.source;

    return answering(
      () =>
        updateEnhancement(
          connection,
          options.headers,
          options.ifMatch,
          type,
          name,
          source,
          options?.lockHandle,
          config.transportRequest,
          this.logger,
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
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  checkDeletion(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  async checkDeletion<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    return answering(
      () =>
        checkDeletion(connection, options.headers, {
          enhancement_name: name,
          enhancement_type: this.enhancementType(config),
          transport_request: config.transportRequest,
        }),
      this.results.deletionCheck,
      options?.analyse,
    );
  }

  /**
   * Delete the object.
   *
   * The deletion check is read, not merely performed: ADT answers a refusal
   * with `del:isDeletable="false"` inside a 200, and a delete that ignored it
   * reported success while the object stayed. {@link deletionRefusal} is the
   * shipped reading of that answer; a caller who wants another passes their own
   * `analyse`.
   */
  delete<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  delete(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async delete<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    return answering(
      () =>
        deleteEnhancement(connection, options.headers, {
          enhancement_name: name,
          enhancement_type: this.enhancementType(config),
          transport_request: config.transportRequest,
        }),
      this.results.deletion,
      options?.analyse,
    );
  }

  /** Activate the object. Needs no stateful session. */
  activate<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activate(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        activateEnhancement(
          connection,
          options.headers,
          this.enhancementType(config),
          name,
          options.preauditRequested ?? true,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /** Check the object. */
  check<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['check'], E | IAdtError>>;
  check(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['check'], IAdtError>>;
  async check<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['check'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const version: 'active' | 'inactive' =
      status === 'active' ? 'active' : 'inactive';

    return answering(
      () =>
        checkEnhancementSource(
          connection,
          options.headers,
          this.enhancementType(config),
          name,
          version,
          config.source,
        ),
      this.results.check,
      options?.analyse,
    );
  }

  /**
   * Lock the object — one LOCK, its handle read by `lockHandleOf`. A 200
   * carrying no handle reads as `''`; whether that is a refusal is the
   * caller's `analyse` to say.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const name = this.name(config);
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockEnhancement(this.connection, this.enhancementType(config), name),
        );
        // The registry records SAP's state, not the caller's verdict: a lock
        // SAP granted (a 2xx carrying a handle) is recorded here, before any
        // `analyse` runs, so one it reports as a failure, or throws over, is
        // still released by `unlockAll`.
        const handle = lockHandleOf(locked);
        if (!failedWireStatus(locked) && handle) {
          this.lockTracker.track(name, handle, this.enhancementType(config));
        }
        return locked;
      },
      lockHandleOf,
      grantedLockIsSuccess(options?.analyse),
    );
  }

  /** Unlock the object. */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const name = this.name(config);

    return answering(
      async () => {
        // UNLOCK must run stateful (older BASIS #106); stateless after.
        this.connection.setSessionType('stateful');
        try {
          const unlocked = await unlockEnhancement(
            this.connection,
            this.enhancementType(config),
            name,
            lockHandle,
          );
          // The registry records SAP's state, not the caller's verdict: the lock
          // leaves it only when SAP answered the UNLOCK with a 2xx, before any
          // `analyse` runs; a refused or unanswered one may leave it held.
          if (!failedWireStatus(unlocked)) this.lockTracker.untrack(name);
          return unlocked;
        } finally {
          this.connection.setSessionType('stateless');
        }
      },
      nothing,
      options?.analyse,
    );
  }

  /** Version history of the object's source. */
  getVersions<E extends IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  getVersions(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  async getVersions<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IEnhancementConfig, 'enhancementName'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    return answering(
      () => getEnhancementVersions(this.connection, config),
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
      () => getEnhancementVersionSource(this.connection, contentUri),
      this.results.versionSource,
      options?.analyse,
    );
  }
}
