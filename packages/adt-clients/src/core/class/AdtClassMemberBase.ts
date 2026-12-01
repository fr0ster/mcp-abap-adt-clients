/**
 * What a class and the includes inside it share.
 *
 * A local include — testclasses, localtypes, definitions, macros — is written
 * under its **class's** lock and activated by activating that class, so it
 * needs exactly this much of a class: the lock, the activation, and the version
 * history of one include. It needs nothing else, and until 2026-08-14 it
 * inherited everything anyway, `AdtClass.create` included — a method that
 * creates a global class, reachable on a handler whose subject is an include.
 *
 * So the shared machinery lives here and `AdtClass` adds its own CRUD on top,
 * rather than the includes extending the class and overriding most of it. Each
 * handler then carries only methods it means.
 */

import type {
  AdtObjectIdentity,
  AdtVariant,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtContentTypes,
  IAdtError,
  IAdtHeaders,
  IAdtOperationOptions,
  IAdtResponse,
  IAdtSystemContext,
  IAnalyse,
  IClassResults,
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
import {
  createLockTracker,
  failedWireStatus,
  grantedLockIsSuccess,
  type LockRegistry,
  type LockTracker,
} from '../shared/LockRegistry';
import type { IReadOptions } from '../shared/types';
import { activateClass } from './activation';
import { lockClass } from './lock';
import { getClassMetadata, getClassTransport } from './read';
import type { classDocuments, IClassConfig } from './types';
import { unlockClass } from './unlock';
import {
  type ClassIncludeType,
  getClassIncludeVersions,
  getClassVersionSource,
} from './versions';

/**
 * The APIs a class member handler serves: the class itself and its four local
 * includes. The base's gates read the subclass's own entry.
 */
export type ClassFamilyApi =
  | 'class'
  | 'localTestClass'
  | 'localTypes'
  | 'localDefinitions'
  | 'localMacros';

/** What each slot of the result set answers. */
export type ClassValues = {
  readonly [K in keyof IClassResults]: unknown;
};

export abstract class AdtClassMemberBase<
  T extends ClassValues = ResultValuesOf<typeof classDocuments>,
  V extends AdtVariant = AdtModernVariant,
  A extends ClassFamilyApi = 'class',
> {
  /**
   * The release variant this serves, as a type only — never set. The
   * factories' and members' gates read it (see `clients/variant.ts`).
   */
  declare readonly variant?: V;
  /**
   * The readings this implementation performs, given when it was constructed.
   *
   * Declared here and abstract, so every concrete subclass carries it: `activate`
   * and `readMetadata` below answer `T[…]`, and a base fixed to the
   * defaults would bind them to those while the subclass's `implements` clause
   * promises the caller's — the class would not satisfy the atoms it claims, for
   * exactly the members a consumer is least likely to test.
   */
  protected abstract readonly results: ResultStrategiesOf<T>;

  protected readonly connection: IAbapConnection;
  protected readonly logger?: ILogger;
  protected readonly systemContext: IAdtSystemContext;
  protected readonly contentTypes?: IAdtContentTypes;
  protected readonly lockTracker: LockTracker;
  public readonly objectType: string = 'Class';

  constructor(
    connection: IAbapConnection,
    logger?: ILogger,
    systemContext?: IAdtSystemContext,
    contentTypes?: IAdtContentTypes,
    lockRegistry?: LockRegistry,
  ) {
    this.connection = connection;
    this.logger = logger;
    this.systemContext = systemContext ?? {};
    this.contentTypes = contentTypes;
    this.lockTracker = createLockTracker(
      lockRegistry,
      this.objectType,
      (className, lockHandle) =>
        unlockClass(this.connection, className, lockHandle),
    );
  }

  /**
   * Lock the class.
   *
   * This is the lock an include is written under too: ADT locks
   * `/oo/classes/{name}`, never the include, and the PUT that writes the
   * include carries the class's handle.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const name = config.className;
    // One LOCK, its handle read by `lockHandleOf`. A 200 carrying no handle
    // reads as `''`; whether that is a refusal is the caller's `analyse` to say.
    // LOCK must run stateful (older BASIS #106); stateless after.
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockClass(this.connection, name),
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

  /**
   * Unlock the class — one UNLOCK, SAP's reply read by nothing.
   *
   * Until 23.0.0 this built an empty answer of its own and dropped SAP's.
   */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const name = config.className;
    return answering(
      async () => {
        // UNLOCK must run stateful (older BASIS #106); stateless after.
        this.connection.setSessionType('stateful');
        try {
          const unlocked = await unlockClass(this.connection, name, lockHandle);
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

  /**
   * Activate the class.
   *
   * An include has no activation of its own — activating the class publishes
   * whatever its includes now contain.
   */
  activate<E extends IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activate(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    // No server was asked anything, so there is no answer to describe. A missing
    // required argument is the caller's mistake, and it throws.

    return answering(
      () =>
        activateClass(
          connection,
          options.headers,
          config.className,
          options.preauditRequested ?? true,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /**
   * Metadata of the container class.
   *
   * An include has no metadata resource of its own — its package, transport and
   * responsible are the class's. This reads the class, and says so rather than
   * implying the include carries any of it.
   */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    // The caller's Accept wins; the content types' class Accept is the
    // default only when the caller gives none (7.40 SP04 answers the class
    // metadata for the unversioned type alone, and the caller chooses it).
    const readOptions =
      this.contentTypes && options?.accept === undefined
        ? { ...options, accept: this.contentTypes.classRead().accept }
        : options;

    return answering(
      () => getClassMetadata(connection, config.className, readOptions),
      this.results.metadata,
      options?.analyse,
      isConditionalRead(options),
    );
  }

  /**
   * Transport request of the container class.
   *
   * An include is never in a transport of its own — it travels inside its
   * class, so this reads the class's.
   */
  readTransport<E extends IAdtError>(
    this: this & AdtPerformedBy<A, 'transport'>,
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: ({ withLongPolling?: boolean } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>>;
  readTransport(
    this: this & AdtPerformedBy<A, 'transport'>,
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['transport'], IAdtError>>;
  async readTransport<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<A, 'transport'>,
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    return answering(
      () => getClassTransport(connection, config.className, options),
      this.results.transport,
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
      () => getClassVersionSource(this.connection, contentUri),
      this.results.versionSource,
      options?.analyse,
    );
  }

  /**
   * Version history of one include, or of `main` for the class itself — the
   * Atom feed read by the `versions` strategy.
   */
  protected includeVersions<E extends IAdtError>(
    className: string,
    includeType: ClassIncludeType,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  protected includeVersions(
    className: string,
    includeType: ClassIncludeType,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  protected includeVersions<E extends IAdtError = IAdtError>(
    className: string,
    includeType: ClassIncludeType,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    return answering(
      () => getClassIncludeVersions(this.connection, className, includeType),
      this.results.versions,
      options?.analyse,
    );
  }

  /** Version history of whatever the concrete implementation's subject is. */
  abstract getVersions<E extends IAdtError>(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  abstract getVersions(
    config: AdtObjectIdentity<IClassConfig, 'className'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
}
