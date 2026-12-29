import type { IAdtAnalyseOptions, IAnalyse } from '../adt/IAdtObject';
import type { IAdtError, IAdtResponse } from '../adt/IAdtResponse';

/**
 * The ATC check catalogue: what checks a check variant (`CHKV/TYP`) can hold,
 * and one check's default parameter values. Two reads of the check variants'
 * collection that address no variant, so they are a runtime resource of their
 * own rather than members of the variant's handler.
 *
 * Measured on premise (SAP_BASIS 816, 2026-12-29):
 *
 * - `readFormTemplate` — `GET /sap/bc/adt/atc/checkvariants/formtemplate`
 *   with `Accept: application/xml`: `200`, a
 *   `chkvFormTemplate:formTemplate` of every check category, every check
 *   (`CHKO`) with its parameters' definitions (about 335 KB). The type the
 *   discovery names, `application/vnd.sap.adt.chkvformtemplate+xml`, is
 *   refused `406` naming `application/xml`.
 * - `readCheckDefaults` — the same address with `?test=<check>`: `200`, a
 *   JSON document (`checkName`, `parameters[]` of `name` and `value`) sent as
 *   `text/plain`; the shape a variant's `chkvcheck:parameterValueXml` holds.
 *
 * The cloud is not measured.
 */
export interface IAtcCheckCatalogue<TFormTemplate, TCheckDefaults> {
  /** Which runtime resource this is, for a consumer narrowing a union of them. */
  readonly kind: 'atcCheckCatalogue';

  readFormTemplate<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TFormTemplate, E | IAdtError>>;
  readFormTemplate(
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TFormTemplate>>;
  readCheckDefaults<E extends IAdtError>(
    checkName: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TCheckDefaults, E | IAdtError>>;
  readCheckDefaults(
    checkName: string,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TCheckDefaults>>;
}
