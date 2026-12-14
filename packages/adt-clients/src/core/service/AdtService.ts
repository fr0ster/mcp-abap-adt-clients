import type {
  AdtObjectIdentity,
  AdtReadVersion,
  AdtRequiredUpdateOptions,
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
  IAdtLockFreeUpdatable,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtOperationOptions,
  IAdtReadable,
  IAdtResponse,
  IAdtServiceBindingTypes,
  IAdtServiceGroupReadable,
  IAdtSystemContext,
  IAdtTransportAware,
  IAdtUpdateOptions,
  IAdtValidatable,
  IAdtVersionable,
  IAnalyse,
  IServiceBindingPublicationConfig,
  IServiceGroupParams,
  ServiceBindingVariant,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtModernVariant, AdtPerformedBy } from '../../clients/variant';
import {
  ACCEPT_TRANSPORT_CHECK,
  CT_TRANSPORT_CHECK,
} from '../../constants/contentTypes';
import { TYPE_CODE } from '../../constants/typeCodes';
import { SERVICE_BINDING } from '../../endpoints/objects';
import { answering } from '../../utils/adtResponse';
import { withCallTimeout } from '../../utils/callTimeout';
import { buildQueryString, limitDescription } from '../../utils/internalUtils';
import { lockHandleOf } from '../../utils/lockHandle';
import {
  createRequestHeaders,
  requestHeaders,
} from '../../utils/requestHeaders';
import {
  nothing,
  type ResultStrategiesOf,
  type ResultValuesOf,
} from '../../utils/resultStrategy';
import {
  createLanguage,
  escapeXmlAttr,
  escapeXmlText,
  languageAttributes,
} from '../../utils/xml';
import { inStatefulSession } from '../shared/capabilities/statefulSession';
import { sendRead } from '../shared/conditionalRead';
import { writeObjectDocument } from '../shared/documentWrite';
import type { AdtHandlerOptions } from '../shared/handlerOptions';
import {
  createLockTracker,
  failedWireStatus,
  grantedLockIsSuccess,
  type LockTracker,
} from '../shared/LockRegistry';
import { lockServiceBinding, unlockServiceBinding } from './lock';
import type {
  IActivateServiceBindingParams,
  ICheckServiceBindingParams,
  ICreateServiceBindingParams,
  IDeleteServiceBindingParams,
  IReadServiceBindingParams,
  IServiceBindingConfig,
  IServiceBindingPublicationParams,
  ITransportCheckServiceBindingParams,
} from './types';
import {
  type AdtServiceResults,
  resolveBindingVariant,
  type serviceDocuments,
} from './types';
import {
  getServiceBindingVersionSource,
  getServiceBindingVersions,
} from './versions';

/** What each slot of the result set answers. */
export type ServiceValues = {
  readonly [K in keyof AdtServiceResults]: unknown;
};

export class AdtServiceBinding<
  T extends ServiceValues = ResultValuesOf<typeof serviceDocuments>,
  V extends AdtVariant = AdtModernVariant,
