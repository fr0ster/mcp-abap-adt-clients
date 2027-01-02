# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [34.14.0] - 2027-01-02

Where a short dump's include is read, for `@mcp-abap-adt/adt-clients` 50.3.0.

### Added

- **2027-01-02 — `IDumpIncludeLocatable<TLocation>`** and its
  `IDumpIncludeAddress`: `locateInclude({ program, include, line })`, where
  the source of an include a short dump names is read. Implemented by
  `RuntimeDumps` of `@mcp-abap-adt/adt-clients`. `IRuntimeDumps` is unchanged.

## [34.13.0] - 2026-12-30

The check of what a caller sees, and SAP's own reference in a group
activation, for `@mcp-abap-adt/adt-clients` 50.2.0.

### Added

- **2026-12-30 — `IAdtWorkingAreaCheckable`**, the atom of a check run that
  names no version: `checkWorkingArea(config, { headers })`, whose config is
  the object's name alone. Implemented by the program and the function group of
  `@mcp-abap-adt/adt-clients`. Measured on premise (S/4HANA 2025, one user, own
  objects): `chkrun:version` selects the main program's version alone, the
  caller's other inactive parts are always taken, and with no version SAP was
  right in every state measured. `IAdtCheckable`, `AdtOperation` and the type
  tables are unchanged; nothing breaks.
- **2026-12-30 — `IAdtListedReference`**, `{ listed: { uri, type, name } }`: a
  reference as the system's worklist gave it, which
  `IAdtTypedGroupLifecycle.activateObjectsGroup` and
  `IAdtObjectActivation.activateObjects` now take among by-name references
  (`IAdtGroupActivationReference<V>`, itself unchanged). A caller changes
  nothing. An implementation of these atoms of your own still compiles, and
  must handle a `listed` reference once its callers pass one. Code that
  derives a reference's type from the member's parameter
  (`Parameters<…['activateObjects']>[0]`) sees the union: name
  `IAdtGroupActivationReference<V>` instead.

## [34.12.0] - 2026-12-29

ATC check variants (`CHKV/TYP`) on premise and the ATC check catalogue, for
the check variant client and the catalogue reads of
`@mcp-abap-adt/adt-clients` 50.1.0 (2026-12-29).

### Breaking

- **2026-12-29 — Widened unions.** `AdtApiName` gains `'checkVariant'`,
  `AdtTypeCode` `'CHKV/TYP'`, `AdtObjectKind` `'check_variant'` and
  `AdtMainType` `'CHKV'`; so do the unions derived from the on-premise table
  (`AdtApi<'onprem'>`, `AdtTypeCodeOf<'onprem'>`, `AdtApiWith<'onprem', …>`,
  `AdtTypeCodeWith<'onprem', …>` for each operation the row lists). A minor
  release, as with the other widened unions of 34.x.
  - **Breaking for an exhaustive consumer.** A `Record` over one of these, or
    an exhaustive switch, stops compiling. **Migration:** add a key or a case
    for each new member.
  - **Also widened, on `'onprem'` only:** `AdtWhereUsedCode<'onprem'>` (and
    `IAdtWhereUsedParamsOf<'onprem'>`), `AdtGroupDeletionCode<'onprem'>` and
    `AdtGroupActivationCode<'onprem'>` include `'CHKV/TYP'`. A variant's
    where-used and group deletion are not measured; its activation is. An
    implementer of `IAdtTypedWhereUsed<TWhereUsed, TScope, 'onprem'>` handles
    `CHKV/TYP` in `getWhereUsed` and `getWhereUsedScope` (checked
    bivariantly, so an implementation of the earlier set still compiles).
  - `AdtCodeOf<AdtModernVariant>` (the codes both modern tables list) is
    unchanged: the row is on premise only.

### Added

- **2026-12-29 — `checkVariant`** in `AdtApiName`, with
  `ICheckVariantConfig` (`checkVariantName`, `packageName`, `description`,
  `transportRequest`, `masterLanguage`) and `ICheckVariantResults`
  (`validation`, `created`, `metadata`, `metadataUpdated`, `activation`,
  `deletion`, `versions`, `versionSource`).
- **2026-12-29 — The on-premise row** of `ADT_TYPES_ONPREM`: collection
  `/sap/bc/adt/atc/checkvariants`, main type `CHKV`, names of at most 30
  characters, operations `validate`, `create`, `readMetadata`,
  `updateMetadata`, `lock`, `unlock`, `activate`, `versions`, `delete`, each
  measured on SAP_BASIS 816 (2026-12-29: one variant created in `$TMP`,
  written, activated and deleted; one version's content read on an existing
  variant). A variant is its document — no `source/main` is served — so the
  row lists no `read`, `source` or `update`. No cloud row: not measured.
- **2026-12-29 — `IAtcCheckCatalogue<TFormTemplate, TCheckDefaults>`**
  (`runtime/`): `readFormTemplate` (`…/checkvariants/formtemplate`, every check
  a variant can hold, `Accept: application/xml`) and
  `readCheckDefaults(checkName)` (`?test=<check>`, one check's default
  parameter values, a JSON document), each with `IAdtAnalyseOptions`.
- Typechecks: `checkVariant.ts` (the config, the eight slots, the document
  write, the row, the catalogue); the tables' projections, the recorded rows
  and the main types name the new code. README "ATC check variants and the
  check catalogue". `tools/interfaces-adt/package-map.json` names
  `ICheckVariantConfig`, `ICheckVariantResults` and `IAtcCheckCatalogue`.

## [34.11.0] - 2026-12-25

### Added

- **2026-12-25 — `IAdobeFormConfig.abapLanguageVersion`
  (`'standard' | 'cloudDevelopment'`, optional)**: the ABAP language version
  `create` sends as `adtcore:abapLanguageVersion`. Non-breaking.

## [34.10.0] - 2026-12-24

### Breaking

- **2026-12-24 — Widened unions and a wider result set for Adobe forms.**
  `AdtOperation` gains `'readSchema'`; the on-premise row lists `update`, so
  `AdtTypeCodeWith<'onprem', 'update'>` gains `'SFPF/5F'` and
  `AdtApiWith<'onprem', 'update'>` `'adobeForm'`; `IAdobeFormResults`
  requires two new slots, `updated` and `schema`.
  - **Breaking for an exhaustive consumer and for a hand-built result set.**
    **Migration:** add a case or a key for `'readSchema'` (and for
    `'SFPF/5F'` / `'adobeForm'` where the union is the `update` one), and add
    `updated` and `schema` to an `IAdobeFormResults` built by hand.
- **2026-12-24 — One more required Adobe form slot and widened unions for
  its object metadata write.** The on-premise row lists `updateMetadata`, so
  `AdtTypeCodeWith<'onprem', 'updateMetadata'>` gains `'SFPF/5F'` and
  `AdtApiWith<'onprem', 'updateMetadata'>` `'adobeForm'`; `IAdobeFormResults`
  requires `metadataUpdated`.
  - **Breaking for an exhaustive consumer and for a hand-built result set.**
    **Migration:** add a case for `'SFPF/5F'` / `'adobeForm'` where the union
    is the `updateMetadata` one, and add `metadataUpdated` to an
    `IAdobeFormResults` built by hand.

### Added

- **2026-12-24 — `readLayout` and `readSchema` take a model version.**
  `version?: Exclude<AdtReadVersion, 'workingArea'>` on both members'
  options, the name and type of the other version reads (`workingArea` is
  not measured for the actions and not offered); absent, each sends what it
  sent before — `inactive` for the layout, `active` for the schema — so no
  existing call changes. Measured on premise on an active form: `active`
  answers the active layout; `inactive` with no inactive version, `422`
  "The model could not be retrieved from the database".
- **2026-12-24 — An Adobe form's object metadata write.** The on-premise row
  lists `updateMetadata`: `IAdtMetadataUpdatable` over `IAdobeFormConfig`
  with `source` required — one `PUT` of the `blue:blueSource` document to the
  form's own address under the caller's lock. The result slot is
  `metadataUpdated`. It is what replacing the layout of an active form
  needs; `IAdtLayoutUpdatable`'s comment states SAP's behaviour, measured on
  premise: `lock` → `updateMetadata` → `updateLayout` → `unlock` →
  `activate` replaces it; uploaded straight onto the active form, `422`
  `BLUE_AFF_MESSAGES` `000` "The model could not be retrieved from the
  database"; after a source write instead, the upload answers `200` and
  writes nothing, and the activation answers `E SWB_TOOL(004)` "Please
  upload layout and click Save/Check".

- **2026-12-24 — An Adobe form's source write.** The on-premise row lists
  `update`: `IAdtUpdatable` over `IAdobeFormConfig` with `source` required —
  one `PUT` of `source/main` under the caller's lock, the form's JSON
  (abap-file-formats `sfpf`) as given. It is the write that names the form's
  data provider: `generalInformation.dataprovider`, all lowercase (SAP's
  transformation skips `dataProvider` without a word, the `PUT` still
  answers `200`, and the activation is then refused "Data Provider is
  empty"). SAP's behaviour, measured: each write empties the form's
  generated data context until the next activation. The result slot is
  `updated`.
- **2026-12-24 — `IAdtSchemaReadable`** (`readSchema`, the ADT action
  `downloadxsd`): an Adobe form's data schema (the XSD), with `headers` and
  `IAdtLayoutModel.modelSource` required; its `version` option (below) is
  the `model_version`, `active` when absent, the measured one.
  In `AdtOperation` it is `readSchema`; the result slot is `schema`.
  Measured on premise on a form whose data provider was set, with a layout,
  activated: the answer carried a `schema` element naming the provider's
  entity. What it answers for a form never activated is not measured.
- Both measured on S/4HANA 2025 (2026-12-24), on `$TMP` forms with a `$TMP`
  data provider, activated and deleted. `IAdobeFormConfig`'s and
  `IAdtLayoutModel`'s comments say so; `tools/interfaces-adt/package-map.json`
  names `IAdtSchemaReadable`.

## [34.9.0] - 2026-12-24

Adobe forms (`SFPF/5F`) on premise, for the ADT form objects of
`@mcp-abap-adt/adt-clients` (2026-12-24). A new API name, two new operations,
their atoms, the config, the results and the on-premise row.

### Breaking

- **Widened unions.** `AdtApiName` gains `'adobeForm'`, `AdtOperation`
  `'readLayout'` and `'updateLayout'`, `AdtTypeCode` `'SFPF/5F'`,
  `AdtObjectKind` `'adobe_form'` and `AdtMainType` `'SFPF'`; so do the unions
  derived from the on-premise table (`AdtApi<'onprem'>`,
  `AdtTypeCodeOf<'onprem'>`, `AdtSourceTypeCode`, `AdtApiWith<'onprem', …>`,
  …). A minor release, as with the other widened unions of 34.x.
  - **Breaking for an exhaustive consumer.** A `Record` over one of these, or
    an exhaustive switch, stops compiling. **Migration:** add a key or a case
    for each new member.
  - **Also widened, on `'onprem'` only:** `AdtWhereUsedCode<'onprem'>` (and
    `IAdtWhereUsedParamsOf<'onprem'>`), `AdtGroupDeletionCode<'onprem'>` and
    `AdtGroupActivationCode<'onprem'>` include `'SFPF/5F'`. A form's where-used
    and group deletion are not measured; its activation is. An implementer of
    `IAdtTypedWhereUsed<'onprem'>` handles `SFPF/5F` in `getWhereUsed` and
    `getWhereUsedScope` (checked bivariantly, so an implementation of the
    earlier set still compiles).

**Note.** The two modern tables no longer list the same codes: the row is on
premise only, so `AdtApi<'onprem'>` has `'adobeForm'` and `AdtApi<'cloud'>` has
not. `AdtCodeOf<AdtModernVariant>` (the codes both list) and the default
helpers over it are unchanged and exclude `'SFPF/5F'`; a caller that sends a
form names `'onprem'`. Absent from the cloud table here means not measured,
not refused.

### Added

- **`adobeForm`** in `AdtApiName`, with `IAdobeFormConfig` (`adobeFormName`,
  `packageName`, `description`, `transportRequest`, `masterLanguage`) and
  `IAdobeFormResults` (`validation`, `created`, `metadata`, `source`, `layout`,
  `layoutUpdated`, `activation`, `deletion`).
- **The layout atoms.** `IAdtLayoutReadable` (`readLayout`, the ADT action
  `download`) and `IAdtLayoutUpdatable` (`updateLayout`, the action `upload`,
  `layout` and `lockHandle` required), both taking `headers` and
  `IAdtLayoutModel.modelSource` — the form's `source/main` as the caller read
  it, which each action's body carries as its model instance. In `AdtOperation`
  they are `readLayout` and `updateLayout`. The handle on `updateLayout` is
  part of a uniform write contract, by the owner's decision: whether ADT
  enforces the lock on `upload` is not measured (in earlier research it was
  accepted with no lock), and an implementation that finds no lock needed may
  make its `lock` and `unlock` no-ops. The layout is sent as its UTF-8
  bytes, neither parsed nor transcoded: its XML declaration must say UTF-8,
  or name no encoding.
- **The row.** `ADT_TYPES_ONPREM.adobeForm` (`SFPF/5F`, collection
  `/sap/bc/adt/formobjects/sfpf5f`, `nameMaxLength` 30): `validate`, `create`,
  `read`, `source`, `readMetadata`, `lock`, `unlock`, `readLayout`,
  `updateLayout`, `activate`, `delete`, each measured served on S/4HANA 2025
  (2026-12-24, one form created in `$TMP` and deleted). Activation of a form
  without a data provider answered `activationExecuted="false"` with
  `SWB_TOOL(004)` "Data Provider is empty"; the delete, under a lock, answered
  `200` with an empty body. A write of the source is not measured, so `update`
  is not listed. ABAP cloud lists the collection in its discovery and is not
  measured, so `ADT_TYPES_CLOUD` has no row; 7.40's discovery has no such
  collection. Open, not part of the contract: what `upload` does with a stale
  `modelSource`, and the model version (the measured actions name
  `model_version=inactive`; the atoms take none).

### Changed

- **Developed in the mcp-abap-adt-clients repository.** From 34.9.0 on, the
  package lives in `packages/interfaces-adt` of
  [mcp-abap-adt-clients](https://github.com/fr0ster/mcp-abap-adt-clients),
  beside `@mcp-abap-adt/adt-clients`. It moved with its git history. The
  package is still published on its own, under the same name. The move itself
  changes nothing for a consumer (the Adobe form additions above are this
  release's own changes): no symbol, no dependency, no `engines` floor (`node >=18.0.0`;
  the importer of a contracts package sets their own floor).
  - Issues and pull requests go to that repository. `repository`,
    `homepage` and `bugs` in `package.json` point there.
  - Its tags are `interfaces-adt-v<version>` there.
  - Its guards moved with it to `tools/interfaces-adt/`: placement against
    the map, the import graph, the error union, and an install of the packed
    tarball.

## [34.8.0] - 2026-12-22

### Breaking

- **Widened union.** `AdtWhereUsedCode<V>` gains `'MSAG/NN'` on every variant,
  and so do `IAdtWhereUsedParamsOf<V>['object_type']` and
  `IAdtWhereUsedScopeParamsOf<V>['object_type']`. A minor release, as with the
  other widened unions of 34.x.
  - **Breaking for an exhaustive consumer.** A
    `Record<AdtWhereUsedCode<…>, …>` or an exhaustive switch over it stops
    compiling, and so does a callback typed with the earlier code set where a
    `(code: AdtWhereUsedCode<…>) => …` is expected (`strictFunctionTypes`).
    **Migration:** add a key or a case for `'MSAG/NN'`, and widen the
    callback's parameter to `AdtWhereUsedCode<…>`.
  - **An implementer of `IAdtTypedWhereUsed`.** TypeScript checks its methods
    bivariantly, so an implementation declaring the earlier code set still
    compiles while callers may now pass `{ object_name: 'FE|752',
    object_type: 'MSAG/NN' }`. **Migration:** handle `MSAG/NN` in both
    `getWhereUsed` and `getWhereUsedScope`.

### Added

- **A message of a message class is a where-used code (`MSAG/NN`).** SAP serves
  ADT where-used for a single message: `/sap/bc/adt/messageclass/fe/messages/752`
  answered `200` with three results, scope `globalType` `MSAG/NN` (measured on
  premise; 7.40 and ABAP cloud not measured). `AdtWhereUsedCode<V>`
  no longer excludes it, so `IAdtWhereUsedParamsOf<V>`,
  `IAdtWhereUsedScopeParamsOf<V>` and `IAdtTypedWhereUsed` take
  `{ object_name: '<class>|<number>', object_type: 'MSAG/NN' }`
  (`FE|752`). A function include (`FUGR/I`) and a class's text elements
  (`CLAS/OCX`) stay excluded. No code, API or kind is new; see Breaking for
  an exhaustive consumer and an implementer.

## [34.7.0] - 2026-12-14

### Added

- **`versions` on the SAP_BASIS 7.40 rows of `PROG/I` and `FUGR/F`.** A
  program include's and a function group's version feed answered, and the
  entry content read answered, as on premise (measured on SAP_BASIS 7.40
  SP04, 2026-12-14, one object of each with a history):

  | code | feed | the entry content read |
  |---|---|---|
  | `PROG/I` | `/sap/bc/adt/programs/includes/{name}/source/main/versions`: `200`, an Atom feed | `200 text/plain` |
  | `FUGR/F` | `/sap/bc/adt/functions/groups/{name}/source/main/versions`: `200`, an Atom feed (`…/svim/versions` answered `404`) | `200 text/plain` |

  On the same system `/sap/bc/adt/ddic/domains/mandt/versions` and
  `/sap/bc/adt/ddic/dataelements/mandt/versions` answered `404`, and so did
  `/sap/bc/adt/businessservices/bindings/x/versions` (whether a binding `x`
  exists there was not checked). Separately, the 7.40 table has no domain,
  data element or service binding API; nothing is added for them. ABAP
  cloud is still not measured and lists `versions` for neither code.
  The 7.40 table now agrees with the on-premise one on `versions` for these
  two codes; the recorded tables and the doc comments that said "on premise
  only" for them say "on premise and on 7.40 SP04".

  **Migration.** Code that maps `AdtTypeCodeWith<'basis740', 'versions'>` or
  `AdtApiWith<'basis740', 'versions'>` (or a union derived from them)
  exhaustively sees `'PROG/I'` and `'FUGR/F'` (`'include'`,
  `'functionGroup'`) and adds a key or a case for each; an exhaustive switch
  or map over the operations of the 7.40 `PROG/I` or `FUGR/F` row
  (`typeof ADT_TYPES_BASIS_740.include.codes['PROG/I']['operations'][number]`,
  `typeof ADT_TYPES_BASIS_740.functionGroup.codes['FUGR/F']['operations'][number]`,
  or a union derived from the rows) adds a case for `'versions'`. The slots
  `IIncludeResults.versions` / `versionSource` and
  `IFunctionGroupResults.versions` / `versionSource` (34.5.0) are unchanged:
  a 7.40 implementation that serves the versions requires them in its own
  set, as an on-premise one does. Strictly by SemVer a widened union breaks
  such a map; it is released as a minor, as 34.5.0 and 34.2.0 were: an
  operation listed for an existing code; no code, API or kind is new. Types
  and documentation, no logic.

## [34.6.0] - 2026-12-14

### Added

- **`versionList`, a version feed whose content is refused, on the on-premise
  rows of `DOMA/DD` and `DTEL/DE`.** A domain's and a data element's feed
  answers, and an entry's content does not (measured on premise, SAP_BASIS
  816, 2026-12-14, one object of each with 27 revisions):

  | code | feed | an entry's content |
  |---|---|---|
  | `DOMA/DD` | `/sap/bc/adt/ddic/domains/{name}/versions` | `403` `ExceptionActionNotSupported`, as for a data element |
  | `DTEL/DE` | `/sap/bc/adt/ddic/dataelements/{name}/versions` | `403` `ExceptionActionNotSupported`, "Request version for DTEL is not supported" (BLUE_SDK_MSGS 041), for every `Accept` and every revision tried |

  `AdtOperation` gains `'versionList'`: `getVersions` alone. `versions` stays
  the pair, `getVersions` and `getVersionSource`, so listing it on the two
  codes would say SAP serves a content it refuses; a code lists one of the two,
  never both (a typecheck holds every table to it). ABAP cloud and SAP_BASIS
  7.40 are not measured and list none.
- **`IAdtVersionListable<TConfig, TVersions, TRequired>`**: the capability
  atom of `versionList`, `getVersions` alone — the same member, same overloads,
  that `IAdtVersionable` declares beside `getVersionSource`, declared again
  rather than inherited (decision 23). An implementation of a domain or a data
  element declares it; one of a type that lists `versions` keeps
  `IAdtVersionable`.
- **`versions` on `IDomainResults` and `IDataElementResults`**: the reading
  of `getVersions`, optional (`?: IResultStrategy<unknown>`) as in 34.5.0, so
  a results set written before is still one; an implementation that serves the
  list requires it in its own set (`Required<Pick<…, 'versions'>>`). There is
  no `versionSource` slot: there is no content to read.

  **Migration.** An exhaustive switch or map over `AdtOperation` — or over
  the operations of the on-premise `DOMA/DD` or `DTEL/DE` row
  (`typeof ADT_TYPES_ONPREM.domain.codes['DOMA/DD']['operations'][number]`,
  or a union derived from the rows) — adds a case for `'versionList'`, and an exhaustive map over `keyof IDomainResults` or
  `keyof IDataElementResults` adds `'versions'` (or keeps its own key set with
  `Exclude<keyof …, 'versions'>`). Code that finds the versioned types from
  `AdtTypeCodeWith<'onprem', 'versions'>` (or `AdtApiWith`) does not see the
  domain and the data element there; asking for the list alone, it reads
  `AdtTypeCodeWith<'onprem', 'versions'> | AdtTypeCodeWith<'onprem',
  'versionList'>`. Strictly by SemVer a widened union breaks such a switch;
  it is released as a minor, as 34.5.0 and 34.2.0 were: no code, API or kind is
  new. Types and documentation, no logic.

### Fixed

- **A service binding's version content: the keys are `formatVersion`,
  `header`, `bindingType`, `bindingTypeCategory` and `services`** (measured
  on premise, 2026-12-14). 34.5.0 named them `formatVersion`, `header` and
  `binding` — in its entry below, in `IServiceResults.versionSource` and in the
  on-premise table's documentation; the two documentation comments and the
  README now name the measured keys. Documentation only.

## [34.5.0] - 2026-12-14

### Added

- **`versions` on the on-premise rows of `PROG/I`, `FUGR/F` and `SRVB/SVB`.**
  A program include, a function group and a service binding serve a version
  feed, and each entry's content reads (measured on premise, SAP_BASIS 816,
  2026-12-14, one object of each with a history):

  | code | feed | an entry's content |
  |---|---|---|
  | `PROG/I` | `/sap/bc/adt/programs/includes/{name}/source/main/versions` | `200 text/plain` |
  | `FUGR/F` | `/sap/bc/adt/functions/groups/{name}/source/main/versions` (`…/{name}/versions` is `404`) | `200 text/plain`, the function pool's main source |
  | `SRVB/SVB` | `/sap/bc/adt/businessservices/bindings/{name}/versions` | `200 application/json`: `formatVersion`, `header`, `binding` |

  ABAP cloud and SAP_BASIS 7.40 are not measured and list none. Code that maps
  `AdtTypeCodeWith<'onprem', 'versions'>` or `AdtApiWith<'onprem', 'versions'>`
  (or a union derived from them) exhaustively sees the three codes and their
  APIs `include`, `functionGroup` and `serviceBinding`: such a map stops
  compiling until it adds them. **Migration:** add a key (or a case) for
  `'PROG/I'`, `'FUGR/F'` and `'SRVB/SVB'` (`'include'`, `'functionGroup'`,
  `'serviceBinding'`). Strictly by SemVer that is a break for such a map; it
  is released as a minor, as 34.2.0 was for `mainPrograms` on ABAP cloud: an
  operation listed for an existing code; no code, API or kind is new.
