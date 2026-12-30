# Architecture

## Overview

`@mcp-abap-adt/adt-clients` is a TypeScript package that provides ADT client APIs over a shared `IAbapConnection` abstraction.

Primary public entry points:
- `AdtClient` - high-level CRUD-style object operations.
- `createAdtClient(connection, { variant })` - factory that returns the declared modern variant's client, `AdtClientOnPrem` or `AdtClientCloud`. It detects nothing and sends no request: the system type is the consumer's to declare (a legacy system, SAP_BASIS 7.40 (measured on 7.40 SP04), is served by `AdtClientLegacy` from the separate package `@mcp-abap-adt/adt-clients-legacy`, which the consumer constructs).
- `AdtRuntimeClient` - stable runtime operations (traces, dumps, logs, feeds, ATC check runs, DDIC runtime helpers).
- `AdtClientsWS` - WebSocket request/event facade.
- `AdtExecutor` - execution-oriented facade (class and program execution, run under the profiler, trace scheduling).
- `AdtAbapGitClient` - standalone client (not a factory on `AdtClient`) wrapping the SAP-official ADT-integrated abapGit (`/sap/bc/adt/abapgit/*`); available on cloud and modern on-prem (ABAP Platform 2022+).

Design constraint:
- External integrations are interface-driven, and the contracts come from the packages that declare them: the capability atoms, configs, `IAdtResponse`, `IAnalyse` and `IResultStrategy` from `@mcp-abap-adt/interfaces-adt` (`^34.11.0`), and with them the ADT type tables (`ADT_TYPES_ONPREM`, `ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740`) the clients are typed by; `IAbapConnection`, `IAdtWireResponse`, `IAbapRequestOptions` and the connection capability atoms from `@mcp-abap-adt/interfaces-adt-connection` (`^5.3.1`, whose `makeAdtRequest` takes no type parameter); `ILogger`/`LogLevel`/`XmlNode` from `-utils`; `IWebSocketTransport` and `HttpError` from `-network`. `IAuthProvider` (`-auth`) and `ISapConfig` (`-auth-sap`) are dev-only, for the test helpers.
- **The library interprets nothing.** Every member makes one ADT request. What the answer becomes is the result strategy the implementation was built with; whether it is a failure is the `analyse` the caller passes with the call. The shipped result sets answer documents as they arrived; the readings and verdicts are the caller's (this repository's tests hold theirs in `src/__tests__/helpers/readings/`). Decision 15 in [DECISIONS.md](DECISIONS.md).

## Layered Structure

```text
Consumer code  ── result sets (at construction), analyse (per call)
  |               └─ the consumer's own
  -> AdtClient / AdtRuntimeClient / AdtClientsWS / AdtExecutor / AdtAbapGitClient
    -> core/* object modules + core/shared (AdtUtils)
    -> runtime/* endpoint functions
    -> executors/* (execution, trace scheduling)
      -> utils/* cross-cutting helpers (answering, the caller's timeout, the 406/415 parsers, lock handle)
        -> IAbapConnection.makeAdtRequest(...) / IWebSocketTransport
          -> SAP ADT endpoints
```

`utils/adtResponse.ts`'s `answering(run, read, analyse)` is the one place a
request, its reading and the caller's verdict meet: it runs the request, lets
`analyse` decide whether the answer is a failure, and only then applies the
reading. The reading runs outside the failure classification, so a parser that
throws surfaces as itself. A credential refusal SAP was never asked about —
the connection's `AuthRefusedError`, recognised by shape, with no `401` in its
cause — is rethrown as the same object before any strategy sees it, and no
other catch in the library (chain, lock registry, batch, request trace)
converts it; one SAP
answered with a `401` comes back as a failure carrying that response, which
`analyse` cannot clear.

## Legacy System Support

This package carries no legacy code. Legacy SAP systems (SAP_BASIS 7.40, measured on 7.40 SP04) are served by the separate package `@mcp-abap-adt/adt-clients-legacy` (`packages/adt-clients-legacy`), whose `AdtClientLegacy` and `AdtExecutorLegacy` `extend` this package's classes and only override. The consumer declares the system type by constructing them over an RFC connection; `createAdtClient()` and `createAdtExecutor()` detect nothing and always return a modern class. `AdtClientLegacy` is `AdtClient<'basis740'>`: every override keeps its base's variant gate.

