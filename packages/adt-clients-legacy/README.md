# @mcp-abap-adt/adt-clients-legacy

Clients for legacy SAP ABAP systems (SAP_BASIS 7.40, measured on 7.40 SP04), built on
[`@mcp-abap-adt/adt-clients`](https://github.com/fr0ster/mcp-abap-adt-clients/blob/main/packages/adt-clients/README.md). `AdtClientLegacy` and
`AdtExecutorLegacy` `extend` that package's `AdtClient` and `AdtExecutor` and only
override: each member sends the request **measured accepted on SAP_BASIS 7.40
SP04**, or keeps an unmeasured request under a collection 7.40 advertises, or
answers a refusal **without sending a request**.

The basis of every claim in this package is SAP_BASIS 7.40 SP04 over RFC, the 7.40
test system. Nothing here is inferred for another release. The probe records
behind each claim, and what is not measured, are in
[docs/LEGACY.md](docs/LEGACY.md).

## Install and construct

```bash
npm install @mcp-abap-adt/adt-clients-legacy @mcp-abap-adt/adt-clients
```

`@mcp-abap-adt/adt-clients` is a peer dependency (`^50.2.0`): the consumer installs it, and the
legacy classes extend that one copy, so `AdtClientLegacy` is an `AdtClient` of the consumer's own
version. npm warns when the installed version is outside the range.

```typescript
import { AdtClientLegacy, AdtExecutorLegacy } from '@mcp-abap-adt/adt-clients-legacy';

const client = new AdtClientLegacy(connection, logger);       // connection: an RFC connection
const executor = new AdtExecutorLegacy(connection, logger);

const program = client.getProgram();                          // the getters 7.40's table serves
```

- **The consumer declares the system type.** Nothing here detects a legacy system
  and no factory chooses a legacy class: `createAdtClient(connection, { variant })`
  of `@mcp-abap-adt/adt-clients` answers a modern client (`'onprem'` or
  `'cloud'`) only.
- **Typed by 7.40's ADT type table** (since 0.2.0). `AdtClientLegacy` is
  `AdtClient<'basis740'>` of the adt-clients it depends on, typed by `ADT_TYPES_BASIS_740` of
  `@mcp-abap-adt/interfaces-adt`: a getter or member that table does not list
  does not compile (`client.getTable()`, `getClass().checkDeletion()`), and
  every override keeps its base's gate. It is not assignable to a modern
  `AdtClient`. The refusals below stay, for callers outside the type system.
  `AdtExecutorLegacy` is `AdtExecutor<'basis740'>` the same way. Every code a
  member takes is a code of that table (`'CLAS/OC'`, `'FUGR/FF'`, …): no
  friendly name, bare R3TR type or lower-case spelling.
- **RFC only.** The legacy client is supported, and was measured, over RFC; HTTP to
  a 7.40 system is not a supported wire (no logon without a workaround, a write
  under a lock answers `423`, some reads disagree with RFC; the records are in
  LEGACY.md). The package does not detect the wire and has no branch for it.
- The package takes `@mcp-abap-adt/adt-clients` `^50.2.0` as a peer dependency (above). It also exports
  `AdtRequestLegacy`.
- **Each getter answers a class** (since 0.2.0): its legacy class
  (`getProgram(): AdtProgramLegacy<…>`, `getInclude(): AdtIncludeLegacy<…>`, …)
  or, for a type 7.40 does not have, the base class answering refusals. Each is
  assignable to the `AdtClient` getter it overrides. A consumer that names the
  type of the client it accepts composes that contract from
  `@mcp-abap-adt/interfaces-adt` alone (the atoms, the result-set contracts and
  the config types), as for `AdtClient`; the compiler checks there that
  `AdtClientLegacy` satisfies it. The result-set contracts (`IClassResults`, …)
  are imported from `@mcp-abap-adt/interfaces-adt`.

The package does not engineer around a consumer who ignores what follows: it
states what 7.40 SP04 does and passes the request through.

## How to read the tables

| Word | Means |
|---|---|
| **sends** | The member sends the request shown; measured accepted on 7.40 SP04 (the record is named in LEGACY.md). |
| **refused** | The member answers the library's refusal (`ok: false`, `origin: 'refusal'`, `code: UNSUPPORTED_OPERATION`) **without a request**; it is answered, never thrown. A consumer branches on the code; the message is for people. |
| **kept, not measured** | The request is the modern one, under a collection 7.40 advertises; no run has measured it. If 7.40 does not serve it, the answer is SAP's own `404`, which the strict default reads as a failure, never as success. |

Where a row says "sends" and its record is a read of a *system* object (a system
program, class, function module or include) rather than of an object a cycle
created, LEGACY.md says so; the cycle suites
(`src/__tests__/integration/legacy/cycles/`) measure the read of a created object
and `T6-20261027` ran them whole on 7.40 SP04 (2026-10-27): the reads of created objects, and the free-name `validate` of a function group and module are measured there; the DDL source's `readTransport` `404` by one raw read in the same record (`t6-ddl-readTransport`).

## What a consumer must know

### Headers are the caller's

The library passes a request's `Accept` / `Content-Type` through unchanged
(`options.headers`, `options.accept`) and chooses none for 7.40. The measured pairs:

| Member | Pair 7.40 SP04 accepts |
|---|---|
| Include `create` | **only** `application/vnd.sap.adt.programs.includes+xml`, both ways. The v2 pair answers `400 ExceptionContentHandlerNotFound` |
| Class `readMetadata` (`getClass()` and `getUtils().readObjectMetadata('CLAS/OC', …)`) | **only** `Accept: application/vnd.sap.adt.oo.classes+xml`. Every versioned type, a list naming one (`v4, unversioned`), and `application/xml` answer `400 ExceptionContentHandlerNotFound` — not the `406` a modern system answers |
| Function include `create` | `application/vnd.sap.adt.functions.fincludes+xml` both ways; v2 answers `400` |
| Message class `create` | `application/xml` both ways (`201`) |
| Function group `update` (its source, `source/main`) | `Content-Type: text/plain; charset=utf-8`, `Accept: text/plain` (`200`); its `read` sends `Accept: text/plain` (`200 text/plain`) |
| Every other type | the library's default pairs work (class create: `application/vnd.sap.adt.oo.classes+xml`; program, function group and module creates: the unversioned types; interface create: the v5 pair; DDL create: `application/vnd.sap.adt.ddlSource+xml`; a source write: `text/plain`) |

The measured pairs are passed by the tests as a consumer would pass them
(`integrationHeadersOf`).

### Empty `200` is not success

- A message class that does not exist reads `200` with an **empty body**, not `404`
  — and still does after its `delete`. Check the body.
- Over HTTP, families 7.40 does not have answer an empty `200` too (over RFC they
  answer `404`). The legacy classes refuse those families, so none of them reads an
  empty `200` as success. A consumer calling `getUtils().readObjectMetadata` must
  check the body.

### The rest

- **Local class includes' `check` and `validate` need the `source`** in the config
  (`getLocalTestClass()`, `getLocalTypes()`, `getLocalDefinitions()`,
  `getLocalMacros()`). Without it the library throws before it sends. With it
  both are a check run (`POST /checkruns`, `200`).
- **A function module's source on 7.40:** a parameter comment block is refused
  (`500 ExceptionResourceSaveFailure`, "Parameter comment blocks are not
  allowed"); a plain `FUNCTION … ENDFUNCTION` body is accepted.
- **`validate` of an existing name answers `400`** (`InvalidClifName`,
  `InvalidProgramName`, `InvalidMcName`, "already exists") for a class, interface,
  program, include and message class. That is the answer for an existing object,
  not a failure of the request; a name that is free answers `200`. For a function
  group and a function module, `validate` answers `200` (measured for an existing
  name).
- **`delete` is yours to lock.** 7.40 has no `/sap/bc/adt/deletion/*`, so there is
  no `checkDeletion` (every one is refused), and `delete` is one request:
  `DELETE <object URI>?lockHandle=<handle>` (plus `&corrNr=` when the config's
  `transportRequest` is given), stateless. The handle is from your own `lock()`;
  the member does not lock, unlock or retry. Without a handle the request still
  goes and SAP's `400` reaches you.

  ```typescript
  const include = client.getInclude();
  const config = { includeName: 'ZINCL' };
  const locked = await include.lock(config);                   // stateful
  if (!locked.ok) throw new Error(locked.getError().message);
  const lockHandle = locked.getResult().value;
  try {
    const deleted = await include.delete(config, { headers, lockHandle });
    if (!deleted.ok) throw new Error(deleted.getError().message);
  } finally {
    await include.unlock(config, lockHandle);
  }
  ```

  A delete with `corrNr` in a transportable package is measured (the 2026-10-26
  live run, `LegacyTransportable`): lock, `DELETE ?lockHandle=&corrNr=`, unlock,
  then `404` on read.
- **`ifNoneMatch` is sent, its answer not measured.** The reads inherited from
  `@mcp-abap-adt/adt-clients` (49.0.1), and `getUtils().readObjectSource` /
  `readObjectMetadata` (which delegate to it), send `If-None-Match` when a caller
  passes `ifNoneMatch`. What SAP_BASIS 7.40 answers to it is not measured; a
  `200` is a whole answer, as it is without the option.
- **What ADT does not serve on 7.40 is the user's, one level up.** Where-used
  outside RIS, DDIC sources, transport changes, and the like are not ADT there: a
  consumer that needs them goes through the legacy MCP server, whose LLM writes
  ABAP (classes, reports) that does it. This package refuses those members without
  a request, so no tool can only fail.

## The members, per handler

The records `B2`, `B3` (earlier runs) and `B4` (the 2026-10-26 cycles) are listed in
LEGACY.md. Every handler is the getter `AdtClient` has for it, fixed to
`'basis740'`. A member marked **refused** whose operation `ADT_TYPES_BASIS_740`
does not list also does not compile; the refusal answers a caller outside the
type system.

### Class — `getClass()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST /oo/classes`, the unversioned pair |
| `lock`, `unlock` | sends (`?_action=LOCK` / `UNLOCK`, stateful) |
| `update` | sends the stateless `PUT …/source/main?lockHandle=`, `text/plain` |
| `activate`, `check` | sends |
| `validate` | sends `POST /oo/validation/objectname`: free `200`, existing `400` |
| `read`, `readMetadata` | sends (read of a system class); `readMetadata` only with the unversioned `Accept` (above) |
| `getVersions`, `getVersionSource` | sends `GET …/includes/<main\|…>/versions`, then `GET <contentUri>` |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `readTransport` | **refused** — `GET …/transport` answered `404` |
| `checkDeletion` | **refused** — no deletion API |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |
| `activateTestClasses`, `readEnhancementElements`, `readEnhancementOptions` | kept, not measured |

### Class includes — `getLocalTestClass()`, `getLocalTypes()`, `getLocalDefinitions()`, `getLocalMacros()`

| Member | On 7.40 SP04 |
|---|---|
| `read` | sends (`GET …/includes/<name>`, a system class) |
| `update` | sends the include `PUT` under the class's lock |
| `check`, `validate` | sends a check run — **needs `source`** in the config |
| `getVersions`, `getVersionSource` | sends `includes/<name>/versions`, `GET <contentUri>` |
| `delete` | kept: an `update` with empty source; the write is the include `PUT` |
| `lock`, `unlock`, `activate`, `readMetadata` | sends — **of the container class**, as `getClass()`'s |
| `readTransport` | **refused** — the container class's `GET …/transport` answered `404` (`B4-cycles-20261026-2019` c6-readTransport) |

### Program — `getProgram()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST /programs/programs`, the unversioned pair |
| `lock`, `unlock`, `update`, `activate`, `check` | sends |
| `validate` | sends `/programs/validation`: free `200`, existing `400` |
| `read`, `readMetadata` | sends (a system program) |
| `getVersions`, `getVersionSource` | sends |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `readTransport` | **refused** — `404` |
| `checkDeletion` | **refused** |
| `checkWorkingArea` (the check run without a version) | **refused** — not measured on 7.40; `check` is served |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |
| `readEnhancementElements`, `readEnhancementOptions` | kept, not measured |

### Interface — `getInterface()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST /oo/interfaces`, the v5 pair (`201`) |
| `lock`, `unlock`, `update`, `activate`, `check` | sends |
| `validate` | sends: free `200`, existing `400` |
| `read`, `readMetadata`, `getVersions`, `getVersionSource` | sends (`getVersions`: `source/main/versions`) |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `readTransport` | **refused** — `404` |
| `checkDeletion` | **refused** |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |

### Function group — `getFunctionGroup()`

| Member | On 7.40 SP04 |
|---|---|
| `create`, `lock`, `unlock`, `check` | sends |
| `activate` | sends the group alone, one reference — the modern client (adt-clients 38) adds its main program `SAPL<group>` (`FUGR/I`), measured on S/4HANA 2025 and ABAP cloud only; `preauditRequested` as given (`options.preauditRequested`), absent `true`, as every activation |
| `validate` | sends `/functions/validation` (`200`) |
| `readMetadata` | sends (a system group) |
| `read`, `update` (the group's source, `source/main` — the main program `SAPL<group>`) | sends, inherited from adt-clients: `read` one `GET …/source/main` (`Accept: text/plain`, the version as asked), `update` one `PUT …/source/main?lockHandle=` of your text under your lock; read → write → activate → read back measured in `$TMP` |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `readTransport` | **refused** — `404` |
| `checkDeletion` | **refused** |
| `checkWorkingArea` (the check run without a version) | **refused** — not measured on 7.40; `check` is served |
| `updateMetadata`, `readEnhancementElements`, `readEnhancementOptions` | kept, not measured |
| `getVersions`, `getVersionSource` | sends, inherited from adt-clients: `getVersions` one `GET …/source/main/versions` (`200`, the Atom feed; the group's own `…/<name>/versions` answers `404` and is not asked), `getVersionSource` one `GET <contentUri>` (`200 text/plain`) — measured on the system's group `SVIM` (since 0.14.0) |

### Function module — `getFunctionModule()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST …/fmodules` (`201`) |
| `lock`, `unlock`, `update`, `activate`, `check` | sends — the source is a plain `FUNCTION … ENDFUNCTION` body (a parameter comment block is refused, above) |
| `read`, `getVersions`, `getVersionSource` | sends |
| `readMetadata` | sends (a system module) |
| `validate` | sends (`200`) |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `readTransport` | **refused** — `404` |
| `checkDeletion` | **refused** |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |

Its members take the group (`functionGroupName`), required by type.

### Function include — `getFunctionInclude()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends — pass the v1 pair `application/vnd.sap.adt.functions.fincludes+xml` |
| `lock`, `unlock`, `update`, `activate` | sends |
| `read` | sends (a system include) |
| `readMetadata`, `updateMetadata`, `check`, `getVersions`, `getVersionSource` | kept, not measured |
| `validate` | kept, not measured: a `GET` of its function group |
| `delete`, `checkDeletion` | **refused** — a direct `DELETE` of it is not measured and is not offered; delete the include through its function group |

### Include — `getInclude()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST /programs/includes` — **the unversioned pair only** |
| `lock`, `unlock`, `update`, `activate`, `read`, `readMetadata` | sends |
| `validate` | sends: free `200`, existing `400 InvalidProgramName` |
| `delete` | sends one `DELETE /programs/includes/<name>?lockHandle=` under your lock (`200`; the read afterwards `404`) |
| `checkDeletion` | **refused** |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |
| `getVersions`, `getVersionSource` | sends, inherited from adt-clients: `getVersions` one `GET …/programs/includes/<name>/source/main/versions` (`200`, the Atom feed), `getVersionSource` one `GET <contentUri>` (`200 text/plain`) — measured on the system's include `LSVIMTOP` (since 0.14.0) |
| `readEnhancementElements`, `readEnhancementOptions` | kept, not measured |

### DDL source — `getDdl()`

| Member | On 7.40 SP04 |
|---|---|
| `create`, `lock`, `unlock`, `update`, `activate`, `check`, `read`, `readMetadata` | sends (a `define view` over `T000` with its `sqlViewName` activated) |
| `validate` | sends: a free name `200` |
| `delete` | sends one `DELETE ?lockHandle=` under your lock |
| `getVersions`, `getVersionSource` | **refused** — `GET …/ddic/ddl/sources/<name>/versions` answered `404` |
| `readTransport` | **refused** — `GET …/transport` answered `404` for a class, program, interface, function group, function module and (`T6-20261027`) DDL source |
| `checkDeletion`, `checkCdsTestDoubles` | **refused** |
| `updateMetadata` | **refused** — not measured on 7.40 (7.40's table lists none) |

### Message class — `getMessageClass()`, and a message — `getMessageClassMessage()`

| Member | On 7.40 SP04 |
|---|---|
| `create` | sends `POST /messageclass`, `application/xml` both ways (`201`) |
| `lock`, `unlock`, `readMetadata` | sends — `readMetadata` of an absent class is `200`, **empty** |
| `validate` | sends: free `200`, existing `400 InvalidMcName` |
| `updateMetadata` | **refused** — the `PUT` of the class document answered `400 ExceptionInvalidData` (7.40 expects another root element); not sent until that document is measured |
| `delete` | sends one `DELETE /messageclass/<name>?lockHandle=` under your lock (`200`; the read afterwards `200`, empty) |
| `checkDeletion` | **refused** |
| message `read` | sends — the class's document |
| message `lockMessage`, `lockClassForMessage`, `update`, `unlockMessages` | sends — one request each (adt-clients 48: the old `create`, `update` and `delete` chain is the caller's recipe, read of the class, two locks, the `PUT`, two unlocks; see adt-clients' `docs/usage/MIGRATION-48.md`) |
| message `readMetadata` | kept, not measured |

### Package — `getPackage()`

Every member **refused**: the item resource `/packages/<name>` answers `404` (the
collection is advertised, the item is not served) and `POST /packages` `405`.
Package contents come through `getUtils().fetchNodeStructure('DEVC/K', name)`, one level per request: the root node answers the subpackages and one node per object type with its `NODE_ID`, and the objects come with that `NODE_ID` as `nodeId` (`T6-20261027`).

### Transport request — `getRequest()`

| Member | On 7.40 SP04 |
|---|---|
| `list`, `readMetadata` | sends `GET /sap/bc/cts/transportrequests` (the user's list; a `configUri` or the root's query by user is refused when given) |
| `create` | **refused** (`400`) |
| every other member | **refused** — `/sap/bc/adt/cts/*` is not advertised, and changes to a request are refused |

A populated list is measured (the 2026-10-26 live run, `LegacyTransportable`):
after a write under the lock with `corrNr`, the list and `readMetadata` name the
request.

### Utilities — `getUtils()`

Served: `search`, `fetchNodeStructure`, `getObjectStructure`, `discovery`,
`getInactiveObjects` (7.40 answers the older `adtcore:objectReferences`
document), `readObjectMetadata` / `readObjectSource` for the served types,
`getTypeStructure`, `getObjectOutline` and `getNavigationTarget` (each sent as
on the modern client; not measured on 7.40). `getStructureElementInfo` and
`getServiceDefinitionElementInfo` are refused without a request: the 7.40
discovery lists no element info for either. The group activation is
`activateObjects` (inherited: synchronous `POST /activation`);
`activateObjectsGroup` is refused without a request, because 7.40's discovery
lists no `/activation/runs`. `activateObjects` also takes a reference as the
worklist listed it (`{ listed: { uri, type, name } }`), sent as on the modern
client; not measured on 7.40. It takes 7.40's activated codes
by type (`AdtActivationCode<'basis740'>`, `VIEW/DV` among them): another code
does not compile, and a caller that bypasses the types is not guarded — the
request is sent and SAP's answer is the verdict. `readObjectMetadata`,
`readObjectSource`, `fetchNodeStructure` and `getObjectStructure` take
7.40's codes (`ADT_TYPES_BASIS_740`, and `DEVC/K` for the structure reads) and
refuse any other without a request — `BDEF/BDO`, `SRVD/SRV`, `DDLX/EX`,
`DCLS/DL` and `ENHO/XHH` among them. `search` filters by 7.40's search names
(`ADT_SEARCH_TYPES_BASIS_740`: `DEVC`, `CLAS`, `INTF`, `PROG`, `FUGR`, `FUNC`,
`DDLS`, `MSAG`, `TABL`, `ENHO`, `ENHS`), since 0.3.0: 7.40 has no object types
list, reads a code as its main type, and answers an alias (`STRU`, `DTAB`,
`REPO`, `INCL`, `BADI`) or an unknown name with no hits — so any other filter
does not compile, and is refused without a request.
Refused: where-used (7.40 serves it only through RIS), virtual folders, object
types, activation runs, group deletion, data preview, and the DDIC and package
types' reads. Member by member: LEGACY.md.

### Executors — `AdtExecutorLegacy`

| Member | On 7.40 SP04 |
|---|---|
| class, program, function group `run` / `runSync`; function module `runSync` | sends one `POST /abapunit/testruns` with `<options>`, the finished result |
| function module `run` | **refused** — it names no group; use `runSync({ functionGroupName, functionModuleName })` |
| generic runner (`getAbapUnitTestRunner()`) `runSync(uris, { headers })` | sends one `POST /abapunit/testruns` with `<options>` and the caller's headers, the finished result — inherited |
| generic runner `run` (object or package target) | **refused** — no `/abapunit/runs`, and `/testruns` names objects by URI, with no package set; use `runSync` with the objects' URIs |
| every `getStatus`, `getResult` | **refused** — a legacy run answers finished; there is no run id |
| class `run`, `runWithProfiler` | **refused** — no `/oo/classrun` (`404`) |
| program `run`, trace type lists | **refused until measured** — not advertised |
| trace `listRequests`, `getRequestsByUri`, `scheduleTrace` | kept, not measured |

### Types 7.40 does not have

`getDomain()`, `getDataElement()`, `getStructure()`, `getTable()`,
`getTableType()`, `getAppendStructure()`, `getTransformation()`,
`getScalarFunction()`, `getScalarFunctionImplementation()`, `getEnhancement()`,
`getAccessControl()`, `getServiceDefinition()`, `getServiceBinding()`,
`getBehaviorDefinition()`, `getBehaviorImplementation()`,
`getMetadataExtension()`, `getAuthorizationField()`, `getFeatureToggle()`,
`getTableSettings()`, `getTypeGroup()`, `getAdobeForm()`, `getCheckVariant()`: `ADT_TYPES_BASIS_740` has no such API, so the getter does not compile on
`AdtClientLegacy` (since 0.2.0). Called from outside the type system, it hands
out a handler and every member of it is **refused**. Since 0.12.0 that handler
is a subclass of the modern one (`AdtDomainAbsentLegacy` extends `AdtDomain`,
…): `instanceof` the modern class is true, and each public operation is
overridden with the refusal.

## Migrating to 0.19.0

0.19.0 goes with `@mcp-abap-adt/adt-clients` 50.2.0 (peer `^50.2.0`) and
`@mcp-abap-adt/interfaces-adt` 34.13.0. Nothing breaks: `checkWorkingArea()` of
a program and a function group is new and refused without a request, and
`activateObjects` also takes a reference as the worklist listed it. Neither is
measured on 7.40.

## Migrating to 0.18.0

0.18.0 goes with `@mcp-abap-adt/adt-clients` 50.1.0 (peer `^50.1.0`) and
`@mcp-abap-adt/interfaces-adt` 34.12.0. Nothing breaks: `getCheckVariant()`
is new, does not compile on `AdtClientLegacy`, and refuses every operation
when called from outside the type system.

## Migrating to 0.17.0

0.17.0 goes with `@mcp-abap-adt/adt-clients` 50.0.0 (peer `^50.0.0`). Nothing
in this package changed: install adt-clients 50 beside it. adt-clients 50's
one break, `IAtcResults` requiring `loadedResult` and `objectSet`, is in
[`docs/usage/MIGRATION-50.md`](../adt-clients/docs/usage/MIGRATION-50.md).

## Migrating to 0.14.0

0.14.0 goes with `@mcp-abap-adt/adt-clients` 49.4.0 (peer `^49.4.0`).
`getInclude().getVersions` / `getVersionSource` and
`getFunctionGroup().getVersions` / `getVersionSource` now compile on
`AdtClientLegacy` and send their requests instead of answering the refusal; a
caller that handled that refusal gets the feed and the version's text, or
SAP's answer through its `analyse`. Nothing else changes.

## Migrating to 0.13.2

0.13.2 goes with `@mcp-abap-adt/adt-clients` 49.3.0 (peer `^49.3.0`).
`getDomain(results)` and `getDataElement(results)` take a result set that
names `versions` (`AdtDomainResults`, `AdtDataElementResults`) and answer the
handler typed with the `'basis740'` variant: a set spread from the shipped
`<x>Documents` and left to inference (or checked with `satisfies`) is
unchanged; one written out in full adds the slot; one annotated as
`IDomainResults` or `IDataElementResults` is annotated as the matching
`Adt…Results` instead (or checked with `satisfies`). The `getVersions` these
absent handlers inherit is refused with no request, as their every operation
is.

## Migrating to 0.13.1

0.13.1 goes with `@mcp-abap-adt/adt-clients` 49.2.0 (peer `^49.2.0`).
`getInclude(results)`, `getFunctionGroup(results)` and
`getServiceBinding(results)` take a result set that names `versions` and
`versionSource` (`AdtIncludeResults`, `AdtFunctionGroupResults`,
`AdtServiceResults`): a set spread from the shipped `<x>Documents` and left
to inference (or checked with `satisfies`) is unchanged; one written out in
full adds the two slots; one annotated as `IIncludeResults`,
`IFunctionGroupResults` or `IServiceResults` is annotated as the matching
`Adt…Results` instead (or checked with `satisfies`). The version members
these handlers inherit are refused with no request (not measured on 7.40).

## Migrating to 0.13.0

0.13.0 goes with `@mcp-abap-adt/adt-clients` 49.0.0 (its
[`docs/usage/MIGRATION-49.md`](../adt-clients/docs/usage/MIGRATION-49.md)
covers the members the legacy classes inherit). For the legacy classes:

- **Node 22 or later** (`engines.node` `>=22`).
- **`AdtFunctionGroupLegacy.activate` sends the activation alone:** after a
  silent checklist it no longer reads the inactive list; the caller reads it
  and hands it to `analyseActivation`.
- **The absent table settings handler has no `patchMetadata`.**

Not run live on the legacy system this release: covered by unit tests only
(the owner's decision); the live run is owed.

## Migrating to 0.12.0

0.12.0 goes with `@mcp-abap-adt/adt-clients` 48.0.0 (fr0ster/mcp-abap-adt-clients#304,
whose [`docs/usage/MIGRATION-48.md`](../adt-clients/docs/usage/MIGRATION-48.md)
covers the members the legacy classes inherit). For the legacy classes:

- **D1: a member requires what addresses the object.** The overrides take the
  modern identity types: a call without the object's name (and its group, for a
  function module or include) no longer compiles; a write requires its
  `lockHandle` and, where it sends one, its `source`.
- **D3: every override is the overload pair.** A generic call names its
  `analyse`; the plain call is unchanged.
- **C3: a refusal under a generic call is typed `E | IAdtError`.** A legacy
  refusal is the library's own `IAdtError` (`UNSUPPORTED_OPERATION`): it sends
  no request and never calls `analyse`, so narrow before reading a field of
  your own failure type.
- **C5: an absent type's handler is a subclass.** The 20 handlers of the types
  7.40 does not have are `*AbsentLegacy` subclasses of the modern handlers, no
  longer plain objects: `instanceof` the modern class is true, the operations
  sit on the subclass's prototype, and the modern class's private helpers are
  reachable from JavaScript as its own. Code that recognised an absent handler
  by `Object.getPrototypeOf(handler) === Object.prototype` checks the class
  instead. The refusals' words are the same.
- **A message class message** is the four members of adt-clients 48
  (`lockMessage`, `lockClassForMessage`, `update`, `unlockMessages`).
- The 20 refusing overrides of `AdtPackageLegacy`, `AdtRequestLegacy` and the
  test runners declare the base's parameters (unused): their functions'
  `length` is the base's.

## Development

Unit tests need no SAP system: `npm test` (here, or at the repository root).
Live checks need a 7.40 system and its own overlay: see
[docs/LIVE_TESTING.md](docs/LIVE_TESTING.md).

- `npm run check:config` checks an overlay that holds **both** the root package's
  keys and the legacy keys (`environment.is_legacy`, `legacy_env.*`,
  `legacy_740.*`). The root package's `check:config` knows the modern overlays'
  keys only and refuses an overlay that has legacy keys.
- `npm run header:discovery` runs the root package's error corpus with the legacy
  clients probed beside the modern ones; it needs the root package built first
  (`npm run build` at the repository root).

## License

LGPL-3.0-only
