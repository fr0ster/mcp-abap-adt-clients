# Client API Reference

> **Since adt-clients 36.0.0** every call below to one of the members that
> take `options.headers` (`create`, `update`, `updateMetadata`, `delete`,
> `checkDeletion`, `check`, `activate` and the others listed in
> [A request's own headers](../../README.md#a-requests-own-headers)) passes the request's own `Accept` / `Content-Type` pair.
> In these samples `headers` stands for that pair, an `IAdtHeaders`
> (`{ accept, contentType }`); the member sends exactly it.

This project exposes the following client classes:

- `AdtClient` - high-level CRUD operations for ADT objects.
- `AdtRuntimeClient` - runtime operations (traces, dumps, logs, feeds, ATC check runs, etc.).
- `AbapDebugger`, `AmdpDebugger`, `MemorySnapshots` - the debuggers and memory snapshots, constructed on the caller's connections ([Debugging](#debugging)).

`ReadOnlyClient` and `CrudClient` have been removed in the builderless API.

**A factory answers its class** (since 38.0.0). `client.getClass()` answers
`AdtClass<ResultValuesOf<typeof classDocuments>>`, `client.getClass(results)`
answers `AdtClass<ResultValuesOf<typeof results>>`, and so on for every
factory (since 41.0.0 a class is typed by the values its result slots answer,
[MIGRATION-41.md](MIGRATION-41.md)): the class implements
the capability atoms its object supports, and its members are what the factory
offers. This package declares no composition of those atoms. A consumer that
names the type of the client it accepts composes that contract from
`@mcp-abap-adt/interfaces-adt` alone — the factories and atoms it calls, over
the result-set contracts (`IClassResults`, …) that package declares — and the
compiler checks, where the client is taken, that `AdtClient` satisfies it. See
[The contract you accept is yours](../../README.md#the-contract-you-accept-is-yours)
and [MIGRATION-38.md](MIGRATION-38.md); since 39.0.0 the search filter takes
search names and where-used and the group members interfaces-adt's typed
references ([MIGRATION-39.md](MIGRATION-39.md)); since 40.0.0 every read
takes `AdtReadVersion` ([MIGRATION-40.md](MIGRATION-40.md)); since 41.0.0 a
class's type parameter is the values its slots answer
([MIGRATION-41.md](MIGRATION-41.md)).

**Every member issues one ADT request.** `create` is the POST, `update` is the
write and carries `options.lockHandle` as given (and, since 42.2.0,
`options.ifMatch` as `If-Match` —
[below](#update-writes-only-if-unchanged-when-given-ifmatch)), `delete` is the DELETE,
`checkDeletion` is the approval ADT wants first — both on `IAdtDeletable`, since
anything that can be deleted can be asked whether it can be deleted *now* — and
`lock`/`unlock` are the window. You compose them — see
[OBJECT_LIFECYCLE.md](OBJECT_LIFECYCLE.md) for the flow they make and the one
type where it does not hold.

**Nothing is read into an answer unless you ask for it.** Since 23.0.0 every
implementation answers the document as it arrived, unless you build it with a
reading of your own; whether an answer is a failure is the `analyse` you pass
with the call. The readings and verdicts this package used to apply on its own
are yours to pass (the examples import them from `./readings`, your own
module, under the names this repository's tests give them), and
[MIGRATION-23.md](MIGRATION-23.md) maps each removed behaviour to the code that
replaces it.

## Enhancements and their hosts

`updateMetadata` replaces the whole object document from `options.source` and
returns SAP's document through `metadataUpdated`. The PUT uses the subtype's
own Content-Type and Accept. It is measured for BAdI spots (`enhsxsb`) and
containers (`enhoxhb`); `enhoxhh` document PUT is permitted by the template but
unmeasured. `update` writes source instead.

For a BAdI end to end, first create and activate an interface implementing
`if_badi_interface`, then create an empty spot. Build the spot's complete
`enhs:objectData` document with a definition under
`enhs:contentSpecific/enhs:badiTechnology/enhs:badiDefinitions`, referencing
that interface. Use `enhs:singleUse="true"` when a method has RETURNING.
Write and activate the spot, then create and activate a class implementing both
interfaces. Create an `enhoxhb` container referencing the spot, and build its
complete `enho:objectData` document with an `enho:badiImplementation` under
`enho:contentSpecific/enho:badiTechnology/enho:badiImplementations`, referencing
the spot, definition and implementing class (`enho:active="false"` is valid).
Apply this same sequence to each document:

```typescript
import { analyseActivation, analyseException } from './readings'; // your own strategies

// config identifies the created spot or container and includes transportRequest.
// document is the whole XML document built above, with XML-escaped names.
const enhancement = client.getEnhancement();
const locked = await enhancement.lock(config, { analyse: analyseException });
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
try {
  const written = await enhancement.updateMetadata(config, { headers,
    source: document, lockHandle, analyse: analyseException,
  });
  if (!written.ok) throw new Error(written.getError().message);
} finally {
  const unlocked = await enhancement.unlock(config, lockHandle, {
    analyse: analyseException,
  });
  if (!unlocked.ok) throw new Error(unlocked.getError().message);
}
const activated = await enhancement.activate(config, { headers, analyse: analyseActivation });
if (!activated.ok) throw new Error(activated.getError().message);
const metadata = await enhancement.readMetadata(config, { analyse: analyseException });
if (!metadata.ok) throw new Error(metadata.getError().message);
// Inspect the active document for the definition or implementation just written.
```


`getEnhancement()` supports `enhoxhb` (BAdI implementation, `ENHO/XHB`),
`enhoxhh` (source plugin, `ENHO/XHH`) and `enhsxsb` (BAdI spot, `ENHS/XSB`).
`EnhancementType` comes from `@mcp-abap-adt/interfaces-adt` 18; `enhoxh` and
`enhsxs` are no longer supported. Only `enhoxhh` has ABAP source (`read`);
use `readMetadata` for the other two subtypes. An ABAP Cloud system refused
the XHH collection with 403 where an on-premise one served it, so discovery
alone does not prove access.

| Factory | Capability atom | Members | Result slots |
|---|---|---|---|
| `getClass()` | `IAdtEnhancementHost` | `readEnhancementElements`, `readEnhancementOptions` | `enhancementElements`, `enhancementOptions` |
| `getProgram()` | `IAdtEnhancementHost` | `readEnhancementElements`, `readEnhancementOptions` | `enhancementElements`, `enhancementOptions` |
| `getFunctionGroup()` | `IAdtEnhancementHost` | `readEnhancementElements`, `readEnhancementOptions` | `enhancementElements`, `enhancementOptions` |
| `getInclude()` | `IAdtIncludeEnhancementHost` | `readEnhancementElements`, `readEnhancementOptions` | `enhancementElements`, `enhancementOptions` |
| `getInclude()` (on premise and ABAP cloud, the `PROG/I` rows of interfaces-adt 34.2.0) | `IAdtMainProgramsReadable` | `readMainPrograms` | `mainPrograms` |

Each read is one GET: `{host}/source/main/enhancements/elements` lists existing
implementations, while `{host}/enhancements/options` lists places that can be
enhanced. Their Accept types are `application/vnd.sap.adt.enhancements.v3+xml`
and `application/vnd.sap.adt.enhancementoptions.v2+xml`. Both answer raw XML by
default; no base64 source is decoded. An empty `<enh:enhancements/>` is a valid
answer. A nonexistent class answered 400 `EnhancementError`, not 404.
These members belong to the typed hosts; `AdtUtils` has no enhancement member.

```typescript
const elements = await client.getClass().readEnhancementElements({
  className: 'CL_ABAP_TYPEDESCR',
});
if (!elements.ok) throw new Error(elements.getError().message);
const elementsXml = elements.getResult().value;

const include = client.getInclude();
const includeElements = await include.readEnhancementElements(
  { includeName: 'LSVIMTOP' },
  { context: 'SAPLSVIM' },
);
const includeOptions = await include.readEnhancementOptions(
  { includeName: 'LSVIMTOP' },
  { context: 'SAPLSVIM' },
);
```

For an include, `context` on **both** reads is the main program's name, not a
URI. The library builds `/sap/bc/adt/programs/programs/saplsvim` and encodes it
in the query. Omitting context for LSVIMTOP answered 400 `ED/258`, "No main
program for include LSVIMTOP found".

An on-premise client also reads an include's main programs — one GET of
`…/programs/includes/{name}/mainprograms`, Accept
`application/vnd.sap.adt.programs.includes.mainprograms+xml`. For LSVIMTOP it
answered the function group `SVIM` (`FUGR/F`); for an include of a program, the
program (`PROG/P`); for an include no program includes directly, an empty
`<adtcore:objectReferences/>` (measured on premise, 2026-11-02).

```typescript
const mainPrograms = await new AdtClientOnPrem(connection)
  .getInclude()
  .readMainPrograms({ includeName: 'LSVIMTOP' });
```

Create an XHH from an option returned by the program. This example uses
`fast-xml-parser` to read the default XML result; choose an option suitable for
your host rather than assuming the first is the intended one:

```typescript
import { XMLParser } from 'fast-xml-parser';

const programName = 'ZREPORT';
const options = await client.getProgram().readEnhancementOptions({ programName });
if (!options.ok) throw new Error(options.getError().message);
const parsed = new XMLParser({ ignoreAttributes: false }).parse(
  options.getResult().value,
);
const nodes = parsed['enho:enhancementOption']['enho:option'];
const option = Array.isArray(nodes) ? nodes[0] : nodes;
if (!option) throw new Error('The host returned no enhancement option');
const mode = option['@_enho:mode'];
if (mode !== 'static' && mode !== 'dynamic') throw new Error('Unknown option mode');
const created = await client.getEnhancement().create({
  enhancementName: 'ZENH_REPORT',
  enhancementType: 'enhoxhh',
  packageName: 'ZPACKAGE',
  description: 'Report enhancement',
  transportRequest: 'DEVK900001', // On-prem transport; omit for a local cloud object.
  enhancedObject: {
    uri: `/sap/bc/adt/programs/programs/${programName.toLowerCase()}`,
    type: 'PROG/P',
    name: programName,
    program: programName,
  },
  enhancementOption: option['@_enhocore:full_name'],
  enhancementMode: mode === 'static' ? 'S' : 'D',
}, { headers });
if (!created.ok) throw new Error(created.getError().message);
```

The options document says `static`/`dynamic`; create requires `S`/`D`. Passing
`static` to create answered 400. `enhoxhb` create instead requires
`enhancementSpot`, the existing spot's name. It creates the BAdI container;
adding BAdI definitions, implementing classes and filters is a separate concern.
Create is one POST; source update, locking and activation remain the caller's
sequence. See [OBJECT_LIFECYCLE.md](OBJECT_LIFECYCLE.md).

Metadata and create use subtype-specific content types:

| Subtype | Accept / Content-Type |
|---|---|
| `enhsxsb` | `application/vnd.sap.adt.enh.enhs.v2+xml` |
| `enhoxhb` | `application/vnd.sap.adt.enh.enhoxhb.v4+xml` |
| `enhoxhh` | `application/vnd.sap.adt.enh.enhoxhh.v3+xml` |

XHH source reads use Accept `text/plain`. The previous shared enhancement type
answered 406 on reads and 415 on create; a source Accept with charset answered
406 too. The old internal `ACCEPT_ENHANCEMENT` / `CT_ENHANCEMENT` constants
were never package exports; no public import replacement is needed.

Custom `IClassResults`, `IProgramResults`, `IFunctionGroupResults` and
`IIncludeResults` must provide both new slots. Spreading the shipped sets
supplies `rawDocument` for them:

```typescript
import { classDocuments, rawDocument } from '@mcp-abap-adt/adt-clients';

const classes = client.getClass({
  ...classDocuments,
  enhancementElements: rawDocument,
  enhancementOptions: rawDocument,
});
```

## AdtClient

```typescript
import { AdtClient } from '@mcp-abap-adt/adt-clients';

const client = new AdtClient(connection);

// One member, one request: this is the POST.
await client.getClass().create({
  className: 'ZCL_TEST',
  packageName: 'ZPACKAGE',
  description: 'Test class',
}, { headers });

const read = await client.getClass().read({ className: 'ZCL_TEST' });
```

Every member answers `IAdtResponse` — a result or a failure, never both:

```typescript
const answer = await client.getFunctionModule().create({
  functionGroupName: 'ZFGROUP',
  functionModuleName: 'ZFM_TEST',
  description: 'Test FM',
}, { headers });

if (!answer.ok) throw new Error(answer.getError().message);
console.log(answer.getResult().value);   // the create's document, by default
```

What that value *is* comes from the reading the implementation was built with —
see [The reading is injected once](#the-reading-is-injected-once) below.

### The legacy client (separate package)

`createAdtClient(connection, { variant: 'onprem' | 'cloud' })` answers
`AdtClientOnPrem` or `AdtClientCloud` and detects nothing (since 38.0.0; see
[Release variants and type codes](../../README.md#release-variants-and-type-codes)). A legacy
system (SAP_BASIS 7.40, measured on 7.40 SP04) is served by `AdtClientLegacy` from
`@mcp-abap-adt/adt-clients-legacy`, which the consumer constructs over an RFC
connection — the consumer declares the system type:

```typescript
import { AdtClientLegacy, AdtExecutorLegacy } from '@mcp-abap-adt/adt-clients-legacy';

const client = new AdtClientLegacy(connection, logger);      // connection: RFC
const executor = new AdtExecutorLegacy(connection, logger);
```

It is an **RFC client**: supported, and measured on SAP_BASIS 7.40 SP04, over RFC
only; HTTP to a legacy system is unsupported. It is `AdtClient<'basis740'>`
(since 0.2.0): a getter or member `ADT_TYPES_BASIS_740` does not list does not
compile on it, and code written against a modern `AdtClient` is checked against
7.40's table when it takes an `AdtClientLegacy`. Each member
sends the request measured accepted on 7.40 SP04, or keeps an unmeasured request
under a collection 7.40 advertises, or answers a refusal without a request
(`origin: 'refusal'`, `UNSUPPORTED_OPERATION`). Member by member, with the
measurement behind each and what is not measured: the
[package README](../../../adt-clients-legacy/README.md) and
[LEGACY.md](../../../adt-clients-legacy/docs/LEGACY.md).

### A create states its language once

A create given a language writes it as `adtcore:language` and
`adtcore:masterLanguage` and sends it as the header `sap-language` — one value.
SAP takes a new object's original language from the request's logon language
and ignores the body's attribute (measured on ABAP cloud, 2026-11-04: logon EN
with a body in DE made an EN object; `sap-language: DE` on the create alone
made a DE one). A create given no language writes neither attribute and sends
no header, and SAP uses the logon language; no `EN` is invented. The language
comes from the config, else from the client's system context; a blank value
counts as none.

A class create takes no `abstract` and a program create no program type: SAP
ignores both on create (measured on premise, 2026-11-04). Set them afterwards.

### A behaviour pool's implementations

`getBehaviorImplementation().readImplementations(config, version?, options?)`
is one GET of `/sap/bc/adt/oo/classes/<pool>/includes/implementations` — the
pool's CCIMP, where the handler (`lhc_…`) and saver (`lsc_…`) classes live.
`read` answers the main source, which holds only the `FOR BEHAVIOR OF` shell.
It answers through the result set's `source` slot: the text as it came by
default.

### More factories

Additional factory methods follow the same shape — a config in, an answer back:

```typescript
// Authorization Field (SUSO / AUTH) — DDIC-style, XML-only.
// Available on modern on-prem (ABAP Platform 2022+) and cloud MDD; absent on legacy systems.
// Endpoint: /sap/bc/adt/aps/iam/auth/{name}
await client.getAuthorizationField().create({
  authorizationFieldName: 'ZAUTHF01',
  packageName: 'ZPACKAGE',
  description: 'Test authorization field',
  rollName: 'ZDTEL_AUTH',
  domname: 'ZDOM_AUTH',
}, { headers });

// Function Include (FUGR/I) — source-bearing, scoped to a function group.
// Available on all systems (legacy, modern on-prem, cloud).
// Endpoint: /sap/bc/adt/functions/groups/{groupName}/includes/{includeName}
const fincl = client.getFunctionInclude();
// `create` is the POST and carries no source; writing it is `update` under a lock.
await fincl.create({
  functionGroupName: 'ZFGROUP',
  includeName: 'LZFGROUPF01',
  description: 'Forms include',
}, { headers });

const source = await fincl.read({
  functionGroupName: 'ZFGROUP',
  includeName: 'LZFGROUPF01',
});

// Feature Toggle (FTG2/FT) — SAP feature-gate artifact with JSON source payload.
// Available on modern on-prem and cloud MDD; not advertised on SAP_BASIS 7.40 SP04 (the legacy package refuses it).
// Endpoint: /sap/bc/adt/sfw/featuretoggles/{name}
// Besides the CRUD atoms a toggle has five members of its own (switchOn,
// switchOff, getRuntimeState, checkState, readSource), each answering its own
// slot of the result set. The default answers every document as it arrived;
// the two JSON readings are your own (named here as this repository's tests name them):
//
//   import { featureToggleDocuments } from '@mcp-abap-adt/adt-clients';
//   import {
//     featureToggleCheckState,
//     featureToggleRuntimeState,
//   } from './readings'; // your own strategies
const toggle = client.getFeatureToggle({
  ...featureToggleDocuments,
  runtimeState: featureToggleRuntimeState,
  checkState: featureToggleCheckState,
});

// --- 1. Create a custom feature toggle ---
// CREATE typically requires SAP_DEVELOPER-equivalent authorization. On cloud
// On some systems FTG2/FT creation is SAP-reserved — expect HTTP 403.
// On modern on-prem (BASIS ≥ 7.50) with developer auth, this works.
// `create` is the POST and carries no source: the toggle is created empty.
await toggle.create({
  featureToggleName: 'ZMY_FEATURE',
  packageName: 'ZMY_PKG',
  description: 'My feature toggle',
  transportRequest: 'DEVK900123',
}, { headers });

// The JSON source is a write of its own, under the toggle's lock.
const toggleLock = await toggle.lock({ featureToggleName: 'ZMY_FEATURE' });
if (!toggleLock.ok) throw new Error(toggleLock.getError().message);
await toggle.update(
  {
    featureToggleName: 'ZMY_FEATURE',
    transportRequest: 'DEVK900123',
    source: {
      rollout: {
        lifecycleStatus: 'inValidation',
        strategy: 'immediate',
        configurable: false,
        defaultEnabledFor: 'none',
        reversible: true,
      },
      toggledPackages: ['ZMY_PKG'],
    },
  },
  { headers, lockHandle: toggleLock.getResult().value },
);
await toggle.unlock(
  { featureToggleName: 'ZMY_FEATURE' },
  toggleLock.getResult().value,
);

// --- 2. Switch the toggle ON (client-level) ---
// transportRequest is REQUIRED for client-level toggling (captures the change
// into a CTS request). For user-specific toggling, set userSpecific: true;
// depending on system configuration, transportRequest may still be needed.
await toggle.switchOn(
  { featureToggleName: 'ZMY_FEATURE' },
  { transportRequest: 'DEVK900123' },
);

// --- 3. Switch the toggle OFF ---
// rollout.reversible must be true for the toggle definition to accept OFF
// after it has been switched ON. Otherwise the server returns an error.
await toggle.switchOff(
  { featureToggleName: 'ZMY_FEATURE' },
  { transportRequest: 'DEVK900123' },
);

// --- 4. Pre-flight check before toggling ---
// checkState() answers the `…/check` JSON: current state plus transport
// binding info. Call it before switchOn/switchOff when you need to know whether
// a customising transport is allowed and which package / object URI the change
// would bind to. Read by featureToggleCheckState:
const preflight = await toggle.checkState({ featureToggleName: 'ZMY_FEATURE' }, undefined, { headers });
if (preflight.ok) console.log(preflight.getResult().value);
// { currentState: 'off', transportPackage: 'ZMY_PKG',
//   transportUri: '/sap/bc/adt/vit/wb/object_type/sf01/object_name/zmy_feature',
//   customizingTransportAllowed: true }

// --- 5. Read runtime state (all levels) ---
// The `…/states` JSON: the client-level aggregate for the current session plus
// the full per-client and per-user breakdowns. Read by featureToggleRuntimeState:
const runtime = await toggle.getRuntimeState({ featureToggleName: 'ZMY_FEATURE' });
if (runtime.ok) console.log(runtime.getResult().value);
// {
//   name: 'ZMY_FEATURE',
//   clientState: 'on',
//   userState: 'undefined',
//   clientStates: [{ client: '100', description: '...', state: 'on' }, ...],
//   userStates:   [],
// }

// --- 6. Read the JSON source body (rollout / toggledPackages / attributes) ---
// Unlike ABAP source, feature-toggle source is structured JSON. readSource()
// answers it as it arrived (the `sourceDocument` slot); parsing it into
// IFeatureToggleSource is a reading of your own.
const sourceDoc = await toggle.readSource(
  { featureToggleName: 'ZMY_FEATURE' },
  'active', // or 'inactive'
);
if (sourceDoc.ok) {
  // The body as the server sent it: rollout, toggledPackages, attributes.
  const parsed = JSON.parse(String(sourceDoc.getResult().value));
}

// --- 7. Update the toggle (one request: the write) ---
// Since 18.0.0 `update` is the write and nothing else. Lock it first if the
// system asks for a handle, and activate afterwards if you want it active.
// `lock` answers the handle SAP sent, or '' when its answer carried none —
// since 23.0.0 that is an answer, not a thrown "Failed to obtain lock handle".
const locked = await toggle.lock({ featureToggleName: 'ZMY_FEATURE' });
const lockHandle = locked.ok ? locked.getResult().value : undefined;
await toggle.update({ featureToggleName: 'ZMY_FEATURE' }, { headers, lockHandle });
if (lockHandle) {
  await toggle.unlock({ featureToggleName: 'ZMY_FEATURE' }, lockHandle);
}
await toggle.activate({ featureToggleName: 'ZMY_FEATURE' }, { headers });

// --- 8. What a feature toggle does not have ---
// Since 12.0.0 there is no readTransport(), and no getVersions()/
// getVersionSource(): ADT gives a toggle no /transport sub-resource and no
// version history, so the methods are gone rather than refusing. Toggle changes
// bind to transports through the /toggle and /check endpoints instead.
```

### Type groups (`getTypeGroup()`)

Type groups (`TYPE/DG`, `/sap/bc/adt/ddic/typegroups`). Each member sends one
request; the name is sent **as given** — never case-folded, never checked (at
most 5 characters is SAP's rule, and SAP refuses a longer one) — and the
description whole (the metadata advertises `descriptionTextLimit="70"`; what
SAP does beyond it is SAP's answer).

| Member | Request |
|---|---|
| `validate` | `POST …/typegroups/validation?objtype=TYPE%2FDG&objname=…[&packagename=…][&description=…]` — an empty `200` when valid, `400 InvalidTypeGroupName` when not |
| `create` | `POST …/typegroups[?corrNr=…]`, the `atypgr:abapTypeGroup` document — the type group is inactive until activated |
| `readMetadata` | `GET …/typegroups/{name}`, `Accept` v3 by default (the read is refused without one) |
| `read` | `GET …/{name}/source/main` |
| `update` | `PUT …/{name}/source/main?lockHandle=…[&corrNr=…]`, the whole source |
| `lock` / `unlock` | `POST …/{name}?_action=LOCK&accessMode=MODIFY` / `?_action=UNLOCK&lockHandle=…`, each stateful for its request alone |
| `activate` | `POST /sap/bc/adt/activation`, the checklist as it came |
| `getVersions` / `getVersionSource` | `GET …/{name}/source/main/versions` / the entry's content uri |
| `delete` | `DELETE …/{name}?lockHandle=…[&corrNr=…]`, under the caller's lock (`IAdtLockedDeletable`); there is no deletion check |

On ABAP Cloud only `validate`, the reads and the versions are served: the
cloud row lists no write (a create answered `403` `S_DEVELOP`, which decides
nothing), so `create`, `update`, `lock`, `unlock`, `activate` and `delete` do
not compile on `AdtClientCloud`.

Compiled as written by `src/__tests__/typechecks/exact/typeGroupExample.ts`.

```typescript
const client = await createAdtClient(connection, { variant: 'onprem' });
const tg = client.getTypeGroup();
await tg.create({ typeGroupName: 'ZTG1', packageName: '$TMP', description: 'Types' }, { headers });
const locked = await tg.lock({ typeGroupName: 'ZTG1' });
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
await tg.update({ typeGroupName: 'ZTG1' }, { headers: writeHeaders, lockHandle, source: 'TYPE-POOL ztg1 .' });
await tg.unlock({ typeGroupName: 'ZTG1' }, lockHandle);
await tg.activate({ typeGroupName: 'ZTG1' }, { headers: activationHeaders });
```

### ATC check variants (`getCheckVariant()`)

Since 50.1.0. ATC check variants (`CHKV/TYP`, `/sap/bc/adt/atc/checkvariants`),
on premise only (`AdtClientOnPrem`): measured on SAP_BASIS 816, 2026-12-29,
one `$TMP` variant created, written, activated and deleted; the cloud is not
measured, so the getter does not compile on `AdtClientCloud`. Each member
sends one request; only `lock` and `unlock` are stateful. Every slot of
`checkVariantDocuments` (`ICheckVariantResults`) answers the document as it came, and
SAP's refusal comes back through the strategy, never thrown.

| Member | Request |
|---|---|
| `validate` | `POST …/checkvariants/validation?objname=…[&packagename=…][&description=…]`, Accept `application/vnd.sap.as+xml` — `CHECK_RESULT` `X` when free, `400` (`SWB_TOOL` `016`) when the name exists |
| `create` | `POST …/checkvariants[?corrNr=…]`, a `chkv:checkvariant` of type `CHKV/TYP` with its `packageRef` (`packageName` required) — `201`, the variant inactive, no check |
| `readMetadata` | `GET …/checkvariants/{name}[?version=active\|inactive]`, Accept `application/vnd.sap.adt.chkvv4+xml`: the document, its checks inside `chkv:content` |
| `lock` / `unlock` | `POST …/{name}?_action=LOCK&accessMode=MODIFY` / `?_action=UNLOCK&lockHandle=…`, each stateful for its request alone |
| `updateMetadata` | `PUT …/{name}?lockHandle=…[&corrNr=…]`, the whole document as given (`source`), byte for byte; `ifMatch` sends `If-Match` |
| `activate` | `POST /sap/bc/adt/activation`, one object reference, the checklist as it came |
| `getVersions` / `getVersionSource` | `GET …/{name}/versions` (the variant's own address, not a source's) / the entry's content URI, Accept `application/json` |
| `delete` | `DELETE …/{name}?lockHandle=…[&corrNr=…]`, under the caller's lock (`IAdtLockedDeletable`); there is no deletion check |

The address is the name lowercased, as the create's `Location` answered; the
query parameters and the document carry the name as given. A check inside the
document is a `chkvcheck:check` naming its check object
(`chko:checkObject adtcore:name="CI_ANALYZE_WHERE"`) with its parameter values
as JSON text in `chkvcheck:parameterValueXml` — the same JSON
`getAtcCheckCatalogue().readCheckDefaults(name)` answers (see
[ATC check catalogue](#atc-check-catalogue)).

```typescript
const variants = new AdtClientOnPrem(connection).getCheckVariant();
const id = { checkVariantName: 'ZMY_VARIANT' };
const chkv = { accept: 'application/vnd.sap.adt.chkvv4+xml', contentType: 'application/vnd.sap.adt.chkvv4+xml' };
await variants.create({ ...id, packageName: '$TMP', description: 'my variant' }, { headers: chkv });
const locked = await variants.lock(id);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;
await variants.updateMetadata(id, { headers: chkv, source: documentWithChecks, lockHandle });
await variants.unlock(id, lockHandle);
await variants.activate(id, { headers: { accept: 'application/xml', contentType: 'application/xml' } });
```

### Standalone `PROG/I` includes (`getInclude()`)

Since 13.0.0. An include is **not** a program and **not** a function-group
include — three different things, two of them easy to confuse:

| | `getInclude()` | `getFunctionInclude()` |
|---|---|---|
| type | `PROG/I` | `FUGR/I` |
| collection | `/sap/bc/adt/programs/includes` | `/sap/bc/adt/functions/groups/{group}/includes` |
| belongs to | nothing — it stands alone | its function group |
| validation | `/sap/bc/adt/includes/validation` | none; the parent group is probed |

```typescript
const include = client.getInclude();

// The POST that makes the include. It does not write the source.
await include.create({
  includeName: 'ZMY_INCLUDE',
  packageName: 'ZMY_PACKAGE',
  description: 'Shared form routines',
  transportRequest: 'DEVK900123',
}, { headers });

const source = await include.read({ includeName: 'ZMY_INCLUDE' });
await include.update(
  { includeName: 'ZMY_INCLUDE' },
  { headers, source: '" changed' },
);
await include.activate({ includeName: 'ZMY_INCLUDE' }, { headers });
await include.delete({ includeName: 'ZMY_INCLUDE' }, { headers });
```

Contract notes:
- **Activation is a call, not an option.** `activate()` is its own member and
  runs when you call it. **A write takes its source from `options.source`
  and nowhere else** — the config's field used to serve as a second channel for
  the same value and no longer does; it belongs to `check`, which compiles a
  source that is not on the server yet. `options.lockHandle` is passed to the
  write as given — including not at all,
  in which case ADT decides whether an unlocked write is allowed and says so in
  the answer.
- **No deadline unless you set one.** No request carries a deadline of the
  library's — every one waits for the server's answer — and since 31.1.0 no
  environment variable sets one either (`SAP_TIMEOUT_*` are not read). A client
  deadline closes the socket, and SAP then ends the synchronous request still
  running on it, so a write in it is lost; over HTTP it also costs the session:
  the ICF layer is replaced and the ABAP layer beneath it keeps the enqueue
  locks, whose handles died with the cookie. Pass `options.timeout` per call
  when a deadline is worth that risk. `AdtClientsWS` likewise waits for each
  answer unless you pass `requestTimeoutMs` or a request's `timeoutMs`.
- **An empty source is a source.** `source: ''` clears an include; only
  `undefined` means none was given. An empty include is a valid object, so
  emptiness must be expressible.
- **Creating one works on modern on-prem only.** Only there does discovery give
  the includes collection an `app:accept`, and a collection without one is not a
  POST target. Cloud answers `403 S_DEVELOP` for the type.
- The return type offers create/read/update/delete, validate, activate, lock and
  unlock, the main programs and enhancement reads (see the enhancement hosts
  above), and its version history (`getVersions`, `getVersionSource`) on
  premise since 49.2.0 and on SAP_BASIS 7.40 since 49.4.0 (served by
  `@mcp-abap-adt/adt-clients-legacy` since 0.14.0). It is not checkable or transport-aware,
  because nothing measured says an include is.
- An include is created with `getInclude().create(…)`, never through
  `getProgram()`: a program create takes no program type since 43.0.0 (SAP
  ignores one on create, measured), so it cannot make an include.

### Feature Toggle — environment-specific behavior

| Environment | Create / delete | Update metadata + source | switchOn / switchOff | getRuntimeState / checkState / readSource |
|-------------|-----------------|--------------------------|---------------------|-------------------------------------------|
| Modern on-prem (BASIS ≥ 7.50) | ✅ with S_DEVELOP | ✅ with lock + transport | ✅ with transport | ✅ |
| Cloud MDD | ⚠️ usually SAP-reserved; HTTP 403 for customer creation | ⚠️ typically limited to SAP-provided toggles | ⚠️ depends on toggle's `configurable` flag | ✅ against SAP-provided toggles |
| Legacy (SAP_BASIS 7.40 SP04), `@mcp-abap-adt/adt-clients-legacy` | ❌ refused without a request | ❌ | ❌ | ❌ |

### AbapGit (ADT-integrated)

`AdtAbapGitClient` is a **standalone top-level class**, not a factory on `AdtClient`. `AdtClient` is reserved for per-object-type implementations — separate clients stand on their own and are instantiated directly, same pattern as `AdtClient`, `AdtRuntimeClient`, `AdtExecutor`, and `AdtClientsWS`.

```typescript
import { TokenAuthProvider } from '@mcp-abap-adt/auth-providers';
import {
  AdtCloudConnector,
  CloudHttpTransport,
} from '@mcp-abap-adt/connection';
import {
  AdtAbapGitClient,
  abapGitDocuments,
} from '@mcp-abap-adt/adt-clients';
import {
  abapGitErrorLog,
  abapGitRepos,
} from './readings'; // your own strategies

// abapGit needs cloud or ABAP Platform 2022+, so the cloud connector and the
// cloud wire — the one that asks for a session at
// /sap/bc/adt/core/http/sessions. Handing it the on-prem wire does not compile.
const config = {
  url: process.env.SAP_URL!,
  authType: 'jwt' as const,
  jwtToken: process.env.SAP_JWT_TOKEN!,
  client: process.env.SAP_CLIENT,
};

const connection = new AdtCloudConnector(
  config,
  // A refresher, not a bare string, for anything long-lived: the provider
  // renews on an expiry it can see, on every call that asks for a header.
  TokenAuthProvider.fixed(config.jwtToken),
  new CloudHttpTransport(() => ({}), null, {
    client: config.client,
    baseUrl: config.url,
  }),
);
await connection.connect();

// The client answers every document as it arrived (`abapGitDocuments`) and
// `unlink` answers nothing. The shapes below are readings you ask for, once,
// when you build it.
const abapGit = AdtAbapGitClient.create(connection, {
  results: {
    ...abapGitDocuments,
    repos: abapGitRepos,
    errorLog: abapGitErrorLog,
    // `checkExternalRepo` answers through its facts slot, `externalRepoFacts`
    // (the `externalRepo` document slot left in 48.0.0).
  },
});
// `AdtAbapGitClient.create(connection)` answers the documents as they arrived.

// Probe a remote repo before linking
// (`credentials` is required since 48.0.0: a credential, or `null` for an
// anonymous call; the answer is the facts, `{ status, facts }`.)
const info = await abapGit.checkExternalRepo({
  url: 'https://github.com/SAP-samples/cloud-abap-rap.git',
}, { headers, credentials: null });
if (info.ok) {
  const { facts } = info.getResult().value;
  console.log(facts.accessMode);                    // 'PUBLIC' | 'PRIVATE' | ...
  console.log(facts.branches.map((b) => b.name));   // ['HEAD', 'refs/heads/main', ...]
}

// Link a package to a remote repo
await abapGit.link({
  package: 'ZMY_PKG',
  url: 'https://github.com/SAP-samples/cloud-abap-rap.git',
  branchName: 'refs/heads/main',
}, { headers, credentials: null });

// Every member is addressed by what `listRepos` reported: the pull link, the
// log link, the repository key. A member never looks them up for you.
const findRepo = async () => {
  const repos = await abapGit.listRepos();
  if (!repos.ok) throw new Error(repos.getError().message);
  const repo = repos.getResult().value.find((r) => r.package === 'ZMY_PKG');
  if (!repo) throw new Error('ZMY_PKG is not linked');
  return repo;
};

// Pull — one POST, to the link `listRepos` reported. It does not wait.
const linked = await findRepo();
if (!linked.pullLink) throw new Error('ZMY_PKG reports no pull link');

const started = await abapGit.pull({
  package: 'ZMY_PKG',
  pullLink: linked.pullLink,
  branchName: 'refs/heads/main',
}, { headers });
if (!started.ok) throw new Error(started.getError().message);

// The wait is yours: how long, how often, and what to do when it does not
// finish. Until 19.0.0 `pull` ran this loop, and an AbortSignal passed to it
// stopped only this loop — never the server's job. Written here, that is
// visible instead of explained.
// A run is this pull's only once the repository shows a log link — present,
// and other than the one it had before the POST (`linked`, read before it) AND a terminal
// status: blank (initial) and `R` mean waiting, and a terminal status under the
// old log link is the previous run's (onprem reports neither, and its pull has
// already run when `pull` answers).
const before = linked.logLink;
const terminal = (status: string) => ['S', 'W', 'E', 'A'].includes(status);
const deadline = Date.now() + 600_000;
let repo = await findRepo();
// A log link that is there AND not the one before, with a terminal status.
const fresh = (r: typeof repo) =>
  r.logLink !== undefined && r.logLink !== before && terminal(r.status);
while (!fresh(repo) && Date.now() < deadline) {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  repo = await findRepo();
  console.log(`status: ${repo.status} — ${repo.statusText}`);
}
const finished = fresh(repo);
if (!finished) throw new Error('the pull has not finished: nothing is unlinked');

// The error log is read from the link the repository reports — on a failed
// pull, or any time.
if ((repo.status === 'E' || repo.status === 'A') && repo.logLink) {
  const log = await abapGit.getErrorLog(repo.logLink);
  console.error('pull failed:', log.ok ? log.getResult().value : log.getError());
}

// Remove the binding — only after the run is terminal under its own log link:
// DELETE /sap/bc/adt/abapgit/repos/{repositoryId}, by the key `listRepos`
// reported.
if (repo.repositoryId) {
  await abapGit.unlink({ repositoryId: repo.repositoryId });
}
```

**Availability.** ADT-integrated abapGit ships with SAP BTP ABAP Environment (Steampunk) and modern on-prem from ABAP Platform 2022+. SAP_BASIS 7.40 SP04 does not advertise `/sap/bc/adt/abapgit/*`. This is **not** the community abapGit that installs via SE38 — that one is a separate ABAP program with its own UI and does not go through ADT.

**Async pull contract.** `pull` starts the server-side job and answers. The job then runs on its own, and nothing you do on this side stops it — which is why the wait above is written in your code rather than hidden in a member with a timeout option. Poll `listRepos()` until the repository shows a new log link and a terminal status (`S`, `W`, `E`, `A`) before re-issuing `pull` or `unlink`: starting a second pull while the first is still `R` is unsupported and fails fast.

**No `getRepo`, since 23.0.0.** It listed every repository and picked one for a package — a filter over a document, which is a reading, and a "not found" the library composed from its own search. `listRepos` and your own `find` are the same request. For the same reason `unlink` takes the `repositoryId` and `getErrorLog` the `logLink` that `listRepos` reports, instead of a package name each looked up on its own. `abapGitRepos` reads the key verbatim: the reading it replaces turned `000001` into `1`, which is not the key `unlink` is addressed by.

**Content-type version.** `link` and `pull` send the `headers` you pass (since 36.0.0). Until then the client chose `application/abapgit.adt.repo.v3+xml` (sapcli parity), or `v4` through a `contentTypeVersion` option that is gone; cloud MDD advertises `v4`.

#### abapGit new forms (46.2.0)

`pull`, `unlink`, `listRepos` and `getErrorLog` above are the legacy forms: they keep 46.1.0's requests, callbacks and answers, and are deprecated. `link` and `checkExternalRepo` have only their new forms since 48.0.0 (the calls above pass `credentials`); their legacy forms were removed — see [MIGRATION-48](MIGRATION-48.md#abapgit-the-old-form-is-gone-the-facts-readers-are-complete). `pull` and `getErrorLog` send their link only when it is exactly the path a key would build (`/sap/bc/adt/abapgit/repos/{key}/pull`, `…/log/{id}`); anything else — an absolute URL, another host, a query, a fragment, an empty, `.` or `..` segment — is refused in fixed words with nothing sent.

The new forms are addressed by the repository's key, which `listRepos` / `listReposQuiet` report, and each builds its path from it, one encoded segment at a time (an empty, `.` or `..` key or segment is refused, nothing sent). No member takes a URL to send to.

| Member | Route | Credential (`options.credentials`) | Facts slot |
|---|---|---|---|
| `listReposQuiet()` | `GET /repos` | none (refused by type) | `reposFacts` |
| `link(args, { headers, credentials })` | `POST /repos` | body `remoteUser` / `remotePassword` | `linkedFacts` |
| `checkExternalRepo({ url }, { headers, credentials })` | `POST /externalrepoinfo` | body `user` / `password` | `externalRepoFacts` |
| `getBranchInfo({ url, branch, package }, { headers })` | `POST /externalrepoinfo/branchinfo` (cloud) | body `user` / `password` | `branchInfo` |
| `pullRepo({ key, branchName, transportRequest?, selection? }, { headers })` | `POST /repos/{key}/pull` | body `remoteUser` / `remotePassword`; with a selection `user` / `password` | `repoPulled` |
| `pullRepoInDialog(…)` | `POST /repos/{key}/pull/v2` (cloud) | as `pullRepo` | `repoPulledInDialog` |
| `getModifiedObjects({ key })` | `GET /repos/{key}/pull/modifiedobjects` (cloud) | headers `Username` / `Password` (base64) | `modifiedObjects` |
| `getStatus({ key })` | `GET /repos/{key}/status` (cloud) | none: SAP reads none | `status` |
| `getRunLog({ key, appLogKey })` | `GET /repos/{key}/log/{appLogKey}` | none: SAP reads none | `runLog` |
| `getStaging({ key })` | `GET /repos/{key}/stage` | headers | `staging` |
| `push({ key, staged, comment })` | `POST /repos/{key}/push` | headers | `pushed` |
| `checkRepo({ key })` | `POST /repos/{key}/checks` | headers | `checked` |
| `getFile({ key, filename, version })` | `GET /repos/{key}/files?filename=…&version=…` | headers | `file` |
| `switchBranch({ key, branch, create })` | `POST /repos/{key}/branches/{branch}[?create=true]` (onprem) | headers | `switched` |

**What SAP does with them** — read from its handlers and measured on both systems — is in [ERRATA.md](ERRATA.md#abapgit-what-an-answer-says). Three things a caller meets first: before 46.2.0 a push with an attribute present and empty was refused (measured on premise: 400, T100 `00`/`001`; a selective pull falls under the same rule by its transformation, not measured); a cloud pull imports inactive, so activating is the caller's; and on the on-premise test system `checkRepo` cannot succeed — SAP's handler `ZCL_ABAPGIT_RES_REPO_CHECKS` does not compile (its syntax check: no value for the mandatory parameter `IV_SERVICE`, L53), every call ends in `SYNTAX_ERROR` and is answered `500` with no T100 key. The member returns that answer as it is: a failure with `facts.status` `500`.

`link` and `checkExternalRepo` take `options.credentials`, required: a credential, or `null` for an anonymous call. Their legacy forms were removed in 48.0.0 (interfaces-adt 32; [MIGRATION-48](MIGRATION-48.md#abapgit-the-old-form-is-gone-the-facts-readers-are-complete)): the legacy `checkExternalRepo` wrote `remoteUser` / `remotePassword`, which SAP does not read on R13, so a private repository was checked anonymously; the form left writes `user` / `password`.

**Facts, not documents.** Every new form goes through the facts exchange: SAP's answer is reduced by the client's own facts reducer (internal) to the route's kept fields before the result strategy, the analyser or the client's logger sees it. A result slot is optional: left out, the member answers `IAbapGitFactsResponse<F>` (`{ status, facts }`); given, it is a facts reader `(answer: IAbapGitFactsResponse<F>) => T` — a wire reader (`IResultStrategy`) does not fit it. A failure is an `IAbapGitStructuredError`: `message` one of `ABAPGIT_ERROR_MESSAGES`, `facts` the status, `messageClass` / `messageNumber` (the T100 key) and R11's `gitHttpStatus`, `request` the method and the path without the query — no response, no SAP text, no thrown message. Strict by default: every non-2xx is the error; an analyser `(verdict, answer?)` may judge, and clears a failure only where there are facts to read. With no answer at all the message is `noResponse`, status `0`.

**On the wire.** Each new form sends `timeout: 0`, `noLog`, `noResend` and `stateless` (interfaces-adt-connection 5.2.0, implemented by connection 25.1.0 and later): nothing of the request is logged by the connection, nothing is replayed (SAP may already have run a write), and the request goes stateless whatever the session mode, so no git credential stays in an ABAP session. The legacy forms (`pull`, `listRepos`, `getErrorLog`) and `unlink` send none of them. `getFile` also sends `rawText` (interfaces-adt-connection 5.3.0): its file is the exact text SAP sent only over a connection that honours it — `@mcp-abap-adt/connection` 25.2.0 or later; an older HTTP wire parses a JSON-looking file and strips a BOM. An `AdtBatchConnection` refuses any request carrying `noLog`, `noResend` or (since 49.0.1) `admitNotModified` with a synchronous throw ("this request cannot be recorded into a batch"), before anything is queued.

```typescript
import { AdtAbapGitClient, abapGitDocuments, type IAbapGitFactsOf } from '@mcp-abap-adt/adt-clients';
import type { IAbapGitFactsResponse } from '@mcp-abap-adt/interfaces-adt';

type IAbapGitReposFacts = IAbapGitFactsOf['reposFacts'];

const git = AdtAbapGitClient.create(connection, {
  results: {
    ...abapGitDocuments,
    // A facts reader: handed the facts, never the document.
    reposFacts: (answer: IAbapGitFactsResponse<IAbapGitReposFacts>) =>
      answer.facts.repos,
  },
});
const credentials = { user: 'git-user', password: process.env.GIT_TOKEN! };

const repos = await git.listReposQuiet();
const repo = repos.ok
  ? repos.getResult().value.find((r) => r.package === 'ZMY_PKG')
  : undefined;
if (repo) {
  const staging = await git.getStaging({ key: repo.key }, { credentials });
  if (staging.ok) {
    const { facts } = staging.getResult().value;
    await git.push(
      {
        key: repo.key,
        staged: facts.unstaged,
        comment: {
          text: 'Change ZCL_DEMO',
          author: { name: 'Ada', email: 'ada@example.com' },
          committer: { name: 'Ada', email: 'ada@example.com' },
        },
      },
      { credentials },
    );
  } else {
    // Fixed words, the status and the T100 key — never SAP's text.
    const { facts } = staging.getError();
    console.error(facts.status, facts.messageClass, facts.messageNumber);
  }
}
```

What SAP's answers mean — a cloud `202` from `pullRepo` / `push` is an accepted job, from `pullRepoInDialog` a finished pull; a `switchBranch` without `create` on a missing branch changes nothing and answers success — is in [ERRATA.md](ERRATA.md#abapgit-what-an-answer-says). Waiting on a cloud run is the caller's: poll `listReposQuiet` until the entry shows a new `appLogKey` and a terminal `runStatus`.

### Transport Requests (getRequest())

`client.getRequest()` returns **`AdtRequest`**, the class (since 38.0.0; 16.1.0–37.x declared the contract). `AdtRequest` implements `IAdtRequest` and the transport atoms, so a method removed from it fails the build at the class. A consumer that types what it holds by the contract — to substitute its own handler, or to intersect the contract with its own types — imports it from the contract package; this one does not re-export interface types:

```typescript
import type { IAdtRequest } from '@mcp-abap-adt/interfaces-adt';

// The type argument is what `list` answers — `unknown` for the shipped document.
const requests: IAdtRequest<unknown> = client.getRequest();
```
 `create()` and `read()` behave as any
other handler; `list()` is the one method worth reading closely. It is one
`GET /sap/bc/adt/cts/transportrequests` in one of two forms (since 45.5.3):

- **a saved search** — `list({ configUri })`, the href of one of the
  configurations `searchConfigurations()` answers, sent verbatim;
- **the query by user** — `list({ user, requestStatus, requestType?,
  targets?, releasedFromDate?, releasedToDate? })` (`IListTransportsQuery`,
  exported by this package), the query parameters SAP's handler reads
  (`CL_CTS_ADT_TM_RES_COLL_CONT`, `GET_QUERY_PARAMETER`; measured on premise
  2026-11-18). No saved configuration is needed.

| parameter | what SAP does with it |
|---|---|
| `user` | any user: matches the request owner or a task owner |
| `requestStatus` | required, letters `D` (modifiable) and/or `R` (released) — `['D']`, `['D', 'R']`; without a letter nothing is selected |
| `requestType` | letters `K` (workbench), `W` (customizing), `T` (transport of copies); **required beside `targets`** |
| `targets` | `true`: each request under its target system |
| `releasedFromDate`, `releasedToDate` | `YYYYMMDD`, applied to released requests only; SAP's default is the last 14 days |

The rules are in the type, not checked at run time: `targets: true` without a
`requestType` does not compile, because SAP answers that query with an empty
`<tm:root/>`; `requestStatus` takes one letter or more; `configUri` and the
query are exclusive. Exactly the parameters given are sent, each value
encoded, the letters joined in the order given — the library adds no default.
With `requestType: ['K', 'W']` the query answers byte-identically to the saved
configuration Eclipse uses (measured). The names the library sent before
23.0.0 — `status`, `dateRange`, `targetSystem` — were never read by the
endpoint, and the deprecated `status=D` selects nothing.

```typescript
const mine = await request.list({
  user: 'DEVELOPER',
  requestStatus: ['D'],
  requestType: ['K', 'W'],
  targets: true,
});
```

The saved-search form:

```typescript
import { AdtClient, transportDocuments } from '@mcp-abap-adt/adt-clients';
import {
  transportSearchConfigurations,
  transportTree,
} from './readings'; // your own strategies

const client = new AdtClient(connection);

// The documents as they arrived, unless you ask for a reading.
const request = client.getRequest({
  ...transportDocuments,
  list: transportTree,
  searchConfigurations: transportSearchConfigurations,
});

// Where a configUri comes from: ask. searchConfigurations() is one request.
const configurations = await request.searchConfigurations();
if (!configurations.ok) throw new Error(configurations.getError().message);

// Which saved search to run is yours to choose — the payload carries no name
// and no "default" flag, so there is nothing to choose by but what you know.
for (const { uri } of configurations.getResult().value) {
  const listed = await request.list({ configUri: uri });
  if (listed.ok) console.log(listed.getResult().value.requests.length);
}
```

#### `searchConfigurations()` — where a `configUri` comes from

**`list()` requires a `configUri` since 23.0.0** (`IListTransportsOptions` in
`@mcp-abap-adt/interfaces-adt` 11), **or, since 45.5.3, the query by user**
above, which needs no configuration. `AdtRequest.list()` is wider than the
contract's `IListTransportsOptions`; a caller that types what it holds as
`IAdtRequest` keeps the `configUri` form. Until then `list()` with no argument read
the configurations itself and chose: one was used, several were refused with
`TransportSearchConfigurationMissing`. That was two requests behind one member,
the first of them out of reach of any `analyse` or reading, and a choice about
the caller's system made without the caller. Now the two requests are yours:

| | requests |
|---|---|
| `searchConfigurations()` + `list({ configUri })` | two, both yours |
| `list({ configUri })` with a `configUri` you kept | one |

`searchConfigurations(options?)` answers the configurations document as it
arrived. `transportSearchConfigurations` (a strategy of your own)
reads it into `ITransportSearchConfiguration[]` — `uri`, `etag`, and the
configuration's own attributes unrenamed — which is as much of the document as
it takes to address one. A configuration's `uri` does not change between runs,
so a caller who has found theirs can keep it and skip the first request.

#### The object list: `readObjects()`, `removeObject()`, `addObject()`, `createTask()`, `changeTaskType()`, `sortAndCompress()`, `moveObjects()`

Deleting an ABAP object does not free its name. The CTS object-directory entry
stays on the request that carried it — SAP says so as it happens: *"Release
transport … to remove the object directory entry."* Until that entry is
detached, creating the same name again is refused with `CTS_WBO_API 019`,
**even when the same request is passed as `corrNr`**. Before these members the
ways out were releasing the whole request, shipping everything else in it, or
SE09 by hand.

```typescript
import { transportDocuments } from '@mcp-abap-adt/adt-clients';
import { transportObjectEntries } from './readings'; // your own strategies

const request = client.getRequest({
  ...transportDocuments,
  objects: transportObjectEntries,
});

// A task holding the same entry twice refuses its removal (TR292) until its
// list is sorted and compressed. The answer is empty, and a sort may renumber
// the entries, so read the list after it.
await request.sortAndCompress('DEVK905942');

// What the task holds, each entry with the position the removal needs.
const listed = await request.readObjects('DEVK905942');
const entries = listed.ok ? listed.getResult().value : [];
const entry = entries.find((o) => o.name === 'ZMCP_BLD_FGR_H1');

// Free a name: detach the entry from the TASK that holds it.
// `position` is optional on a listed entry: one the server described without
// it cannot be removed, and the compiler asks rather than sending an empty
// value that would remove nothing while answering 200.
if (entry?.position)
  await request.removeObject('DEVK905942', { ...entry, position: entry.position }, { headers });

// Confirm it: the action's own answer only echoes what it was asked.
const log = await request.readActionLog('DEVK905942');
// → "SAPUSER01 deleted following object R3TR FUGR ZMCP_BLD_FGR_H1"

// A task of your own under a shared request, to work in without touching it.
const task = await request.createTask('DEVK905941', { headers, targetUser: 'SAPUSER01' });

// And the other direction.
await request.addObject('DEVK907073', { name: 'Z_CL_000001', type: 'CLAS' }, { headers });

// A task is created without a type; this is how one is given.
await request.changeTaskType('DEVK907073', 'S', { headers }); // Development/Correction

// Move entries to another task: addressed at the source, each entry by its
// position there — from the same listing, read after the last change to the
// source. The answer echoes them; re-read both tasks.
const other = entries.find((o) => o.name === 'Z_CL_000002');
if (other?.position)
  await request.moveObjects('DEVK905942', 'DEVK907073', [
    { ...other, position: other.position },
  ], { headers });
```

Four things worth knowing before the first call, three of them measured
against an on-premise system on 2026-09-21 — the first run these members ever
had:

- **`position` is required, and it is what makes `removeObject()` do
  anything.** Twenty-two objects asked for by `type` and `name` alone each
  answered `200` with the usual echo document, and re-reading the task found
  all twenty-two still on it. The same documents carrying `tm:position`
  removed every one. `readObjects()` is where the number comes from.
- **`readObjects()` exists for the parsing, not for the representation.** With
  `transportObjectEntries` it answers the entries as values, each with the
  `position` `removeObject()` needs and the number of the task it is on
  (`task`), each entry once — a request's `tm:all_objects`, which repeats its
  tasks' entries, is not read beside them (the strategies' 0.28.0; before, a
  request's entries came twice and none named its task) —, rather than a
  document to dig through (its
  default, like every member's, is the document). `transportObjectEntries`
  leaves out an entry SAP lists without a name or a type; the complete
  reading is `transportObjectEntryList` (the strategies' 0.28.2), which
  answers `{ entries, incompleteEntries? }`, such an entry in
  `incompleteEntries`, present only when there is one. The header it
  sends changes nothing: measured against an on-premise system, 2026-09-21,
  the same URL with and without
  `application/vnd.sap.adt.transportorganizer.v1+xml` came back byte for byte
  identical — 95411 bytes and 166 `tm:abap_object` for a request, 55549 and 88
  for a task. `readMetadata()` sees the same entries; it just hands you the
  XML.
- **A `200` from `removeObject()` is not evidence.** The endpoint echoes
  whatever it was asked, for an entry that exists and for one that never did.
  `readActionLog()`, or a re-read of the task, is what says a removal landed.
- **`targetUser` is required for `createTask()`.** Left out, the server
  resolves the owner to an empty name and refuses: `400 SCTS_ADT_MSG 009`,
  *"User  does not exist in the system (or locked)"* — two spaces, because the
  name was empty. Eclipse sends the attribute on every `newtask`, which is why
  no capture of Eclipse showed the gap. This client cannot fill it in: the
  connection does not say who is authenticated, and asking would cost a second
  request.
- **A task created explicitly through `createTask()` is born unclassified,
  and the creating call cannot change that.** Measured against BTP ABAP on
  2026-09-23: `tm:type` passed to `newtask` is accepted and ignored, and every
  task on that system read back as `Unclassified`. That ABAP Cloud system has
  no transport system configured, so the CTS edit flow never creates a request
  there and every request and task is made by hand. All of them came through
  `newtask`, from this library's tests and from mcp-abap-adt's, and until
  `changeTaskType()` existed neither changed a task's type. When locking an object starts the normal CTS flow and
  the user creates a request, CTS creates and correctly classifies its task; it
  can also classify an existing task selected in that flow. The direct `addobject` action is not that flow. On premise, 2026-09-25,
  `addObject()` onto a fresh Unclassified task was refused with
  `SCTS_ADT_MSG 009` / TK127; after `changeTaskType(task, 'S')` the same call
  answered 200. Classify a task before adding objects directly — SAP states
  the same rule in [Changing a Task Type](https://help.sap.com/docs/ABAP_Cloud/bbcee501b99848bdadecd4e290db3ae4/36fa0d5b537d499ab361d862bcfa51ce.html):
  *"You cannot add any objects if the task type is Unclassified. You need to
  change the task type to Development/Correction or Repair."* The measured
  vocabulary is `S` (Development/Correction), `R` (Repair) and `X` (back to
  Unclassified); `Q` is a customizing type and is refused on a workbench
  request, and `K`/`W` are *request* types, refused as unknown.

#### What CTS refuses, and why — measured on premise

These are SAP's rules, not the library's; each member's doc comment repeats
the one that applies to it.

- **User names go in upper case.** `create()` sends its owner and
  `createTask()` its `targetUser` upper-cased, because CTS compares the name as
  given: a lower case name was refused with `SCTS_ADT_MSG 009`, *"User … does
  not exist in the system (or locked)"*.
- **A refused `create()` can leave a request behind.** One POST creates the
  request and its first task. When the task part was refused, SAP still kept
  the request header — empty, without a task — and the call answered the
  refusal, with no number to report. A caller that must leave nothing behind
  finds that empty request among its own and deletes it; the library does not.
- **`moveObjects()`** needs the caller to hold both tasks (*"… can be changed
  only by holder …"*), and both requests must have the same target (*"Object
  can only be moved to a request with the same target"*).
- **`changeTaskType()`** is the task holder's: someone else is refused, even
  the user who created the task. Create the task for the user who will
  classify it.
- **`addObject()`** refuses an entry still held in another task (*"… is locked
  in request/task …"*): remove it there first, then add it — or move it. Into a
  transportable request it refuses objects of a package without a transport
  layer (*"Only edit objects from package … in local requests"*); those belong
  in a local request.

#### No release

There is no member that releases a request or a task, and none is planned:
releasing ships whatever the request holds, so it stays a person's decision,
made in the transport organizer.

  The type goes on a `tm:task` child of the document, not on its root — six
  spellings on the root were each answered `400 "Specified request type or
  task type  is unknown"`, with two spaces where the value belongs.
- **A duplicated entry blocks its removal until the task is sorted and
  compressed.** On premise (BASIS 816), 2026-10-12, a task holding the same
  `R3TR TABL` twice refused `removeObject()` with `400 SCTS_ADT_MSG 009`, long
  text TR292: *"Object entry exists more than once; sort and compress first"*.
  `sortAndCompress()` sends what Eclipse sends for the organizer's *Sort and
  compress* — a `POST` with no body — and was answered `200` with an empty
  body; re-reading the task showed each entry once.
- **`moveObjects()` is addressed at the source task and names the target in
  the document**, each entry by its `position` in the source. On premise (BASIS
  816), 2026-10-12, one entry and two entries per call each answered `200`,
  echoing the entries, and re-reading both tasks showed them moved; `pgmid`,
  `type`, `name` and `position` were enough.
- **Objects live on tasks, so address the task**, not the request above it.
  `createTask()` answers a number that is itself a request resource — it
  reads, writes and releases like one.

`addObject()` is refused when the object is held by an unrelated task, with
`SCTS_ADT_MSG 009` and a longtext naming the holder: *"There are no links to
this request/task."* That is a third lock flavour, distinct from the enqueue
lock and from the request-versus-task one, and it is the server's verdict to
read rather than a state the client checks for first. On premise,
2026-09-25, the same message with longtext TK127 was returned for an
Unclassified target task; classify it with `changeTaskType()` before adding
objects directly. `pgmid` defaults to `R3TR`,
and `obj_desc` is sent only when given.

`IAbapObjectEntry`, the type those two members take, comes from
`@mcp-abap-adt/interfaces-adt` — import it from there rather than from this
package.

Every slot of `ITransportResults` is required, and every default hands the
document back untouched — `createdTask` and `created` included. The new number
is read by `transportCreated`, and the object list's entries (with the
`position` `removeObject()` needs) by `transportObjectEntries`, both your own (named as this repository's tests name them):

```typescript
import { transportDocuments } from '@mcp-abap-adt/adt-clients';
import {
  transportCreated,
  transportObjectEntries,
} from './readings'; // your own strategies

const request = client.getRequest({
  ...transportDocuments,
  created: transportCreated,
  createdTask: transportCreated,
  objects: transportObjectEntries,
});
```

The `readObjects()` and `createTask()` examples above assume that set.

**A request or a task, read as what it is.** SAP answers
`GET /cts/transportrequests/{n}` for a task's number with the task's own
document (`tm:object_type="T"`: the task and its entries in `tm:task`, the
parent's header alone in `tm:request`). `transportItem(number)` (a strategy of your own)
reads either kind — the request's header and its tasks
with their object counts, or the task's header, its parent's header and its
entries. Since 0.28.1 the number asked selects the item: the root's `task` or
`request` element (by the tm namespace, whatever the prefix) whose own
`tm:number`, trimmed, is `number`, the root's `tm:object_type` confirming it.
A document where no element or more than one names `number`, whose marker
contradicts the element found, or — unmarked — a task's document asked for by
its parent's number, is refused. A task's entry without a name or a type is in
`item.incompleteEntries` (0.28.2; dropped before), present only when there is
one; a request's `objectCount` counts every entry, those included:

```typescript
import { transportItem } from './readings'; // your own strategies

const read = await client
  .getRequest({ ...transportDocuments, objects: transportItem('DEVK907073') })
  .readObjects('DEVK907073');
if (read.ok) {
  const item = read.getResult().value;
  if (item.kind === 'task') item.parent?.number; // the request it is on
  else item.tasks.map((t) => [t.header.number, t.objectCount]);
}
```

**`createTask()`'s answer names the task on its root** (`tm:number`), and a
`tm:request` beside it names the parent: `transportCreated` answers the root's
number as `transportNumber` and the parent as `parent` (since the strategies'
0.28.0; before, a nested `tm:request` was preferred and the parent was reported
as the task).

**On a batch connection** (an `AdtClient` built on `AdtBatchConnection`, see
[BATCH.md](BATCH.md)) `list({ configUri })` records normally and resolves after
`batch.execute()`, like any other member: it is one request now, so there is no
first answer a batch would have to deliver early.

**Migration from filter parameters.** The five parameters the low level took
until 11.0.0 (`user`, `status`, `date_range`, `target_system`, `request_type`)
were sent under names the endpoint does not read. Since 45.5.3 the query by
user sends the names it does read (`user`, `requestStatus`, `requestType`,
`targets`, `releasedFromDate`, `releasedToDate`); a saved search's
`configUri` — Eclipse's own is among those `searchConfigurations()` answers —
is the other form. See [CHANGELOG.md](../../CHANGELOG.md) (11.0.0 and 45.5.3
entries) for the low-level signatures.

#### `list()` — the transport tree

`list()` answers whatever the reading it was built with makes of the body. The
default is the document; `transportTree` (a strategy of your own)
reads it into requests, their tasks, and the containers each request was nested
under.

```typescript
import { AdtClient, transportDocuments } from '@mcp-abap-adt/adt-clients';
import { type ITransportTree, transportTree } from './readings'; // your own strategies

const client = new AdtClient(connection);
const requests = client.getRequest({ ...transportDocuments, list: transportTree });

const answer = await requests.list({ configUri });
if (!answer.ok) throw new Error(answer.getError().message);

const tree: ITransportTree = answer.getResult().value;
for (const request of tree.requests) {
  request.attributes['tm:number']; // verbatim — never renamed to "number"
  request.containers;              // outermost first
  request.tasks;                   // each task's own attributes, links, long_desc
}
```

`listNodes()` sat beside it until 31.0.0, doing the same request and parsing the
same body — one endpoint under two names, differing only in how far the answer
was read. That is what the injected reading replaces, so the pair is one member
now. `ITransportTree` is not a contract type: a contract carries what is needed
to use or replace it, and a shape a replacement reading would not produce is
neither. It lives beside the reading that builds it, the caller's since 23.0.0.

**Containers are a list because the nesting is not fixed.** `?configUri=`
alone answers `tm:workbench > tm:modifiable > tm:request`; `targets=true`
inserts a `tm:target` level in between, and that level carries a human name
(`"Local Change Requests"`) the request itself does not have — `tm:target`
alone. A parser that assumed one fixed chain would silently return zero
requests against the other shape, which is why `containers` walks by element
name rather than by a path observed on one system.

**Attributes are handed back verbatim.** `request.attributes['tm:number']`,
not `request.attributes.number` — naming a field is the consumer's decision,
not this library's.

**The parse costs no request.** `list()` is one HTTP call. Reading the document
a second way never means fetching it a second time.

**Your own reading, for a payload the shipped one does not know:**

```typescript
import { transportDocuments } from '@mcp-abap-adt/adt-clients';

const requests = client.getRequest({
  ...transportDocuments,
  list: (answer) => myParse(String(answer.data)),
});
```

`myParse` still yields a typed result instead of forcing a caller back onto raw
XML — and the default, `rawDocument`, is there for a caller who wants exactly
that.

**A body `transportTree` does not recognise throws**, in fixed words with
nothing of the body (`parseTransportTree: the answer is no transport list`,
since the strategies' 0.28.0). That is what stops `list()`'s original defect (an
empty root read as success) from recurring: a reading that cannot read is the
reading failing, not the server refusing, and it surfaces as itself rather than
as a verdict about SAP. A list with no request is different — that is **not** an
error: the recorded empty list is a `tm:root` that names the search it ran
(`adtcore:name` and the created/changed stamps), and the answer succeeds with
`requests: []` and those attributes. A system with no transport requests must be
able to say so without being reported as broken. A root that carries nothing —
`<tm:root/>`, or one with only its namespace — names no search and is refused
(since 0.28.0; before, it read as an empty list).

**Legacy systems answer the same member** — `AdtRequestLegacy` in `@mcp-abap-adt/adt-clients-legacy`. Its `list()` reads
`/sap/bc/cts/transportrequests` — measured on 7.40 SP04 over RFC: `200`, a
`tm:root` document. A populated list is measured too (the 2026-10-26 live run of
the legacy package, `LegacyTransportable`): after a write with `corrNr`, the list
and `readMetadata` name the request. That endpoint is not a saved search, so its
`list()` keeps `configUri` optional and refuses one that is
given, and refuses the query by user (since 0.9.6) — it reads no query. `readMetadata` sends the same GET; every other member of the legacy
transport handler, `create` included, refuses without a request.

**`targets=true` is the caller's.** The saved-search form sends `?configUri=`
alone; Eclipse requests `?targets=true&configUri=`. The query by user sends
`targets=true` when it is given (with the `requestType` SAP needs beside it).
With it the server inserts an extra `tm:target` container carrying a human
name (`"Local Change Requests"`) that the request itself does not have — its
own `tm:target` attribute is `""`; `containers` is an ordered list, so both
shapes read.

**A response obtained some other way** (a batch result, a fixture, anything
already held) is read by the same strategy — it is a function of the wire
response, and needs no connection:

```typescript
import { transportTree } from './readings'; // your own strategies

const tree = transportTree({ status: 200, statusText: 'OK', headers: {}, data: xmlAlreadyInHand });
```

**`create()` answers the document; `transportCreated` reads the new request out
of it**, and the number is the only thing the response is there to deliver:

```typescript
const created = await client
  .getRequest({ ...transportDocuments, created: transportCreated })
  .create({ description: 'my change' }, { headers });
if (!created.ok) throw new Error(created.getError().message);

created.getResult().value.transportNumber;   // 'DEVK900123'
created.getResult().value.owner;             // the task's owner
```

### `update()` writes the whole content

**Every type, every time: `update` replaces. It never merges.**

ADT's `PUT` overwrites what the object holds, and this package sends what you
hand it. Read the object, change what you mean to change, pass the result.
Anything you leave out is gone, because nothing is read on your behalf to keep
it.

What "the whole content" is depends on the type, and on nothing else:

| types | the whole content | passed as |
|---|---|---|
| class, program, interface, DDL, function group (its main program), and the other source-bearing types | the full source | `options.source` of `update` |
| domain, package, dataElement, tableType, transport, message class | the object's own document | `options.source` of `updateMetadata` |
| the source-bearing types' metadata (since 38.0.0: class, interface, program and include (on premise only), function module, DDL source, access control, metadata extension, behavior definition, service definition, scalar function, transformation, table, structure, service binding; the function group's, feature toggle's, function include's and scalar function implementation's before) | the object's whole metadata document | `options.source` of `updateMetadata` |

```typescript
// A source type. Sending one method body replaces the class with that body.
const cls = client.getClass();
const current = await cls.read({ className: 'ZCL_X' }, 'active');
if (!current.ok) throw new Error(current.getError().message);
const edited = addAMethod(String(current.getResult().value));

const classLock = await cls.lock({ className: 'ZCL_X' });
if (!classLock.ok) throw new Error(classLock.getError().message);
const handle = classLock.getResult().value;
await cls.update({ className: 'ZCL_X' }, { headers, source: edited, lockHandle: handle });
await cls.unlock({ className: 'ZCL_X' }, handle);

// A document type. Same shape, different noun: the document goes in
// `options.source` of `updateMetadata`.
const domain = client.getDomain();
const doc = await domain.readMetadata({ domainName: 'ZD' });
if (!doc.ok) throw new Error(doc.getError().message);
const answer = patchDomainDocument(String(doc.getResult().value), {
  description: 'new',
});
if (!answer.ok) throw new Error(`cannot patch: ${answer.refusal.kind}`);
const patched = answer.document;

const domainLock = await domain.lock({ domainName: 'ZD' });
if (!domainLock.ok) throw new Error(domainLock.getError().message);
const lock = domainLock.getResult().value;
await domain.updateMetadata({ domainName: 'ZD' }, { headers, source: patched, lockHandle: lock });
await domain.unlock({ domainName: 'ZD' }, lock);
```

**Until 19.0.0 the six document types hid this.** They fetched the current
document, patched the config's named fields into it, and PUT the result — so a
caller could pass a description alone and the rest survived. That read is gone,
along with the patch helpers (`patchDomainXml` and its four siblings) and the
`XmlPatchError` this section used to describe. The object is not read on your
behalf any more, so nothing preserves what you omit.

**An incomplete write does not announce itself.** The server accepts a valid
document that happens to say less, and the object becomes what you sent. Only an
*empty* body draws a `400`. This is the failure mode to watch for when porting
from 18.x.

**Validity is yours to guarantee, and the server's to rule on.** This package
does not inspect what you pass and could not usefully: whether a document is
complete depends on what your system accepts, which is a question it answers
itself, on the write, in its own words. So there is no guard here to catch a
short document — which is exactly why a caller has to know the rule.

A message class message is a row inside its class's document, so its write
is a read-modify-write — and since 48.0.0 the caller's: `update` PUTs the class
document the caller read, with the message upserted or removed. See "Message
class (MSAG) and its messages".

### `update()` writes only if unchanged, when given `ifMatch`

Since 42.2.0 (`@mcp-abap-adt/interfaces-adt` 25.2.0, `IAdtUpdateOptions`) every
`update` and `updateMetadata` that writes a document takes `options.ifMatch`:
the ETag a read answered for that document. The write carries it as
`If-Match: <ifMatch>`, the value as given; without it no `If-Match` is sent.
One place builds the header (`updateRequestHeaders`, beside `requestHeaders`),
so every such member sends it the same way. Reads and creates never send it,
and the service binding's `update` — its publication job, which writes no
document — keeps `IAdtOperationOptions` and sends none. The message class
message's `update` sends it on its one request, the `PUT` of the class
document.

The ETag is a header of the read's answer (`etag`): read with a result strategy
that keeps the answer (`wireItself` in the slot), then pass it on.

```typescript
const domain = client.getDomain({ ...domainDocuments, metadata: wireItself });
const doc = await domain.readMetadata({ domainName: 'ZD' }, { version: 'inactive' });
if (!doc.ok) throw new Error(doc.getError().message);
const etag = doc.getResult().value.headers.etag;
const answer = patchDomainDocument(String(doc.getResult().value.data), {
  description: 'new',
});
if (!answer.ok) throw new Error(`cannot patch: ${answer.refusal.kind}`);
const patched = answer.document;

const domainLock = await domain.lock({ domainName: 'ZD' });
if (!domainLock.ok) throw new Error(domainLock.getError().message);
const lock = domainLock.getResult().value;
const written = await domain.updateMetadata(
  { domainName: 'ZD' },
  {
    headers,
    source: patched,
    lockHandle: lock,
    ifMatch: typeof etag === 'string' ? etag : undefined,
  },
);
await domain.unlock({ domainName: 'ZD' }, lock);
// !written.ok with status 412 (ExceptionPreconditionFailed): the domain
// changed after the read, and nothing was written.
```

What SAP answers (measured on premise and on the cloud, 2026-11-03, for a
program's and a class's source and a domain's document): a stale or an
arbitrary `If-Match` is refused `412` `ExceptionPreconditionFailed` and nothing
is written; the current ETag, or no `If-Match`, is accepted. SAP compares with
the newest version — the inactive one when it exists, else the active one. The
ETag has a resolution of one second: two writes within one second answered the
same ETag, so a change made in the same second as the read is not detected. A
source write answers its own ETag. The other write paths — a class include, a
function module, a DDL source, a structure's source — have live suites
(`src/__tests__/integration/core/*/IfMatch*.test.ts`) that send the same
header; that SAP refuses a stale one there is what those suites check.
**The charset of a guarded write.** SAP builds the ETag of an object's XML
document and of a DDIC source with the media type and compares it with the
write's `Content-Type`: a domain write with `; charset=utf-8` was refused `412`
with the read's ETag and accepted without it, and a structure's source the same
with `text/plain` (measured on premise, 2026-11-03). So, when `ifMatch` is
given, every `updateMetadata`, the message class message's `update` and the
DDIC source `update`s (structure, table, append structure) send their
`Content-Type` without `charset`; the other sources keep it, as their ETags
carry no media type. The writer states which (`GuardedCharset`, `'kept'` or
`'dropped'`, passed to `updateRequestHeaders`). Without `ifMatch` every header
goes byte for byte as given. That a DDIC source's non-ASCII text survives the
write without `charset` is what the structure live suite checks (not yet run).

SAP_BASIS 7.40 does not act on `If-Match` (see `@mcp-abap-adt/adt-clients-legacy`,
`docs/LEGACY.md`).

### Patching a metadata document

For six document types the library ships the change: a pure function per type
that takes the document `readMetadata` answered and the fields the caller names,
and answers that document with exactly those changes. It sends no request, reads
no clock and keeps nothing, so an update stays three calls — `readMetadata`, the
patch, `updateMetadata` with the result as `options.source` (see "`update()`
writes the whole content" above).

```typescript
import {
  type DocumentPatch,
  type IPackageChanges,
  patchPackageDocument,
} from '@mcp-abap-adt/adt-clients';

const changes: IPackageChanges = { description: 'Sales', superPackage: 'ZSALES' };
const answer: DocumentPatch<keyof IPackageChanges> = patchPackageDocument(read, changes);
if (answer.ok) {
  // answer.document goes to updateMetadata as options.source
} else if (answer.refusal.kind === 'element-missing') {
  // answer.refusal.field had nowhere to go: answer.refusal.path is not in the document
}
```

| Type | Function | Changes type | Root element |
|---|---|---|---|
| Domain | `patchDomainDocument` | `IDomainChanges` | `doma:domain` |
| Data element | `patchDataElementDocument` | `IDataElementChanges` | `blue:wbobj` |
| Table type | `patchTableTypeDocument` | `ITableTypeChanges` | `ttyp:tableType` |
| Function group | `patchFunctionGroupDocument` | `IFunctionGroupChanges` | `group:abapFunctionGroup` |
| Package | `patchPackageDocument` | `IPackageChanges` | `pak:package` |
| Message class | `patchMessageClassDocument` | `IMessageClassChanges` | `mc:messageClass` |

**What a patch changes.** A field left `undefined` is not changed. The fields
of `IDomainChanges` (with `IDomainFixedValue.high`), `IDataElementChanges`,
`ITableTypeChanges`, `IFunctionGroupChanges`, `IPackageChanges` and
`IMessageClassChanges` are declared
`?: T | undefined` (since 45.5.0), so under `exactOptionalPropertyTypes` a value
that may be absent is passed as it is: an absent key and a key holding
`undefined` mean the same. Any other
value, `''` included, is written (`''` as `<x/>`, the form SAP answers for an
empty value). Every byte outside the written ranges comes back as it was read:
attribute order, quoting, entities, whitespace, and the attributes and elements
the library does not know. An element is found by its path from the root, never
by the first element of that name — a domain's output length, a package
reference's description, a table type's value helps are never written in place
of the field the caller named. The patch writes SAP's form of a typed value: a
6-digit length or decimals (`000010`), a 2-digit label length (`06`),
`true` / `false`, a 4-digit fixed-value position (`0001`). Choosing the value —
defaults, upper-casing, label lengths — is the caller's.

**The description** is written on the root element's `adtcore:description`, and
added there when the read carries none (a freshly created, not yet activated
domain, data element or table type reads back without it). It is **passed as
given**: no truncation and no check of its length, and SAP's answer reaches
the caller as it is. Measured on premise and on the cloud alike (2026-11-11),
for a description ten characters over the limit:

| Type | Limit | SAP's answer |
|---|---|---|
| Domain, data element, table type, package | 60 | `400 ExceptionInvalidData`, T100 `SWB_TOOL` `018` "The description is too long. Maximum length: 60 characters" (subtype `src_prop_decr_too_long`); nothing stored |
| Function group | 40 (`adtcore:descriptionTextLimit="40"`) | `400`, T100 `FUNC_ADT` `103` "Description of <group> longer than 40 characters."; nothing stored |
| Message class | 60 | accepted; SAP stores the first 60 characters |

**A reference changed by name.** `valueTable` (domain) and `superPackage`
(package) name another object. On a change the element's attributes are replaced
by a single `adtcore:name`, so nothing of the old target stays; SAP resolves the
name and its read-back carries its own `adtcore:uri` and `adtcore:type` (measured
on premise and on the cloud, 2026-11-11).

**What a patch answers.** `{ ok: true, document }`, or `{ ok: false, refusal }`
and no document — all or nothing, so a half-patched document cannot be written.
A refusal is returned, never thrown: its cause is SAP's document.

| `refusal.kind` | When |
|---|---|
| `not-a-document` | The read is empty, blank, not XML or not well-formed — the empty `200` ADT answers for an object that is not ready yet — or one the patch cannot edit safely: more than one root, or text or CDATA outside it; a DOCTYPE or any other markup declaration anywhere; an `&` that starts neither a predefined entity nor a character reference to an XML Char; a `<` in an attribute value; `]]>` in text; a character that is not an XML Char; a comment holding `--`. A leading BOM is accepted and kept. The check guards the splice; it is not a full XML 1.0 validator |
| `not-this-type` | The root is another element (`refusal.root`) |
| `element-missing` | The first field, in the changes type's declaration order, whose element is not in the document (`refusal.field`, `refusal.path`) |

With no field given the input comes back unchanged, after the same checks.

#### Domain — `IDomainChanges`

| Field | Type | Written to |
|---|---|---|
| `description` | `string` | root `adtcore:description` |
| `dataType` | `string` | `doma:content/doma:typeInformation/doma:datatype` |
| `length` | `number` | `doma:content/doma:typeInformation/doma:length` (6 digits; the output length is not touched) |
| `decimals` | `number` | `doma:content/doma:typeInformation/doma:decimals` (6 digits) |
| `conversionExit` | `string` | `doma:content/doma:outputInformation/doma:conversionExit` |
| `signExists` | `boolean` | `doma:content/doma:outputInformation/doma:signExists` |
| `lowercase` | `boolean` | `doma:content/doma:outputInformation/doma:lowercase` |
| `valueTable` | `string` | `doma:content/doma:valueInformation/doma:valueTableRef`, by name |
| `fixedValues` | `ReadonlyArray<IDomainFixedValue>` (`{ low, high?, text }`) | `doma:content/doma:valueInformation/doma:fixValues`, replaced whole: one `doma:fixValue` per entry (`doma:position` 1-based, 4 digits; `<doma:high/>` without `high`); `[]` gives `<doma:fixValues/>` |

#### Data element — `IDataElementChanges`

| Field | Type | Written to |
|---|---|---|
| `description` | `string` | root `adtcore:description` |
| `typeKind` | `IDataElementConfig['typeKind']` | `dtel:dataElement/dtel:typeKind` |
| `typeName` | `string` | `dtel:dataElement/dtel:typeName` |
| `dataType` | `string` | `dtel:dataElement/dtel:dataType` |
| `length`, `decimals` | `number` | `dtel:dataElement/dtel:dataTypeLength`, `dtel:dataTypeDecimals` (6 digits) |
| `shortLabel`, `mediumLabel`, `longLabel`, `headingLabel` | `string` | `dtel:shortFieldLabel`, `dtel:mediumFieldLabel`, `dtel:longFieldLabel`, `dtel:headingFieldLabel` |
| `shortLength`, `mediumLength`, `longLength`, `headingLength` | `number` | `dtel:shortFieldLength`, … (2 digits; never derived from the label) |
| `searchHelp`, `searchHelpParameter`, `setGetParameter` | `string` | `dtel:searchHelp`, `dtel:searchHelpParameter`, `dtel:setGetParameter` |

The `*MaxLength` elements are SAP's and are not written.

#### Table type — `ITableTypeChanges`

| Field | Type | Written to |
|---|---|---|
| `description` | `string` | root `adtcore:description` |
| `rowTypeKind`, `rowTypeName` | `string` | `ttyp:rowType/ttyp:typeKind`, `ttyp:rowType/ttyp:typeName` |
| `dataType` | `string` | `ttyp:rowType/ttyp:builtInType/ttyp:dataType` |
| `length`, `decimals` | `number` | `ttyp:rowType/ttyp:builtInType/ttyp:length`, `…/ttyp:decimals` (6 digits) |
| `accessType` | `string` | `ttyp:accessType` |
| `keyDefinition`, `keyKind` | `string` | `ttyp:primaryKey/ttyp:definition`, `ttyp:primaryKey/ttyp:kind` |

#### Function group — `IFunctionGroupChanges`, message class — `IMessageClassChanges`

`description` alone, on the root (`group:abapFunctionGroup`, `mc:messageClass`).
A message class's messages are written back as read.

#### Package — `IPackageChanges`

| Field | Type | Written to |
|---|---|---|
| `description`, `responsible`, `masterSystem` | `string` | root `adtcore:description`, `adtcore:responsible`, `adtcore:masterSystem` |
| `packageType` | `string` | `pak:attributes` `@pak:packageType` |
| `recordChanges` | `boolean` | `pak:attributes` `@pak:recordChanges` |
| `superPackage` | `string` | `pak:superPackage`, by name |
| `softwareComponent` | `string` | `pak:transport/pak:softwareComponent` `@pak:name` |
| `transportLayer` | `string` | `pak:transport/pak:transportLayer` `@pak:name` |

### What `activate()` answers, and who judges it

`activate()` is `POST /sap/bc/adt/activation?method=activate&preauditRequested=…`
with one `adtcore:objectReference` (a function group sends two: the group and
its `FUGR/I` main program). `/sap/bc/adt/activation` answers **HTTP 200 whether
or not it activated**, so the verdict is in the body, and this package does not
read it: the answer comes back as it came, and turning it into a failure is the
`analyse` you pass. `analyseActivation` (a strategy of your own) is
the shipped reading:

```typescript
import { analyseActivation } from './readings'; // your own strategies

const answer = await client
  .getClass()
  .activate({ className: 'ZCL_X' }, { headers, analyse: analyseActivation });
if (!answer.ok) {
  const failure = answer.getError();
  failure.messages; // what SAP said
  failure.stillInactive; // what SAP listed as still inactive: { uri, type, name, parentUri? }
}
```

Its table, and the measurements behind each row by release, are in
[`ERRATA.md`](ERRATA.md) ("An activation answered with `200` that activated
nothing"): `ioc:inactiveObjects` and a document that does not state the
activation are **not activated**; an empty body is activated; a `msg type="E"`
is a refusal with its messages.

**`preauditRequested`.** Every single-object activation — `activate` of every
handler and `getClass().activateTestClasses` — takes
`options.preauditRequested` and sends it; absent, `true`. On SAP_BASIS 751 a
class answered `preauditRequested=true` with `ioc:inactiveObjects` and
activated nothing, and the same reference with `false` activated it. Sending
that second request is the caller's: no member takes a second step.

```typescript
const first = await client.getClass().activate(config, { headers, analyse: analyseActivation });
// The failure is analyseActivation's, or the library's own when no answer came
// back (48.0.0: the union): narrow before reading its fields.
const failure = first.ok ? undefined : first.getError();
if (failure && 'stillInactive' in failure && failure.stillInactive.length > 0) {
  // The objects SAP listed may include ones you did not name: choose what to send.
  await client.getClass().activate(config, {
    headers,
    preauditRequested: false,
    analyse: analyseActivation,
  });
}
```

**The read after a silent checklist is the caller's** (49.0.0). `chkl:messages`
with `activationExecuted="false"` and no message answers both a re-activation
that had nothing to do and an activation that left a function group inactive
(S/4HANA 2025): the document alone cannot tell them apart. The member sends
the activation alone, one request, and calls `analyse` with the verdict and
the answer. When `readUnstatedActivation` (a strategy of your own) answers `silent`,
the caller reads `getUtils().getInactiveObjects()` (over `wireItself`, the
answer as it came) and hands it to `analyseActivation` as its third
parameter, `context.activation` (`IAdtAnalyseContext` of
`@mcp-abap-adt/interfaces-adt`): `named`, the uris the activation request sent
(`buildObjectUri` of each object; a function group names its `source/main`
too), and `inactiveObjects`, the answer. `analyseActivation` judges by it: a
named object still listed (by `uri` or `parentUri`) is not activated; none is
nothing to activate. A read that fails makes the verdict the read's failure
("the activation's outcome could not be decided"), carrying its response. The
recipe, and what 48.0.0 did, are in [MIGRATION-49.md](MIGRATION-49.md).

**And after a checklist with no verdict and warnings alone** (45.5.2,
fr0ster/mcp-abap-adt#360). `chkl:messages` with no `activationExecuted` and
only `W`/`I`/`S` messages answered, on SAP_BASIS 7.52, a program SAP
activated: SAP sets the attribute only once its activation run starts.
`readUnstatedActivation` answers `unstated` for it, and the caller reads the
inactive list after it too, the same way. A read that fails here leaves the
starting verdict as it was and the refusal's response, if any, is
`inactiveObjects`. `analyseActivation`
(the strategies' 0.23.1) judges it like the silent checklist, SAP's warnings
kept beside its sentence; with no readable list the outcome is not decided.

A lock held by another session is an HTTP 403 (`User … is currently editing …`)
and surfaces as a failure with its response, never as a body to inspect.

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
pair you choose. Two pure functions over the error are exported:

- `extractSupportedAccept(error)` — the list SAP writes into its `406` body,
  `Accepted content types: …` (often empty; measured on an on-premise system).
  It reads no header and no other text.
- `extractSupportedContentType(error)` — the types a `415` names (its headers
  and body; unchanged).

```typescript
import { extractSupportedAccept } from '@mcp-abap-adt/adt-clients';

const first = await cls.check(config, undefined, { headers: CHECK_RUN });
if (!first.ok && first.getError().response?.status === 406) {
  const accepted = extractSupportedAccept(first.getError());
  if (accepted.length > 0) {
    await cls.check(config, undefined, {
      headers: { ...CHECK_RUN, accept: accepted.join(', ') },
    });
  }
}
```

What you learn is yours to keep: nothing in this package stores it.

A read still takes an optional `accept` (`IReadOptions`); a member taking
`options.headers` sends the pair you give. Reading a source without a version
(the state right after a create) is `read(config, undefined)`.

### AdtUtils (Object Metadata/Source)

`AdtUtils.readObjectMetadata` and `AdtUtils.readObjectSource` take the codes of
the ADT type tables whose request they send (`AdtMetadataReadCode`,
`AdtSourceReadCode`, since 38.0.0): a friendly name (`'view'`), a bare type
(`'DDLS'`) or a code outside the set does not compile, and from a caller
outside the type system is refused before any request. A function module's
group is required (`readObjectSource('FUGR/FF', 'Z_MY_FM', 'ZMY_GROUP')`).

`readObjectMetadata` sends `options.version` and `readObjectSource` its
`version` (`active`, `inactive` or `workingArea`) as `?version=<value>`, as
every handler's `readMetadata` and `read` do
(since 40.0.0; README, "Name the version you mean"); without one it sends no
version. `TTYP/DA` is asked for `application/vnd.sap.adt.tabletype.v1+xml`,
the Accept of `getTableType().readMetadata()` (since 40.0.0: the
`tabletypes.v2/v1, blues.v1` list it sent before was refused `406` on
premise).

```typescript
import type {
  AdtMetadataReadCode,
  AdtSourceReadCode,
} from '@mcp-abap-adt/adt-clients';

const utils = client.getUtils();
const metadataType: AdtMetadataReadCode = 'DDLS/DF';
const sourceType: AdtSourceReadCode = 'DDLS/DF';

const metadata = await utils.readObjectMetadata(metadataType, 'ZOK_I_CDS_TEST');
const source = await utils.readObjectSource(
  sourceType,
  'ZOK_I_CDS_TEST',
  undefined,
  'active',
);

// Every member answers a contract. Reading the result without asking which
// half you hold does not compile.
if (source.ok) {
  source.getResult().value;   // the document, with the shipped reading
} else {
  source.getError().origin;   // 'connection' | 'refusal'
}
```

On a legacy system (`AdtUtilsLegacy` of `@mcp-abap-adt/adt-clients-legacy`) `readObjectMetadata` refuses (answered, not thrown) for
`domain`, `dataelement`, `structure`, `table`, `tabletype` and `package`, and
`readObjectSource` for `structure`, `table` and `tabletype` — any alias, any
case. For the domain, data element, structure, table and package families 7.40
SP04 was measured not to serve the endpoint (`404`); table types are only absent
from its discovery — not advertised, not measured — and refused until measured.
The other types send the handler's own request.

### What every member answers with

`IAdtResponse` is a discriminated union — a result **or** a failure:

| | on success | on failure |
|---|---|---|
| `answer.ok` | `true` | `false` |
| `answer.getResult()` | the member's result contract | `undefined` |
| `answer.getError()` | `undefined` | `IAdtError` |

`IAdtError` always carries `origin` and `message`; `code`, `adtType`,
`namespace`, `response` and `request` are filled in as far as the error strategy
could. `request` is the `{ method, url }` that was sent. On a connection that
`AdtClient`, `AdtRuntimeClient`, `AdtExecutor`, `AdtUtils`, `AbapDebugger` or
`AmdpDebugger` (the two debuggers since 49.1.1) was given, it is filled on a status the connection refused and,
since 49.1.1, on a non-`2xx` status it resolved instead. A handler built
directly over a raw connection, and `AdtAbapGitClient` (deliberately), trace
nothing: their `IAdtError` failures carry no `request` from the trace. A batch
part SAP refused inside its envelope carries its own request (since 49.1.1)
whatever connection the batch wraps, with or without a client. A connection
failure also carries `connectionCause` (a listed network code, `EPIPE` among them since 45.4.0) and `rfc` (the RFC SDK's fields) when
the thrown value named them (README, "A connection failure names its cause by
code" and "A connection failure carries what the RFC SDK said"). Since 45.4.0
an answer also says what the connection said about the SAP session:
`sessionError` on a connection failure (one of `ADT_SESSION_ERROR`, from the
thrown value's own `code`), and `sessionLost` on a failure and on
`getResult()` beside `value` (the request the answer answers was answered with
the session replaced; connection 23.0.0). Each answer carries the facts of the
one request it answers — a chain's success the mark of its last request, a
batch part the envelope's, activation's read after a silent checklist only
when it fails. An `analyse` of your own that answers its own verdict carries
the fields itself (`{ ...verdict, … }`); the library never rewrites it, and
when the verdict and the answer come from different requests it carries the
mark of the request whose facts it states (README, "An answer says what the
connection said about the SAP session"). `origin` is the part to act on, and there are two — both describing the
server, because that is the only thing this contract is a verdict about:

| origin | what happened | remedy |
|---|---|---|
| `connection` | no usable answer — unreachable, expired session, endpoint absent | reauthenticate, or check reachability |
| `refusal` | SAP answered about this object and said no | ask something else |

**A reading that cannot read is neither.** Every default is the document as it
arrived, so nothing this package ships parses an answer on its way to you. A
reading you inject — your own, or one (a strategy of your own) — that
throws is a failure of the reading, not the server refusing, so it surfaces as
itself, outside the classification. Calling that `origin: 'parse'` (as 17.0.0
did) told a caller to go and look at a system that had answered them correctly.

**What throws, and what answers.** A cause on SAP's side — a status, a refusal
in a body, an answer missing what you expected — comes back through the
strategies, never as a throw and never rewrapped in an error that drops the
response. A throw is reserved for causes inside this library: an argument you
did not give that the request cannot be built without (a where-used type no
address exists for, an ATC run over no objects), or a bug.

There is no `cause`. What a library threw inside itself is not part of what a
consumer reads; what the server said is, and that is `message` and `response`.

On a legacy system (`@mcp-abap-adt/adt-clients-legacy`) `getSqlQuery` and `getTableContents` answer a refusal
without a request (`origin: 'refusal'`, `UNSUPPORTED_OPERATION`) — the endpoint
is not there.

**`getSqlQuery` sends `row_number` as given, and none when none is given.**
`rowNumber` carries the caller's bound exactly, `0` included; without one the
URL carries no `rowNumber` and SAP's own bound applies: 100 records, measured on
the BTP ABAP environment (2026-11-27). There SAP refused `0`, a negative number
and 2147483647 with `400` ("If UP TO or OFFSET is used, … cannot be
specified"); 2147483646 was the largest accepted. Until 48.0.0 a missing or `0`
bound was sent as 100.

**`getTableContents` sends `max_rows` as given, and none when none is given.**
`/datapreview/ddic` gets `rowNumber` exactly as given; without one the URL
carries none, and SAP answered 101 records (its 100 and one more) and ignored
`0` the same way (BTP ABAP environment, 2026-11-27). Until 48.0.0 a missing or
`0` bound was sent as 100.

**`getAllTypes` sends `maxItemCount` as given, and none when none is given.**
It answers what SAP answers for that count: without one 100 of 375 object types
(`0` and `-1` the same), 999 to 2147483647 all 375, 2147483648 refused `400`
(BTP ABAP environment, 2026-11-27). A caller that wants every type passes a
count, e.g. 2147483647. Until 48.0.0 a missing one was sent as 999.

**`getSqlQuery` sends a line longer than 255 characters wrapped.** The
freestyle preview (`/datapreview/freestyle`) keeps the first 255 characters of
each line of the statement and drops the rest without a word (measured on
premise): a string literal crossing the mark is refused as "longer than 255
characters", and a condition past it is silently lost — the query answers rows
you did not ask for. So a line whose code is longer than 255 characters as
written is broken at the last run of blanks (replaced by one line break) or
comma within 255 characters, never inside a `'…'` or `` `…` `` literal, never
inside a `"` comment, never before a `*` or a comment. A token with no such point within 255
characters goes whole on a line of its own, as it is: that line is longer than
255, and SAP's answer is yours. A line of up to 255 characters is not broken (a
length is counted in UTF-16 code units, as ABAP counts characters: a character
outside the BMP, such as an emoji, counts two).

**Every line break is sent as `lineBreak`, CRLF by default** — the ones the
wrap inserts and yours (LF, CR or CRLF), wherever they stand, inside a literal
too. `params.lineBreak` is `'crlf'` or `'lf'` (`SqlLineBreak`); not given is
`'crlf'`. CRLF is the default because SAP_BASIS 751 ends a line of the
statement only at CRLF: a statement broken with LF is one line there, refused
as "Maximum number of character exceeds 255 in line 1" (mcp-abap-adt#363).
Newer releases replace CRLF and CR by LF and split at LF
(`CL_ADT_REST_PLAIN_TEXT_HANDLER`), so they treat CR, LF and CRLF alike and
CRLF ends a line on every release. Only
line breaks and where whitespace stands change: a statement with no line break
whose line fits is sent as given, and nothing is refused by the library: a
literal longer than 255 characters, or a `"` inside a literal, is sent as it is
and SAP's answer is yours. `getTableContents` (`/datapreview/ddic`, which reads
a long line whole, measured) sends its statement as given.

### The reading is injected once

A member's result type is a type parameter of its contract, and what fills it in
is a strategy — `(answer: IAdtWireResponse) => T` — given to the implementation
when it is built:

```typescript
import { classDocuments, rawDocument } from '@mcp-abap-adt/adt-clients';

// The shipped reading. Each member answers what it always answered.
client.getClass();

// Your own, for every member of this implementation.
const parsed = client.getClass({
  ...classDocuments,
  source: (answer) => myParser(String(answer.data)),
});
```

One set per object type is exported, named after it — `classDocuments`,
`transportDocuments`, `packageDocuments`, `utilDocuments` and the rest — beside
the interface each satisfies (`IClassResults`, …, from
`@mcp-abap-adt/interfaces-adt` since 38.0.0). **Every default answers the
document as it arrived**, or nothing where ADT answers nothing. The three
building blocks are `rawDocument` (the body as it arrived), `nothing` (for a
member ADT answers with nothing worth reading) and `wireItself` (the whole
exchange: status, headers, body).

The readings — the transport tree, the version feed, search hits, a unit-test
run id, the ATC and profiler views, the abapGit list — are strategies in
your own strategies, and you put the
ones you want into the set:

```typescript
import { classDocuments } from '@mcp-abap-adt/adt-clients';
import { objectVersions } from './readings'; // your own strategies

const classes = client.getClass({ ...classDocuments, versions: objectVersions });
```

The runtime client and the executor work the same way: `getProfiler(results)`,
`getAtc(results)`, `getClassExecutor(results)` and the rest take a set, and each
call builds a fresh implementation — a cached one kept the first caller's
readings for everyone after.

**A set covers every member that makes a request.** `utilDocuments` is the
largest, at twenty slots — one for each member of `AdtUtils` that reaches ADT.
The three that reach nothing (`modifyWhereUsedScope`, `supportsSourceCode`,
`getObjectSourceUri`) have no slot, because a strategy reads an answer and they
have none.

**Chosen once, not per call.** That fits how these consumers work: a backup tool
wants documents whole for everything it touches, a script wants two fields from
every read, an MCP server picks by what its model is about to do — and none of
them changes its mind between `create` and `read` of the same object. So there
are no `parse` parameters, no `readWith`, and no second member differing only in
how far it read.

**What a reading produces is not a contract type.** `ISearchResult`,
`ITransportTree`, `IObjectVersion`, `IRepositoryNodeContents` and their
neighbours live (a strategy of your own), beside the readings that
build them — inject your own reading and it is your shape that comes back, so a
contract naming one would be describing an implementation.

**The other axis is `analyse`, and it is per call**, because whether an answer is
a failure can depend on what you are doing:

```typescript
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';

await client.getClass().read({ className: 'ZCL_X' }, 'active', {
  analyse: (verdict, answer) =>
    verdict === ADT_NO_FAILURE && String(answer?.data ?? '') === ''
      ? { origin: 'refusal', message: 'ZCL_X does not exist' }
      : verdict,
});
```

The failure question is asked first, always: a reading is never handed a refusal
to make a value out of. **No error strategy ships from this package, and no
member supplies one of its own.** ADT delivers some refusals inside a `200` —
an activation checklist carrying `<msg type="E">`, a validation carrying
`<SEVERITY>ERROR</SEVERITY>`, a deletion check saying no — and nothing below
the contract can tell those from a success. Which of them your application
should treat as a failure depends on your system and what you are about to do,
so the `analyse` is yours to write (this repository's tests hold
`analyseActivation`, `analyseDeletion`, `analysePublication`,
`analyseUnitTestStart`, …). Until 23.0.0 ten members
applied a verdict of their own when you passed none; each now hands on what you
gave it, or nothing.

Omit `analyse` and you still get a failure when the transport itself failed,
carrying the response and the request it arrived on. Pass `nothingIsARefusal`
and you do not even get that: every exchange that produced an answer comes back
as a success carrying it, so a `403` and its document are yours to read.

```typescript
import { nothingIsARefusal, wireItself } from '@mcp-abap-adt/adt-clients';

const cls = client.getClass({ ...classDocuments, source: wireItself });
const answer = await cls.read(config, 'active', { analyse: nothingIsARefusal });
if (answer.ok) {
  const exchange = answer.getResult().value; // status, headers, body
}
```

A request that never completed is still a failure — there is no answer to read,
and a success built from none would be a lie.

### Service bindings: publishing is the editing

A service binding is not edited the way a class is. It is created once, and
after that it is **published** and **unpublished** — and that is what its ADT
lock is for.

Measured from Eclipse (ADT 3.60.3), publishing looks like this:

```
POST …/bindings/zac_srvb01?_action=LOCK&accessMode=MODIFY   200   stateful
POST …/businessservices/odatav4/publishjobs                 200   stateless, ~133 s
…
POST …/bindings/zac_srvb01?_action=UNLOCK&lockHandle=6B35…  200   "Closing editor"
```

Unpublishing is the same, against `…/unpublishjobs`.

**The lock is yours to take and yours to give back.** `update()` does not take
it for you:

```typescript
import {
  analysePublication,
  analysePublicationLock,
} from './readings'; // your own strategies

const bindings = client.getServiceBinding();

// analysePublicationLock: a 403 (an editor holds the binding) is no failure —
// the job does not need our lock, and the handle then comes back as ''.
const locked = await bindings.lock(
  { bindingName: 'ZAC_SRVB01' },
  { analyse: analysePublicationLock },
);
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;

try {
  const answer = await bindings.update(
    {
      bindingName: 'ZAC_SRVB01',
      desiredPublicationState: 'published',
      serviceType: 'odatav4',
    },
    // ~133 seconds on the systems measured, both directions. The 120s default
    // is under that, so a caller that does not raise it will be told the
    // request timed out while the job goes on to finish.
    // analysePublication (a strategy of your own) reads the job's
    // <SEVERITY> into a failure; without it the document is the answer.
    { headers, timeout: 300_000, analyse: analysePublication },
  );
  if (!answer.ok) throw new Error(answer.getError().message);
} finally {
  if (lockHandle) await bindings.unlock({ bindingName: 'ZAC_SRVB01' }, lockHandle);
}
```

A binding just created has no active version, and publishing it answers `200`
with *"Service Binding … does not exist"*: `activate()` it first. See
[ERRATA.md](ERRATA.md#a-service-binding-is-locked-to-publish-it).

Why the library does not do that for you: **how long a lock is held is a
policy**, and it is not one policy. Eclipse holds a binding's lock for as long
as an editor is open — across several publishes, if that is what the person
does — and releases it when the editor closes. A script holds one for a single
call. The connection is usually shared by everything a consumer is doing, so a
library that locked and unlocked around its own operation would be choosing for
every other user of that session.

**What it costs to skip it.** A binding whose lock was never released refuses
its own delete with `You are already editing ZAC_SRVB01`, and any later
`_action=LOCK` — another session, another process, the same user — is answered
`403 ExceptionResourceNoAccess: User … is currently editing`. A session recycle
does not clear it; only the unlock does.

**`serviceType` is required — and since `@mcp-abap-adt/interfaces@37.0.0` the
compiler says so.** `update` takes `IServiceBindingPublicationConfig`, which
requires the binding, the state and the protocol; the write capability atoms
take a config as given rather than flattening it to `Partial`, so the demand
travels to a caller holding the binding through `IAdtUpdatable` and not only to
one holding the class. Before that it was a runtime throw before the wire, which
is a requirement stated where the caller cannot see it.

**The service name and version are not taken at all.** The job is posted with no
query string, to a body naming the target by type and name — captured from
Eclipse, both directions — so there is nowhere for a service name or version to
go. `serviceType` selects the endpoint,
`odatav2` or `odatav4`, and a caller holding a binding knows it from the
variant (`ODATA_V4_UI` → `odatav4`).

This member used to read the binding first and fill all three in from its own
document. That read made one member two requests, which is what this release
exists to stop — and the state check it also did is the server's answer anyway:
an invalid transition comes back as `SEVERITY` in the job's document. To decide
beforehand, read the binding yourself and look at `srvb:allowedAction`.

**`desiredPublicationState: 'unchanged'` is refused.** A binding's `update` *is*
its publication, so there is no request that changes nothing — do not call it.
The value stays legitimate on a binding's *config*, where it says a create
should not publish.

**Nothing here waits.** The job answers its own verdict — `<SEVERITY>OK` with a
`<SHORT_TEXT>` — inside a `200`. Pass an `analysePublication` of your own
in the `update` options and a refused publish
comes back as the failure half; pass nothing and it comes back as the document,
yours to read. Until 23.0.0 the member applied that reading itself. It takes about two minutes of server time on the
systems measured; that is the operation, not a timeout to tune. If you want to
watch the result settle, read the service group yourself:

```typescript
const group = await bindings.getServiceGroup({
  objectname: 'ZAC_SRVB01',
  serviceType: 'odatav4',
  servicename: 'ZAC_SRVD01',
  serviceversion: '0001',
});
```

That is a read of the OData service group — its URL prefix, its collections,
its deployment state — which carries `published` among them. It is not a
job-status endpoint, and polling it is the consumer's to write.

**What `getServiceBinding()` answers: `AdtServiceBinding`** (the class since
38.0.0; the composition `IServiceBindingContract` from 27.0.0 to 37.x). The
lifecycle atoms — create, read, metadata, update (the publication), delete and
its check, validate, check, activate, transport, lock — and the binding's two
reads beyond them, `getServiceBindingTypes()` (the catalogue of binding types
the system offers) and `getServiceGroup(params)`, both atoms of
`@mcp-abap-adt/interfaces-adt` 13.2.0, and on premise its version history
(`getVersions`, `getVersionSource`, since 49.2.0; see "Object version
history"). That is every method the class has, and
a compile-time check keeps each of them declared by an interfaces-adt atom. Each is one request; the lifecycle atoms and the
two reads are measured on premise and on the cloud, the version members on
premise only.

Gone in 27.0.0, with what to call instead:
- `generateServiceBinding(params)` sent the very request `getServiceGroup` sends
  — a `GET` of the service group — and generated nothing. Call
  `getServiceGroup({ objectname, serviceType, servicename, serviceversion,
  srvdname })`.
- `classifyServiceBinding(params)` sent a `GET` to `/businessservices/release`,
  answered `405` on premise and on the cloud. No measured request replaces it.
- `getService()`, the deprecated alias: call `getServiceBinding()`.

### Message class (MSAG) and its messages

Message classes and their individual messages are two separate handlers.
`getMessageClass()` manages the class shell (name, description, package,
`masterLanguage`); `getMessageClassMessage()` addresses a single message. A
message has no write endpoint of its own: it is a row of its class's document.
Since 48.0.0 its members are one request each — `lockMessage`,
`lockClassForMessage`, `update` (the `PUT` of the class document, the message
upserted or, with `removeMessage: true`, removed) and `unlockMessages`, beside
`read` and `readMetadata` — and the write's sequence is the caller's (the recipe
is in [MIGRATION-48.md](MIGRATION-48.md#a-message-class-message-is-four-members)).
Message classes are **not activated**, and the handler carries no `activate()`
or `check()` at all.

`getMessageClass().updateMetadata()` is one `PUT` of the document you pass in
`options.source`, under your `options.lockHandle`. Until 23.0.0 it read the
class itself and patched `config.description` into it; now you read it
(`readMetadata`), change what you mean to change, and pass the whole document.

```typescript
import { analyseMessageClassMessage } from './readings'; // your own strategies

// Create the class, then add/edit/remove messages on it.
await client.getMessageClass().create({
  name: 'ZMY_MSG',
  description: 'My messages',
  packageName: 'ZMY_PKG',
}, { headers });

// Add or change a message: the class document read, both locks taken, one PUT,
// both released (the 403 fallbacks and the cleanup on every way out of
// MIGRATION-48.md left out here).
const message = client.getMessageClassMessage();
const address = { className: 'ZMY_MSG', msgno: '001' };
const read = await client.getMessageClass().readMetadata({ name: 'ZMY_MSG' }, { version: 'workingArea' });
const messageLock = await message.lockMessage(address);
const classLock = await message.lockClassForMessage(address);
if (read.ok && messageLock.ok && classLock.ok) {
  // Fields not named round-trip unchanged from the document.
  await message.update(
    { ...address, msgtext: 'Order &1 not found', selfExplanatory: true },
    {
      headers,
      classDocument: String(read.getResult().value),
      classLockHandle: classLock.getResult().value,
      messageLockHandle: messageLock.getResult().value,
    },
  );
  await client.getMessageClass().unlock({ name: 'ZMY_MSG' }, classLock.getResult().value);
}
await message.unlockMessages(address);

// Read one message. The answer is the class's document — there is no resource
// for a single message. analyseMessageClassMessage (your own verdict)
// turns a message number the class does not carry — and an answer that is no
// message class document at all — into a failure; without it, the class
// answering is a success whether or not the message is there.
const msg = await client.getMessageClassMessage().read(
  { className: 'ZMY_MSG', msgno: '001' },
  undefined,
  { analyse: analyseMessageClassMessage('001') },
);
if (msg.ok) console.log(msg.getResult().value);   // the class document

// Remove a single message: the same sequence, with
// `message.update({ ...address, removeMessage: true }, …)`. Then delete the class.
await client.getMessageClass().delete({ name: 'ZMY_MSG' }, { headers });
```

### Object version history

A handler whose object **has** version history exposes `getVersions(config)` (list it)
and `getVersionSource(contentUri)` (fetch one version's source) — except a domain and a
data element, whose history is a list only (`getVersions` alone, below). Identity is
passed per call, like the other handler methods.

Since 12.0.0 a handler whose object has none carries neither method — `getPackage()`, `getMessageClass()`,
`getAuthorizationField()`, `getFeatureToggle()`, `getRequest()`
and the unit-test handlers. The call does not compile, rather than throwing at runtime.

A type whose history only one release table lists carries the two methods
behind that table's gate: the call compiles on a client of that variant only.
Since 49.2.0 a program include (`getInclude()`), a function group
(`getFunctionGroup()`) and a service binding (`getServiceBinding()`) are
versionable **on premise** — `ADT_TYPES_ONPREM` of interfaces-adt 34.5.0 lists
`versions` for `PROG/I`, `FUGR/F` and `SRVB/SVB`, the cloud table does not
(not measured there) — so they compile on `AdtClientOnPrem` (`createAdtClient(…,
{ variant: 'onprem' })`) and not on the cloud client or the default modern one.
Measured on premise (SAP_BASIS 816, 2026-12-14):

| handler | feed | a version's content |
|---|---|---|
| `getInclude()` | `/sap/bc/adt/programs/includes/{name}/source/main/versions` | `text/plain` |
| `getFunctionGroup()` | `/sap/bc/adt/functions/groups/{name}/source/main/versions` (`…/{name}/versions` is `404`) | `text/plain`, the function pool's main program |
| `getServiceBinding()` | `/sap/bc/adt/businessservices/bindings/{name}/versions` | `application/json`: `formatVersion`, `header`, `bindingType`, `bindingTypeCategory`, `services` |

On SAP_BASIS 7.40 the include and the function group have the same history:
`ADT_TYPES_BASIS_740` of interfaces-adt 34.7.0 lists `versions` for `PROG/I`
and `FUGR/F` (measured on 7.40 SP04, 2026-12-14: the same two feeds answer
`200`, a version's content `200 text/plain`), so the two members compile on
`AdtClient<'basis740'>` as well; `@mcp-abap-adt/adt-clients-legacy` 0.14.0
serves them. The service binding stays on premise only.

A class enhancement's includes (`<enhancement name padded with "=" to 30>E`
and `…EIMP`) read through `getInclude()`'s versions: their `/source/main` is
refused (`500`, `SADT_RESOURCE 028`), their feed answers, with the active
version.

Their result sets require the two slots: `AdtIncludeResults`,
`AdtFunctionGroupResults` and `AdtServiceResults` (exported) are
interfaces-adt's `IIncludeResults`, `IFunctionGroupResults` and
`IServiceResults` with `versions` and `versionSource` required. A set built by
spreading the shipped `<x>Documents` names them already; a set written out in
full adds them (`rawDocument`, or a strategy of its own).

A domain (`getDomain()`) and a data element (`getDataElement()`) have a version
**list** on premise, since 49.3.0, and nothing more: `getVersions` alone
(`IAdtVersionListable`), no `getVersionSource`. `ADT_TYPES_ONPREM` of
interfaces-adt 34.6.0 lists `versionList` for `DOMA/DD` and `DTEL/DE`, the
cloud table does not (not measured there), so the call compiles on
`AdtClientOnPrem` only. Measured on premise (SAP_BASIS 816, 2026-12-14): the
feed hangs off the object, as a binding's does, and each entry names a
`contentUri` that SAP refuses with `403 ExceptionActionNotSupported`
("Request version for DTEL is not supported", `BLUE_SDK_MSGS 041`) for every
`Accept` and every revision tried — so the package offers no member to send it.

| handler | feed | an entry's content |
|---|---|---|
| `getDomain()` | `/sap/bc/adt/ddic/domains/{name}/versions` | refused `403` |
| `getDataElement()` | `/sap/bc/adt/ddic/dataelements/{name}/versions` | refused `403` |

Their result sets require the one slot: `AdtDomainResults` and
`AdtDataElementResults` (exported) are interfaces-adt's `IDomainResults` and
`IDataElementResults` with `versions` required; `domainDocuments` and
`dataElementDocuments` name it (`rawDocument`). `objectVersions` reads either
feed into entries, as for any other type.

Each handler asks for the version history at the address ADT itself links as
`rel=versions` on the object. For DDL sources, access controls and table types
that is `<object>/versions`; for a function include
`<include>/source/main/versions`. Before the object-address registry these
four asked elsewhere and got `404 No suitable resource found`.

`getVersions` answers the Atom feed and `getVersionSource` the source, each as
it arrived, through the `versions` and `versionSource` slots of the result set.
`objectVersions` (a strategy of your own) reads the feed into
`IObjectVersion[]`:

```typescript
import { classDocuments } from '@mcp-abap-adt/adt-clients';
import { objectVersions } from './readings'; // your own strategies

const classes = client.getClass({ ...classDocuments, versions: objectVersions });

const listed = await classes.getVersions({ className: 'ZCL_MY_CLASS' });
if (!listed.ok) throw new Error(listed.getError().message);

const versions = listed.getResult().value;   // IObjectVersion[]
for (const v of versions) {
  console.log(`${v.versionId} by ${v.author ?? '?'} at ${v.updatedAt ?? '?'}`);
}

// Fetch the source of a specific version via its opaque contentUri.
if (versions.length > 0) {
  const src = await classes.getVersionSource(versions[0].contentUri);
  if (src.ok) console.log(src.getResult().value);
}
```

A type that *does* have version history, on a system where the resource is not
available, answers what the transport said — a `404` or `406` failure with its
response. Until 23.0.0 the member threw `UNSUPPORTED_OPERATION` in its place,
which is a verdict about the system this package had no business making. If you
want it named, say so per call:

```typescript
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import { analyseUnsupportedStatus } from './readings'; // your own strategies

const listed = await classes.getVersions(
  { className: 'ZCL_MY_CLASS' },
  { analyse: analyseUnsupportedStatus([404, 406], 'version history') },
);
if (!listed.ok) {
  if (listed.getError().code === AdtObjectErrorCodes.UNSUPPORTED_OPERATION) {
    // this system does not answer the versions resource
  }
}
```

### AdtUtils (Search)

`search(criteria, options?)` is one `GET
/sap/bc/adt/repository/informationsystem/search?operation=quickSearch&query=…&maxResults=…`
(`maxResults` exactly as given, `0` included, and none when not given: SAP's
own bound then applies — 200 hits, measured on the BTP ABAP environment
2026-11-27, where `maxResults=0` answered 200 too), `Accept: application/xml`, with
`&objectType=<name>` when `criteria.objectType` is given. The default `search`
slot answers the `adtcore:objectReferences` document as it came;
`utilSearchHits` (a strategy of your own) reads it into hits.

**The filter is a search name of the variant** (39.0.0,
`IAdtSearchObjectsParamsOf<V>` of interfaces-adt). The quick search reads
`objectType` against the release's object types list
(`GET /repository/informationsystem/objecttypes`), measured 2026-10-29:

| Filter | S/4HANA 2025 and ABAP cloud | SAP_BASIS 7.40 SP04 |
|---|---|---|
| a main type: `DEVC`, `CLAS`, `TABL`, … | the list's item: `DEVC/K`; `TABL` both table kinds | selects, for the eleven of `ADT_SEARCH_TYPES_BASIS_740` |
| an alias: `STRU`, `DTAB`, `REPO`, `INCL`, `FUNC`, `BADI` | its one code: `STRU` only `TABL/DS` | `FUNC` selects function modules; the others answer no hits |
| a group: `ABAP_TEST_COCKPIT`, … (about fifty) | its members | — (no list) |
| a code, `ENHO/XHH` | as its main type, other first hits under `maxResults` — does not compile | as its main type — does not compile |
| an unknown name | `400` — does not compile | no hits — does not compile |

`ADT_SEARCH_TYPES_ONPREM` (385 names) and `ADT_SEARCH_TYPES_CLOUD` (372) are
the recorded lists, each name with the code it selects or `group: true`;
`ADT_SEARCH_TYPES_BASIS_740` holds the eleven names measured to select on
7.40. A main type comes from the table entry:

```typescript
import { ADT_TYPES_ONPREM } from '@mcp-abap-adt/interfaces-adt';

const hits = await client.getUtils().search({
  query: 'Z*',
  objectType: ADT_TYPES_ONPREM.package.codes['DEVC/K'].main, // 'DEVC'
  maxResults: 50,
});
```

A subtype without an alias (`ENHO/XHH`) cannot be searched alone: search its
main type and keep the hits of the code you want. On a legacy system
(`AdtUtilsLegacy` of `@mcp-abap-adt/adt-clients-legacy`) a name outside
`ADT_SEARCH_TYPES_BASIS_740` is refused without a request.

### AdtUtils (Group activation and deletion)

`activateObjectsGroup`, `checkDeletionGroup` and `deleteObjectsGroup` take
interfaces-adt's typed references, `IAdtCodedReference<C>[]`, `C` the codes
of the client's variant whose API lists the operation (`AdtActivationCode<V>`,
`AdtDeletionCheckCode<V>`, `AdtDeletionCode<V>` — equal, per variant, to
interfaces-adt's `AdtGroupActivationCode<V>`, `AdtGroupDeletionCheckCode<V>`
and `AdtGroupDeletionCode<V>`; since 39.0.0 `AdtUtils<T, V>` is an
`IAdtTypedGroupLifecycle<…, V>`). A group activation also takes `DEVC/K` on
the modern variants, and the group activation and deletion take `VIEW/DV`, a
DDIC database view no factory serves, addressed under
`/sap/bc/adt/ddic/views`. Each reference names its ADT type code (`CLAS/OC`,
`PROG/P`, `PROG/I`, `DDLS/DF`, …). Two kinds also need the object that owns
them: `FUGR/FF` (a function module) and `FUGR/I` (a function include) need
`parentName`, the function group — a reference without it does not compile
(39.0.0).

A reference **without a type**, with a type this library has no address for, or
a module or include without its group, **throws before any request**. It used
to be sent anyway:
- a missing type was guessed from the name (`ZCL_…` → class, anything else →
  program);
- an unknown type built `/sap/bc/adt/<type>/<name>`, an address that exists
  nowhere and that SAP answers with its complaint inside a `200`.

```typescript
await utils.activateObjectsGroup([
  { name: 'ZCL_MY_CLASS', type: 'CLAS/OC' },
  { name: 'Z_MY_FM', type: 'FUGR/FF', parentName: 'Z_MY_GROUP' },
], undefined, { headers });
```

**A part of an object: SAP's own reference.** A class's include, section or
method has no by-name reference: this library builds no address for it. Both group activations take it as the
system listed it, among by-name references, in the order given
(`IAdtListedReference`, since 50.2.0):

```typescript
// `entry` is one entry of the system's own worklist, read by your code just
// before: getUtils().getInactiveObjects(), its document read by your reading.
await utils.activateObjects([
  { name: 'ZCL_MY_CLASS', type: 'CLAS/OC' },
  { listed: { uri: entry.uri, type: entry.type, name: entry.name } },
], undefined, { headers });
```

- The three values are sent as they are, escaped; nothing is built, matched or
  looked up, and no second request is made. So the reference must come from the
  worklist answer your code read itself, never from a value an end consumer
  supplies: let them name the object, and pick the entry yourself.
- `parentUri`, which the worklist gives, is not taken. Measured on premise
  (2026-12-30): with it on a program's `PROG/PX` beside its `PROG/P`, SAP
  activated the text elements alone, left the source inactive and still
  answered `activationExecuted="true"`; without it both were activated.
- Read the worklist, not the preaudit's `ioc:inactiveObjects`: for a function
  group that list named only the group and its main program (measured on
  premise).
- Not measured on SAP_BASIS 7.40.

**Two members, one endpoint each.** `activateObjectsGroup` posts to
`/sap/bc/adt/activation/runs` and answers `202` with the run id in `Location`;
`activateObjects(objects, preauditRequested = false, options)` posts the same
body to `/sap/bc/adt/activation` and answers in its body (`chkl:messages`,
`ioc:inactiveObjects`, or nothing), read through the `objectActivation` slot
and judged like a single-object activation (`analyseActivation`, the one read
after a silent checklist). Which endpoint a system offers is in its discovery:
SAP_BASIS 751 and 7.40 SP04 do not list `/activation/runs`, S/4HANA 2025 and
ABAP cloud do. Reading it and choosing the member is yours — no member reads
discovery, and a `404` from `/activation/runs` is that call's answer, never
retried elsewhere:

```typescript
import {
  ACTIVATION_RUNS_COLLECTION,
  analyseActivation,
  utilDiscoveryCollections,
} from './readings'; // your own strategies
import { utilDocuments } from '@mcp-abap-adt/adt-clients';

const utils = client.getUtils({
  ...utilDocuments,
  discovery: utilDiscoveryCollections,
});
const discovery = await utils.discovery();
if (!discovery.ok || discovery.getResult().value.size === 0) {
  throw new Error('discovery could not be read: the activation endpoint is not decided');
}
const objects = [
  { name: 'ZCL_MY_CLASS', type: 'CLAS/OC' },
  { name: 'Z_MY_FM', type: 'FUGR/FF', parentName: 'Z_MY_GROUP' },
] as const;
if (discovery.getResult().value.has(ACTIVATION_RUNS_COLLECTION)) {
  // The run sequence: activateObjectsGroup, getActivationRun, getActivationResults.
  await utils.activateObjectsGroup([...objects], undefined, { headers });
} else {
  await utils.activateObjects([...objects], undefined, { headers, analyse: analyseActivation });
}
```

**After a run's results.** The run sequence is yours, so the read after a
silent checklist is too: when `getActivationResults` answers `chkl:messages`
with `activationExecuted="false"` and no message, or with no
`activationExecuted` and only `W`/`I`/`S` messages, read `getInactiveObjects()`
once and judge with `stillInactiveAmong(<the uris of the run's references>,
<that answer>)` (a strategy of your own) — the judgement
`analyseActivation` makes on the synchronous paths. The run's uris are
`buildObjectUri(name, type, parentName)` of each reference you started it
with; a non-empty answer is not activated, an empty one nothing to activate,
and `null` (no `2xx` list) leaves the outcome undecided.

On a legacy system (`@mcp-abap-adt/adt-clients-legacy`) `activateObjects` is the
group activation; `activateObjectsGroup` refuses without a request, because
7.40 does not list `/activation/runs`. `checkDeletionGroup` and
`deleteObjectsGroup` refuse without a request: 7.40 has no `/deletion/*`.

### AdtUtils (Object properties)

`getObjectProperties(objectUri, options?)` is one GET to
`/sap/bc/adt/repository/informationsystem/objectproperties/values?uri={objectUri}`,
the uri sent URL-encoded, `Accept:
application/vnd.sap.adt.repository.objproperties.result.v1+xml`. It answers the
`opr:objectProperties` document: an `opr:object` with the object's `name`,
`type`, `text` and `package`, then one `opr:property` per facet (`APPL`,
`PACKAGE`, …). The default `objectProperties` slot answers that document as it
came; `options.analyse` is the error strategy.

A transaction is named by its workbench uri; `/sap/bc/adt/transactions/{name}`
is refused with `422` (measured on premise, SAP_BASIS 816).

```typescript
const answer = await client
  .getUtils()
  .getObjectProperties('/sap/bc/adt/vit/wb/object_type/trant/object_name/SE38');
if (answer.ok) {
  answer.getResult().value; // <opr:objectProperties …><opr:object type="TRAN/T" name="SE38" …/>…
}
```

On a legacy system (`AdtClientLegacy` of `@mcp-abap-adt/adt-clients-legacy`) the endpoint is absent and the member
answers a refusal (`UNSUPPORTED_OPERATION`) without a request.

### AdtUtils (Object outline)

`getObjectOutline(objectType, objectName, options?)` is one GET of the
object's `<object uri>/objectstructure`, `Accept:
application/vnd.sap.adt.objectstructure.v2+xml` — the structure Eclipse's
Outline view reads. `objectType` is one of the kinds SAP serves an outline for
(`AdtOutlineCode`): `CLAS/OC`, `INTF/OI`, `PROG/P`, `PROG/I` and `FUGR/F`
(measured on premise and on ABAP cloud, 2026-11-04; the program and the include
on premise only — the cloud has none). A function module, a structure, a
service definition and a class's local includes answer `404`; a program, an
include and a function group answer `406` to any other Accept.
`options.version` is sent as `version` (it changes only the answer's
`xml:base`), `options.accept` replaces the Accept.

The answer is nested `abapsource:objectStructureElement`s — each with its
`adtcore:type`, `adtcore:name`, visibility where SAP gives one, and
`atom:link`s to where it is defined and implemented. For a class and an
interface each link names a position, `<include>#start=l,c;end=l,c` (lines from
1, columns from 0, `end` exclusive); a program's links name their target, a
function group's a source URI. No element carries a signature.

Its answer goes through the result set's `objectOutline` slot (`rawDocument` in
`utilDocuments`, so the document as it came by default); a reading of your own for
the slot (`objectOutline` in this repository's tests, `readObjectOutline` the
same over a document) gives the tree.

```typescript
import { readObjectOutline } from './readings'; // your own strategies

const answer = await client.getUtils().getObjectOutline('CLAS/OC', 'ZCL_X');
if (answer.ok) {
  const { root } = readObjectOutline(answer.getResult().value);
  root?.children.map((c) => [c.name, c.visibility, c.links[0]?.start]);
}
```

### AdtUtils (Navigation target)

`getNavigationTarget(uri, options?)` is one `POST /sap/bc/adt/navigation/target`
with `uri` as the query value, encoded once, and no body unless `options.source`
is given; `options.filter` and
`options.fullname` (the discovery template's other parameters) are sent only
when given, `options.accept` replaces the default `application/xml`. Given an
outline's name fragment — `<include>/source/main#type=PROG%2FPU;name=…`, as
`getObjectOutline` links a program's or a function group's element — SAP
answers an `adtcore:objectReference` whose `uri` is `<include>#start=l,c`: the
line of the element's statement and the column of its name (measured on
premise and on ABAP cloud, 2026-11-28). The end is not given.

`options.source` (interfaces-adt 34.1.0) is the source the navigation starts
in: it is sent exactly as given as the body, `Content-Type: text/plain;
charset=utf-8`, still one stateless request. SAP's handler reads the body as the
editor's source and navigates from the cursor in it, so a local class's link,
sent with the source of the include its link names, answers its
`CLASS … DEFINITION` statement; without a body it answered its
`CLASS … IMPLEMENTATION` where both share an include (measured on premise,
2026-11-29). An event is not a target either way (ERRATA, "Navigation on an
event").

A function group's local method's definition link is refused (`400`,
`uriMappingError`, EU/061) on ABAP cloud and on premise; a one-include
program's (on premise) answers a start. The start may lie in
another include of the same object than the one the link names: on premise a
function group's local method, linked into its class-definition include,
answered its start in the implementation include. Independent navigations
share one
`AdtBatchConnection('communication')` envelope on both, each part answered as
alone.

Its answer goes through the result set's `navigationTarget` slot (`rawDocument`
in `utilDocuments`); a reading of your own for the
slot (`navigationTarget` in this repository's tests, `readNavigationTarget` the
same over a document) gives the target.

```typescript
import { readNavigationTarget } from './readings'; // your own strategies

const answer = await client
  .getUtils()
  .getNavigationTarget('/sap/bc/adt/programs/programs/zprog/source/main#type=PROG%2FPU;name=F');
if (answer.ok) {
  readNavigationTarget(answer.getResult().value); // { include, start: { line, column } }
}
```

### AdtUtils (Element info)

Two members, one GET each, both with `Accept:
application/vnd.sap.adt.elementinfo+xml` — the only one SAP answers (`406` to
`application/xml`, `application/json` and any other; measured on premise and on
ABAP cloud, 2026-11-05). `options.accept` replaces it.

- `getStructureElementInfo(structureName, options?)` —
  `GET /sap/bc/adt/ddic/elementinfo?path=<structure>`: every component of the
  structure in order, flat. An include or an append is an element named
  `.include` / `.append` with `ddicIncludeName` (the included structure) and
  that structure's source URI; each field inside one carries
  `ddicIsPartOfInclude` and `ddicIncludeHierarchyLevel`, a nested include too.
  A named include (`_x : include s`) is an `.include` as well — its group name
  is not stated. An append made by `extend type` is listed as `.append`, with
  its fields.
- `getServiceDefinitionElementInfo(serviceDefinitionName, options?)` —
  `GET /sap/bc/adt/ddic/srvd/elementinfo?path=<service definition>`: one
  element per exposed entity, with the entity's name as its DDL source writes
  it, its DDL source URI and an `alias` entry when the `expose` has an `as`
  (none without); not in source order. An extension's entities are listed too,
  and the extension is linked.

A name that does not exist answers `200` with an element info that names
nothing. Both answer the document as it came (`IUtilResults` has no slot for
them); `readStructureElementInfo` / `structureElementInfo` and
`readServiceDefinitionElementInfo` / `serviceDefinitionElementInfo` in this
repository's tests read it.

```typescript
import { readStructureElementInfo } from './readings'; // your own strategies

const answer = await client.getUtils().getStructureElementInfo('/DMO/S_TRAVELX');
if (answer.ok) {
  const { includes } = readStructureElementInfo(answer.getResult().value);
  includes.map((c) => [c.name, c.includeName, c.partOfInclude]);
}
```

On a legacy system (`AdtClientLegacy`) both are refused without a request: the
7.40 discovery lists neither endpoint.

### AdtUtils (Where-used)

Where-used is two requests, and both are yours:

1) `getWhereUsedScope` fetches the scope XML (available object types + default selections).
2) `getWhereUsed` executes the search with that scope (the server's default selection if scope is omitted).

`modifyWhereUsedScope` edits the scope XML locally — no ADT call.

Both take `IGetWhereUsedParams<AdtWhereUsedCode<V>>`: every code of the
variant but a function include (`FUGR/I`, whose group where-used has no field
for — a function module is named `GROUP|FM`) and a class's text elements
(`CLAS/OCX`), and `VIEW/DV` (39.0.0; `AdtUtils<T, V>` is an
`IAdtTypedWhereUsed<…, V>`). A message of a message class (`MSAG/NN`) is
taken since 49.4.3 (interfaces-adt ^34.8.0), named `CLASS|NNN` (below).

See `docs/architecture/ARCHITECTURE.md` for the architectural overview.

```typescript
import { utilDocuments } from '@mcp-abap-adt/adt-clients';
import { utilWhereUsedReferences } from './readings'; // your own strategies

const utils = client.getUtils({
  ...utilDocuments,
  whereUsed: utilWhereUsedReferences,
});

const scope = await utils.getWhereUsedScope({
  object_name: 'ZMY_TABLE',
  object_type: 'TABL/DT',
}, { headers });
if (!scope.ok) throw new Error(scope.getError().message);

// Only structures/tables — not the dozens of other referencing types. SAP
// applies the selection server-side, so it never searches the unwanted ones.
const scopeXml = utils.modifyWhereUsedScope(String(scope.getResult().value), {
  enableOnly: ['TABL/DS', 'TABL/DT'],   // or disable: ['CLAS/OC'], or enableAll: true
});

const result = await utils.getWhereUsed({
  object_name: 'ZMY_TABLE',
  object_type: 'TABL/DT',
  scopeXml,
}, { headers });
if (result.ok) {
  const found = result.getResult().value;
  console.log(`Found ${found.totalReferences} references`);
  // Every reference the document holds, package nodes included (`kind`,
  // since the strategies' 0.28.0): keep `object` for the places of use alone.
  for (const ref of found.references.filter((r) => r.kind === 'object')) {
    console.log(`${ref.name} (${ref.type ?? ref.unknownType}) in ${ref.packageName}`);
  }
}
```

`getWhereUsedList`, which joined the scope and the search and filtered on the
client when a system had no `/usageReferences/scope` (some S/4 releases answer
it with `404`), left in 19.0.0: what to do on such a system is a decision about
your system, not a fallback hidden in here. Without `utilWhereUsedReferences`,
`getWhereUsed` answers the document.

On a legacy system (`@mcp-abap-adt/adt-clients-legacy`) `getWhereUsed` and `getWhereUsedScope` refuse without a
request: measured on 7.40 SP04 over RFC, `usageReferences` answers `404`. 7.40
serves where-used only through RIS (`fullnamemapping` → `metadata` →
`whereused?RIS_REQUEST_TYPE=WHERE_USED_LAZY`), another endpoint family this
library does not implement.

**`object_type`** is a code of the ADT type tables (`CLAS/OC`, `BDEF/BDO`,
`VIEW/DV`, …; `AdtWhereUsedCode<V>`), exactly as the tables spell it — since
38.0.0 no friendly name (`class`, `table`, …) and no other spelling is taken.
A function module is named `GROUP|FM_NAME`; a function include (`FUGR/I`) is
not taken, because the parameters have no field for its group. A message of a
message class (`MSAG/NN`, 49.4.3) is named the same way, `CLASS|NUMBER`
(`{ object_name: 'FE|752', object_type: 'MSAG/NN' }`), and asked about at the
address ADT gives it in the class's document,
`/sap/bc/adt/messageclass/fe/messages/752`: the class lower-cased, the number
in three digits — only a one- or two-character number of digits alone is
padded to three (`ZMC|1` is `…/zmc/messages/001`, `ZMC|75` is `…/075`),
because SAP answers `messages/1` with no references at all. The name is split
at its first `|`: the class before it, the number everything after, otherwise
sent as given, URL-encoded (`%`, a space, `#`, `?` and a further `|` included) — `FE|1000`, `FE|A`, `FE|0752` and
`FE|752|001` (number `752|001`) go to SAP, which answers for them itself
(since 49.4.4; 49.4.3 threw them). Only a name with no `|`, no class or no
number (`FE`, `|752`, `FE|`) is thrown before any request: no address can be
built for it. Where-used is the only member
that addresses a message alone; activation and deletion still refuse it, as a
row of its class. Every other code's address is built by the same
`buildObjectUri` each family's activation is checked against — a message's by
`MESSAGE_CLASS.message` (`src/endpoints/objects.ts`), which `buildObjectUri`
refuses — and a code it cannot address is thrown before any request, because
the argument is what is wrong, not anything the server said.

## AdtRuntimeClient

`AdtRuntimeClient` exposes all runtime operations through domain object factories. Each factory takes a result set, builds a fresh implementation on every call, and returns it — nothing is cached, so one caller's readings never become another's. Every default answers the document as it arrived; the readings are (a strategy of your own). Every member takes `analyse` in its options.

```typescript
import { AdtRuntimeClient } from '@mcp-abap-adt/adt-clients';

const runtime = new AdtRuntimeClient(connection, logger);
```

### Profiler Traces

Since 13.0.0 the profiler **reads**; configuring a measurement belongs to the
executors. The two never share a vocabulary: scheduling yields a *request id*,
reading takes a *trace id*.

```typescript
import { profilerDocuments } from '@mcp-abap-adt/adt-clients';
import {
  compareRecordedAt,
  profilerDbAccesses,
  profilerHitList,
  profilerStatements,
  profilerTraceEntries,
} from './readings'; // your own strategies

const profiler = runtime.getProfiler({
  ...profilerDocuments,
  list: profilerTraceEntries,
  hitlist: profilerHitList,
  statements: profilerStatements,
  dbAccesses: profilerDbAccesses,
});

// What traces exist.
const listed = await profiler.list({ user: 'SOMEONE' });
if (!listed.ok) throw new Error(listed.getError().message);
const traces = listed.getResult().value;   // IAbapTraceEntry[]
// Not `a.recordedAt > b.recordedAt`: that compares ISO timestamps as text and
// gets the answer wrong across UTC offsets. See the note below.
// The guard is not decoration: an empty feed is normal — nothing profiled yet —
// and `reduce` with no initial value throws `TypeError` on `[]`.
const newest = traces.length
  ? traces.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b))
  : undefined;
if (!newest) return;

// What is inside one. The result is what that view's strategy makes of it.
const hitList = await profiler.read(newest.id, 'hitlist', {
  withSystemEvents: false,
});
const statements = await profiler.read(newest.id, 'statements');
const dbAccesses = await profiler.read(newest.id, 'dbAccesses');

if (hitList.ok && dbAccesses.ok) {
  console.log(
    hitList.getResult().value.entries.length,
    dbAccesses.getResult().value.accesses[0]?.accessTime?.total,
  );
}

// And take it back out when done — since 15.0.0.
await profiler.delete(newest.id);
```

**A reading throws on a missing required field** (the strategies' 0.29.0): a
trace entry or a view row that lacks a field its result type requires — an
entry's `id`, a row's `index`, a timing's `time` — throws
`traces: <field> is missing`, and the throw surfaces from `list` or `read` as
itself, not as a failure. What is measured of these fields, and what is not,
is in [ERRATA.md](ERRATA.md#a-trace-document-that-lacks-a-field-its-reading-requires).

Configuring and scheduling live on the executors:

```typescript
import { AdtExecutor, classExecutorDocuments } from '@mcp-abap-adt/adt-clients';
import {
  traceSchedulingProfilerId,
  traceSchedulingRequests,
  traceSchedulingTypes,
} from './readings'; // your own strategies

const classExecutor = new AdtExecutor(connection, logger).getClassExecutor({
  ...classExecutorDocuments,
  types: traceSchedulingTypes,
  requests: traceSchedulingRequests,
  scheduled: traceSchedulingProfilerId,
});

const objectTypes = await classExecutor.listObjectTypes();   // ITraceCatalogueItem[]
const processTypes = await classExecutor.listProcessTypes();
const scheduled = await classExecutor.listRequests();        // ITraceRequestEntry[]

// The request id is in `Location` and nowhere else — the default reading,
// which reads the body, answers ''.
const requestId = await classExecutor.scheduleTrace({ headers,
  description: 'CI trace run',
  sqlTrace: true,
  maxTimeForTracing: 1800,
});
```

Contract notes:
- `read()` refuses a view this family does not have — at compile time, not with
  a 404. The three are `hitlist`, `statements` and `dbAccesses`. A JavaScript
  caller who reaches it anyway gets a throw before any request goes out: it is
  their mistake, not a verdict about a server nobody asked.
- **A consumer who needs the document read differently implements `IProfiler`**,
  which is generic in what its views answer. `readWith(parse, …)` sat beside
  `read()` until 31.0.0 — the same endpoint under a second name, differing only
  in who read the body — and went with every other member of that shape.
- **The readings do not validate.** Judging SAP's own documents is not a
  reading's job; the server is the authority on its responses, and where a check
  is needed ADT has an endpoint (`getInclude().validate()`). A body the
  `profiler*` readings do not recognise yields empty rather than an exception.
  Searching and filtering belong to the server too.
- **A run does not promise a trace.** SAP writes it asynchronously, so when
  `runWithProfiler` returns there may be no trace, there may never be one, and
  you may legitimately read it a week later. To find the one your run produced,
  note the ids before running and look for a new one — see
  `src/__tests__/helpers/traceHelpers.ts`.
- **Position in the feed is not age.** A feed's first entries have been measured
  minutes old while its last were eight days older, so "the first id in the
  document" is a trace chosen at random. Compare `recordedAt`.
- `scheduleTrace()` answers what SAP sent; the answer carries the request id, and
  `traceSchedulingProfilerId` reads it. Keep it: reading the created parameters
  resource back gives `200` with an empty body.
- `grossTime` and `traceEventNetTime` are `{ time, percentage }` since 14.0.0,
  measured from a raw capture. The **unit of `time` is not named** — the wire
  gives a figure and no unit; `percentage` is of the trace total, which is what
  makes a row comparable without knowing it.
- A trace entry carries more than an id: `system`, `client`, `host`, `size`,
  `runtime` and its three parts, `isAggregated`, `amdpFileSize`. `client` is a
  **string**, because `010` is not `10`.
- Comparing `recordedAt` as a **string** is wrong: `09:00:00Z` is later than
  `10:00:00+02:00` and sorts lower as text. Compare the instants, as
  `compareRecordedAt` in this repository's tests does, beside the reading that produces the field.
  There is no `latestTraceId()` since 15.0.0 — it lived on the concrete class
  where `getProfiler()` never exposed it, so no consumer could call it:

  ```typescript
  const listed = await profiler.list();
  const traces = listed.ok ? listed.getResult().value : [];
  // `latestTraceId()` answered `undefined` on an empty feed. Keep that: an
  // empty feed is normal, and `reduce` with no initial value throws on `[]`.
  const newest = traces.length
    ? traces.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b))
    : undefined;
  ```
- **`delete(traceId)` takes an id or a full URI**, so the `uri` from `list()`
  can go straight back. What a missing id does is **not measured**: a caller who
  must tolerate one reads `ok`, or passes an `analyse` that says what it means.

### Cross-Trace Analysis

```typescript
const crossTrace = runtime.getCrossTrace();

const list = await crossTrace.list();
const trace = await crossTrace.getById(traceId);
const records = await crossTrace.getRecords(traceId);
const content = await crossTrace.getRecordContent(traceId, recordNumber);
const activations = await crossTrace.getActivations();
```

### ST05 Performance Traces

```typescript
const st05 = runtime.getSt05Trace();

const state = await st05.getState();
const directory = await st05.getDirectory();
```

### Application Log

```typescript
const appLog = runtime.getApplicationLog();

const logObject = await appLog.getObject('Z_MY_LOG');
const logSource = await appLog.getSource('Z_MY_LOG');
```

`getObject` asks for `application/vnd.sap.adt.blues.v1+xml` and answers the
object's document; `getSource` asks for `application/json` and answers the
object's subobjects as JSON. Until 36.0.1 both asked for `application/xml`,
which SAP refuses `406`.

### ATC check runs

`runtime.getAtc()` makes one request per member. An ATC run is three requests —
the check variant, a worklist for it, the run — and since 19.0.0 they are three
members you call in the order you want: `resolveCheckVariant()`,
`createWorklist(checkVariant)`, `startRun(worklistId, target, options)`. Then
`getRunStatus(runId)` and `getFindings(worklistId)`. A check run is not
created, locked, activated or versioned, and the returned handler's type says
so.

Objects are named by kind, not by URI: the client builds the URI. The kinds are
`class`, `interface`, `function_group`, `package`, `ddl_source`, `table`,
`behavior_definition`, `program`, `program_include`, `function_include` and
`class_include` (`interfaces-adt` 12.0.0). Each was confirmed by a run submitted
at the URI this client builds whose *finished* worklist then listed the object.
A run being accepted proves nothing, since a URI that cannot exist is answered
`201` too.

**An include is checked as the object that owns it.** Measured on an on-premise
and a cloud system:
- a program include lists its main program in the worklist;
- a function include lists its function group;
- a class include lists its class.

The findings are not limited to the include you sent. Measured on premise: a
run over one include of a program reported findings in another include of that
program and on the program itself, and none in the include sent. A finding's
`location` says where it is. Each include kind is
addressed by what owns it, so its reference carries the owner. A function
include is found only under its group, not under `/programs/includes/`. A
program and a program include exist on premise only, since ABAP Cloud holds
neither.

```typescript
await atc.startRun(worklistId, {
  objects: [
    { objectType: 'program', objectName: 'Z_MY_REPORT' },
    { objectType: 'program_include', objectName: 'Z_MY_REPORT_TOP' },
    { objectType: 'function_include', objectName: 'LZ_MY_GROUPTOP', functionGroup: 'Z_MY_GROUP' },
    { objectType: 'class_include', objectName: 'ZCL_MY_CLASS', includeKind: 'testclasses' },
  ],
});
```

A system's nominated check variant may not run. On one on-premise system it
answered `TOOL_FAILURE` "ATC check run aborted, due to missing prerequisites",
while `DEFAULT` ran. In that case pass a variant to `createWorklist` yourself.

**Which variants exist: `listCheckVariants(name, { maxItemCount? })`** — one
`GET /atc/variants`, answering a `nameditem:namedItemList`. `name` is a pattern
and it is required, because without it the list is empty rather than complete:
`*` lists every variant, the match ignores case, and a name without `*` matches
exactly (`DEF` does not find `DEFAULT`). `maxItemCount` limits the answer, but
not exactly everywhere — on SAP BTP ABAP Environment a limit of 3 answered 6 —
and the answer's `totalItemCount` counts what came back, not what exists, so a
limited list cannot say it was cut. Measured on SAP_BASIS 758 and 816 and on the
cloud (2026-10-06/10); the variants differ by system (`DEFAULT` exists on
premise, not on the cloud).

```typescript
const variants = await atc.listCheckVariants('*');            // every one
const cloud = await atc.listCheckVariants('abap_cloud*');      // any case
```

Every member answers the document as it arrived — `createWorklist` and
`resolveCheckVariant` included, which answer `IAdtResponse` like the rest since
23.0.0. The readings are (a strategy of your own):

```typescript
import { atcDocuments } from '@mcp-abap-adt/adt-clients';
import {
  atcRunStatus,
  atcStartedRun,
  atcSystemCheckVariant,
  atcWaitingRun,
  atcWorklistId,
} from './readings'; // your own strategies

const atc = runtime.getAtc({
  ...atcDocuments,
  checkVariant: atcSystemCheckVariant,
  worklist: atcWorklistId,
  startedRun: atcStartedRun,
  waitingRun: atcWaitingRun,
  runStatus: atcRunStatus,
});

// The system's variant — or name one yourself (listCheckVariants lists them)
// and skip this request.
const variant = await atc.resolveCheckVariant();
if (!variant.ok || !variant.getResult().value) throw new Error('no check variant');

const worklist = await atc.createWorklist(variant.getResult().value);
if (!worklist.ok || !worklist.getResult().value) throw new Error('no worklist id');
const worklistId = worklist.getResult().value;

// Default: the server answers at once with a run id to poll.
const started = await atc.startRun(worklistId, {
  objects: [
    { objectType: 'class', objectName: 'ZCL_MY_CLASS' },
    { objectType: 'ddl_source', objectName: 'ZI_MY_VIEW' },
  ],
});
```

**Two modes, two shapes.** `wait` is not a timing flag — it changes what the
server answers with, so it decides which slot reads the answer: `startedRun`
(201, an empty body, the run id in `Location`) or `waitingRun` (200,
`<atcworklist:worklistRun>`).

```typescript
// Or have the server hold the request until the checks finish.
const done = await atc.startRun(
  worklistId,
  { objects: [{ objectType: 'class', objectName: 'ZCL_MY_CLASS' }] },
  { wait: true },
);

if (done.ok) console.log(done.getResult().value.findingStats); // "0,0,1"
```

`findingStats` is the server's `FINDING_STATS` triple verbatim, for example
`"0,0,1"`. It is still not parsed into named counts, but the ordering is no
longer a single observation: a worklist with one priority-3 finding read
`"0,0,1"`, and a worklist with one priority-2 finding read `"0,1,0"` (the ABAP Cloud system, 2026-09-08, `ZAC_SHR_ATC_DIRTY` under `ABAP_CLOUD_DEVELOPMENT_DEFAULT`).
Two points fitting `(priority 1, priority 2, priority 3)` and no other ordering
that survives both. Position one has still never been seen non-zero, which is
why this stays a string: `{ errors, warnings, infos }` would name a severity
nobody here has watched the server count.

**Polling under a bound you choose.** There is no `waitForRun` helper, and its
absence is the design: waiting needs a stopping condition for a run that does
not finish, no failed or cancelled run has ever been observed, and a helper
would have to invent one. Whoever knows how long their checks take is the one
who can decide when to give up — and `status` travels beside `isFinished` so
they can report the state they last saw.

```typescript
if (started.ok && started.getResult().value.runId) {
  const { runId } = started.getResult().value;
  const deadline = Date.now() + 5 * 60_000; // yours to choose
  const poll = async () => {
    const answer = await atc.getRunStatus(runId);
    if (!answer.ok) throw new Error(answer.getError().message);
    return answer.getResult().value;
  };

  let status = await poll();
  while (!status.isFinished && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 2_000));
    status = await poll();
  }

  if (!status.isFinished) {
    throw new Error(`ATC run ${runId} still ${status.status} after 5 min`);
  }

  const findings = await atc.getFindings(worklistId);
}
```

`isFinished` is **completion, not success**: it says the run reached an end, not
that the end was a good one. And read the worklist only once a run reports
finished — read earlier it is empty whatever happened, which is
indistinguishable from a run that found nothing.

The worklist lists **every object the run checked**, each with its findings,
empty for the ones that were clean. `getFindings()` answers the worklist
document; no finding model is published, because none has been confirmed
against more than one system.

`maximumVerdicts` (an option of `startRun`) is a **cap on results**, not a page
size. Not given, the run payload carries none, and the cap is SAP's (SAP
accepted such a run on the BTP ABAP environment, 2026-11-27; until 48.0.0 the
library sent 100). Given, it must be a positive integer, and the object set must not be empty —
both thrown before the request, because the argument is what is wrong.

**Nothing here turns a missing value into a verdict.** Until 23.0.0 the chain
threw when an answer lacked what the next step needed (`ATC_NO_CHECK_VARIANT`,
`ATC_NO_WORKLIST_ID`, `ATC_NO_RUN_LOCATION`, `ATC_NO_FINDING_STATS`,
`ATC_RUN_STATUS_MISSING`) — a sentence about SAP's answer raised as if the
library had failed. The readings now answer `''` for what is not there
(`atcSystemCheckVariant`, `atcWorklistId`, a `runId` without `Location`, a
`findingStats` never reported — never `"0,0,0"`), which is why the checks above
look for it before the next step. The outcome to guard against on an
unfamiliar system is a confident zero that reads exactly like a clean check.

**Results that already exist: `listResults(options)` and `getResult(displayId)`**
(42.1.0, `IAtcResultsReadable` of `interfaces-adt` 25.1.0). SAP keeps every
run's result under a Display ID — the server's own runs, a person's in ADT, a
central run. Each member is one `GET`, answered through its slot
(`resultList`, `result`; the document as it came by default).

- `listResults({ createdBy, centralOnly?, ageMin?, ageMax? })` —
  `/atc/results`. `createdBy` is required: a user name, or `*` for every user;
  an empty one is refused before the request, since SAP matches nobody for
  it. `centralOnly: true` sends `centralResult=true`; without it the list
  holds every kind. `ageMin` / `ageMax` are days. Without them SAP applies a
  window of its own, which listed 26 central results on premise one day and
  none the next (2026-11-02, 2026-11-03): state the ages for a list you can
  rely on. Each entry carries its Display ID, title, check variant, run
  series, creation time and counts; no objects.
- `getResult(displayId)` — `/atc/results/{displayId}`: the same `resultList`
  holding one result with its objects and their findings, in the worklist's
  shape. An unknown Display ID is `404`.

```typescript
const list = await atc.listResults({
  createdBy: '*',
  centralOnly: true,
  ageMin: 0,
  ageMax: 30,
});
const one = await atc.getResult('E6AC99B2161F1FE1B5A1E9B68E5CD628');
```

**A stored result in a worklist: `createWorklist()`, `loadResult` and
`getObjectSet`** (50.0.0). The result document answers each finding's
`messageTitle` shortened; a worklist the result is loaded into answers SAP's
full text and the worklist's quick-fix flags. It takes three new members, one
request each, in the order you call them (the example below also calls
`getFindings` to read the worklist and the name of its `ALL` set: four requests):

- `createWorklist()` (no check variant, or `undefined`) — `POST
  /atc/worklists` with no query. A variant given is sent as before.
- `loadResult(worklistId, displayId, { contactPerson? })` — `PUT
  /atc/result/worklist/{worklistId}/{displayId}`, no body. Slot
  `loadedResult`.
- `getObjectSet(worklistId, objectSetName)` — `GET
  /atc/worklists/{worklistId}/{objectSetName}`, one set of the worklist in
  the worklist's shape. Slot `objectSet`.

```typescript
const created = await atc.createWorklist();
if (!created.ok) throw new Error(created.getError().message);
const worklistId = created.getResult().value.trim();

const put = await atc.loadResult(worklistId, displayId);
if (!put.ok) throw new Error(put.getError().message);

const worklist = await atc.getFindings(worklistId);
if (!worklist.ok) throw new Error(worklist.getError().message);

// The name of the set of kind ALL, from the worklist's objectSets. A reading
// of your own, sketched here in plain string code; this package exports none.
const setNameOfKind = (document: string, kind: string): string | undefined =>
  document
    .split('<atcworklist:objectSet ')
    .slice(1)
    .find((entry) => entry.includes(`atcworklist:kind="${kind}"`))
    ?.split('atcworklist:name="')[1]
    ?.split('"')[0];
const allSetName = setNameOfKind(worklist.getResult().value, 'ALL');
if (allSetName === undefined) throw new Error('no ALL set');
const all = await atc.getObjectSet(worklistId, allSetName);
if (!all.ok) throw new Error(all.getError().message);
```

**Whether the worklist holds the result is yours to decide**, and nothing
above decides it. The PUT's `200` proves nothing: SAP answers it for a Display
ID it holds no result for, too. The loaded set (`getFindings`) can leave
objects out; the set of kind `ALL` (`getObjectSet`) holds them. To know that a
set holds the result's findings, match its findings against the result
document's (`getResult`) as a multiset — each finding counted, not only its
kind — on SAP's raw location URI, check id, message id and priority, read as
SAP wrote them. A set that does not match is not the result: keep the result
document's texts.

Measured on SAP_BASIS 816 (2026-12-29):

- The new worklist answers `200`, a bare id and `Location`. Read before the
  load, it holds one set, of kind `ALL`, and no object.
- The PUT answers `200` with an empty body, and the worklist then holds a set
  of kind `IMPORTED_RESULT`, titled with the result's title, and uses it.
  **Its status proves nothing**: a Display ID SAP holds no result for is
  answered `200` too and loads nothing. Read the worklist to know.
- `getFindings` then answers the imported set, which on one result left out
  three of its five objects while saying `objectSetIsComplete="true"`. The
  `ALL` set read by `getObjectSet` answered all five, every finding of the
  result. Its name was all zeros every time. Find it by its kind.
- `contactPerson` narrows the imported set to that person's findings (one who
  owns none loads an empty set, also `200`). The `ALL` set still answers
  them all.
- A set name the worklist does not hold is answered `200` with no object; so
  is a worklist id that does not exist.
- **A worklist cannot be deleted through ADT**: `DELETE /atc/worklists/{id}`
  answers `405`. It is the user's own session data, with no repository object
  and no transport, and SAP removes it seven days after its last read. Every
  read pushes that date forward, `getFindings` included.
- **No part of a worklist can be read on its own**: the narrowest read is one
  object set. SAP's handler reads the path's set name, `usedObjectSet` and
  `includeExemptedFindings`, and nothing else. `timestamp`, an object name or
  type and a priority were answered byte for byte as without them. The
  summary type `application/vnd.sap.atc.worklistsummary.v1+xml` is `406`.
  The URIs of an object (`/atc/objects/…`) and a finding (`/atc/findings/…`)
  in the document are `404`.

### ATC Log

Different resources, same subject: `getAtcLog()` reads the execution log and the
check-failure logs, and takes an execution id rather than a worklist id.

```typescript
const atcLog = runtime.getAtcLog();

const checkFailures = await atcLog.getCheckFailureLogs();
const execLog = await atcLog.getExecutionLog(id);
```

### ATC check catalogue

Since 50.1.0. `getAtcCheckCatalogue()` reads what a check variant is built
from — on premise, measured on SAP_BASIS 816 (2026-12-29). Its own result set,
`IAtcCheckCatalogueResults` (`formTemplate`, `checkDefaults`; both default to
the document as it came, `atcCheckCatalogueDocuments`); `IAtcResults` is
unchanged.

| Member | Request |
|---|---|
| `readFormTemplate()` | `GET /sap/bc/adt/atc/checkvariants/formtemplate`, Accept `application/xml`: every check, its category and its parameters (about 330 KB) |
| `readCheckDefaults(checkName)` | `GET …/formtemplate?test=<checkName>` (encoded), Accept `application/json`: `{ checkName, parameters: [{ name, value }] }` — SAP sends it as `text/plain` |

```typescript
const catalogue = runtime.getAtcCheckCatalogue();
const template = await catalogue.readFormTemplate();
const defaults = await catalogue.readCheckDefaults('CI_ANALYZE_WHERE');
```

### DDIC Activation Graph

```typescript
const graph = await runtime.getDdicActivation().getGraph();
```

### Runtime Dumps

```typescript
const dumps = runtime.getDumps();

// List with optional time-range filter (YYYYMMDDHHMMSS)
const allDumps = await dumps.list({ top: 50 });
const recentDumps = await dumps.list({
  from: '20260401000000',
  to: '20260402235959',
  top: 50,
});

// Filter by user
const userDumps = await dumps.listByUser('DEVELOPER', {
  inlinecount: 'allpages',
  top: 50,
  from: '20260401000000',
  to: '20260402235959',
});

// Read dump by ID
const dumpPayload = await dumps.getById('ABCDEF1234567890');

// Where an include of the dump's stack is in its object's source
const place = await dumps.locateInclude({
  program: 'ZCL_EXAMPLE===================CP',
  include: 'ZCL_EXAMPLE===================CM003',
  line: 12,
});
```

Contract notes:
- `getById()` requires a plain dump ID (not a full URI); one containing `/` is
  thrown before the request.
- Every member answers the ADT payload as it arrived (`runtimeDumpsDocuments`),
  so consumers read it according to their needs.

### Feed Repository

```typescript
import { feedDocuments } from '@mcp-abap-adt/adt-clients';
import { feedDescriptors, feedEntries } from './readings'; // your own strategies

// Documents as they arrived by default; feedDescriptors, feedVariants,
// feedEntries, feedSystemMessages, feedGatewayErrors and feedGatewayErrorDetail
// read them.
const feeds = runtime.getFeeds({
  ...feedDocuments,
  feeds: feedDescriptors,
  entries: feedEntries,
});

const catalog = await feeds.list();         // feed catalog
const variants = await feeds.variants('dumps'); // variants of one feed category
const dumps = await feeds.dumps();          // dumps via Atom feed
const sysMessages = await feeds.systemMessages(); // system messages via feed
const gwErrors = await feeds.gatewayErrors();     // gateway errors via feed
```

`variants` takes a **required** category — the id of a feed from `list()`, such
as `dumps`. Without one `/sap/bc/adt/feeds/variants` answers
`400 ExceptionParameterNotFound`, so the parameterless call earlier versions
allowed could not work. Required since `@mcp-abap-adt/interfaces@26.0.0`.

### System Messages

```typescript
const sysMsgs = runtime.getSystemMessages();

const list = await sysMsgs.list();
```

There is no read of one message: SAP routes `/runtime/systemmessages` alone
(`CL_STSK_ADT_RES_APP->register_resources`), and `getById`, which asked for
`/{id}`, left in 47.0.0. Each message of the list carries its text, id,
creation and author; `feedSystemMessages` reads them.

### Gateway Error Log

```typescript
const gwLog = runtime.getGatewayErrorLog();

const list = await gwLog.list();
// The kind as this system's viewer takes it and the error's OPID — not its
// transaction id. feedGatewayErrors answers both in an entry's `detailUri`
// (and `opid`); the answer is HTML, read by feedGatewayErrorDetail.
const entry = await gwLog.getById(type, opid);
```

## Debugging

The ABAP debugger, the AMDP debugger and memory snapshots are three classes,
exported from `@mcp-abap-adt/adt-clients/runtime` (and the root). Each member
is one request; the contracts are `IAbapDebugger`, `IAmdpDebugger` and
`IMemorySnapshots` in `@mcp-abap-adt/interfaces-adt`. None is handed out by
`AdtRuntimeClient`, because each needs sessions of its own that only the caller
can open. Measured on premise (SAP_BASIS 758 and 816, HTTP and RFC) and on SAP
BTP ABAP Environment; the research behind it is
[`docs/research/debugger-endpoints.md`](../research/debugger-endpoints.md).

### The ABAP debugger

Two stateful sessions: the **listener's**, and **one per debuggee caught**,
opened for the attach. On a system with more than one application server an
attach on the listener's session is refused whenever the debuggee runs
elsewhere, and a session that has attached once cannot attach again — so the
attach names the debuggee's server (`INSTANCE_NAME` in the listener's answer),
which this package sends as the `saplb` header.

```typescript
import { AbapDebugger, AdtExecutor } from '@mcp-abap-adt/adt-clients';
import { analyseDebuggeeEnd } from './readings'; // your own strategies

// terminalId and ideId: 32 upper-case hex characters, kept for the session.
// The mode is stated, never defaulted; see "Identity by mode" below.
const identity = { debuggingMode: 'user', requestUser, terminalId, ideId } as const;

listenerConnection.setSessionType('stateful');
const listener = AbapDebugger.create(listenerConnection, { logger });
// clientId (any kind) is the caller's tag: the server echoes it on every row of
// the answer, placed and refused, and does not keep the request's order, so it
// is what pairs an answer row with the request row that made it.
await listener.setBreakpoints(identity, [
  { kind: 'line', uri: `${sourceUri}#start=12`, clientId: 'loop-line' },
], { headers });

const caught = listener.listen(identity, { holdSeconds: 60 });
// The program runs on a third connection; anything IAdtRunnable will do.
const run = new AdtExecutor(triggerConnection, logger)
  .getClassExecutor()
  .run({ className });
const answer = await caught;          // 200 + empty body: nobody stopped in time
const doc = answer.ok ? String(answer.getResult().value) : '';
const debuggeeId = /<DEBUGGEE_ID>([^<]*)</.exec(doc)?.[1];
const server = /<INSTANCE_NAME>([^<]*)</.exec(doc)?.[1];

debugConnection.setSessionType('stateful');   // a new connection, for this debuggee
const session = AbapDebugger.create(debugConnection, { logger });
await session.attach(identity, debuggeeId!, { server });
await session.getStack();
await session.getChildVariables(['@ROOT'], { headers });
await session.step('stepOver');
await session.stepToLine('stepRunToLine', `${sourceUri}#start=20`);
// The program finishing is answered 500 debuggeeEnded; analyseDebuggeeEnd
// reads it as the step having worked (see ERRATA.md).
await session.step('stepContinue', { analyse: analyseDebuggeeEnd });
await run;
```

- **A listener conflict** is decided by `ideId`: the same `ideId` never
  conflicts. Another one — an Eclipse debugging the same user — refuses the
  newcomer with `409` by default; create it with `{ onConflict: 'takeOver' }`
  to displace it instead. A consumer that wants both constructs two.
- **`stepToLine` takes the line as an argument.** Without it SAP answers 400,
  and on SAP_BASIS 758 also let the program run to its end. `stepJumpToLine`
  moves the debuggee without running what lies between.
- **An exception breakpoint** stops only where a handler exists up the stack,
  and the stack shows the `CATCH` line.
- **The breakpoints answer** is not in the order sent, and a refused
  breakpoint carries neither `id` nor `uri`: match the refusals by content.
  `GET` on the breakpoints is not an operation SAP offers — keep the set you
  sent.
- **`setBreakpoints` replaces what the key holds; it does not add to it.**
  Each request first deletes every external breakpoint under the identity's
  key, and so does a `validationOnly` request, even though it arms nothing.
  Send the whole set in one request, or use `syncBreakpoints` with `partial`
  to replace one object's line breakpoints and keep the others. Measured on
  premise (2026-10-11), SAP_BASIS 816; the server source (SAP_BASIS 816, read
  2026-10-11) deletes all of the key's breakpoints first.
- **`stopListener` deletes the key's breakpoints** in user mode, for the
  request user it names, whether or not a listener was running. Stop the
  listener last. Measured on premise (2026-10-11), SAP_BASIS 816; server
  source, SAP_BASIS 816, read 2026-10-11.
- **One debug session per identity.** In user mode the server binds an
  ABAP session to the first identity that a listen, check, stop or attach used
  on it, so a listener for another request user needs a session of its own.
  An `AbapDebugger` is constructed on one connection with its settings
  (`onConflict`): another identity - another request user, another mode,
  another `ideId` - needs another debug session, that is a new `AbapDebugger`
  on a connection of its own. The library adds no guard.
  Measured on premise (2026-10-11), SAP_BASIS 816; the caching is in the server
  source, SAP_BASIS 816, read 2026-10-11.
- **`clientId` tags a breakpoint of any kind.** The server echoes it on every
  row of the answer - placed and refused - and answers the rows out of the
  request's order, refused first; a line breakpoint is renumbered as well. Pair
  by `clientId`. Measured on premise (2026-10-11), SAP_BASIS 816. There is no
  `skipCount` (removed in `interfaces-adt` 15): the server ignored it on an
  external breakpoint.
- **`terminateDebugger`** ends the debugger's own session, and the answer is a
  plain `500` with no ADT document. The program runs on and returns its
  output, and the session cannot be used afterwards. Pass
  `analyseDebuggerFreed` (a strategy of your own) to take
  that `500` as no failure (`analyseException` lets it stop you); see the
  [errata](ERRATA.md). Measured on premise
  (2026-10-11), SAP_BASIS 816; the session is freed in the server source
  (SAP_BASIS 816, read 2026-10-11).
- **`terminateDebuggee`** answers `500` subtype `terminateDebuggee` on premise
  and `200` on the cloud; `analyseDebuggeeEnd` takes both.
- **Memory at a stop:** `getMemorySizes()` and `createMemorySnapshot()`. The
  snapshot's answer names a file on the application server, not an id.

#### Identity by mode

The identity is a union on `debuggingMode`, which is required:

```typescript
// user: the requests of one user. requestUser is the user whose requests are caught.
const user = { debuggingMode: 'user', requestUser, terminalId, ideId } as const;
// terminal: the requests that carry terminalId. The server reads no requestUser.
const terminal = { debuggingMode: 'terminal', terminalId, ideId } as const;
```

- **`user` mode** sends `requestUser`; **`terminal` mode** sends none, and the
  type refuses one. Deleting a terminal-mode breakpoint is the one place SAP
  wants the parameter anyway: the library sends it empty there (measured on
  premise (2026-10-11), BASIS 816: left out, `400`; empty, `200`).
- **Where SAP GUI shows its terminal id.** In its debugging settings; the
  Windows client keeps one per logon, and a further window or a browser joins
  it. A `terminalId` equal to `ideId` means that IDE's own requests only
  (server source, BASIS 816, read 2026-10-11).
- **A catch in terminal mode needs the ids on the request.** A terminal-mode
  listener catches a request by the terminal id and IDE id the request carries
  in its `SAP-PASSPORT` header, the way the ADT client sends them; a run URL has
  no parameter for them. Give the run the identity's ids and it carries them:

  ```typescript
  await new AdtExecutor(triggerConnection, logger)
    .getClassExecutor()
    .run({ className }, { debuggee: { terminalId, ideId } });
  ```

  Measured on premise (2026-10-12), BASIS 816: a class run with the ids was
  caught by the listener with those ids and by no other, with `terminalId`
  equal to `ideId` or not; without them no terminal-mode listener caught it.
  A program run takes the same option. A request this library does not start
  (SAP GUI, a browser) carries what its own client puts there.
- **The ids do not separate the breakpoints.** Two listeners of one SAP user in
  terminal mode, with other terminal and IDE ids, both listened, and each run
  was caught only by the listener whose ids it carried, but `setBreakpoints`
  under one identity replaced the set the other had armed (measured the same
  day). The server source reads otherwise (below); the measurement stands.

#### Another user

Debugging another user's requests needs nothing beyond `requestUser`: it names
whose requests a breakpoint and a listener catch. The catching user needs the
`S_DEVELOP` authorization with `DEBUG` and `ACTVT` 90 on that user, and SAP
answers `403` otherwise. Measured end to end on premise (2026-10-11), BASIS 816:
the other user's run was caught within about a second, attached, stepped and
finished. Only a request that starts after the breakpoint and the listener are
in place is caught.

#### Replacing, detaching, settings and the listener check

```typescript
// Replace the key's whole set; [] clears it without arming anything.
await listener.syncBreakpoints(identity, {
  scope: 'full',
  breakpoints: [
    { kind: 'line', uri: `${sourceUri}#start=12` },
    { kind: 'exception', exceptionClass },
  ],
});

// Replace the line breakpoints of the main programs these objects map to;
// the other programs' breakpoints and every other kind stay.
await listener.syncBreakpoints(identity, {
  scope: 'partial',
  objects: [classUri],
  breakpoints: [{ kind: 'line', uri: `${classUri}/source/main#start=20` }],
});

// Ask whether another listener holds the user, starting nothing:
// 200 and an empty body when free, 409 when held.
import { readListenerConflict } from '@mcp-abap-adt/adt-clients';
const check = await listener.checkListener(identity);
if (!check.ok) {
  const held = readListenerConflict(check.getError()); // { conflictText, ideUser? } or undefined
}

// Let the debuggee go without ending it.
await session.detachDebugger();
// Release a debuggee that was caught and never attached, at once.
await listener.detachDebugger({ debuggeeId });
// Free the debugger's own session (see below); the program runs on.
await session.terminateDebugger();

// Settings: a field left out keeps its value, false clears.
const settings = await session.setDebuggerSettings({ systemDebugging: true });
```

- **`syncBreakpoints` replaces, and so does `setBreakpoints`.** What
  `syncBreakpoints` adds is the name, `full` with `[]`, and `partial`. Both
  reach every IDE of the same SAP user: the server source keys the set by IDE
  user plus request user (user mode) or plus terminal id (terminal mode), but
  measured on premise (2026-10-12), BASIS 816, an arming under other terminal
  and IDE ids of the same user replaced the set too, in both modes. `partial` takes line
  breakpoints only; a line breakpoint outside the objects' programs comes back
  as a refused row whose message names the wrong kinds (measured on premise
  (2026-10-11), BASIS 816). An object that maps to no program is passed over
  when another maps, and refused alone (measured on premise (2026-10-11),
  BASIS 816).
- **`detachDebugger()` without an id** lets the debugger leave and the program
  run on; a listener standing at the time can catch the same run again at the
  next pass of an armed line. With the id of a caught, unattached debuggee it
  answers `200` and the run goes on at once, not after the hold of about 30 s.
  With the id of a debuggee another session attached it answers `200` and
  leaves that session's attachment alone.
- **`terminateDebuggee` ends the program, `detachDebugger` and
  `terminateDebugger` do not.** `terminateDebugger` also frees the ABAP session
  it ran in, which is why the answer is a plain `500`.
- **`setDebuggerSettings`** answers the settings now in force. `showDataAging`
  is the exception to "left out keeps it": left out, it is off. The first call
  after an attach ignores `systemDebugging: false`, and its answer cannot tell
  that from an applied one.
- **`checkListener` is not a poll.** The authorization check runs first and
  answers `403`.
- **Results.** `AbapDebugger` takes a `settings` strategy beside the others,
  the raw document by default.

#### What ADT cannot do

It cannot attach to a running process or request. A request is enabled for
catching when it starts: a loop already running when the breakpoint and the
listener are armed is never caught (measured on premise (2026-10-11), BASIS 816,
for 45 s). SM50 and SM04 attach a work process through the kernel and open the
debugger in the requester's SAP GUI; no key routes that stop to an ADT listener
(server source, BASIS 816, read 2026-10-11). SM50 in SAP GUI is the human route.

### The AMDP debugger

A protocol of its own. `start` and `getEvents` go on one stateful session;
every command — breakpoints, steps, ending a debuggee, stop — on another, and
is answered with the request it became, not with its outcome: the outcome is
the next event (`ON_BREAK`, `ON_EXECUTION_END`, …).

- **A stop never releases a suspended debuggee** (`hardStop=true` answers 500
  and leaves it suspended). Release it by an empty `syncBreakpoints` and a
  `step(…, 'continue')` to let it finish, or `deleteDebuggee` to cancel it.
- **An interrupted session keeps the user locked** (`DEBUGGEE_CONTEXT_LOCKED_BY_ME`);
  `start(user, { stopExisting: true })` takes it over.
- **A table variable's rows:** `getDataPreview({ sessionId, debuggerId,
  debuggeeId, variableName })` — without `query` the server selects every
  column; with one, the SELECT is yours. The answer is by column.
- On ABAP Cloud an AMDP method needs `AMDP OPTIONS READ-ONLY CLIENT
  INDEPENDENT`, or the class stays inactive and its breakpoints never arm.

### Memory snapshots

`MemorySnapshots` reads what the system lists under `/runtime/memory`: the
list, a snapshot, its overview, ranking list, children and references, and
the same views as a delta between two snapshots (`fromId` → `toId`).

- **A snapshot reaches the list later** than it was written — seconds on
  premise, up to minutes on the cloud. Match it by `fileName` against the
  file `createMemorySnapshot` named.
- **Reading snapshots needs the authorization object `S_MEM_SNAP`.** Without
  it the list is answered `200` and empty, with no error — check the
  authorization before concluding there are none.
- **The ranking list and children take `maxNumberOfObjects`, references
  `maxNumberOfReferences`, as required.** Without them they answer 400.

