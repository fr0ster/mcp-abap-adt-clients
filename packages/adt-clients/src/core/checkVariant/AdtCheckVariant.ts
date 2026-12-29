/**
 * AdtCheckVariant — ATC check variants of the repository kind (`CHKV/TYP`,
 * `R3TR CHKV`), on premise.
 *
 * Every member sends one request and answers `IAdtResponse<T>`, where T is
 * what the result set given at construction makes of that endpoint's answer.
 * The name is sent as the caller gave it, never case-folded or checked: its
 * length (at most 30) and its validity are SAP's to refuse.
 *
 * Served on premise only: the factory is gated by the on-premise row of
 * `ADT_TYPES_ONPREM` (the cloud is not measured). A variant is its document
 * (`chkv:checkvariant`, `application/vnd.sap.adt.chkvv4+xml`): its checks and
 * each check's parameter values (a JSON document in
 * `chkvcheck:parameterValueXml`) are in `chkv:content`, read by
 * `readMetadata` and written whole by `updateMetadata` under the caller's
 * lock. There is no `source/main`. A classic (SCI) variant is not this
 * object: its address answers `404` (measured).
 *
 * The check catalogue (which checks exist, one check's defaults) addresses no
 * variant: it is `AdtRuntimeClient.getAtcCheckCatalogue()`.
 */
import type {
  AdtObjectIdentity,
  AdtRequiredUpdateOptions,
  IAdtActivatable,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtCreatable,
  IAdtCreateOptions,
  IAdtError,
  IAdtHeaders,
  IAdtLockable,
  IAdtLockedDeletable,
  IAdtLockedWrite,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtOperationOptions,
  IAdtResponse,
  IAdtSystemContext,
  IAdtTypeTables,
  IAdtUpdateOptions,
  IAdtValidatable,
  IAdtVersionable,
  IAnalyse,
  ICheckVariantResults,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtServingVariantsIn } from '../../clients/variant';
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
import { activateCheckVariant } from './activation';
import { createCheckVariant } from './create';
import { deleteCheckVariant } from './delete';
import { lockCheckVariant } from './lock';
import { getCheckVariant } from './read';
import type { checkVariantDocuments, ICheckVariantConfig } from './types';
import { unlockCheckVariant } from './unlock';
import { updateCheckVariant } from './update';
import { validateCheckVariantName } from './validation';
import {
  getCheckVariantVersionSource,
  getCheckVariantVersions,
} from './versions';

/** What each slot of the result set answers. */
export type CheckVariantValues = {
  readonly [K in keyof ICheckVariantResults]: unknown;
};

type Identity = AdtObjectIdentity<ICheckVariantConfig, 'checkVariantName'>;

/**
 * The variants a check variant handler is typed for: those whose type table
 * serves `checkVariant` (on premise only), and 7.40, whose client hands out a
 * handler that refuses every operation. The cloud is not among them: an
 * `AdtCheckVariant<…, 'cloud'>` does not compile.
 */
export type AdtCheckVariantVariant =
  | AdtServingVariantsIn<IAdtTypeTables, 'checkVariant'>
  | 'basis740';

export class AdtCheckVariant<
  T extends CheckVariantValues = ResultValuesOf<typeof checkVariantDocuments>,
  V extends AdtCheckVariantVariant = 'onprem',
