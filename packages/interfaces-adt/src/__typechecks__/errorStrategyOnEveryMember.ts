// Compile-only. If this stops compiling, a member stopped taking the error
// strategy with the call.
//
// Decision 36: the result strategy is given when an implementation is
// constructed, the error strategy with every call — **every** member that
// answers an \`IAdtResponse\`, not the eleven that took it until 10.0.0. A
// lock, a version listing, a dump, a trace and a group deletion each met a
// refusal SAP wrote inside a 200 with no way for the caller to read it.
//
// The list below is every contract with such a member. A new contract with one
// belongs in it; the check is only as wide as the list.

import type {
  IAbapDebugger,
  IAbapKeywordDocumentation,
  IAbapUnitRunner,
  IAdtAbapGitBranchInfo,
  IAdtAbapGitCheckExternalRepoNewForm,
  IAdtAbapGitCheckRepo,
  IAdtAbapGitClient,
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
  IAdtActivatable,
  IAdtCheckable,
  IAdtCreatable,
  IAdtDataPreview,
  IAdtDeletable,
  IAdtDiscovery,
  IAdtEnhancementHost,
  IAdtError,
  IAdtGroupLifecycle,
  IAdtIncludeEnhancementHost,
  IAdtLayoutReadable,
  IAdtLayoutUpdatable,
  IAdtLockable,
  IAdtLockedDeletable,
  IAdtLockFreeMetadataUpdatable,
  IAdtLockFreeUpdatable,
  IAdtMessageClassMessageLockable,
  IAdtMessageClassMessageUpdatable,
  IAdtMetadataReadable,
  IAdtMetadataUpdatable,
  IAdtObjectAccess,
  IAdtObjectActivation,
  IAdtObjectProperties,
  IAdtObjectSearch,
  IAdtReadable,
  IAdtRepositoryStructure,
  IAdtRequest,
  IAdtResponse,
  IAdtRunnable,
  IAdtSchemaReadable,
  IAdtServiceBindingTypes,
  IAdtServiceGroupReadable,
  IAdtTransportAware,
  IAdtTransportMoveObjects,
  IAdtTransportObjectActions,
  IAdtTransportSearchConfigurations,
  IAdtTransportSortAndCompress,
  IAdtTypeCatalogue,
  IAdtUpdatable,
  IAdtValidatable,
  IAdtVersionable,
  IAdtVersionListable,
  IAdtVirtualFolders,
  IAdtWhereUsed,
  IAdtWorkingAreaCheckable,
  IAmdpDebugger,
  IApplicationJobCatalog,
  IApplicationJobTemplate,
  IApplicationLog,
  IAtcFindings,
  IAtcLog,
  IAtcRunStatusReadable,
  ICdsTestDoubleCheckable,
  ICrossTrace,
  ICrossTraceResults,
  IDdicActivation,
  IDumpIncludeLocatable,
  IFeatureToggleObject,
  IFeatureToggleObjectResults,
  IFeedRepository,
  IGatewayErrorLog,
  IMemorySnapshots,
  IRunnableWithProfiler,
  IRunnableWithProfiling,
  IRuntimeDumps,
  ISt05Trace,
  ISystemMessages,
  ITestRunInformation,
  ITraceDeletion,
  ITraceEntry,
  ITraceListing,
  ITraceReading,
  ITraceScheduling,
  ITraceView,
} from '../index';

type Assert<T extends true> = T;

/**
 * What each contract is instantiated with. Not `any`: `keyof any` holds every
 * key, so `Partial<any>` would "take" `analyse` and a member that lost its
 * options would pass — which is exactly what the first version of this file
 * did, caught by removing `lock`'s options and watching it stay green.
 */
interface Probe {
  readonly probe: true;
}

/** A trace view map with one view that takes options, and one that does not. */
interface ProbeViews {
  withOptions: ITraceView<Probe, Probe>;
  withoutOptions: ITraceView<Probe>;
}

/**
 * The last parameter of the overload a caller without a strategy uses.
 * `Required` first: an optional last element is invisible to `[...X, infer L]`.
 */
type LastParameter<F> = F extends (...args: infer P) => unknown
  ? Required<P> extends [...unknown[], infer L]
    ? L
    : never
  : never;