- **`versions` and `versionSource` on `IIncludeResults`, `IFunctionGroupResults`
  and `IServiceResults`**: the readings of `IAdtVersionable`'s `getVersions`
  and `getVersionSource`, as the other versioned types have them. Optional
  (`?: IResultStrategy<unknown>`, as `IUtilResults.objectOutline`), so a
  results set written before is still one; an implementation that serves the
  versions requires them in its own set
  (`Required<Pick<…, 'versions' | 'versionSource'>>`, whose two strategies
  are then callable as typed).
  `IServiceResults.versionSource` says the content is JSON, and
  `IAdtVersionable.getVersionSource`'s documentation says a version's content
  comes in the media type the `contentUri` resource answers in — for a
  binding JSON, while its own document is XML. Types and documentation, no
  logic.

## [34.4.0] - 2026-12-05

### Added

- **`AdtUpdateOptionKey` gains `'originalLanguage'`** (`'source' | 'originalLanguage'`):
  the object's original language, sent as the write's `sap-language`; two ASCII
  letters, from the object's metadata. `AdtRequiredUpdateOptions<'originalLanguage'>`
  is `{ originalLanguage: string }`. Code that switches exhaustively over
  `AdtUpdateOptionKey` sees the new member.
- **`IAdtTableSettingsUpdatable<TMetadataUpdated, V, TRequiredOptions>`**: a new
  third type parameter, `TRequiredOptions extends AdtUpdateOptionKey = never`,
  whose `AdtRequiredUpdateOptions` are intersected into `updateMetadata`'s
  options, as `IAdtMetadataUpdatable` already does. The default `never` requires
  nothing, so every existing use compiles unchanged. Types and documentation,
  no logic.

## [34.3.0] - 2026-12-04

### Added

