# @mcp-abap-adt/adt-clients

[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/badges/StandWithUkraine.svg)](https://stand-with-ukraine.pp.ua)

TypeScript clients for SAP ABAP Development Tools (ADT).

> **Upgrading from 22.x?** 23.0.0 makes this package interpret nothing: every
> member answers the document SAP sent unless you give it a reading when you
> build it, and judges nothing unless you pass `analyse` with the call. Every
> reading and verdict it used to apply is a strategy of
> your own. The connection
> contract moved to `@mcp-abap-adt/interfaces-adt-connection`.
> [`docs/usage/MIGRATION-23.md`](docs/usage/MIGRATION-23.md) has the replacing
> code for every removed behaviour.
>
> **From 18.x?** Read [`docs/usage/MIGRATION-19.md`](docs/usage/MIGRATION-19.md)
> first: 19.0.0 is where members became one endpoint call each.
>
> **From 49.x?** 50.0.0: `IAtcResults` requires `loadedResult` and
> `objectSet`, the result slots of `getAtc()`'s new `loadResult` and
> `getObjectSet`. A set of your own spreads `atcDocuments` or adds both. See
> [`docs/usage/MIGRATION-50.md`](docs/usage/MIGRATION-50.md).
>
> **From 48.x?** 49.0.0 (on `interfaces-adt` ^34.2.0, with adt-strategies
> 0.30.0; Node 22 or later): one member, one endpoint, one request. An
> activation member sends the activation alone and no longer reads the
> inactive list after a checklist that does not state its outcome — the
> caller reads it (`getInactiveObjects`) and hands it to `analyseActivation`;
> `answeringActivation` is gone. `getTableSettings().patchMetadata` is gone:
> a settings change is `readMetadata`, the pure `patchTableSettings` and
> `updateMetadata` with the read's ETag. A utilities result set is an
> `AdtUtilResults`: it names the `objectOutline` and `navigationTarget` slots,
> which `getObjectOutline` and the new `getNavigationTarget` read through (a set
> spreading `utilDocuments` has both). See
> [`docs/usage/MIGRATION-49.md`](docs/usage/MIGRATION-49.md).
>
> **From 47.x?** 48.0.0 (on `interfaces-adt` ^33.0.0, with adt-strategies
> 0.29.0): a member requires the object's name, a create every field its
> request reads, a write its `lockHandle` (and its `source`); a message class
> message is four members of one request each, and its write is your recipe;
> a call naming `E` passes `analyse`, and its answer is `E | IAdtError`;
> `AdtBatchConnection.makeAdtRequest` takes no type parameters and
> `AdtClientsWS.request` is typed by a reader; the old abapGit `link` and
> `checkExternalRepo` forms are gone. See
> [`docs/usage/MIGRATION-48.md`](docs/usage/MIGRATION-48.md).
>
> **From 46.x?** 47.0.0 (with adt-strategies 0.28.0): `INamedItem.description`
> is optional; `SystemMessages.getById` is gone (SAP routes no single
> message); the system-message and gateway-error readings answer what SAP
> writes. See [`docs/usage/MIGRATION-47.md`](docs/usage/MIGRATION-47.md).
>
> **On a cloud client, 46.1.0** (on `interfaces-adt` ^30.1.0) requires
> `isWritableByAMDP` in a settings write — 46.0.0 reset it on every cloud
> write. See the [CHANGELOG](CHANGELOG.md) and "A table's technical
> settings" below.
>
> **From 45.x?** 46.0.0 (on `interfaces-adt` ^30.0.0) adds `getTextElements()`
> and `getTableSettings()`, and where-used of `PROG/PX` names its
> `container`: a where-used call whose code is a variable of the whole union
> excludes `PROG/PX` or handles it apart. See
> [`docs/usage/MIGRATION-46.md`](docs/usage/MIGRATION-46.md).
>
> **From 44.x?** 45.0.0 (on `interfaces-adt` ^27.0.0): `IUtilResults` has the
> required `objectActivation` slot, read by the new `getUtils().activateObjects`
> (`POST /activation`, for a system whose discovery lists no
> `/activation/runs`); every single-object activation takes
> `options.preauditRequested`; and after a silent checklist an activation reads
> the inactive list once and hands it to `analyse`. With adt-strategies 0.22.0,
> `analyseActivation` answers an activation that activated nothing as a
> failure. See [`docs/usage/MIGRATION-45.md`](docs/usage/MIGRATION-45.md).
>
> **From 42.x?** 43.0.0: a create invents no language — it writes and sends
> (`sap-language`) the one given, from the config else the system context,
> and nothing without one; `AdtFunctionModule.validate` requires a
> description; class create takes no `abstract` and program create no program
> type (SAP ignores both on create). See
> [`docs/usage/MIGRATION-43.md`](docs/usage/MIGRATION-43.md).
>
> **From 41.x?** 42.0.0 requires `packageName` in the config type of every
> `create` whose request needs a package (`AdtClass`, `AdtProgram`,
> `AdtDomain`, … — the list is in the migration note) and of
> `AdtProgram.validate` / `AdtInclude.validate`; a call without one no longer
> compiles. Any other `validate` without a package sends `packagename` empty
> instead of the text `undefined`. A call that passes a package sends the same request. See
> [`docs/usage/MIGRATION-42.md`](docs/usage/MIGRATION-42.md).
>
> **From 40.x?** 41.0.0 types every handler class by the values its result
> slots answer, not by the strategies: code that names a class's type
> parameter (`AdtClass<typeof classDocuments>`) names the values
> (`AdtClass<ResultValuesOf<typeof classDocuments>>`). `getX()` /
> `getX(results)` calls, and every request, are unchanged. See
> [`docs/usage/MIGRATION-41.md`](docs/usage/MIGRATION-41.md).
>
> **From 39.x?** 40.0.0 (on `interfaces-adt` ^25.0.0) types every read's
> version as `AdtReadVersion` — `active`, `inactive` or `workingArea` — and
> sends exactly the version it is given — none dropped, rewritten or
> defaulted: a read given no version sends none. The reads that dropped,
> rewrote or defaulted it on 39.x send a changed request. See [Name the version you mean](#adtobject-methods-with-long-polling-support)
> and [`docs/usage/MIGRATION-40.md`](docs/usage/MIGRATION-40.md).
>
> **From 38.x?** 39.0.0 (on `interfaces-adt` ^24.0.1) types the search filter
> by the release's search names: `getUtils().search({ objectType })` takes
> `'DEVC'`, `'STRU'` or a group (`'ABAP_TEST_COCKPIT'`), not a code
> (`'DEVC/K'`), and a 7.40 client takes only the eleven names 7.40 selects by.
> Where-used and the group members take interfaces-adt's typed references —
> `VIEW/DV` compiles, a function module names its group — so `getUtils()`
> satisfies `IAdtTypedWhereUsed<…, V>` and `IAdtTypedGroupLifecycle<…, V>`.
> See [Release variants and type codes](#release-variants-and-type-codes) and
> [`docs/usage/MIGRATION-39.md`](docs/usage/MIGRATION-39.md).
>
> **From 37.x?** 38.0.0 (on `interfaces-adt` ^23.1.1) is typed by the ADT type
> tables: a client is fixed to its release variant (`AdtClientOnPrem`,
> `AdtClientCloud`, `createAdtClient(connection, { variant })`), every type
> code is a code of the tables (the `AdtObjectType*` unions, friendly names,
> `FUNC` and the other codes no table holds are gone), an API with a parent
> takes it, and `updateMetadata` is there for fifteen more types. It also puts
> each contract where it is accepted: the result-set contracts (`IClassResults`,
> …) are imported from `@mcp-abap-adt/interfaces-adt`, and each factory answers
> its class — a consumer composes the contract it accepts from interfaces-adt.
> See [Release variants and type codes](#release-variants-and-type-codes),
> [The contract you accept is yours](#the-contract-you-accept-is-yours) and
> [`docs/usage/MIGRATION-38.md`](docs/usage/MIGRATION-38.md).
>
> **From 36.x?** 37.0.0 (on `interfaces-adt` ^20.1.0) makes
> `getSystemInformation` answer an `IAdtResponse` — present, absent (a `404`)
> or failed — and adds the required `objectProperties` slot to `IUtilResults`
> for the new `getUtils().getObjectProperties`. See
> [System-capability helpers](#system-capability-helpers) and
> [`docs/usage/MIGRATION-37.md`](docs/usage/MIGRATION-37.md).
>
> **From 35.x?** 36.0.0 (on `interfaces-adt` ^20.0.0) makes a request's
> `Accept` and `Content-Type` yours: the members listed in
> [A request's own headers](#a-requests-own-headers) take them as the required
> `options.headers` and send exactly that pair. See
> [`docs/usage/MIGRATION-36.md`](docs/usage/MIGRATION-36.md).

## Features

- ✅ **Client API** – simplified interface for common operations:
  - `AdtClient` – high-level CRUD API; one member, one ADT request
  - `AdtExecutor` – execution API via `IExecutor` contracts (class/program, with profiling)
  - `AdtRuntimeClient` – runtime operations (traces, logs, dumps, ATC check runs)
  - `AbapDebugger`, `AmdpDebugger`, `MemorySnapshots` – the ABAP and AMDP debuggers and memory snapshots, each on connections the caller opens
  - `AdtClientsWS` – realtime WebSocket facade for event-driven workflows
  - `AdtAbapGitClient` – standalone client for SAP-official ADT-integrated abapGit (`/sap/bc/adt/abapgit/*`); available on cloud and modern on-prem (ABAP Platform 2022+)
- ✅ **ABAP Unit test support** – run and manage ABAP Unit tests (class and CDS view tests)
- ✅ **Stateful session management** – maintains `sap-adt-connection-id` across operations
- ✅ **Lock registry** – persistent `.locks/active-locks.json` with CLI tools for recovery
- ✅ **TypeScript-first** – full type safety with comprehensive interfaces
- ✅ **Response headers are normalized** – ADT response headers can be non-string; normalize before parsing in contributors’ code
- ✅ **Public API is clients + supporting types** – internal builders and low-level utilities are not exported from the package root

## Responsibilities and Design Principles

### Core Development Principle

**Interface-Only Communication**: This package follows a fundamental development principle: **all interactions with external dependencies happen ONLY through interfaces**. The code knows **NOTHING beyond what is defined in the interfaces**.

This means:
- Does not know about concrete implementation classes from other packages
- Does not know about internal data structures or methods not defined in interfaces
- Does not make assumptions about implementation behavior beyond interface contracts
- Does not access properties or methods not explicitly defined in interfaces

This principle ensures:
- **Loose coupling**: Clients are decoupled from concrete implementations in other packages
- **Flexibility**: New implementations can be added without modifying clients
- **Testability**: Easy to mock dependencies for testing
- **Maintainability**: Changes to implementations don't affect clients

### Package Responsibilities

This package is responsible for:

1. **ADT operations**: Provides high-level and low-level client APIs for interacting with SAP ABAP Development Tools (ADT)
2. **Object management**: CRUD operations for ABAP objects (classes, interfaces, programs, etc.)
3. **Session management**: Maintains session state across operations using `sap-adt-connection-id`
4. **Lock management**: Handles object locking with persistent registry

#### What This Package Does

- **Provides ADT clients**: `AdtClient` and specialized clients for ADT operations
- **Manages locks**: Lock registry with persistent storage and CLI tools
- **Handles requests**: Makes HTTP requests to SAP ADT endpoints through connection interface — one request per member
- **Relays answers**: Hands back what SAP sent, read by the result strategy you built the implementation with and judged by the `analyse` you pass with the call

#### What This Package Does NOT Interpret

Nothing. Which part of a document you want, and whether an answer is a failure,
are decisions about your system and your task; since 23.0.0 no member takes
either on your behalf. The shipped result sets answer documents as they arrived;
the readings and verdicts that used to be applied here are strategies of
your own, which you pass by name. See [Strategies](#strategies-what-an-answer-becomes-and-whether-it-failed).

#### What This Package Does NOT Do

- **Does NOT handle authentication**: Authentication is handled by `@mcp-abap-adt/connection`
- **Does NOT manage connections**: Connection management is handled by `@mcp-abap-adt/connection`
- **Does NOT validate headers**: Header validation is handled by `@mcp-abap-adt/header-validator`
- **Does NOT store tokens**: Token storage is handled by `@mcp-abap-adt/auth-stores`
- **Does NOT orchestrate authentication**: Token lifecycle is handled by `@mcp-abap-adt/auth-broker`

### External Dependencies

This package interacts with external packages **ONLY through interfaces**:

- **The contract packages** — the single definition site for every public type this package exposes (see [Type System](#type-system)). Their *types* are part of this package's public API; import them from the package that declares the name you need, not from the deprecated `@mcp-abap-adt/interfaces` facade:

  | package | what this package takes from it |
  |---|---|
  | [`@mcp-abap-adt/interfaces-adt`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-adt) `^34.11.0` | the ADT type tables (`ADT_TYPES_ONPREM`, `ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740`) and their code types (`AdtTypeCode`, …), the ABAP Unit run registry (`ABAP_UNIT_RUN_TYPES`, `AbapUnitRunObjectType`, `AbapUnitRunTarget`), the capability atoms, every object's config, the result-set contracts, `IAdtAnsweredObject`, `IAdtResponse`, `IAnalyse`, `IAdtAnalyseOptions`, `IAdtHeaders`, `IResultStrategy`, `ADT_NO_FAILURE`, `ADT_TASK_TYPE` |
  | [`@mcp-abap-adt/interfaces-adt-connection`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-adt-connection) `^5.3.1` | `IAbapConnection` (its `makeAdtRequest(options)` takes no type parameter and answers `IAdtWireResponse`, `data: unknown`), `IAdtWireResponse`, `IAbapRequestOptions`, the connection capability atoms, `ADT_SESSION_ERROR`, `AdtSessionLoss` |
  | [`@mcp-abap-adt/interfaces-network`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-network) `^2.0.1` | `IWebSocketTransport` and its four companions, `HttpError` |
  | [`@mcp-abap-adt/interfaces-utils`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-utils) `^1.1.1` | `ILogger`, `LogLevel`, `XmlNode` |
  | [`@mcp-abap-adt/interfaces-auth`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-auth) `^7.5.0` — **dev only** | `IAuthProvider`, for the test helpers that open a session |
  | [`@mcp-abap-adt/interfaces-auth-sap`](https://www.npmjs.com/package/@mcp-abap-adt/interfaces-auth-sap) `^4.0.0` — **dev only** | `ISapConfig`, to build a connector in one unit test |

  Taking them by name is what keeps a consumer off one release rate for every contract: `interfaces-utils` has had two releases ever, and a package that needs only `ILogger` should move at that pace rather than at ADT's. The `@mcp-abap-adt/interfaces` facade is **deleted** — npm still serves 51.0.0 to anyone pinned to it and nothing further ships there.

  **The connection has its own package since 23.0.0.** `interfaces-adt` 11 moved the connection contract to `@mcp-abap-adt/interfaces-adt-connection` and does not re-export it: the object contracts had three majors in one day, none touching the connection, and a connector had to follow each of them or install a second copy. Import `IAbapConnection` from there.

  **The connection's `makeAdtRequest` takes no type parameter since 45.5.0** (`interfaces-adt-connection` 5): `makeAdtRequest(options: IAbapRequestOptions): Promise<IAdtWireResponse>`, the answer's `data` `unknown` until the caller reads it. A connection written to that signature is taken wherever this package takes a connection (`new AdtClient(connection)`, `createAdtClient`, the runtime client, the executor), and so is a connection whose method is still generic (`@mcp-abap-adt/connection`'s), since a generic method is assignable to the plain one. Code that called `makeAdtRequest<T>(…)` on an `IAbapConnection` drops the type argument and narrows `data` where it reads it.

  Earlier moves, still in force: `HttpError` is `-network`'s and `XmlNode` is `-utils`'s (both since `interfaces-adt` 9.0.0).
- **`@mcp-abap-adt/connection`**: Uses the `IAbapConnection` interface for HTTP requests — does not know about the concrete connection implementation. It is a **dev** dependency; consumers supply their own implementation.
- **Readings and verdicts are yours**: a result strategy (`IResultStrategy`) per slot, an `analyse` (`IAnalyse`) per call, both contracts of `@mcp-abap-adt/interfaces-adt`. This package ships none and depends on no package of them; what its own abapGit client reduces its answers with is internal.
- **Other direct dependencies**: `@mcp-abap-adt/logger`, `axios` and `fast-xml-parser` (see `package.json`); everything else happens through the contract packages above

> **Coming from 17.x?** 18.0.0 is a breaking release — see
> [docs/usage/MIGRATION-18.0.md](docs/usage/MIGRATION-18.0.md) for what changes
> and why.

## Installation

### As npm Package

```bash
# Install globally for CLI tools
npm install -g @mcp-abap-adt/adt-clients

# Or install in project
npm install @mcp-abap-adt/adt-clients
```

## Architecture

### Public API

1. **AdtClient** (High-level, recommended)
   - CRUD operations, one ADT request per member
   - Factory pattern: `client.getClass()`, `client.getProgram()`, etc.
   - Every answer is a contract — a result or a failure, never a throw
   - Utility functions via `client.getUtils()` — `getSqlQuery` wraps a line whose code (its comment not counted) is longer than 255 characters as written (UTF-16 code units, as ABAP counts them) at the last break point within 255, never inside a literal, and sends every line break as its `lineBreak` — `'crlf'` (the default: SAP_BASIS 751 ends a line only there) or `'lf'`; a token with no such point goes as it is, and SAP's answer is yours ([why](docs/usage/CLIENT_API_REFERENCE.md))
   - Example: `await client.getClass().create({...}, { headers })` — the POST, and nothing else
   - **Fixed to a release variant** (since 38.0.0): `AdtClientOnPrem` (S/4HANA 2025, `ADT_TYPES_ONPREM`), `AdtClientCloud` (ABAP cloud, `ADT_TYPES_CLOUD`), or a plain `AdtClient` served what both serve. A factory or member the variant's table lacks does not compile — see [Release variants and type codes](#release-variants-and-type-codes)
   - **Legacy systems (SAP_BASIS 7.40, measured on 7.40 SP04) are a separate package**, [`@mcp-abap-adt/adt-clients-legacy`](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/README.md): its `AdtClientLegacy` and `AdtExecutorLegacy` extend this package's classes. The consumer declares the system type by constructing them over an RFC connection (`new AdtClientLegacy(connection, logger)`); nothing here detects a system, and `createAdtClient(connection, { variant })` answers the declared modern variant's client and sends no request. They are **RFC clients**, supported and measured on SAP_BASIS 7.40 SP04 over RFC only — HTTP to a legacy system is unsupported. What each member does on 7.40 is in that package's [README](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/README.md) and [LEGACY.md](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/docs/LEGACY.md)

2. **AdtRuntimeClient**
   - Stable runtime operations for traces, dumps, logs, feeds, ATC check runs, and more
   - Factory accessors: `getProfiler()`, `getCrossTrace()`, `getSt05Trace()`, `getApplicationLog()`, `getAtc()`, `getAtcLog()`, `getAtcCheckCatalogue()`, `getDdicActivation()`, `getDumps()`, `getFeeds()`, `getSystemMessages()`, `getGatewayErrorLog()`, `getKeywordDocumentation()`
   - `getKeywordDocumentation()` reads the ABAP keyword documentation (`/sap/bc/adt/docu/abap/langu`), one member per form, one `GET` each, every parameter as given: `query` (`query=`, measured `200` on ABAP cloud and on premise; a term with no hit answers `200` with a "Not found" page), `topic` (`object=`, the form the documentation's own links use, which no discovery template announces; follow a link with its `version` — the page without it differs), and `position` (`uri=`: `200`, but for every position measured it answered the documentation's start page, so what a position resolves to is unverified). `docuPage` (a strategy of your own) reads a page's title, text, links and version choices. See [ERRATA](docs/usage/ERRATA.md)
   - The definitions of application log objects, job catalogs and job templates (`APLO/TYP`, `SAJC`, `SAJT`) are `AdtClient`'s `getApplicationLog()`, `getApplicationJobCatalog()` and `getApplicationJobTemplate()`, gated by the type tables: `getObject` (the object document) and `getSource` (the JSON definition), one `GET` each, the name percent-encoded with its case as given. They read definitions, not log entries or job runs. `AdtRuntimeClient.getApplicationLog()` answers the same handler
   - Each takes an optional result set (`getProfiler({ ...profilerDocuments, list: profilerTraceEntries })`) and builds a fresh implementation per call — nothing is cached, so one caller's readings never become another's
   - A trace reading that throws (`traces: <field> is missing` for an answer that lacks a field its result type requires) surfaces as itself — see [Profiler Traces](docs/usage/CLIENT_API_REFERENCE.md#profiler-traces)
   - `getAtc()` runs ATC checks; `getAtcLog()` reads the execution and check-failure logs. Same subject, different resources — see [ATC check runs](docs/usage/CLIENT_API_REFERENCE.md#atc-check-runs)
   - `getAtcCheckCatalogue()` (since 50.1.0) reads what a check variant is built from: `readFormTemplate()` (the whole catalogue of checks and their parameters, `GET /sap/bc/adt/atc/checkvariants/formtemplate`, about 330 KB on premise) and `readCheckDefaults(checkName)` (one check's default parameter values, `?test=<check>`, JSON). Its own result set, `IAtcCheckCatalogueResults`; `IAtcResults` is unchanged — see [ATC check variants](#atc-check-variants)

3. **AdtExecutor**
   - Typed execution API based on `IExecutor`
   - Executors:
     - `getClassExecutor()` for `classrun`
     - `getClassTestRunner()` for a class's ABAP Unit tests: `run`, `getStatus`, `getResult` (asynchronous, the default), or `runSync` (synchronous)
     - `getProgramTestRunner()` for a report's ABAP Unit tests, in its source or its includes — `run` (asynchronous, the default) or `runSync`
     - `getFunctionGroupTestRunner()` / `getFunctionModuleTestRunner()` for a function group's tests, or a module's — `run` (asynchronous, the default) or `runSync`
     - `getAbapUnitTestRunner()`, the generic runner: `run` of an object target of any type the run registry `ABAP_UNIT_RUN_TYPES` lists (a class include, a CDS view's assigned tests, …) or of a package target, `runSync` of ADT URIs, `getStatus`, `getResult`
     - `getProgramExecutor()` for `programrun` (on-premise systems)
   - Methods: `run`, `runWithProfiler`, and trace scheduling (`scheduleTrace`, `listRequests`, `getRequestsByUri`, `listObjectTypes`, `listProcessTypes`)
   - Each executor factory takes an optional result set, like the runtime client's
   - `createAdtExecutor(connection)` returns `AdtExecutor`, like `createAdtClient` detecting nothing. The legacy executor, `AdtExecutorLegacy` of `@mcp-abap-adt/adt-clients-legacy` (SAP_BASIS 7.40 SP04, over RFC), runs ABAP Unit through the synchronous `/abapunit/testruns` request for every runner, and refuses without a request what 7.40 does not serve — the class run (`/oo/classrun`, measured `404`), `getStatus`/`getResult` (no run id) and a function module's `run` (it names no group) — and, until a run measures them, what 7.40 SP04 does not advertise: the program run (`programrun`) and the trace type lists — see [LEGACY.md](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/docs/LEGACY.md#abap-unit-runners-and-executors)

4. **AdtAbapGitClient**
   - Standalone, not a factory on `AdtClient`: `AdtAbapGitClient.create(connection, { logger? })` answers the shipped documents (`abapGitDocuments`), `AdtAbapGitClient.create(connection, { logger?, results })` the caller's (since 38.0.0); `new AdtAbapGitClient(connection, { logger?, results })` takes its results always (the options argument, `contentTypeVersion`, was removed in 36.0.0)
   - `pull`, `unlink({ repositoryId })`, `listRepos`, `getErrorLog(logLink)` — one request each; `pull` does not wait. The legacy `link` and `checkExternalRepo` forms are gone since 48.0.0
   - `new AdtAbapGitClient(connection, { results })` takes a facts reader for every one of the 14 new-form slots (`FactsReaders<T>`; spread `abapGitFactsDefaults`) and names `T`; `create` fills them (48.0.0)
   - Since 46.2.0, the new forms, addressed by the repository's key: `listReposQuiet`, `pullRepo`, `pullRepoInDialog`, `getModifiedObjects`, `getStatus`, `getRunLog`, `getStaging`, `push`, `checkRepo`, `getFile`, `getBranchInfo`, `switchBranch`, and `link` / `checkExternalRepo` given `options.credentials` (`IAbapGitCredentials`, or `null` for an anonymous call). Each answers the facts the client's own reducer reduces SAP's answer to, and fails with an `IAbapGitStructuredError` (fixed words, the status, the T100 key) — never SAP's text; each sends `timeout: 0`, `noLog`, `noResend` and `stateless`. `getFile` returns the file's exact text over HTTP only with `@mcp-abap-adt/connection` 25.2.0 or later, which honours its `rawText` flag. The legacy forms (`pull({ pullLink })`, `getErrorLog(logLink)`, `remoteUser`/`remotePassword`) keep 46.1.0's behaviour, deprecated; `pull` and `getErrorLog` send only the link a key would build. See [CLIENT_API_REFERENCE.md](docs/usage/CLIENT_API_REFERENCE.md#abapgit-new-forms-4620)

5. **AdtClientsWS**
   - Realtime request/event facade over `IWebSocketTransport`
   - Example: `await wsClient.request('<operation>', { … })` against a backend that speaks its envelope

6. **AbapDebugger, AmdpDebugger, MemorySnapshots**
   - Standalone, from `@mcp-abap-adt/adt-clients/runtime` or the root: `AbapDebugger.create(connection, { logger?, onConflict? })` answers the shipped documents (`abapDebuggerDocuments`), `AbapDebugger.create(connection, { results, logger?, onConflict? })` the caller's; likewise `AmdpDebugger.create` and `MemorySnapshots.create` (`{ logger?, results? }`, since 38.0.0). `new AbapDebugger(connection, { results, logger?, onConflict? })` takes its results always
   - One member per request, contracts `IAbapDebugger`, `IAmdpDebugger`, `IMemorySnapshots` from `@mcp-abap-adt/interfaces-adt` (since contract 18 and clients 32)
   - **The identity states its mode.** `{ debuggingMode: 'user', requestUser, terminalId, ideId }`, or `{ debuggingMode: 'terminal', terminalId, ideId }`; `attach` takes the identity, not the user. A terminal-mode listener catches a run that carries its ids: `run(target, { debuggee: { terminalId, ideId } })` sends them in `SAP-PASSPORT` (since 29.1.0)
   - **Breakpoints are replaced, not added to.** `setBreakpoints` and `syncBreakpoints` replace the identity's set, and `stopListener` deletes it: arm the whole set in one call
   - **Two sessions.** The ABAP listener holds one stateful connection; each debuggee caught is attached on a new one, routed to its application server. The AMDP debugger answers events on one session and takes commands on another
   - See [Debugging](docs/usage/CLIENT_API_REFERENCE.md#debugging)

## Supported Object Types

What the library serves is declared by the ADT type tables of
`@mcp-abap-adt/interfaces-adt`, one per release variant; the factory is the
API, the codes are the tables'. ✅ the variant's table holds the API, — it does
not (the factory does not compile there). 7.40 is `AdtClientLegacy` of
`@mcp-abap-adt/adt-clients-legacy`, which serves less than its table lists
where 7.40 is not measured (its [LEGACY.md](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/docs/LEGACY.md)).

| Object type | Factory | Codes | On premise | Cloud | 7.40 |
|---|---|---|---|---|---|
| Classes | `getClass()` | `CLAS/OC` | ✅ | ✅ | ✅ |
| Behavior implementations | `getBehaviorImplementation()` | `CLAS/OC` | ✅ | ✅ | — |
| Behavior definitions | `getBehaviorDefinition()` | `BDEF/BDO` | ✅ | ✅ | — |
| Interfaces | `getInterface()` | `INTF/OI` | ✅ | ✅ | ✅ |
| Programs | `getProgram()` | `PROG/P` | ✅ | ✅ | ✅ |
| Includes | `getInclude()` | `PROG/I` | ✅ | ✅ | ✅ |
| Enhancements | `getEnhancement()` | `ENHO/XHH`, `ENHO/XHB`, `ENHS/XSB` | ✅ | ✅ | — |
| Function groups | `getFunctionGroup()` | `FUGR/F` | ✅ | ✅ | ✅ |
| Function modules | `getFunctionModule()` | `FUGR/FF`, under its group | ✅ | ✅ | ✅ |
| Function includes | `getFunctionInclude()` | `FUGR/I`, under its group | ✅ | ✅ | ✅ |
| Domains | `getDomain()` | `DOMA/DD` | ✅ | ✅ | — |
| Data elements | `getDataElement()` | `DTEL/DE` | ✅ | ✅ | — |
| Structures | `getStructure()` | `TABL/DS` | ✅ | ✅ | — |
| Append structures | `getAppendStructure()` | `TABL/DS` | ✅ | ✅ | — |
| Tables | `getTable()` | `TABL/DT` | ✅ | ✅ | — |
| Technical settings of a table | `getTableSettings()` | `TABL/DTT` | ✅ | ✅ | — |
| Text elements of a program, a class or a function group | `getTextElements()` | `PROG/PX`, `CLAS/OCX` | ✅ | ✅ | — |
| Table types | `getTableType()` | `TTYP/DA` | ✅ | ✅ | — |
| DDL sources (CDS views) | `getDdl()` | `DDLS/DF` | ✅ | ✅ | ✅ |
| Access controls | `getAccessControl()` | `DCLS/DL` | ✅ | ✅ | — |
| Metadata extensions | `getMetadataExtension()` | `DDLX/EX` | ✅ | ✅ | — |
| Service definitions | `getServiceDefinition()` | `SRVD/SRV` | ✅ | ✅ | — |
| Service bindings | `getServiceBinding()` | `SRVB/SVB` | ✅ | ✅ | — |
| Scalar functions | `getScalarFunction()` | `DSFD/SCF` | ✅ | ✅ | — |
| Scalar function implementations | `getScalarFunctionImplementation()` | `DSFI/SFI` | ✅ | ✅ | — |
| Transformations | `getTransformation()` | `XSLT/VT` | ✅ | ✅ | — |
| Type groups | `getTypeGroup()` | `TYPE/DG` | ✅ | ✅ validation, reads and versions only | — |
| Adobe forms | `getAdobeForm()` (`AdtClientOnPrem`), the source (data provider) by `update`, the layout by `readLayout` / `updateLayout` (on an active form after `updateMetadata`), the XSD by `readSchema` | `SFPF/5F` | ✅ | — | — |
| ATC check variants | `getCheckVariant()` (`AdtClientOnPrem`), the document (its checks and their values) by `readMetadata` / `updateMetadata` | `CHKV/TYP` | ✅ | — | — |
| Message classes | `getMessageClass()` | `MSAG/N` | ✅ | ✅ | ✅ |
| Messages | `getMessageClassMessage()` | `MSAG/NN`, read from its class | ✅ | ✅ | ✅ |
| Packages | `getPackage()` | `DEVC/K` | ✅ | ✅ | — |
| Authorization fields | `getAuthorizationField()` | `AUTH` | ✅ | ✅ | — |
| Feature toggles | `getFeatureToggle()` | `FTG2/FT` | ✅ | ✅ | — |
| Local includes of a class | `getLocalTestClass()`, `getLocalTypes()`, `getLocalDefinitions()`, `getLocalMacros()` | — | ✅ | ✅ | ✅ |
| Transport requests | `getRequest()` | — | ✅ | ✅ | ✅ |

Which operations each code has — `source`, `updateMetadata`, `run`, … — is the
code's `operations` in the table; a member whose operation the variant's table
does not list for the code does not compile (`getProgram().updateMetadata()`
on a cloud client, say).

`getEnhancement().updateMetadata()` writes the whole object document from
`options.source` under the caller's lock, then the caller unlocks and activates.
This writes BAdI spot definitions and container implementations; the result slot
is `metadataUpdated`. See the [BAdI example](docs/usage/CLIENT_API_REFERENCE.md#enhancements-and-their-hosts).

Class, program and function-group handlers also expose `readEnhancementElements`
and `readEnhancementOptions` (`IAdtEnhancementHost`). `getInclude()` exposes
both through `IAdtIncludeEnhancementHost`, with `context` set to the main
program name. The default answers XML; custom result sets provide
`enhancementElements` and `enhancementOptions`. These reads live on the hosts,
not `AdtUtils`. See [enhancement examples](docs/usage/CLIENT_API_REFERENCE.md#enhancements-and-their-hosts).

A client's `getInclude()` also reads the include's main programs:
`readMainPrograms` (`IAdtMainProgramsReadable`, result slot `mainPrograms`),
one GET of `…/programs/includes/{name}/mainprograms`. It answers
`adtcore:objectReferences`, one reference per main program — a program
(`PROG/P`), or a function group (`FUGR/F`) for its includes — and none for an
include no program includes directly. Both modern tables list it since
interfaces-adt 34.2.0 (its ABAP cloud `PROG/I` row).

## Quick Start

### Using AdtClient (Recommended - High-Level CRUD API)

> The examples import their readings from `./readings`: the reading of an answer is yours, and this library ships none. The reference readings they name are in the source of the last `@mcp-abap-adt/adt-strategies` (0.30.7), at [tag `adt-strategies-v0.30.7`](https://github.com/fr0ster/mcp-abap-adt-clients/tree/adt-strategies-v0.30.7/packages/adt-strategies/src): copy what you use.

```typescript
import { BasicAuthProvider } from '@mcp-abap-adt/auth-providers';
import {
  AdtOnPremConnector,
  OnPremHttpTransport,
} from '@mcp-abap-adt/connection';
import { AdtClientOnPrem, utilDocuments } from '@mcp-abap-adt/adt-clients';
import {
  utilSearchHits,
  utilWhereUsedReferences,
} from './readings'; // your own strategies

const config = {
  url: 'https://your-sap-system.example.com',
  client: '100',
  authType: 'basic' as const,
  username: process.env.SAP_USERNAME!,
  password: process.env.SAP_PASSWORD!,
};

// Three things, all stated by you: which system (the connector), which
// credential (the provider), and which wire (the transport). Since
// @mcp-abap-adt/connection 6.0.0 nothing is inferred — for ABAP Cloud take
// AdtCloudConnector + CloudHttpTransport instead; connection 16's
// createConnection({ system, transport, … }) states the same two facts. One
// instance is one SAP session: after disconnect() a new session is a new
// instance.
const connection = new AdtOnPremConnector(
  config,
  new BasicAuthProvider(config.username, config.password),
  new OnPremHttpTransport(() => ({}), console, {
    client: config.client,
    baseUrl: config.url,
  }),
  console,
);

// Required: a request on a connection nobody opened is refused before it is
// sent, and connect() fails if the server opened no session — rather than
// surfacing later as `400 Session not found` mid-edit.
await connection.connect();

// The release variant is yours to declare, like the system: an on-premise
// client is typed by ADT_TYPES_ONPREM (AdtClientCloud for ABAP cloud).
const client = new AdtClientOnPrem(connection, console);

// One member, one request: this is the POST that makes the class shell.
// Writing its source and activating it are calls of your own, below.
// The request's Accept and Content-Type are yours (see "A request's own
// headers" for the pairs).
await client.getClass().create(
  {
    className: 'ZCL_TEST',
    packageName: 'ZPACKAGE',
    description: 'Test class',
  },
  { headers: CLASS_DOCUMENT },
);

// The lock window is yours: lock, write, unlock, activate — in the order you
// choose, each answering its own contract. Deleting works the same way:
// `checkDeletion()` asks whether it can go, `delete()` does it.
const target = { className: 'ZCL_TEST' };
const locked = await client.getClass().lock(target);
if (locked.ok) {
  // The handle SAP sent — '' if it sent none, which is yours to judge.
  const lockHandle = locked.getResult().value;
  await client
    .getClass()
    .update(target, { headers: SOURCE, source, lockHandle });
  await client.getClass().unlock(target, lockHandle);
}
await client.getClass().activate(target, { headers: ACTIVATION });

// Every member answers a contract: a result or a failure, and the compiler
// makes you say which you are reading. What the result *is* was chosen when
// the implementation was built: the shipped set answers documents as they
// arrived, and a reading of your own gives a shape.
const utils = client.getUtils({
  ...utilDocuments,
  search: utilSearchHits,
  whereUsed: utilWhereUsedReferences,
});

// The filter is a search name of the release's object types list — `CLAS`,
// an alias such as `STRU` (structures alone), a group — not a code.
const found = await utils.search({ query: 'Z*', objectType: 'CLAS' });
if (found.ok) {
  found.getResult().value;        // ISearchResult[] — the document, without utilSearchHits
} else {
  found.getError().origin;        // 'connection' | 'refusal'
  found.getError().message;       // what SAP said, verbatim
}

// Where-used: the scope, edited, then the search. Three calls since 19.0.0,
// because they are three requests — and what to do when a system has no
// /usageReferences/scope sub-resource (some S/4 releases 404 it) is a decision
// about your system, so it is yours rather than a fallback hidden in here.
const scope = await utils.getWhereUsedScope(
  { object_name: 'ZMY_TABLE', object_type: 'TABL/DT' },
  { headers: WHERE_USED_SCOPE },
);
if (!scope.ok) {
  // A refusal is an answer, not an exception flying past. `origin` says which
  // remedy applies: restore the channel, or ask the server something else —
  // two different problems that "something went wrong" hides.
  throw new Error(scope.getError().message);
}

// No request: it rewrites the document the call above returned.
const narrowed = utils.modifyWhereUsedScope(scope.getResult().value, {
  enableOnly: ['TABL/DS', 'TABL/DT'],  // or disable: ['CLAS/OC']
});

const answer = await utils.getWhereUsed(
  { object_name: 'ZMY_TABLE', object_type: 'TABL/DT', scopeXml: narrowed },
  { headers: WHERE_USED },
);

// `utilWhereUsedReferences` above is the shape the old member returned,
// offered by name rather than imposed. Without it, this is the document.
if (answer.ok) {
  const references = answer.getResult().value;
  console.log(`Found ${references.totalReferences} references`);
  for (const ref of references.references) {
    // `type` for a code of the tables, `unknownType` for any other text.
    console.log(`${ref.name} (${ref.type ?? ref.unknownType}) in ${ref.packageName}`);
  }
}
```

### Using AdtClientsWS (Realtime)

```typescript
import { AdtClientsWS } from '@mcp-abap-adt/adt-clients';
import type { IWebSocketTransport } from '@mcp-abap-adt/interfaces-network';

const transport: IWebSocketTransport = createYourTransport();
// No deadline unless you set one: a request waits for its correlated answer.
// `requestTimeoutMs` (client-wide) or `{ timeoutMs }` per request asks for one.
const wsClient = new AdtClientsWS(transport, console);

await wsClient.connect('wss://your-realtime-endpoint');

const answer = await wsClient.request('<operation>', { /* payload */ }); // unknown
// Typed by what your reader makes of the payload (48.0.0); a reader that
// throws rejects this request alone.
const status = await wsClient.request('<operation>', undefined, { read: readStatus });
```

### Using AdtExecutor (Execution API)

```typescript
import { AdtExecutor, programExecutorDocuments } from '@mcp-abap-adt/adt-clients';
import { traceSchedulingProfilerId } from './readings'; // your own strategies

const executor = new AdtExecutor(connection, console);

// Class execution
await executor.getClassExecutor().run({ className: 'ZCL_MY_CLASSRUN' });

// Program execution (on-premise)
await executor.getProgramExecutor().run({ programName: 'ZMY_EXEC_REPORT' });

// Program execution under the profiler: schedule the trace, then run with the
// id it answered. Two requests, so two calls — the order is yours.
const programs = executor.getProgramExecutor({
  ...programExecutorDocuments,
  scheduled: traceSchedulingProfilerId,
});
const scheduled = await programs.scheduleTrace({
  headers: TRACE_PARAMETERS,
  allProceduralUnits: true,
  sqlTrace: true,
  allDbEvents: true,
});
if (scheduled.ok) {
  await programs.runWithProfiler(
    { programName: 'ZMY_EXEC_REPORT' },
    { profilerId: scheduled.getResult().value },
  );
}

// The run reports what it did, not what SAP will write afterwards: there is no
// trace id here. Find the trace with `runtime.getProfiler().list()` when you
// are ready — comparing against the ids you saw before the run, since position
// in the feed is not age.
```

### ABAP Unit

A unit test is not an object type: it is a local test class in a class's
`testclasses` include. So there is no unit-test handler — each part belongs to
the object it touches:

```typescript
import { classTestRunnerDocuments, createAdtExecutor } from '@mcp-abap-adt/adt-clients';
import { analyseUnitTest, analyseUnitTestStart, unitTestRunId } from './readings'; // your own strategies

// The tests: the class's testclasses include, under the class's lock.
const locked = await client.getClass().lock({ className: 'ZCL_UNDER_TEST' });
await client.getLocalTestClass().update(
  { className: 'ZCL_UNDER_TEST', source: testSource },
  { headers: SOURCE, lockHandle: locked.getResult().value },
);
await client.getClass().unlock({ className: 'ZCL_UNDER_TEST' }, locked.getResult().value);

// A CDS view's tests live in a class made for them. Whether the view can be
// tested with doubles is the view's question.
await client.getDdl().checkCdsTestDoubles('ZI_VIEW');

// Running is an executor's.
const runner = (await createAdtExecutor(connection)).getClassTestRunner({
  ...classTestRunnerDocuments,
  run: unitTestRunId,
});
const started = await runner.run('ZCL_UNDER_TEST', { analyse: analyseUnitTestStart });
const runId = started.getResult().value;
await runner.getStatus(runId, true);
const result = await runner.getResult(runId, { analyse: analyseUnitTest });
```

`run` takes a class name (every test class in it) or a list of
`{ containerClass, testClass }`. On a legacy system (`@mcp-abap-adt/adt-clients-legacy`,
measured on 7.40 SP04, over RFC) the runner's `run` sends the synchronous `/abapunit/testruns` request,
`<options>` included, and answers the finished result; `getStatus`/`getResult`
refuse without a request.

**The synchronous runner, `runSync`.** `run` starts a run on
`/sap/bc/adt/abapunit/runs`, which is then polled; that stays the default.
`runSync` is the other runner ADT has — one `POST /sap/bc/adt/abapunit/testruns`
answering the finished `aunit:runResult` — chosen explicitly by the caller.
Some systems have only this one (an on-prem S/4HANA 2023, SAP_BASIS 758, was
measured without `/abapunit/runs`); whether a system has `/runs` is in its
discovery, and reading that is the caller's — the library picks no runner by
release or by discovery.

```typescript
const result = await runner.runSync('ZCL_UNDER_TEST', { analyse: analyseUnitTest });
```

Its answer is read by the runner's `result` strategy, the one `getResult` uses:
on the measured systems (on premise and ABAP Cloud, 2026-10-22) both runners
answer the same document — `aunit:runResult` in `http://www.sap.com/adt/aunit`
— with the same methods and alerts. Two differences: the endpoint addresses
whole classes, so `{ containerClass, testClass }` targets run each distinct
container whole; and `title` and `context` are not sent. Scope, risk levels and
durations are, with `run`'s defaults. On a legacy system (`@mcp-abap-adt/adt-clients-legacy`) `run` and `runSync`
send this same request, `<options>` included — `run` read by the `run` strategy,
`runSync` by `result`.

A report's tests are local classes in its source or in an include it pulls in —
written through `getProgram().update()` or `getInclude().update()` — and run
through `executor.getProgramTestRunner().run(programName)`, with the same
`getStatus`/`getResult`. A function group's are written in an include of the
group (`getFunctionInclude()`) and run through `getFunctionGroupTestRunner()`
for the whole group or `getFunctionModuleTestRunner()` for one module. On a
legacy system (`@mcp-abap-adt/adt-clients-legacy`, measured on 7.40 SP04, over RFC) the report and group runners'
`run` and `runSync`, and the module runner's `runSync`, send the synchronous
request below, with `<options>`; the module runner's `run` refuses without a
request (it names no group, and the request needs the module's URI under its
group — use `runSync`), and so does every legacy `getStatus`/`getResult`.

All three have `runSync` as well — the same `/abapunit/testruns` request as a
class's, naming the object by its URI, read by `result` and judged by
`options.analyse`:

```typescript
await executor.getProgramTestRunner().runSync('ZREPORT', { analyse: analyseUnitTest });
await executor.getFunctionGroupTestRunner().runSync('ZGROUP', { analyse: analyseUnitTest });
await executor
  .getFunctionModuleTestRunner()
  .runSync({ functionGroupName: 'ZGROUP', functionModuleName: 'Z_MODULE' }, { analyse: analyseUnitTest });
```

Their run configuration always carries `<options>` (scope, risk levels and
durations, with `run`'s defaults). Measured on premise (SAP_BASIS 816,
2026-10-23): with it, a report (test class in its own source or in an include),
a function group and a function module each ran the same tests with the same
alerts as `run`; without it the endpoint answered `200` with an empty
`aunit:runResult`. Name the report, not the include: an include's own URI ran
nothing, its tests run through the report.

**A module's `runSync` runs its whole group's tests.** The module's URI lies
under its group's, so the target names both. On the measured system it ran
every test of the group — a test class that calls no module included — and so
did the run of a module that no test calls; the result names the group
(`FUGR/F`). `run` (`FUNC`) did the same there. The library filters nothing: a
caller who wants one module's tests reads them out of the result. With an ABAP
Doc test relation (`"! @testing FUNC:<module>`) on a test class, the default
scope answered the group's tests as a preview (`isForeign="true"`, nothing
executed) and `scope: { foreignTests: true }` ran them.

**The generic runner, `getAbapUnitTestRunner()`.** The four runners above each
fix the `osl:object type` they send (`CLAS`, `PROG`, `FUGR`, `FUNC`). The
generic one takes it from the caller, typed `AbapUnitRunObjectType` — every key
of `ABAP_UNIT_RUN_TYPES` in `@mcp-abap-adt/interfaces-adt`, and nothing else —
or runs a package:

```typescript
import { abapUnitTestRunnerDocuments } from '@mcp-abap-adt/adt-clients';

const generic = executor.getAbapUnitTestRunner({
  ...abapUnitTestRunnerDocuments,
  run: unitTestRunId,
});
// An object target: one osl:object in an osl:flatObjectSet.
await generic.run({ kind: 'object', name: 'ZCL_UNDER_TEST', type: 'CLAS/OC' });
// A CDS view's tests are assigned tests: they execute only with foreignTests.
await generic.run(
  { kind: 'object', name: 'ZI_VIEW', type: 'DDLS/DF' },
  { scope: { foreignTests: true }, analyse: analyseUnitTestStart },
);
// A package target: an osl:packageSet with one osl:package.
await generic.run({ kind: 'package', name: '$ZPKG', includeSubpackages: true });
// ADT URIs, on /abapunit/testruns, with the request's headers.
await generic.runSync(['/sap/bc/adt/oo/classes/zcl_under_test'], {
  headers: { accept: 'application/xml', contentType: 'application/xml' },
  analyse: analyseUnitTest,
});
```

Both targets go to `POST /sap/bc/adt/abapunit/runs` and are polled with
`getStatus` and `getResult`, as every runner's. **A CDS view holds no test
class**: its tests are local test classes elsewhere — a class's testclasses
include — marked `"! @testing <view>`, and they execute by `DDLS/DF` (or
`DDLS`) only when the scope sets `foreignTests: true`. Without it, the default
`addForeignTestsAsPreview: true` lists them in the result **without executing
them**: every method is there with no alert, so a failing test looks like a
pass; with the preview off too, the result is empty (measured 2026-10-29 on
S/4HANA 2025 and ABAP cloud). **A consumer reading a CDS run sets
`foreignTests: true`.** **A package** runs only as an `osl:packageSet` — `osl:object
type="DEVC/K"` answered empty (measured 2026-10-29, S/4HANA 2025 and ABAP
cloud). **A wrong type is not an error**: the endpoint answers the start `201`
and the result as an empty `<aunit:runResult/>`, which is why the type is the
compiler's to check. On a legacy system the generic runner keeps `runSync` and
refuses a target run, `getStatus` and `getResult` without a request (7.40 has
no `/abapunit/runs`).

**AdtUtils read type safety:**
`readObjectMetadata` and `readObjectSource` take the codes of the tables they
read (`AdtMetadataReadCode`, `AdtSourceReadCode`), so `'view'` or `'CLAS'` does
not compile, and a function module's group is required:

```typescript
await utils.readObjectMetadata('DDLS/DF', 'ZOK_I_CDS_TEST');
await utils.readObjectSource('DDLS/DF', 'ZOK_I_CDS_TEST');
await utils.readObjectSource('FUGR/FF', 'Z_MY_FM', 'ZMY_GROUP');
```

**Benefits:**
- ✅ One member, one ADT request — what went to the server is what you asked for
- ✅ The sequence is yours: you decide what happens between lock, write and activate, and you see every answer
- ✅ Consistent error handling — a refusal is in the answer, never a throw
- ✅ Separation of CRUD operations and utility functions
- ✅ Long polling support for object readiness

### Using Long Polling for Object Readiness

The `withLongPolling` parameter asks ADT to hold a read until the object is
available, instead of answering from whatever is there right now:

> **Measured caveat — do not rely on it for readiness.** On the ABAP Cloud system the
> parameter changes nothing on an object read. Reading a message class straight
> after creating it returned `404` in ~650ms **with** the flag — the same
> latency as without it — and the server did not hold the request. The system's
> own discovery document declares `withLongPolling` for exactly one resource out
> of 601 templates: `/sap/bc/adt/activation/runs/{run_id}`, background activation
> runs. Other systems may honour it more widely; this one does not, so treat it
> as a hint and not a guarantee. **No ADT operation that changes system state
> guarantees when the change becomes visible** — where readiness matters, poll
> with a bound.

```typescript
import { AdtClient } from '@mcp-abap-adt/adt-clients';

const client = new AdtClient(connection);

await client.getClass().create(
  { className: 'ZCL_TEST', packageName: 'ZPACKAGE', description: 'Test class' },
  { headers: CLASS_DOCUMENT },
);

// Ask the server to hold the read until the object is available. Where the
// system honours it, this replaces an arbitrary sleep; where it does not, it
// answers at once — so read what came back rather than assuming.
const read = await client.getClass().read(
  { className: 'ZCL_TEST' },
  'active',
  { withLongPolling: true }
);
```

**What it is intended to do**, where a system honours it: avoid an arbitrary
timeout by letting the server decide when the object is ready.

**What it does not do:** guarantee the object is there when the call returns.
See the caveat above — on the system measured, the flag had no effect on object
reads at all.

**Note:** long polling is a flag on a read you make. `create()` and `update()`
issue one request each and make no follow-up read of their own since 19.0.0.

### `update()` writes the whole content

**The lock is yours** (48.0.0): every `update` and `updateMetadata` requires
`options.lockHandle` and sends it as given, and `options.source` where the
member sends one — a member never locks, checks or unlocks for itself. The two
writes that take no lock, a service binding's publication
(`getServiceBinding().update`) and a transport request's document
(`getRequest().updateMetadata`), refuse a `lockHandle` by type. A message class
message is the one write whose sequence has several locks: see
[MIGRATION-48.md](docs/usage/MIGRATION-48.md#a-message-class-message-is-four-members).

**Every type, every time: `update` replaces. It never merges.** Read the object,
change what you mean to change, pass the result. Anything you leave out is gone,
because nothing is read on your behalf to keep it.

For a class, a program or a DDL source the whole content is the **full source**.
For domain, package, dataElement, tableType, transport and message class it is
the object's own **document**, passed as `options.source` to `updateMetadata` —
the first five and the function group fetched and patched it for you until
19.0.0, the message class until 23.0.0, and none of them does now. Every type
that has both — a class, a function group, a table, … (38.0.0 added
`updateMetadata` to fifteen of them) — writes its metadata document the same way:
read it, change it, pass the whole document back.

```typescript
const cls = client.getClass();
const target = { className: 'ZCL_TEST' };

const current = await cls.read(target, 'active');
if (!current.ok) throw new Error(current.getError().message);
const edited = addAMethod(String(current.getResult().value));

const locked = await cls.lock(target);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
await cls.update(target, { headers: SOURCE, source: edited, lockHandle });
await cls.unlock(target, lockHandle);
```

For the domain, the data element, the table type, the function group, the
package and the message class the library ships the change itself:
`patch<Type>Document(document, changes)` takes the document you read and the
fields you name, typed per type, and answers that document with exactly those
changes — every other byte as SAP stored it. It sends no request, so the update
stays three calls: read, patch, write.

```typescript
import { patchDomainDocument } from '@mcp-abap-adt/adt-clients';

const domain = client.getDomain();
const target = { domainName: 'ZD' };

const read = await domain.readMetadata(target);
if (!read.ok) throw new Error(read.getError().message);
const patched = patchDomainDocument(String(read.getResult().value), {
  description: 'Order status',
  length: 2,
  fixedValues: [{ low: 'O', text: 'Open' }, { low: 'C', text: 'Closed' }],
});
if (!patched.ok) throw new Error(`cannot patch: ${patched.refusal.kind}`);

const locked = await domain.lock(target);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
await domain.updateMetadata(target, {
  headers: DOMAIN,
  source: patched.document,
  lockHandle,
});
await domain.unlock(target, lockHandle);
```

A patch answers a refusal instead of throwing — `not-a-document` (empty,
blank, not well-formed: the empty `200` of a not-yet-ready object),
`not-this-type`, or `element-missing` naming the field and its path — and then
no document, so nothing half-patched can be written. The description is passed
as given, and SAP's answer to one over the limit (60 characters, 40 for a
function group) is yours as SAP sent it: a refusal for five of the types, the
first 60 characters stored for a message class. The
fields and their paths are in `docs/usage/CLIENT_API_REFERENCE.md`, "Patching a
metadata document".

Watch the read. ADT answers a read of a not-yet-ready object with **HTTP 200 and
an empty body**, never a 404, so what you edit may be nothing at all.

### A table's technical settings

Data class, size category, buffering and logging are not part of the table's
document: SAP keeps them at `/sap/bc/adt/ddic/db/settings/{name}` (`TABL/DTT`,
content type `application/vnd.sap.adt.table.settings.v2+xml` — a v1 Accept
was answered `406` SADT_RESOURCE 037, measured on premise), under a lock of
their own that the table's lock does not cover (`ENQUEUE_ESDICT` with
`objtype` `TABT` in `CL_TABT_WB_PERSIST->lock`, Code on both systems; the
table's lock and the settings' held at once, in either order, measured on
both). `getTableSettings()` answers them: `readMetadata`, `lock`,
`updateMetadata` and `unlock` send one request each, and the pure
`patchTableSettings` none (below). SAP created default settings when it created the table,
and activating the table alone activated them (measured on both): the
library has no create, delete or activation of the settings.

`updateMetadata` takes the settings typed by the handler's variant
(`ITableSettingsUpdateConfig<V>` of `@mcp-abap-adt/interfaces-adt` 30.1.0:
`AdtClientCloud` and `AdtClientOnPrem` hand a handler of their own kind; the
generic `AdtClient` getter types it for both newer kinds) and
builds the document itself; its options refuse a `source` and require the
`lockHandle`. **The write replaces every setting**: SAP writes every DD09L
field the transformation maps from the document and resets a field left out
(`CL_TABT_WB_PERSIST->move_adt_to_ddv`, Code on both systems; measured on
both), so every setting is required — read, change, write back. On the cloud
that includes `isWritableByAMDP`: the cloud's `move_adt_to_ddv` maps it
(Code), a PUT without it read back `false` (measured), so the type of a cloud
handler's write requires it; on premise nothing maps it (Code) and the type
refuses it. These are type rules: at run time the write checks only the empty
lock handle, and the document carries `ts:isWritableByAMDP` whenever the
settings carry it, any boolean. **The cloud does not activate a
table writable by AMDP that is buffered, logged or replaced**. A write with
the flag and logging on was accepted (measured on the cloud); the check is
the activation's (Code, below), and the table's activation answered `200`
with an `E` message, "AMDP writes to table … not possible (Logging
activated)", the table left inactive (measured on the cloud in the 46.1.0
live run). The message is DT 771 "AMDP writes to table &1 not possible
(&2)", one per condition. Only with `allowed_for_amdp_write = 'X'`, each condition that
applies reported: buffering `allowed` not `N` ("Buffering allowed", which
covers allowed but switched off), logging on ("Logging activated"), a
replacement object (`viewref`, "replacement object exists")
(`CL_DDACT_TABL_CHECK_TCHSET_CL`, local class `chk_writable_amdp_usage`,
`RADTTCHK` FORM `chk_writable_amdp_usage`, Code on the cloud; on premise
there is no such check, Code). Set `buffering.allowed` to `N` and
`loggingEnabled` off in the same write that turns `isWritableByAMDP` on.
`description` is required too (SAP
refuses a write without `adtcore:description`, `400` SWB_TOOL 019, measured on
both); the read answers it.

```typescript
import { AdtClientCloud, tableSettingsDocuments } from '@mcp-abap-adt/adt-clients';
import { cloudTableSettings } from './readings'; // your own strategies

// The request's own pair: the address is the library's, the headers yours.
const SETTINGS_HEADERS = {
  accept: 'application/vnd.sap.adt.table.settings.v2+xml',
  contentType: 'application/vnd.sap.adt.table.settings.v2+xml; charset=utf-8',
};

// `cloudTableSettings` reads the document: every setting, the cloud's
// isWritableByAMDP as a boolean (a read without it throws), the description,
// the ETag. On premise, `tableSettings` and an `AdtClientOnPrem`.
const client = new AdtClientCloud(connection);
const settings = client.getTableSettings({
  ...tableSettingsDocuments,
  metadata: cloudTableSettings,
});
const target = { tableName: 'ZTABLE' };

const locked = await settings.lock(target);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;

let written = false;
let released = false;
try {
  // Read under the lock, so no edit made before it is lost.
  const read = await settings.readMetadata(target, { version: 'inactive' });
  if (!read.ok) throw new Error(read.getError().message);
  const current = read.getResult().value;
  if (!current.etag) throw new Error('the settings read answered no ETag');
  // Every setting read goes back — on the cloud, isWritableByAMDP too.
  const put = await settings.updateMetadata(
    {
      ...target,
      description: current.description,
      settings: {
        ...current.settings,
        dataClassCategory: 'APPL1',
        sizeCategory: '1',
      },
    },
    { headers: SETTINGS_HEADERS, lockHandle, ifMatch: current.etag },
  );
  if (!put.ok) throw new Error(put.getError().message);
  written = true;
} finally {
  const unlocked = await settings.unlock(target, lockHandle);
  released = unlocked.ok;
}
// Activate the table — which activates its settings — only after both.
if (written && released) {
  await client.getTable().activate(target, { headers: ACTIVATION_HEADERS });
}
```

On premise the read is `tableSettings` on an `AdtClientOnPrem`, and the
cloud-only field is left out of the write (its reading types it
`isWritableByAMDP?: boolean | undefined`, which the on-premise write
refuses):

```typescript
import { AdtClientOnPrem, tableSettingsDocuments } from '@mcp-abap-adt/adt-clients';
import { tableSettings } from './readings'; // your own strategies

const onPremise = new AdtClientOnPrem(connection).getTableSettings({
  ...tableSettingsDocuments,
  metadata: tableSettings,
});
// …lock and read as above, then:
const { isWritableByAMDP: _cloudOnly, ...asRead } = current.settings;
await onPremise.updateMetadata(
  {
    ...target,
    description: current.description,
    settings: { ...asRead, dataClassCategory: 'APPL1', sizeCategory: '1' },
  },
  { headers: SETTINGS_HEADERS, lockHandle, ifMatch: current.etag },
);
```

The example relies on the default analysis (no `analyse` passed): a refused
PUT (`412`) or UNLOCK (`403`) is `ok: false`, whether the connection rejected
it or resolved it.

`headers` is the caller's pair: `application/vnd.sap.adt.table.settings.v2+xml`
for both, the `Content-Type` with `; charset=utf-8`. With `ifMatch` the
settings write drops the charset (a guarded text elements write keeps it):
the settings' ETag carries the media type without it, and SAP refused the guarded PUT with it
(`412` SADT_RESOURCE/043) and accepted it without (measured on premise and on
the cloud).
`translation` is the `ts:translation` element's four attributes (`value`,
`isVisible`, `isEditable`, `granularity`), written back as read. The
transformation reads the element inside a `tt:cond` (Code, both systems): a
document without it was accepted, one with an attribute missing refused,
`400` `00/001` with an `XML_PATH` property (measured on both); SAP stores
`value` alone (`move_adt_to_ddv`, Code on both). A LOCK SAP
refused (non-2xx) keeps SAP's classification, a 2xx LOCK answered without a
handle is a refusal (`LOCK_FAILED`), and an empty `lockHandle` throws
before the PUT is sent. On SAP_BASIS 7.40 the factory does not compile
(`ADT_TYPES_BASIS_740` has no such API): 7.40 SP04's discovery has no
`/ddic/db/settings`, and the legacy client's getter refuses every member
without a request.

**A change of some settings is the caller's three calls** under the
settings' lock (decision 53 of interfaces-adt, superseding 51; since 49.0.0):

1. `readMetadata` of the working area (`version: 'inactive'`) right before
   the PUT, read with a caller's `tableSettings` — `cloudTableSettings`
   on the cloud, which throws on a read without `ts:isWritableByAMDP` —, so
   the read has every setting, the description and the ETag. A read made
   earlier may be stale; a read with no ETag means no write.
2. `patchTableSettings(read, changes, variant)` — sends no request, typed by the
   declared system kind (`'onprem'` or `'cloud'`): the settings read
   with `changes` (`ITableSettingsChangesOf<V>`) overlaid. Every setting not
   named is as read, the description too, and `isWritableByAMDP` as read
   unless named. `translation` changes by its `value`; `buffering` field by
   field. The area-key count read is sent when no count is named, whatever
   the resulting type; SAP keeps it only for `G` (Code on both) and clears it
   otherwise. It refuses (`ok: false`, `area-key-fields-need-type-g`) an
   `areaKeyFields` change whose merged buffering type is not `G`.
3. `updateMetadata` of the whole document with `ifMatch` set to the read's
   ETag; with `If-Match` the PUT's `Content-Type` goes without a charset
   (measured: with one SAP answered `412` `SADT_RESOURCE/043`).

What used to be checked inside `patchMetadata` is the caller's now: a failed
read, a read without an ETag, an incomplete read (the strategies throw,
naming the missing setting), a cloud read without the flag. `updateMetadata`
still throws on an empty `lockHandle`, and an empty change set does not
compile. The library retries nothing; the connection may refresh its CSRF
token and resend.

**The cloud flag follows the client.** `AdtClientCloud` (also what `await
createAdtClient(connection, { variant: 'cloud' })` answers) types its handler
`'cloud'`, so its write requires `isWritableByAMDP`; read on the cloud with
`cloudTableSettings`. An `AdtClient` constructed directly declares no kind.

```typescript
import {
  analyseException,
  cloudTableSettings,
} from './readings'; // your own strategies
import { patchTableSettings, tableSettingsDocuments } from '@mcp-abap-adt/adt-clients';

const settings = cloudClient.getTableSettings({
  ...tableSettingsDocuments,
  metadata: cloudTableSettings,
});
// …under the settings' lock (`lockHandle`):
const read = await settings.readMetadata(
  { tableName: 'ZTABLE' },
  { version: 'inactive', analyse: analyseException },
);
if (read.ok) {
  const current = read.getResult().value;
  const patched = patchTableSettings(current, { sizeCategory: '2' }, 'cloud');
  if (current.etag && patched.ok) {
    await settings.updateMetadata(
      {
        tableName: 'ZTABLE',
        description: patched.description,
        settings: patched.settings,
      },
      { headers, lockHandle, ifMatch: current.etag },
    );
  }
}
```

### Text elements

A program's, a class's or a function group's text symbols, selection texts
and list and column headings are not part of its source: SAP keeps them at
`/sap/bc/adt/textelements/{programs|classes|functiongroups}/{name}`, one part
per sub-resource (`…/source/symbols`, `…/source/selections`,
`…/source/headings`), each with its own media type
(`TEXT_ELEMENTS_MEDIA_TYPES`), under a lock of their own (`TEXT`) that the
object's lock does not cover. `getTextElements()` answers them: `read`,
`lock`, `update` and `unlock`, one request each (`@mcp-abap-adt/interfaces-adt`
30.0.0, `IAdtTextElements.ts`). A class has text symbols only.

- **`read(config, version?)`** sends the part's media type as `Accept`;
  `version` is `active`, `inactive` or `workingArea`, absent the working area.
  A reading of the parts (`textSymbols`, `selectionTexts` and `textHeadings`
  in this repository's tests) reads them as SAP wrote them (a selection
  text's name padded to eight, `@DDICReference` as `ddicReference`) and throw
  naming any line they cannot read.
- **`update(config, { headers, lockHandle })` writes one whole part**: SAP
  deletes every entry the list leaves out, so create, change and delete are
  the same write — read, change, write back. The body is built from the typed
  list (`textSymbolsBody`, `selectionTextsBody`, `textHeadingsBody`); a part
  read and written back unchanged is the same bytes. A line break in a value,
  `=` in a key or a name, or a length that is not a count is refused before
  any request.
- **The texts are the original language's**: SAP ignores the logon language
  for them (measured).
- **A write lands inactive.** One activation naming the object and its text
  elements activates both — `textElementsActivationReferences` builds the
  pair (a function group's text elements are `PROG/PX` under
  `/textelements/functiongroups/{group}`); naming the object alone runs
  nothing for them (measured).

```typescript
import {
  textElementsActivationReferences,
  textElementsDocuments,
} from '@mcp-abap-adt/adt-clients';
import { textSymbols } from './readings'; // your own strategies

const SYMBOLS_HEADERS = {
  accept: 'application/vnd.sap.adt.textelements.symbols.v1',
  contentType: 'application/vnd.sap.adt.textelements.symbols.v1; charset=utf-8',
};
const texts = client.getTextElements({
  ...textElementsDocuments,
  source: textSymbols,
});
const object = { objectKind: 'class', objectName: 'ZCL_TOOL' } as const;

const locked = await texts.lock(object);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
let written = false;
let released = false;
try {
  const read = await texts.read({ ...object, part: 'symbols' });
  if (!read.ok) throw new Error(read.getError().message);
  const { symbols } = read.getResult().value;
  const put = await texts.update(
    {
      ...object,
      part: 'symbols',
      symbols: [...symbols, { key: '010', text: 'Saved', maxLength: 20 }],
    },
    { headers: SYMBOLS_HEADERS, lockHandle },
  );
  written = put.ok;
} finally {
  released = (await texts.unlock(object, lockHandle)).ok;
}
if (written && released) {
  await client
    .getUtils()
    .activateObjects(textElementsActivationReferences(object), true, {
      headers: ACTIVATION_HEADERS,
    });
}
```

Where-used of a program's or a function group's text elements names its
`container` (`'program'` or `'functionGroup'`, required with `PROG/PX`);
`CLAS/OCX` is not asked of — the systems measured serve no where-used for it.
Where-used of one message of a message class (`MSAG/NN`) names it
`CLASS|NUMBER`, as a function module is named `GROUP|FM`:
`{ object_name: 'FE|752', object_type: 'MSAG/NN' }`, asked about at
`/sap/bc/adt/messageclass/fe/messages/752`. The name is split at its first
`|`; only a one- or two-character number of digits alone is padded to three
(`FE|1` → `messages/001`), and everything after the first `|` is otherwise sent
as given, URL-encoded (`FE|752|001` → `messages/752%7C001`) (see
[CLIENT_API_REFERENCE](docs/usage/CLIENT_API_REFERENCE.md#adtutils-where-used)).
On SAP_BASIS 7.40 the factory does not compile and `AdtClientLegacy` refuses
it: 7.40's discovery has no `/textelements`.

This package does not check what you pass, and cannot: whether a document is
complete is a question only your system can answer, and it answers it — in its
own words, on the write. That is why the rule above is worth knowing rather than
relying on being caught.

**No error strategy ships in this package**, and that is the design: whether an
answer is a failure depends on which object types you touch and what you were
doing. The readings and verdicts this repository's tests apply
(`src/__tests__/helpers/readings/`) are each derived from the refusal they
came from in `corpus/adt/` and the success they must be told apart from: a
model for your own, not a published package.

Full detail: [`docs/usage/MIGRATION-19.md`](docs/usage/MIGRATION-19.md) for the
write rule, [`docs/usage/MIGRATION-23.md`](docs/usage/MIGRATION-23.md) for the
readings and verdicts that became strategies. Every
sequence 19.0.0 handed back to the consumer is written out under
[`examples/`](examples), one file per removed member.

### ATC check variants

`getCheckVariant()` (`CHKV/TYP`, since 50.1.0, on premise only: measured on
SAP_BASIS 816, 2026-12-29; the cloud is not measured) is one member per
request: `validate`, `create`, `readMetadata`, `lock`, `updateMetadata`,
`unlock`, `activate`, `getVersions` / `getVersionSource` and the locked
`delete`. A variant is its document — `chkv:checkvariant`, Accept
`application/vnd.sap.adt.chkvv4+xml` — with no `source/main`: its checks are
`chkvcheck:check` elements inside `chkv:content`, each naming a check object
and carrying its parameter values as JSON text (`chkvcheck:parameterValueXml`).
`updateMetadata` `PUT`s the whole document you give it under your lock; the
library builds, parses and corrects nothing, and every slot of `checkVariantDocuments`
answers the document as it came. Only `lock` and `unlock` are stateful. A
version's content (`getVersionSource`, the URI from the feed) answers JSON
(Accept `application/json`).

What a check is and which values it takes come from the catalogue on
`AdtRuntimeClient`: `getAtcCheckCatalogue().readCheckDefaults('CI_ANALYZE_WHERE')`
answers `{ checkName, parameters: [{ name, value }] }` (SAP sends it as
`text/plain`), and `readFormTemplate()` the whole template (XML).

The sequence below — create, one check's defaults, read, lock, write the
document with that check added, unlock, activate — is compiled as written by
`src/__tests__/typechecks/exact/checkVariantReadme.ts`.

```typescript
import { AdtClientOnPrem, AdtRuntimeClient } from '@mcp-abap-adt/adt-clients';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';

declare const connection: IAbapConnection; // yours, connected

const variants = new AdtClientOnPrem(connection).getCheckVariant();
const catalogue = new AdtRuntimeClient(connection).getAtcCheckCatalogue();
const id = { checkVariantName: 'ZMY_VARIANT' };
const chkv = {
  accept: 'application/vnd.sap.adt.chkvv4+xml',
  contentType: 'application/vnd.sap.adt.chkvv4+xml',
};

/** The value of a successful answer; a refusal stops the sequence. */
function resultOf<T>(answer: IAdtResponse<T>, what: string): T {
  if (!answer.ok) throw new Error(`${what}: ${answer.getError().message}`);
  return answer.getResult().value;
}

/** The sequence: create, one check's defaults, read, write it under a lock, activate. */
export async function addOneCheck(): Promise<void> {
  resultOf(
    await variants.create(
      { ...id, packageName: '$TMP', description: 'my variant' },
      { headers: chkv },
    ),
    'create',
  );
  const defaults = String(
    resultOf(
      await catalogue.readCheckDefaults('CI_ANALYZE_WHERE'),
      'readCheckDefaults',
    ),
  );
  const document = String(
    resultOf(await variants.readMetadata(id), 'readMetadata'),
  );
  const escaped = defaults
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  const check =
    '<chkvcheck:check xmlns:chkvcheck="http://www.sap.com/wbobj/atc/chkvCheck">' +
    '<chko:checkObject adtcore:name="CI_ANALYZE_WHERE" xmlns:chko="http://www.sap.com/wbobj/atc/chko"><chko:content/></chko:checkObject>' +
    `<chkvcheck:parameterValueXml>${escaped}</chkvcheck:parameterValueXml></chkvcheck:check>`;
  const at = document.lastIndexOf('</chkv:content>');

  const lockHandle = resultOf(await variants.lock(id), 'lock');
  try {
    const source = document.slice(0, at) + check + document.slice(at);
    resultOf(
      await variants.updateMetadata(id, { headers: chkv, source, lockHandle }),
      'updateMetadata',
    );
  } finally {
    resultOf(await variants.unlock(id, lockHandle), 'unlock');
  }
  resultOf(
    await variants.activate(id, {
      headers: { accept: 'application/xml', contentType: 'application/xml' },
    }),
    'activate',
  );
}
```

### Adobe forms

`getAdobeForm()` (`SFPF/5F`, on premise only) is one member per request, like
every other handler. Three things are not obvious from the types:

- **The source names the data provider.** `update` writes `source/main` — the
  form's whole JSON document (abap-file-formats `sfpf`), sent as you give it;
  the library builds, parses and corrects nothing. The data provider is
  `generalInformation.dataprovider`, **all lowercase**: the name of a service
  definition whose leading entity supports `#OUTPUT_FORM_DATA_PROVIDER`. SAP
  skips `dataProvider` (camel case) without a word — the `PUT` still answers
  `200` — and the activation is then refused "Data Provider is empty"
  (measured). Each write also empties the form's generated data context until
  the next activation regenerates it (SAP's behaviour, measured).
- **The layout and the schema are ADT actions.** `readLayout` / `updateLayout`
  (`download` / `upload`) and `readSchema` (`downloadxsd`) each carry the
  form's source as you read it (`modelSource`), and answer the
  `actions:actionResult` whole: the XDP or the XSD is the base64 `file` of
  the base64 JSON in its `genericui:content`. Each read takes `version`
  (`'active' | 'inactive'`): absent, `readLayout` reads the inactive model and
  `readSchema` the active one, so read the active source after activating
  (see the `version` paragraph below); `updateLayout` writes the inactive
  model.
- **A form takes its ABAP language version at `create`.**
  `create` takes `abapLanguageVersion` (`'standard' | 'cloudDevelopment'`) and
  sends it as `adtcore:abapLanguageVersion` on the `blue:blueSource`, only
  when given. Measured on an on-premise system (2026-12-25): a form created
  without a language version (so the standard one) was refused by SAP's form
  reader as a legacy form, and a form created with `cloudDevelopment` printed.
- **Activation needs both.** Measured, a form with its data provider written
  and a layout uploaded activated with no message; one with no data provider
  is refused `SWB_TOOL(004)`.
- **Replacing the layout of an active form takes the metadata write first.**
  SAP's upload writes only into the form's inactive version, and an active
  form has none. `updateMetadata` — a `PUT` of the form's `blue:blueSource`
  document to its own address, under your lock — opens it: SAP writes the
  inactive version, its layout a copy of the active one, which the upload
  then overwrites. The sequence is `lock` → `updateMetadata` →
  `updateLayout` → `unlock` → `activate`; the data provider is kept. SAP's
  behaviour without it, measured on premise:
  - uploaded straight onto the active form: `422`, `BLUE_AFF_MESSAGES` `000`
    "The model could not be retrieved from the database";
  - after `update` (the source) instead of `updateMetadata`: the upload
    answers `200`, status `OK`, "The file is uploaded successfully", and
    writes nothing; `activate` then answers `200` with `E SWB_TOOL(004)`
    "Please upload layout and click Save/Check" and `W` "Activation was
    cancelled.".

  `readLayout` and `readSchema` take `version: 'active' | 'inactive'` (the
  `model_version`; absent, `inactive` for the layout and `active` for the
  schema, as before). On an active form, measured: `readLayout` with
  `active` answers the active layout; with `inactive` and no inactive
  version, `422` "The model could not be retrieved from the database".

```typescript
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import { AdtClientOnPrem, adobeFormDocuments, wireItself } from '@mcp-abap-adt/adt-clients';

const client = new AdtClientOnPrem(connection);
const form = client.getAdobeForm();
// The source read as it came on the wire: its ETag guards the write.
const wired = client.getAdobeForm({ ...adobeFormDocuments, source: wireItself });
const id = { adobeFormName: 'ZMY_FORM' };
const json = { accept: 'application/json', contentType: 'application/json; charset=utf-8' };
const action = {
  accept: 'application/vnd.sap.adt.serverdriven.actions.simple.result.v1+xml',
  contentType: 'application/vnd.sap.adt.serverdriven.actions.simple.input.v1+xml',
};
const activation = {
  accept: 'application/xml',
  contentType: 'application/vnd.sap.adt.core.objectreferences.v1+xml',
};

/** The value of a successful answer; a refusal stops the sequence. */
function valueOf<T>(answer: IAdtResponse<T>, what: string): T {
  if (!answer.ok) throw new Error(`${what}: ${answer.getError().message}`);
  return answer.getResult().value;
}

// Lock first, then read: the source written is the one held under the lock.
const lockHandle = valueOf(await form.lock(id), 'lock');
try {
  const read = valueOf(await wired.read(id, 'inactive'), 'read');
  // The guard is the read's ETag: no ETag, no guarded write.
  const etag = read.headers?.etag;
  if (typeof etag !== 'string' || etag === '') throw new Error('the read answered no ETag');
  const document = typeof read.data === 'string' ? JSON.parse(read.data) : read.data;
  document.generalInformation = { ...document.generalInformation, dataprovider: 'ZMY_FORM_SD' };
  const source = JSON.stringify(document);

  // A 412 here means the form changed after the read: read again.
  valueOf(await form.update(id, { headers: json, source, lockHandle, ifMatch: etag }), 'update');
  const uploaded = String(
    valueOf(
      await form.updateLayout(id, { headers: action, modelSource: source, layout: xdp, lockHandle }),
      'updateLayout',
    ),
  );
  if (!uploaded.includes('status="OK"')) throw new Error(`upload not accepted: ${uploaded}`);
} finally {
  valueOf(await form.unlock(id, lockHandle), 'unlock');
}

// A cancelled activation answers 200 too: read its checklist. Reading the
// schema after one would answer the previous active version's.
const checklist = String(valueOf(await form.activate(id, { headers: activation }), 'activate'));
if (!checklist.includes('activationExecuted="true"')) {
  throw new Error(`activation cancelled: ${checklist}`);
}

const active = String(valueOf(await form.read(id, 'active'), 'read the active source'));
const schema = valueOf(await form.readSchema(id, { headers: action, modelSource: active }), 'readSchema');
```

Replacing the layout of the form once it is active — the measured sequence,
every answer checked. The metadata document below is the one the measurement
sent; `updateMetadata` sends yours as you give it.

```typescript
const blues = {
  accept: 'application/vnd.sap.adt.blues.v1+xml',
  contentType: 'application/vnd.sap.adt.blues.v1+xml',
};
const metadata =
  '<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core"' +
  ' adtcore:name="ZMY_FORM" adtcore:type="SFPF/5F" adtcore:description="My form"' +
  ' adtcore:language="EN" adtcore:masterLanguage="EN"><adtcore:packageRef adtcore:name="$TMP"/></blue:blueSource>';

const relock = valueOf(await form.lock(id), 'lock');
try {
  // Opens the inactive version: its layout is a copy of the active one.
  valueOf(await form.updateMetadata(id, { headers: blues, source: metadata, lockHandle: relock }), 'updateMetadata');
  const inactive = String(valueOf(await form.read(id, 'inactive'), 'read the inactive source'));
  const replaced = String(
    valueOf(
      await form.updateLayout(id, { headers: action, modelSource: inactive, layout: newXdp, lockHandle: relock }),
      'updateLayout',
    ),
  );
  if (!replaced.includes('status="OK"')) throw new Error(`upload not accepted: ${replaced}`);
} finally {
  valueOf(await form.unlock(id, relock), 'unlock');
}

const relayout = String(valueOf(await form.activate(id, { headers: activation }), 'activate'));
if (!relayout.includes('activationExecuted="true"') || relayout.includes('<msg ')) {
  throw new Error(`activation not clean: ${relayout}`);
}
```

### Writing only if the object is unchanged

`update` and `updateMetadata` take `ifMatch` (since **42.2.0**,
`IAdtUpdateOptions` of `@mcp-abap-adt/interfaces-adt` 25.2.0): the ETag a read
answered for the document the write replaces. The write then carries it as
`If-Match`, and SAP refuses it — `412`, `ExceptionPreconditionFailed` — when the
document changed since that read: by a person in ADT, another session, a job.
Without `ifMatch` no `If-Match` is sent and the write is the one it always was.
Reads and creates never send it.

The ETag is a header of the read's answer, so build the handler with a result
strategy that keeps the answer whole (`wireItself`), and take it from there:

```typescript
import { classDocuments, wireItself } from '@mcp-abap-adt/adt-clients';

const cls = client.getClass({ ...classDocuments, source: wireItself });
const target = { className: 'ZCL_TEST' };

const read = await cls.read(target, 'inactive');
if (!read.ok) throw new Error(read.getError().message);
const etag = read.getResult().value.headers.etag;
const edited = addAMethod(String(read.getResult().value.data));

const locked = await cls.lock(target);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
const written = await cls.update(target, {
  headers: SOURCE,
  source: edited,
  lockHandle,
  ifMatch: typeof etag === 'string' ? etag : undefined,
});
await cls.unlock(target, lockHandle);
// A 412 means the class changed after the read: read it again.
```

What SAP does with it (measured on premise and on the cloud, 2026-11-03, for a
program's and a class's source and a domain's metadata document):

- **It compares with the newest version**: the inactive one when there is one,
  else the active one. Read `inactive` to write over a pending inactive change.
- **The ETag has a resolution of one second.** Two writes within one second
  answered the same ETag: a change made in the same second as your read is not
  detected.
- **A write answers its own ETag** for a source, so a second write can be
  guarded without a read; for a metadata document that was not measured.
- Every update that writes a document sends it the same way (one request
  builder, `updateRequestHeaders`); live suites for a class include, a function
  module, a DDL source, a structure's source and a domain's document are in
  `src/__tests__/integration/core/*/IfMatch*.test.ts`. The service binding's
  `update` is its publication job and writes no document: it sends no
  `If-Match`.
- **A guarded write of a document whose ETag SAP builds with the media type
  goes without `charset`.** SAP builds the ETag of an object's XML document and
  of a DDIC source with the media type, and on a write compares it with the
  write's `Content-Type`: a domain `PUT` of
  `application/vnd.sap.adt.domains.v2+xml` with the read's ETag answered `200`,
  the same with `; charset=utf-8` answered `412`; a structure's source read
  answered an ETag ending `text/plain2`, and a write with
  `text/plain; charset=utf-8` was refused where `text/plain` was not (measured
  on premise, 2026-11-03). An Adobe form's source read answers an ETag
  carrying `application/json`, and a guarded write of it with
  `application/json` (no `charset`) answered `200` (measured on premise,
  2026-12-24). So, when `ifMatch` is given, every `updateMetadata`, the
  message class message's `update`, the DDIC source `update`s (structure,
  table, append structure) and the Adobe form's `update` send their
  `Content-Type` without the `charset` parameter (an XML document's
  declaration carries its encoding; the form's JSON is sent as UTF-8 bytes);
  every other source keeps it — its ETag carries no media type, and a guarded
  write with it was measured passing for a program, a class and a DDL source.
  Without `ifMatch` every header goes byte for byte as before. Whether a DDIC
  source with non-ASCII text survives a write without `charset` is what the
  structure live suite checks; it has not run yet.
- **SAP_BASIS 7.40 does not act on it**: a stale `If-Match` answered `200` and
  the write took place (`@mcp-abap-adt/adt-clients-legacy`, `docs/LEGACY.md`).

### Reading only if the object changed

A read can carry `ifNoneMatch` (since **49.0.1**, `IReadOptions` of
`@mcp-abap-adt/interfaces-adt` 34.2.1): the `ETag` of an answer the caller
holds. The read then carries it as `If-None-Match` and is sent with
`admitNotModified` (`@mcp-abap-adt/interfaces-adt-connection` 5.3.1), so a
connection that honours it (`@mcp-abap-adt/connection` 25.2.2 or later) hands
SAP's `304` back as an answer. A `304` is a success whose result carries
`notModified: true`; its value is the reading of that answer (its status and
headers as SAP sent them, an empty body), and `analyse` is not asked to judge
it. A connection that does not honour the flag throws the `304`; a read sent
with `ifNoneMatch` answers that the same way. Every other status keeps its
verdict. Without `ifNoneMatch` nothing is added, and a `304` stays a failure.
The rest of the request — URL, `Accept`, version query — is the same either
way.

Every `read` and `readMetadata` of an object handler sends it, and so do
`getUtils()`'s `readObjectSource` and `readObjectMetadata`: the request
function behind each sends through one seam (`sendRead`), which marks the
answer, and the mark serves exactly that one answer. The text elements' `read`
(its options carry no `ifNoneMatch`) and the profiler's trace views are not
object reads and send none.

SAP's `304` with no body was measured, on premise and in the cloud, for a
program, a program include, an interface, a function group and a class's
local includes (definitions, implementations, macros, test classes), and for
a class's metadata (`/oo/classes/<name>`), whose `ETag` ends with the `ETag` of
the class's source. A class's own `source/main` answers `200` with the whole
body — in the cloud always, on premise for some classes. Every other read may
answer `200` with the whole body even to a matching `If-None-Match`, which is
simply a whole answer, with no `notModified`.

Through this library, the live test
`src/__tests__/integration/shared/conditionalRead.test.ts` measured the same
`304` (`notModified`), on premise and in the cloud, for a function module's
source and a function group's includes (a created `L<group>Z01` and the
group's `L<group>TOP`), each read as version `inactive` and, after
activation, `active`. The `TOP` include of a new group has one version: read
as `inactive`, SAP serves the active one, with the same `ETag`.

The `*Legacy` classes of `@mcp-abap-adt/adt-clients-legacy` inherit these
reads and send it too, except where they override the read (the transport
request's list read, the package's refused read); what SAP_BASIS 7.40 answers
was not measured.

```typescript
import { programDocuments, wireItself } from '@mcp-abap-adt/adt-clients';

const program = client.getProgram({ ...programDocuments, source: wireItself });
const read = await program.read({ programName: 'ZPROG' }, 'active', {
  ifNoneMatch: held.etag, // the ETag of the answer `held` was read from
});
if (!read.ok) throw new Error(read.getError().message);
if (read.getResult().notModified) {
  // what `held` holds is still current
} else {
  // a new answer, with its own ETag in read.getResult().value.headers.etag
}
```

What SAP answers is in the option's documentation (`IReadOptions.ifNoneMatch`).
A conditional read's answer is recognised by the object the connection hands
back, so a connection returns a distinct answer object per request, as
`@mcp-abap-adt/connection` does. One that hands the same object to two reads
in flight at once makes the second `304` a failure, never a stale answer.
An `AdtBatchConnection` refuses a request with
`admitNotModified` ("this request cannot be recorded into a batch"): a `304`
inside a `$batch` answer is not measured.

### Creating Behavior Implementation Classes

```typescript
import { AdtClient } from '@mcp-abap-adt/adt-clients';

const client = new AdtClient(connection);

await client.getBehaviorImplementation().create(
  {
    className: 'ZBP_OK_I_CDS_TEST',
    packageName: 'ZOK_TEST_PKG_01',
    behaviorDefinition: 'ZOK_I_CDS_TEST',
    description: 'Behavior Implementation for ZOK_I_CDS_TEST',
    transportRequest: 'DEVK900001'
  },
  { headers: CLASS_DOCUMENT },
);
// The class shell exists. Its `source/main` — the generated binding to the
// behavior definition — is `updateMain()`, and activation is `activate()`.
await client
  .getBehaviorImplementation()
  .activate({ className: 'ZBP_OK_I_CDS_TEST' }, { headers: ACTIVATION });
```

## Developer Tools

### ADT Discovery Script

The package includes a tool for generating documentation from the ADT discovery endpoint, which lists all available ADT API endpoints.

**Purpose:** Explore available ADT API endpoints and generate markdown documentation.

**Usage:**
```bash
# Generate discovery documentation (default output: docs/architecture/discovery.md)
npm run discovery:markdown

# Custom output file
npm run discovery:markdown -- --output custom-discovery.md

# Custom SAP system URL
npm run discovery:markdown -- --url https://your-system.com

# Custom .env file
npm run discovery:markdown -- --env /path/to/.env
```

**What it does:**
1. Connects to the SAP system using credentials from `.env` file
2. Fetches the discovery endpoint: `GET /sap/bc/adt/discovery` (via `AdtUtils.discovery()`)
3. Parses the XML response
4. Converts it to readable markdown with endpoint categories, HTTP methods, URLs, content types, and descriptions
5. Saves the pretty-printed discovery XML next to the markdown output

**Output:** 
- Default: `docs/architecture/discovery.md` and `docs/architecture/discovery.xml`
- Custom: Path specified via `--output` option, plus `discovery.xml` in the same directory

**Environment Variables:**
The script uses the same environment variables as the main package:
- `SAP_URL` - SAP system URL (required over HTTP). The wire is the test configuration's required `environment.connection_type` (`"http"` or `"rfc"`, never guessed). Over RFC there is no URL: the address is stated instead — `SAP_ASHOST` and `SAP_SYSNR`, or `SAP_MSHOST` with `SAP_MSSERV` and/or `SAP_SYSID` and `SAP_GROUP` — with `SAP_LANGUAGE`, and `SAP_SAPROUTER` when needed; a `SAP_URL` beside it is refused
- `SAP_AUTH_TYPE` - Authentication type: `'basic'`, `'jwt'` or `'xsuaa'` (required: a missing or other value is refused, naming the key)
- `SAP_USERNAME` - Username for basic auth
- `SAP_PASSWORD` - Password for basic auth
- `SAP_JWT_TOKEN` - JWT token for JWT auth
- `SAP_CLIENT` - Client number (optional over HTTP, required over RFC)

**When to use:**
- To explore available ADT API endpoints on your SAP system
- To generate up-to-date documentation for ADT API
- To understand the structure of ADT discovery responses
- To verify endpoint availability on a specific SAP system

See [Tools Documentation](tools/README.md) for complete details and options.

### The type tables' conformance check

The ADT type tables of `@mcp-abap-adt/interfaces-adt` (`ADT_TYPES_ONPREM`,
`ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740`) are held to what each release
answers: its `typestructure`, its `discovery` and, per sample object, its
`urimapper` and metadata answers. The answers are recorded in `corpus/adt/`
(`typestructure/`, `discovery/`, `conformance/<release>/`; see
[`corpus/README.md`](corpus/README.md)). The search type tables
(`ADT_SEARCH_TYPES_ONPREM`, `_CLOUD`, `_BASIS_740`) are held to each
release's recorded object types list, or on 7.40 its recorded quick searches
(`informationsystem/<release>/`), by
`src/__tests__/unit/conformance/searchTypesConformance.test.ts`: the table
equals the list name for name and type for type, every `main` of the type
table is a search name, every evidence name is a recorded case.

- **In CI** — `src/__tests__/unit/conformance/typeTablesConformance.test.ts`
  runs the check against the recorded answers. What it finds is committed
  beside it: the known divergences with their reasons, the list of creates
  without `CREATE` and the collections that advertise no `app:accept` for an
  `updateMetadata` (`recorded.ts`), and the coverage (`coverage.json`). A
  change that changes what the check finds is an edit of those lists.
- **On a live system** — `src/__tests__/integration/shared/typeTablesConformance.test.ts`
  reads the same endpoints for the configured variant (`environment.system`)
  and runs the same check. It prints the system's identity and writes it
  nowhere:

  ```bash
  MCP_ENV_PATH=<env> MCP_TEST_OVERLAY=<overlay> \
    npm test -- src/__tests__/integration/shared/typeTablesConformance.test.ts
  ```

**Refreshing a release's answers.** Run the live check with
`CONFORMANCE_WRITE_DIR=<dir>` (refused when `CI` is set). It writes the
answers, scrubbed with the corpus placeholders, under `<dir>` in the corpus
layout: `typestructure/system-description-<release>--07-typestructure.*`,
`discovery/system-description-<release>--03-discovery.*` and
`conformance/<release>/` with its `_index.json`. Then:

1. Review the written files: no host, user, system id or token may be left
   (`src/__tests__/unit/corpusCarriesNoIdentity.test.ts` checks the corpus).
2. Copy them over the release's files in `corpus/adt/`. A written
   `_index.json` carries the sample, statuses, both addresses and the files;
   keep the recorded index's notes and reasons where they still hold.
3. Run `npm run corpus:format`, then the unit tests; edit `recorded.ts` and
   `coverage.json` for what the check now finds, with a reason for each
   divergence.

## API Reference

### AdtClient Overview

### What a call answers with

**Every** member answers `IAdtResponse` — a result or a failure, never both and
never neither. `client.getUtils()` did since 17.0.0; the per-type handlers do
now:

```typescript
const answer = await client.getClass().create(
  { className: 'ZCL_X', packageName: 'ZP', description: 'x' },
  { headers: CLASS_DOCUMENT },
);

if (answer.ok) {
  answer.getResult().value;   // whatever the reading makes of it
} else {
  answer.getError().origin;   // 'connection' | 'refusal'
  answer.getError().message;  // the server's own words
  answer.getError().request;  // the call that failed: method and URL
  answer.getError().response; // the document, and the status it came on
}
```

`ok` is what makes the check compulsory. `answer.getResult()` does not compile
until you have asked which half you hold — an exception is invisible to the type
system, and the caller who never learns a failure path exists is who this is for.

The state bags are gone with it. `IClassState`, `IProgramState` and the other
twenty-six were an errors array a caller had to remember to look at, next to a
handful of stored envelopes; a member answers one value now, and the failure is
in the other half of the answer.

**Two origins, and both describe the server.** `'refusal'` is SAP answering no;
`'connection'` is no answer arriving at all. A refusal SAP delivers inside a
`200` — a refused activation, a deletion the check declined — is an answer like
any other until your `analyse` says it is a failure: that is the one decision
this package leaves wholly to you.

**A connection failure names its cause by code.** When the request threw
below the ADT conversation with one of the network codes
`ADT_CONNECTION_CAUSES` lists (`@mcp-abap-adt/interfaces-adt`), the failure
carries it as `connectionCause` — on a connection already made too, when the
system went away between two requests. Any other code, or none, leaves it
absent; a refusal carries none. Tell "the system is not reachable" from the
code, never from `message`:

```typescript
if (!answer.ok && answer.getError().connectionCause !== undefined) {
  // no answer came back: ECONNREFUSED, ENOTFOUND, ETIMEDOUT, EPIPE, …
}
```

`EPIPE` (since 45.4.0, interfaces-adt 27.3.0) is a write to a socket the
server had already reset — measured on an established connection, where the
request's write met the reset before any answer.

**A connection failure carries what the RFC SDK said.** When the request
failed in an RFC call and the thrown value carries the connection's `rfc`
(`IRfcErrorInfo`, `@mcp-abap-adt/interfaces-adt-connection`), the failure
carries a copy as `rfc`: `key`, `group`, `code` and `codeString`, one of
`RFC_RCS`. Each field is read as an own data property (a getter is never run)
and checked — `key` a string, `group` and `code` integers, `codeString` on the
list — and one field that fails leaves `rfc` absent. It is present whenever
the thrown connection error carries a well-formed one, whatever else that
error carries, and absent otherwise; the errors of an HTTP connection carry
none. A refusal and SAP's `401` never carry it. Tell the outcome from the
fields, never from `message` — freeing the debugger over RFC, for one, ends
with the system closing the conversation:

```typescript
const answer = await debuggerApi.terminateDebugger();
if (!answer.ok && answer.getError().rfc?.codeString === 'RFC_CLOSED') {
  // the system closed the RFC conversation
}
```

**An answer says what the connection said about the SAP session** (since
45.4.0, interfaces-adt 27.3.0). Two fields, read by field, never from
`message`:

- `sessionError` on a connection failure — the connection's session error
  code the request was thrown with, one of `ADT_SESSION_ERROR`
  (`@mcp-abap-adt/interfaces-adt-connection`): `ADT_NOT_CONNECTED` (the
  connection has no usable session — never connected, torn down, or spent),
  `ADT_SESSION_REPLACED`, `ADT_RELEASE_PENDING`. Any other code leaves it
  absent; it is separate from `code`, which is a strategy's failure code.
- `sessionLost` on a failure **and** on `getResult()` — the request the answer
  answers was answered with the SAP session replaced
  (`@mcp-abap-adt/connection` 23.0.0 marks such a stateless answer). The answer
  is SAP's, a refusal or a value; the connection's session is gone with it, so
  the next request on it answers `ADT_NOT_CONNECTED`. On a result it sits
  beside `value`, so it reaches you whatever reading made the value.

```typescript
const answer = await debuggerApi.terminateDebugger();
if (!answer.ok) {
  const error = answer.getError();
  if (
    error.sessionError === ADT_SESSION_ERROR.NOT_CONNECTED ||
    error.sessionError === ADT_SESSION_ERROR.SESSION_REPLACED ||
    error.sessionLost !== undefined
  ) {
    // this connection is spent: drop what depended on it
  }
} else if (answer.getResult().sessionLost !== undefined) {
  // the value stands; open a new connection for what comes next
}
```

Each answer carries the facts of the **one request it answers**: a failure,
those of the request its verdict was built from; a success, the mark of the
answer it was read from. The thrown value is read as data — own properties
only (a getter is never run), each compared with its list — and a refusal
the connection layers over a frozen error keeps its mark. Each part of a
batch carries the mark of the envelope it travelled in. A caller who reads
the inactive list after an activation (49.0.0) holds two answers, each with
its own mark: a cleared verdict is read from the activation's answer, and a
failure built from the read carries the read's facts.

**Your own `analyse` owns the failure it answers.** It receives the library's
verdict, which carries these fields, and the answer, whose `sessionLost` is
typed; the library never rewrites what it answers — a copy would drop a class
instance's prototype. A strategy that answers a verdict of its own carries the
fields itself, from the verdict it was given or from the answer:

```typescript
const analyse: IAnalyse = (verdict, answer) =>
  verdict === ADT_NO_FAILURE
    ? verdict
    : { ...verdict, message: `ZCL_X: ${verdict.message}` }; // keeps sessionError, sessionLost
```

The verdict and the answer may come from different requests — activation's
read after a silent checklist fails with that read's facts beside the
activation's answer — so carry the mark of the request whose facts the
failure states. The tests' strategies do: `enrich` keeps the verdict's, a refusal read from a document
takes the answer's.

**What throws, and what does not.** The boundary is the cause. A failure caused
by SAP's answer comes back through the strategies, with the response attached —
never as an exception, and never rewrapped into one that drops the response.
A member throws only for a cause inside the library: an argument you left out,
found before any request was built (a function include without its group, a
where-used type no vocabulary knows), or a defect. A reading that throws — your
own — surfaces as itself, not as a connection
failure, because a parser's bug is not advice to reauthenticate.

**A refused credential.** The connection raises one refusal
(`AuthRefusedError`) for two different things, and they come back differently:

- **SAP refused the credential** — a `401` the credential provider could not
  renew. That is SAP's answer: a failure with `origin: 'connection'`, the
  refusal's message and SAP's `401` response. `analyse` sees it but cannot
  clear it.
- **The provider refused before SAP was asked** — a login that ended, a token
  the identity provider will not renew. There is no answer to come back, and
  every further request would only ask the provider again, so the member
  **rejects** with the refusal as it came, the same object. Catch it where you
  walk many objects: it is your signal to stop.

A refusal is recognised by its shape — own data properties `refusal` (with
string `kind` and `reason`) and `at`, and no `response` of its own — not by
`instanceof`, since this package does not depend on the connection. That is a
passthrough convention: anything carrying the shape is passed on as it came.
SAP answered only when the refusal's cause, one level down, carries a response
of status `401` (`cause.response.status === 401`); any other status there — an
identity provider's `400 invalid_grant` a provider threw — is not SAP's, and
the refusal rejects.

No part of this library converts, wraps or swallows a refusal SAP never saw.
A multi-step member (a lock, a write, an unlock) still runs its unlocks and
rollbacks, then rejects with the same object; a rollback that did not complete
is logged, not added to it. `unlockAll()` and `await using` stop at it, the
locks not yet released staying in `pendingLocks`. An `AdtBatchConnection`
whose envelope is refused rejects every part — sent, unsent or recorded while
settling — with that same object, not with the "not sent" error.

The transport frame is `IAdtWireResponse`. It is the shape the connection layer
speaks and lives at that boundary; `IAdtResponse` names what a member answers
with.

### Strategies: what an answer becomes, and whether it failed

Two strategies shape every answer, and neither is this package's:

- the **result strategy** — what the answer *becomes* — is given **once, when
  you build the implementation**: one result set per object type, one slot per
  member;
- the **error strategy** — whether the answer is a *failure* — is given **with
  every call**, as `options.analyse`.

The shipped result sets (`classDocuments`, `transportDocuments`,
`utilDocuments`, `profilerDocuments`, … — one per implementation) answer the
document as it arrived (`rawDocument`), or nothing (`nothing`) where there is
nothing to read. No member supplies an `analyse` of its own. Every reading and
verdict this package used to apply is a named strategy of your own (the
names below are those of this repository's tests):

```typescript
import { transportDocuments } from '@mcp-abap-adt/adt-clients';
import {
  analyseDeletion,
  transportSearchConfigurations,
  transportTree,
} from './readings'; // your own strategies

// Result strategies: once, at construction.
const requests = client.getRequest({
  ...transportDocuments,
  list: transportTree,
  searchConfigurations: transportSearchConfigurations,
});

// Error strategy: per call.
await client
  .getPackage()
  .delete(
    { packageName: 'ZPKG' },
    { headers: DELETION, analyse: analyseDeletion },
  );
```

**The failure type follows `analyse`** (48.0.0). Every member is the overload
pair of interfaces-adt 32: with `analyse` given, the answer is
`IAdtResponse<T, E | IAdtError>` — `E` the strategy's, `IAdtError` where the
library's own verdict stands because no answer came back for `analyse` to clear
— and without it `IAdtResponse<T>`. A call that names `E` passes `analyse`.
Read your strategy's own fields after narrowing:

```typescript
const answer = await cls.activate(target, { headers: ACTIVATION, analyse: analyseActivation });
if (!answer.ok) {
  const failure = answer.getError();
  if ('stillInactive' in failure) report(failure.stillInactive);
}
```

### The reading is yours, and you choose it once

What a member's result *becomes* is a strategy — `(answer: IAdtWireResponse) => T`
— and you give it to the implementation when you build it, not at the call:

```typescript
import { AdtClient, classDocuments, rawDocument } from '@mcp-abap-adt/adt-clients';

// The shipped reading: each member answers the document as it arrived.
client.getClass();

// Your own, for every member of this class implementation.
const parsed = client.getClass({
  ...classDocuments,
  source: (answer) => myParser(String(answer.data)),
});

const answer = await parsed.read({ className: 'ZCL_X' });
answer.ok && answer.getResult().value;   // whatever myParser returns
```

Once, not per call: a backup tool wants documents whole for everything it
touches, a script wants two fields from every read, an MCP server picks by what
its model is about to do — and none of them changes its mind between `create`
and `read` of the same object. So there are no `parse` parameters, no
`readWith`, and no second member that differs only in how far it read: `search`
and `searchObjects` were one endpoint under two names, and so were
`list`/`listNodes` and eight service-binding pairs. One endpoint, one member.

The other half of the same idea is `analyse`, per call, because *whether* an
answer is a failure can depend on what you are doing:

```typescript
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';

// An empty read is absence here, and the caller says so.
await client.getClass().read(
  { className: 'ZCL_X' },
  'active',
  {
    analyse: (verdict, answer) =>
      verdict === ADT_NO_FAILURE && String(answer?.data ?? '') === ''
        ? { origin: 'refusal', message: 'ZCL_X does not exist' }
        : verdict,
  },
);
```

- Factory accessors for ADT objects: `client.getClass()`, `client.getProgram()`, `client.getDdl()` (DDL sources — CDS views, AMDP table functions; formerly `getView()`), `client.getTable()`, `client.getScalarFunction()`, `client.getScalarFunctionImplementation()`, `client.getAppendStructure()`, `client.getRequest()`, `client.getUtils()`, etc.
- Each accessor returns its `Adt*` class, typed to its **honest capability set** (since 8.0.0, completed in 12.0.0): the class implements only the capability atoms that object actually supports, written positively — there is no composite at all, and none named for what an object lacks. Since 38.0.0 the accessor answers the class itself (`AdtClass<T>`, …), not a composition of its atoms; since 41.0.0 `T` is what its result slots answer (`ResultValuesOf<typeof results>`). Calling a capability a handler lacks — e.g. `client.getPackage().getVersions(...)` — is a **compile error** rather than a runtime throw. See the [Type System](#type-system) section.
- See `src/index.ts` for the full type exports and object configs.

### Activation: what activated, and which endpoint

An activation answers `200` whether or not it activated; the verdict is the
`analyse` you pass, and `analyseActivation` (a strategy of your own)
reads `ioc:inactiveObjects` and an answer that does not state the activation
as **not activated**, with the objects SAP still lists in `stillInactive`.
Every single-object activation takes `options.preauditRequested` (absent,
`true`) and sends the activation request alone (49.0.0). After a
`chkl:messages` with `activationExecuted="false"` and no message, or with no
`activationExecuted` and only `W`/`I`/`S` messages (fr0ster/mcp-abap-adt#360)
— `readUnstatedActivation` (a strategy of your own) answers `silent` or `unstated` —
the outcome is the inactive list's to decide, and reading it is the caller's:
`getUtils().getInactiveObjects()`, handed with the uris the activation named
(`buildObjectUri` of its code, name and parent; a function group names its
`source/main` too) to `analyseActivation` as `context.activation`. The recipe
is in [`MIGRATION-49.md`](docs/usage/MIGRATION-49.md). Group activation is two members, one endpoint each:
`activateObjectsGroup` (`/activation/runs`) and `activateObjects`
(`/activation`); which one a system offers is in its discovery, and the
choice is yours. Both take objects by name and, for a part of one (a class
include, a method), the reference your code read from the system's worklist,
`{ listed: { uri, type, name } }`. Details and examples:
[`CLIENT_API_REFERENCE.md`](docs/usage/CLIENT_API_REFERENCE.md) ("What
`activate()` answers, and who judges it", "AdtUtils (Group activation and
deletion)"); the measurements by release: [`ERRATA.md`](docs/usage/ERRATA.md).

### AdtObject Methods (with Long Polling Support)

All `AdtObject` implementations accept the `withLongPolling` parameter on read operations (whether the server acts on it is another matter — see the caveat above):

```typescript
// Read with long polling - waits for object to be ready
await adtObject.read(config, 'active', { withLongPolling: true });

// Read metadata with long polling
await adtObject.readMetadata(config, { withLongPolling: true });

// Read metadata with explicit version: 'active', 'inactive' or 'workingArea'
await adtObject.readMetadata(config, { version: 'active' });

// Both: ?version=inactive&withLongPolling=true
await adtObject.readMetadata(config, {
  version: 'inactive',
  withLongPolling: true,
});

// Read transport info with long polling
await adtObject.readTransport(config, { withLongPolling: true });
```

**Name the version you mean.** Every read — `read(config, version)`, every
`readMetadata`, `getUtils().readObjectMetadata` / `readObjectSource`, the
feature toggle's `readSource`, the application log's `getObject` /
`getSource` — takes its version as `AdtReadVersion` of
`@mcp-abap-adt/interfaces-adt` (`active`, `inactive` or `workingArea`) and
sends it as `?version=<value>` (the feature toggle, the service binding and
the application log as the `version` request parameter), beside
`withLongPolling=true` when that is asked for too (since 40.0.0). The
version goes exactly as given: no read drops, defaults or rewrites a version
its caller named, and none is added where the caller named none (until 40.0.0 a class include's and an enhancement's
`inactive` went as `workingArea`, and a metadata extension's `active` as no
version — MIGRATION-40 lists every request that changed).

Without a version a read sends no version: the library substitutes none
(until 40.0.0 some reads defaulted to `active` or `inactive` — MIGRATION-40
lists them). What ADT answers then is ADT's: the inactive version where one
exists, as measured below. Pass the version you mean.

A read without a version is not "the active version". Measured on premise
(2026-11-01, read only): a class with an inactive version answered its
inactive document and source to a read with no version, to `inactive` and to
`workingArea`, and its active ones only to `active`. In the same run:

| Endpoint family | An unknown `version` value |
|---|---|
| domain, data element, table, structure, table type, function module, package, message class, DDL source, service definition, metadata extension, access control, behavior definition, scalar function, authorization field | refused `400` ("The value of query parameter version is invalid …") |
| class, interface, program, function group, include, function include, transformation | answered `200` — not checked; a class honours `active` |

On delivered (active-only) objects all three values answered the active
document. The feature toggle's and the service binding's reads pass the
version as a request parameter, as before, and send no `withLongPolling`; the
include's metadata read sends the version and, as before, no
`withLongPolling`.

**When to use long polling:**
- After `create()` operations - wait for object to be available
- After `update()` operations - wait for changes to be persisted
- After `activate()` operations - wait for object to be available in active version
- In tests - replace fixed `setTimeout` delays with long polling for better reliability

A member answers one value — what the reading made of the answer — and a failure
in the other half:

```typescript
const answer = await client.getFunctionModule().create(
  {
    functionGroupName: 'ZFGROUP',
    functionModuleName: 'ZFM_TEST',
    description: 'Test FM',
  },
  { headers: FUNCTION_MODULE_DOCUMENT },
);

if (!answer.ok) throw new Error(answer.getError().message);
console.log(answer.getResult().value);   // the create's document, by default
```

There is no chain behind it: `create()` is the POST, and the lock, write,
unlock and activation around it are calls of your own, each with its own answer.

### Checking a program or a function group as you see it

A program and a function group are several objects — the main program, its
includes, a group's function modules — and each is active, inactive or in the
worklist on its own. `check(config, status, options)` names one version, and
measured on premise (S/4HANA 2025, 2026-12-30, one user, own objects) that
version selects the **main program's** alone; your other inactive parts are
taken whatever it says:

| the check run says | main program inactive | main program active, a part inactive |
|---|---|---|
| `inactive` | right | a false error: "The REPORT/PROGRAM statement is missing, or the program type is INCLUDE." |
| `active` | misses an error in the main program | right |
| no version | right | right |

`checkWorkingArea` (since 50.2.0) sends the check run with no version, one
request:

```typescript
const answer = await client.getProgram().checkWorkingArea(
  { programName: 'ZMY_REPORT' },
  { headers: CHECK_RUN },
);
await client.getFunctionGroup().checkWorkingArea(
  { functionGroupName: 'ZMY_GROUP' },
  { headers: CHECK_RUN },
);
```

It answers what `check` answers, read by the same `check` result. It takes the
name alone: unsaved source stays `check`'s. SAP reported one error per run, so
fix it and check again. `check` itself is unchanged: `active` when told so,
`inactive` for anything else. Not measured: another user's inactive parts,
another release, ABAP cloud; on SAP_BASIS 7.40 the legacy client refuses it.

### A request's own headers

Since 36.0.0 (`@mcp-abap-adt/interfaces-adt` 19.0.0) a member whose request
sets both `Accept` and `Content-Type` takes them from you, as
`options.headers: IAdtHeaders` (`{ accept, contentType }`, both required). The
member sends exactly that pair: it keeps no type of its own for that request,
and nothing is merged in, defaulted or replaced. The options are required with
it, and a positional parameter before them that was optional is now
`T | undefined` — pass `undefined` explicitly.

The members: `link`, `pull`, `checkExternalRepo` (abapGit); `create`,
`update`, `updateMetadata`, `delete`, `checkDeletion`, `check`,
`checkWorkingArea`, `activate` (the object handlers); `checkState` (feature toggle); `removeObject`, `addObject`,
`createTask`, `changeTaskType`, `moveObjects` (transport request);
`getWhereUsed`, `getWhereUsedScope`, `getVirtualFoldersContents`,
`fetchNodeStructure`, `activateObjectsGroup`, `activateObjects`,
`checkDeletionGroup`, `deleteObjectsGroup`, `getSqlQuery`, `getTableContents`
(`getUtils()`);
`scheduleTrace` (executors); `setBreakpoints`, `getChildVariables`,
`getVariables`, `syncBreakpoints`, `setDebuggerSettings` (`AbapDebugger`);
`getDataPreview` (`AmdpDebugger`). Every other member is unchanged, and a read
still takes an optional `accept` (`IReadOptions`).

- Members that sent only one of the two before — `create` of a function group,
  message class and message class message, `update` of a feature toggle and a
  message class message, `updateMetadata` of a message class, `delete` of a
  metadata extension and a transport request — send the whole pair now. So do
  the requests that sent neither: a transport request's `checkDeletion`, and
  the direct `DELETE` of the legacy client's class, interface, program, DDL
  source, function group and function module (now in `@mcp-abap-adt/adt-clients-legacy`).
- A message class message's `update` sends one `PUT`, and the pair is its
  (since 48.0.0; its `create` and `delete`, which ran read, two locks, the
  `PUT` and two unlocks, are gone). The locks and unlocks are members of their
  own (`lockMessage`, `lockClassForMessage`, `unlockMessages`), and the chain
  is the caller's recipe: see
  [MIGRATION-48](docs/usage/MIGRATION-48.md#a-message-class-message-is-four-members).
- `AdtContentTypesBase` / `AdtContentTypesModern` still answer pairs for some
  creates (`classCreate()`, `programCreate()`, …), which you can pass as
  `headers`; the members themselves no longer read the `contentTypes` option
  for them. It (and `unicode`) still decides the artifact type inside a
  check-run document and a class's `readMetadata` `Accept`. abapGit's
  `contentTypeVersion` option is removed.
- An enhancement's `check` takes the `CHECK_RUN` pair below, as every other
  `check` does (since 36.0.2). 35.0.0 sent
  `application/vnd.sap.adt.checkrun.v1+xml` for both, which SAP refuses `415`;
  see [the corrected pairs](docs/usage/MIGRATION-36.md#the-corrected-pairs-measured).

The pairs 35.0.0 chose for itself, for the samples below (a modern system):

```typescript
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';

const CLASS_DOCUMENT: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.oo.classes.v4+xml',
  contentType: 'application/vnd.sap.adt.oo.classes.v4+xml',
};
const SOURCE: IAdtHeaders = {
  accept: 'text/plain',
  contentType: 'text/plain; charset=utf-8',
};
const DOMAIN: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.domains.v2+xml',
  contentType: 'application/vnd.sap.adt.domains.v2+xml',
};
const ACTIVATION: IAdtHeaders = {
  accept: 'application/xml',
  contentType: 'application/vnd.sap.adt.activation+xml',
};
const CHECK_RUN: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.checkmessages+xml',
  contentType: 'application/vnd.sap.adt.checkobjects+xml',
};
const DELETION: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
  contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
};
const WHERE_USED_SCOPE: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.repository.usagereferences.scope.response.v1+xml',
  contentType: 'application/vnd.sap.adt.repository.usagereferences.scope.request.v1+xml',
};
const WHERE_USED: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.repository.usagereferences.result.v1+xml',
  contentType: 'application/vnd.sap.adt.repository.usagereferences.request.v1+xml',
};
const TRACE_PARAMETERS: IAdtHeaders = {
  accept: 'application/xml',
  contentType: 'application/xml',
};
const FUNCTION_MODULE_DOCUMENT: IAdtHeaders = {
  accept: 'application/vnd.sap.adt.functions.fmodules+xml',
  contentType: 'application/vnd.sap.adt.functions.fmodules+xml',
};
```

### Accept Negotiation (removed in 36.0.0)

A refused request is the call's answer: SAP's `406` (its `Accept` not served)
or `415` (its `Content-Type` not accepted) comes back like any other status,
and nothing is corrected, sent again or remembered for a later request.
**Accept negotiation was removed in 36.0.0** — the retry, the per-connection
caches, the `enableAcceptCorrection` option, `setAcceptCorrectionEnabled` /
`getAcceptCorrectionEnabled`, `ADT_ACCEPT_CORRECTION`, `clearAcceptCache`,
`cachedAccept`, `rememberAccept`, `exemptFromAcceptNegotiation` and
`getBaseRequest`. A member sends exactly the request it was given, `headers`
included.

To correct a request yourself, read what SAP named and send it again with the
pair you choose. When SAP checks each header, and what a request has already
done when it answers `406` or `415` (a `406` on a write may come after the
work, which may or may not have been rolled back), is in [When SAP checks `Accept` and `Content-Type`](docs/usage/SAP_HEADER_CHECKS.md). Two pure functions over the error are exported:

- `extractSupportedAccept(error)` — the list SAP writes into its `406` body,
  `Accepted content types: …` (often empty; measured on an on-premise system).
  It reads no header and no other text.
- `extractSupportedContentType(error)` — the list SAP writes into its `415`
  body, `Supported Media Types: …` (absent from a bare `Unsupported Media
  Type`; measured on an on-premise system). It reads no header — the `415`'s
  own `content-type` is its error document's — and no other text (36.0.1).

```typescript
import { extractSupportedAccept } from '@mcp-abap-adt/adt-clients';

// `read` is any member that reads (sends GET) and takes `{ headers }`.
const first = await read({ headers: PAIR });
if (!first.ok) {
  const failure = first.getError();
  const method = failure.request?.method;
  const isRead = method === 'GET' || method === 'HEAD';
  if (failure.response?.status === 406 && isRead) {
    const accepted = extractSupportedAccept(failure);
    if (accepted.length > 0) {
      await read({ headers: { ...PAIR, accept: accepted.join(', ') } });
    }
  }
}
```

What you learn is yours to keep: nothing in this package stores it.

**Which request was refused: `IAdtError.request`.** A failure from a traced
handler carries the request it answers, `{ method, url }` as it was sent, when
a request was sent — a failure before any request (nothing reached the wire)
has none, and an error object its thrower froze is left as it was (since 49.1.1 also on a non-`2xx` status the connection resolved instead
of rejecting, and on a batch part, which names its own request). A handler is
traced when it is reached through `AdtClient`, `AdtRuntimeClient`,
`AdtExecutor` or `getUtils()`, or built with `AbapDebugger` / `AmdpDebugger`.
Before resending, tell a read from a write by the method: `GET` and `HEAD`
read, and a `406` to a read can be resent with another `Accept`. Any other
method may have done its work before SAP answered (see the page linked above):
do not resend a write (`POST` that creates, `PUT`, `DELETE`) on your own. The
method can be absent: a handler built directly over a raw connection, and
`AdtAbapGitClient`, trace nothing. A failure with no `request.method` is not
resent: without the method, a read cannot be told from a write.

The example above resends only when `isRead` holds: `false` covers a write and
a missing method alike.

### Handler classes exported directly

The documented route to a handler is a factory — `client.getScalarFunction()` —
which wires the connection, logger and system context for you. The classes are
also exported for the rarer case of constructing one against a connection you
hold yourself:

<!-- surface:begin -->
`AdtAppendStructure`, `AdtMessageClass`, `AdtMessageClassMessage`,
`AdtScalarFunction`, `AdtScalarFunctionImplementation`, `AdtServiceBinding`.
<!-- surface:end -->

### System-capability helpers

<!-- surface:begin -->
`getSystemInformation`, `isModernAdtSystem`, `resolveContentTypes`,
`fetchDiscoveryEndpoints`, `isEndpointInDiscovery`, `createAdtClient`
<!-- surface:end -->

- `getSystemInformation(connection, options?)` — an `IAdtResponse` of
  `{ present: true, info }` (the system record), or `{ present: false }` for a
  `404` (the endpoint absent, as on premise). Any other status, no answer, or a
  `2xx` whose body is no JSON object is a failure, through `options.analyse`
  like any member's.
- `isModernAdtSystem(connection)` — whether `/sap/bc/adt/core/discovery` is
  served. S/4 HANA and BTP expose it; BASIS 7.40 and below only have
  `/sap/bc/adt/discovery`.
- `resolveContentTypes(connection)` — picks `AdtContentTypesModern` (v2+
  headers) or `AdtContentTypesBase` (v1, universal) from that answer.
- `fetchDiscoveryEndpoints(connection)` / `isEndpointInDiscovery(...)` — the
  discovery document and a membership test over it.
- `createAdtClient(connection, { variant, logger?, …options })` —
  `AdtClientOnPrem` for `variant: 'onprem'`, `AdtClientCloud` for `'cloud'`
  (since 38.0.0; it took `(connection, logger?, options?)` before). It detects
  nothing and sends no request (since 37.4.0): the consumer declares the system
  type, and a legacy system is served by `AdtClientLegacy` of
  `@mcp-abap-adt/adt-clients-legacy`, an RFC client constructed by the consumer.
  What it serves and what it refuses is in
  [LEGACY.md](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients-legacy/docs/LEGACY.md).

**A probe answers only for an absent endpoint.** For `isModernAdtSystem` and
`fetchDiscoveryEndpoints` a `404`, `405` or `501` is the answer `false` or an
empty set stands for. Any other failure — no network, an expired session, a
`401`, a `500` — is raised, since 23.0.0: it says nothing about the system, and
swallowing it handed a legacy client to a modern system reached over a broken
connection (the factory no longer calls it).

`getSystemInformation` answers rather than raises, and only a `404` is the
endpoint absent. A malformed answer is not a system without the endpoint:

```typescript
import { getSystemInformation } from '@mcp-abap-adt/adt-clients';

const answer = await getSystemInformation(connection);
if (!answer.ok) {
  // Another status, no answer, or a 2xx that is not the record.
  throw new Error(answer.getError().message);
}
const found = answer.getResult().value;
const user = found.present ? found.info.userName : undefined; // absent: a 404
```

A caller whose system must have the endpoint names a `404` a failure with its
own `analyse`; one that read a `405` or `501` as absent (23.0.0–36.x) clears
them with `analyse` and gets `{ present: false }`.

The parsers that used to sit here — `parseSearchResults`, `parseTransportTree`,
`parseCreatedTransport` — are readings, and are the caller's (this repository's
tests name them `readSearchHits`, `transportTree` and `transportCreated`). A reading takes a
wire response, so a document you already hold (a batch result, a fixture, a
capture) is read with `transportTree({ status: 200, statusText: 'OK', headers: {}, data: xml })`.

`src/index.ts` is the full surface; everything reachable from it is public and
everything else is not.

## Type System

### Single Definition Site: the contract packages

Since **7.5.0**, every contract type is **defined once**, in the contract packages — today `@mcp-abap-adt/interfaces-adt` (`^34.11.0`) for the ADT contracts and `@mcp-abap-adt/interfaces-adt-connection` (`^5.3.1`) for the connection. This package declares no copies of its own — every `IXxxConfig`, the capability atoms, the result-set contracts a factory accepts (`IClassResults`, …, since 38.0.0), the option and response types and the cross-cutting shared types all live there.

**Import them from the package that owns them:**

```typescript
import type { IClassConfig, IProgramConfig } from '@mcp-abap-adt/interfaces-adt';
```

The `IXxxState` half of every pair is gone: a member answers a value and a
failure, and neither is a state bag. What a *reading* produces is not a contract
type either — it belongs beside the reading that builds it, and since 23.0.0 the
readings are the caller's (the names below are this repository's tests'):

```typescript
import type {
  IObjectVersion,
  ISearchResult,
  ITransportTree,
} from './readings'; // your own strategies
```

A contract carries what is needed to use it or to replace it. `ITransportTree`
is neither: swap in your own reading and it is your shape that comes back, so
the contract naming one would be describing an implementation.

Since **9.0.0** this is the only route: the package no longer re-exports types it does not own. It used to republish 145 of them, which was more than half its public surface — so a consumer could hold `IClassConfig` believing it came from this client, and a type would appear to change whenever this client released, for reasons that had nothing to do with it. Types now travel on the contract package's release cycle, which is where they are actually decided.

What this package exports is what it owns: the clients, the handler classes, the batch and runtime facades, the default result sets each implementation is built with (`<x>Documents`; the client result-set contracts they satisfy are interfaces-adt's since 38.0.0, the executor, runtime and abapGit ones are still here), the building blocks `rawDocument`, `nothing`, `wireItself` and `nothingIsARefusal`, and a few helpers.

### Honest capability types (since 8.0.0)

`@mcp-abap-adt/interfaces-adt` has **capability atoms and nothing above them** — `IAdtCreatable`, `IAdtReadable`, `IAdtMetadataReadable`, `IAdtUpdatable`, `IAdtMetadataUpdatable`, `IAdtDeletable`, `IAdtValidatable`, `IAdtCheckable`, `IAdtWorkingAreaCheckable`, `IAdtActivatable`, `IAdtLockable`, `IAdtVersionable`, `IAdtVersionListable`, `IAdtTransportAware`, `IAdtEnhancementHost`, `IAdtIncludeEnhancementHost` — each covering one operation against one resource. **There is no composite.** `IAdtObject`, `IAdtCrud`, `IAdtModifiable` and `IAdtSourceObject` were removed in interfaces 29.0.0: they forced one result type on members that answer different things, and a create does not answer what a read answers. `IAdtSearchable` went in 30.0.0 — searching is not something an object does to itself, and the question already had a home in `IAdtInformationSystem.search`. A handler declares the atoms it honours, so there is nothing a composite could drift from.

Since **8.0.0**, each handler `implements` only the atoms it genuinely supports, and `AdtClient.getXxx()` return types are narrowed to match:

```typescript
client.getClass().getVersions({ className: 'ZCL_X' });   // ✅ classes have version history
client.getPackage().getVersions({ packageName: 'ZP_X' }); // ❌ compile error — a package has no version members
```

A history only some release tables list is gated by them: an include and a
function group are versionable on premise (since 49.2.0) and on SAP_BASIS 7.40
(since 49.4.0, interfaces-adt 34.7.0), a service binding on premise only (since
49.2.0), so `getInclude().getVersions(…)` compiles on `AdtClientOnPrem` and
`AdtClient<'basis740'>` and is a compile error on the cloud client and the
default modern one. A domain and
a data element have a version list on premise only (since 49.3.0):
`getDomain().getVersions(…)` compiles on `AdtClientOnPrem`, and neither has a
`getVersionSource` — SAP refuses their version content. See
[Object version history](docs/usage/CLIENT_API_REFERENCE.md#object-version-history).

Previously the second call compiled and threw `ADT_UNSUPPORTED_OPERATION` at runtime; now the type system rejects it. This is why 8.0.0 is a major: it is breaking **only** for code that called a capability a handler never had (i.e. code that always threw).

`IAdtObject` was that later major: it and the other composites are **gone as of interfaces 29.0.0**. A consumer holding one writes the intersection they need, spelled from atoms.

Since **9.0.0** no accessor returns the wide type, and since **12.0.0** none returns a type carrying a method that throws — including `getRequest()`, `getFeatureToggle()` and `getServiceBinding()`, which were the last three.

Since **24.0.0** there is no unit-test handler at all: every member `getUnitTest()` and `getCdsUnitTest()` had was another handler's request under a second name — the class's create, the local test class's read, update and delete. What was left, running, is `AdtExecutor.getClassTestRunner()` (`IAdtRunnable` plus `ITestRunInformation`), and the CDS test-doubles check is `getDdl().checkCdsTestDoubles()`. See [MIGRATION-24.md](docs/usage/MIGRATION-24.md).

Since **25.0.0** ATC takes programs and every kind of include, `interfaces-adt` was `^12.0.0` in that release (today `^34.11.0`), group operations refuse a reference they cannot address before any request, and a legacy client (since 37.4.0 in `@mcp-abap-adt/adt-clients-legacy`) answers a refusal for an object type the system lacks instead of throwing. See [MIGRATION-25.md](docs/usage/MIGRATION-25.md).

The runtime client narrows the same way. `AdtRuntimeClient.getAtc()` implements `IAtcRunStatusReadable & IAtcFindings & IAtcResultsReadable` (the results SAP keeps by Display ID: `listResults`, `getResult`), plus `resolveCheckVariant`, `listCheckVariants`, `createWorklist` (with a check variant, or without one) and `startRun`, and `loadResult` and `getObjectSet`, which load a stored result into a worklist and read one of its object sets (`docs/usage/CLIENT_API_REFERENCE.md`, "ATC check runs") — a check run is three requests, started and then read, never created, locked, activated or versioned, and the type says so rather than offering the rest and throwing. It is not `IAdtRunnable` since 19.0.0: that atom's `run` is one call.

**A guard keeps this true.** `src/__tests__/unit/capabilities/` compares what every factory answers (its class, since 38.0.0) against the atoms in both directions at compile time, refuses a public method of `AdtUtils`, `AdtFeatureToggle` or `AdtServiceBinding` that no interfaces-adt atom declares, calls every method of every declared capability against a recording connection to check it issues the request its capability names, and fails if a new factory appears without an entry. Adding a throwing method back to a narrowed handler stops compiling. The guard walks `AdtClient`; the legacy package runs the same guard over `AdtClientLegacy`; the runtime accessors are pinned by `src/__tests__/unit/clients/AdtRuntimeClient.factory.test.ts`.

One category deliberately remains local, because it is code, not contract:

- Runtime (value) exports:
  <!-- surface:begin -->
  `resolveBindingVariant`
  <!-- surface:end -->
  `SERVICE_BINDING_VARIANT_MAP` is **not** among them since 9.0.0 — it is defined in
  `@mcp-abap-adt/interfaces-adt` and is imported from there, like every other type and constant that package owns.
  `ENHANCEMENT_TYPE_CODES` and the enhancement URL helpers (`getEnhancementBaseUrl`, `getEnhancementUri`,
  `supportsSourceCode`, `isImplementationType`, `isSpotType`) were listed here but never exported; they are
  internal to `core/enhancement` and stay that way. Nothing outside this package asked for them, and an export
  is a promise to keep.

**Contract consolidation (since 11.0.0).** `IAdtClientOptions` and `IAdtSystemContext` —
this client's constructor options and system context — used to be declared here on the
theory that they describe *this client* rather than the wire contract. That reasoning did
not survive contact with the package's own purpose: a consumer must import them to
configure the client at all, so they belong with everything else a consumer imports to use
the library. They now live in `@mcp-abap-adt/interfaces-adt`, alongside `IAdtContentTypes` /
`IAdtHeaders` (the header-provider contract — `AdtContentTypesBase` and
`AdtContentTypesModern`, the two shipped implementations, stay here), the three `IBatch*`
shapes, the twelve abapGit types, the ten executor types, and the debugger and memory-snapshot
contracts (`IAbapDebugger`, `IAmdpDebugger`, `IMemorySnapshots`, 13.1.0). This
package no longer declares or exports any contract type — every contract name it uses is
sourced from the contract packages.

> **Version pairing.** `adt-clients` 50.3 pairs with `interfaces-adt` `^34.14.0` (50.2: `^34.13.0`; 50.1: `^34.12.0`; 50.0 and 49.7: `^34.11.0`; 49.6: `^34.10.0`; 49.5: `^34.9.0`; 49.4.3–49.4.4: `^34.8.0`; `^34.7.0` from 49.4.0) and `interfaces-adt-connection` `^5.3.1`; its own tests run over `@mcp-abap-adt/connection` `^25.2.2` (a dev dependency: the consumer brings its connection). 49.5's `^34.9.0` also admits 34.10.0, whose new required Adobe form slots 49.5 does not supply, so a 49.5 consumer pins `interfaces-adt` `~34.9.0` or upgrades the pair. `interfaces-adt` is developed in this repository (`packages/interfaces-adt`) from 34.9.0 on and released beside this package, published first. Because the types are sourced rather than copied, `@mcp-abap-adt/interfaces-adt` and `@mcp-abap-adt/interfaces-adt-connection` are hard peers of this package's public API. A major bump there implies a bump here; keep the two in step rather than letting a resolver pick a mismatched pair.

### Release variants and type codes

Since **38.0.0** the library is typed by the ADT type tables of
`@mcp-abap-adt/interfaces-adt`: `ADT_TYPES_ONPREM` (S/4HANA 2025),
`ADT_TYPES_CLOUD` (ABAP cloud) and `ADT_TYPES_BASIS_740` (SAP_BASIS 7.40). Each
names the APIs the library offers on that release — one per factory — with
their codes, and for each code its parent API, its name length and the
operations the library performs there. The tables are the library's
declaration; the [conformance check](#the-type-tables-conformance-check) holds
them to what each release answers.

- **The variant is declared, never detected.** `AdtClient<V>` is fixed to one:
  `AdtClientOnPrem`, `AdtClientCloud`, or the plain `AdtClient`, served what
  both modern tables serve. `createAdtClient(connection, { variant, logger })`
  answers the declared one. A SAP_BASIS 7.40 system is `AdtClientLegacy`
  (`AdtClient<'basis740'>`) of `@mcp-abap-adt/adt-clients-legacy`.
- **The gates are types.** A factory takes `this: this & AdtServedBy<'<api>'>`
  and a member whose availability differs by variant `this: this &
  AdtPerformedBy<'<api>', '<operation>'>`: a factory or operation the variant's
  table lacks is a compile error naming it. The executors and ABAP Unit runners
  (`AdtExecutor<V>`) are gated the same way.
- **A code is a code of the tables.** Every code taken or answered is an
  `AdtTypeCode` (`'CLAS/OC'`, `'FUGR/FF'`, `'TABL/DT'`, …) or a subset of it
  (`AdtSourceTypeCode`, `AdtCodeOf<V>`, the `getUtils()` code sets). No
  friendly name, bare R3TR type or lower-case spelling is taken. `VIEW/DV` is
  a group-only code: group activation, group deletion and where-used address
  it, and no factory serves it.
- **An API with a parent takes it.** A function module and a function include
  are addressed under their function group: their members, a
  `readObjectSource('FUGR/FF', name, group)`, an
  `IObjectReference<'FUGR/FF'>` and a group reference (`IAdtCodedReference`)
  require the group.
- **The search filter is a search name, not a code** (39.0.0). The quick
  search's `objectType` is read against the release's object types list
  (`GET /repository/informationsystem/objecttypes`): most names are a main
  type (`DEVC` selects `DEVC/K`, `TABL` both table kinds), six are aliases of
  one code (`STRU` → `TABL/DS`, `DTAB` → `TABL/DT`, `REPO`, `INCL`, `FUNC`,
  `BADI`), about fifty are groups (`ABAP_TEST_COCKPIT`). A code that is no
  item's type selects as its main type and an unknown one answers nothing,
  silently, so `search` takes `IAdtSearchObjectsParamsOf<V>`: the names of
  `ADT_SEARCH_TYPES_ONPREM` (385) or `ADT_SEARCH_TYPES_CLOUD` (372), and on
  7.40, which has no list and answers the aliases with no hits, the eleven of
  `ADT_SEARCH_TYPES_BASIS_740`. A main type comes from the table entry
  (`ADT_TYPES_ONPREM.package.codes['DEVC/K'].main`). A subtype without an
  alias (`ENHO/XHH`) is searched by its main type, the hits filtered by you.
- **`getUtils()` is typed per variant** (39.0.0): `AdtUtils<T, V>` is an
  `IAdtTypedWhereUsed<…, V>` and an `IAdtTypedGroupLifecycle<…, V>` of
  interfaces-adt — `VIEW/DV` in where-used and the group members, a parented
  code's `parentName` required.
- **What an answer names is `type` or `unknownType`.** A reading
  that takes a code from an answer answers an
  `IAdtAnsweredObject`: `type` for a code a table holds, `unknownType` — the
  text as ADT sent it — for any other.

`src/__tests__/unit/typeCodeLiterals.test.ts` (one per package) holds the
source to it: a code literal — and, since 39.0.0, a main-type literal
(`'ENHO'`) or a search-name literal (`'STRU'`) — passes only where the
compiler types it by the tables, and a code named in a comment or inside a
longer string (a message, an XML template's span) is a code of the tables.

### The contract you accept is yours

Since **38.0.0** a contract lives in the package that accepts it. A factory
accepts a result set, so the result-set contracts are
`@mcp-abap-adt/interfaces-adt`'s; a consumer accepts the client, so the client
contract is the consumer's. This package declares no composition: each factory
answers its own class, and the class's members are what the factory offers.

A consumer composes the contract it accepts from interfaces-adt alone — the
factories it calls, each answering the atoms whose members it calls, generic
over the result-set contract it is given — and types its code against it. The
compiler checks, where the client is taken, that `AdtClient`,
`AdtClientLegacy` or the consumer's own implementation satisfies it. Where a
factory's members read slots the interfaces-adt set keeps optional, the
factory takes this package's set that requires them: `getUtils` takes
`AdtUtilResults`, since 49.2.0 `getInclude`, `getFunctionGroup` and
`getServiceBinding` take `AdtIncludeResults`, `AdtFunctionGroupResults` and
`AdtServiceResults` (the `versions` and `versionSource` slots), and since
49.3.0 `getDomain` and `getDataElement` take `AdtDomainResults` and
`AdtDataElementResults` (the `versions` slot):

```typescript
import type {
  IAdtLockable,
  IAdtReadable,
  IAdtUpdatable,
  IClassConfig,
  IClassResults,
} from '@mcp-abap-adt/interfaces-adt';
import { classDocuments, createAdtClient } from '@mcp-abap-adt/adt-clients';

interface IMyClient {
  getClass<R extends IClassResults>(
    results: R,
  ): IAdtReadable<IClassConfig, ReturnType<R['source']>> &
    IAdtLockable<IClassConfig> &
    IAdtUpdatable<Partial<IClassConfig>, ReturnType<R['updated']>>;
}

const client: IMyClient = await createAdtClient(connection, {
  variant: 'onprem',
  logger,
});
const classes = client.getClass(classDocuments); // read answers a string
```

`src/__tests__/unit/clients/consumerContract.test.ts` holds this package to it:
such a contract accepts `AdtClient` and an object written by hand, and refuses
one missing a member it names; the legacy package proves the same of
`AdtClientLegacy`.

### Naming Conventions

The package uses **dual naming conventions** to distinguish API layers:

#### Low-Level Parameters (snake_case)

Used by internal ADT API functions.

#### AdtObject Configuration (camelCase)

Used by `AdtClient` and `Adt*` object configs:

```typescript
interface IClassConfig {
  className: string;
  packageName?: string;
  transportRequest?: string;
  description: string;
  source?: string;
}
```

This dual convention:
- Makes low-level/high-level distinction clear
- Matches SAP ADT XML parameter naming (`class_name` in ADT requests)
- Provides familiar camelCase for JavaScript/TypeScript consumers
- Enables proper type checking at each layer

See [Architecture Documentation](docs/architecture/ARCHITECTURE.md#type-system-and-exports) for details.

## Migration Guide

One document per breaking release, each written for a consumer on the contract
before it:

- **50.2.x → 50.3.0** — nothing breaks; upgrade `@mcp-abap-adt/interfaces-adt` to 34.14.0 with it. New: `RuntimeDumps.locateInclude({ program, include, line })` answers where an include of a dump's stack is in its object's source, and the result set of `RuntimeDumps` may have a slot `location` for it.
- **50.1.x → 50.2.0** — nothing breaks; upgrade `@mcp-abap-adt/interfaces-adt` to 34.13.0 with it. New: `checkWorkingArea()` of a program and a function group ([above](#checking-a-program-or-a-function-group-as-you-see-it)), and a group activation takes a reference as SAP's worklist listed it (`IAdtListedReference`).
- **50.0.x → 50.1.0** — nothing breaks for a consumer of the members; upgrade `@mcp-abap-adt/interfaces-adt` to 34.12.0 with it. interfaces-adt 34.12.0 widens `AdtApiName` (`'checkVariant'`), the on-premise type codes (`'CHKV/TYP'`), the kinds (`'check_variant'`) and the main types (`'CHKV'`): an exhaustive map or switch over one of them adds the new member. See interfaces-adt's ["ATC check variants and the check catalogue"](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/interfaces-adt/README.md#atc-check-variants-and-the-check-catalogue).
- **[49.x → 50.0.0](docs/usage/MIGRATION-50.md)** — `IAtcResults` requires `loadedResult` and `objectSet`, the result slots of `getAtc()`'s new `loadResult` and `getObjectSet`: a result set of your own passed to `getAtc(results)` or the `AdtAtc` constructor spreads `atcDocuments` or adds both. A plain `getAtc()` needs nothing.
- **49.5.0 → 49.6.0** — upgrade `@mcp-abap-adt/interfaces-adt` to 34.10.0 and this package to 49.6.0 together. `IAdobeFormResults` requires three new slots, `updated`, `metadataUpdated` and `schema`: a result set of your own passed to `getAdobeForm(results)`, and an explicit `AdtAdobeForm<T>` type, supply them (spreading `adobeFormDocuments` does). An exhaustive map or switch over `AdtOperation` adds `'readSchema'`, and one over `AdtTypeCodeWith<'onprem', 'update'>` / `AdtTypeCodeWith<'onprem', 'updateMetadata'>` (or the `AdtApiWith` forms) adds `'SFPF/5F'` / `'adobeForm'`. A plain `getAdobeForm()` with the shipped results needs nothing. See interfaces-adt's ["Adobe forms"](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/interfaces-adt/README.md#adobe-forms).
- **[48.x → 49.0.0](docs/usage/MIGRATION-49.md)** — one member, one endpoint, one request: an activation member sends the activation alone, and the inactive list after a checklist that does not state its outcome is the caller's to read and hand to `analyseActivation` (`readUnstatedActivation`, adt-strategies 0.30.0); `answeringActivation` is gone; `getTableSettings().patchMetadata` and the handler's `variant` constructor option are gone — a settings change is `readMetadata`, the pure `patchTableSettings` and `updateMetadata` with the read's ETag; `getUtils(results)` takes an `AdtUtilResults`, which names the `objectOutline` and `navigationTarget` slots (spread `utilDocuments`, or add both).
- **[44.x → 45.0.0](docs/usage/MIGRATION-45.md)** — interfaces-adt 27: a full `IUtilResults` names `objectActivation`; `getUtils().activateObjects` posts a group activation to `/activation` (the caller picks it or `activateObjectsGroup` from discovery); every single-object activation takes `options.preauditRequested` (absent, `true`); after a silent checklist the member reads the inactive list once and hands it to `analyse`; the low-level activation functions take `preauditRequested`. With adt-strategies 0.22.0, `analyseActivation` reads an activation that activated nothing as a failure, with `stillInactive`.
- **[43.x → 44.0.0](docs/usage/MIGRATION-44.md)** — `@mcp-abap-adt/interfaces-adt-connection` 4: `getBaseUrl()` answers `Promise<string | undefined>` (`undefined` over RFC), `AdtBatchConnection` hands it on and `isCloudEnvironment` asks `systeminformation` without a URL; adt-strategies 0.21.0 and adt-clients-legacy 0.8.0 declare the same range. The test configuration states `environment.connection_type` (required, `"http"` or `"rfc"`); over RFC it states `SAP_ASHOST` + `SAP_SYSNR` (or the message-server keys), `SAP_CLIENT` and `SAP_LANGUAGE`, and no `SAP_URL`.
- **[42.x → 43.0.0](docs/usage/MIGRATION-43.md)** — a create invents no language: given one, it writes `adtcore:language` / `adtcore:masterLanguage` and sends `sap-language`, one value, from the config else the system context; given none, neither (no `EN` default); `AdtFunctionModule.validate` requires `description`; class create takes no `abstract` and program create no program type (SAP ignores both on create); a run id of `.` or `..` is refused before anything is sent.
- **[41.x → 42.0.0](docs/usage/MIGRATION-42.md)** — `create` of every handler whose request needs a package, and `validate` of `AdtProgram` / `AdtInclude`, take `packageName: string`, required, in the config type (SAP creates nothing without a package; program validation refuses an empty one); any other `validate` without a package sends `packagename` empty, never `undefined`; a call that passes a package sends the same request.
- **[40.x → 41.0.0](docs/usage/MIGRATION-41.md)** — every handler class is generic over the values its result slots answer (`AdtClass<ResultValuesOf<typeof classDocuments>>`), not over the strategies (`AdtClass<typeof classDocuments>`); code that names a class's type parameter wraps it in `ResultValuesOf<…>`, and `getX()` / `getX(results)` calls and every request are unchanged.
- **[39.x → 40.0.0](docs/usage/MIGRATION-40.md)** — every read (source, metadata, `readObjectSource`, `getObjectSourceUri`, the feature toggle's source, the application log) takes `AdtReadVersion` of interfaces-adt 25 and sends exactly the version it is given, and none without one; the reads that dropped, rewrote or defaulted it on 39.x send a changed request (MIGRATION-40 lists them).
- **[38.x → 39.0.0](docs/usage/MIGRATION-39.md)** — the search filter takes the release's search names (`DEVC`, `STRU`), not a code; where-used and the group members take interfaces-adt's typed references (`VIEW/DV`, a function module's group), and `getUtils()` satisfies `IAdtTypedWhereUsed` / `IAdtTypedGroupLifecycle` instead of `IAdtWhereUsed` / `IAdtGroupLifecycle`.
- **[37.x → 38.0.0](docs/usage/MIGRATION-38.md)** — the ADT type tables decide: a client is fixed to its release variant, every type code is a code of the tables, an API with a parent takes it, answered objects are `type` / `unknownType`, and `updateMetadata` covers fifteen more types; the result-set contracts are imported from `@mcp-abap-adt/interfaces-adt`, and each factory answers its class, so a consumer composes the contract it accepts from interfaces-adt.
- **[36.x → 37.0.0](docs/usage/MIGRATION-37.md)** — `getSystemInformation` answers an `IAdtResponse` (present, absent for a `404`, or a failure, through `options.analyse`), and `IUtilResults` has the required `objectProperties` slot.
- **[35.x → 36.0.0](docs/usage/MIGRATION-36.md)** — a request's `Accept` and `Content-Type` are the caller's: 32 members take the required `options.headers` and send exactly that pair.
- **[34.x → 35.0.0](docs/usage/MIGRATION-35.md)** — accept negotiation is off by default: a `406`/`415` is the call's answer unless you switch it on.
- **[33.x → 34.0.0](docs/usage/MIGRATION-34.md)** — a batch corrects and resends nothing: a part's `406`/`415` is that call's answer.
- **[32.x → 33.0.0](docs/usage/MIGRATION-33.md)** — a credential the provider refused before SAP was asked rejects with the connection's refusal as it came; a `401` SAP refused it with comes back carrying that response.
- **[31.x → 32.0.0](docs/usage/MIGRATION-32.md)** — interfaces-adt 18, three enhancement subtypes, subtype-specific create fields, two new result slots for enhancement hosts, and `metadataUpdated` for enhancement document writes.
- **[30.x → 31.0.0](docs/usage/MIGRATION-31.md)** — `interfaces-adt` 16 and
  `interfaces-adt-connection` 3: the per-request `signal`, `ADT_REQUEST_ERROR`
  and `IAdtError.refusal` are gone; code written for 30.x compiles unchanged.
- **[29.x → 30.0.0](docs/usage/MIGRATION-30.md)** — `getRequest()` gains
  `sortAndCompress` and `moveObjects`; `ITransportResults` has two more
  required slots, `sortedAndCompressed` and `movedObjects`.
- **[22.x → 23.0.0](docs/usage/MIGRATION-23.md)** — readings and verdicts became
  strategies in `@mcp-abap-adt/adt-strategies`; the connection contract moved
  to `@mcp-abap-adt/interfaces-adt-connection`; `list` takes a `configUri`;
  abapGit, unit tests and versions answer what SAP sent.
- **[18.x → 19.0.0](docs/usage/MIGRATION-19.md)** — one member, one endpoint
  call; `update` takes the whole content.
- **[17.x → 18.0.0](docs/usage/MIGRATION-18.0.md)** — the sequence around a
  write is yours.

### From timeouts to long polling

`withLongPolling` on a read you make is the better default than a fixed sleep —
but it is **not** a readiness guarantee: see the measured caveat above. No
member uses it on your behalf; `create()` and `update()` issue one request each.

### Builderless API

- `CrudClient`, `ReadOnlyClient`, and Builder classes are removed in the builderless API.
- Use `AdtClient` and the `Adt*` objects (`client.getClass()`, `client.getDdl()`, etc.).

## Documentation

- **[Documentation index](docs/README.md)**
- **[Migrating to 23.0.0](docs/usage/MIGRATION-23.md)** – the replacing code for every removed behaviour
- **[Client API reference](docs/usage/CLIENT_API_REFERENCE.md)** – every client, member and result set
- **[SAP ADT errata](docs/usage/ERRATA.md)** – what SAP ADT answers that a caller would misread: a `403` on a service binding's LOCK, which Eclipse ignores, and why `analysePublicationLock` exists. Ships in this package under `docs/usage/`, and (a strategy of your own)
- **[Architecture](docs/architecture/ARCHITECTURE.md)** – package structure and design decisions
- **[Decisions](docs/architecture/DECISIONS.md)** – the choices that could have gone the other way, and why
- **[Operation Delays](docs/usage/OPERATION_DELAYS.md)** – configurable delays for SAP operations in tests
- **[Test Configuration Schema](docs/development/TEST_CONFIG_SCHEMA.md)** – YAML test configuration reference

## Logging and Debugging

The library uses a **5-tier granular debug flag system** for different code layers:

### Debug Environment Variables

```bash
# Connection package logs (HTTP, sessions, CSRF tokens)
DEBUG_CONNECTORS=true npm test

# Core library logs
DEBUG_ADT_LIBS=true npm test

# Integration test execution logs
DEBUG_ADT_TESTS=true npm test

# Test helper function logs
DEBUG_ADT_HELPER_TESTS=true npm test

# Enable ALL ADT scopes at once
DEBUG_ADT_TESTS=true npm test
```

### Logger Interface

All clients accept a unified `ILogger` interface:

```typescript
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtClient } from '@mcp-abap-adt/adt-clients';

// Custom logger example
const logger: ILogger = {
  debug: (msg, ...args) => console.debug(msg, ...args),
  info: (msg, ...args) => console.info(msg, ...args),
  warn: (msg, ...args) => console.warn(msg, ...args),
  error: (msg, ...args) => console.error(msg, ...args),
};

const client = new AdtClient(connection, logger);
```

**Note:** All logger methods are optional. Lock handles are always logged in full (not truncated).

See [docs/usage/DEBUG.md](docs/usage/DEBUG.md) for detailed debugging guide.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for package-specific release notes.

## Tests

Integration tests use YAML configuration — the tracked base `src/__tests__/helpers/test-config.yaml.template` plus your local, gitignored overlay `test-config.overlay.yaml` (`npm run test:init -- onprem|cloud`; see [Test Config Schema](docs/development/TEST_CONFIG_SCHEMA.md)) — and the `BaseTester` pattern.  
Some ADT endpoints are system-specific; 406 is treated as an Accept/header support issue and can be explicitly allowed via `test_settings.allow_406` or per-test `params.allow_406` (e.g., objectstructure/nodestructure).

## License

**GNU Lesser General Public License v3.0 only** (`LGPL-3.0-only`), since 17.0.0.
Before that, MIT — versions already published under MIT stay MIT.

Copyright © 2025–2026 Oleksii Kyslytsia

This library is free software: you can redistribute it and/or modify it under the
terms of the GNU Lesser General Public License as published by the Free Software
Foundation, version 3.

It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR
PURPOSE. See the GNU Lesser General Public License for more details.

The licence texts ship with the package: [`LICENSE`](LICENSE) is the LGPL, and
[`COPYING`](COPYING) is the GPL it is built on — the LGPL is written as a set of
additional permissions over the GPL, so both are needed to read it.

**What this means if you depend on this package.** The LGPL is the library
licence of the GNU family: linking it into your own program — importing it, as
every consumer of an npm package does — does not put your program under the LGPL.
What the licence asks is that changes *to this library* stay free, and that your
users can replace it with their own build.

## Author

Oleksii Kyslytsia <oleksij.kyslytsja@gmail.com>

### Recording batches

`AdtBatchConnection` records calls from the existing clients. Start the member
calls, execute the queue, then await their results. Group creates before locks,
then queue writes with the returned lock handles before unlocks;
activate all objects with one plain `activateObjectsGroup` call. At a debugger
stop, record step + stack + variables on the attached stateful connection.
See [domain and debugger examples](docs/usage/BATCH.md).

`execute()` also sends follow-up envelopes for requests member continuations
record during settlement (up to 100 envelopes, then all remaining requests
reject). Nothing in a batch is corrected or sent again — nothing anywhere is,
since 36.0.0 — so a part's `401`, `406` or `415` is that call's answer, and a
`406`/`415` to the envelope reaches `execute()` as it came. The
connection's own handling of the envelope request — credential renewal, CSRF
recovery, session — stays. Explicit session switches apply to the next recording;
LOCK/UNLOCK run in stateful envelopes; other ordinary members run stateless.
Consecutive LOCKs, consecutive UNLOCKs, and consecutive stateless requests each
form separate envelopes sent in queue order.
Execution returns the last outer response. An envelope failure stops sending and
rejects unsent requests with a clear library error — except a credential refusal
SAP was never asked about, which every unsettled request receives as it came;
inner HTTP failures remain per-part failures. The wrapped session mode is restored after execution.

```typescript
import { AdtBatchConnection, AdtClient } from '@mcp-abap-adt/adt-clients';

const batch = new AdtBatchConnection(connection, { endpoint: 'communication' });
const pending = new AdtClient(batch).getDomain().readMetadata({ domainName: 'Z_DOMAIN' });
await batch.execute();
const answer = await pending;
```
