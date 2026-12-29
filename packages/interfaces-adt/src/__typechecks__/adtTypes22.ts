// Compile-only assertions. If these stop compiling, the types regressed.
//
// 22.0.0's additions beside 21.0.0's types: the intersecting helpers, the group-only codes and the
// utility code tables, the group references per operation and the typed group
// and where-used atoms, the type-structure atom. And, for each, that 21.0.0's
// types are what they were.

import type {
  AdtApiWith,
  AdtCodeOf,
  AdtCodeOfIn,
  AdtCodeWith,
  AdtCodeWithIn,
  AdtModernVariant,
  AdtPerformingVariantsIn,
  AdtServingVariantsIn,
  AdtTypeCode,
  AdtTypeCodeOf,
  AdtTypeCodeWith,
  AdtVariant,
  IAdtTypeTables,
} from '../adt/AdtTypeTables';
import type {
  AdtGroupOnlyCode,
  AdtGroupOnlyCodeOf,
  AdtUtilityCodeWith,
  IAdtUtilityCodeTables,
} from '../adt/AdtUtilityCodes';
import type { IAdtHeaders } from '../adt/IAdtContentTypes';
import type { IResultStrategy } from '../adt/IAdtResponse';
import type {
  AdtGroupActivationCode,
  AdtWhereUsedCode,
  IAdtGroupActivationReference,
  IAdtGroupDeletionCheckReference,
  IAdtGroupDeletionReference,
  IAdtWhereUsedParamsOf,
  IGetWhereUsedParams,
  IObjectReference,
} from '../adt/IAdtShared';
import type {
  IAdtGroupLifecycle,
  IAdtTypedGroupLifecycle,
  IAdtTypedWhereUsed,
  IAdtTypeStructure,
  IAdtWhereUsed,
  IUtilResults,
} from '../adt/IAdtUtilities';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

// ── Intersecting helpers, on two synthetic tables ───────────────────────────

type Facts<Ops extends string> = {
  readonly parent: null;
  readonly nameMaxLength: 30;
  readonly operations: readonly Ops[];
  readonly evidence: 'system-description-s4-2025--07-typestructure';
};

type Two = {
  readonly a: {
    readonly class: {
      readonly kind: 'class';
      readonly collection: '/sap/bc/adt/oo/classes';
      readonly codes: { readonly 'CLAS/OC': Facts<'read' | 'delete'> };
    };
    readonly program: {
      readonly kind: 'program';
      readonly collection: '/sap/bc/adt/programs/programs';
      readonly codes: { readonly 'PROG/P': Facts<'read'> };
    };
  };
  readonly b: {
    readonly class: {
      readonly kind: 'class';
      readonly collection: '/sap/bc/adt/oo/classes';
      readonly codes: { readonly 'CLAS/OC': Facts<'read'> };
    };
    readonly interface: {
      readonly kind: 'interface';
      readonly collection: '/sap/bc/adt/oo/interfaces';
      readonly codes: { readonly 'INTF/OI': Facts<'read'> };
    };
  };
};

export type SyntheticIntersection = [
  // Both tables list only CLAS/OC.
  Assert<Equal<AdtCodeOfIn<Two, 'a' | 'b'>, 'CLAS/OC'>>,
  Assert<Equal<AdtCodeOfIn<Two, 'a'>, 'CLAS/OC' | 'PROG/P'>>,
  // `delete` is listed by one of them only.
  Assert<Equal<AdtCodeWithIn<Two, 'a' | 'b', 'read'>, 'CLAS/OC'>>,
  Assert<Equal<AdtCodeWithIn<Two, 'a' | 'b', 'delete'>, never>>,
  Assert<Equal<AdtCodeWithIn<Two, 'a', 'delete'>, 'CLAS/OC'>>,
  Assert<Equal<AdtServingVariantsIn<Two, 'class'>, 'a' | 'b'>>,
  Assert<Equal<AdtServingVariantsIn<Two, 'program'>, 'a'>>,
  Assert<Equal<AdtPerformingVariantsIn<Two, 'class', 'delete'>, 'a'>>,
  Assert<Equal<AdtPerformingVariantsIn<Two, 'class', 'read'>, 'a' | 'b'>>,
];