- **`IGetSqlQueryParams.lineBreak`: the SQL line break** (mcp-abap-adt#363).
  `lineBreak?: SqlLineBreak | undefined`, `SqlLineBreak = 'crlf' | 'lf'` (exported),
  is the line break written between the statement's lines — every line break in
  the statement and every one the 255-column wrap inserts. Not given = `'crlf'`:
  SAP_BASIS 751 ends a line of the statement only at CRLF; newer releases treat
  CR, LF and CRLF alike. Addition only; types and documentation, no logic.

### Changed

- **`IReadOptions.ifNoneMatch`'s doc lists the function module and a function group's includes**
  among the reads SAP answers `304` (measured on premise and in the cloud, 2026-12-01).
  Documentation only; no type changes. (2026-12-02)

## [34.2.1] - 2026-12-01

### Added

- **The conditional read: `ifNoneMatch` and `notModified`** (for mcp-abap-adt's
  partial-read buffer). `ifNoneMatch?: string | undefined` joins the options of
  `IAdtReadable.read`, of `IAdtMetadataReadable.readMetadata` and `IReadOptions`:
  the `ETag` of an answer the caller holds, sent as `If-None-Match`. SAP answers
  `304` with no body when what it holds still carries that `ETag`, and the whole
  answer otherwise. `notModified?: true | undefined` joins `IAdtResult`: present
  only when the read was sent with `ifNoneMatch` and SAP answered `304`; its
  `value` is then the member's reading of an empty body and the caller keeps
  what it holds. A read sent without `ifNoneMatch` never carries it. Additions
  only; types and documentation, no logic.

  Measured on premise and in the cloud:

  | Read | Answer to `If-None-Match: <its ETag>` |
  | --- | --- |
  | a program's source | `304`, no body |
  | a program include's source | `304`, no body |
  | an interface's source | `304`, no body |
  | a function group's source | `304`, no body |
  | a class's local includes (definitions, implementations, macros, test classes) | `304`, no body |
  | a class's own source (`source/main`) | `200` with the whole body: always in the cloud, on premise for some classes |
  | a class's metadata (`/oo/classes/<name>`) | `304` on both; its `ETag` ends with the `ETag` of the class's source |

## [34.2.0] - 2026-11-29

### Added

- **`mainPrograms` on the ABAP cloud table's `PROG/I` row** (for mcp-abap-adt
  `GetMainPrograms` on cloud). Measured on the ABAP cloud trial: a delivered
  include's `GET …/programs/includes/<include>/mainprograms` (`Accept:
  application/vnd.sap.adt.programs.includes.mainprograms+xml`) answers 200 and
  names its main program. Delivered programs and includes exist on ABAP cloud
  and are readable; only creating them is not. 25.0.1 left the operation off
  that row as unmeasured.

## [34.1.0] - 2026-11-29

### Added

- **`IAdtNavigationTargetOptions.source`** (for mcp-abap-adt #401): the source of
  the include the `uri` names, sent as the navigation request's
  `text/plain; charset=utf-8` body. Measured on premise: with it, a local
  class's outline link navigates to `CLASS … DEFINITION`; without it, to
  `CLASS … IMPLEMENTATION`. Optional; an implementation that does not send it
  keeps today's request.

## [34.0.0] - 2026-11-28

The outline and navigation atoms (for mcp-abap-adt #401), type groups (`TYPE/DG`,
for adt-clients #305), the support-read contracts (for mcp-abap-adt #404: the
application job definitions, the ABAP keyword documentation, and three API
names with their rows), and the C7 split (adt-clients 49): new API names, their
config and results, new atoms, the rows, and the table-settings patch contract
removed. Breaking for an exhaustive consumer and for a caller of
`patchMetadata`; see Breaking, Removed and Migration below.

### Breaking

- **Widened unions.** `AdtApiName` gains `'typeGroup'`, `AdtTypeCode` gains
  `'TYPE/DG'`, `AdtObjectKind` gains `'type_group'`, and so do the unions
  derived from the tables (`AdtApi`, `AdtTypeCodeOf`, `AdtTypeCodeWith`,
  `AdtSourceTypeCode`, `AdtMainType` with `'TYPE'`, …). An exhaustive switch or
  a map keyed by one of them stops compiling. **Migration:** add a case (or a
  key) for `typeGroup` / `'TYPE/DG'` / `'type_group'` / `'TYPE'`.
- **Widened unions, the support reads.** `AdtApiName` gains `'applicationLog'`, `'applicationJobCatalog'` and
  `'applicationJobTemplate'`, `AdtTypeCode` gains `'APLO/TYP'`, `'SAJC'` and `'SAJT'`,
  `AdtObjectKind` gains `'application_log'`, `'application_job_catalog'` and
  `'application_job_template'`, and so do the unions derived from the tables (`AdtApi`,
  `AdtTypeCodeOf`, `AdtTypeCodeWith`, `AdtSourceTypeCode`, `AdtMainType` with `'APLO'`, `'SAJC'`
  and `'SAJT'`, …). An exhaustive switch or a map keyed by one of them stops compiling.
  **Migration:** add a case (or a key) for each.

### Added

- **`IAdtObjectOutlineReadable<TOutline>`** — `getObjectOutline(objectType, objectName, options)`,
  one `GET <object uri>/objectstructure`, with `AdtOutlineCode` (`CLAS/OC`, `INTF/OI`, `PROG/P`,
  `PROG/I`, `FUGR/F`) and `IAdtObjectOutlineOptions` (`version`, `accept`). adt-clients'
  `AdtUtils.getObjectOutline` had no atom until now.
- **`IAdtNavigationTargetReadable<TTarget>`** — `getNavigationTarget(uri, options)`, one
  `POST /sap/bc/adt/navigation/target`, with `IAdtNavigationTargetOptions` (the discovery
  template's `filter` and `fullname`, and `accept`). It resolves an outline's name fragment to
  its start (fr0ster/mcp-abap-adt#401).
- **`IUtilResults.objectOutline`** and **`IUtilResults.navigationTarget`**, both optional, so a
  result set written before them still is one.
- **`typeGroup`** in `AdtApiName`, with `ITypeGroupConfig` and
  `ITypeGroupResults` (`validation`, `created`, `metadata`, `source`,
  `updated`, `activation`, `deletion`, `versions`, `versionSource`).
- **`IAdtLockedDeletable`**: a `delete` under the caller's lock
  (`IAdtLockedWrite`), with no deletion check beside it — a type group is
  deleted by lock, `DELETE ?lockHandle`, unlock.
- **The rows.** `ADT_TYPES_ONPREM.typeGroup` (`TYPE/DG`, `nameMaxLength` 5):
  `validate`, `create`, `read`, `source`, `readMetadata`, `update`, `lock`,
  `unlock`, `activate`, `versions`, `delete`, each measured served on S/4HANA
  2025. `ADT_TYPES_CLOUD.typeGroup`: `validate`, `read`, `source`,
  `readMetadata`, `versions` — the create answered `403` `S_DEVELOP`, an
  authorization refusal that decides nothing, so no write is listed.
- **`IApplicationJobCatalog<TObject, TSource>`** and **`IApplicationJobTemplate<TObject, TSource>`**
  (`runtime/IApplicationJob.ts`) — the definition reads of an application job catalog (`SAJC`)
  and template (`SAJT`): `getObject(name, options)` (the ADT object document) and
  `getSource(name, options)` (`/source/main`), one `GET` each, with `IGetApplicationJobOptions`
  (`version`, `accept`). Definitions, not job runs or job logs.
- **`IAbapKeywordDocumentation<TQuery, TTopic, TPosition>`** (`runtime/IAbapKeywordDocumentation.ts`)
  — the ABAP keyword documentation, `/sap/bc/adt/docu/abap/langu`, one member per form:
  `query` (`query=`), `topic` (`object=`, the form the documentation's own links use; no
  discovery template announces it) and `position` (`uri=`), each with `language`, `version` and
  `format` sent as given, and `IKeywordDocumentationOptions` (`accept`). No value of `version`
  or `format` is fixed: what a `version` selects is unverified.
- **`accept`** on `IGetApplicationLogObjectOptions` and `IGetApplicationLogSourceOptions`: the
  Accept of that one request.
- **The support-read rows.** `applicationLog` (`APLO/TYP`, `nameMaxLength` 20), `applicationJobCatalog`
  (`SAJC`, 40) and `applicationJobTemplate` (`SAJT`, 40) in `ADT_TYPES_ONPREM` and
  `ADT_TYPES_CLOUD`, each `source` and `readMetadata` only, from the recorded typestructure of
  both releases (`OBJNAME_MAXLENGTH`). The recorded 7.40 typestructure lists none of them, so
  `ADT_TYPES_BASIS_740` has no row.

One member, one endpoint, one request (adt-clients 49.0.0, C7): the table
settings patch that read and wrote in one member is gone, and no activation
member reads the inactive list any more. A major: four exported types are
removed.

### Removed

- **`IAdtTableSettingsPatchable`** (`patchMetadata`), with
  **`ITableSettingsPatchConfig`**, **`IAdtTableSettingsPatchHeaders`** and
  **`IAdtTableSettingsPatchOptions`** (decision 53, superseding decision 51).
  `ITableSettingsChangesOf<V>`, `ITableSettingsChanges` and
  `TABLE_SETTINGS_MEDIA_TYPE` stay.

### Changed

- **`IAdtAnalyseContext.activation`** is filled by no member: the caller that
  read the inactive list after an activation hands it to its `analyse`
  itself. The type is unchanged; its documentation, the
  `IAdtObjectActivation` JSDoc and the README's "Activation" say so.

### Migration

- A `patchMetadata` call is three calls under the settings' lock:
  `readMetadata` of the working area (`version: 'inactive'`) with its ETag,
  an overlay of the changes on what was read (adt-clients 49.0.0:
  `patchTableSettings`, no request), and `updateMetadata` of the whole
  document with `ifMatch` set to the read's ETag, its `Content-Type` without a
  charset. A read without an ETag means no write.
- An implementation of `IAdtTableSettingsPatchable` drops `patchMetadata`.
- A reading that relied on `context.activation` from a member gets it from its
  own caller, who reads `GET /sap/bc/adt/activation/inactiveobjects` after a
  checklist that does not state its outcome.

## [33.0.0] - 2026-11-27

A field the create's request always reads is required in the config, so a
create without it no longer compiles where it failed at run time in the
implementation (adt-clients #304). A major: seven config types and the
service binding's change.

### Changed

- **`description` is required** on `IBehaviorDefinitionConfig`,
  `IFunctionGroupConfig`, `IFunctionModuleConfig`, `IInterfaceConfig`,
  `IMetadataExtensionConfig` and `IStructureConfig`: their creates send it, and
  an absent one was a `TypeError` in the implementation's request builder.
- **`IServiceBindingConfig` requires `description`, `serviceName`,
  `serviceDefinitionName`, `serviceVersion` and `bindingVariant`**, the fields
  the binding's create reads.
- A member that only addresses the object still takes the name alone:
  `AdtObjectIdentity` leaves a field it does not name optional. That field is
  `?: string` now, not `?: string | undefined`, so under
  `exactOptionalPropertyTypes` an explicit `undefined` for it is refused
  (TS2375); leave the key out.
- `IEnhancementConfig.enhancementType` was required already. Whether a member
  that addresses an enhancement names its type is the implementer's
  `TRequired` (adt-clients 48.0.0 names it on `readMetadata`, whose Accept is
  the type's).

### Fixed

- **The `IAnalyse` example in `IAdtObject` compiles.** It read
  `answer.getError().t100` directly, which stopped compiling in 32.0.0 when the
  generic answer became `E | IAdtError`; it narrows with `'t100' in failure`
  first. Pinned by `docExamples33.ts`. The README's examples already narrowed.

### Checks

- `requiredCreateFields33.ts`: a create without each field is refused, on both
  the plain and the generic (`analyse`) overload; the eleven assertions of the
  new fields were unused against 32.0.0 (the enhancement's type was already
  required there, and its assertion already held), and each field made
  optional again turns its own check red.
- `explicitUndefined.ts` no longer lists the required fields.

## [32.0.0] - 2026-11-27

The contracts say what their implementations need, so an implementation needs
no cast (adt-clients #304), and every member sends one request: "one endpoint,
one method" (C7). A major: atoms take a required type parameter, a write needs
the caller's lock handle, a generic answer widens, a message's lock chain
becomes the caller's, and two deprecated abapGit members leave.

### Changed

- **`AdtObjectIdentity<TConfig, TRequired>` requires what addresses the
  object.** `TRequired` replaces `TParent` and has no default: the object's own
  name, its parent where it has one, and a field the member sends. A required
  key is taken with `undefined` excluded (`source?: string | undefined` becomes
  `source: string`). Before, the identity defaulted to `Partial<TConfig>`, so a
  member could be called without the name it sends, and an implementation cast
  it to `string`.
- **Every identifying atom takes `TRequired`**: `IAdtReadable`,
  `IAdtMetadataReadable`, `IAdtEnhancementHost`, `IAdtIncludeEnhancementHost`,
  `IAdtMainProgramsReadable`, `IAdtDeletable`, `IAdtValidatable`,
  `IAdtCheckable`, `IAdtActivatable`, `IAdtLockable`, `IAdtVersionable` and
  `IAdtTransportAware`. `IAdtDeletable` is now `<TConfig, TDeleted, TRequired,
  TChecked = string>`.
- **The write atoms take the identity, and the caller's lock handle.**
  `IAdtUpdatable<TConfig, TUpdated, TRequired, TRequiredOptions = never>` and
  `IAdtMetadataUpdatable` likewise. Both require `lockHandle`
  (`IAdtLockedWrite`): a member never locks or unlocks for itself, so lock,
  write and unlock are three calls the caller makes. `TRequiredOptions`
  (`AdtUpdateOptionKey`: `'source'`) makes `source` a required string where the
  member sends one (`AdtRequiredUpdateOptions`); a write from a typed config
  names nothing.
- **The feature toggle's members** (`switchOn`, `switchOff`,
  `getRuntimeState`, `checkState`, `readSource`) take
  `AdtObjectIdentity<IFeatureToggleConfig, 'featureToggleName'>`, on both
  overloads.
- **The eight transport operations** (`removeObject`, `addObject`,
  `createTask`, `readActionLog`, `readObjects`, `changeTaskType`,
  `sortAndCompress`, `moveObjects`) take the generic/plain overload pair. A
  call naming `E` passes `analyse`; before, one defaulted `E` let it pass none.
- **A generic answer is `IAdtResponse<T, E | IAdtError>`**, on every generic
  overload (178, checked by `tools/check-error-union.js`: the union, the required
  `analyse` and a plain twin per signature) (`E | IAbapGitStructuredError` for the abapGit facts). With
  `analyse` given, the library still answers its own error in three cases: no
  answer came back and `analyse` cleared the verdict; a chain step answered
  without a strategy; a member a system does not serve refused without a
  request. The plain overloads are unchanged.

### Added

- `AdtUpdateOptionKey`, `AdtRequiredUpdateOptions`, `IAdtLockedWrite` and
  `IAdtLockFreeWrite`.
- **`IAdtLockFreeUpdatable` and `IAdtLockFreeMetadataUpdatable`**, the write
  atoms for a write that takes no lock — a service binding's publication job
  and a transport request's document. Their options refuse a `lockHandle`.
- **A message class message's members, one request each:**
  `IAdtMessageClassMessageLockable` (`lockMessage`, `lockClassForMessage`,
  `unlockMessages`) and `IAdtMessageClassMessageUpdatable` (`update`, one PUT
  of the class document with `classDocument`, `classLockHandle` and
  `messageLockHandle`; an upsert requires `msgtext`, and `removeMessage: true`
  removes the message from the document), with
  `IMessageClassMessageUpdateOptions`, `IMessageClassMessageUpsert`,
  `IMessageClassMessageRemoval`, `MessageClassMessageAddress` and
  `MessageClassMessageUpsertKeys`. The variant tables list `lockMessage`,
  `lockClassForMessage`, `update` and `unlockMessages` for `MSAG/NN` in place
  of `create` and `delete`, and `AdtOperation` gains the three lock
  operations.
- `tools/check-error-union.js` (`npm run check:errors`, in `check` and CI):
  every generic member answers the library's error and has its plain
  overload.

### Removed

- **`IAdtAbapGitClient.link` and `checkExternalRepo`, the
  `remoteUser`/`remotePassword` forms** deprecated since 30.2.0, with
  `IAbapGitLinkArgs`, `IAbapGitExternalRepoCredentials` and the client's fourth
  type parameter, `TExternalRepo`. `IAdtAbapGitLinkNewForm` and
  `IAdtAbapGitCheckExternalRepoNewForm` remain.

### Migration

- **Implementers** name the keys on every atom (`IAdtReadable<IProgramConfig,
  T, 'programName'>`) and, on the write atoms, `'source'` where the member
  sends one (`IAdtUpdatable<IProgramConfig, T, 'programName', 'source'>`). A
  write that takes no lock moves to `IAdtLockFreeUpdatable` or
  `IAdtLockFreeMetadataUpdatable` (the binding's publication keeps
  `IServiceBindingPublicationConfig` as its config).
- **Callers of a write** pass the `lockHandle` their `lock` answered, and
  unlock afterwards. A message class message's `create`, `update` and
  `delete` become the caller's composition: `lockMessage` and
  `lockClassForMessage` on a stateful session, read the class's working area,
  `update` on a stateless session with both handles (`removeMessage: true` to
  delete), then the class's `unlock` and `unlockMessages` on the stateful
  session. The library used to treat a 403 on `lockMessage` as "no message
  lock" and a 403 on `lockClassForMessage` as "take the plain class lock", and
  it did not tell those from another user's lock; the README's recipe says what
  that means for a caller, and how to give the locks up on every way out.
  Code that names `AdtApiWith<V, 'create'>` or `'delete'` no longer finds
  `messageClassMessage` there.
  A method that still takes `Partial<TConfig>` keeps compiling, but only a
  method typed with the identity reads the keys as `string`.
- **Callers** pass every key and option an atom requires. A call without the
  object's name, or without a required `source` or `lockHandle`, no longer
  compiles.
- **Generic callers** narrow the error (`'mine' in error`) or type the answer
  `IAdtResponse<T, E | IAdtError>`.
- **abapGit**: call the new forms of `link` and `checkExternalRepo` with
  `credentials: IAbapGitCredentials | null`, and give `IAdtAbapGitClient` three
  type parameters.
- The README's "Migrating to 32.0.0" lists the same steps per atom.

## [31.0.0] - 2026-11-22

`ISystemMessages` loses the member SAP never served. A major, since a member
and a type parameter leave an exported interface.

### Removed

- **`ISystemMessages.getById` and the `TMessage` type parameter.** SAP's
  handler serves the system messages collection only:
  `CL_STSK_ADT_RES_APP` routes `/sap/bc/adt/runtime/systemmessages` to
  `CL_STSK_ADT_RES_SYSTEM_MESSAGE->get_feed` and registers no per-message
  resource, the same on premise and in the cloud (read 2026-11-22). A call to
  `/systemmessages/<id>` therefore never answered a message.
  `ISystemMessages<TList, TMessage>` is now `ISystemMessages<TList>`.

### Migration

- **Types.** Replace `ISystemMessages<TList, TMessage>` with
  `ISystemMessages<TList>`.
- **Implementers.** Remove `getById` from every class or object literal typed
  as `ISystemMessages`.
- **Callers of `getById`.** Call `list()`, check its response as any other
  `IAdtResponse`, and find the message in the implementation's result by its
  id. In SAP's feed the entry's id reads `uuid:<id>`. The feed holds only the
  messages the system is showing now, so a message that has expired is absent:
  treat "not found" as an answer, not an error.

## [30.2.0] - 2026-11-21

The abapGit contracts: key-based members and the facts forms of `link` and
`checkExternalRepo`. Additions only, plus `credentials?: never` on the legacy
options. One edge case that compiled before no longer compiles; it is stated
under Changed.

### Added

- **`IAbapGitCredentials`** (`{ readonly user; readonly password }`): a remote
  repository's credential, given as `options.credentials` on the new forms and
  never as an argument.
- **The facts exchange.** `IAbapGitFactsResponse<F>` (`status`, `facts`),
  `IAbapGitErrorFacts` (`status`, `messageClass?`, `messageNumber?`,
  `gitHttpStatus?`), `IAbapGitStructuredError` (an `IAdtError` with `facts`,
  `response?: undefined`, `request?: { method; path }` and a `message` that is one of
  `ABAPGIT_ERROR_MESSAGES`),
  `IAbapGitFactsResultStrategy<T, F>` and `IAbapGitFactsAnalyse<F, E>`. A new
  form's result strategy and analyser are given the facts, never the wire
  document, so an `IResultStrategy` or an `IAnalyse` does not fit either of
  them.
- **`ABAPGIT_ERROR_MESSAGES`**, a constant: one fixed sentence per case of a
  facts error (`refused`, `refusedWithMessage`, `gitHostRefused`,
  `noResponse`, `unreadableAnswer`, `judgedByAnalyser`), with
  `AbapGitErrorCase` (its keys) and `AbapGitErrorMessage` (its sentences).
  `IAbapGitStructuredError.message` is an `AbapGitErrorMessage`, so SAP's text
  or any other string does not compile into it. Implementations build their
  messages from this list.
- **The options.** `IAbapGitFactsOptions<F, E>` (`analyse?`, `credentials?`),
  `IAbapGitNewFormOptions<F, E>` (`credentials: IAbapGitCredentials | null`,
  required, where `null` means an anonymous call) and `IAbapGitHeaderOptions`
  (`headers`, required). `IAbapGitQuietOptions`, for `listReposQuiet`, takes no
  credential (`credentials?: never`). None of them extends `IAdtAnalyseOptions`.
- **The args.** `IAbapGitRepoKeyArgs`, `IAbapGitLinkNewArgs` (`branchName`
  required, `folderLogic?`, `remoteUser?: never`, `remotePassword?: never`),
  `IAbapGitExternalRepoArgs`, `IAbapGitPullRepoArgs` (`branchName` required,
  `selection?`), `IAbapGitPullSelection` and `IAbapGitModifiedObject`,
  `IAbapGitRunLogArgs`, `IAbapGitStagedObject` and `IAbapGitStagedFile`,
  `IAbapGitCommit` (text, author and committer, all required),
  `IAbapGitPushArgs`, `IAbapGitFileArgs` (`version: 'local' | 'remote'`),
  `IAbapGitBranchInfoArgs` and `IAbapGitSwitchBranchArgs` (`create` required).
- **One atom per member**, each generic over its slot's result `T` and its
  route's facts `F` separately, with two facts-typed overloads (the caller's
  error subtype `E`, or the default `IAbapGitStructuredError`, which keeps
  `.facts`) and no wire-typed one: `IAdtAbapGitListReposQuiet`,
  `IAdtAbapGitLinkNewForm`, `IAdtAbapGitCheckExternalRepoNewForm`,
  `IAdtAbapGitPullRepo`, `IAdtAbapGitPullRepoInDialog`,
  `IAdtAbapGitBranchInfo`, `IAdtAbapGitModifiedObjects`, `IAdtAbapGitStatus`,
  `IAdtAbapGitStaging`, `IAdtAbapGitCheckRepo`, `IAdtAbapGitRunLog`,
  `IAdtAbapGitPush`, `IAdtAbapGitFile` and `IAdtAbapGitSwitchBranch`.
  `pullRepo`, `pullRepoInDialog`, `getBranchInfo` and both new forms require
  `headers`. `IAbapGitStructuredError` carries no `rfc`, `adtType`, `namespace` or
  `code` (each `?: never`): the RFC SDK's `key` is free text, `adtType` and
  `namespace` are read out of SAP's document, and `code` is an open string,
  so none of them is a kept fact.

### Changed

- **The legacy members are deprecated.** `getErrorLog` is deprecated in favour
  of `getRunLog`, `pull` in favour of `pullRepo`, and the
  `remoteUser`/`remotePassword` forms of `link` and `checkExternalRepo` in
  favour of their new forms. Their signatures, wire-typed callbacks and result
  types stay as they were.
- **`credentials?: never` on the legacy options.** The options of every
  overload of `link`, `pull` and `checkExternalRepo` in `IAdtAbapGitClient` are
  intersected with `{ readonly credentials?: never }`, so a legacy call and a
  new form can never be mixed. **One edge case no longer compiles:** an
  options *variable* with an extra, undeclared `credentials` property. A
  variable is not checked for excess properties, so this compiled against
  30.1.x. It is now refused, or, when its value is an `IAbapGitCredentials` or
  `null` and the args fit, it selects the new form, which has a different
  result type. This is a minor release because `credentials` was never a
  declared field. Every other call that compiled before still compiles
  (`src/__typechecks__/abapGitLegacyCalls.ts`).

## [30.1.1] - 2026-11-20

Documentation only, no type change.

### Changed

- **The cloud `isWritableByAMDP` documents its activation rule.** `true` is
  accepted by the settings PUT, but activating the table then requires
  buffering `N`, logging off and no replacement object; otherwise activation
  answers with message DT 771 "AMDP writes to table &1 not possible (&2)".
  Code (cloud): `RADTTCHK` FORM `chk_writable_amdp_usage` establishes all
  three conditions. Measured (cloud, adt-clients live runs on 2026-11-19):
  the PUT with the flag on was accepted, and activation answered HTTP 200
  with DT 771 in two separate runs, once with "(Logging activated)" and once
  with "(Buffering allowed)"; the replacement-object case is Code only. On
  premise (Code): message class DT has no 771, and `RADTTCHK` holds no AMDP
  check.

## [30.1.0] - 2026-11-19

A design fix, released as a minor: the contract kept a field read-only that
the cloud writes. What it changes for a consumer is listed under Changed.

### Fixed

- **A cloud settings write carries `isWritableByAMDP`; an on-premise one
  refuses it.** The cloud's `CL_TABT_WB_PERSIST->move_adt_to_ddv` writes
  `allowed_for_amdp_write` from the document (Code, cloud), and a PUT that
  leaves the element out reset it to `false` (measured on the cloud,
  2026-11-19: written `true`, read back `true`; a later PUT without it, read
  back `false`). 30.0.0 refused the field on a write, so every cloud write
  through the contract reset it. Neither the on-premise transformation nor
  its `move_adt_to_ddv` maps it (Code, on premise). The write is now typed by
  the system kind: `ITableSettingsByVariant`, `ITableSettingsOf<V>`
  (`'cloud'` requires the flag, `'onprem'` refuses it),
  `ITableSettingsReadOf<V>`, and `ITableSettingsUpdateConfig<V>` /
  `IAdtTableSettingsUpdatable<T, V>` with `V` defaulting to either newer
  system.
- **The translation's words say what was measured.** An element written
  with an attribute missing is refused (400 `00/001` with an `XML_PATH`
  property), an absent element is accepted (200); measured on both, Code
  `SDDIC_ADT_TTAB` (`tt:cond`) on both. SAP stores `value` alone
  (`move_adt_to_ddv`, Code on both). The contract keeps the element required.
  29.0.0 said all four attributes
  are required; measured: an absent element is accepted, an incomplete one is
  refused. The description is required on both systems (SWB_TOOL 019, now
  measured on the cloud too).

### Added

- **`IAdtTableSettingsPatchable<T, V>.patchMetadata`** (decision 51): under
  the caller's lock, read the working area with its ETag, overlay the
  changes, write the whole document with `If-Match` — SAP resets every
  setting a write leaves out (Code on both, measured on both).
  `ITableSettingsChangesOf<V>` / `ITableSettingsChanges`: at least one
  setting (`{}`, `{ buffering: {} }`, `{ translation: {} }` do not compile);
  `ITableBufferingChange` (`areaKeyFields` only with type `G` or with the
  type kept — SAP writes it only for `G`, Code on both); `ITableTranslationChange`
  (`value` alone — the one attribute SAP stores); `isWritableByAMDP` on the
  cloud only; no explicit `undefined` under `exactOptionalPropertyTypes`.
  `ITableSettingsPatchConfig<V>`, `IAdtTableSettingsPatchOptions`
  (`lockHandle` required, no `source`, no `ifMatch`) and
  `IAdtTableSettingsPatchHeaders` (`accept` the literal
  `TABLE_SETTINGS_MEDIA_TYPE`, no `contentType`: the implementation sends the
  guarded PUT without a charset). A patch refuses an `areaKeyFields` change
  whose resulting type is not `G`, before any PUT (SAP keeps the count only
  for `G`, Code on both).
- README and doc comment: "What the types cannot see" — a widened variant
  or extra keys carried through a variable, union or spread pass the static
  rules; `patchMetadata` writes back what it read.
- README: judge a table's activation by its messages. With a stored data
  class SAP does not know (`ZZNOP`), activating the table answered
  `activationExecuted="true"` with type-`E` messages — on the cloud "Value
  in field Data Class; value ZZNOP not permitted" (`DT(609)`), on premise
  "Activation was cancelled." and "Value in field Data Class (value ZZNOP
  not permitted)" — and the table stayed inactive (measured on both). The
  ETag claims say what was measured (a fresh ETag: no charset `200`, a
  charset `412`; a stale ETag never measured).

### Changed

- **What a consumer of 30.0.0 meets:**
  - `ITableSettingsUpdateConfig` and `IAdtTableSettingsUpdatable` take a
    variant `V` (default either newer system). With the default, a value of
    either kind compiles, so every value that compiled against 30.0.0 still
    does; with `'cloud'` a write without `isWritableByAMDP` no longer
    compiles — the point of the fix.
  - **Source break: the default write type's `isWritableByAMDP` widened
    from `?: never`.** Code typed for 30.0.0 that relies on it being
    `undefined` — an `updateMetadata` implementation declaring
    `config: { settings: ITableSettings & { isWritableByAMDP?: never } }`, or
    a helper taking 30.0.0's `ITableSettingsUpdateConfig['settings']` and
    passing it on as such — gets `TS2322` when handed the 30.1.0 default
    type. What to do: take `ITableSettingsOf<V>` (or
    `ITableSettingsUpdateConfig<V>`) for the variant served, and on the cloud
    write the flag as given.
  - `ITableSettings` is unchanged; an exhaustive map over the keys of the
    settings a cloud write carries (`keyof ITableSettingsOf<'cloud'>`) has
    the new key `isWritableByAMDP`.

## [30.0.0] - 2026-11-19

### Breaking

- **`AdtApiName`, `AdtTypeCode`, `AdtObjectKind`, `CodesOfMain<'PROG'>`,
  `CodesOfMain<'CLAS'>` and the unions derived from the on-premise and cloud
  tables gain members** — `textElements`, `PROG/PX`, `CLAS/OCX` and
  `text_elements` (below); and so do the utility, group activation and
  where-used codes drawn from them (`AdtUtilityCode`,
  `AdtGroupActivationCode`, `AdtWhereUsedCode`, …, listed under Migration).
  A union that widens breaks an exhaustive map over it, so this is a major.

### Migration

- **Every union that widens**, found by a compile-time probe of each export
  of 29.0.0 against 30.0.0 (every variant `onprem`, `cloud`, `basis740` and
  `'onprem' | 'cloud'`; every operation). No union of `basis740` widened; its
  where-used parameters tighten as every variant's do (below).
  - The API names: `AdtApiName`, `keyof AdtApiTable<R>`, `AdtApi<V>`, and
    `AdtApiWith<V, Op>` / `AdtApiWithIn<T, Op>` for `Op` among `read`,
    `update`, `lock`, `unlock` — gain `textElements`; and with `AdtApiName`
    every `parent` that names an API: `IAdtCodeFacts<R>['parent']`,
    `IAdtCodelessApiEntry<R>['parent']`, and so `AdtApiEntry<R>['parent']`
    (`IAdtCodedApiEntry<R>`'s codes carry it).
  - The codes: `AdtTypeCode`, `AdtTypeCodeOf<V>`, `AdtCodeOf<V>`,
    `AdtCodeOfIn<Tables, V>`, and `AdtTypeCodeWith<V, Op>`, `AdtCodeWith<V, Op>`,
    `AdtCodeWithIn<Tables, V, Op>` for the same four operations — gain
    `'PROG/PX'` and `'CLAS/OCX'`; `CodesOfMain<'PROG'>` gains `'PROG/PX'` and
    `CodesOfMain<'CLAS'>` gains `'CLAS/OCX'`.
  - The kinds: `AdtObjectKind` gains `'text_elements'`.
  - The utility codes: `AdtUtilityCode` gains both codes, and
    `AdtUtilityCodeWith<V, 'groupActivation'>` gains them through the utility
    tables (`IAdtUtilityCodeTables`); so do `AdtGroupActivationCode<V>` and
    `IAdtGroupActivationReference<V>['type']` — what `activateObjects` and the
    typed `activateObjectsGroup` take.
  - Where-used, per code as measured: `AdtWhereUsedCode<V>`, so
    `IAdtWhereUsedParamsOf<V>['object_type']` and
    `IAdtWhereUsedScopeParamsOf<V>['object_type']`, gain `'PROG/PX'` on
    `onprem`, `cloud` and the default `'onprem' | 'cloud'`, as the untyped
    `IGetWhereUsedParams['object_type']` and
    `IGetWhereUsedScopeParams['object_type']` do. `CLAS/OCX` is in none of
    them: the systems measured serve no where-used for it.
  - **`PROG/PX` names its container in a where-used.** `IGetWhereUsedParams`
    and `IGetWhereUsedScopeParams` (and so `IAdtWhereUsedParamsOf<V>` /
    `IAdtWhereUsedScopeParamsOf<V>`) are type aliases now, not interfaces:
    with `object_type: 'PROG/PX'` they require `container: 'program' |
    'functionGroup'` (`TextElementsWhereUsedContainer`), which decides the
    address (`/sap/bc/adt/textelements/programs/{name}` or
    `…/functiongroups/{name}`), and every other code refuses a `container`.
    What a consumer does:
    - a literal with another code compiles as before;
    - a value whose `object_type` is a variable of the whole union (it may be
      `PROG/PX`) needs the `container` when it is `PROG/PX` — narrow the code
      first, or build the `PROG/PX` case apart;
    - `interface X extends IGetWhereUsedParams` (the default, a union) no
      longer compiles (`TS2312`), nor does a generic
      `interface X<C extends …> extends IGetWhereUsedParams<C>` (the type is
      a conditional over `C`): use a type alias with `&`
      (`type X<C extends …> = IGetWhereUsedParams<C> & { … }`), or extend a
      single code's params (`IGetWhereUsedParams<'PROG/P'>` still does);
    - a builder typed by the union — `(code: AdtWhereUsedCode<V>):
      IAdtWhereUsedParamsOf<V> => ({ object_name, object_type: code })`,
      generic in `V` or for one variant — no longer compiles (`TS2322`): the
      code may be `PROG/PX`, which needs its `container`. Generic in `V`,
      exclude it from the input (`code: Exclude<AdtWhereUsedCode<V>,
      'PROG/PX'>`) — branching on `code === 'PROG/PX'` still fails there
      (`TS2322`), since the code stays generic. For one variant the branch
      compiles too (`code === 'PROG/PX' ? { …, container } : { … }`);
    - a value of another code that carries a `container` of its own — say
      `{ object_type: 'PROG/P', container: string }` built for a consumer's
      own use — no longer passes as where-used parameters, on every variant
      `basis740` included (whose where-used has no `PROG/PX` at all): drop
      the field before passing it (`const { container, ...params } = value`);
    - `object_type` and `container` are `readonly`, like the text elements'
      `objectKind` and `part`: code that assigns them on a built value builds
      a new one instead (`{ ...params, object_type: … }`, the container
      stated with it).
  - **An explicit type argument that no longer fits.** `IGetWhereUsedParams`
    and `IGetWhereUsedScopeParams` constrain `C` to every code but
    `CLAS/OCX`, so `IGetWhereUsedParams<AdtTypeCode>` and
    `IGetWhereUsedScopeParams<AdtTypeCode>` (or with `| AdtGroupOnlyCode`)
    stop compiling with `TS2344`: `AdtTypeCode` now holds `CLAS/OCX`. Drop
    the argument and use the default (every code where-used is asked of),
    use the variant's `IAdtWhereUsedParamsOf<V>` /
    `IAdtWhereUsedScopeParamsOf<V>`, or pass
    `Exclude<AdtTypeCode, 'CLAS/OCX'>`. These two are the only exported
    generics where a type argument valid on 29.0.0 is refused on 30.0.0 —
    found by instantiating every exported generic with its 29.0.0
    constraints under 30.0.0's names (generics whose constraint names a
    sibling parameter, such as `AdtCodeOfIn<Tables, V>`, take the caller's
    own tables and were not instantiated).
  - References and answers: `IObjectReference['type']` (default
    `AdtTypeCode`), `IAdtCodedReference<AdtTypeCode>['type']` and
    `IAdtCodedReference<AdtCodeOf<V>>['type']`, and the known-code branch of
    `IAdtAnsweredObject['type']` gain both codes.
  - The tables themselves: `IAdtTypeTables` (a `textElements` entry on
    `onprem` and `cloud`) and `IAdtUtilityCodeTables` (two codes on each).
- **What a consumer does.** A map keyed by any of these
  (`{ [C in AdtTypeCode]: … }`, `Record<AdtObjectKind, …>`, …) adds the new
  keys; a `switch` that relies on exhaustiveness over one (a `never` check in
  its `default`) adds the cases — `textElements` / `'text_elements'` for an
  API or a kind, `'PROG/PX'` and `'CLAS/OCX'` for a code, which is a program's
  or a class's text elements, addressed under `/sap/bc/adt/textelements/…`.
  A consumer that maps a code to an address or a reader handles them, or
  refuses them, there. A consumer reading an `IAdtAnsweredObject` gets
  either code as `type`, typed, where 29.0.0 carried it as `unknownType`, the
  text as it came. Nothing that only passes values through changes.
  The main types (`AdtMainType`) are unchanged: `PROG` and `CLAS` were there.

### Added

- **Text elements, as a contract of their own**
  (`src/adt/IAdtTextElements.ts`): the text symbols, selection texts and
  list and column headings of a program, a class or a function group. SAP
  keeps them at `/sap/bc/adt/textelements/{programs|classes|functiongroups}/{name}`,
  one part per sub-resource (`…/source/{symbols|selections|headings}`, media
  type `application/vnd.sap.adt.textelements.{part}.v1`), under their own
  lock (class `TEXT`); read and written on premise and on the cloud,
  2026-11-19, for a program and a class. They are not part of
  `IProgramConfig` or `IClassConfig`.
  - `TEXT_ELEMENTS_OBJECT_KINDS` (`program`, `class`, `functionGroup`) and
    `TEXT_ELEMENTS_PARTS` (`symbols`, `selections`, `headings`), with
    `TextElementsObjectKind` and `TextElementsPart`;
    `ITextElementsPartsByKind` / `TextElementsPartOf<K>`: a class has text
    symbols only (SAP's handler, Code).
  - `ITextElementsConfig` (`objectKind`, `objectName`, `transportRequest?`):
    what the lock takes, through `IAdtLockable` with both fields required.
  - `ITextElementsPartConfig`: the object and a part it has — what a read
    takes. `TextElementsReadVersion` is `AdtReadVersion` — `active`,
    `inactive` or `workingArea`, every value SAP's handler maps (Eclipse
    sends `workingArea`); absent, SAP's working area.
  - The typed documents: `ITextSymbol` (`key`, `text`, `maxLength`),
    `ISelectionText` (`name`, `text`), `ITextHeadings` (`listHeader`,
    `columnHeader1`–`columnHeader4`, each required), and
    `TextElementsDocument`, the part with its list.
  - `ITextElementsUpdateConfig`: the object and one whole part. **A write
    replaces the part**: an entry the list leaves out is deleted (measured),
    so create, change and delete are one write.
  - `IAdtTextElementsReadable<TSource>`: `read(config, version?, options?)`,
    `IAdtTextElementsReadOptions` (`analyse`, `timeout`).
    `IAdtTextElementsUpdatable<TUpdated>`: `update(config, options)`, one PUT,
    its body built from the config (decision 50);
    `IAdtTextElementsUpdateOptions` is `IAdtUpdateOptions` with `source?:
    never` and `lockHandle` required, in both overloads.
  - `ITextElementsResults`: `source` and `updated`.
  - No activation member: a write lands inactive, and one activation request
    naming the object and `/sap/bc/adt/textelements/{kind}/{name}` activates
    both (measured); the object's reference alone does not. `PROG/PX` and
    `CLAS/OCX` are in `ADT_UTILITY_CODES_ONPREM` and `ADT_UTILITY_CODES_CLOUD`
    with `groupActivation` (as `DEVC/K` is), so the typed `activateObjects`
    and `activateObjectsGroup` take the text elements' reference —
    `{ name, type: 'PROG/PX', uri: '/sap/bc/adt/textelements/programs/{name}' }`
    — beside the object's. Measured on premise for a program and on the cloud
    for a class; each other pairing is `measured: false`.
  - Where-used follows SAP, per code (measured read-only, 2026-11-19; Code:
    `CL_RIS_ADT_RES_REFERENCES`, which refuses no type and answers `200` with
    "Where-Used List is not supported for &1" and no result where it serves
    none): `PROG/PX` is served on premise — the scope offers `PROG/P` and
    `PROG/PS` — and on the cloud (a delivered program's, `RSPARAM`), and a
    function group's text elements resolve to it; `CLAS/OCX` was not served
    on the on-premise and cloud systems measured ("… not supported for Text
    Element: Class."; the answer depends on the system's RIS metadata), so
    `AdtWhereUsedCode` and the untyped where-used parameters leave it out.
    All of them stay in the group activation.
  - A `PROG/PX` where-used names its `container` (`'program'` or
    `'functionGroup'`, `TextElementsWhereUsedContainer`, required), which
    decides the address — a program's and a function group's text elements
    are both `PROG/PX` and both served (measured), and the table keeps one
    collection per code. No other code takes a `container`.
  - A function group's text elements are typed `PROG/PX` under their own URI
    (`/sap/bc/adt/textelements/functiongroups/{group}`): beside `FUGR/F`, or
    alone, that reference activates them (measured on premise; the name may
    be `{GROUP}` or `SAPL{GROUP}`, the URI decides). `FUGR/PX` — only the
    properties document's `adtcore:type` — is no code of the tables.
  - The key limits, measured on premise and in SAP's handlers, as constants
    for a caller (no check here): `TEXT_SYMBOL_KEY_MAX_LENGTH` (3 accepted,
    `0#1` and `AB1` included; 4 refused `406` `SEDX_ADT/106`; shorter not
    measured),
    `SELECTION_TEXT_NAME_MAX_LENGTH` (8; `406` `SEDX_ADT/102`), and the
    closed heading keys `TEXT_HEADING_KEYS` / `TextHeadingKey` (any other
    `406` `SEDX_ADT/101`). An unknown selection name is stored, not checked
    against the selection screen (measured).
  - Headings: a heading sent empty or left out is deleted, and a read lists
    all five (measured). `?version=` is case-insensitive, and an unknown or
    empty value answers the working area (measured on premise); on the cloud
    every value is accepted and none distinguished (no inactive version
    existed, measured read-only).
  - `ITextElementsConfig`, `ITextElementsPartConfig` and
    `ITextElementsUpdateConfig` keep `objectKind` (and `part`) `readonly`: a
    built config cannot be re-kinded.
  - `ISelectionText.ddicReference` (required): the `@DDICReference` line,
    a text that is the dictionary field's label — SAP answers the label and
    replaces any text a write sends (measured). `SELECTION_TEXT_MAX_LENGTH`
    is 30: a longer text refuses the whole write, `406` `SEDX_ADT/110`
    (measured); documented, not checked.
  - `TextElementsReadVersion` is measured on premise: absent, `inactive` and
    `workingArea` answer the working area, `active` the last activated
    version.
    `IAdtTextElementsReadOptions` refuses `source`, `lockHandle` and
    `ifMatch` (`?: never`).
  - The original language only: SAP ignores the logon language for these
    (measured); there is no language field.
