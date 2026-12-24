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
 * The source (`source/main`, a JSON document) is written by `update` under
 * the caller's lock; it names the form's data provider. The layout (the XDP)
 * is reached through the ADT actions `download` and `upload`, the data schema
 * (the XSD) through `downloadxsd`, each of which carries the form's source as
 * the caller read it (`modelSource`). What SAP answers is the member's
 * answer — on a form SAP delivers too, where earlier research saw the action
 * refused.
 */
import type {
  AdtObjectIdentity,
  AdtReadVersion,
  AdtRequiredUpdateOptions,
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
  IAdtMetadataUpdatable,
  IAdtOperationOptions,
  IAdtReadable,
  IAdtResponse,
  IAdtSchemaReadable,
  IAdtSystemContext,
  IAdtTypeTables,
  IAdtUpdatable,
  IAdtUpdateOptions,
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
import { runAdobeFormAction } from './layout';
import { lockAdobeForm } from './lock';
import { getAdobeForm, getAdobeFormSource } from './read';
import type { adobeFormDocuments, IAdobeFormConfig } from './types';
import { unlockAdobeForm } from './unlock';
import { updateAdobeFormMetadata, updateAdobeFormSource } from './update';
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
    IAdtMetadataUpdatable<
      IAdobeFormConfig,
      T['metadataUpdated'],
      'adobeFormName',
      'source'
    >,
    IAdtReadable<IAdobeFormConfig, T['source'], 'adobeFormName'>,
    IAdtUpdatable<IAdobeFormConfig, T['updated'], 'adobeFormName', 'source'>,
    IAdtLayoutReadable<IAdobeFormConfig, T['layout'], 'adobeFormName'>,
    IAdtLayoutUpdatable<IAdobeFormConfig, T['layoutUpdated'], 'adobeFormName'>,
    IAdtSchemaReadable<IAdobeFormConfig, T['schema'], 'adobeFormName'>,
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
          abapLanguageVersion: config.abapLanguageVersion,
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

  /**
   * Write the source — one `PUT` of `source/main` under the caller's lock
   * (`options.lockHandle`, and `config.transportRequest` as `corrNr`), with
   * the caller's headers; the measured write sent
   * `application/json; charset=utf-8`.
   *
   * `options.source` is the form's whole JSON document (abap-file-formats
   * `sfpf`: `formatVersion`, `header`, `generalInformation`), sent as given:
   * nothing here builds, parses or corrects it.
   *
   * **The whole content, every time.** This is a replace, never a merge: read
   * the form's JSON with `read`, change what you mean to change, and pass the
   * result — a field left out is gone.
   *
   * **The data provider** is `generalInformation.dataprovider`, spelled all
   * lowercase: the name of a service definition whose leading entity
   * supports `#OUTPUT_FORM_DATA_PROVIDER`. SAP's transformation skips a
   * member it does not know without a word, so `dataProvider` (camel case)
   * is dropped, the `PUT` still answers `200`, and the activation is then
   * refused with `SWB_TOOL(004)` "Data Provider is empty" (measured on
   * premise, 2026-12-24; SAP's handler read). The siblings SAP's schema
   * names are `fontEmbed`, `layoutMirroring` and `reduceDataVolume`.
   *
   * SAP's behaviour, measured: every write rebuilds the form's context
   * record from the JSON, so the generated data context (FPCONTEXT-CONTEXT)
   * is empty until the next activation regenerates it; the active version is
   * not touched. SAP answers `200` with the JSON it kept and a new ETag.
   */
  update<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>>;
  update(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], IAdtError>>;
  async update<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        updateAdobeFormSource(
          connection,
          options.headers,
          options.ifMatch,
          {
            adobe_form_name: name,
            source: options.source,
            transport_request: config.transportRequest,
          },
          options.lockHandle,
        ),
      this.results.updated,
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
   * Write the object metadata — one `PUT` of the `blue:blueSource` document
   * to the form's own address, under the caller's lock
   * (`options.lockHandle`, and `config.transportRequest` as `corrNr`), with
   * the caller's headers; the measured write sent
   * `application/vnd.sap.adt.blues.v1+xml` as `Content-Type` and `Accept`.
   * It does not lock: the caller holds the lock.
   *
   * `options.source` is the whole document, sent as given — its bytes, byte
   * for byte — and SAP's answer is kept as the text it sent.
   *
   * **The whole content, every time.** This is a replace, never a merge:
   * anything the document leaves out is not kept by anything here. The
   * measured write sent a `blue:blueSource` carrying `adtcore:name`,
   * `adtcore:type`, `adtcore:description`, `adtcore:language`,
   * `adtcore:masterLanguage` and an `adtcore:packageRef`.
   *
   * **Why it exists: replacing the layout of an active form.** SAP's
   * behaviour, measured on premise (2026-12-24): this write opens the
   * form's inactive version — SAP writes all four inactive rows, the layout
   * a copy of the active one — and `updateLayout` then overwrites that copy.
   * See `updateLayout` for the sequence and for what SAP answers without it.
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
        updateAdobeFormMetadata(
          connection,
          options.headers,
          options.ifMatch,
          {
            adobe_form_name: name,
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
   * Read the layout: the action `download`, one `POST` carrying
   * `options.modelSource`. Its answer is the `actions:actionResult`; the XDP
   * is the base64 `file` of the JSON its `genericui:content` holds, base64
   * too (`{}` when the form has none).
   *
   * `options.version` picks the layout's version (`model_version`):
   * `inactive` when absent, as before the option existed, or `active`. Pass
   * the source of the same version as `modelSource`. SAP's behaviour,
   * measured on premise (2026-12-24) on an active form: `active` answers the
   * active layout; `inactive` with no inactive version answers `422`,
   * `BLUE_AFF_MESSAGES` `000` "The model could not be retrieved from the
   * database".
   */
  readLayout<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> } & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['layout'], E | IAdtError>>;
  readLayout(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<T['layout'], IAdtError>>;
  async readLayout<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<T['layout'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        runAdobeFormAction(
          connection,
          options.headers,
          name,
          'download',
          options.modelSource,
          undefined,
          options.version,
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
   *
   * **On an active form** the upload needs the form's inactive version, and
   * SAP's upload writes only into an existing inactive layout row, or one
   * built from an inactive context row. SAP's behaviour, measured on premise
   * (2026-12-24, a `$TMP` form):
   *
   * - The sequence that replaces the layout: `lock` → `updateMetadata` (the
   *   form's `blue:blueSource` document) → `updateLayout` → `unlock` →
   *   `activate`. The metadata write opens the inactive version, its layout a
   *   copy of the active one; the upload overwrites it; the activation is
   *   clean, the active layout is the new one, and the data provider is
   *   kept.
   * - Straight onto the active form (`lock`, `updateLayout`, `unlock`): `422`,
   *   `BLUE_AFF_MESSAGES` `000` "The model could not be retrieved from the
   *   database".
   * - After a source write (`update`) instead of the metadata write: the
   *   upload answers `200`, status `OK`, "The file is uploaded successfully",
   *   and writes nothing; `activate` then answers `200` with
   *   `E SWB_TOOL(004)` "Please upload layout and click Save/Check" and
   *   `W` "Activation was cancelled.".
   *
   * `readLayout` reads the inactive version unless told `version: 'active'`:
   * on an active form with no inactive version, `inactive` answers `422`
   * (measured); `active` answers the active layout (measured).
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
        runAdobeFormAction(
          connection,
          options.headers,
          name,
          'upload',
          options.modelSource,
          options.layout,
          undefined,
        ),
      this.results.layoutUpdated,
      options?.analyse,
    );
  }

  /**
   * Read the data schema: the action `downloadxsd`, one `POST` carrying
   * `options.modelSource`, sent with `model_version=active` unless
   * `options.version` says `inactive` (not measured). Its answer is
   * the `actions:actionResult`, shaped as `readLayout`'s: the XSD is the
   * base64 `file` of the JSON its `genericui:content` holds, base64 too.
   *
   * Measured on premise (2026-12-24) on a form whose data provider was set
   * and which was activated, with its active source as `modelSource`: the XSD
   * was a `schema` element whose `Form` element holds the provider's entity.
   * What SAP answers for a form not activated, or with no data provider, is
   * not measured.
   */
  readSchema<E extends IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> } & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['schema'], E | IAdtError>>;
  readSchema(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<T['schema'], IAdtError>>;
  async readSchema<E extends IAdtError = IAdtError>(
    config: Identity,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<T['schema'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = this.name(config);
    return answering(
      () =>
        runAdobeFormAction(
          connection,
          options.headers,
          name,
          'downloadxsd',
          options.modelSource,
          undefined,
          options.version,
        ),
      this.results.schema,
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