/** A member answering an `IAdtResponse` takes `analyse`; anything else is not asked. */
type TakesAnalyse<F> = F extends (
  ...args: never[]
) => Promise<IAdtResponse<unknown, IAdtError>>
  ? 'analyse' extends keyof NonNullable<LastParameter<F>>
    ? true
    : false
  : true;

/** `true` when every member of the contract does. */
type EveryMemberTakesAnalyse<I> = false extends {
  [K in keyof I]-?: TakesAnalyse<I[K]>;
}[keyof I]
  ? false
  : true;

export type _IAdtAbapGitClient = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitClient<Probe, Probe, Probe>>
>;
export type _IAdtAbapGitListReposQuiet = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitListReposQuiet<Probe, Probe>>
>;
export type _IAdtAbapGitLinkNewForm = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitLinkNewForm<Probe, Probe>>
>;
export type _IAdtAbapGitCheckExternalRepoNewForm = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitCheckExternalRepoNewForm<Probe, Probe>>
>;
export type _IAdtAbapGitPullRepo = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitPullRepo<Probe, Probe>>
>;
export type _IAdtAbapGitPullRepoInDialog = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitPullRepoInDialog<Probe, Probe>>
>;
export type _IAdtAbapGitBranchInfo = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitBranchInfo<Probe, Probe>>
>;
export type _IAdtAbapGitModifiedObjects = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitModifiedObjects<Probe, Probe>>
>;
export type _IAdtAbapGitStatus = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitStatus<Probe, Probe>>
>;
export type _IAdtAbapGitStaging = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitStaging<Probe, Probe>>
>;
export type _IAdtAbapGitCheckRepo = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitCheckRepo<Probe, Probe>>
>;
export type _IAdtAbapGitRunLog = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitRunLog<Probe, Probe>>
>;
export type _IAdtAbapGitPush = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitPush<Probe, Probe>>
>;
export type _IAdtAbapGitFile = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitFile<Probe, Probe>>
>;
export type _IAdtAbapGitSwitchBranch = Assert<
  EveryMemberTakesAnalyse<IAdtAbapGitSwitchBranch<Probe, Probe>>
>;
export type _IAdtIncludeEnhancementHost = Assert<
  EveryMemberTakesAnalyse<
    IAdtIncludeEnhancementHost<Probe, Probe, Probe, keyof Probe>
  >
>;
export type _IAdtEnhancementHost = Assert<
  EveryMemberTakesAnalyse<IAdtEnhancementHost<Probe, Probe, Probe, keyof Probe>>
>;
export type _IAdtCreatable = Assert<
  EveryMemberTakesAnalyse<IAdtCreatable<Probe, Probe>>
>;
export type _IAdtReadable = Assert<
  EveryMemberTakesAnalyse<IAdtReadable<Probe, Probe, keyof Probe>>
>;
export type _IAdtMetadataReadable = Assert<
  EveryMemberTakesAnalyse<IAdtMetadataReadable<Probe, Probe, keyof Probe>>
>;
export type _IAdtUpdatable = Assert<
  EveryMemberTakesAnalyse<IAdtUpdatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtMetadataUpdatable = Assert<
  EveryMemberTakesAnalyse<IAdtMetadataUpdatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtDeletable = Assert<
  EveryMemberTakesAnalyse<IAdtDeletable<Probe, Probe, keyof Probe, Probe>>
>;
export type _IAdtLockedDeletable = Assert<
  EveryMemberTakesAnalyse<IAdtLockedDeletable<Probe, Probe, keyof Probe>>
>;
export type _IAdtLayoutReadable = Assert<
  EveryMemberTakesAnalyse<IAdtLayoutReadable<Probe, Probe, keyof Probe>>
>;
export type _IAdtLayoutUpdatable = Assert<
  EveryMemberTakesAnalyse<IAdtLayoutUpdatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtSchemaReadable = Assert<
  EveryMemberTakesAnalyse<IAdtSchemaReadable<Probe, Probe, keyof Probe>>
>;
export type _IAdtValidatable = Assert<
  EveryMemberTakesAnalyse<IAdtValidatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtCheckable = Assert<
  EveryMemberTakesAnalyse<IAdtCheckable<Probe, Probe, keyof Probe>>
>;
export type _IAdtWorkingAreaCheckable = Assert<
  EveryMemberTakesAnalyse<IAdtWorkingAreaCheckable<Probe, Probe, keyof Probe>>