> implements
    IAdtValidatable<ICheckVariantConfig, T['validation'], 'checkVariantName'>,
    IAdtCreatable<ICheckVariantConfig, T['created']>,
    IAdtMetadataReadable<
      ICheckVariantConfig,
      T['metadata'],
      'checkVariantName'
    >,
    IAdtMetadataUpdatable<
      ICheckVariantConfig,
      T['metadataUpdated'],
      'checkVariantName',
      'source'
    >,
    IAdtLockable<ICheckVariantConfig, 'checkVariantName'>,
    IAdtActivatable<ICheckVariantConfig, T['activation'], 'checkVariantName'>,
    IAdtVersionable<
      ICheckVariantConfig,
      T['versions'],
      T['versionSource'],
      'checkVariantName'
    >,
    IAdtLockedDeletable<ICheckVariantConfig, T['deletion'], 'checkVariantName'>
{
  /**
   * The release variant this serves, as a type only — never set. The
   * factories' and members' gates read it (see `clients/variant.ts`).
   */
  declare readonly variant?: V;
  protected readonly connection: IAbapConnection;
  protected readonly logger?: ILogger;
  protected readonly systemContext: IAdtSystemContext;
  private readonly lockTracker: LockTracker;
  public readonly objectType: string = 'CheckVariant';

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
      (name, lockHandle) =>
        unlockCheckVariant(this.connection, name, lockHandle),
    );
  }

  /** The name as the caller gave it: no case change, no check. */
  private name(config: Identity): string {
    return config.checkVariantName;
  }

  /**
   * Validate the name — a dry check that creates nothing: `asx`
   * `CHECK_RESULT` `X` when it is free, `400` `InvalidObjName` when taken.
   */
  validate<E extends IAdtError>(
    config: Identity,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>>;
  validate(
    config: Identity,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['validation'], IAdtError>>;
  async validate<E extends IAdtError = IAdtError>(
    config: Identity,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        validateCheckVariantName(
          connection,
          name,
          config.packageName,
          config.description,
        ),
      this.results.validation,
      options?.analyse,
    );
  }

  /**
   * Create the variant: one `POST`; it is inactive and holds no check. The
   * checks are the caller's `updateMetadata`, under its lock.
   */
  create<E extends IAdtError>(
    config: ICheckVariantConfig & { packageName: string },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: ICheckVariantConfig & { packageName: string },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: ICheckVariantConfig & { packageName: string },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E>,
  ): Promise<IAdtResponse<T['created'], E | IAdtError>> {
    // The one guard this package keeps on a create (see AdtTransformation):
    // SAP creates nothing without a package.
    if (!config.packageName) {
      throw new Error(
        'packageName is required for create: SAP creates nothing without one',
      );
    }
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        createCheckVariant(connection, options.headers, {
          check_variant_name: name,
          package_name: config.packageName,
          description: config.description,
          transport_request: config.transportRequest,
          masterLanguage: createLanguage(
            config.masterLanguage,
            this.systemContext.masterLanguage,
          ),
        }),
      this.results.created,
      options?.analyse,
    );
  }

  /**
   * Read the `chkv:checkvariant` document: the variant's header, its
   * `remoteEnabled` and `referencedVariant`, and every check with its
   * parameter values (`options.version`: `active`, `inactive`, as measured).
   */
  readMetadata<E extends IAdtError>(
    config: Identity,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: Identity,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: Identity,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () => getCheckVariant(connection, name, options?.version, options),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Write the document — one `PUT` of the `chkv:checkvariant` to the
   * variant's own address, under the caller's lock (`options.lockHandle`, and
   * `config.transportRequest` as `corrNr`), with the caller's headers; the
   * measured write sent `application/vnd.sap.adt.chkvv4+xml` as
   * `Content-Type` and `Accept`. It does not lock: the caller holds the lock.
   *
   * `options.source` is the whole document, sent as given — its bytes, byte
   * for byte — and SAP's answer is kept as the text it sent.
   *
   * **The whole content, every time.** This is a replace, never a merge: a
   * check the document leaves out is not kept by anything here. The measured
   * write was the read document with one `chkvcheck:check` added to
   * `chkv:content` (its `chko:checkObject adtcore:name` and its
   * `chkvcheck:parameterValueXml`, the JSON `readCheckDefaults` answers, XML
   * escaped); SAP answered `200` with the document it kept. The variant stays
   * inactive until `activate`.
   */
  updateMetadata<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>>;
  updateMetadata(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], IAdtError>>;
  async updateMetadata<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        updateCheckVariant(
          connection,
          options.headers,
          options.ifMatch,
          {
            check_variant_name: name,
            source: options.source,
            transport_request: config.transportRequest,
          },
          options.lockHandle,
        ),
      this.results.metadataUpdated,
      options?.analyse,
    );
  }

  /**
   * Lock the variant — one LOCK, stateful for that request alone, its handle
   * read by `lockHandleOf` (`''` when SAP sent none).
   */
  lock<E extends IAdtError>(
    config: Identity,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: Identity,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: Identity,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const name = this.name(config);
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockCheckVariant(this.connection, name),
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

  /** Unlock the variant — one UNLOCK, stateful for that request alone. */
  unlock<E extends IAdtError>(
    config: Identity,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: Identity,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: Identity,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const name = this.name(config);
    return answering(
      async () => {
        // UNLOCK must run stateful, or it releases nothing; stateless after.
        this.connection.setSessionType('stateful');
        try {
          const unlocked = await unlockCheckVariant(
            this.connection,
            name,
            lockHandle,
          );
          // The registry records SAP's state, not the caller's verdict: the
          // lock leaves it only when SAP answered the UNLOCK with a 2xx,
          // before any `analyse` runs.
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

  /** Activate the variant: one request, its checklist as it came. */
  activate<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activate(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activate<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        activateCheckVariant(
          connection,
          options.headers,
          name,
          options.preauditRequested ?? true,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /** The version history: the variant's own `/versions`, an Atom feed. */
  getVersions<E extends IAdtError>(
    config: Identity,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  getVersions(
    config: Identity,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  async getVersions<E extends IAdtError = IAdtError>(
    config: Identity,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    const name = this.name(config);
    return answering(
      () => getCheckVariantVersions(this.connection, name),
      this.results.versions,
      options?.analyse,
    );
  }

  /**
   * One version's content, by the `contentUri` its entry carried: a JSON
   * document (`formatVersion`, `header`, `selectedChecks`).
   */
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
      () => getCheckVariantVersionSource(this.connection, contentUri),
      this.results.versionSource,
      options?.analyse,
    );
  }

  /**
   * Delete the variant: one `DELETE` on its own address under the caller's
   * lock (`options.lockHandle`). There is no deletion check.
   */
  delete<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLockedWrite & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  delete(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError> &
      IAdtLockedWrite,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async delete<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLockedWrite,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        deleteCheckVariant(
          connection,
          options.headers,
          {
            check_variant_name: name,
            transport_request: config.transportRequest,
          },
          options.lockHandle,
        ),
      this.results.deletion,
      options?.analyse,
    );
  }
}
