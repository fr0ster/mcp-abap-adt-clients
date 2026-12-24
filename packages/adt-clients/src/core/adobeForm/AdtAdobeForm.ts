/**
 * AdtAdobeForm — Adobe forms (`SFPF/5F`), on premise.
 *
 * Every member sends one request and answers `IAdtResponse<T>`, where T is
 * what the result set given at construction makes of that endpoint's answer.
 * The name is sent as the caller gave it, never case-folded or checked: its
 * length (at most 30) and its validity are SAP's to refuse.
 *
 * Served on premise only: the factory is gated by the on-premise row of
 * `ADT_TYPES_ONPREM` (the cloud lists the collection and is not measured).
 * The layout (the XDP) is reached through the ADT actions `download` and
 * `upload`, each of which carries the form's source as the caller read it
 * (`modelSource`). What SAP answers is the member's answer — on a form SAP
 * delivers too, where earlier research saw the action refused.
 */
import type {
  AdtObjectIdentity,
  AdtReadVersion,
  IAdobeFormResults,
  IAdtActivatable,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtCreatable,
  IAdtCreateOptions,
  IAdtError,
  IAdtHeaders,
  IAdtLayoutModel,
  IAdtLayoutReadable,
  IAdtLayoutUpdatable,
  IAdtLockable,
  IAdtLockedDeletable,
  IAdtLockedWrite,
  IAdtMetadataReadable,
  IAdtOperationOptions,
  IAdtReadable,
  IAdtResponse,
  IAdtSystemContext,
  IAdtTypeTables,
  IAdtValidatable,
  IAnalyse,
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
import { activateAdobeForm } from './activation';
import { createAdobeForm } from './create';
import { deleteAdobeForm } from './delete';
import { runAdobeFormLayoutAction } from './layout';
import { lockAdobeForm } from './lock';
import { getAdobeForm, getAdobeFormSource } from './read';
import type { adobeFormDocuments, IAdobeFormConfig } from './types';
import { unlockAdobeForm } from './unlock';
import { validateAdobeFormName } from './validation';

/** What each slot of the result set answers. */
export type AdobeFormValues = {
  readonly [K in keyof IAdobeFormResults]: unknown;
};

type Identity = AdtObjectIdentity<IAdobeFormConfig, 'adobeFormName'>;

/**
 * The variants an Adobe form handler is typed for: those whose type table
 * serves `adobeForm` (on premise only), and 7.40, whose client hands out a
 * handler that refuses every operation. The cloud is not among them: an
 * `AdtAdobeForm<…, 'cloud'>` does not compile.
 */
export type AdtAdobeFormVariant =
  | AdtServingVariantsIn<IAdtTypeTables, 'adobeForm'>
  | 'basis740';

export class AdtAdobeForm<
  T extends AdobeFormValues = ResultValuesOf<typeof adobeFormDocuments>,
  V extends AdtAdobeFormVariant = 'onprem',
> implements
    IAdtValidatable<IAdobeFormConfig, T['validation'], 'adobeFormName'>,
    IAdtCreatable<IAdobeFormConfig, T['created']>,
    IAdtMetadataReadable<IAdobeFormConfig, T['metadata'], 'adobeFormName'>,
    IAdtReadable<IAdobeFormConfig, T['source'], 'adobeFormName'>,
    IAdtLayoutReadable<IAdobeFormConfig, T['layout'], 'adobeFormName'>,
    IAdtLayoutUpdatable<IAdobeFormConfig, T['layoutUpdated'], 'adobeFormName'>,
    IAdtLockable<IAdobeFormConfig, 'adobeFormName'>,
    IAdtActivatable<IAdobeFormConfig, T['activation'], 'adobeFormName'>,
    IAdtLockedDeletable<IAdobeFormConfig, T['deletion'], 'adobeFormName'>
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
  public readonly objectType: string = 'AdobeForm';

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
      (name, lockHandle) => unlockAdobeForm(this.connection, name, lockHandle),
    );
  }

  /** The name as the caller gave it: no case change, no check. */
  private name(config: Identity): string {
    return config.adobeFormName;
  }

  /** Validate the name: `asx` `CHECK_RESULT` `X` when it is free. */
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
        validateAdobeFormName(
          connection,
          name,
          config.packageName,
          config.description,
        ),
      this.results.validation,
      options?.analyse,
    );
  }

  /** Create the form: one `POST`; it is inactive, with no layout. */
  create<E extends IAdtError>(
    config: IAdobeFormConfig & { packageName: string },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: IAdobeFormConfig & { packageName: string },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: IAdobeFormConfig & { packageName: string },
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
        createAdobeForm(connection, options.headers, {
          adobe_form_name: name,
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

  /** Read the source (`source/main`, a JSON document). */
  read<E extends IAdtError>(
    config: Identity,
    version: AdtReadVersion | undefined,
    options: IReadOptions & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['source'], E | IAdtError>>;
  read(
    config: Identity,
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['source'], IAdtError>>;
  async read<E extends IAdtError = IAdtError>(
    config: Identity,
    version?: AdtReadVersion,
    options?: IReadOptions & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['source'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () => getAdobeFormSource(connection, name, version, options),
      this.results.source,
      options?.analyse,
    );
  }

  /** Read the `blue:blueSource` document. */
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
      () => getAdobeForm(connection, name, options?.version, options),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Read the layout: the action `download`, one `POST` carrying
   * `options.modelSource`. Its answer is the `actions:actionResult`; the XDP
   * is the base64 `file` of the JSON its `genericui:content` holds, base64
   * too (`{}` when the form has none).
   */
  readLayout<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['layout'], E | IAdtError>>;
  readLayout(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions & IAdtLayoutModel,
  ): Promise<IAdtResponse<T['layout'], IAdtError>>;
  async readLayout<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel,
  ): Promise<IAdtResponse<T['layout'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        runAdobeFormLayoutAction(
          connection,
          options.headers,
          name,
          'download',
          options.modelSource,
          undefined,
        ),
      this.results.layout,
      options?.analyse,
    );
  }

  /**
   * Write the layout: the action `upload`, one `POST` carrying
   * `options.layout` (the XDP) and `options.modelSource`.
   *
   * The layout is sent as its UTF-8 bytes, neither parsed nor transcoded: its
   * XML declaration must say UTF-8, or name no encoding.
   *
   * `options.lockHandle` is required by the uniform write contract and not
   * sent: the measured upload carried none (see `layout.ts`). Take the lock
   * first all the same — `lock`, `updateLayout`, `unlock` is the sequence.
   */
  updateLayout<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel &
      IAdtLockedWrite & { readonly layout: string; analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['layoutUpdated'], E | IAdtError>>;
  updateLayout(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel &
      IAdtLockedWrite & { readonly layout: string },
  ): Promise<IAdtResponse<T['layoutUpdated'], IAdtError>>;
  async updateLayout<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel &
      IAdtLockedWrite & { readonly layout: string },
  ): Promise<IAdtResponse<T['layoutUpdated'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        runAdobeFormLayoutAction(
          connection,
          options.headers,
          name,
          'upload',
          options.modelSource,
          options.layout,
        ),
      this.results.layoutUpdated,
      options?.analyse,
    );
  }

  /**
   * Lock the form — one LOCK, stateful for that request alone, its handle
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
          lockAdobeForm(this.connection, name),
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

  /** Unlock the form — one UNLOCK, stateful for that request alone. */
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
          const unlocked = await unlockAdobeForm(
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

  /**
   * Activate the form: one request, its checklist as it came. A form with
   * no data provider is answered `activationExecuted="false"` with
   * `SWB_TOOL(004)`; the reading of that is the caller's `analyse`.
   */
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
        activateAdobeForm(
          connection,
          options.headers,
          name,
          options.preauditRequested ?? true,
        ),
      this.results.activation,
      options?.analyse,
    );
  }

  /**
   * Delete the form: one `DELETE` on its own address under the caller's lock
   * (`options.lockHandle`). There is no deletion check.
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
        deleteAdobeForm(
          connection,
          options.headers,
          {
            adobe_form_name: name,
            transport_request: config.transportRequest,
          },
          options.lockHandle,
        ),
      this.results.deletion,
      options?.analyse,
    );
  }
}