// ── On the real tables: union semantics kept, intersection added ────────────

type Basis740Codes =
  | 'CLAS/OC'
  | 'INTF/OI'
  | 'PROG/P'
  | 'PROG/I'
  | 'FUGR/F'
  | 'FUGR/FF'
  | 'FUGR/I'
  | 'DDLS/DF'
  | 'MSAG/N'
  | 'MSAG/NN';

export type RealIntersection = [
  // Over all three: the APIs they share are 7.40's, so both name its codes.
  Assert<Equal<AdtTypeCodeOf<AdtVariant>, Basis740Codes>>,
  Assert<Equal<AdtCodeOf<AdtVariant>, Basis740Codes>>,
  // The two newer tables list the same codes, so for them both agree.
  // The Adobe form (`SFPF/5F`) and the check variant (`CHKV/TYP`) are listed
  // on premise alone.
  Assert<
    Equal<
      AdtCodeOf<AdtModernVariant>,
      Exclude<AdtTypeCodeOf<'onprem'>, 'SFPF/5F' | 'CHKV/TYP'>
    >
  >,
  // 7.40 checks no deletion: the union helper still names a class, the
  // intersection nothing.
  Assert<
    Equal<
      Extract<AdtTypeCodeWith<AdtVariant, 'deletionCheck'>, 'CLAS/OC'>,
      'CLAS/OC'
    >
  >,
  Assert<Equal<AdtCodeWith<AdtVariant, 'deletionCheck'>, never>>,
  // ABAP cloud has no program or include of one's own: the intersection of
  // the two modern variants keeps them for what a delivered one answers (the
  // deletion check) and leaves them out of what changes, transports or runs one.
  Assert<
    Equal<
      AdtCodeWith<AdtModernVariant, 'deletionCheck'>,
      AdtTypeCodeWith<'onprem', 'deletionCheck'>
    >
  >,
  Assert<
    Equal<
      AdtCodeWith<AdtModernVariant, 'delete'>,
      Exclude<
        AdtTypeCodeWith<'onprem', 'delete'>,
        'PROG/P' | 'PROG/I' | 'FTG2/FT' | 'TYPE/DG' | 'SFPF/5F' | 'CHKV/TYP'
      >
    >
  >,
  Assert<
    Equal<
      AdtCodeWith<AdtModernVariant, 'run'>,
      Exclude<AdtTypeCodeWith<'onprem', 'run'>, 'PROG/P'>
    >
  >,
  Assert<
    Equal<
      AdtCodeWith<AdtModernVariant, 'transport'>,
      Exclude<AdtTypeCodeWith<'onprem', 'transport'>, 'PROG/P'>
    >
  >,
  Assert<
    Equal<
      AdtCodeWith<AdtModernVariant, 'create'>,
      Exclude<
        AdtTypeCodeWith<'onprem', 'create'>,
        'PROG/P' | 'PROG/I' | 'FTG2/FT' | 'TYPE/DG' | 'SFPF/5F' | 'CHKV/TYP'
      >
    >
  >,
  Assert<
    Equal<
      Extract<AdtTypeCodeWith<'cloud', 'read'>, 'PROG/P' | 'PROG/I'>,
      'PROG/P' | 'PROG/I'
    >
  >,
  // The union helpers read the modern pair as one union table: on-premise
  // creates a program, so the pair's union names it; cloud alone does not.
  Assert<
    Equal<Extract<AdtApiWith<AdtModernVariant, 'create'>, 'program'>, 'program'>
  >,
  // A feature toggle is changed only on-premise: the modern pair switches none,
  // and the cloud table updates none.
  Assert<Equal<AdtCodeWith<AdtModernVariant, 'switchOn'>, never>>,
  Assert<Equal<Extract<AdtTypeCodeWith<'cloud', 'update'>, 'FTG2/FT'>, never>>,
  Assert<Equal<Extract<AdtApiWith<'cloud', 'create'>, 'program'>, never>>,
  Assert<
    Equal<
      Extract<AdtTypeCodeWith<AdtModernVariant, 'create'>, 'PROG/P'>,
      'PROG/P'
    >
  >,
  Assert<
    Equal<AdtServingVariantsIn<IAdtTypeTables, 'package'>, AdtModernVariant>
  >,
  Assert<
    Equal<
      AdtPerformingVariantsIn<IAdtTypeTables, 'functionModule', 'unitTestRun'>,
      AdtModernVariant
    >
  >,
];