> implements
    IAdtCreatable<IServiceBindingConfig, T['created']>,
    IAdtReadable<IServiceBindingConfig, T['source'], 'bindingName'>,
    IAdtMetadataReadable<IServiceBindingConfig, T['metadata'], 'bindingName'>,
    // A publication takes no lock (C7 of #304).
    IAdtLockFreeUpdatable<
      IServiceBindingPublicationConfig,
      T['updated'],
      'bindingName'
    >,
    IAdtMetadataUpdatable<
      Partial<IServiceBindingConfig>,
      T['metadataUpdated'],
      'bindingName',
      'source'
    >,
    IAdtDeletable<
      IServiceBindingConfig,
      T['deletion'],
      'bindingName',
      T['deletionCheck']
    >,
    IAdtValidatable<IServiceBindingConfig, T['validation'], 'bindingName'>,
    IAdtCheckable<IServiceBindingConfig, T['check'], 'bindingName'>,
    IAdtActivatable<IServiceBindingConfig, T['activation'], 'bindingName'>,
    IAdtTransportAware<IServiceBindingConfig, T['transport'], 'bindingName'>,
    IAdtLockable<IServiceBindingConfig, 'bindingName'>,
    IAdtServiceBindingTypes<T['bindingTypes']>,
    IAdtServiceGroupReadable<T['odata']>,
    IAdtVersionable<
      IServiceBindingConfig,
      T['versions'],
      T['versionSource'],
      'bindingName'
    >
{
  /**
   * The release variant this serves, as a type only — never set. The
   * factories' and members' gates read it (see `clients/variant.ts`).
   */
  declare readonly variant?: V;
  // The list above is the whole of it. `IAdtServiceBinding` used to sit in the
  // contracts package declaring `publishODataV2` and `unpublishODataV2` — two
  // method names for one endpoint with a `serviceType` parameter — and this
  // class deliberately did not implement it while the shape was settled against
  // measured traffic. It is gone as of interfaces 33.0.0, and nothing replaced
  // it: a binding is the atoms, composed, like every other object. Publishing is
  // an `update`, because `desiredPublicationState` is a field of the config.

  private readonly connection: IAbapConnection;
  private readonly logger?: ILogger;
  private readonly systemContext: IAdtSystemContext;

  public readonly objectType: string = 'ServiceBinding';

  private readonly results: ResultStrategiesOf<T>;
  private readonly lockTracker: LockTracker;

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
        unlockServiceBinding(this.connection, name, lockHandle),
    );
  }

  /** The binding name, or the caller's mistake. */
  private name(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
  ): string {
    return config.bindingName;
  }

  private buildServiceBindingCreateXml(
    params: ICreateServiceBindingParams,
  ): string {
    const { bindingType, bindingVersion, bindingCategory } =
      resolveBindingVariant(params.bindingVariant);
    const masterSystem = params.masterSystem;
    const responsible = params.responsible;
    // Cut first, escaped after: an entity is never cut in two.
    const escapedDescription = escapeXmlAttr(
      limitDescription(params.description),
    );
    const escapedBindingName = escapeXmlAttr(params.bindingName.toUpperCase());
    const escapedPackageName = escapeXmlAttr(params.packageName.toUpperCase());
    const escapedServiceName = escapeXmlAttr(params.serviceName.toUpperCase());
    const escapedServiceVersion = escapeXmlAttr(params.serviceVersion);
    const escapedServiceDefinition = escapeXmlAttr(
      params.serviceDefinitionName.toUpperCase(),
    );

    const masterSystemAttr = masterSystem
      ? ` adtcore:masterSystem="${escapeXmlAttr(masterSystem)}"`
      : '';
    const responsibleAttr = responsible
      ? ` adtcore:responsible="${escapeXmlAttr(responsible)}"`
      : '';

    return `<?xml version="1.0" encoding="UTF-8"?><srvb:serviceBinding xmlns:srvb="http://www.sap.com/adt/ddic/ServiceBindings" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="${escapedDescription}"${languageAttributes(params.masterLanguage)} adtcore:name="${escapedBindingName}" adtcore:type="${TYPE_CODE.serviceBinding}"${masterSystemAttr}${responsibleAttr}>
  <adtcore:packageRef adtcore:name="${escapedPackageName}"/>
  <srvb:services srvb:name="${escapedServiceName}">
    <srvb:content srvb:version="${escapedServiceVersion}">
      <srvb:serviceDefinition adtcore:name="${escapedServiceDefinition}"/>
    </srvb:content>
  </srvb:services>
  <srvb:binding srvb:category="${bindingCategory}" srvb:type="${bindingType}" srvb:version="${bindingVersion}">
    <srvb:implementation adtcore:name=""/>
  </srvb:binding>
</srvb:serviceBinding>`;
  }

  private buildTransportCheckXml(
    params: ITransportCheckServiceBindingParams,
  ): string {
    const description = escapeXmlText(params.description ?? '');
    return `<?xml version="1.0" encoding="UTF-8"?><asx:abap xmlns:asx="http://www.sap.com/abapxml" version="1.0"><asx:values><DATA><PGMID>R3TR</PGMID><OBJECT>SRVB</OBJECT><OBJECTNAME>${params.objectName.toUpperCase()}</OBJECTNAME><OPERATION>${params.operation ?? 'I'}</OPERATION><DEVCLASS>${params.packageName.toUpperCase()}</DEVCLASS><CTEXT>${description}</CTEXT></DATA></asx:values></asx:abap>`;
  }

  private buildDeletionXml(params: IDeleteServiceBindingParams): string {
    const bindingUri = SERVICE_BINDING.uri(params.bindingName);
    const transportNumber = params.transportRequest ?? '';

    return `<?xml version="1.0" encoding="UTF-8"?><del:deletionRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core"><del:object adtcore:uri="${bindingUri}"><del:transportNumber>${transportNumber}</del:transportNumber></del:object></del:deletionRequest>`;
  }

  private async publishByServiceType(
    headers: IAdtHeaders,
    serviceType: 'odatav2' | 'odatav4',
    bindingName: string,
    // **The caller's, when they give one — else none.** A publication job is
    // the slowest thing this library asks for — measured at ~135s on the ABAP Cloud system,
    // and an unpublish once not settled after eleven minutes. The library sets
    // no deadline of its own; `IAdtOperationOptions.timeout` is how a caller
    // asks for one.
    timeout?: number,
    // **V2 only.** The job resolves the service by name and version, in the query
    // string; the body's `SCGR` reference is not enough for it. Absent for V4,
    // which the same body settles — both measured, see
    // `IServiceBindingPublicationParams`.
    service?: { name: string; version: string },
  ): Promise<IAdtWireResponse> {
    // **The document Eclipse sends**, captured on one system: the target is
    // named by *type* — `SCGR`, a service group — and by name, with no
    // `adtcore:uri`. This library used to send the binding's URI instead, and
    // the server accepted it; "the server accepted it" and "this is what the
    // request is" are different claims, and only one of them was measured.
    const xml = `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:type="SCGR" adtcore:name="${bindingName.toUpperCase()}"/>
</adtcore:objectReferences>`;

    // **A query string for V2, none for V4.** A capture of Eclipse showed none and
    // the job answered `SEVERITY OK`, which is why these two fields were dropped
    // here — measured on one system, and V2 does not behave that way: without them
    // it refuses, naming an empty service and version `0000`. Measured 2026-09-29
    // on one binding per protocol with a known state and a single job each.
    return this.connection.makeAdtRequest({
      url: SERVICE_BINDING.publishJobs(serviceType),
      ...(service
        ? {
            params: {
              servicename: service.name.toUpperCase(),
              serviceversion: service.version,
            },
          }
        : {}),
      method: 'POST',
      // Measured at ~133s in both directions. No deadline unless the caller
      // passed one: `0` is what the wires read as "do not abort".
      timeout: timeout ?? 0,
      data: xml,
      headers: requestHeaders(headers),
      // `sap-cancel-on-close: true` is what Eclipse adds and this does not, on
      // purpose. It tells the server to abandon the job when the connection
      // goes, and this library's caller is far likelier to give up before 133
      // seconds than an editor is — measured here: the client timed out at 120s
      // and the binding was published anyway, which is the outcome to keep.
    });
  }

  private async unpublishByServiceType(
    headers: IAdtHeaders,
    serviceType: 'odatav2' | 'odatav4',
    bindingName: string,
    // **The caller's, when they give one — else none.** A publication job is
    // the slowest thing this library asks for — measured at ~135s on the ABAP Cloud system,
    // and an unpublish once not settled after eleven minutes. The library sets
    // no deadline of its own; `IAdtOperationOptions.timeout` is how a caller
    // asks for one.
    timeout?: number,
    // **V2 only.** The job resolves the service by name and version, in the query
    // string; the body's `SCGR` reference is not enough for it. Absent for V4,
    // which the same body settles — both measured, see
    // `IServiceBindingPublicationParams`.
    service?: { name: string; version: string },
  ): Promise<IAdtWireResponse> {
    // **The document Eclipse sends**, captured on one system: the target is
    // named by *type* — `SCGR`, a service group — and by name, with no
    // `adtcore:uri`. This library used to send the binding's URI instead, and
    // the server accepted it; "the server accepted it" and "this is what the
    // request is" are different claims, and only one of them was measured.
    const xml = `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:type="SCGR" adtcore:name="${bindingName.toUpperCase()}"/>
</adtcore:objectReferences>`;

    // **A query string for V2, none for V4** — the same measurement as `publish`
    // above, taken on the unpublish job: without it, "Local un-publish of service
    // ␠ with version 0000 failed"; with it, `SEVERITY OK` and "service … with
    // version 0001 un-published locally".
    return this.connection.makeAdtRequest({
      url: SERVICE_BINDING.unpublishJobs(serviceType),
      ...(service
        ? {
            params: {
              servicename: service.name.toUpperCase(),
              serviceversion: service.version,
            },
          }
        : {}),
      method: 'POST',
      // Measured at ~133s in both directions. No deadline unless the caller
      // passed one: `0` is what the wires read as "do not abort".
      timeout: timeout ?? 0,
      data: xml,
      headers: requestHeaders(headers),
      // `sap-cancel-on-close: true` is what Eclipse adds and this does not, on
      // purpose. It tells the server to abandon the job when the connection
      // goes, and this library's caller is far likelier to give up before 133
      // seconds than an editor is — measured here: the client timed out at 120s
      // and the binding was published anyway, which is the outcome to keep.
    });
  }

  /**
   * Validate before creating: the variant must exist on this system, and the
   * transport check must accept the object.
   *
   * The variant check is not this library judging a document — it is a read of
   * the system's own catalogue, and posting a variant the system does not offer
   * produces a failure the caller cannot interpret.
   */
  validate<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>>;
  validate(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['validation'], IAdtError>>;
  async validate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['validation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const packageName = config.packageName ?? '';
    return answering(
      () =>
        this.transportCheckRequest(connection, {
          objectName: name,
          packageName,
          description: config.description,
          operation: 'I',
        }),
      this.results.validation,
      options?.analyse,
    );
  }

  /**
   * Create the binding — one `POST` to the bindings collection, and nothing
   * after it.
   *
   * It does not activate the binding and does not publish or generate its
   * service: those are `activate` and `update`, called by the caller in the
   * order they choose. (Until 27.0.0 this comment described a chain that had
   * already gone, and a consumer built on that reading.)
   */
  create<E extends IAdtError>(
    config: Omit<IServiceBindingConfig, 'source'> & {
      source?: never;
      packageName: string;
      // Read by the request builder, so required (#304, D4).
      description: string;
      serviceName: string;
      serviceDefinitionName: string;
      serviceVersion: string;
      bindingVariant: NonNullable<IServiceBindingConfig['bindingVariant']>;
    },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['created'], E | IAdtError>>;
  create(
    config: Omit<IServiceBindingConfig, 'source'> & {
      source?: never;
      packageName: string;
      // Read by the request builder, so required (#304, D4).
      description: string;
      serviceName: string;
      serviceDefinitionName: string;
      serviceVersion: string;
      bindingVariant: NonNullable<IServiceBindingConfig['bindingVariant']>;
    },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<IAdtError>,
  ): Promise<IAdtResponse<T['created'], IAdtError>>;
  async create<E extends IAdtError = IAdtError>(
    config: Omit<IServiceBindingConfig, 'source'> & {
      source?: never;
      packageName: string;
      // Read by the request builder, so required (#304, D4).
      description: string;
      serviceName: string;
      serviceDefinitionName: string;
      serviceVersion: string;
      bindingVariant: NonNullable<IServiceBindingConfig['bindingVariant']>;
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
    const packageName = config.packageName;
    const description = config.description;
    const serviceName = config.serviceName;
    const serviceVersion = config.serviceVersion;
    const serviceDefinitionName = config.serviceDefinitionName;
    const bindingVariant = config.bindingVariant;
    return answering(
      () =>
        this.createRequest(connection, options.headers, {
          bindingName: name,
          packageName,
          description,
          serviceDefinitionName,
          serviceName,
          serviceVersion,
          bindingVariant,
          masterLanguage: config.masterLanguage,
          masterSystem: config.masterSystem,
          responsible: config.responsible,
          transportRequest: config.transportRequest,
        }),
      this.results.created,
      options?.analyse,
    );
  }

  /** Read the binding document. */
  read<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    version: AdtReadVersion | undefined,
    options: ({
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['source'], E | IAdtError>>;
  read(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    version?: AdtReadVersion,
    options?: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['source'], IAdtError>>;
  async read<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    version?: AdtReadVersion,
    options?: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['source'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    // No 404 special case: whether an empty or missing answer *is* absence is
    // the caller's reading, supplied through `analyse`.
    return answering(
      () =>
        this.readRequest(connection, { bindingName: name, version }, options),
      this.results.source,
      options?.analyse,
    );
  }

  /**
   * Read the binding as metadata.
   *
   * The same resource `read` fetches — a binding has one document — declared
   * separately because the contract asks both of a readable.
   */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: ({
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
      version?: AdtReadVersion;
    } & IAdtOperationOptions<E>) & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
      version?: AdtReadVersion;
    } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['metadata'], IAdtError>>;
  async readMetadata<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
      version?: AdtReadVersion;
    } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['metadata'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        this.readRequest(
          connection,
          {
            bindingName: name,
            version: options?.version,
          },
          options,
        ),
      this.results.metadata,
      options?.analyse,
    );
  }

  /**
   * Change the binding's publication state — one POST to a job endpoint.
   *
   * That is the only thing an update does to a binding: publish it or withdraw
   * it. `unchanged` is refused, because there is no request that changes
   * nothing; a caller who wants no change does not call this.
   *
   * `config.serviceType` is **required** — it selects `odatav2` or `odatav4` —
   * and `config.serviceName` / `config.serviceVersion` are not read here at
   * all: the job carries neither. The job takes ~133 seconds on the systems
   * measured, so pass `options.timeout` unless the 120s default is enough,
   * which it is not.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds, change what you mean to change, and pass the result:
   * anything left out is gone, because nothing is read here to keep it.
   */
  update<E extends IAdtError>(
    config: IServiceBindingPublicationConfig,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>>;
  update(
    config: IServiceBindingPublicationConfig,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['updated'], IAdtError>>;
  async update<E extends IAdtError = IAdtError>(
    // **Narrower than `IAdtUpdatable` gives every other type, on purpose.**
    // A binding's update is its publication, and two of its fields are not
    // optional in practice: without `serviceType` there is no endpoint, and
    // `'unchanged'` is not a request. `Partial<IServiceBindingConfig>` admitted
    // both and this member threw before the wire — a demand made where the
    // caller could not see it. The parameter is contravariant, so the class
    // still satisfies `IAdtUpdatable`.
    config: IServiceBindingPublicationConfig,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['updated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    // `serviceType` selects the endpoint and comes from the caller. It used to
    // be derived from the binding's own document, along with the service name
    // and version — by a read that made this member two requests. The read is
    // gone; so are the two fields, which the job no longer carries anywhere.
    //
    // Checked here, where the config makes it optional, so the params type
    // below can require it: the demand belongs in one place, and a type is the
    // place a caller sees it.
    const serviceType = config.serviceType;
    const desiredPublicationState = config.desiredPublicationState;

    // **V2 needs the service name and version; V4 does not.** Measured — see
    // `IServiceBindingPublicationParams`. The params type says so per protocol,
    // so the only thing left here is to carry them across from the config, which
    // has them optional because a V4 caller has no use for them. A V2 caller who
    // omits them is refused HERE, by name, rather than by the server answering
    // that a service called nothing does not exist.
    const publication: IServiceBindingPublicationParams =
      serviceType === 'odatav2'
        ? (() => {
            if (!config.serviceName || !config.serviceVersion) {
              throw new Error(
                `Publishing ${name} over OData V2 needs serviceName and ` +
                  'serviceVersion: the job resolves the service by them, and ' +
                  'without them it answers that an unnamed service with version ' +
                  '0000 does not exist. V4 does not need either.',
              );
            }
            return {
              bindingName: name,
              desiredPublicationState,
              serviceType: 'odatav2' as const,
              serviceName: config.serviceName,
              serviceVersion: config.serviceVersion,
              timeout: options?.timeout,
            };
          })()
        : {
            bindingName: name,
            desiredPublicationState,
            serviceType: 'odatav4' as const,
            // The contract has always offered this; it used to stop here.
            timeout: options?.timeout,
          };

    return answering(
      () => this.updateRequest(connection, options.headers, publication),
      this.results.updated,
      // A publication change IS this member's write, and the job reports its
      // outcome as `SEVERITY` inside a 200. Reading it is the caller's:
      // `analysePublication` in @mcp-abap-adt/adt-strategies does.
      options?.analyse,
    );
  }

  /**
   * Take the binding's lock.
   *
   * **Publishing is what editing a service binding is** — it is not edited any
   * other way — so this is the lock a publication takes. Measured from Eclipse
   * (ADT 3.60.3) , 2026-09-05: `_action=LOCK&accessMode=MODIFY` on a
   * stateful session before the job, and `_action=UNLOCK&lockHandle=…` when the
   * editor closes.
   *
   * **The caller takes it, and the caller gives it back.** This member does not
   * lock inside `update` on the caller's behalf: how long a lock is held is a
   * policy — Eclipse holds one for as long as an editor is open, a script holds
   * one for a single call — and the connection is usually shared, so a library
   * that locks and unlocks around its own operation decides that for everyone.
   * See `docs/usage/CLIENT_API_REFERENCE.md` for the shape a consumer writes.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<string, IAdtError>>;
  async lock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<string, E | IAdtError>> {
    const name = this.name(config);
    // Stateful for the LOCK request alone: on older BASIS a handle is only
    // issued inside a stateful request. The switch used to sit outside
    // `answering`, so a refused LOCK returned through the failure path with the
    // connection still stateful — and this connection is shared.
    //
    // The handle is read by `lockHandleOf`; a 200 carrying none reads as `''`,
    // and whether that is a refusal is the caller's `analyse` to say.
    return answering(
      async () => {
        const locked = await inStatefulSession(this.connection, () =>
          lockServiceBinding(this.connection, name),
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
   * Give the lock back.
   *
   * Without it the binding stays "currently being edited": its own delete is
   * refused with `You are already editing`, and a `_action=LOCK` from anywhere
   * else — another session, another process, the same user — is answered
   * `403 ExceptionResourceNoAccess`.
   */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<void, IAdtError>>;
  async unlock<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    lockHandle: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<void, E | IAdtError>> {
    const name = this.name(config);
    return answering(
      // The UNLOCK reaches the context the LOCK opened only if it is sent
      // stateful; stateless, it releases nothing and still answers 200.
      async () => {
        const unlocked = await inStatefulSession(this.connection, () =>
          unlockServiceBinding(this.connection, name, lockHandle),
        );
        // The lock leaves the registry only when SAP answered the UNLOCK with
        // a 2xx, before any `analyse` runs.
        if (!failedWireStatus(unlocked)) this.lockTracker.untrack(name);
        return unlocked;
      },
      nothing,
      options?.analyse,
    );
  }

  /**
   * Delete the binding.
   *
   * A published binding is withdrawn first, because ADT refuses to delete one
   * that is still published; that pre-step is best-effort, since a binding that
   * cannot be read is one the delete will refuse for its own reasons.
   *
   * The deletion check is read, not merely performed. Until 12.0.0 this handler
   * alone deleted without asking, and a delete the server never approved is one
   * a caller has no reason to believe happened.
   */
  /**
   * Write the service binding's metadata document — one PUT of
   * `options.source`, as the caller built it, under the caller's
   * `options.lockHandle` (and `config.transportRequest` as `corrNr`), with
   * the caller's headers.
   *
   * A binding has one document: this writes it; `update` is its publication.
   *
   * **The whole content, every time.** This is a replace, never a merge. Read
   * what the object holds (`readMetadata`), change what you mean to change,
   * and pass the result: anything left out is gone, because nothing is read
   * here to keep it.
   */
  updateMetadata<E extends IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'updateMetadata'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>>;
  updateMetadata(
    this: this & AdtPerformedBy<'serviceBinding', 'updateMetadata'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<IAdtError> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], IAdtError>>;
  async updateMetadata<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'updateMetadata'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<'source'>,
  ): Promise<IAdtResponse<T['metadataUpdated'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    return answering(
      () =>
        writeObjectDocument(
          connection,
          options.headers,
          options.ifMatch,
          SERVICE_BINDING.uri(this.name(config)),
          options?.source,
          options?.lockHandle,
          config.transportRequest,
        ),
      this.results.metadataUpdated,
      options?.analyse,
    );
  }

  /**
   * Asks ADT whether the binding can be deleted.
   *
   * Its own member because it is its own endpoint. `delete` no longer runs it,
   * and no longer unpublishes first either: a published binding is unpublished
   * with `update({ desiredPublicationState: 'unpublished' })`, which is a call
   * the consumer makes and can see the answer to.
   */
  checkDeletion<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  checkDeletion(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  async checkDeletion<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () => this.deletionCheckRequest(connection, options.headers, name),
      this.results.deletionCheck,
      options?.analyse,
    );
  }

  delete<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  delete(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  async delete<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        this.deleteRequest(connection, options.headers, {
          bindingName: name,
          transportRequest: config.transportRequest,
        }),
      this.results.deletion,
      options?.analyse,
    );
  }

  /**
   * Activate the binding.
   *
   * Judged by the messages, never by the status: ADT answers 200 with a
   * `<msg type="E">` when it refuses.
   */
  activate<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  activate(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  async activate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);

    return answering(
      () =>
        this.activateRequest(connection, options.headers, {
          bindingName: name,
          preauditRequested: options.preauditRequested ?? true,
        }),
      this.results.activation,
      options?.analyse,
    );
  }

  /** Check the binding. */
  check<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['check'], E | IAdtError>>;
  check(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['check'], IAdtError>>;
  async check<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['check'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    const version = status === 'active' ? 'active' : 'inactive';

    return answering(
      () =>
        this.checkRequest(connection, options.headers, {
          bindingName: name,
          version,
        }),
      this.results.check,
      options?.analyse,
    );
  }

  /**
   * The transport check for the binding.
   *
   * A binding has no `objectstates` resource: what stands in for it is the CTS
   * transport check, sent with the name and, when given, the package.
   */
  readTransport<E extends IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: ({ withLongPolling?: boolean } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>>;
  readTransport(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['transport'], IAdtError>>;
  async readTransport<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>> {
    // The caller's deadline, if they set one, on every request below.
    const connection = withCallTimeout(this.connection, options?.timeout);

    const name = this.name(config);
    // Optional: SAP's transport check in check mode refuses no binding for a
    // missing package, and falls back to the package TADIR records for it
    // (read on premise, 2026-11-02: CL_CTS_ADT_OBJ_RECORD.check_objects →
    // TRINT_WBO_IMPL_CHECK_OBJECTS). None given sends an empty DEVCLASS.
    const packageName = config.packageName ?? '';

    return answering(
      () =>
        this.transportCheckRequest(connection, {
          objectName: name,
          packageName,
          description: config.description,
          operation: 'U',
        }),
      this.results.transport,
      options?.analyse,
    );
  }

  /** The binding types this system offers. */
  getServiceBindingTypes<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['bindingTypes'], E | IAdtError>>;
  getServiceBindingTypes(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['bindingTypes'], IAdtError>>;
  async getServiceBindingTypes<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['bindingTypes'], E | IAdtError>> {
    return answering(
      () => this.bindingTypesRequest(this.connection),
      this.results.bindingTypes,
      options?.analyse,
    );
  }

  private async bindingTypesRequest(
    connection: IAbapConnection,
  ): Promise<IAdtWireResponse> {
    return connection.makeAdtRequest({
      url: SERVICE_BINDING.bindingTypes,
      method: 'GET',
      timeout: 0,
      headers: {
        Accept: 'application/vnd.sap.adt.nameditems.v1+xml, application/xml',
      },
    });
  }

  /** ADT's generic deletion check, over this binding's URI. */
  private async deletionCheckRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    name: string,
  ): Promise<IAdtWireResponse> {
    return connection.makeAdtRequest({
      url: '/sap/bc/adt/deletion/check',
      method: 'POST',
      timeout: 0,
      data: `<?xml version="1.0" encoding="UTF-8"?>
<del:checkRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core">
  <del:object adtcore:uri="${SERVICE_BINDING.uri(name)}"/>
</del:checkRequest>`,
      headers: requestHeaders(headers),
    });
  }

  private async transportCheckRequest(
    connection: IAbapConnection,
    params: ITransportCheckServiceBindingParams,
  ): Promise<IAdtWireResponse> {
    return connection.makeAdtRequest({
      url: '/sap/bc/adt/cts/transportchecks',
      method: 'POST',
      timeout: 0,
      data: this.buildTransportCheckXml(params),
      headers: {
        Accept: ACCEPT_TRANSPORT_CHECK,
        'Content-Type': CT_TRANSPORT_CHECK,
      },
    });
  }

  private async createRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    params: ICreateServiceBindingParams,
  ): Promise<IAdtWireResponse> {
    // The language, the master system and the author come from what the caller
    // gave, or from the system context they set on this client. They used to
    // fall back to `/core/http/systeminformation`, which made a create two
    // requests — and that read answered `null` on its own failure, so the
    // fallback could silently be no value at all.
    const createParams: ICreateServiceBindingParams = {
      ...params,
      // No language invented: without one, neither the body nor the header
      // states one, and SAP takes the logon language.
      masterLanguage: createLanguage(
        params.masterLanguage,
        this.systemContext.masterLanguage,
      ),
      masterSystem: params.masterSystem ?? this.systemContext.masterSystem,
      responsible: params.responsible ?? this.systemContext.responsible,
    };

    const queryParams = params.transportRequest
      ? { corrNr: params.transportRequest }
      : undefined;

    return connection.makeAdtRequest({
      url: SERVICE_BINDING.collection,
      method: 'POST',
      timeout: 0,
      data: this.buildServiceBindingCreateXml(createParams),
      headers: createRequestHeaders(headers, createParams.masterLanguage),
      params: queryParams,
    });
  }

  private async readRequest(
    connection: IAbapConnection,
    params: IReadServiceBindingParams,
    options: { ifNoneMatch?: string | undefined } | undefined,
  ): Promise<IAdtWireResponse> {
    return sendRead(
      connection,
      {
        url: SERVICE_BINDING.uri(params.bindingName),
        method: 'GET',
        timeout: 0,
        params: params.version ? { version: params.version } : undefined,
        headers: {
          Accept:
            'application/vnd.sap.adt.businessservices.servicebinding.v1+xml, application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
        },
      },
      options,
    );
  }

  /**
   * The publication job, and nothing before it.
   *
   * **This used to read the binding first.** The read filled in the service
   * name and version from the object's own document, short-circuited when the
   * state was already the one asked for, and refused a transition ADT would
   * have refused itself — four useful things, and one member issuing two
   * requests, which is the rule this release is about.
   *
   * Three of the four went with the query string: the job is posted without
   * `servicename` or `serviceversion`, so there is nothing left to derive.
   * The fourth — "can it go from here to there?" — is the server's to answer,
   * and it does: an invalid transition comes back as `SEVERITY` in the job's
   * own document, which `analysePublication` in @mcp-abap-adt/adt-strategies
   * reads for a caller who passes it. A caller who wants to know
   * beforehand calls `read` and looks at `srvb:allowedAction`, which is one
   * request they can see.
   */
  private async updateRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    params: IServiceBindingPublicationParams,
  ): Promise<IAdtWireResponse> {
    if (params.desiredPublicationState === 'unchanged') {
      // A caller error rather than a request: `update` on a binding *is* the
      // publication change, so asking it for no change is asking for nothing.
      // `unchanged` stays a legitimate value on a binding's *config*, where it
      // says a create should not publish.
      throw new Error(
        `Cannot update ${params.bindingName} to 'unchanged': a service ` +
          "binding's update is its publication, and there is no request that " +
          'changes nothing. Omit the call instead.',
      );
    }
    // Not derived from the object any more — the read that derived it was the
    // second request. `ODATA_V4_*` and `ODATA_V2_*` binding variants map to the
    // two service types, so a caller that knows its binding knows this, and the
    // params type requires it rather than this function checking again.
    const serviceType = params.serviceType;

    this.logger?.info?.(
      `ServiceBinding ${params.desiredPublicationState}: ${params.bindingName}`,
      { serviceType, timeout: params.timeout },
    );

    // For V2 the job takes the service in the query string; the type guarantees
    // both fields are here when it does.
    const service =
      params.serviceType === 'odatav2'
        ? { name: params.serviceName, version: params.serviceVersion }
        : undefined;

    return params.desiredPublicationState === 'published'
      ? this.publishByServiceType(
          headers,
          serviceType,
          params.bindingName,
          params.timeout,
          service,
        )
      : this.unpublishByServiceType(
          headers,
          serviceType,
          params.bindingName,
          params.timeout,
          service,
        );
  }

  private async deleteRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    params: IDeleteServiceBindingParams,
  ): Promise<IAdtWireResponse> {
    return connection.makeAdtRequest({
      url: '/sap/bc/adt/deletion/delete',
      method: 'POST',
      timeout: 0,
      data: this.buildDeletionXml(params),
      headers: requestHeaders(headers),
    });
  }

  private async checkRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    params: ICheckServiceBindingParams,
  ): Promise<IAdtWireResponse> {
    const version = params.version ?? 'inactive';
    const bindingUri = SERVICE_BINDING.uri(params.bindingName);
    const xml = `<?xml version="1.0" encoding="UTF-8"?><chkrun:checkObjectList xmlns:chkrun="http://www.sap.com/adt/checkrun" xmlns:adtcore="http://www.sap.com/adt/core"><chkrun:checkObject adtcore:uri="${bindingUri}" chkrun:version="${version}"/></chkrun:checkObjectList>`;

    return connection.makeAdtRequest({
      url: '/sap/bc/adt/checkruns',
      method: 'POST',
      timeout: 0,
      data: xml,
      headers: requestHeaders(headers),
    });
  }

  private async activateRequest(
    connection: IAbapConnection,
    headers: IAdtHeaders,
    params: IActivateServiceBindingParams,
  ): Promise<IAdtWireResponse> {
    const preauditRequested =
      params.preauditRequested === undefined ? true : params.preauditRequested;
    const bindingUri = SERVICE_BINDING.uri(params.bindingName);
    const xml = `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core"><adtcore:objectReference adtcore:uri="${bindingUri}" adtcore:name="${params.bindingName.toUpperCase()}"/></adtcore:objectReferences>`;

    return connection.makeAdtRequest({
      url: `/sap/bc/adt/activation?method=activate&preauditRequested=${preauditRequested}`,
      method: 'POST',
      timeout: 0,
      data: xml,
      headers: requestHeaders(headers),
    });
  }

  /**
   * The OData service group this binding publishes.
   *
   * `GET …/{serviceType}/{binding}?servicename=…&serviceversion=…&srvdname=…`,
   * measured from Eclipse. It is a **read of another object** — the service
   * group, with its URL prefix, its collections and its deployment state —
   * which happens to carry `published`, which is why Eclipse reads it after a
   * publish job. It is not a job-status endpoint.
   *
   * One member, not `getODataV2ServiceBinding` and `getODataV4ServiceBinding`:
   * the protocol is a parameter. Accept carries v1 as well as v2, as Eclipse
   * sends it — a system that only serves v1 answered 406 to the v2-only header
   * this used to send.
   */
  getServiceGroup<E extends IAdtError>(
    params: IServiceGroupParams,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['odata'], E | IAdtError>>;
  getServiceGroup(
    params: IServiceGroupParams,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['odata'], IAdtError>>;
  async getServiceGroup<E extends IAdtError = IAdtError>(
    params: IServiceGroupParams,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['odata'], E | IAdtError>> {
    return answering(
      () => this.serviceGroupRequest(this.connection, params),
      this.results.odata,
      options?.analyse,
    );
  }

  private async serviceGroupRequest(
    connection: IAbapConnection,
    params: IServiceGroupParams,
  ): Promise<IAdtWireResponse> {
    const query = buildQueryString({
      servicename: params.servicename,
      serviceversion: params.serviceversion,
      srvdname: params.srvdname,
    });
    return connection.makeAdtRequest({
      url: `${SERVICE_BINDING.odataService(params.serviceType, params.objectname)}?${query}`,
      method: 'GET',
      timeout: 0,
      headers: {
        Accept:
          `application/vnd.sap.adt.businessservices.${params.serviceType}.v1+xml, ` +
          `application/vnd.sap.adt.businessservices.${params.serviceType}.v2+xml`,
      },
    });
  }

  /**
   * Version history of the binding's document, from `…/bindings/{name}/versions`.
   *
   * On premise only: ADT_TYPES_ONPREM lists `versions` for this type, the
   * cloud table does not (not measured there).
   */
  getVersions<E extends IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  getVersions(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  async getVersions<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    config: AdtObjectIdentity<IServiceBindingConfig, 'bindingName'>,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    return answering(
      () => getServiceBindingVersions(this.connection, config),
      this.results.versions,
      options?.analyse,
    );
  }

  /** Content of one version, by the `contentUri` its entry carried: JSON, while the binding's own document is XML. */
  getVersionSource<E extends IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    contentUri: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>>;
  getVersionSource(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    contentUri: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versionSource'], IAdtError>>;
  async getVersionSource<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'serviceBinding', 'versions'>,
    contentUri: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>> {
    return answering(
      () => getServiceBindingVersionSource(this.connection, contentUri),
      this.results.versionSource,
      options?.analyse,
    );
  }
}
