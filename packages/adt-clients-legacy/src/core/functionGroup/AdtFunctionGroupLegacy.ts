/**
 * AdtFunctionGroupLegacy - FunctionGroup handler for legacy SAP systems
 * (SAP_BASIS 7.40, measured on 7.40 SP04).
 *
 * Overrides delete() to send `DELETE <URI>?lockHandle=…` under the lock handle the
 * caller holds (7.40 SP04 has no /sap/bc/adt/deletion/ API).
 * checkDeletion() is refused without a request: 7.40 has no deletion API.
 * getVersions() and getVersionSource() are refused without a request: not
 * measured on 7.40.
 * activate() sends the group alone, as before: its main program as a second
 * reference is measured on S/4HANA 2025 and ABAP cloud only.
 * read() and update() of the group's source (`source/main`) are the base
 * class's, inherited: on 7.40 SP04 the GET with `Accept: text/plain` answered
 * `200 text/plain` (the main program) and the PUT under the caller's lock
 * handle with `Content-Type: text/plain; charset=utf-8` answered `200`.
 */

import {
  AdtFunctionGroup,
  type AdtPerformedBy,
  answering,
  FUNCTION_GROUP,
  type FunctionGroupValues,
  type functionGroupDocuments,
  type ResultValuesOf,
  requestHeaders,
  versionsUri,
  withCallTimeout,
} from '@mcp-abap-adt/adt-clients';
import type {
  AdtObjectIdentity,
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtError,
  IAdtHeaders,
  IAdtOperationOptions,
  IAdtResponse,
  IAnalyse,
  IFunctionGroupConfig,
} from '@mcp-abap-adt/interfaces-adt';
import { deleteObjectDirect } from '../shared/deleteLegacy';
import {
  legacyNotMeasuredRefusal,
  noDeletionCheck,
  noTransportResource,
} from '../shared/refusalLegacy';

export class AdtFunctionGroupLegacy<
  T extends FunctionGroupValues = ResultValuesOf<typeof functionGroupDocuments>,
