/**
 * AdtPackage - CRUD for `DEVC/K` packages.
 *
 * A package is a **container**: it has no source, so `read` and `readMetadata`
 * fetch the same document and there is no activation.
 *
 * Every member answers `IAdtResponse<T>`, where T is what the result set given
 * at construction makes of that endpoint's answer.
 *
 * The sequences Eclipse follows — each step is its own member here, one
 * request each, and the caller composes them:
 * - Create: validate → create → check
 * - Update: lock → check → update → unlock
 * - Delete: check(deletion) → delete
 */

import type {
  AdtObjectIdentity,
  AdtRequiredUpdateOptions,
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
  IAdtResponse,
  IAdtSystemContext,
  IAdtTransportAware,
  IAdtUpdateOptions,
  IAdtValidatable,
  IAnalyse,
  IPackageResults,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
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
import { checkPackage } from './check';
import { createPackage } from './create';
import { checkPackageDeletion, deletePackage } from './delete';
import { lockPackage } from './lock';
import { getPackage, getPackageTransport } from './read';
import type { IPackageConfig, packageDocuments } from './types';
import { unlockPackage } from './unlock';
import { updatePackage } from './update';
import { validatePackageBasic } from './validation';

/** What each slot of the result set answers. */
export type PackageValues = {
  readonly [K in keyof IPackageResults]: unknown;
};

export class AdtPackage<
  T extends PackageValues = ResultValuesOf<typeof packageDocuments>,
> implements
    IAdtCreatable<IPackageConfig, T['created']>,
    IAdtMetadataReadable<IPackageConfig, T['metadata'], 'packageName'>,
    IAdtMetadataUpdatable<
      Partial<IPackageConfig>,
      T['metadataUpdated'],
      'packageName',
      'source'
    >,
    IAdtDeletable<
      IPackageConfig,
      T['deletion'],
      'packageName',
      T['deletionCheck']
    >,
    IAdtValidatable<IPackageConfig, T['validation'], 'packageName'>,
    IAdtCheckable<IPackageConfig, T['check'], 'packageName'>,
    IAdtLockable<IPackageConfig, 'packageName'>,
    IAdtTransportAware<IPackageConfig, T['transport'], 'packageName'>
{
  protected readonly connection: IAbapConnection;
  protected readonly logger?: ILogger;
  protected readonly systemContext: IAdtSystemContext;
  private readonly lockTracker: LockTracker;
  public readonly objectType: string = 'Package';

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
    this.lockTracker = createLockTracker(
      lockRegistry,
      this.objectType,
      (name, lockHandle) => unlockPackage(this.connection, name, lockHandle),
    );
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
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
  ): string {
    return config.packageName;
  }

  /** Validate the package's configuration before creating it. */
  validate<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>>;
  validate(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['validation'], IAdtError>>;
  async validate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        validatePackageBasic(connection, {
          package_name: name,
          super_package: config.superPackage,
          description: config.description,
          package_type: config.packageType,
          software_component: config.softwareComponent,
          transport_layer: config.transportLayer,
          transport_request: config.transportRequest,
          application_component: config.applicationComponent,
          responsible: config.responsible,
          record_changes: config.recordChanges ?? false,
        }),
      this.results.validation,
      options?.analyse,
    );
  }

  /**
   * Create the package: one POST. Eclipse validates before it and runs a
   * check after it; both are members of their own here.
   *
   * That check is a checkrun on the new object, the way Eclipse does it, not a
   * second call to the validation endpoint — captured 2026-08-31, which
   * validates, creates, then posts `/sap/bc/adt/checkruns` on the created
   * package before it is ever locked.
   *
   * A package can be saved only once per ABAP session: PAK/058.
   * Over RFC the create counts as that save.
   */
  create<E extends IAdtError>(
    config: Omit<IPackageConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: Omit<IPackageConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: Omit<IPackageConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E>,
  ): Promise<IAdtResponse<T['created'], E | IAdtError>> {
    // **No guard here, unlike every other create.**
    //
    // Elsewhere `packageName` is the package an object is bound to, and an
    // object created without one cannot be removed through ADT — that is the
    // one hazard this package guards. For a package it is the package's own
    // name; what binds it is `superPackage`, and a top-level package has none
    // by design. There is no field here whose absence traps anything.

    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    return answering(
      () =>
        createPackage(connection, options.headers, {
          package_name: name,
          super_package: config.superPackage,
          description: config.description,
          package_type: config.packageType,
          software_component: config.softwareComponent,
          transport_layer: config.transportLayer,
          transport_request: config.transportRequest,
          application_component: config.applicationComponent,
          responsible: config.responsible ?? this.systemContext.responsible,
          master_system: this.systemContext.masterSystem,
          master_language: createLanguage(
            config.masterLanguage,
            this.systemContext.masterLanguage,
          ),
          record_changes: config.recordChanges ?? false,
        }),
      this.results.created,
      options?.analyse,
    );
  }

  /** The same document `read` fetches — a package has no second resource. */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        getPackage(connection, name, options?.version, options, this.logger),
      this.results.metadata,
      options?.analyse,
    );
  }

  /** The transport request the package belongs to. */
  readTransport<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: ({ withLongPolling?: boolean } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>>;
  readTransport(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['transport'], IAdtError>>;
  async readTransport<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () => getPackageTransport(connection, name, options),
      this.results.transport,
      options?.analyse,
    );
  }

  /**
   * Update the package's metadata.
   *
   * A package can be saved only once per ABAP session: PAK/058.
   * Opening a new session is the caller's.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds, change what you mean to change, and pass the result:
   * anything left out is gone, because nothing is read here to keep it.
   */
  updateMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>>;
  updateMetadata(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], IAdtError>>;
  async updateMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const superPackage = config.superPackage;
    const softwareComponent = config.softwareComponent;

    const fields = {
      package_name: name,
      super_package: superPackage,
      software_component: softwareComponent,
      transport_layer: config.transportLayer,
      description: config.description,
      package_type: config.packageType,
      responsible: config.responsible,
      record_changes: config.recordChanges ?? false,
      // **Without this the request never reaches the URL.** `updatePackage`
      // appends `corrNr` when it is given one, and this field was the only
      // thing missing between a caller's `transportRequest` and that query
      // parameter. A local package never noticed; a package that records
      // changes refuses the PUT outright — measured against an on-premise
      // system, 2026-09-21: `400 SADT_RESOURCE 017`, "Parameter corrNr could
      // not be found."
      transport_request: config.transportRequest,
    };

    return answering(
      () =>
        updatePackage(
          connection,
          options.headers,
          options.ifMatch,
          fields,
          // The document the caller built, from the options — see
          // `AdtDomain.updateMetadata`; the fields above describe a create.
          options?.source,
          options?.lockHandle,
        ),
      this.results.metadataUpdated,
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
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  checkDeletion(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  async checkDeletion<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    return answering(
      () =>
        checkPackageDeletion(connection, options.headers, {
          package_name: name,
          transport_request: config.transportRequest,
        }),
      this.results.deletionCheck,
      options?.analyse,
    );
  }

  /**
   * Delete the package.
   *
   * A package can be saved only once per ABAP session: PAK/058.
   * A delete from a session that saved the package
   * is refused; from a new session it succeeds.
   *
   * The answer is a 200 either way, and `isDeleted="false"` is in its body: a
   * caller who wants that read as a failure passes `analyseDeletion` (from
   * `@mcp-abap-adt/adt-strategies`) — this member reads nothing into it, and it
   * does not wait for something that cannot happen while the caller still holds
   * the session. `IAbapConnection` has no `disconnect` and no `recycle`, and
   * should not: the connection belongs to the caller and is usually shared, so
   * tearing it down mid-operation would take every other user of it down as
   * well. Recycling is the consumer's call. See
   * docs/usage/STATEFUL_SESSION_GUIDE.md.
   */
  delete<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  delete(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async delete<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    return answering(
      () =>
        deletePackage(connection, options.headers, {
          package_name: name,
          transport_request: config.transportRequest,
        }),
      this.results.deletion,
      options?.analyse,
    );
  }

  /** Check the package. */
  check<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['check'], E | IAdtError>>;
  check(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['check'], IAdtError>>;
  async check<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['check'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const version: 'active' | 'inactive' =
      status === 'active' ? 'active' : 'inactive';

    return answering(
      () => checkPackage(connection, options.headers, name, version),
      this.results.check,
      options?.analyse,
    );
  }

  /**
   * Lock the package — one LOCK, its handle read by `lockHandleOf`. A 200
   * carrying no handle reads as `''`; whether that is a refusal is the
   * caller's `analyse` to say.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const name = this.name(config);
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockPackage(this.connection, name),
        );
        // The registry records SAP's state, not the caller's verdict: a lock
        // SAP granted (a 2xx carrying a handle) is recorded here, before any
        // `analyse` runs, so one it reports as a failure, or throws over, is
        // still released by `unlockAll`.
        const handle = lockHandleOf(locked);
        if (!failedWireStatus(locked) && handle) {
          this.lockTracker.track(name, handle);
        }
        return locked;
      },
      lockHandleOf,
      grantedLockIsSuccess(options?.analyse),
    );
  }

  /** Unlock the package. */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IPackageConfig, 'packageName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const name = this.name(config);

    return answering(
      async () => {
        // UNLOCK must run stateful (older BASIS #106); stateless after.
        this.connection.setSessionType('stateful');
        try {
          const unlocked = await unlockPackage(
            this.connection,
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
}