- **`textElements` in `ADT_TYPES_ONPREM` and `ADT_TYPES_CLOUD`**: kind
  `text_elements`, collection `/sap/bc/adt/textelements`, codes `PROG/PX`
  (collection `…/programs`) and `CLAS/OCX` (`…/classes`) — parent none and
  names up to 30, as each `typestructure` lists them — with `read`, `update`,
  `lock` and `unlock`. No function group code: no release's `typestructure`
  lists one. A function group's text elements are measured on premise
  (`…/functiongroups/{group}`, the plain name; the properties name them
  `FUGR/PX`, the inactive list `PROG/PX` `SAPL{GROUP}`; the group's and the
  text elements' URIs activate together). SAP_BASIS 7.40's discovery has no
  `/textelements` collection, so `ADT_TYPES_BASIS_740` has no entry.

## [29.0.0] - 2026-11-19

### Breaking

- **`ITableSettings.translation` is `ITableTranslation`**, the
  `ts:translation` element's four attributes — `value` (`UEBERSETZ`),
  `isVisible`, `isEditable` and `granularity` — where 28.0.0 typed it as the
  `ts:value` string. SAP's transformation (`SDDIC_ADT_TTAB`) requires all four
  on a PUT: a write carrying `ts:value` alone was refused, 400 `00/001` "The
  system expected the attribute '{http://www.sap.com/dictionary/table/settings}isVisible'"
  on premise and "The attribute '…isVisible' was expected" on the cloud
  (measured 2026-11-19). The read type (`ITableSettingsRead`) and the
  full-replacement write (`ITableSettingsUpdateConfig.settings`) both carry it.

### Migration

- A settings value built for 28.0.0 changes `translation: '<value>'` to
  `translation: { value, isVisible, isEditable, granularity }`, each taken from
  what the read answered (the systems read answered `value: ''`,
  `isVisible: false`, `isEditable: false`, `granularity: '2'`).

### Added

- `ITableTranslation`, exported.

## [28.0.0] - 2026-11-19

### Breaking

- **`AdtApiName`, `AdtTypeCode`, `AdtObjectKind`, `CodesOfMain<'TABL'>` and
  the unions derived from the on-premise and cloud tables gain a member** —
  `tableSettings`, `TABL/DTT` and `table_settings` (below).
  A union that widens breaks an exhaustive map over it, so this is a major.

### Migration

- An exhaustive map over `AdtApiName` (`{ [A in AdtApiName]: … }`) adds
  `tableSettings`; one over `AdtTypeCode` or `CodesOfMain<'TABL'>` adds
  `'TABL/DTT'`; one over `AdtObjectKind` adds `'table_settings'`. The same
  holds for every union derived from the tables for the on-premise and cloud
  variants: `AdtApi<V>`, `AdtTypeCodeOf<V>`, `AdtCodeOf<V>`, and the
  projections by operation — `AdtApiWith<V, Op>`, `AdtTypeCodeWith<V, Op>`,
  `AdtCodeWith<V, Op>`, `AdtApiWithIn<T, Op>` — wherever `Op` is among
  `readMetadata`, `updateMetadata`, `lock` and `unlock`. A map keyed by any of
  them, or a `switch` relying on exhaustiveness over one, adds the member.

### Added

- **A table's technical settings, as a contract of their own**
  (`src/adt/IAdtTableSettings.ts`). SAP keeps them at
  `/sap/bc/adt/ddic/db/settings/{name}` (`TABL/DTT`, content type
  `application/vnd.sap.adt.table.settings.v2+xml`), with their own ETag and
  their own lock (ESDICT `TABT`); read on premise and on the cloud,
  2026-11-19. They are not part of `ITableConfig` or `ITableResults`.
  - `ITableSettingsConfig` (`tableName`, `transportRequest?`): what reading
    and locking take.
  - `ITableSettingsUpdateConfig`: the identity, `description` (required — SAP
    refuses a write without it, 400 SWB_TOOL 019, measured on premise only)
    and `settings: ITableSettings`.
  - `ITableSettings`: **an update replaces every setting: read, change, write
    back.** SAP's PUT writes the whole DD09L row and resets a field the
    document leaves out, so every field the document carries is required:
    `dataClassCategory`, `sizeCategory`, `buffering` (`ITableBuffering`:
    `allowed`, `type`, `areaKeyFields`), `storageType`, `sharingType`,
    `loadUnit`, `translation`, `loggingEnabled`. A write refuses
    `isWritableByAMDP`.
  - `ITableSettingsRead`: the settings as a read answers them, with the
    optional `isWritableByAMDP` — returned by cloud; not written by this
    contract (unmeasured; the on-premise transformation does not define it).
  - The codes are strings, since a system may define its own (customer data
    classes `USER`, `USER1`, …). The known values are constants for
    discovery, not limits: `TABLE_DATA_CLASSES` / `KnownTableDataClass` — the
    data class value help's six on S/4HANA 2025, measured;
    `TABLE_SIZE_CATEGORIES` (`'0'`–`'9'`), `TABLE_BUFFERING_ALLOWED` (`N`,
    `X`, `A`) and `TABLE_BUFFERING_TYPES` (`P`, `G`, `X`), with their
    `Known…` types — SAP's standard domain values, not measured.
  - `IAdtTableSettingsUpdatable<TMetadataUpdated>`: `updateMetadata(config,
    options)`, one PUT, its body built from the config (decision 49).
    `IAdtTableSettingsUpdateOptions` is `IAdtUpdateOptions` with `source?:
    never` and `lockHandle` required, in both overloads. Reading is
    `IAdtMetadataReadable`, the lock `IAdtLockable`.
  - `ITableSettingsResults`: `metadata` and `metadataUpdated`.
- **`tableSettings` in `ADT_TYPES_ONPREM` and `ADT_TYPES_CLOUD`**: kind
  `table_settings`, collection `/sap/bc/adt/ddic/db/settings`, code `TABL/DTT`
  (parent none, as `typestructure` lists it; names up to 16, the table's),
  with `readMetadata`, `updateMetadata`, `lock` and `unlock`. No `activate`:
  activating the table activates its settings — measured with the table's
  reference (`TABL/DT`) alone; `TABL/DTT` alone was never activated.
  SAP_BASIS 7.40's discovery has no such collection, so `ADT_TYPES_BASIS_740`
  has no entry.

## [27.4.0] - 2026-11-12

### Changed

- **An optional field takes `undefined`.** Under `exactOptionalPropertyTypes` a
  field declared `name?: T` refuses an explicit `undefined`, so a caller holding
  a possibly absent value had to leave the key out by hand. To these contracts
  an absent field and an `undefined` one mean the same, and each optional field
  of the following is now declared `?: T | undefined` (nested literals
  included):
  - the configs the object members take — every exported `…Config`
    (`IAdtObjectConfig`, `IClassConfig` and its four local-part configs,
    `IInterfaceConfig`, `IProgramConfig`, `IIncludeConfig`, `IDdlConfig`,
    `IDomainConfig`, `IDataElementConfig`, `IStructureConfig`, `ITableConfig`,
    `ITableTypeConfig`, `IFunctionGroupConfig`, `IFunctionModuleConfig`,
    `IFunctionIncludeConfig`, `IPackageConfig`, `IMessageClassConfig`,
    `IMessageClassMessageConfig`, `IBehaviorDefinitionConfig`,
    `IBehaviorImplementationConfig`, `IMetadataExtensionConfig`,
    `IServiceDefinitionConfig`, `IServiceBindingConfig`,
    `IAccessControlConfig`, `IAppendStructureConfig`,
    `IAuthorizationFieldConfig`, `IEnhancementConfig`, `IFeatureToggleConfig`,
    `IScalarFunctionConfig`, `IScalarFunctionImplementationConfig`,
    `ITransformationConfig`, `ITransportConfig`, `IUnitTestConfig`,
    `ICdsUnitTestConfig`) — what `create`, `update`, `validate`,
    `updateMetadata`, `check` and the other members that take them receive;
  - `IAdtError` (`request`'s `method` and `url` too) and
    `IAdtOperationOptions`;
  - `IDebuggerIdentity`: `requestUser?: never | undefined` on the terminal
    mode;
  - the options of `getActivationRun` (`withLongPolling`) and
    `getVirtualFoldersContents` (`IGetVirtualFoldersContentsParams`);
  - the runtime readers' options declared here: `IFeedQueryOptions`,
    `IProfilerTraceHitListOptions`, `IProfilerTraceStatementsOptions`,
    `IProfilerTraceDbAccessesOptions`, `IClassUnitTestRunOptions` with
    `IUnitTestScope`, `IUnitTestResultOptions`;
  - `IAdtClientOptions` and `IAdtSystemContext`.

  It widens what a caller may pass, so every caller still compiles; a reader of
  these fields already handles their absence. An implementation that reads one
  of them and treats a present key as a value narrows first, as it did for an
  absent one. `src/__typechecks__/explicitUndefined.ts` passes `undefined` to
  each field.
- `@mcp-abap-adt/interfaces-adt-connection` is now `^5.0.0`, the release whose
  `makeAdtRequest` takes no type parameters. This package names
  `IAdtWireResponse` (unchanged) and no member of `IAbapConnection`, so nothing
  here changes with it; the range keeps one copy of the connection contract in
  a consumer that takes 5.0.0.

## [27.3.0] - 2026-11-12

### Added

- **`IAdtError.sessionError?: AdtSessionErrorCode | undefined`**: the
  connection's session error code an `origin: 'connection'` failure was thrown
  with (`ADT_SESSION_ERROR`: `ADT_NOT_CONNECTED`, `ADT_SESSION_REPLACED`,
  `ADT_RELEASE_PENDING`), so a consumer reads which session failure it was
  from the field, never from the message. Separate from `code`, the
  strategy's failure code.
- **`IAdtError.sessionLost?` and `IAdtResult.sessionLost?:
  AdtSessionLoss | undefined`**: the request the answer answers was answered
  with the SAP session replaced (the connection's `sessionLost`); the answer is
  SAP's, and the connection's session is gone with it. On the result it sits
  beside `value`, so it reaches the caller whatever result strategy made the
  value.
- Each optional, `| undefined`: an error or a result built for 27.2.0 still
  conforms.

### Changed

- **`ADT_CONNECTION_CAUSES` lists `EPIPE`** (appended; every other entry keeps
  its index): a write to a socket the server had reset, measured on an
  established connection in the mcp-abap-adt CI on macOS (85 of 500 runs on
  Node 22, 34 of 500 on Node 24). `AdtConnectionCause` gains it. Code that
  asserts the list's exact length or members sees eight entries.
- `@mcp-abap-adt/interfaces-adt-connection` is now `^4.2.0`, the release that
  declares `AdtSessionLoss`.

## [27.2.0] - 2026-11-12

### Added

- **`IAdtError.rfc?: IRfcErrorInfo | undefined`**: what the RFC SDK said
  when an `origin: 'connection'` failure was thrown by an RFC call carrying it
  (the connection's `rfc`: `key`, `group`, `code`, `codeString`), so a
  consumer reads, say, `RFC_CLOSED` from the field rather than the message.
  Optional: an error built for 27.1.0 still conforms.

### Changed

- `@mcp-abap-adt/interfaces-adt-connection` is now `^4.1.0`, the release that
  declares `IRfcErrorInfo`.

## [27.1.0] - 2026-11-10

### Added

- **`ADT_CONNECTION_CAUSES`** and its union **`AdtConnectionCause`**: the
  network codes a request may fail with when no connection carried it to an
  answer — `ECONNREFUSED`, `ECONNRESET`, `ENOTFOUND`, `EAI_AGAIN`,
  `ETIMEDOUT`, `EHOSTUNREACH`, `ENETUNREACH`. A closed list; no TLS codes,
  which are `interfaces-auth`'s and outside this package's dependencies.
- **`IAdtError.connectionCause?: AdtConnectionCause | undefined`**: the listed code an
  `origin: 'connection'` failure was thrown with, so a consumer can answer
  "no connection" without reading the message. Optional: an error built for
  27.0.0 still conforms.

## [27.0.0] - 2026-11-09

### Breaking

- **`IUtilResults` requires `objectActivation`**, the reading of
  `activateObjects` below. A result set built for 26.x stops compiling until
  it names one ([Migrating to 27.0.0](README.md#migrating-to-2700)).

### Added

- **`IAdtObjectActivation`**: `activateObjects(objects, preauditRequested,
  options)`, one `POST /sap/bc/adt/activation?method=activate` for several
  objects, answered in its body. It takes the references
  `activateObjectsGroup` takes (`IAdtGroupActivationReference<V>`), which
  sends them to `/activation/runs`; a system that does not offer
  `/activation/runs` in its discovery answers that `404` (SAP_BASIS 751,
  fr0ster/mcp-abap-adt#351), so the caller picks the member by discovery. Its
  own atom, beside `IAdtTypedGroupLifecycle`, so no composite changes.
- **`IAdtActivationOptions`**: `IAdtOperationOptions` with
  `preauditRequested`, taken by both overloads of `IAdtActivatable.activate`.
  On 751 the activation of one object with `preauditRequested=true` answered
  the objects still inactive (`ioc:inactiveObjects`) and activated nothing; the
  same request with `false` activated it (fr0ster/mcp-abap-adt#351). An
  implementation declaring `IAdtOperationOptions` still conforms.
- **`IAdtAnalyseContext`**, an optional third parameter of `IAnalyse`. Its
  `activation` carries the uris an activation named and the answer to one
  `GET /activation/inactiveobjects`, for an answer that does not tell by
  itself whether the objects were activated. A reading of two parameters is
  still an `IAnalyse`.

### Migrating to 27.0.0

A full `IUtilResults` names `objectActivation`. Nothing else changes for a
caller or an implementation; see the README.

## [26.1.0] - 2026-11-08

### Changed

- **`@mcp-abap-adt/interfaces-adt-connection` accepted as `^3.0.0 || ^4.0.0`.**
  4.0.0 lets `IAbapConnection.getBaseUrl()` answer `undefined` (an RFC
  connection has no HTTP origin). This package names `IAbapConnection` only in
  a comment, so none of its exported types reaches `getBaseUrl`, and every one
  type-checks the same under either major — a minor.

### Migrating to 26.1.0

Nothing to do.

## [26.0.0] - 2026-11-04

### Removed

- **`IClassConfig.abstract`** and **`IProgramConfig.programType`**. SAP ignores
  `class:abstract` and `program:programType` on create (measured on premise,
  2026-11-04: an abstract create gives a non-abstract class; every program type
  gives an executable program), so the contract no longer offers them. Set them
  afterwards. adt-clients 43.0.0 stopped sending both.

### Changed

- **`masterLanguage`** (every create config, `IAdtClientOptions`): the doc
  comments no longer promise an `EN` fallback. SAP takes a new object's original
  language from the request's logon language and ignores the body's attributes
  (measured on the cloud, 2026-11-04); with no language given, none is sent and
  SAP takes its logon language. adt-clients 43.0.0 sends the given language as
  `sap-language` with the attributes (fr0ster/mcp-abap-adt#348).

## [25.2.0] - 2026-11-03

### Added

- **`IAdtUpdateOptions`**: the options of `update` and `updateMetadata`, which
  were `IAdtOperationOptions`. They add `ifMatch`, the ETag a read answered
  for the document the write replaces, sent as `If-Match`. The system refuses
  the write with `412` `ExceptionPreconditionFailed` when the document changed
  since that read, comparing with its newest version, the inactive one when it
  exists. Its ETag has a resolution of one second. Measured on premise and on
  the cloud (2026-11-03), on a program's and a class's source and on a
  domain's metadata. A create and a read take no ETag; they keep their
  options. Additions only.

## [25.1.0] - 2026-11-03

### Added

- **`IAtcResultsReadable`**: the ATC results the system holds, each named by
  its Display ID, whoever ran them. `listResults(options)` answers the results
  for `IAtcResultListOptions`: `createdBy` (required, a user name or `*` for
  every user), `centralOnly`, `ageMin` and `ageMax` (days).
  `getResult(displayId)` answers one result with its objects and findings.
  Each has the `analyse` overload pair of `IAtcFindings`. SAP's URI templates
  also declare `activeResult`, `contactPerson`, `sysId` and
  `includeExemptedFindings`. None of them is offered: measured on premise and
  cloud (2026-11-02), `activeResult` answered only empty lists and changed
  nothing on one result, `includeExemptedFindings` changed nothing on a result
  without exemptions, and the other two were not measured. Additions only.

## [25.0.3] - 2026-11-02

### Fixed

- **`IAdtMainProgramsReadable`'s documentation.** 25.0.1 said every main
  program is a program (`PROG/P`) and is what the include's enhancement reads
  take as `context`. Measured on premise (2026-11-02): for an include of a
  function group the read answers the group (`FUGR/F`: `LSVIMTOP` answered
  `SVIM`), while the enhancement reads take the program name (`SAPLSVIM`). The
  comment now says so. No type changes.

## [25.0.2] - 2026-11-02

### Fixed

- **`IIncludeResults` has a required `mainPrograms` slot**, the result
  strategy of the include's `readMainPrograms`, which 25.0.1 added to the
  on-premise table without the slot an implementation types its answer with —
  as 23.0.1–23.0.4 paired each operation they listed with its slot. A results
  set built for `IIncludeResults` adds it.

## [25.0.1] - 2026-11-02

### Added

- **An include's main programs.** `IAdtMainProgramsReadable` (`readMainPrograms`)
  and the operation `mainPrograms` on the on-premise table's `PROG/I` row:
  `…/programs/includes/{name}/mainprograms` answers the programs that include
  the include — `adtcore:objectReferences`, one reference (uri, type `PROG/P`,
  name) per program, none for an include no program includes directly
  (measured on premise, 2026-11-02). Such a program is what the include's
  enhancement reads take as `context`. Not on the ABAP cloud table: unmeasured
  there. A `switch` exhaustive over `AdtOperation` handles `mainPrograms`.

## [25.0.0] - 2026-11-01

### Breaking

- **Every read contract takes the working area.** 24.1.0 widened
  `IReadOptions.version` only; the contracts a client implements still typed
  their version `'active' | 'inactive'`. Now `AdtReadVersion`
  (`'active' | 'inactive' | 'workingArea'`) everywhere a read names a version:
  `IAdtReadable.read`, `IAdtMetadataReadable.readMetadata`,
  `IAdtObjectAccess.readObjectSource` and `getObjectSourceUri`, and the
  feature toggle's source read. A caller passing `'active'` or `'inactive'`
  compiles as before. **Migrating:** an implementation of these contracts types
  its version parameter `AdtReadVersion` and passes `workingArea` to ADT's
  `?version=` as it passes the other two (TS2416 otherwise, shown by
  `__typechecks__/downstreamStillCompiles.ts`).
- **The application log's reads take the three versions only.**
  `IGetApplicationLogObjectOptions.version` and
  `IGetApplicationLogSourceOptions.version` were `string`; they are
  `AdtReadVersion`. Measured on S/4HANA 2025 (2026-11-01): the object and its
  `source/main` answer `200` to `active`, `inactive` and `workingArea`, and
  `400` to any other value. **Migrating:** pass one of the three; any other
  string no longer compiles (ADT refused it anyway).

## [24.1.0] - 2026-11-01

### Added

- **A read can ask for the working area.** `IReadOptions.version` is
  `AdtReadVersion` (exported): `'active' | 'inactive' | 'workingArea'`, the
  three values ADT's `?version=` takes (measured on S/4HANA 2025 for a table
  type's metadata, 2026-11-01: each answered `200`, any other value `400`). A
  consumer that passed `'active'` or `'inactive'` compiles as before.

## [24.0.2] - 2026-10-31

### Fixed

- **`ABAP_UNIT_RUN_TYPES['PROG/I']` is `'recorded'`.** A run naming a report's include by `PROG/I` ran the report's local test class held there, its failing test carrying its alert, as `PROG/P` does (measured on S/4HANA 2025, 2026-10-31). ABAP cloud cannot hold a report's include, so `'recorded'` now reads: measured on every release where such an object can be made, and the entry's comment says where one cannot. `AbapUnitRunObjectType` and every other entry are unchanged.

## [24.0.1] - 2026-10-30

### Fixed

- **A 7.40 search name says what it selects.** `IAdtMeasuredSearchType`
  requires `answered`: the codes of the hits the name's recorded quick search
  answered (`query=*`, `maxResults=200`, recorded 2026-10-30), as the newer
  releases' entries carry the `type` their list says. Every entry of
  `ADT_SEARCH_TYPES_BASIS_740` states it: `DEVC/K`, `CLAS/OC`, `INTF/OI`,
  `PROG/P`, `FUGR/F`, `FUGR/FF` (`FUNC`), `DDLS/DF`, `MSAG/N`, `TABL/DS` and
  `TABL/DT` (`TABL`), `ENHO/XH` and `FUGR/XH` (`ENHO`), `ENHS/XS`. A
  consumer's conformance check can now hold a recorded search against what
  its name selects, not only count its hits.

## [24.0.0] - 2026-10-29

### Breaking

- **The search filter takes the release's search names, not a code.**
  `ISearchObjectsParams.objectType` was `AdtTypeCode`; it is `AdtSearchType`,
  the names of the quick search's object types list. A code no longer
  compiles as a filter: on S/4HANA 2025 and ABAP cloud a code that is no
  list item's `type` selects as the text before its `/` (`ENHO/XHH` answers
  as `ENHO`, with other first hits under `maxResults`) and an unknown one
  answers nothing, silently (measured 2026-10-29).
- **`IAdtCodeFacts.main` is required.** Every code of a table checked against
  `AdtApiTable<R>` states its main type, and `AdtCheckedTable<T>` requires it
  to be its own key's (`AdtMainTypeOf`).

### Added

- **Main types.** Every code entry of `ADT_TYPES_ONPREM`, `ADT_TYPES_CLOUD`
  and `ADT_TYPES_BASIS_740` states its main type, the TADIR object type of
  `R3TR <type>`: `'ENHO/XHH': { main: 'ENHO', … }` — a missing or a wrong one
  does not compile, per key. **`AdtMainTypeOf<C>`**, **`AdtMainType`**,
  **`AdtMainTypeOfVariant<V>`** and **`CodesOfMain<M>`** (a code with no `/`,
  `AUTH`, is its own). A main type is not an address: every parameter that
  builds one keeps taking a code.
- **Search names.** `ADT_SEARCH_TYPES_ONPREM` (385 names) and
  `ADT_SEARCH_TYPES_CLOUD` (372), written from the recorded
  `/sap/bc/adt/repository/informationsystem/objecttypes` lists — each name
  with the code it selects (`type`: `STRU` → `TABL/DS`) or `group: true`
  (`ABAP_TEST_COCKPIT`); `ADT_SEARCH_TYPES_BASIS_740`, the eleven names
  measured to select on 7.40, which has no list (`404`) and answers its
  aliases (`STRU`, `DTAB`, `REPO`, `INCL`, `BADI`) and unknown names with no
  hits, silently. **`AdtSearchType`**, **`AdtSearchTypeOf<V>`**
  (intersecting), **`IAdtSearchObjectsParamsOf<V>`**, and the shapes
  `AdtSearchTypeTable`, `AdtListedSearchType`, `IAdtMeasuredSearchType`,
  `AdtSearchTypeEvidence`, `IAdtSearchTypeTables`. Every main type of a
  variant's table is a search name of that variant (recorded).

### Migration

- Where a code was passed as the search filter, pass the search name: the
  main type from the table entry's `main`
  (`ADT_TYPES_ONPREM.package.codes['DEVC/K'].main`), or the alias of a
  subtype (`STRU` for `TABL/DS`).
- A table built against `AdtApiTable` carries `main` on every code.

## [23.1.1] - 2026-10-29

### Fixed

- **The SAP_BASIS 7.40 table lists `read`, `source` and `update` for
  `FUGR/F`.** On 7.40 SP04, as on the newer releases, the group's document
  links `source/main` (untyped): the function pool's main program. A read
  answers `200 text/plain`; a write under the group's lock answers `200`; the
  activation of the group activates the group and its main program, and the
  active version carries the change (measured 2026-10-29 over RFC, on a group
  of its own in a local package, deleted after). Nothing else changes.

## [23.1.0] - 2026-10-29

### Added

- **The ABAP Unit run registry.** `ABAP_UNIT_RUN_TYPES` holds every
  `osl:object type` value an ABAP Unit run may name — the 23 codes of
  `GET /sap/bc/adt/abapunit/metadata` and the short types `CLAS`, `PROG`,
  `FUGR`, `FUNC` and `DDLS` — each with what a run of it runs (`'ownTests'`,
  or `'assignedTests'`, which need the scope's `foreignTests: true`) and its
  evidence: `'recorded'` (a run measured on S/4HANA 2025 and ABAP cloud,
  2026-10-29), `'metadata'` (listed by the metadata only) or
  `'metadataRunEmpty'` (listed, and a run answered empty: `FUGR/FF`,
  `DEVC/K`). A type the endpoint does not run is not refused — it answers an
  empty result — so the type is the compiler's to check.
- **`AbapUnitRunObjectType`**, the registry's keys, and **`AbapUnitRunTarget`**,
  a run's target: `{ kind: 'object', name, type }` or
  `{ kind: 'package', name, includeSubpackages }`.
- **`IAbapUnitRunner<TRun, TStatus, TResult>`**, the generic runner: `run` by
  target, `runSync` by ADT URIs (`/abapunit/testruns`, `options.headers`
  required), and `getStatus` / `getResult`, with the existing scope, risk
  level and duration options.

Nothing is removed or changed; no migration is needed.

## [23.0.4] - 2026-10-29

### Fixed

- **The type tables list `read`, `source` and `update` for `FUGR/F`** on
  S/4HANA 2025 and ABAP cloud. A function group's own document links
  `source/main` typed `text/plain`: the function pool's main program. A read
  answers `200 text/plain`, and a write under the group's lock answers `200`;
  after activation the active version carries the change (measured 2026-10-29
  on both releases, on a group of their own, deleted after). SAP_BASIS 7.40 is
  not measured and keeps none.
- **`IFunctionGroupResults` gains `updated`** — what writing that source
  answers. Required, as the 23.0.x slots before it: a results set built for it
  adds it ([Migrating to 23.0.4](README.md#migrating-to-2304)).

## [23.0.3] - 2026-10-28

### Fixed

- **The type tables list `updateMetadata` for `SRVB/SVB`** on S/4HANA 2025
  and ABAP cloud. A binding has one document. Written back whole, with only
  the description changed, as `application/vnd.sap.adt.businessservices.servicebinding.v2+xml`,
  it answers `200` with the document, and the active version carries the change
  (measured 2026-10-28 on both releases, on bindings of their own). The read of
  `v1` answers `406`. The binding's `update` is still its publication.
- **`IServiceResults` gains `metadataUpdated`.** Required, as in 23.0.1 and
  23.0.2: a results set built for it adds it
  ([Migrating to 23.0.3](README.md#migrating-to-2303)).

## [23.0.2] - 2026-10-28

### Fixed

- **The type tables list `updateMetadata` where it was measured for the
  source objects.** `DCLS/DL`, `DDLX/EX`, `BDEF/BDO`, `SRVD/SRV`, `DSFD/SCF`,
  `XSLT/VT`, `TABL/DT` and `TABL/DS` (the `structure` API) on S/4HANA 2025 and
  ABAP cloud, and `PROG/I` on S/4HANA (ABAP cloud creates no include): the
  object's whole metadata document, written back with the media type it was
  read with, answers `200`, and after activation the active version carries
  the change (measured 2026-10-28 on both releases, each type on objects of
  its own). `appendStructure` shares `TABL/DS` but is not measured, and keeps
  none.
- **Their results contracts gain `metadataUpdated`** — `IAccessControlResults`,
  `IMetadataExtensionResults`, `IBehaviorDefinitionResults`,
  `IServiceDefinitionResults`, `IScalarFunctionResults`,
  `ITransformationResults`, `ITableResults`, `IStructureResults` and
  `IIncludeResults`. Required, as in 23.0.1: a results set built for these
  contracts adds it ([Migrating to 23.0.2](README.md#migrating-to-2302)).

## [23.0.1] - 2026-10-28

### Fixed

- **`IClassResults`, `IInterfaceResults`, `IProgramResults`,
  `IFunctionModuleResults` and `IDdlResults` gain `metadataUpdated`** — the
  strategy for what writing the object's whole metadata document answers
  (`updateMetadata`, `IAdtMetadataUpdatable`). The type tables list
  `updateMetadata` for these codes since 22.0.0, measured on S/4HANA 2025 and
  ABAP cloud (the program on S/4HANA only), but their results contracts had
  no slot for its answer — only `updated`, the source write's. Like the
  function group's, the slot is required: a results set built for these
  contracts adds it ([Migrating to 23.0.1](README.md#migrating-to-2301)).

## [23.0.0] - 2026-10-28

### Changed (breaking)

- **`ADT_TYPES_CLOUD`: a program and an include list what a delivered one
  answers, as measured.** ABAP cloud has no program or include of one's own:
  its discovery gives neither collection an `app:accept`, and the create is
  refused (`403`, S_DEVELOP). Measured on the BTP trial 2026-10-28 on a
  delivered program and include:
  - answered: `read`, `source`, `readMetadata`, `check` and `versions` (the
    program's), `deletionCheck` (its `del:checkResponse`, not deletable), the
    enhancement elements and options, and for a program the ABAP Unit run, its
    status and result, and the synchronous run;
  - refused: `transport` (`404`), `run` and `profile` (`200` with "You are not
    authorized to execute this object" as the body).

  So `PROG/P` lists `read`, `source`, `readMetadata`, `check`, `versions`,
  `deletionCheck`, `readEnhancementElements`, `readEnhancementOptions`,
  `unitTestRun`, `unitTestRunSync`, `unitTestStatus` and `unitTestResult`,
  and `PROG/I` `read`, `source`, `readMetadata`, `deletionCheck` and the two
  enhancement reads. Against 22.0.0 that removes `transport`, `run` and
  `profile` from `PROG/P` — a narrowing, so a major — and adds
  `deletionCheck` to both, which 22.0.0 had dropped by inference. A change of
  an object (`create`, `update`, `updateMetadata`, `lock`, `unlock`,
  `activate`, `delete`) and `validate`, which only prepares a create, stay
  out. `AdtCodeWith<AdtModernVariant, Op>` follows.
- **`ADT_TYPES_CLOUD`: a feature toggle (`FTG2/FT`) is only read.** A table
  lists a read where its release's discovery has the endpoint, and an
  operation that changes an object (`create`, `update`, `updateMetadata`,
  `lock`, `unlock`, `activate`, `delete`, a feature toggle's `switchOn` and
  `switchOff`, and the `validate` that prepares a create) where the release
  offers it — its discovery, and a measurement — and not where a measurement
  on the release refused it. On ABAP cloud the create answers `403` (measured
  on the BTP trial 2026-10-28; its `typestructure` gives the measuring user no
  `CREATE` for the type): `FTG2/FT` keeps `read`, `source`, `readMetadata`,
  `check`, `deletionCheck`, `getRuntimeState` and `checkState`. On S/4HANA
  2025 it keeps every operation; a system may still refuse one — an S/4HANA
  2025 system answers `403` "It is not allowed to create/update feature
  toggles in this system" (`FTG2/035`), a setting of that system, which
  reaches the caller as the system's answer.

## [22.0.0] - 2026-10-28

A major for one change: the ABAP cloud table loses the program and include
operations the cloud refuses (see "Changed (breaking)"). Everything else is
added beside 21.0.0's types: each keeps its meaning, and a type parameter
added to an existing type has the 21.0.0 type as its default.

### Changed (breaking)

- **`ADT_TYPES_CLOUD`: a program and an include change nothing.** ABAP cloud
  refuses to create either (`403`, S_DEVELOP, measured on the BTP trial
  2026-10-28), so `PROG/P` and `PROG/I` no longer list `create`, `update`,
  `lock`, `unlock`, `activate`, `validate`, `deletionCheck` or `delete`.
  What a delivered one answers stays: `read`, `source` and `readMetadata`
  (measured on both), `check` and `versions` for a program (measured),
  and the operations not measured — the enhancement reads, `transport`,
  `run`, `profile` and the unit-test runs — as the release's `typestructure`
  lists them. Leaving out the change operations beyond `create` is an
  inference from the refusal: S_DEVELOP is the change authorization, and an
  object nobody can create has nothing of one's own to change. A function
  include (`FUGR/I`) is unchanged: the cloud creates one (`200`, measured).
  `AdtTypeCodeWith<'cloud', Op>` and `AdtCodeWith<AdtModernVariant, Op>` no
  longer name `PROG/P` or `PROG/I` for those operations, and the cloud table
  is no longer the on-premise one in operations.

### Added

- **`updateMetadata`** on `CLAS/OC`, `INTF/OI`, `FUGR/FF` and `DDLS/DF` in
  `ADT_TYPES_ONPREM` and `ADT_TYPES_CLOUD`, and on `PROG/P` in
  `ADT_TYPES_ONPREM`: the object's whole metadata document, written back with
  the media type it was read with, answers `200` on S/4HANA 2025 and on ABAP
  cloud (measured 2026-10-27). 7.40 is not measured yet and keeps none.

- **Intersecting helpers.** `AdtCodeOf<V>` and `AdtCodeWith<V, Op>`: the codes
  every variant of `V` lists (with `Op`) — the default modern variant,
  `AdtModernVariant` (`'onprem' | 'cloud'`), gets what both newer tables
  serve. `AdtCodeOfIn<Tables, V>` and `AdtCodeWithIn<Tables, V, Op>` are the
  same over any set of tables; `AdtServingVariantsIn<Tables, A>` and
  `AdtPerformingVariantsIn<Tables, A, Op>` name the variants whose table
  serves an API, or one of its codes an operation. `AdtTypeCodeOf`,
  `AdtTypeCodeWith`, `AdtApiWith` and `AdtApiWithIn` are unchanged; their docs
  now state what they answer for a union of variants — the APIs all of them
  serve, and for those the codes and operations any of them lists.
- **Utility code tables**, `ADT_UTILITY_CODES_ONPREM`, `_CLOUD`,
  `_BASIS_740` (`IAdtUtilityCodeTables`, `AdtUtilityCodeTable<R>`,
  `IAdtUtilityCodeFacts<R>`, `AdtUtilityOperation`, `AdtUtilityCodeWith<V,
  Op>`, `AdtUtilityCode`): the codes `getUtils()` takes beyond the API tables,
  each with its operations, whether they were measured, and its evidence.
  - `VIEW/DV`, a DDIC database view, on every release: group activation,
    group deletion and where-used, under `/sap/bc/adt/ddic/views`. No API
    serves it — a **group-only code**, `AdtGroupOnlyCode`,
    `AdtGroupOnlyCodeOf<V>`. Sent, unmeasured.
  - `DEVC/K` in a group activation on the newer releases — sent, unmeasured.
  - `DEVC/K` in `fetchNodeStructure` on 7.40 — measured (the legacy
    `UtilsReaders` cycle). A table of its own rather than a package entry on
    7.40, because an entry would gate `getPackage()` open where every package
    member is refused, and a new `AdtOperation` word would break a 21.0.0
    consumer's exhaustive map over the vocabulary.
- `IObjectReference<C>`, `IGetWhereUsedParams<C>` and
  `IGetWhereUsedScopeParams<C>` take a group-only code as their type
  argument (`IObjectReference<'VIEW/DV'>`). Their defaults are 21.0.0's: a
  bare `IObjectReference` still admits `AdtTypeCode` alone.
- **What each group operation is given:** `AdtGroupActivationCode<V>`,
  `AdtGroupDeletionCheckCode<V>`, `AdtGroupDeletionCode<V>` (no `MSAG/NN`,
  which has no address of its own), `AdtWhereUsedCode<V>` (no `FUGR/I` or
  `MSAG/NN`), and the references over them, `IAdtGroupActivationReference<V>`,
  `IAdtGroupDeletionCheckReference<V>`, `IAdtGroupDeletionReference<V>`,
  `IAdtWhereUsedParamsOf<V>`, `IAdtWhereUsedScopeParamsOf<V>`, built by
  `IAdtCodedReference<C>`: `parentName` required for each parented code, and
  a reference from a code known only by its set compiles when it names its
  parent — inside TypeScript's 25-combination limit.
- `IAdtTypedGroupLifecycle<TActivation, TDeletionCheck, TDeletion, V>` and
  `IAdtTypedWhereUsed<TWhereUsed, TScope, V>`: the group and where-used members
  over those references. New atoms beside `IAdtGroupLifecycle` and
  `IAdtWhereUsed`, with the same member names: an implementation declaring
  both offers both signatures, and a caller passing `IObjectReference[]` is
  unaffected. Adding the signatures to the 21.0.0 atoms instead would have
  made every implementation of them stop compiling.
- `IAdtTypeStructure<TTypeStructure>`: `getTypeStructure({ headers })`,
  `POST /sap/bc/adt/repository/typestructure`, an atom of its own like
  `IAdtObjectProperties`, and `IUtilResults.typeStructure`, its reading —
  optional, so a 21.0.0 result set is still one.

## [21.0.0] - 2026-10-27

### Added

- **The ADT type tables**, one per release variant: `ADT_TYPES_ONPREM`
  (S/4HANA 2025 on-premise), `ADT_TYPES_CLOUD` (ABAP cloud) and
  `ADT_TYPES_BASIS_740` (SAP_BASIS 7.40 SP04), `as const`, keyed by API — the
  client's factory name. Each entry holds its `kind`, its `collection` and its
  `codes`; each code its `parent` API, `nameMaxLength`, `operations` and
  `evidence`, the corpus case of the release's `typestructure` answer, and,
  where it lives elsewhere than its API, its own `collection` (the enhancement
  codes: `/sap/bc/adt/enhancements/enhoxhh`, `/enhoxhb`, `/enhsxsb`). The
  local class includes and the transport request are entries with
  `codes: {}`, their `parent`, `operations` and `evidence` on the entry. An
  API the 7.40 client refuses whole is absent from its table, and an operation
  it refuses is absent from its code.
- The operations' closed vocabulary, `AdtOperation`. The ABAP Unit runners'
  four members are four operations, `unitTestRun`, `unitTestRunSync`,
  `unitTestStatus` and `unitTestResult`, because 7.40 serves them apart: there
  `run` and `runSync` are served for a class, a program and a function group,
  only `runSync` for a function module, and `getStatus` and `getResult` for
  none (no run id to poll or fetch).
- The entry shape every table `satisfies` (`AdtApiTable<R>`, `AdtApiEntry<R>`,
  `IAdtCodedApiEntry<R>`, `IAdtCodelessApiEntry<R>`, `IAdtCodeFacts<R>`,
  `AdtApiName`, `AdtOperations`, `AdtCollection`, `AdtTypeEvidence<R>`,
  `AdtCheckedTable<T>`): a misspelt field, an operation outside the
  vocabulary, an API with no factory, another release's evidence, a codeless
  entry without evidence or a coded entry without a code does not compile.
- The variants and the types derived from the tables: `AdtVariant`
  (`'onprem' | 'cloud' | 'basis740'`), `IAdtTypeTables`, `AdtApi<V>`,
  `AdtTypeCode`, `AdtTypeCodeOf<V>`, `AdtApiWith<V, Op>` and
  `AdtApiWithIn<T, Op>` (the APIs one code of which performs every operation
  of `Op` — operations spread across two codes do not count),
  `AdtTypeCodeWith<V, Op>`, `AdtObjectKind`, `AdtSourceTypeCode`,
  `AdtParentedTypeCode`.
- `IAdtAnsweredObject`: `{ type: AdtTypeCode }` or `{ unknownType: string }`,
  exclusive — what a code read from an answer is, so an unknown one reaches the
  consumer as the text ADT sent rather than being dropped.
- `AdtObjectIdentity<TConfig, TParent>`: what an identifying member takes —
  `Partial<TConfig>` itself when `TParent` is `never`, otherwise every field
  optional but `TParent`, which is required.

### Changed (breaking)

- **The identifying atoms take the parent's field as a last type parameter,**
  `TParent extends keyof TConfig = never`: `IAdtReadable`,
  `IAdtMetadataReadable`, `IAdtEnhancementHost`, `IAdtIncludeEnhancementHost`,
  `IAdtDeletable` (after `TChecked`), `IAdtValidatable`, `IAdtCheckable`,
  `IAdtActivatable`, `IAdtLockable`, `IAdtVersionable`, `IAdtTransportAware`.
  Their `config` is `AdtObjectIdentity<TConfig, TParent>`. With the default it
  is `Partial<TConfig>` — the same type as before, so an existing contract and
  code generic in `TConfig` compile unchanged. A contract whose API has a
  parent passes its field: `functionGroupName` for a function module and a
  function include, `className` for the four local class includes and for a
  message class message; its identifying members then require it.
- **`IObjectReference` is generic in its code,**
  `IObjectReference<C extends AdtTypeCode = AdtTypeCode>`: `type` is `C`, and
  `parentName` is required when `[C] extends [AdtParentedTypeCode]` —
  `IObjectReference<'FUGR/FF'>` needs it — and optional otherwise, the default
  included. The condition is not distributive: a reference built from a code
  typed `AdtTypeCode` compiles, and an interface can extend `IObjectReference`
  (a union of one member per code exceeds TypeScript's 25 combinations and
  cannot be extended). The group operations take `IObjectReference[]`, so a
  caller that wants the parent enforced types its references by code.
- **Every code parameter is a code of the tables:**
  - `IAdtObjectAccess`: `readObjectSource` and `getObjectSourceUri` take an
    `AdtSourceTypeCode` (the codes the library reads a source of);
    `readObjectMetadata` and `supportsSourceCode` an `AdtTypeCode` (any
    object has metadata, and asking whether a code has source is asked of any
    code).
  - `IAdtRepositoryStructure.fetchNodeStructure(parentType)` and
    `getObjectStructure(objectType)` take an `AdtTypeCode`: the node and
    object structures are asked of any object — a package's contents, a
    class's includes, a program's parts — so no narrower set is stated.
  - `IGetWhereUsedScopeParams.object_type` and `IGetWhereUsedParams.object_type`
    are an `AdtTypeCode`: where-used is asked of any object.
  - `ISearchObjectsParams.objectType` is an `AdtTypeCode`: the search filters
    by any code.

### Removed (breaking)

- `AdtObjectTypeLower`, `AdtObjectType`, `AdtSourceObjectTypeLower` and
  `AdtSourceObjectType`. With them go the codes no release lists, which no
  table holds: `INTF/IF`, `STRU/DT`, `STRU/DS`, `TTYP/DF`, `TTYP/TT`,
  `TTYP/ST`, `DOMA/DM`, `BDEF/BD`, `BIMP/BIM`, `BIMP/`, `BIMPL/`, `FUGR/FC`,
  `FUNC`, bare `SCGR`, `DSFD/DSF`, `DSFI/DSF`, `SUSO/O`, the bare `FUGR` and
  `DTEL`, the lower-case spellings and the friendly names.

### Known library defects, entered as served

The tables declare what the library sends, so two members that send a request
known or inferred to fail are entered as served rather than hidden:

- `transformation` `validate` posts to `/sap/bc/adt/xslt/validation`, which
  answers `404` — a known-wrong address.
- `enhancement` `versions` for `ENHO/XHB` and `ENHS/XSB` addresses
  `…/source/main/versions`, which these source-less codes lack — an inferred
  `404`, unmeasured.

### Migration

- Replace `AdtObjectType` with `AdtTypeCode` and `AdtSourceObjectType` with
  `AdtSourceTypeCode` — or `AdtTypeCodeOf<V>` / `AdtTypeCodeWith<V, 'source'>`
  where the variant is known — and pass upper-case codes: `'CLAS/OC'` for
  `'class'`, `'FUGR/FF'` for `'functionmodule'`, `'DDLS/DF'` for `'view'`.
- Replace each dropped code with the one the releases list: `INTF/IF` →
  `INTF/OI`; `STRU/DT`, `STRU/DS` → `TABL/DS`; `DOMA/DM` → `DOMA/DD`;
  `BDEF/BD` → `BDEF/BDO`; `BIMP/BIM`, `BIMP/`, `BIMPL/` → `CLAS/OC`;
  `DSFD/DSF` → `DSFD/SCF`; `DSFI/DSF` → `DSFI/SFI`; `SUSO/O` → `AUTH`;
  `FUNC` → `FUGR/FF` for a module, `FUGR/F` for a group; `FUGR/FC` and `SCGR`
  have no replacement the library serves.
- `TTYP/DF`, `TTYP/TT` and `TTYP/ST` become `TTYP/DA` **where any code is
  taken** — `readObjectMetadata`, `supportsSourceCode`, a reference, a
  where-used or search parameter. A table type has no source: `TTYP/DA` is no
  `AdtSourceTypeCode`, so a `readObjectSource` or `getObjectSourceUri` call
  on a table type has no replacement and goes — read its document with
  `readObjectMetadata`.
- A contract whose API has a parent passes its field to the identifying atoms
  — `IAdtReadable<IFunctionModuleConfig, R, 'functionGroupName'>` — and a
  caller then names it. An `IObjectReference<'FUGR/FF'>` or
  `IObjectReference<'FUGR/I'>` names `parentName`.
- Type a result's code read from an answer as `IAdtAnsweredObject`, and handle
  `unknownType`.
- An implementation that declares `(config: Partial<TConfig>, …)` still
  satisfies every atom; nothing an implementation sends changes.

## [20.2.0] - 2026-10-24

### Added

- The result-set contracts, each in its object's `IAdtX.ts` beside its config,
  under the name `@mcp-abap-adt/adt-clients` gave it: `IClassResults` (one
  interface, also what behavior implementation and the local includes take),
  `IProgramResults`, `IIncludeResults`, `IInterfaceResults`, `IDomainResults`,
  `IDataElementResults`, `IAuthorizationFieldResults`, `IStructureResults`,
  `ITableResults`, `ITableTypeResults`, `IDdlResults`, `IFunctionGroupResults`,
  `IFunctionModuleResults`, `IFunctionIncludeResults`, `IPackageResults`,
  `IMessageClassResults`, `IMessageClassMessageResults<TRead, TWritten,
  TDeleted>` (generics and defaults kept), `IAccessControlResults`,
  `ITransformationResults`, `IServiceDefinitionResults`,
  `IScalarFunctionResults`, `IScalarFunctionImplementationResults`,
  `IUtilResults` (`IAdtUtilities.ts`), `IServiceResults`
  (`IAdtServiceBinding.ts`), `IFeatureToggleResults`,
  `IAppendStructureResults`, `IBehaviorDefinitionResults`,
  `IMetadataExtensionResults`, `IEnhancementResults` and `ITransportResults`
  (`IAdtTransport.ts`). Each is a `readonly` slot map of
  `IResultStrategy<unknown>`: a consumer composes its client contract from these
  and the atoms, so the contract no longer has to be taken from the
  implementation.
- `IServiceBindingPublicationConfig`: what a caller must name to change a
  binding's publication, in the signature they call.

## [20.1.0] - 2026-10-21

### Added

- `IAdtObjectProperties<TProperties>`: `getObjectProperties(objectUri, options?)`
  over `/sap/bc/adt/repository/informationsystem/objectproperties/values?uri=`,
  the uri sent URL-encoded, with the two call signatures every atom has (a
  caller's error strategy, or the library's verdict). Measured on premise
  (SAP_BASIS 816, 2026-10-21): `200`,
  `application/vnd.sap.adt.repository.objproperties.result.v1+xml`, an
  `opr:objectProperties` document; a transaction is named by its workbench uri
  `/sap/bc/adt/vit/wb/object_type/trant/object_name/{name}`, and the
  `/sap/bc/adt/transactions/{name}` uri answers `422`. Its own atom, not part
  of `IAdtInformationSystem`, so no existing implementation has to change.

## [20.0.0] - 2026-10-18

### Removed (breaking)

- `IAdtClientOptions.enableAcceptCorrection`. The contract carries how headers
  are passed — `headers: IAdtHeaders` with the call, on the members whose
  request sets both — and correcting a format the server refused (a `406` or
  `415`) is the consumer's own. `@mcp-abap-adt/adt-clients` 36.0.0 removes accept
  negotiation.

### Migrating from 19.0

Drop `enableAcceptCorrection` from the client options. A consumer that wants a
refused format corrected does it itself: read the formats the server offers
from the `406` or `415` (adt-clients exports the parsers for both), and call
again with the `headers` that match.

## [19.0.0] - 2026-10-18

### Changed (breaking)

- A member whose request sets both `Accept` and `Content-Type` takes them as
  the pair `options.headers: IAdtHeaders`, **required**: both fields, sent
  exactly as given, nothing supplied by the member. Which request sets what was
  read from `@mcp-abap-adt/adt-clients` (the main write of a chain; the majority
  where implementations disagree). The field is on each member's own options,
  not on `IAdtAnalyseOptions` or `IAdtOperationOptions`. The members: `IAdtAbapGitClient`: `link`, `pull`, `checkExternalRepo`; `IAdtCreatable`: `create`; `IAdtUpdatable`: `update`; `IAdtMetadataUpdatable`: `updateMetadata`; `IAdtDeletable`: `delete`, `checkDeletion`; `IAdtCheckable`: `check`; `IAdtActivatable`: `activate`; `IFeatureToggleObject`: `checkState`; `IAdtTransportObjectActions`: `removeObject`, `addObject`, `createTask`, `changeTaskType`; `IAdtTransportMoveObjects`: `moveObjects`; `IAdtWhereUsed`: `getWhereUsed`, `getWhereUsedScope`; `IAdtVirtualFolders`: `getVirtualFoldersContents`; `IAdtRepositoryStructure`: `fetchNodeStructure`; `IAdtGroupLifecycle`: `activateObjectsGroup`, `checkDeletionGroup`, `deleteObjectsGroup`; `IAdtDataPreview`: `getSqlQuery`, `getTableContents`; `ITraceScheduling`: `scheduleTrace`; `IAbapDebugger`: `setBreakpoints`, `getChildVariables`, `getVariables`, `syncBreakpoints`, `setDebuggerSettings`; `IAmdpDebugger`: `getDataPreview`.
- Their options parameter is required, and a positional parameter before it
  that was optional is now `T | undefined`: `IAdtCheckable.check` (`status`), `IFeatureToggleObject.checkState` (`opts`), `IAdtGroupLifecycle.activateObjectsGroup` (`preauditRequested`) and `deleteObjectsGroup` (`transportRequest`).

### Unchanged on purpose

- A member whose request sets only one of the two headers, or neither, takes no
  `headers` and keeps its 18.0.0 signature. `IReadOptions.accept` stays.

### Migrating from 18.0

Pass `headers: { accept, contentType }` in the options of every member listed
above; the headers the implementation used to choose are now the caller's. Pass
`undefined` for a positional parameter that was optional before the options.
Implementations send `options.headers` as given.

## [18.0.0] - 2026-10-15

17.1.0 was tagged but never published and is superseded by 18.0.0.

### Changed (breaking)

- `IAdtEnhancementHost` no longer takes `context` on either member;
  17.0.0 had it on `readEnhancementElements`.

### Added

- `IAdtIncludeEnhancementHost<TConfig, TElements, TOptions>` takes optional
  `context` on both reads, naming the include's main program (`SAPLSVIM` for
  an include of function group SVIM). Without context, both reads answered
  400 ED/258 "No main program for include … found" (E19, 2026-10-15).
  An include with a single main program is unmeasured, so context stays optional.

### Migrating from 17.0

An implementer of `IAdtEnhancementHost` drops `context`. An include host
implements `IAdtIncludeEnhancementHost`. A caller passing `context` to a
class, program or function-group host removes it.

## [17.0.0] - 2026-10-15

### Removed (breaking)

- `EnhancementType` no longer accepts `enhoxh` (class enhancement) or `enhsxs`
  (plain enhancement spot). Reads answered 500 on E19 (2026-10-15) and on
  premise + trial in mcp-abap-adt `5046d8a6` (2026-10-02), which also measured
  Eclipse opening them in SAP GUI. Neither has a content type in trial discovery.
  The remaining subtypes are `enhoxhb` (ENHO/XHB), `enhoxhh` (ENHO/XHH), and
  `enhsxsb` (ENHS/XSB). The ABAP Cloud trial refuses the `enhoxhh` collection
  (403 on create and read; no content type in its discovery).

### Added

- `IAdtEnhancementHost<TConfig, TElements, TOptions>` declares
  `readEnhancementElements` and `readEnhancementOptions`, with per-call analysis
  and optional main program context for an include's elements.
- `IEnhancementConfig.enhancedObject`, `enhancementOption` and `enhancementMode`
  describe the host, full option name and S/D mode needed to create ENHO/XHH.

### Migrating from 16.0

A caller passing `enhoxh` or `enhsxs` now gets a compile error. Remove those
ADT calls and use SAP GUI for these objects: reads answered 500 wherever
measured (see above). When creating ENHO/XHH, supply `enhancedObject`
(including its main program name), the full `enhancementOption` from the
host's options, and `enhancementMode` (`S` or `D`).

## [16.0.0] - 2026-10-12

### Removed (breaking)

- **`IAdtClientOptions.signal` and `IAdtError.refusal`** (added in 15.4.0).
  The per-request signal is gone from the connection contract
  (`@mcp-abap-adt/interfaces-adt-connection` 3.0.0): ABAP cannot cancel or roll
  back a request, and a session's logoff is what releases its locks.
  `refusal` existed to carry an authentication refusal for that work; the
  connection's own error message already names the refusal and its hint.

### Changed

- `@mcp-abap-adt/interfaces-adt-connection` `^3.0.0`.

### Migrating from 15.4

Drop `signal` from client options and any read of `IAdtError.refusal`. Code
written for 15.3 compiles unchanged, apart from the dependency range.

## [15.4.0] - 2026-10-12

### Added

- **`IAdtClientOptions.signal?: AbortSignal | (() => AbortSignal | undefined) | undefined`**
  — read at each request and handed to the connection as the request's own
  signal (`IAbapRequestOptions.signal`, interfaces-adt-connection 2.1.0): once
  it aborts, nothing more of that request is sent. A function answers the
  signal of the request being sent, so one client serves several callers. A
  release that undoes a step (an unlock after a lock) is sent without it.
- **`IAdtError.refusal?: unknown`** — the authentication refusal the request
  failed with, as the connection threw it: the thrown value's own `refusal`
  (`AuthRefusedError`) or `error` (`AuthProviderFailure`), unchanged; read it
  with `@mcp-abap-adt/auth-errors`' `classify`. Never present for an answer of
  SAP (a `403` with an ADT message is an ADT error, not a refusal).

### Changed

- `@mcp-abap-adt/interfaces-adt-connection` `^2.1.0` (the request's signal and
  `ADT_REQUEST_ERROR`).

## [15.3.0] - 2026-10-12

### Added

- **`IAdtTransportMoveObjects<TMoved>`**: `moveObjects(sourceTask,
  targetNumber, objects, options?)`, the transport organizer's *Move Objects*.
  Addressed at the source task, the target named in the request, each entry by
  its `position` in the source. Captured from Eclipse ADT 3.60.3 and measured on
  premise (BASIS 816), 2026-10-12: one and two entries per call answered `200`
  with the entries echoed, and re-reading both tasks showed them moved. A
  contract of its own, so no implementation of `IAdtTransportObjectActions`
  breaks.

## [15.2.0] - 2026-10-12

### Added

- **`IAdtTransportSortAndCompress<TCompressed>`**: `sortAndCompress(taskNumber,
  options?)`, the transport organizer's *Sort and compress* of a task's object
  list. A task holding the same entry twice refuses `removeObject` on one copy
  with TR292, *"sort and compress first"*; ADT discovery lists no action for
  it, and Eclipse ADT 3.60.3 calls it. Measured on premise (BASIS 816),
  2026-10-12: `200`, no body, and the task read back held each object once. A
  contract of its own, so no implementation of `IAdtTransportObjectActions`
  breaks.

## [15.1.0] - 2026-10-12

### Added

- **`debuggee?: IDebuggeeIds` on the plain class and program run**
  (`IClassExecuteOptions`, `IProgramExecuteOptions`): the terminal id and IDE id
  a terminal-mode listener catches a run by. They travel in the request's
  `SAP-PASSPORT` header, the way the ADT client sends them; a run URL has no
  parameter for them. Measured on premise (2026-10-12, BASIS 816): a run with the
  ids is caught by the listener with those ids and by no other, and without them
  a terminal-mode listener catches nothing. The ids do not separate the
  breakpoints: `setBreakpoints` under other ids still replaces the SAP user's
  set.

## [15.0.0] - 2026-10-11

### Changed (breaking)

- **`skipCount` is removed from every breakpoint kind.** The server ignores it
  on external breakpoints (measured on premise, 2026-10-11, BASIS 816).
  Migration: drop `skipCount` from the breakpoints you build; it no longer
  compiles.

### Added

- **`clientId?: string` on every breakpoint kind**: the caller's own tag, echoed
  by the server on the breakpoint's row of the answer, placed or refused, so the
  answer pairs with the request whatever order the rows come in. Optional: set
  it to pair answers; unique per request is the caller's responsibility.

### Changed (docs)

- `setBreakpoints` replaces the key's set; it does not add (measured on premise,
  2026-10-11, BASIS 816, also with `validationOnly`). `stopListener` deletes the
  key's breakpoints.
- `syncBreakpoints` and `IDebuggerBreakpointSync` no longer claim to be the
  replacing call: they add an explicit name for the destructive call, `full`
  with an empty set to clear the key, and `partial` scoped to the main programs
  of the named objects.

## [14.0.0] - 2026-10-11

### Changed (breaking)

The ABAP debugger by mode (`adt-clients` #217). Migration:

- **`IDebuggerIdentity` is a union by `debuggingMode`**, required, with no
  default. Add `debuggingMode: 'user'` to every identity you build today;
  `requestUser` exists only in `user` mode. It is now a type union, not an
  interface: `interface X extends IDebuggerIdentity` no longer compiles; use an
  intersection or name a union member. `terminal` mode takes `terminalId`
  and `ideId` and no `requestUser`; no catch in it was measured as of
  2026-10-11.
- **`attach` takes the identity** instead of `requestUser`:
  `attach(identity, debuggeeId, options?)`.
- **`condition` is on line breakpoints only.** Setting it on an exception,
  statement or message breakpoint no longer compiles, which is the point: the
  server evaluates it on a line breakpoint only.
- **`IAbapDebugger` gains a type parameter, `TSettings`**, last, and **five
  required members** that implementations and mocks must add: `syncBreakpoints`,
  `checkListener`, `detachDebugger`, `terminateDebugger`, `setDebuggerSettings`.

### Added

- `skipCount` on every breakpoint kind.
- `IDebuggerLineBreakpoint`, and `IDebuggerBreakpointSync`: replace the
  identity's breakpoints (`full`) or the line breakpoints of the named objects'
  main programs (`partial`; at least one object, line breakpoints only).
- `IDebuggerSettings`: what to change at a stop; a field left out keeps its
  value, except `showDataAging`, which is turned off when left out.

## [13.2.0] - 2026-10-10

### Added

- **The service binding's two reads beyond its lifecycle, as atoms.** Until now
  a binding's handler could only be typed by its implementation, because these
  members had no contract (`adt-clients` #109).
  - `IAdtServiceBindingTypes` — `getServiceBindingTypes`: the binding types the
    system offers, a catalogue (`nameditem:namedItemList`).
  - `IAdtServiceGroupReadable` — `getServiceGroup(params)`: the service group a
    binding publishes, its URL prefix, services and publication state. A read,
    which is what tells a publication's outcome — not a job, not a generation.
  - `IServiceGroupParams`, the read's argument, moves here from
    `adt-clients`, which declared it locally.

  Measured on premise and on SAP BTP ABAP Environment (2026-10-10). Every
  member takes the error strategy with the call; both are in
  `errorStrategyOnEveryMember`.

## [13.1.0] - 2026-10-10

### Added

- **The debugger contracts, measured.** Withdrawn from `@mcp-abap-adt/interfaces`
  in 30.0.0 until they could come back "measured: one member per endpoint";
  they were measured on premise (HTTP and RFC) and on SAP BTP ABAP
  Environment, and come back here.
  - `IAbapDebugger` — the ABAP debugger in user mode: breakpoints, listener,
    attach, stack, variables, steps, watchpoints, a value set, termination,
    and the debuggee's memory (sizes, and a snapshot written).
    `IDebuggerIdentity`, `IDebuggerBreakpoint`, `IDebuggerStepMethod`,
    `IDebuggerStepToLineMethod`, `IAttachOptions`.
  - `IAmdpDebugger` — the AMDP debugger, a protocol of its own: session,
    breakpoints, events, steps, a debuggee ended, stop, and a table
    variable's rows. `IAmdpBreakpoint`, `IAmdpStepMethod`,
    `IStartAmdpDebuggerOptions`, `IGetAmdpDataPreviewOptions`.
  - `IMemorySnapshots` — the memory snapshots the system lists, each view of
    one and the deltas between two. `IMemorySnapshotsListOptions`,
    `ISnapshotRankingListOptions`, `ISnapshotChildrenOptions`,
    `ISnapshotReferencesOptions`.

  What the measurement decided in the shape:
  - **Two sessions.** The ABAP listener holds one; each debuggee caught is
    attached on another, named by its application server. On a system with
    more than one server an attach on the listener's session is refused
    whenever the debuggee runs elsewhere. The AMDP debugger likewise answers
    its events on one session and takes its commands on another.
  - **Run to a line takes the line as an argument.** Without it SAP answers
    400, and on one release (BASIS 758) the program ran to its end in the
    same moment, losing the stop; on BASIS 816 and on SAP BTP ABAP
    Environment it stayed suspended.
  - **Jump to a line is measured too**: it moves the debuggee to the line
    without running what lies between.
  - **The snapshot views take their limit as required.** Without
    `maxNumberOfObjects` or `maxNumberOfReferences` they answer 400.
  - **Every member takes the error strategy with the call** (decision 36),
    and `errorStrategyOnEveryMember` now holds the three contracts to it.
  - Every type parameter is the implementation's, with no default, as in the
    other runtime contracts.

## [13.0.0] - 2026-10-05

### Changed (breaking)

- **Depends on `@mcp-abap-adt/interfaces-adt-connection` ^2.0.0**, whose
  `IAdtWireResponse` defaults its type parameters to `unknown` instead of
  `any`. This package's declarations name `IAdtWireResponse` without type
  arguments in three exported types, so each now hands a consumer an answer
  whose `data` is `unknown`:
  - `IResultStrategy<T>` — `(answer: IAdtWireResponse) => T`
  - `IAnalyse<E>` — its optional `answer` parameter
  - `IAdtFailure.response`

  The emitted `.d.ts` text of these is unchanged; what they resolve to is
  not, which is why this is a major.

### Migrating from 12.x

Install `@mcp-abap-adt/interfaces-adt-connection` ^2.0.0 beside this release
(a single copy: two copies of one interface do not compare equal). In a
result strategy, an `analyse` function, or code reading
`IAdtFailure.response`, narrow `answer.data` before reading it —
`typeof answer.data === 'string'` for an ADT body — or name the type where it
is stored (`IAdtWireResponse<string>`). See that package's 2.0.0 migration
note, which also covers `makeAdtRequest` stubs.

### Changed

- **`ITraceListing.list` names its options type.** The inline
  `[TOptions] extends [void] ? unknown : TOptions` is now the declared
  `ListingOwnOptions<TOptions>` (`Array<TOptions> extends Array<void> ?
  unknown : TOptions`), checked to resolve to the same type for `void`,
  `undefined`, `never`, `any`, `unknown`, an options object, and unions with
  and without `void`. `ITrace.d.ts` changes; what a consumer passes and gets
  does not — nothing to do.
- **Built under a stricter compiler and lint.** The repository's base
  `tsconfig` adds `noImplicitReturns`, `noFallthroughCasesInSwitch`,
  `noImplicitOverride`, `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`, and lint fails on a warning. Only the
  compile-only checks changed (and two unused imports left `index.ts`); no
  other declaration changes.

## [12.0.1] - 2026-10-02

### Changed

- **Built from its own install.** The repository's packages are no longer npm
  workspaces (#116): this package builds and type-checks against its
  `@mcp-abap-adt/*` dependencies as published on the npm registry, never
  against a sibling's source, and carries its own `typescript` and
  `@types/node` as devDependencies. Its contract, its `dependencies` and the
  files it ships are unchanged — nothing to do for a consumer.

## [12.0.0] - 2026-10-02

ATC checks programs and every kind of include, each addressed as what it is.

### Added

- **`AtcObjectType`** gains `program`, `program_include`, `function_include` and
  `class_include`. ATC checks an include as the object that owns it: measured on
  an on-premise and a cloud system, a program include lists its main program in
  the worklist, a function include its function group, a class include its
  class. Each include kind lives at an address of its own; a function include is
  found under its group and not under `/programs/includes/`. A program and a
  program include exist on premise only.
- **`AtcNamedObjectType`** — the kinds a name alone addresses.
- **`AtcClassIncludeKind`** — `definitions`, `implementations`, `macros`,
  `testclasses`.

### Changed

- **`IAtcObjectRef` is a union** that carries what each kind's address needs:
  `{ objectType: AtcNamedObjectType; objectName }`, `{ objectType:
  'function_include'; objectName; functionGroup }`, `{ objectType:
  'class_include'; objectName /* the class */; includeKind }`. An include
  without its owner does not compile.

### Migration

- A reference with one of the seven earlier kinds is unchanged:
  `{ objectType: 'class', objectName: 'ZCL_X' }` still compiles.
- Code that **exhausts** `AtcObjectType` (`Record<AtcObjectType, …>`, a `switch`
  with a `never` check) must handle the four new kinds.
- Code that reads `ref.objectName` across all kinds keeps working. Code that
  needs the owner narrows on `objectType` first: `functionGroup` exists only on
  `function_include`, `includeKind` only on `class_include`.

## [11.1.0] - 2026-10-01

### Added

- **`IFeedQueryOptions.query`** — a feed's `$query` expression, sent as given.
  A runtime feed filters on the attributes its descriptor declares (the dumps
  feed: user, runtime error, exception, object, package, component, the
  responsible people, date/time), combined with `and`/`or`; `user` alone could
  only ever reach one of them. When `query` is present, `user` is not turned
  into a query of its own.

## [11.0.0] - 2026-09-26

One request per member, each addressed by what the server gave the caller
(decision 37), and the ABAP connection in a package of its own (decision 38).

### Added

- **`IAdtTransportSearchConfigurations<TConfigurations>`** — the saved
  transport searches, one member. `IAdtRequest.list` now requires the
  `configUri` this answers.
- **`IFeatureToggleObjectResults`** — one result slot per answer a feature
  toggle gives: `switched`, `runtimeState`, `checkState`, `source`.

### Changed

- **BREAKING: `IListTransportsOptions.configUri` is required**, and so is
  `IAdtRequest.list`'s options. An implementation left without one read the
  configurations and chose; the choice is the caller's.
- **BREAKING: `IAbapGitUnlinkArgs` takes `repositoryId`** — the key
  `listRepos` reports — instead of `package`.
- **BREAKING: `IAdtAbapGitClient.getErrorLog` takes `logLink`** — the href
  `listRepos` reports — instead of a package name.
- **BREAKING: `IFeatureToggleObject<TState>` is
  `IFeatureToggleObject<R extends IFeatureToggleObjectResults>`.** Each member
  answers its own slot rather than one type shared by four documents.

### Removed

- **BREAKING: the ABAP connection moved to
  `@mcp-abap-adt/interfaces-adt-connection` 1.0.0**, unchanged and not
  re-exported: `IAbapConnection`, `IAdtWireResponse`, `IAbapRequestOptions`,
  `ISessionLifecycleAware`, `ICriticalSection`, `IRequestProfiling`,
  `IDeferredResponseConnection`, `ADT_SESSION_ERROR`, `AdtSessionErrorCode`,
  `ITimeoutConfig`. This package now depends on that one instead of
  `interfaces-network`. A connector depends on the connection alone and stops
  following every major here. Decision 38.
- **BREAKING: `IAdtAbapGitClient.getRepo`**, and with it the second type
  parameter: `IAdtAbapGitClient<TRepos, TErrorLog, TPull, TExternalRepo>`. It
  filtered `listRepos`, which is a reading; a caller takes the entry from
  `listRepos`.

## [10.0.0] - 2026-09-26

The error strategy is taken with the call by **every** member that answers an
`IAdtResponse`, not only by the 17 that did. Decision 36.

### Added

- **`IAdtAnalyseOptions<E>`** — `analyse`, and nothing else. The options a
  member takes when it has no write to carry. `IAdtOperationOptions` extends
  it, so everything that accepted `IAdtOperationOptions` still does.
- **`__typechecks__/errorStrategyOnEveryMember.ts`** — fails to compile if a
  member of any of the 45 contracts that answer an `IAdtResponse` stops taking
  `analyse`. Counted with the compiler: 96 members.

### Changed

- **BREAKING: 79 members take `options` with `analyse`**, as the overload pair
  the capability atoms already had — one with `analyse` required, inferring the
  failure type `E` into `IAdtResponse<T, E>`, one plain. Across
  `IAdtLockable`, `IAdtVersionable`, `IFeatureToggleObject`, `IAdtRequest.list`,
  `ITestRunInformation`, `ICdsTestDoubleCheckable`, every `IAdtUtilities` atom
  (group activation and deletion among them), `IAdtRunnable` and both profiler
  atoms, `ITraceScheduling`, `IFeedRepository`, `IApplicationLog`, `IAtcLog`,
  `IAtcRunStatusReadable`, `IAtcFindings`, `ICrossTrace`, `IDdicActivation`,
  `IGatewayErrorLog`, `IRuntimeDumps`, `ISt05Trace`, `ISystemMessages`,
  `ITraceListing`, `ITraceReading`, `ITraceDeletion` and `IAdtAbapGitClient`.
  Where a member already had an options object, `analyse` joins it; where it
  had none, `options` is a new last parameter.
- **BREAKING: `IAdtRunnable.run` always has a second parameter.** A flavour
  without options (`TOptions = never`) took exactly its target; it now takes
  `options?` carrying `analyse`.
- **BREAKING: `ViewArgs` always yields an options parameter** — `analyse` alone
  for a view whose options are `void`, beside the view's own otherwise. It takes
  a third type parameter, the failure type, defaulting to `IAdtError`.
- **`ITraceListing` takes a third type parameter, `TList`**, defaulting to
  `TEntry[]`, and `list` answers it. The array was fixed in the contract, so a
  result strategy could change an entry but not that the answer was a list of
  them. The default keeps every existing instantiation meaning what it did.

## [9.0.0] - 2026-09-23

### Added

- **`ITimeoutConfig`, from `@mcp-abap-adt/interfaces-network` 2.0.0** — the
  deadlines a caller gives an ADT connection: `default`, `csrf`, `long`.

  **Fetching a CSRF token is an SAP operation, not a transport primitive**, and
  `long` is a client's policy for a long-polling read rather than anything a
  network layer knows. It sat in `-network` against that package's own README,
  which says nothing there is SAP-specific. Its one consumer,
  `mcp-abap-connection`, takes this package already.

### Removed

- **BREAKING: every authentication contract leaves** — 51 symbols out of 30
  files, split by what each one's fields and values name. Measured against the
  published 8.0.0 tarball, which exported 262 names; this release exports 210.

  - **32 to `@mcp-abap-adt/interfaces-auth` 1.2.0** — credentials, OAuth
    grants, tokens, interactive login, SAML assertions, `STORE_ERROR_CODES`,
    and `AUTH_TYPE_JWT`/`AUTH_TYPE_BASIC`. A bearer token and a user with a
    password mean the same thing off SAP entirely.
  - **16 to `@mcp-abap-adt/interfaces-auth-sap` 1.0.0** — `ISapConfig`,
    `SapAuthType`, `SapConnectionType`, `IConfig`, `IConnectionConfig`,
    `IAuthorizationConfig`, `ICertificateMaterialLoader`, `IServiceKeyStore`,
    `ISessionStore`, `ITokenProviderResult`, `IValidatedAuthConfig`,
    `AuthMethodPriority`, `IHeaderValidationResult`, and `AUTH_TYPE_XSUAA`
    with the `AuthType`/`AUTH_TYPES` union. XSUAA is a **BTP service**, so a
    set that includes it describes what a BTP connection accepts.
  - **`ISessionState` and `ISessionStorage` are deleted**, not moved: cookies,
    a CSRF token and a cookie store are HTTP session state, which no package's
    subject names, and nothing under development imports them. They arrived
    here in 8.0.0 from the facade with *"removed in the next major"* on them;
    this is that major (decision 30).

  **The criterion is who imports this package**, and it should be
  `@mcp-abap-adt/adt-clients` and whatever replaces its objects. It was not:
  `auth-broker`, `auth-stores` and `auth-providers` imported 10, 7 and 17 names
  from here and **not one was an ADT contract**; `header-validator` took 7 more.
  They were pinned to the release rate of the ADT contract to describe
  authentication.

  After this, all four take **zero** from here. What is left reaching in is
  `gcts-client` and `cloud-llm-hub`, for `IAbapConnection`,
  `IAbapRequestOptions` and `IAdtResponse` — consumers that speak ADT over a
  connection, which is the criterion met.

- **BREAKING: `HttpError` leaves, for `@mcp-abap-adt/interfaces-network`
  2.0.0.** Nothing about an HTTP error is ABAP. This contract declared it and
  never used it, while 14 files in `@mcp-abap-adt/adt-clients` import it and so
  does `sap-cloud-alm-odata-mcp`, which speaks no ADT at all.

- **BREAKING: `XmlNode` leaves, for `@mcp-abap-adt/interfaces-utils` 1.1.0.** A
  parser's output shape is not an ADT contract, whatever the document happens to
  contain. Declared here, used here by nothing.

- **`@mcp-abap-adt/interfaces-auth` is no longer a dependency.** The last thread
  was `validation/IValidatedAuthConfig` importing `AuthType`, and `validation/`
  went with the SAP cluster. This package depends on `interfaces-network` and
  `interfaces-utils`, and nothing else.

- **`AuthTypeEnum` is dropped.** It was `export type { AuthType as AuthTypeEnum }`
  — a second name for one type, which no package imported under either name from
  here. `AuthType` itself is in `interfaces-auth-sap`; the alias is not
  recreated there, because one contract with two names is what a consumer has to
  guess between.

### Dependencies

- **`@mcp-abap-adt/interfaces-network` `^2.0.0` is the only dependency.**
  `interfaces-utils` is gone: it was here for `ILogger` and then for `XmlNode`,
  and with `XmlNode` in that package no file in `src/` imports it. The
  `tsconfig` project references went with it — two of them, one still pointing
  at `interfaces-auth` a release after the last import of it left.

  `tools/check-graph.js` now fails on a declared dependency or a project
  reference that no file imports, so this cannot recur silently: it checked
  only that an import was permitted and declared, never that a declaration was
  used.

- The `-network` range names the version `HttpError` lands in, so an install
  resolves one copy rather than nesting an older one.

## [8.0.0] - 2026-09-23

### Added

- **The SAP header groups live with the headers they group** —
  `SAP_CONNECTION_HEADERS`, `UAA_HEADERS`, `PRESERVED_HEADERS`, and the
  `ISessionState`, `ISessionStorage` and `ITokenProviderResult` contracts.

  All six were declared in the `@mcp-abap-adt/interfaces` facade, which
  declares no header name of its own: it imported all eighteen from here to
  build the groups, and `ITokenProviderResult` imported `IConnectionConfig`
  from here too. A grouping one package away from what it groups, and a token
  result one package away from the token contracts. They are beside
  `ISessionStore` and `ITokenProvider` now.

  Each carried *"No package imports this; it is removed in the next major"*,
  and the premise held — nothing under development imports them. They moved
  rather than being deleted because where they belong is not in doubt, and a
  grouping is cheap to keep and expensive to reinvent.

### Removed

- **BREAKING: every header name leaves, and the groups with them.** The three
  routing names — `HEADER_BTP_DESTINATION`, `HEADER_MCP_DESTINATION`,
  `HEADER_MCP_URL` — and all fifteen SAP and UAA ones are in
  `@mcp-abap-adt/interfaces-network` `1.1.0`, together with
  `PROXY_ROUTING_HEADERS`, `SAP_CONNECTION_HEADERS`, `UAA_HEADERS`,
  `PRESERVED_HEADERS` and `PROXY_MODIFIED_HEADERS`.

  **A header name says how a value travels, not what it means.** That is the
  whole argument, and the code agrees with it: nothing in this contract ever
  used one — only the index re-exported them. Keeping them here bound
  `mcp-abap-adt-header-validator`, which imports fifteen of them and nothing
  else from this package, and `cloud-llm-hub` to the release rate of the ADT
  contract.

  `PROXY_MODIFIED_HEADERS` is the case that proves the placement. It groups
  `HEADER_AUTHORIZATION` with three SAP names, so while the two halves lived in
  different packages — and neither may import the other — it could exist in
  neither and was deleted. With the names where they belong it exists again, in
  `-network`, beside everything it groups.

  This package keeps `AUTH_TYPE_JWT`, `AUTH_TYPE_BASIC`, `AUTH_TYPE_XSUAA` and
  `AUTH_TYPES`: those are values a header carries, not names of headers.

- **BREAKING: the Cloud ALM contracts leave** — `CalmService`, `CALM_SERVICES`,
  `ICalmConnection`, `ICalmRequestOptions` and `ICalmResponse` are
  `@mcp-abap-adt/interfaces-calm` `1.0.0`.

  Cloud ALM is not ABAP, and the only thing holding them here was one line:
  `ICalmResponse` was an alias of `IAdtWireResponse`. `mcp-calm-client` and
  `mcp-calm-server` therefore tracked the ADT contract's releases to describe a
  service that has nothing to do with ADT.

### Changed

- **`IAdtWireResponse` narrows a shape it no longer declares.** The HTTP frame
  — `data`, `status`, `statusText`, `config`, `request` — is
  `IHttpWireResponse` in `@mcp-abap-adt/interfaces-network`; this type extends
  it and keeps the `headers` ADT actually sends. `IAdtHeaderValue` is an alias
  of `IHttpHeaderValue`.

  **Nothing renames.** Both names still exist here with the same meaning, so a
  consumer holding `IAdtWireResponse` — 335 files in
  `@mcp-abap-adt/adt-clients` do — changes nothing. What changes is that a
  package needing only an HTTP frame no longer has to come here for it.

  This package now depends on `interfaces-network`, which it did not before.
  That edge is honest: ADT speaks HTTP.

## [7.0.0] - 2026-09-23

### Added

- **`ADT_TASK_TYPE` and `AdtTaskType`** — the task types CTS accepts, as a
  constant rather than a literal at each call site. `changeTaskType` declared
  them inline, `'S' | 'R' | 'X'`, which gave a consumer nothing to import: the
  implementation in `@mcp-abap-adt/adt-clients` had to repeat the union under a
  local name, and every caller had to repeat the letters.

  **The letters are SAP's, not a choice made here.** They were measured against
  BTP ABAP on 2026-09-23 by sending each one and reading the task back, and the
  constant carries what was refused too — `'Q'` ("You can only change the type
  of tasks in workbench requests") and `'K'`/`'W'`, which are request types.
  That belongs in the one place a consumer can import it from.

  It is **not** added to the `@mcp-abap-adt/interfaces` facade. Every symbol
  the facade re-exports is already marked *"@deprecated Import from
  @mcp-abap-adt/interfaces-adt"*; a new one there would be born deprecated.

  Both are exported from this package's entry point, and
  `__typechecks__/transportObjectActions.ts` imports them from there rather
  than from the file that declares them. That is not tidiness: the first
  version of this change declared them and forgot the re-export, so the import
  the paragraph above tells a consumer to write did not resolve and
  `ADT_TASK_TYPE` was `undefined` in the built package. Nothing caught it —
  `check-surface.js` reads the facade, and these two are deliberately not
  there. Found in review.

### Changed

- **`changeTaskType` takes `AdtTaskType`** instead of the inline union. **Not
  a break.** The alias is those same three values and TypeScript compares
  types structurally, so a call passing `'S'` compiles and so does a
  declaration that spells the union out — the two are mutually assignable.
  This entry called it breaking and said such a declaration would stop
  compiling; both were wrong, caught in review. What makes 7.0.0 a major is
  the removal below.

### Removed

- **BREAKING: `source` leaves six configs** — `IDomainConfig`,
  `IDataElementConfig`, `IPackageConfig`, `ITableTypeConfig`,
  `IFunctionGroupConfig` and `ITransportConfig`.

  **The contract said where a write's body goes twice, and differently.**
  `IAdtUpdatable.update` and `IAdtMetadataUpdatable.updateMetadata` document
  `options` as "`source` for the body"; each of the 26 configs that carried a
  `source` said the caller "reads the document … and passes it here". An implementation honouring one made the
  other a lie — `adt-clients` read the config only, so the call the atom
  documents sent `undefined` and wrote nothing. Its repair reads both channels
  with the options winning and says in a comment that choosing between them is
  the contract's job; that repair is on its `main` and not released, so no
  published version of it has ever honoured the atom's sentence.

  It is one channel now, and the split is not arbitrary. Measured across the 26
  configs that declared a `source`, and the implementations in `adt-clients`
  that read them: the field has exactly one reader besides the write, and that
  is `check`/`validate`, which compile a source the server does not hold yet
  and have no options channel to take it from. Six of the 26 lose the field
  here; 20 keep it. None of the six has such a member — `domain` passes
  `undefined` where the source would go, `dataElement` sends none, `tableType`
  validates a description, and `package`, `functionGroup` and
  `transportRequest` have neither. Nothing read their `source` but the write.

  `IAuthorizationFieldConfig` is in the same position and is deliberately
  **not** in the count: it never declared a `source`, so it is outside the 26
  and has nothing to lose here.

  The configs that keep it are the ones whose `check` or `validate` compiles
  it. `IAdtOperationOptions.source` now says this outright.

  **Migrating.** A write that passed the body in the config moves it to the
  options; a call that already passed it there is unaffected.

  ```diff
  - await domain.updateMetadata({ domainName, source: edited }, { lockHandle });
  + await domain.updateMetadata({ domainName }, { source: edited, lockHandle });
  ```

  A `check` or `validate` keeps passing its source in the config — that is the
  reader the field is left for.

  Not deprecated first: decision 30 — an implementation-only shape leaves at a
  major.

## [6.0.0] - 2026-09-23

> Recorded as **decision 32** in `docs/architecture/DECISIONS.md` — why the
> payload is a string this package passes through rather than a document it
> models, and why a create does not take one. It withdraws the half of decision
> 31 that called for a typed document model.

### Changed

- **BREAKING: one name for what a write sends.** The payload field carried
  eleven names across 35 fields — `sourceCode` in 15 configs, `document` in 6,
  `ddlCode` and `ddlSource` for the same thing in neighbouring files,
  `testClassCode` beside `testClassSource`. It is **`source`** in all 29 configs
  that had exactly one.

  `adt-clients` is a cut of endpoints, and a write is a write: for a class the
  payload is ABAP text, for a domain it is the object's XML document. What those
  XML look like belongs in documentation, not in a type — the library does not
  demand a particular ABAP body either, and the consumer is the one who knows
  what they are writing.

  **The options carried the same split, and it was worse.** `IAdtOperationOptions`
  had `sourceCode` *and* `xmlContent`, divided by what the body happened to
  contain — ABAP text for a class, an XML document for a domain — which asked
  the caller to classify a payload this library never reads. Both are now
  `source`. `IAdtCreateOptions` refuses that field, and `IAdtCreatable.create`
  excludes it from the config: **source is for the write, and a create does not
  take one.**

  `IInterfaceConfig` is renamed with the rest. It is declared as a type alias
  rather than an interface, so the first pass missed it — and so did 4.0.0's
  config clean-up, which is why it still carried `sessionId` and `onLock`. Both
  are gone with this.

  Five fields keep their names because they are not this type's payload:
  `IClassConfig`'s `testClassCode`, `localTypesCode`, `definitionsCode` and
  `macrosCode` address four other resources, each of which already has its own
  config, and `IBehaviorImplementationConfig.implementationCode` is a second
  payload for a second endpoint. They belong to per-operation inputs —
  **decision 31** — and are left for that pass rather than flattened here.

### Removed

- **BREAKING: `datatype`, `length` and `decimals` leave `IDomainConfig` again**,
  a day after 4.1.0 put them back. The measurement that justified them stands —
  a POST carrying `doma:content/doma:typeInformation` is answered `201`, the
  document reads back `CHAR`/`000010`, the activation is clean — but the route
  changed: decision 31 puts the object's shape in the document and has the
  create post a shell, which is what the server's own POST answer documents
  (`version="inactive"`, all three groups present and empty).

  Not deprecated first: a field the implementation does not send is the defect
  3.0.0 and 4.0.0 spent themselves removing, and the fields are a day old with
  no importer anywhere under `~/prj`.

## [5.0.0] - 2026-09-23 — never published, superseded by 6.0.0

> **Never published.** 6.0.0 was tagged before this version reached the
> registry, so npm goes 4.1.0 → 6.0.0 and everything below arrived there. A
> consumer looking for `changeTaskType` wants **6.0.0 or later**, not this.

### Changed

- **BREAKING: `IAdtTransportObjectActions` takes a sixth type parameter**,
  `TTaskType`, for the member below.

### Added

- **`changeTaskType`** — a task is created without a type, and the call that
  creates it cannot supply one.

  Measured against BTP ABAP, 2026-09-23: `tm:type` on a `newtask` is accepted
  and ignored, and every task on that system — including ones created long
  before this package existed — reads back as `Unclassified`. CTS assigns the
  type when the first object lands; a caller who wants it sooner asks here.

  The type is declared as `'S' | 'R' | 'X'` rather than `string`, because the
  values a caller would otherwise reach for are refused: `'Q'` is a
  customizing type — *"You can only change the type of tasks in workbench
  requests"* — and `'K'`/`'W'` are REQUEST types, answered as unknown.
  Declaring the three that work is what stops a caller learning the other
  three from a `400`.

  Addressed at the TASK, like `removeObject`: that is where the listing
  offers the action. And like every action here, the answer says the document
  was understood — a read is what shows the type.

## [4.1.0] - 2026-09-22

### Added

- **`datatype`, `length` and `decimals` return to `IDomainConfig`.** They left in
  4.0.0 because the create accepted them and did not send them; they came back
  once the endpoint was measured to carry them — a POST with
  `doma:content/doma:typeInformation` answered `201`, the document read back
  `CHAR`/`000010`, and the activation reported no messages, beside a domain
  created without a type which could not be activated at all (`DO(251) Data type
  ' ' does not exist`). Cloud trial, and on-premise was not covered.

  The other five that left in 4.0.0 — `conversion_exit`, `lowercase`,
  `sign_exists`, `value_table`, `fixed_values` — stayed out, unmeasured.

  > Withdrawn again in the next major: decision 31 routes the object's shape
  > through the document, so a create carrying `doma:content` is a deviation
  > from the flow this library follows. The measurement stands; the route
  > changed.

## [4.0.0] - 2026-09-22

### Removed

- **46 fields leave 16 `IXxxConfig` types** — the types a consumer writes
  against. Each was checked against the implementation: whether it is read at
  all, now that 3.0.0 had made the compiler strip every line forwarding a field
  into a parameter object that ignored it.

  Two were worse than a dropped value. **`onLock` was declared on nine types and
  invoked on one** — a callback promising a call that never came; `IIncludeConfig`
  keeps it, because `AdtInclude` really does invoke it. **`sessionId` was
  declared on five and read by none**, the low-level locks it was meant for
  taking a parameter named `_sessionId`.

  The rest never reached the wire: `IDomainConfig` lost the eight that say what a
  domain is, `IDataElementConfig` its type name and four labels,
  `IStructureConfig` its `fields` and `includes` (a structure is built from its
  `ddlCode`), `IFunctionModuleConfig` a `packageName` a module takes from its
  group, `ITableTypeConfig` the row-type kind, access type and primary-key pair.

### Changed

- All 16 changed declarations are recorded in `tools/surface-changed.json` **with
  the shape each is expected to have now**, so the baseline check still guards
  them. Listing the name alone would have retired the check for those symbols.

## [3.0.0] - 2026-09-22

### Removed

- **84 `ICreate*Params` / `IUpdate*Params` types leave the contract.** They are
  the argument shapes of the functions that build ADT requests, and a search of
  every dependent repository found them imported by nobody. Twelve parameter
  types that *are* used stay: four imported by the MCP server, eight named in the
  signature of a capability interface this package exports.

  Being nobody's contract had a measurable cost: **85 of their fields were
  ignored by the very code that took them.** A domain created with
  `datatype: 'CHAR', length: 10` came back with `<doma:datatype/>` empty and SAP
  refused to activate it. Whether a field is honoured is decided one repository
  away, which is where these shapes now live.

  Two causes, both left by earlier releases of the consumer: `activate?: boolean`
  from the chains removed in `adt-clients` 18.0.0, declared in seven interfaces
  and read nowhere; and every `IUpdate*Params` field past the name and the
  transport, from the read-modify-write updates removed in 19.0.0.

### Changed

- `ICreateDataElementParams` loses seventeen fields — the type, the length and
  every label — and its new declaration is recorded in
  `tools/surface-changed.json`.
- **The surface guards learnt the difference between retired and lost.**
  `tools/surface-removed.txt` declares each removal with its reason, the way
  `surface-added.txt` declares an addition; `check-surface.js`,
  `check-packed.js` and `check-deprecated.js` all read it.
  `baseline-44.0.0.json` is untouched: it is the proof that the split preserved
  44.0.0, and a regenerated proof proves nothing. Recorded as **decision 30**.

## [2.0.1] - 2026-09-22

### Changed

- **A measurement asserted in 2.0.0 is retracted.** The documentation for
  `readObjects` said a metadata read gets a representation carrying no
  `tm:abap_object`, because the request names no `Accept`, and that positions
  therefore could not be read from it however it was parsed.

  Measured against an on-premise system on 2026-09-22 — the same URL with
  `application/vnd.sap.adt.transportorganizer.v1+xml` and without it — the two
  answers are byte for byte identical: 95411 bytes and 166 `tm:abap_object`
  for a request, 55549 and 88 for a task. The header settles nothing.

  The member stays, because the reason it exists does: `removeObject` requires
  a position and nothing else here hands one back, which would leave a caller
  parsing a transport document for a `tm:position` themselves. What it
  promises is the answer — entries, each with its position as a value — and
  not how an implementation obtains them. A contract is no place to assert
  something about a wire that was not measured, and this one now says only
  what must come back.

  Documentation only; no type changed. `@mcp-abap-adt/adt-clients` corrected
  the same claim in its own comments and API reference on 2026-09-21.

## [2.0.0] - 2026-09-21

### Changed

- **BREAKING: `IAdtTransportObjectActions` takes a fifth type parameter**,
  `TObjects`, for the reading added below. Every implementation and every
  declared use names it.

- **BREAKING: `removeObject` requires `object.position`.** It took
  `IAbapObjectEntry` whole, where the field is optional, and the member took
  the whole type because nothing said the server needed it. It does. Measured
  against an on-premise system, 2026-09-21: 22 objects asked for by
  `pgmid`/`type`/`name` alone each answered `200` with the usual echo
  document, and re-reading the task found all 22 still on it. The same
  documents carrying `tm:position` — nothing else added — removed every one,
  22 down to 0, each confirmed by a re-read.

  The parameter is `IAbapObjectEntry & { position: string }` rather than a new
  type: the field belongs to the entry, and what changes is that this member
  insists on it. `addObject` still does not, because an entry that does not
  exist yet has no position.

- **BREAKING: `createTask` requires `targetUser`**, and the options argument
  with it. This shipped saying the server would decide whose task it is when
  `tm:targetuser` was absent. It does not: the call without the attribute was
  refused with `400 SCTS_ADT_MSG 009`, *"User  does not exist in the system
  (or locked)"* — two spaces, an empty name — and the same call carrying it
  answered 200 and a task number. Measured on the same run.

  Nothing below the caller can fill it in: `IAbapConnection` does not expose
  who is authenticated, and finding out costs a second request.

### Added

- **`readObjects`** — the objects a request or task holds, each with the
  `tm:position` that `removeObject` now needs.

  It is a separate member because it answers a separate thing: entries, each
  with its position as a value, where a metadata read answers a document.

  > **Retracted in 2.0.1.** This entry also claimed that a reader sending no
  > `Accept` cannot answer it however its result is parsed. That was measured
  > false the next day — the same URL with and without the header is byte for
  > byte identical. See the 2.0.1 entry above.

  Without it `removeObject` would require a value the package offers no way to
  obtain, leaving a caller to assemble the request themselves — the layering
  this package exists to prevent.

### Why a major so soon after 1.2.0

1.2.0 declared these members from captures of Eclipse and unit tests over the
documents it sent. Eclipse sends both attributes on every call, so nothing in
a capture could show that either was load-bearing. The first run against a
server found both. The contract is what was wrong, and a contract that permits
a call which cannot work is worse than one that forbids it: the old signatures
type-check today and fail — `createTask` at runtime, `removeObject` silently.

## [1.2.0] - 2026-09-21

### Added

- **`IAbapObjectEntry` — one entry in a transport request's object list**, as
  the CTS object directory holds it: `pgmid`, `type`, `name`, and optionally
  the description and the position within a task.

  **Not `IObjectReference`, though they look alike.** That one is ADT's
  vocabulary — its `type` is an ADT object type code such as `CLAS/OC`, and it
  carries a `uri` and a `parentName`. The object directory speaks another: a
  program id, a short type and a name, `R3TR FUGR ZMCP_BLD_FGR_H1`. Merging
  them would produce a type where half the fields are always wrong and `type`
  means one thing or the other depending on which member was called.

  A request parameter, which is why it is here — the same reason
  `IObjectReference` survived 31.0.0 while the result shapes left: a consumer
  cannot call a member that takes one without being able to name the type.

- **`IAdtTransportObjectActions<TRemoved, TAdded, TTask, TActionLog>`** —
  `removeObject`, `addObject`, `createTask` and `readActionLog`.

  A transport listing already answers every `atom:link` a request and its
  tasks carry — `release`, `addobject`, `changeowner`, `newtask` — so that a
  caller follows an href rather than assembling a URL. Handing over the
  addresses of operations while declaring nothing that performs one leaves the
  caller building `tm:root` documents by hand, which is the layering this
  package exists to prevent.

  What it costs to lack them, measured on an on-premise system: deleting an
  ABAP object does not free its name, because the object-directory entry stays
  on the request that carried it. Until it is detached a create of the same
  name is refused with `CTS_WBO_API 019` — even passing that same request as
  `corrNr` — and the ways out are releasing the whole request, shipping
  everything else in it, or SE09. Reported as fr0ster/mcp-abap-adt#221,
  implemented in fr0ster/mcp-abap-adt-clients#151.

  Four members and no composite: the order a caller uses them in, and what
  they do when `addObject` is refused, is theirs.

## [1.1.0] - 2026-09-19

### Added

- **`IAssertionValidator`** — establishes that a SAML assertion is genuine,
  addressed to the caller, currently valid, and answers a request that was
  actually made, rejecting by throwing with a reason naming the check that
  failed. Validation is a strategy, like everything else pluggable here: a
  consumer with a trust model this package cannot anticipate can replace it
  wholesale, while the shipped default (arriving in a later `auth-providers`
  release) verifies the signature and refuses anything it cannot place.
- **`AssertionContext`** — what a provider knows about the login an assertion
  is answering: the expected `InResponseTo`, the audience, the ACS URL, and an
  optional trusted issuer for a validator that establishes trust some other way.
- **`ValidatedAssertion`** — what a validated assertion yields: an expiry that
  is never later than either the assertion's own `Conditions` or the bearer
  confirmation that was accepted, identity fields, and both the raw wire
  response and the signed XML that verified — kept distinct because holding the
  former does not make every byte of it trustworthy.
- **`IAssertionReplayStore`** and **`AssertionReplayKey`** — remembers
  assertions so a replay is refused, keyed by issuer and assertion ID together,
  since an assertion ID is unique only within the identity provider that minted
  it.
- **`ASSERTION_ERROR_CODES`** and **`AssertionErrorCode`** — the codes an
  assertion validator refuses with, starting with `ASSERTION_VALIDATION_ERROR`.
  They are their own set rather than additions to `TOKEN_PROVIDER_ERROR_CODES`:
  that set describes what can go wrong with ANY token provider, and SAML is one
  authentication mechanism among several, so it must not widen a contract every
  provider shares. A mechanism brings its own codes, as the store and network
  layers already do. Existing declarations are therefore untouched, and
  `tools/baseline-44.0.0.json` needs no regeneration.

## [1.0.0] - 2026-09-16

### Added

- The package. Its contracts moved unchanged from `@mcp-abap-adt/interfaces`
  44.0.0, which re-exports them, deprecated, from 45.0.0. Why: decision 26 in
  `docs/architecture/DECISIONS.md`.