// ── Group-only codes and the utility tables ────────────────────────────────

export type GroupOnly = [
  Assert<Equal<AdtGroupOnlyCode, 'VIEW/DV'>>,
  Assert<Equal<AdtGroupOnlyCodeOf<AdtVariant>, 'VIEW/DV'>>,
  // A package's node structure is served on 7.40, measured; its group
  // activation on the newer releases is sent, unmeasured.
  Assert<Equal<AdtUtilityCodeWith<'basis740', 'nodeStructure'>, 'DEVC/K'>>,
  Assert<Equal<AdtUtilityCodeWith<AdtModernVariant, 'nodeStructure'>, never>>,
  Assert<
    Equal<
      AdtUtilityCodeWith<AdtModernVariant, 'groupActivation'>,
      'VIEW/DV' | 'DEVC/K' | 'PROG/PX' | 'CLAS/OCX'
    >
  >,
  // The text elements activate beside their object: measured on premise for a
  // program, on the cloud for a class.
  Assert<Equal<IAdtUtilityCodeTables['onprem']['PROG/PX']['measured'], true>>,
  Assert<Equal<IAdtUtilityCodeTables['onprem']['CLAS/OCX']['measured'], false>>,
  Assert<Equal<IAdtUtilityCodeTables['cloud']['CLAS/OCX']['measured'], true>>,
  Assert<Equal<IAdtUtilityCodeTables['cloud']['PROG/PX']['measured'], false>>,
  Assert<Equal<AdtUtilityCodeWith<'basis740', 'groupActivation'>, 'VIEW/DV'>>,
  Assert<Equal<IAdtUtilityCodeTables['basis740']['DEVC/K']['measured'], true>>,
  Assert<Equal<IAdtUtilityCodeTables['onprem']['DEVC/K']['measured'], false>>,
  Assert<
    Equal<
      IAdtUtilityCodeTables['cloud']['VIEW/DV']['collection'],
      '/sap/bc/adt/ddic/views'
    >
  >,
];

// A reference and a where-used parameter can name VIEW/DV when asked to; the
// 21.0.0 defaults cannot, and are unchanged.
const _viewReference: IObjectReference<'VIEW/DV'> = {
  name: 'ZV_SOME_VIEW',
  type: 'VIEW/DV',
};
void _viewReference;
const _viewWhereUsed: IGetWhereUsedParams<'VIEW/DV'> = {
  object_name: 'ZV_SOME_VIEW',
  object_type: 'VIEW/DV',
};
void _viewWhereUsed;
// @ts-expect-error the 21.0.0 default takes the API tables' codes alone
const _viewByDefault: IObjectReference = { name: 'ZV', type: 'VIEW/DV' };
void _viewByDefault;
export type DefaultsUnchanged = [
  Assert<Equal<IObjectReference['type'], AdtTypeCode>>,
  // Every code but a class's text elements, which the on-premise and cloud
  // systems measured did not serve.
  Assert<
    Equal<IGetWhereUsedParams['object_type'], Exclude<AdtTypeCode, 'CLAS/OCX'>>
  >,
];

// ── The references per operation ───────────────────────────────────────────