> extends AdtFunctionGroup<T, 'basis740'> {
  /**
   * Delete function group — legacy override.
   *
   * One stateless request: `DELETE <object URI>?lockHandle=<options.lockHandle>`,
   * plus `&corrNr=<transportRequest>` when `transportRequest` is given. Pass the
   * handle from your own `lock()` and release it with `unlock()` afterwards;
   * this member does not lock. Measured on 7.40 SP04: lock, delete with the
   * handle, unlock deleted a function group. Without a handle SAP answered `400`
   * "Parameter lockHandle could not be found." for a function group; the request still goes
   * and that answer reaches you.
   * A delete with `corrNr` in a transportable package was not measured.
   * `/sap/bc/adt/deletion/*` does not exist there.
   */
  override delete<E extends IAdtError>(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>>;
  override delete(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletion'], IAdtError>>;
  override async delete<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletion'], E | IAdtError>> {
    const name = config.functionGroupName;

    const objectUrl = FUNCTION_GROUP.uri(name);
    return answering(
      () =>
        deleteObjectDirect(
          withCallTimeout(this.connection, options?.timeout),
          options.headers,
          objectUrl,
          options?.lockHandle,
          config.transportRequest,
        ),
      this.results.deletion,
      options?.analyse,
    );
  }

  /**
   * Refused without a request: 7.40 has no deletion API —
   * `POST /sap/bc/adt/deletion/check` answers `404` (spec §5). `delete` with
   * the object's lock handle is the delete.
   */
  override checkDeletion<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'deletionCheck'>,
    _config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>>;
  override checkDeletion(
    this: this & AdtPerformedBy<'functionGroup', 'deletionCheck'>,
    _config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options: { headers: IAdtHeaders } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['deletionCheck'], IAdtError>>;
  override async checkDeletion<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'deletionCheck'>,
    _config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options: { headers: IAdtHeaders } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['deletionCheck'], E | IAdtError>> {
    return noDeletionCheck<T['deletionCheck']>();
  }

  /**
   * Refused without a request: measured on 7.40 SP04, `GET <object URI>/transport`
   * answers `404` for every type (record B4-cycles-20261026-2019).
   */
  override readTransport<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'transport'>,
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options: ({ withLongPolling?: boolean } & IAdtOperationOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>>;
  override readTransport(
    this: this & AdtPerformedBy<'functionGroup', 'transport'>,
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options?: { withLongPolling?: boolean } & IAdtOperationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['transport'], IAdtError>>;
  override async readTransport<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'transport'>,
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options?: { withLongPolling?: boolean } & IAdtOperationOptions<E>,
  ): Promise<IAdtResponse<T['transport'], E | IAdtError>> {
    return noTransportResource<T['transport']>(
      FUNCTION_GROUP.uri(config.functionGroupName),
    );
  }

  /**
   * Activate the group alone — the request the modern class sent before it
   * added the group's main program (`FUGR/I SAPL<group>`) as a second
   * reference. That second reference is measured on S/4HANA 2025 and ABAP
   * cloud; on 7.40 it is not sent, so the single reference stays. Measured on
   * 7.40 SP04 in `$TMP`: after a write of the group's source, this one
   * reference activated the group and its main program both.
   *
   * `preauditRequested` is sent as given; absent, `true`. One request, as
   * every activation member: the inactive list, when a checklist does not
   * state the outcome, is the caller's to read (`getInactiveObjects`) and to
   * hand to its `analyse`. The reference's uri is `buildObjectUri(name,
   * 'FUGR/F')`.
   */
  override activate<E extends IAdtError>(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>>;
  override activate(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<IAdtError>,
  ): Promise<IAdtResponse<T['activation'], IAdtError>>;
  override async activate<E extends IAdtError = IAdtError>(
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E>,
  ): Promise<IAdtResponse<T['activation'], E | IAdtError>> {
    const connection = withCallTimeout(this.connection, options?.timeout);
    const name = config.functionGroupName;
    const xmlPayload = `<?xml version="1.0" encoding="UTF-8"?>
<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:uri="${FUNCTION_GROUP.uri(name)}" adtcore:name="${name}"/>
</adtcore:objectReferences>`;

    const preauditRequested = options.preauditRequested ?? true;

    return answering(
      () =>
        connection.makeAdtRequest({
          url: `/sap/bc/adt/activation?method=activate&preauditRequested=${preauditRequested}`,
          method: 'POST',
          timeout: 0,
          data: xmlPayload,
          headers: requestHeaders(options.headers),
        }),
      this.results.activation,
      options?.analyse,
    );
  }

  /**
   * Refused without a request until measured: 7.40 SP04's type table lists no
   * `versions` for this type, and no run there has sent the GET of its feed.
   */
  override getVersions<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    _config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>>;
  override getVersions(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    _config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versions'], IAdtError>>;
  override async getVersions<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    config: AdtObjectIdentity<IFunctionGroupConfig, 'functionGroupName'>,
    _options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versions'], E | IAdtError>> {
    return legacyNotMeasuredRefusal<T['versions']>(
      'getVersions',
      `GET ${versionsUri(`${FUNCTION_GROUP.uri(config.functionGroupName)}/source/main`)}`,
    );
  }

  /**
   * Refused without a request until measured: its `contentUri` comes from the
   * feed `getVersions` does not send on 7.40.
   */
  override getVersionSource<E extends IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    _contentUri: string,
    _options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>>;
  override getVersionSource(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    _contentUri: string,
    _options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['versionSource'], IAdtError>>;
  override async getVersionSource<E extends IAdtError = IAdtError>(
    this: this & AdtPerformedBy<'functionGroup', 'versions'>,
    _contentUri: string,
    _options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['versionSource'], E | IAdtError>> {
    return legacyNotMeasuredRefusal<T['versionSource']>(
      'getVersionSource',
      'GET <contentUri>',
    );
  }
}
