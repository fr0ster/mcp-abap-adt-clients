import type {
  IAdtAnalyseOptions,
  IAdtError,
  IAdtResponse,
  IAnalyse,
  IAtcCheckCatalogue,
  IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtLoggedOptions } from '../../core/shared/handlerOptions';
import { answering } from '../../utils/adtResponse';
import {
  type ResultStrategiesOf,
  type ResultValuesOf,
  rawDocument,
} from '../../utils/resultStrategy';
import { getAtcCheckDefaults, getAtcFormTemplate } from './catalogue';

/**
 * One strategy per member of the ATC check catalogue. Its own result set,
 * beside `IAtcResults`: a slot added to an existing result set would be a
 * break for a consumer that builds one by hand.
 */
export interface IAtcCheckCatalogueResults {
  /** The form template: every check category and check, with parameters. */
  readonly formTemplate: IResultStrategy<unknown>;
  /** One check's default parameter values: a JSON document. */
  readonly checkDefaults: IResultStrategy<unknown>;
}

/**
 * The shipped default: every member answers its document as it arrived.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const atcCheckCatalogueDocuments = {
  formTemplate: rawDocument,
  checkDefaults: rawDocument,
} satisfies IAtcCheckCatalogueResults;

/** What each slot of the result set answers. */
export type AtcCheckCatalogueValues = {
  readonly [K in keyof IAtcCheckCatalogueResults]: unknown;
};

/**
 * The ATC check catalogue (see `catalogue.ts` for what was measured): which
 * checks a check variant (`CHKV/TYP`) can hold, and one check's defaults. One
 * request per member; the reading of either document is the caller's.
 */
export class AtcCheckCatalogue<
  T extends AtcCheckCatalogueValues = ResultValuesOf<
    typeof atcCheckCatalogueDocuments
  >,
> implements IAtcCheckCatalogue<T['formTemplate'], T['checkDefaults']>
{
  readonly kind = 'atcCheckCatalogue' as const;

  private readonly results: ResultStrategiesOf<T>;
  private readonly logger: ILogger;

  constructor(
    private readonly connection: IAbapConnection,
    options: AdtLoggedOptions<ResultStrategiesOf<T>>,
  ) {
    this.logger = options.logger;
    this.results = options.results;
  }

  /**
   * The form template — `GET /sap/bc/adt/atc/checkvariants/formtemplate`:
   * every check category and check, each check with its parameters'
   * definitions (about 335 KB on the measured system).
   */
  readFormTemplate<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['formTemplate'], E | IAdtError>>;
  readFormTemplate(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['formTemplate'], IAdtError>>;
  async readFormTemplate<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['formTemplate'], E | IAdtError>> {
    return answering(
      () => getAtcFormTemplate(this.connection),
      this.results.formTemplate,
      options?.analyse,
    );
  }

  /**
   * One check's default parameter values — `…/formtemplate?test=<check>`: a
   * JSON document (`checkName`, `parameters[]`), the shape a variant's
   * `chkvcheck:parameterValueXml` holds.
   */
  readCheckDefaults<E extends IAdtError>(
    checkName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['checkDefaults'], E | IAdtError>>;
  readCheckDefaults(
    checkName: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['checkDefaults'], IAdtError>>;
  async readCheckDefaults<E extends IAdtError = IAdtError>(
    checkName: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['checkDefaults'], E | IAdtError>> {
    return answering(
      () => getAtcCheckDefaults(this.connection, checkName),
      this.results.checkDefaults,
      options?.analyse,
    );
  }
}