What the legacy package needs from this one is exported from this package's root: the handler classes it extends, their base types, `AdtContentTypesBase`, `answering` and the other wire helpers, the address records and the result-set types. Nothing here names a legacy class, and a test (`legacyStaysInLegacyClasses.test.ts`) keeps it so.

See [LEGACY.md](../../../adt-clients-legacy/docs/LEGACY.md) for the complete support matrix and RFC transport details.

## Source Layout

```text
src/
  endpoints/
    objects.ts                # every ADT object address, one record per kind
  clients/
    AdtClient.ts
    createAdtClient.ts
    AdtRuntimeClient.ts
    AdtClientsWS.ts
    AdtExecutor.ts
    AdtAbapGitClient.ts
    abapGit/                  # one low-level function per abapGit endpoint + result set

  core/
    <object>/                 # class, program, package, table, ...
      Adt<Object>.ts          # implements the capability atoms the type supports
      create.ts/read.ts/...   # low-level endpoint helpers
      types.ts                # <object>Documents (I<Object>Results is interfaces-adt's)
    shared/
      AdtUtils.ts             # cross-cutting non-CRUD utilities
      utilResultSet.ts        # utilDocuments (IUtilResults is interfaces-adt's)
      contentTypes.ts         # AdtContentTypesBase / AdtContentTypesModern
      *.ts                    # discovery, search, where-used, etc.

  runtime/
    applicationLog/  atc/  ddic/  dumps/  feeds/
    gatewayErrorLog/  systemMessages/  traces/

  executors/
    class/ClassExecutor.ts
    program/ProgramExecutor.ts
    traceScheduling.ts

  utils/
    adtResponse.ts            # answering(): request + reading + analyse
    resultStrategy.ts         # rawDocument, nothing, wireItself
    lockHandle.ts             # lockHandleOf: the handle a LOCK answered, '' if none
    supportedMediaTypes.ts    # the 406 / 415 parsers (no negotiation since 36.0.0)
    activationUtils.ts        # buildObjectUri, shared by group activation, deletion, where-used
    systemInfo.ts, discoveryEndpoints.ts
    requestTrace.ts, callTimeout.ts, ...
```

## Object addresses

Every ADT object address is built in `src/endpoints/objects.ts`: one record per
kind, with its full `collection` and `validation` paths and a `uri(...)` that
takes exactly what the address needs (a function include needs its group, a
class include its class and kind). `seg(name)` is how a name enters an
address: lowercased and percent-encoded. Two records keep the name's case: a
transport request number, because the address is case-sensitive, and a type
group (`TYPE_GROUP.uri`), whose name goes into the address as the caller gave
it, percent-encoded and never case-folded (SAP serves either case, measured).
`src/__tests__/unit/endpoints/noHardcodedObjectAddresses.test.ts` fails on any
of those paths written anywhere else in `src/`. Service endpoints (activation,
check runs, ATC, discovery) are not in the registry yet.

`scripts/address-matrix.ts` reads every address in the registry on real systems
in both cases, so a change can be checked against SAP rather than assumed.

**An address by type code** (`buildObjectUri`, `src/endpoints/codes.ts`, since
38.0.0) is its code's record: `OWN_ADDRESS` and `PARENTED_ADDRESS` name, per
code, the record of `objects.ts` that builds it, keyed by the type codes of
`@mcp-abap-adt/interfaces-adt` so that a code the tables add does not compile
until its record is named — the address a group operation or where-used sends
is the one the object's own handler sends (a type group's name kept as given
included). A code whose API no handler serves yet is refused, not guessed.
What has no address of its own is a typed exception with its reason: `MSAG/NN` has no address of its own (a message is a row of its class;
where-used alone names it, `CLASS|NNN`, under its class — `MESSAGE_CLASS.message`),
and `VIEW/DV`, which no API serves, keeps the group operations' address under
`/sap/bc/adt/ddic/views` (`GROUP_ONLY_ADDRESS`). No code outside the tables is
addressed.

## Release variants