>;
export type _IAdtActivatable = Assert<
  EveryMemberTakesAnalyse<IAdtActivatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtLockable = Assert<
  EveryMemberTakesAnalyse<IAdtLockable<Probe, keyof Probe>>
>;
export type _IAdtVersionable = Assert<
  EveryMemberTakesAnalyse<IAdtVersionable<Probe, Probe, Probe, keyof Probe>>
>;
export type _IAdtVersionListable = Assert<
  EveryMemberTakesAnalyse<IAdtVersionListable<Probe, Probe, keyof Probe>>
>;
export type _IAdtTransportAware = Assert<
  EveryMemberTakesAnalyse<IAdtTransportAware<Probe, Probe, keyof Probe>>
>;
export type _IFeatureToggleObject = Assert<
  EveryMemberTakesAnalyse<IFeatureToggleObject<IFeatureToggleObjectResults>>
>;
export type _IAdtRequest = Assert<EveryMemberTakesAnalyse<IAdtRequest<Probe>>>;
export type _IAdtTransportObjectActions = Assert<
  EveryMemberTakesAnalyse<
    IAdtTransportObjectActions<Probe, Probe, Probe, Probe, Probe, Probe>
  >
>;
export type _IAbapUnitRunner = Assert<
  EveryMemberTakesAnalyse<IAbapUnitRunner<Probe, Probe, Probe>>
>;
export type _ITestRunInformation = Assert<
  EveryMemberTakesAnalyse<ITestRunInformation<Probe, Probe>>
>;
export type _ICdsTestDoubleCheckable = Assert<
  EveryMemberTakesAnalyse<ICdsTestDoubleCheckable<Probe>>
>;
export type _IAdtObjectSearch = Assert<
  EveryMemberTakesAnalyse<IAdtObjectSearch<Probe>>
>;
export type _IAdtWhereUsed = Assert<
  EveryMemberTakesAnalyse<IAdtWhereUsed<Probe, Probe>>
>;
export type _IAdtVirtualFolders = Assert<
  EveryMemberTakesAnalyse<IAdtVirtualFolders<Probe>>
>;
export type _IAdtTypeCatalogue = Assert<
  EveryMemberTakesAnalyse<IAdtTypeCatalogue<Probe>>
>;
export type _IAdtObjectActivation = Assert<
  EveryMemberTakesAnalyse<IAdtObjectActivation<Probe>>
>;
export type _IAdtObjectProperties = Assert<
  EveryMemberTakesAnalyse<IAdtObjectProperties<Probe>>
>;
export type _IAdtRepositoryStructure = Assert<
  EveryMemberTakesAnalyse<IAdtRepositoryStructure<Probe, Probe>>
>;
export type _IAdtGroupLifecycle = Assert<
  EveryMemberTakesAnalyse<
    IAdtGroupLifecycle<Probe, Probe, Probe, Probe, Probe, Probe>
  >
>;
export type _IAdtDataPreview = Assert<
  EveryMemberTakesAnalyse<IAdtDataPreview<Probe, Probe, Probe>>
>;
export type _IAdtDiscovery = Assert<
  EveryMemberTakesAnalyse<IAdtDiscovery<Probe>>
>;
export type _IAdtObjectAccess = Assert<
  EveryMemberTakesAnalyse<IAdtObjectAccess<Probe, Probe, Probe>>
>;
export type _IAdtRunnable = Assert<
  EveryMemberTakesAnalyse<IAdtRunnable<Probe, Probe, Probe>>
>;
export type _IRunnableWithProfiler = Assert<
  EveryMemberTakesAnalyse<IRunnableWithProfiler<Probe, Probe, Probe>>
>;
export type _IRunnableWithProfiling = Assert<
  EveryMemberTakesAnalyse<IRunnableWithProfiling<Probe, Probe, Probe>>
>;
export type _ITraceScheduling = Assert<
  EveryMemberTakesAnalyse<ITraceScheduling<Probe, Probe, Probe>>
>;
export type _IFeedRepository = Assert<
  EveryMemberTakesAnalyse<
    IFeedRepository<Probe, Probe, Probe, Probe, Probe, Probe>
  >
>;
export type _IApplicationLog = Assert<
  EveryMemberTakesAnalyse<IApplicationLog<Probe, Probe, Probe>>
