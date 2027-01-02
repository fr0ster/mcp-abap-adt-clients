/**
 * @mcp-abap-adt/interfaces-adt
 *
 * ADT contracts: object operations, runtime analysis, execution, feeds and
 * service bindings. The ABAP connection they are sent through is
 * `@mcp-abap-adt/interfaces-adt-connection` since 11.0.0, and is not re-exported
 * here (decision 34).
 *
 * **Only ADT.** The test is who imports this package: `@mcp-abap-adt/adt-clients`
 * and whatever replaces its objects, and nobody else. Everything that failed
 * that test has left — headers and the HTTP frame to `interfaces-network`, Cloud
 * ALM to `interfaces-calm`, authentication, tokens and stores to
 * `interfaces-auth`, the SAP system configuration to `interfaces-auth-sap`,
 * `HttpError` to `-network` and `XmlNode` to `-utils`.
 */

export type {
  AbapUnitRunEvidence,
  AbapUnitRunKind,
  AbapUnitRunObjectType,
  AbapUnitRunTarget,
  AbapUnitRunTypeTable,
  IAbapUnitRunTypeFacts,
  IAbapUnitRunTypes,
} from './adt/AbapUnitRunTypes';
export { ABAP_UNIT_RUN_TYPES } from './adt/AbapUnitRunTypes';
export type {
  AdtListedSearchType,
  AdtSearchType,
  AdtSearchTypeEvidence,
  AdtSearchTypeOf,
  AdtSearchTypeTable,
  IAdtMeasuredSearchType,
  IAdtSearchTypeTables,
} from './adt/AdtSearchTypes';
export {
  ADT_SEARCH_TYPES_BASIS_740,
  ADT_SEARCH_TYPES_CLOUD,
  ADT_SEARCH_TYPES_ONPREM,
} from './adt/AdtSearchTypes';
export type {
  AdtApi,
  AdtApiWith,
  AdtApiWithIn,
  AdtCodeOf,
  AdtCodeOfIn,
  AdtCodeWith,
  AdtCodeWithIn,
  AdtMainType,
  AdtMainTypeOfVariant,
  AdtModernVariant,
  AdtObjectKind,
  AdtParentedTypeCode,
  AdtPerformingVariantsIn,
  AdtServingVariantsIn,
  AdtSourceTypeCode,
  AdtTypeCode,
  AdtTypeCodeOf,
  AdtTypeCodeWith,
  AdtVariant,
  CodesOfMain,
  IAdtTypeTables,
} from './adt/AdtTypeTables';
export {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
} from './adt/AdtTypeTables';
export type {
  AdtGroupOnlyCode,
  AdtGroupOnlyCodeOf,
  AdtUtilityCode,
  AdtUtilityCodeTable,
  AdtUtilityCodeWith,
  AdtUtilityOperation,
  IAdtUtilityCodeFacts,
  IAdtUtilityCodeTables,
} from './adt/AdtUtilityCodes';
export {
  ADT_UTILITY_CODES_BASIS_740,
  ADT_UTILITY_CODES_CLOUD,
  ADT_UTILITY_CODES_ONPREM,
} from './adt/AdtUtilityCodes';
export type {
  AbapGitErrorCase,
  AbapGitErrorMessage,
  IAbapGitBranchInfoArgs,
  IAbapGitCommit,
  IAbapGitCredentials,
  IAbapGitErrorFacts,
  IAbapGitExternalRepoArgs,
  IAbapGitFactsAnalyse,
  IAbapGitFactsOptions,
  IAbapGitFactsResponse,
  IAbapGitFactsResultStrategy,
  IAbapGitFileArgs,
  IAbapGitHeaderOptions,
  IAbapGitLinkNewArgs,
  IAbapGitModifiedObject,
  IAbapGitNewFormOptions,
  IAbapGitPullArgs,
  IAbapGitPullRepoArgs,
  IAbapGitPullSelection,
  IAbapGitPushArgs,
  IAbapGitQuietOptions,
  IAbapGitRepoKeyArgs,
  IAbapGitRunLogArgs,
  IAbapGitStagedFile,
  IAbapGitStagedObject,
  IAbapGitStructuredError,
  IAbapGitSwitchBranchArgs,
  IAbapGitUnlinkArgs,
  IAdtAbapGitBranchInfo,
  IAdtAbapGitCheckExternalRepoNewForm,
  IAdtAbapGitCheckRepo,
  IAdtAbapGitClient,
  IAdtAbapGitClientOptions,
  IAdtAbapGitFile,
  IAdtAbapGitLinkNewForm,
  IAdtAbapGitListReposQuiet,
  IAdtAbapGitModifiedObjects,
  IAdtAbapGitPullRepo,
  IAdtAbapGitPullRepoInDialog,
  IAdtAbapGitPush,
  IAdtAbapGitRunLog,
  IAdtAbapGitStaging,
  IAdtAbapGitStatus,
  IAdtAbapGitSwitchBranch,
} from './adt/IAdtAbapGit';
export { ABAPGIT_ERROR_MESSAGES } from './adt/IAdtAbapGit';
export type {
  IAccessControlConfig,
  IAccessControlResults,
} from './adt/IAdtAccessControl';
export type {
  IAdobeFormConfig,
  IAdobeFormResults,
} from './adt/IAdtAdobeForm';
export type {
  IAppendStructureConfig,
  IAppendStructureResults,
} from './adt/IAdtAppendStructure';
export type {
  IAuthorizationFieldConfig,
  IAuthorizationFieldResults,
} from './adt/IAdtAuthorizationField';
export type {
  BehaviorDefinitionImplementationType,
  IBehaviorDefinitionConfig,
  IBehaviorDefinitionResults,
} from './adt/IAdtBehaviorDefinition';
export type { IBehaviorImplementationConfig } from './adt/IAdtBehaviorImplementation';
export type {
  AdtObjectIdentity,
  AdtRequiredUpdateOptions,
  AdtUpdateOptionKey,
  IAdtActivatable,
  IAdtCheckable,
  IAdtCreatable,
  IAdtDeletable,
  IAdtEnhancementHost,
  IAdtIncludeEnhancementHost,
  IAdtLayoutModel,
  IAdtLayoutReadable,
  IAdtLayoutUpdatable,
  IAdtLockable,
  IAdtLockedDeletable,
  IAdtLockedWrite,
  IAdtLockFreeMetadataUpdatable,
  IAdtLockFreeUpdatable,
  IAdtLockFreeWrite,
  IAdtMainProgramsReadable,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtReadable,
  IAdtSchemaReadable,
  IAdtTransportAware,
  IAdtUpdatable,
  IAdtValidatable,
  IAdtVersionable,
  IAdtVersionListable,
  IAdtWorkingAreaCheckable,
} from './adt/IAdtCapabilities';
export type {
  ICheckVariantConfig,
  ICheckVariantResults,
} from './adt/IAdtCheckVariant';
export type {
  IClassConfig,
  IClassResults,
  ILocalDefinitionsConfig,
  ILocalMacrosConfig,
  ILocalTestClassConfig,
  ILocalTypesConfig,
} from './adt/IAdtClass';
export type {
  IAdtClientOptions,
  IAdtSystemContext,
} from './adt/IAdtClientOptions';
export type { IAdtContentTypes, IAdtHeaders } from './adt/IAdtContentTypes';
export type {
  DataElementTypeKind,
  ICreateDataElementParams,
  IDataElementConfig,
  IDataElementResults,
} from './adt/IAdtDataElement';
export type { IDdlConfig, IDdlResults } from './adt/IAdtDdl';
export type {
  IDomainConfig,
  IDomainResults,
  IFixedValue,
} from './adt/IAdtDomain';
export type {
  EnhancementType,
  IEnhancementConfig,
  IEnhancementResults,
} from './adt/IAdtEnhancement';
export type {
  IFeatureToggleAttribute,
  IFeatureToggleConfig,
  IFeatureToggleHeader,
  IFeatureToggleObject,
  IFeatureToggleObjectResults,
  IFeatureTogglePlanning,
  IFeatureToggleReleasePlan,
  IFeatureToggleResults,
  IFeatureToggleRollout,
  IFeatureToggleSource,
} from './adt/IAdtFeatureToggle';
export type {
  IFunctionGroupConfig,
  IFunctionGroupResults,
} from './adt/IAdtFunctionGroup';
export type {
  IFunctionIncludeConfig,
  IFunctionIncludeResults,
} from './adt/IAdtFunctionInclude';
export type {
  ICreateFunctionModuleParams,
  IFunctionModuleConfig,
  IFunctionModuleResults,
} from './adt/IAdtFunctionModule';
export type { IIncludeConfig, IIncludeResults } from './adt/IAdtInclude';
export type { IInterfaceConfig, IInterfaceResults } from './adt/IAdtInterface';
export type {
  IAdtMessageClassMessageLockable,
  IAdtMessageClassMessageUpdatable,
  IMessageClassConfig,
  IMessageClassMessageConfig,
  IMessageClassMessageRemoval,
  IMessageClassMessageResults,
  IMessageClassMessageUpdateOptions,
  IMessageClassMessageUpsert,
  IMessageClassResults,
  MessageClassMessageAddress,
  MessageClassMessageUpsertKeys,
} from './adt/IAdtMessageClass';
export type {
  IMetadataExtensionConfig,
  IMetadataExtensionResults,
} from './adt/IAdtMetadataExtension';
export type {
  IAdtActivationOptions,
  IAdtAnalyseContext,
  IAdtAnalyseOptions,
  IAdtCreateOptions,
  IAdtOperationOptions,
  IAdtUpdateOptions,
  IAnalyse,
} from './adt/IAdtObject';
export { AdtObjectErrorCodes } from './adt/IAdtObject';
export type { IAdtObjectConfig } from './adt/IAdtObjectState';
export type { IPackageConfig, IPackageResults } from './adt/IAdtPackage';
export type { IProgramConfig, IProgramResults } from './adt/IAdtProgram';
export type {
  AdtConnectionCause,
  AdtFailureOrigin,
  AdtNoFailure,
  IAdtError,
  IAdtFailure,
  IAdtResponse,
  IAdtResult,
  IAdtSuccess,
  IResultStrategy,
} from './adt/IAdtResponse';
export { ADT_CONNECTION_CAUSES, ADT_NO_FAILURE } from './adt/IAdtResponse';
export type {
  IScalarFunctionConfig,
  IScalarFunctionResults,
} from './adt/IAdtScalarFunction';
export type {
  IScalarFunctionImplementationConfig,
  IScalarFunctionImplementationResults,
  ScalarFunctionEngine,
} from './adt/IAdtScalarFunctionImplementation';
export type {
  DesiredPublicationState,
  GeneratedServiceType,
  IAdtServiceBindingTypes,
  IAdtServiceGroupReadable,
  ICreateServiceBindingParams,
  IServiceBindingConfig,
  IServiceBindingPublicationConfig,
  IServiceGroupParams,
  IServiceResults,
  ServiceBindingType,
  ServiceBindingVariant,
  ServiceBindingVersion,
} from './adt/IAdtServiceBinding';
export { SERVICE_BINDING_VARIANT_MAP } from './adt/IAdtServiceBinding';
export type {
  IServiceDefinitionConfig,
  IServiceDefinitionResults,
} from './adt/IAdtServiceDefinition';
export type {
  AdtGroupActivationCode,
  AdtGroupDeletionCheckCode,
  AdtGroupDeletionCode,
  AdtWhereUsedCode,
  IAdtAnsweredObject,
  IAdtCodedReference,
  IAdtGroupActivationReference,
  IAdtGroupDeletionCheckReference,
  IAdtGroupDeletionReference,
  IAdtListedReference,
  IAdtSearchObjectsParamsOf,
  IAdtWhereUsedParamsOf,
  IAdtWhereUsedScopeParamsOf,
  IGetDiscoveryParams,
  IGetSqlQueryParams,
  IGetTableContentsParams,
  IGetVirtualFoldersContentsParams,
  IGetWhereUsedParams,
  IGetWhereUsedScopeParams,
  IObjectReference,
  ISearchObjectsParams,
  IVirtualFoldersPreselection,
  SqlLineBreak,
} from './adt/IAdtShared';
export type {
  IStructureConfig,
  IStructureField,
  IStructureInclude,
  IStructureResults,
} from './adt/IAdtStructure';
export type { ITableConfig, ITableResults } from './adt/IAdtTable';
export type {
  IAdtTableSettingsUpdatable,
  IAdtTableSettingsUpdateOptions,
  ITableBuffering,
  ITableBufferingChange,
  ITableSettings,
  ITableSettingsByVariant,
  ITableSettingsChanges,
  ITableSettingsChangesOf,
  ITableSettingsConfig,
  ITableSettingsOf,
  ITableSettingsRead,
  ITableSettingsReadOf,
  ITableSettingsResults,
  ITableSettingsUpdateConfig,
  ITableTranslation,
  ITableTranslationChange,
  KnownTableBufferingAllowed,
  KnownTableBufferingType,
  KnownTableDataClass,
  KnownTableSizeCategory,
} from './adt/IAdtTableSettings';
export {
  TABLE_BUFFERING_ALLOWED,
  TABLE_BUFFERING_TYPES,
  TABLE_DATA_CLASSES,
  TABLE_SETTINGS_MEDIA_TYPE,
  TABLE_SIZE_CATEGORIES,
} from './adt/IAdtTableSettings';
export type {
  ITableTypeConfig,
  ITableTypeResults,
  TableTypeAccessType,
  TableTypePrimaryKeyDefinition,
  TableTypePrimaryKeyKind,
  TableTypeRowKind,
} from './adt/IAdtTableType';
export type {
  IAdtTextElementsReadable,
  IAdtTextElementsReadOptions,
  IAdtTextElementsUpdatable,
  IAdtTextElementsUpdateOptions,
  ISelectionText,
  ITextElementsConfig,
  ITextElementsPartConfig,
  ITextElementsPartsByKind,
  ITextElementsResults,
  ITextElementsUpdateConfig,
  ITextHeadings,
  ITextSymbol,
  TextElementsDocument,
  TextElementsObjectKind,
  TextElementsPart,
  TextElementsPartOf,
  TextElementsReadVersion,
  TextElementsWhereUsedContainer,
  TextHeadingKey,
} from './adt/IAdtTextElements';
export {
  SELECTION_TEXT_MAX_LENGTH,
  SELECTION_TEXT_NAME_MAX_LENGTH,
  TEXT_ELEMENTS_OBJECT_KINDS,
  TEXT_ELEMENTS_PARTS,
  TEXT_HEADING_KEYS,
  TEXT_SYMBOL_KEY_MAX_LENGTH,
} from './adt/IAdtTextElements';
export type {
  ITransformationConfig,
  ITransformationResults,
  TransformationType,
} from './adt/IAdtTransformation';
export type {
  AdtTaskType,
  IAbapObjectEntry,
  IAdtRequest,
  IAdtTransportMoveObjects,
  IAdtTransportObjectActions,
  IAdtTransportSearchConfigurations,
  IAdtTransportSortAndCompress,
  IListTransportsOptions,
  IListTransportsParams,
  ITransportConfig,
  ITransportResults,
  ITransportSearchConfiguration,
} from './adt/IAdtTransport';
export {
  ADT_TASK_TYPE,
  TRANSPORT_SEARCH_CONFIGURATIONS_URL,
} from './adt/IAdtTransport';
export type {
  ITypeGroupConfig,
  ITypeGroupResults,
} from './adt/IAdtTypeGroup';
export type {
  AdtApiEntry,
  AdtApiName,
  AdtApiTable,
  AdtCheckedTable,
  AdtCollection,
  AdtMainTypeOf,
  AdtOperation,
  AdtOperations,
  AdtTypeEvidence,
  IAdtCodedApiEntry,
  IAdtCodeFacts,
  IAdtCodelessApiEntry,
} from './adt/IAdtTypeTable';
export type {
  IAbapUnitRunner,
  ICdsTestDoubleCheckable,
  ICdsUnitTestConfig,
  IClassUnitTestDefinition,
  IClassUnitTestRunOptions,
  ITestRunInformation,
  IUnitTestConfig,
  IUnitTestDuration,
  IUnitTestResultOptions,
  IUnitTestRiskLevel,
  IUnitTestScope,
} from './adt/IAdtUnitTest';
export type {
  AdtOutlineCode,
  IAdtDataPreview,
  IAdtDiscovery,
  IAdtGroupLifecycle,
  IAdtInformationSystem,
  IAdtNavigationTargetOptions,
  IAdtNavigationTargetReadable,
  IAdtObjectAccess,
  IAdtObjectActivation,
  IAdtObjectOutlineOptions,
  IAdtObjectOutlineReadable,
  IAdtObjectProperties,
  IAdtObjectSearch,
  IAdtRepositoryStructure,
  IAdtTypeCatalogue,
  IAdtTypedGroupLifecycle,
  IAdtTypedWhereUsed,
  IAdtTypeStructure,
  IAdtVirtualFolders,
  IAdtWhereUsed,
  IGetNodeContentsOptions,
  IUtilResults,
} from './adt/IAdtUtilities';
export type {
  IClassExecuteOptions,
  IClassExecuteWithProfilerOptions,
  IClassExecuteWithProfilingOptions,
  IClassExecuteWithProfilingResult,
  IClassExecutionTarget,
  IClassExecutor,
  IProgramExecuteOptions,
  IProgramExecuteWithProfilerOptions,
  IProgramExecuteWithProfilingOptions,
  IProgramExecuteWithProfilingResult,
  IProgramExecutionTarget,
  IProgramExecutor,
} from './execution/IAdtExecutors';
export type {
  IAdtRunnable,
  IRunnableWithProfiler,
  IRunnableWithProfiling,
} from './execution/IAdtRunnable';
export type { ITraceScheduling } from './execution/ITraceScheduling';
export type { IFeedRepository } from './feeds/IFeedRepository';
export type { IAbapTimestamp, IFeedQueryOptions } from './feeds/types';
export type {
  IAbapDebugger,
  IAttachOptions,
  IDebuggeeIds,
  IDebuggerBreakpoint,
  IDebuggerBreakpointSync,
  IDebuggerIdentity,
  IDebuggerLineBreakpoint,
  IDebuggerSettings,
  IDebuggerStepMethod,
  IDebuggerStepToLineMethod,
} from './runtime/IAbapDebugger';
export type {
  IAbapKeywordDocumentation,
  IKeywordDocumentationOptions,
  IKeywordDocumentationPositionParams,
  IKeywordDocumentationQueryParams,
  IKeywordDocumentationTopicParams,
} from './runtime/IAbapKeywordDocumentation';
export type {
  IAmdpBreakpoint,
  IAmdpDebugger,
  IAmdpStepMethod,
  IGetAmdpDataPreviewOptions,
  IStartAmdpDebuggerOptions,
} from './runtime/IAmdpDebugger';
export type {
  IApplicationJobCatalog,
  IApplicationJobTemplate,
  IGetApplicationJobOptions,
} from './runtime/IApplicationJob';
export type {
  IApplicationLog,
  IGetApplicationLogObjectOptions,
  IGetApplicationLogSourceOptions,
} from './runtime/IApplicationLog';
export type { IAtcCheckCatalogue } from './runtime/IAtcCheckCatalogue';
export type { IAtcLog, IGetCheckFailureLogsOptions } from './runtime/IAtcLog';
export type {
  AtcClassIncludeKind,
  AtcNamedObjectType,
  AtcObjectType,
  IAtcFindings,
  IAtcObjectRef,
  IAtcResultListOptions,
  IAtcResultsReadable,
  IAtcRunOptions,
  IAtcRunStatusReadable,
  IAtcRunTarget,
} from './runtime/IAtcRun';
export type {
  ICrossTrace,
  ICrossTraceResults,
  IListCrossTracesOptions,
} from './runtime/ICrossTrace';
export type {
  IDdicActivation,
  IGetActivationGraphOptions,
} from './runtime/IDdicActivation';
export type { IGatewayErrorLog } from './runtime/IGatewayErrorLog';
export type {
  IMemorySnapshots,
  IMemorySnapshotsListOptions,
  ISnapshotChildrenOptions,
  ISnapshotRankingListOptions,
  ISnapshotReferencesOptions,
} from './runtime/IMemorySnapshots';
export type {
  IProfiler,
  IProfilerListOptions,
  IProfilerTraceDbAccessesOptions,
  IProfilerTraceHitListOptions,
  IProfilerTraceParameters,
  IProfilerTraceStatementsOptions,
} from './runtime/IProfiler';
export type {
  IDumpIncludeAddress,
  IDumpIncludeLocatable,
  IRuntimeDumpReadOptions,
  IRuntimeDumpReadView,
  IRuntimeDumps,
  IRuntimeDumpsListOptions,
} from './runtime/IRuntimeDumps';
export type { ISt05Trace } from './runtime/ISt05Trace';
export type { ISystemMessages } from './runtime/ISystemMessages';
export type {
  ITraceDeletion,
  ITraceEntry,
  ITraceFamily,
  ITraceListing,
  ITraceReading,
  ITraceState,
  ITraceView,
  ViewArgs,
  ViewOptions,
  ViewResult,
} from './runtime/ITrace';
export type {
  ICreateAndGenerateServiceBindingParams,
  ICreateAndGenerateServiceBindingParamsLegacy,
} from './service/IAdtService';
export type { AdtReadVersion, IReadOptions } from './shared/IReadOptions';