The ADT type tables are one per release variant — `ADT_TYPES_ONPREM`,
`ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740` — keyed by API (the client's factory),
each code with its parent, name length and operations. `src/clients/variant.ts`
turns them into gates: `AdtClient<V>` and every gated handler declare a
type-only `variant?: V`; a factory takes `this: this & AdtServedBy<'<api>'>`
and a member `this: this & AdtPerformedBy<'<api>', '<operation>'>`, which
demand that `V` be one of the variants whose table serves it. The default
`AdtModernVariant` (on premise or cloud) is served the intersection of both
modern tables; `AdtClientOnPrem` and `AdtClientCloud` fix one. Nothing is
probed and nothing is checked at run time for a caller inside the type system;
the legacy refusals stay for callers outside it. `getUtils()` takes its codes
from the same tables (`src/core/shared/codeSets.ts`). The tables are held to
what each release answers by the conformance check
(`src/__tests__/unit/conformance/`, and live in
`src/__tests__/integration/shared/typeTablesConformance.test.ts`; how to run it
is in the [README](../../README.md#the-type-tables-conformance-check)).

## Public API Architecture

### 1) `AdtClient` (object facade)

`AdtClient` is a factory of capability-contract implementations and returns a new instance per call. Every factory takes an optional result set — `getClass({ ...classDocuments, versions: objectVersions })` — and without one answers documents as they arrived:
- `getClass()`, `getProgram()`, `getInterface()`, `getDomain()`, `getDataElement()`, `getStructure()`, `getTable()`, `getTableType()`, `getDdl()` (DDL sources — CDS views, AMDP table functions; formerly `getView()`)
- `getFunctionGroup()`, `getFunctionModule()`, `getFunctionInclude()`, `getPackage()`, `getServiceDefinition()`
- `getScalarFunction()` (CDS scalar function, `DSFD/SCF`), `getScalarFunctionImplementation()` (scalar function implementation, `DSFI/SFI`), `getAppendStructure()` (append structure, `TABL/DS`), `getTableSettings()` (a table's technical settings, `TABL/DTT`: read, lock, write, unlock)
- `getAuthorizationField()` for SUSO / AUTH authorization-field CRUD (modern on-prem and cloud only)
- `getFeatureToggle()` for FTG2/FT feature-toggle CRUD plus domain methods (switchOn, switchOff, getRuntimeState, checkState, readSource); modern on-prem and cloud only
- `getServiceBinding()` for RAP BO service binding CRUD + lifecycle
- `getBehaviorDefinition()`, `getBehaviorImplementation()`, `getMetadataExtension()`, `getEnhancement()`
- `getInclude()` for standalone `PROG/I` includes
- `getRequest()`
- class include helpers: `getLocalTestClass()`, `getLocalTypes()`, `getLocalDefinitions()`, `getLocalMacros()`
- utilities: `getUtils()`

Class, program and function group also implement `IAdtEnhancementHost`;
include implements `IAdtIncludeEnhancementHost`. Their `readEnhancementElements`
and `readEnhancementOptions` each issue one GET and use result slots
`enhancementElements` and `enhancementOptions` (`rawDocument` by default).
Include `context` is the main program name on both reads; the implementation
builds its URI. These are host members, not `AdtUtils` utilities.
`getEnhancement()` supports `enhoxhb`, `enhoxhh` and `enhsxsb`, with SAP's
subtype-specific content types and create bodies. See the
[API reference](../usage/CLIENT_API_REFERENCE.md#enhancements-and-their-hosts).

Each object module encapsulates its ADT endpoint specifics in `core/<object>/*.ts`, while `Adt<Object>.ts` implements the capability atoms, one request per member.

`ServiceBinding` follows the same factory pattern. Its `update` is its publication: one `POST` job to the publish or unpublish endpoint with an ADT `objectReferences` payload, `serviceType` and the desired state given by the caller. Whether SAP refused the publication inside its `200` is `analysePublication`'s to say, passed as `analyse`. `delete` is the deletion API and nothing before it: unpublishing a published binding first is the caller's call.

### 2) `AdtRuntimeClient`

Runtime clients are facades over pure runtime functions in `src/runtime/*`.
Every accessor takes an optional result set and builds a fresh implementation
per call; until 23.0.0 they cached the first instance, which kept the first
caller's readings for every caller after.

Runtime accessors return handlers narrowed to what the subject actually
supports, rather than a uniform object interface. `getAtc()` is the clearest
case: a check run is started and then read, never created, locked, activated or
versioned, so `AdtAtc` declares `IAtcRunStatusReadable` and `IAtcFindings`, plus
`resolveCheckVariant`, `createWorklist` and `startRun` — the three requests a run
is — and `loadResult` and `getObjectSet`, which load a stored result into a
worklist and read one of its object sets. It is not `IAdtRunnable` since 19.0.0, because that atom's `run` is one call. `src/runtime/atc/` holds both
it and `AtcLog`, which reads the execution and check-failure logs: the same
subject at different resources, and neither takes the other's identifier.
`AtcCheckCatalogue` (50.1.0) is a third: the form template and one check's
defaults, what a check variant is built from. It has its own result set
(`IAtcCheckCatalogueResults`) rather than slots added to `IAtcResults`, so a
result set written for `getAtc()` needs nothing new. The check variant itself
is an object (`CHKV/TYP`) and so an `AdtClient` handler, `AdtCheckVariant`
under `src/core/checkVariant/`, on premise only: it is its document, read and
written whole (`readMetadata` / `updateMetadata`), like a domain.

### 3) `AdtClientsWS`

WebSocket abstraction around `IWebSocketTransport`:
- request/response with correlation IDs and a pending map; a request waits for its answer unless the caller set a deadline (`requestTimeoutMs`, or `timeoutMs` per request).
- event dispatch for unsolicited messages.
- `request(…)` answers `unknown`; `request(…, { read })` answers what the caller's reader makes of the payload, run before the promise settles (48.0.0: no caller-chosen response type).

### 4) `AdtExecutor`

Execution-oriented facade — `getClassExecutor(results?)`, `getProgramExecutor(results?)`:
- `run` of the execution target.
- `runWithProfiler` with a profiler id the caller already holds.
- trace scheduling (`scheduleTrace`, `listRequests`, `getRequestsByUri`, `listObjectTypes`, `listProcessTypes`); `scheduleTrace` answers the document, and `traceSchedulingProfilerId` reads the id out of it.

Scheduling a trace and running under it are two requests and two calls; the
member that joined them (`runWithProfiling`) left in 19.0.0.

## Object Workflow Pattern (capability atoms)

Object implementations follow a common shape:
- `validate`, `create`, `read`, `readMetadata`, `readTransport`, `update`, `delete`, `checkDeletion`, `activate`, `check`, `lock`, `unlock`, and `getVersions`/`getVersionSource` where the type has version history (`getVersions` alone where only the list is served: a domain, a data element, on premise) — each an atom, each one request.
- typed `config` input, the object's identity required (48.0.0); the answer is `IAdtResponse<T, E | IAdtError>` with `analyse` given (the overload pair of interfaces-adt 32: `E` from the `analyse` passed, `IAdtError` where the library's own verdict stands), `IAdtResponse<T>` without.
- `update` requires `options.lockHandle` (`IAdtLockedWrite`) and sends it as given; the writes that take no lock (a binding's publication, a transport's document) refuse one by type.

An update is the caller's sequence:
1. `lock` — answers the handle SAP sent (`''` when it sent none, never a throw).
2. `update` with that handle — the whole content, never a merge.
3. `unlock` — answers SAP's reply.
4. `activate`, when the caller wants it.

## Session and Locking Model

Critical conventions used across object modules:
- Only the `LOCK` and the `UNLOCK` request are stateful: `lock` and `unlock` each switch to stateful for their own request and back to stateless when it answers; no other member calls `connection.setSessionType`. The `UNLOCK` must be stateful — a stateless one runs in a fresh ABAP context and releases nothing.
- `lockHandleOf` (`utils/lockHandle.ts`) reads the handle from the `sap-adt-lm-handle` header (function groups) or `LOCK_HANDLE` in the body; it is the one reading the implementation owns, because the contract fixes `lock`'s answer as the handle.
- Long polling is a flag on reads the caller makes, where ADT supports `withLongPolling=true`.

## Cross-Cutting Utilities (`AdtUtils`)

`AdtUtils` (in `core/shared/AdtUtils.ts`) covers non-object CRUD operations:
- discovery, search, where-used (including scope workflow), object/node/package structures.
- an object's outline (`getObjectOutline`) and where a reference leads (`getNavigationTarget`).
- SQL query and table contents.
- group activation/deletion and inactive objects.
- source/metadata helpers for supported object types.

Enhancement elements and options are exposed on class, program, function group
and include handlers, not `AdtUtils`; see the host members above.

Notably, where-used is three calls, in the caller's order:
- scope fetch (`getWhereUsedScope`) — a sub-resource some S/4 releases answer `404`; what to do then is the caller's decision,
- local scope mutation (`modifyWhereUsedScope`) — no request,
- execution (`getWhereUsed`) — the document by default; `utilWhereUsedReferences` (a strategy of your own) reads it into references.

Both requests address the object with `buildObjectUri`, the address group
activation and deletion use, so the three cannot disagree (#173). Since 38.0.0
`object_type` is a code of the ADT type tables, and the friendly names that
mapped onto codes are gone; a code it cannot address is thrown before any
request.

## A request's own headers

Since 36.0.0 (interfaces-adt 19.0.0) the members whose request sets both
`Accept` and `Content-Type` (listed in the
[README](../../README.md#a-requests-own-headers)) take them from
`options.headers` (required). The
member passes the pair to its wire function as the second parameter, and
`requestHeaders(headers)` (`src/utils/requestHeaders.ts`) is the one place it
becomes the request's headers — no constant of the member's own, nothing merged
in, defaulted or replaced. No member runs a chain (since 48.0.0; below): the
message class message's `update` is its `PUT` alone, and its locks and unlocks
are members with their own pairs. A request outside them that shares a wire function with one (`validate`
through the check run, `activateTestClasses`) passes its own constant pair
(`CHECK_RUN_HEADERS`, `ACTIVATION_HEADERS`).

`src/__tests__/unit/requestHeaders.test.ts` drives every implementation of these
members with a pair no implementation could hold, asserts it is exactly what goes on
the wire, and fails for a class method named like one of them that no row
reaches.

## Refused media types (406 / 415)

There is no accept negotiation since 36.0.0: nothing wraps a connection,
retries a refused request or remembers a type for a later one. A `406` or `415`
is the call's answer. `src/utils/supportedMediaTypes.ts` holds the two pure
parsers a consumer that corrects requests itself uses —
`extractSupportedAccept` (the `Accepted content types: …` list in SAP's `406`
body, nothing else) and `extractSupportedContentType` (`415`, unchanged).

## Error and Response Handling

Every member answers `IAdtResponse<T>` — a result or a failure, never both and
never neither. Two strategies decide what that is, and the order is fixed:

1. **The error strategy** (`analyse`, per call) decides whether the answer is a
   failure at all. It is asked first, so a reading is never handed a refusal to
   make a value out of. **This package ships none.** ADT delivers some refusals
   inside a `200`, and which documents count as one depends on the system and
   the task — so the decision is the consumer's, taken from a corpus of their
   own responses. Omit `analyse` and a transport failure still reaches you with
   its response attached; nothing here reads a body.
2. **The result strategy** (injected into the implementation once, at
   construction) decides what a non-failure becomes. Defaults ship per object
   type as `<type>Documents`, and every default is the document as it arrived
   (`rawDocument`) or `nothing`. No member substitutes a reading of its own for
   the caller's, and none falls back from the caller's `analyse` to a verdict of
   its own — `src/__tests__/unit/onlyCorpusStrategiesShip.test.ts` fails on any
   `analyse ??` under `src/`.

`IAdtError.origin` has two values and both describe the server: `'refusal'` (SAP
answered no) and `'connection'` (no answer arrived).

**The throw boundary is the cause.** A failure caused by SAP's answer — a
refusal, a missing lock handle, a `404` on a versions resource, `isDeleted=false`
— comes back through the strategies with the response attached: never thrown,
never rewrapped in an `Error` that drops the response. A member throws only for
a cause inside the library: an argument the caller left out, found before any
request is built (a function include without its group, an enhancement without
its subtype, a where-used type nobody knows), or a defect. A reading that throws
— the consumer's own, or one (a strategy of your own) — surfaces as itself, because
calling it a verdict about SAP points a caller at a system that answered
correctly. The one exception from below: a credential refusal SAP was never
asked about rejects with the connection's own object, because there is no
answer to come back and every further request would ask the provider again
(see `answering`).

Common behaviors in implementations:
- Preserve raw ADT responses for caller inspection — the failure half carries
  `response` whole, and the shipped readings are the document.
- The one reading an implementation owns is `lockHandleOf`, because the
  contract fixes what `lock` answers.
- No member runs a chain since 48.0.0: `AdtMessageClassMessage`, the last one,
  is four members of one request each (`lockMessage`, `lockClassForMessage`,
  `update`, `unlockMessages`), and the chain is the caller's recipe
  (`docs/usage/MIGRATION-48.md`). `chain()` stays as an internal helper, used by
  no member.

## Type System and Exports

**Types are defined once, in the contract packages** — `@mcp-abap-adt/interfaces-adt` (`^34.11.0` today), `@mcp-abap-adt/interfaces-adt-connection` (`^5.3.1` today) and their siblings. As of 7.5.0 this package declares no type it shares with them, and since 22.0.0 it imports from each by name instead of through the facade, which is now deleted. Since 23.0.0 the connection names (`IAbapConnection`, `IAdtWireResponse`, `IAbapRequestOptions`, `ITimeoutConfig`, the connection capability atoms, `ADT_SESSION_ERROR`) come from `-adt-connection`: `interfaces-adt` 11 no longer exports them. Each `src/core/<object>/types.ts` is a re-export surface:

```ts
export type { IClassConfig, ICreateClassParams } from '@mcp-abap-adt/interfaces-adt';
```

The `IXxxState` half of every pair is gone: a member answers one value and a
failure, and neither is a state bag. Each `types.ts` now also holds the
`<type>Documents` default result set; the `IXxxResults` contract it satisfies is
accepted by a factory, so since 38.0.0 it is declared in
`@mcp-abap-adt/interfaces-adt` and imported here. The shapes readings build live
beside those readings, (a strategy of your own). A contract carries
what is needed to use or replace it; a shape a replacement reading would not
produce is neither.

Rationale: the two packages previously held independent copies of the same interfaces, and they drifted silently — a field required on one side and optional on the other produced no error anywhere. A single definition site makes that class of bug impossible.

**Honest capability types (8.0.0, finished in 12.0.0).** The fat `IAdtObject` contract is split into capability atoms in `@mcp-abap-adt/interfaces-adt` (`IAdtCreatable`, `IAdtReadable`, `IAdtMetadataReadable`, `IAdtUpdatable`, `IAdtMetadataUpdatable`, `IAdtDeletable`, `IAdtValidatable`, `IAdtCheckable`, `IAdtWorkingAreaCheckable`, `IAdtActivatable`, `IAdtLockable`, `IAdtVersionable`, `IAdtVersionListable`, `IAdtTransportAware`, `IAdtEnhancementHost`, `IAdtIncludeEnhancementHost`) — and since interfaces 29.0.0 there is nothing above them: `IAdtObject`, `IAdtCrud`, `IAdtModifiable` and `IAdtSourceObject` were removed for forcing one result type on members that answer different things. Each `Adt<Object>` class `implements` only the atoms it genuinely supports, and `AdtClient.getXxx()` answers that class (since 38.0.0; a composition of its atoms before), so calling a capability a handler lacks (`getPackage().getVersions()`) is a compile error rather than a runtime throw.

Since **12.0.0** the claim is enforced rather than asserted. Every stub that threw is gone — not narrowed, deleted — including the last three handlers whose composites lived in the interfaces package (`transport`, `featureToggle`, `serviceBinding`). Four class-include handlers lost `create()`, because an include is not created: it exists because its class does, and writing source into it is `update`. They no longer extend `AdtClass` either — a shared `AdtClassMemberBase` gives them the container's lock, activation, metadata, transport and include version history and nothing else, so their declared type and their runtime shape agree.

A guard under `src/__tests__/unit/capabilities/` holds the line: a manifest authored from ADT rather than from the code, a compile-time comparison of what every factory answers against the atoms **in both directions**, a completeness check over both clients' prototype chains, and a behavioural pass that calls every method of every claimed capability against a recording connection and asserts it issues the request its capability names — the verb included, since a chain that locks, reads and unlocks without ever writing issues three requests and none of them the one that matters.

Package root (`src/index.ts`) exports:
- client classes (`AdtClient`, `createAdtClient`, runtime/ws/executor/abapGit clients) and the handler classes exported directly,
- the injection surface (`src/index.readings.ts` and the runtime/executor/abapGit barrels): one `<type>Documents` default per implementation (with its `IXxxResults` for the runtime, executor and abapGit sets; the client result-set contracts are interfaces-adt's since 38.0.0), and the building blocks `rawDocument`, `nothing`, `wireItself`, `nothingIsARefusal`,
- `AdtSAPError`, `AdtParseError`, the content-type sets and the system probes.

No contract type is re-exported, and no reading or verdict ships: those are in
the contract packages and (a strategy of your own).

What stays declared locally, and why:
- **Internal runtime values** — `ENHANCEMENT_TYPE_CODES` and the enhancement URL helpers (`src/core/enhancement/types.ts`), `resolveBindingVariant` / `SERVICE_BINDING_VARIANT_MAP` (`src/core/service/types.ts`) are implementation details, not package exports.
- **`AdtContentTypesBase` / `AdtContentTypesModern`** — the two shipped header-set implementations (354 lines, 38 methods). They `implements IAdtContentTypes` from `@mcp-abap-adt/interfaces-adt`; the interface itself is not declared here.

**Contract consolidation (11.0.0).** As of 11.0.0 adt-clients declares no contract type at all, not even the ones a consumer needs only to configure or call this package's own clients: `IAdtClientOptions`, `IAdtSystemContext`, `IAdtContentTypes`, `IAdtHeaders`, the three `IBatch*` shapes, the twelve abapGit types, the ten executor types, and the five debugger types all moved to the contract packages — `@mcp-abap-adt/interfaces-adt` for all of these. Import them from there; the names and shapes are unchanged. Internal low-level helpers are intentionally not part of root API.

## Testing Architecture

Current test setup:
- node:test, run by `tools/run-tests.mjs` over the test build (`.test-build/`,
  compiled from `src/` by `tsc`); every test file in a process of its own.
- Integration-heavy strategy against real SAP ADT system.
- Sequential execution enforced (one file at a time, `--test-concurrency=1`, fixed by
  the runner) to avoid shared-object contention.
- `src/__tests__/helpers/BaseTester.ts` provides reusable flow/read test orchestration.
- Integration type-check is part of `pretest`.

Runtime coverage: unit tests per runtime implementation under
`src/__tests__/unit/runtime/` (one file each, plus `analysePassThrough.test.ts`,
which checks every runtime member hands the caller's `analyse` on), the factory
contract in `src/__tests__/unit/clients/AdtRuntimeClient.factory.test.ts`, and
integration tests under `src/__tests__/integration/runtime/{atc,dumps,feeds,logs,traces}`.

## Extension Rules for New Features

When adding a new ADT object type:
1. **Define the types in the contract package first** — `@mcp-abap-adt/interfaces-adt`, or the sibling that owns them — release it, then consume it here. Do not declare params/config/state locally — that is what caused the drift resolved in 7.5.0. `src/core/<object>/types.ts` should contain only re-exports (plus any genuine runtime helpers).
2. Create `src/core/<object>/` low-level endpoint modules.
3. Implement `Adt<Object>.ts` against the capability atoms the type supports, generic over an `I<Object>Results` set whose `<object>Documents` default is `rawDocument` (or `nothing`) in every slot. Every member takes `options.analyse` and hands it to `answering()` untouched.
4. Add the API to the ADT type tables of `@mcp-abap-adt/interfaces-adt` for every variant that serves it (its codes, parent, name length, operations, evidence), and the factory method in `AdtClient`, generic over the result set and gated with `this: this & AdtServedBy<'<api>'>`; a member whose operation differs by variant takes `AdtPerformedBy`. Record a sample per code for the conformance check (`corpus/adt/conformance/`).
5. Export the result set and its default from `src/index.readings.ts`. A reading of the document is the caller's; the tests' own goes in `src/__tests__/helpers/readings/`, tested against the corpus — not in `src`.
6. Add integration tests under `src/__tests__/integration/core/<object>/`.
7. Keep stateful/lock cleanup semantics consistent.

When adding runtime APIs:
1. Add pure functions in `src/runtime/<domain>/`, and a class taking a result set.
2. Expose via `AdtRuntimeClient` as a factory taking that result set, building a fresh instance per call.
3. Add unit/integration tests depending on endpoint safety and availability.