>;
export type _IApplicationJobCatalog = Assert<
  EveryMemberTakesAnalyse<IApplicationJobCatalog<Probe, Probe>>
>;
export type _IApplicationJobTemplate = Assert<
  EveryMemberTakesAnalyse<IApplicationJobTemplate<Probe, Probe>>
>;
export type _IAbapKeywordDocumentation = Assert<
  EveryMemberTakesAnalyse<IAbapKeywordDocumentation<Probe, Probe, Probe>>
>;
export type _IAtcLog = Assert<EveryMemberTakesAnalyse<IAtcLog<Probe, Probe>>>;
export type _IAtcRunStatusReadable = Assert<
  EveryMemberTakesAnalyse<IAtcRunStatusReadable<Probe>>
>;
export type _IAtcFindings = Assert<
  EveryMemberTakesAnalyse<IAtcFindings<Probe>>
>;
export type _ICrossTrace = Assert<
  EveryMemberTakesAnalyse<ICrossTrace<ICrossTraceResults>>
>;
export type _IDdicActivation = Assert<
  EveryMemberTakesAnalyse<IDdicActivation<Probe>>
>;
export type _IGatewayErrorLog = Assert<
  EveryMemberTakesAnalyse<IGatewayErrorLog<Probe, Probe>>
>;
export type _IDumpIncludeLocatable = Assert<
  EveryMemberTakesAnalyse<IDumpIncludeLocatable<Probe>>
>;
export type _IRuntimeDumps = Assert<
  EveryMemberTakesAnalyse<IRuntimeDumps<Probe, Probe>>
>;
export type _ISt05Trace = Assert<
  EveryMemberTakesAnalyse<ISt05Trace<Probe, Probe>>
>;
export type _ISystemMessages = Assert<
  EveryMemberTakesAnalyse<ISystemMessages<Probe>>
>;
export type _ITraceListing = Assert<
  EveryMemberTakesAnalyse<ITraceListing<ITraceEntry, Probe, Probe>>
>;
export type _ITraceReading = Assert<
  EveryMemberTakesAnalyse<ITraceReading<ProbeViews>>
>;
export type _ITraceDeletion = Assert<EveryMemberTakesAnalyse<ITraceDeletion>>;
export type _IAdtTransportSearchConfigurations = Assert<
  EveryMemberTakesAnalyse<IAdtTransportSearchConfigurations<Probe>>
>;
export type _IAdtTransportSortAndCompress = Assert<
  EveryMemberTakesAnalyse<IAdtTransportSortAndCompress<Probe>>
>;
export type _IAdtTransportMoveObjects = Assert<
  EveryMemberTakesAnalyse<IAdtTransportMoveObjects<Probe>>
>;
export type _IAbapDebugger = Assert<
  EveryMemberTakesAnalyse<
    IAbapDebugger<
      Probe,
      Probe,
      Probe,
      Probe,
      Probe,
      Probe,
      Probe,
      Probe,
      Probe,
      Probe
    >
  >
>;
export type _IAmdpDebugger = Assert<
  EveryMemberTakesAnalyse<IAmdpDebugger<Probe, Probe, Probe, Probe>>
>;
export type _IMemorySnapshots = Assert<
  EveryMemberTakesAnalyse<
    IMemorySnapshots<Probe, Probe, Probe, Probe, Probe, Probe>
  >
>;
export type _IAdtServiceBindingTypes = Assert<
  EveryMemberTakesAnalyse<IAdtServiceBindingTypes<Probe>>
>;
export type _IAdtServiceGroupReadable = Assert<
  EveryMemberTakesAnalyse<IAdtServiceGroupReadable<Probe>>
>;

export type _IAdtLockFreeUpdatable = Assert<
  EveryMemberTakesAnalyse<IAdtLockFreeUpdatable<Probe, Probe, keyof Probe>>
>;
export type _IAdtLockFreeMetadataUpdatable = Assert<
  EveryMemberTakesAnalyse<
    IAdtLockFreeMetadataUpdatable<Probe, Probe, keyof Probe>
  >
>;
export type _IAdtMessageClassMessageLockable = Assert<
  EveryMemberTakesAnalyse<IAdtMessageClassMessageLockable>
>;
export type _IAdtMessageClassMessageUpdatable = Assert<
  EveryMemberTakesAnalyse<IAdtMessageClassMessageUpdatable<Probe, Probe>>
>;