const _classActivation: IAdtGroupActivationReference = {
  name: 'ZCL_SOME_CLASS',
  type: 'CLAS/OC',
};
void _classActivation;
const _viewActivation: IAdtGroupActivationReference = {
  name: 'ZV_SOME_VIEW',
  type: 'VIEW/DV',
};
void _viewActivation;
const _packageActivation: IAdtGroupActivationReference = {
  name: 'ZPKG',
  type: 'DEVC/K',
};
void _packageActivation;

const _messageClassActivation: IAdtGroupActivationReference = {
  name: 'ZMSG',
  // @ts-expect-error a message class is not activated
  type: 'MSAG/N',
};
void _messageClassActivation;

const _packageActivation740: IAdtGroupActivationReference<'basis740'> = {
  name: 'ZPKG',
  // @ts-expect-error 7.40 activates no package in a group
  type: 'DEVC/K',
};
void _packageActivation740;

// @ts-expect-error a function module is activated under its group
const _moduleActivation: IAdtGroupActivationReference = {
  name: 'Z_SOME_MODULE',
  type: 'FUGR/FF',
};
void _moduleActivation;

const _moduleActivationWithGroup: IAdtGroupActivationReference = {
  name: 'Z_SOME_MODULE',
  type: 'FUGR/FF',
  parentName: 'Z_SOME_GROUP',
};
void _moduleActivationWithGroup;

// Within the combination limit: a code known only by its set builds a
// reference when the parent is named, and does not when it is not.
export function _activationFrom(
  c: AdtGroupActivationCode,
  name: string,
): IAdtGroupActivationReference {
  return { type: c, name, parentName: 'Z_SOME_GROUP' };
}
export function _activationFromWithoutParent(
  c: AdtGroupActivationCode,
  name: string,
): IAdtGroupActivationReference {
  // @ts-expect-error `c` may be a function module, which needs its group
  return { type: c, name };
}

const _deletionCheck740: IAdtGroupDeletionCheckReference<'basis740'> = {
  name: 'ZCL_SOME_CLASS',
  // @ts-expect-error 7.40 checks no deletion, so no reference is one
  type: 'CLAS/OC',
};
void _deletionCheck740;

const _messageDeletion: IAdtGroupDeletionReference = {
  name: 'ZMSG',
  // @ts-expect-error a message is deleted by writing its class, not by address
  type: 'MSAG/NN',
};
void _messageDeletion;
const _viewDeletion: IAdtGroupDeletionReference<'basis740'> = {
  name: 'ZV_SOME_VIEW',
  type: 'VIEW/DV',
};
void _viewDeletion;

const _viewUsage: IAdtWhereUsedParamsOf = {
  object_name: 'ZV_SOME_VIEW',
  object_type: 'VIEW/DV',
};
void _viewUsage;
const _includeUsage: IAdtWhereUsedParamsOf = {
  object_name: 'LZ_SOME_GROUPF01',
  // @ts-expect-error where-used has no field for a function include's group
  object_type: 'FUGR/I',
};
void _includeUsage;
const _messageUsage: IAdtWhereUsedParamsOf = {
  object_name: 'FE|752',
  object_type: 'MSAG/NN',
};
void _messageUsage;
const _classTextsUsage: IAdtWhereUsedParamsOf = {
  object_name: 'ZCL_SOME_CLASS',
  // @ts-expect-error the systems measured serve no where-used for a class's text elements
  object_type: 'CLAS/OCX',
};
void _classTextsUsage;
export type WhereUsedCodes = [
  Assert<
    Equal<
      Extract<AdtWhereUsedCode<'basis740'>, 'VIEW/DV' | 'MSAG/NN' | 'FUGR/I'>,
      'VIEW/DV' | 'MSAG/NN'
    >
  >,
  Assert<
    Equal<
      Extract<AdtWhereUsedCode, 'MSAG/NN' | 'FUGR/I' | 'CLAS/OCX'>,
      'MSAG/NN'
    >
  >,
];

// Both typed where-used members, called directly on every variant: a message
// (`MSAG/NN`, `<class>|<number>`) is taken; a function include and a class's
// text elements are not (on 7.40 `CLAS/OCX` is no code at all).
declare const usageOnPrem: IAdtTypedWhereUsed<string, string, 'onprem'>;
declare const usageCloud: IAdtTypedWhereUsed<string, string, 'cloud'>;
declare const usage740: IAdtTypedWhereUsed<string, string, 'basis740'>;
declare const usageHeaders: IAdtHeaders;
export function _whereUsedMessageOnEveryVariant(): void {
  const options = { headers: usageHeaders };
  void usageOnPrem.getWhereUsed(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
  void usageOnPrem.getWhereUsedScope(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
  void usageCloud.getWhereUsed(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
  void usageCloud.getWhereUsedScope(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
  void usage740.getWhereUsed(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
  void usage740.getWhereUsedScope(
    { object_name: 'FE|752', object_type: 'MSAG/NN' },
    options,
  );
}
export function _whereUsedRefusedOnEveryVariant(): void {
  const options = { headers: usageHeaders };
  void usageOnPrem.getWhereUsed(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usageOnPrem.getWhereUsedScope(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usageOnPrem.getWhereUsed(
    // @ts-expect-error the systems measured serve no where-used for CLAS/OCX
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
  void usageOnPrem.getWhereUsedScope(
    // @ts-expect-error the systems measured serve no where-used for CLAS/OCX
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
  void usageCloud.getWhereUsed(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usageCloud.getWhereUsedScope(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usageCloud.getWhereUsed(
    // @ts-expect-error the systems measured serve no where-used for CLAS/OCX
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
  void usageCloud.getWhereUsedScope(
    // @ts-expect-error the systems measured serve no where-used for CLAS/OCX
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
  void usage740.getWhereUsed(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usage740.getWhereUsedScope(
    // @ts-expect-error where-used has no field for a function include's group
    { object_name: 'LZ_SOME_GROUPF01', object_type: 'FUGR/I' },
    options,
  );
  void usage740.getWhereUsed(
    // @ts-expect-error 7.40 has no CLAS/OCX code
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
  void usage740.getWhereUsedScope(
    // @ts-expect-error 7.40 has no CLAS/OCX code
    { object_name: 'ZCL_SOME_CLASS', object_type: 'CLAS/OCX' },
    options,
  );
}

// ── The typed atoms beside the 21.0.0 ones ─────────────────────────────────

declare const headers: IAdtHeaders;
declare const lifecycle: IAdtGroupLifecycle<
  string,
  string,
  string,
  string,
  string,
  string
> &
  IAdtTypedGroupLifecycle<string, string, string>;
declare const usage: IAdtWhereUsed<string, string> &
  IAdtTypedWhereUsed<string, string>;
declare const untyped: IObjectReference[];

export function _bothSignatures(): void {
  // A 21.0.0 caller's call keeps compiling.
  void lifecycle.activateObjectsGroup(untyped, undefined, { headers });
  void lifecycle.deleteObjectsGroup(untyped, undefined, { headers });
  // A typed one reaches VIEW/DV.
  void lifecycle.activateObjectsGroup(
    [{ name: 'ZV_SOME_VIEW', type: 'VIEW/DV' }],
    undefined,
    { headers },
  );
  void usage.getWhereUsed(
    { object_name: 'ZV_SOME_VIEW', object_type: 'VIEW/DV' },
    { headers },
  );
}

declare const typedOnly: IAdtTypedGroupLifecycle<string, string, string>;
export function _typedRefuses(): void {
  void typedOnly.activateObjectsGroup(
    // @ts-expect-error the typed atom takes no message class
    [{ name: 'ZMSG', type: 'MSAG/N' }],
    undefined,
    { headers },
  );
}

// ── The type-structure atom and its reading ─────────────────────────────────

declare const types: IAdtTypeStructure<string>;
export function _readTypes(): void {
  void types.getTypeStructure({ headers });
}

// The slot is optional: a 21.0.0 set is still one.
export type TypeStructureSlotOptional = Assert<
  Equal<
    Pick<IUtilResults, 'typeStructure'>,
    { readonly typeStructure?: IResultStrategy<unknown> }
  >
>;
