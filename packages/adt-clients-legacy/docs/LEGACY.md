# Legacy System Support (SAP_BASIS 7.40)

## Overview

Legacy SAP systems (SAP_BASIS 7.40, measured on 7.40 SP04) lack many ADT endpoints available on modern systems. The package `@mcp-abap-adt/adt-clients-legacy` provides `AdtClientLegacy` — a subclass of `AdtClient` — and `AdtExecutorLegacy` — a subclass of `AdtExecutor` — of `@mcp-abap-adt/adt-clients`. The consumer constructs them over an RFC connection (`new AdtClientLegacy(connection, logger)`); the package has the [README](../README.md) as its contract. Since 0.2.0 they are `AdtClient<'basis740'>` and `AdtExecutor<'basis740'>` of adt-clients 38, typed by `ADT_TYPES_BASIS_740` of `@mcp-abap-adt/interfaces-adt`: a getter or member that table does not list does not compile, every override keeps its base's gate, and every code a member takes is a code of that table (see [Typed by 7.40's table](#typed-by-740s-table)). Each member sends the request measured accepted on SAP_BASIS 7.40 SP04, or keeps an unmeasured request under a collection 7.40 advertises (listed under [Not measured on 7.40 SP04](#not-measured-on-740-sp04)), or answers the library's refusal **without sending a request** — a refusal that a caller inside the type system meets as a compile error where the table lists no such operation.

**What this covers, and what it does not.** The goal is to implement what 7.40 SP04 serves through ADT and to refuse the rest without a request. What ADT does not offer on 7.40 — where-used outside RIS, DDIC sources, transport changes, … — is not this library's: reading and changing it is the work of a separate legacy MCP server, which goes through local reports on the system.

**The basis of every claim is SAP_BASIS 7.40 SP04, over RFC.** "Measured on 7.40 SP04" below names the probe record and step it comes from. The records are JSONL, one line per step, kept beside the probe scripts outside this repository. Nothing here is inferred for another release. A member no run has measured is marked **not measured**, with the decision the code ships (kept, or refused until measured). The earlier measurements on a BASIS 7.40 system whose support package was not recorded stay in [Measured on BASIS 7.40](#measured-on-basis-740-support-package-not-recorded) and are cited as such.

**The consumer declares the system type; nothing detects it.** Since adt-clients 37.4.0 `createAdtClient()` and `createAdtExecutor()` choose no legacy class and send no probe: a consumer of a 7.40 system constructs `AdtClientLegacy` / `AdtExecutorLegacy` from this package. "Absent" is not one answer on a legacy system: 7.40 answers `404` "No application class found for URI" over RFC and `200 text/html` with an empty body over HTTP — which is why `isModernAdtSystem()`, which stays exported from adt-clients for a consumer who wants to probe, reads the content type rather than the status. Measured on 7.40 SP04 over RFC: `isModernAdtSystem()` answers `false` (`B2-reads-20261023-1749` s12-isModern).

### The probe records

| record | what it ran | wire |
|---|---|---|
| `B2-reads-20261023-1749` | the library's reads through `AdtClientLegacy`, raw GETs of the absent families, `isModernAdtSystem` | RFC |
| `B3-cycle-20261023-1544` | a class life cycle through the library, unit tests, deletion check, delete | RFC |
| `B3-deletes-20261023-1601` | program, interface, function group, function module, DDL: delete without a lock, then with one | RFC |
| `B3-deletes-lock-20261023-1612` | function group, function module, DDL: lock → delete with the handle → unlock | RFC |
| `B3-unmeasured-20261023-1631` | unit tests of a program, function group, module; packages; transport list and create | RFC |
| `B3-fugr-v1-20261023-1632` | the function group again, with a v1 function include holding tests | RFC |
| `B3-cycle-options-20261023-1730` | the class life cycle again, with a raw testruns POST carrying `<options>` | RFC |
| `H3-cycle-20261023-1723`, `H3-cycle-20261023-1724` | the class life cycle over `legacy-http`, without and with the CSRF endpoint override | HTTP |
| `H3-cycle-stateful-20261023-1725` | the same, with the source writes sent in the stateful session | HTTP |
| `B1-20261022-1736` (`B1-summary.md`), `B1b-gaps-20261023-1358` | the library's reads, and raw requests to the endpoints the legacy client sent | HTTP |
| `B4-cycles-20261026-2019` (`B4-summary.md`) | one life cycle per type through the library (`AdtClientLegacy`), in `$TMP`, no transport: interface, DDL source, include, message class (with a message), class (with its four local includes), program, function group and module; three runs appended (part 1, `r2-*`, `r3-*`) | RFC |
| `T6-20261027` | the package's `test:live` whole (15 suites, 385 tests), the nine cycle suites each asserting every request it sends (method, path, status); raw steps `t6-ddl-readTransport`, `t6-nodestructure-root`, `t6-nodestructure-prog`, `t6-class-versionSource-404-once` | RFC |
| `class-metadata-accept-2026-10-26` | `GET /oo/classes/<name>` with each candidate `Accept` | RFC |
| `fugr740-source-2026-10-29` | a new function group in `$TMP`: its `source/main` read, written under the lock, activated by the one-reference activation, read back, deleted, `404` | RFC |
| `versions740-2026-12-14` | `LegacyVersions.test.ts`: the version history of the system's include `LSVIMTOP` and function group `SVIM` through `AdtClientLegacy`, read only — `GET …/source/main/versions` `200` (Atom feed), one entry's content `200 text/plain`; the owner's probe the same day: a group's own `…/<name>/versions` `404` | RFC |

Every decision rests on an RFC record; B4 and later steps name their step ids (`i1-create`, `r2-m1-create`, `r3-class-validate`, …). The HTTP records appear only in [HTTP is not a supported legacy wire](#http-is-not-a-supported-legacy-wire), as the reason.

## The legacy client is an RFC client

The legacy client is supported, and was measured, **over RFC only**. Its consumer, the legacy MCP server, is RFC-only. The library does not detect the wire and does not branch on it: there is no wire option, no HTTP guard, and no member behaves differently by wire. A consumer that builds a legacy client over HTTP gets the RFC behaviour and SAP's HTTP answers — unsupported, for the reasons below.

**RFC transport** uses SAP's `SADT_REST_RFC_ENDPOINT` function module (the same mechanism Eclipse ADT uses via JCo). A stateful request runs in one persistent conversation — one ABAP session — so a lock handle taken there stays valid for the writes under it. See [RFC_CONNECTION.md](../../adt-clients/docs/usage/RFC_CONNECTION.md) for setup and configuration.

| Aspect | HTTP | RFC |
|--------|------|-----|
| Legacy client | **unsupported** (below) | supported, measured on 7.40 SP04 |
| Session model | Toggle stateful/stateless via header | Stateful requests share one conversation; the rest run in their own |
| Content negotiation | Standard HTTP Accept | Some endpoints only accept `*/*` |
| sap-client | URL query parameter | Set in RFC connection params |
| Authentication | Basic / JWT / XSUAA | Username + password only |
| Dependencies | axios | @mcp-abap-adt/sap-rfc-lite + SAP NW RFC SDK |
| Systems | Modern (>= 7.50) | All (the legacy client's only wire) |

### HTTP is not a supported legacy wire

Measured on 7.40 SP04 through the library over `legacy-http`:

- **No logon without a workaround.** `connect()` threw: no CSRF token in the response headers (`H3-cycle-20261023-1723` connect). 7.40 answers `core/discovery` with `200 text/html`, empty and without a token (`B1` R-CORE). With the CSRF endpoint overridden to `/sap/bc/adt/discovery`, the logon succeeds (`H3-cycle-20261023-1724` connect). That is `@mcp-abap-adt/connection` issue #91, not this library's, and nothing here works around it.
- **No source write.** With that override, `LOCK` answered `200` with a handle and the `PUT …/source/main?lockHandle=` answered `423` "Resource … is not locked (invalid lock handle: …)" (`H3-cycle-20261023-1724` s2-update; the test-class include, s3-update) — and the same when the `PUT` went in the stateful session (`H3-cycle-stateful-20261023-1725` s2-update, s3-update). This repeats the earlier [BASIS 7.40 measurement](#measured-on-basis-740-support-package-not-recorded).
- **Reads that disagree with RFC.** A class that exists — RFC reads its metadata `200` — read `404` "does not exist" over HTTP (`H3-cycle-20261023-1724` s9-read, after s1-create `200`); the class's test run answered no methods (s6a-run, s6b-runSync) where RFC answered two (`B3-cycle-20261023-1544` s6a-run).
- **Empty answers read as success.** `deletion/check` answered `200`, empty (`H3-cycle-20261023-1724` s7-checkDeletion), and the library said `ok: true`. So did families 7.40 does not have, which answer `404` over RFC: ten requests answered an empty `200` (`B1b` TR-6, DEL-1, DDIC-1, DDIC-2, ENH-1; `B1` R-GET-XSLT, R-GET-DSFD ×2, R-GET-APPS ×2).
- **No transports.** Every `/sap/bc/cts/*` path answered the ICF `404` before any logon (`B1b` TR-1 … TR-5); over RFC the list is served.

**The HTTP lock note (GitHub #11).** The 37.2 class handler's `update` override claimed to keep lock → update → unlock in one stateful HTTP session, because on a legacy system switching to stateless between the lock and the update invalidated the lock handle (GitHub #11). Over HTTP no session shape a client chooses gets a write through (above, and the earlier measurement). Over RFC the measured write is the inherited stateless `PUT ?lockHandle=` under a lock taken in the stateful conversation (`B3-cycle-20261023-1544` s2-update), so the override, which only called the inherited `update`, and its comment are gone.

## Architecture

```text
new AdtClientLegacy(connection)          // the consumer declares the system; RFC
  ├── Served types: *Legacy handlers (direct DELETE under the caller's lock, caller's headers)
  ├── Members 7.40 does not serve, or does not advertise and nobody measured: a refusal, no request
  ├── Types 7.40 lacks: the getter does not compile (ADT_TYPES_BASIS_740 has no such API); called anyway, a *AbsentLegacy subclass of the modern handler — every public operation answers a refusal, no request
  └── Content types: AdtContentTypesBase (versionless headers)

new AdtExecutorLegacy(connection)
  ├── ABAP Unit runners: the synchronous /abapunit/testruns request, <options> sent
  └── Class/program executors: class run refused (measured), program run and trace type lists refused until measured; trace schedule kept
```

Each `*Legacy` class `extends` a class of `@mcp-abap-adt/adt-clients` and contains only overrides, getters and private helpers; no root module is patched (`legacyClassesOnlyOverride.test.ts`).

### Typed by 7.40's table

`AdtClientLegacy` extends `AdtClient<'basis740'>`, `AdtExecutorLegacy` extends
`AdtExecutor<'basis740'>`, and every legacy handler extends its base fixed to
`'basis740'`. The gates of adt-clients 38 (`this: this & AdtServedBy<'<api>'>`
on a factory, `this: this & AdtPerformedBy<'<api>', '<operation>'>` on a
member) read `ADT_TYPES_BASIS_740`, so a getter or a member 7.40's table does
not list is a compile error naming it, and an override keeps its base's gate
(`legacyVariantGates.test.ts` holds each with `@ts-expect-error`). A legacy
client is not assignable to a modern `AdtClient`, which would reopen the gates.
The refusals below stay: they answer a caller outside the type system (a code
from configuration, a tool argument), and no request leaves.

Every code is a code of the tables: `getUtils()` members take 7.40's codes,
and the friendly names, bare R3TR types and lower-case spellings the 37.x
client took are gone with adt-clients 38 (its
[MIGRATION-38.md](../../adt-clients/docs/usage/MIGRATION-38.md)).

### The refusal

Every refusal takes one shape: answered, never thrown, through `failed()`, with `ok: false`, `origin: 'refusal'`, `code: AdtObjectErrorCodes.UNSUPPORTED_OPERATION`, and a message naming the operation, the endpoint 7.40 lacks and — where there is one — what to use instead. A member refused until measured (rule 4 below) says only what 7.40 SP04's discovery shows: the endpoint is not advertised and not measured there. No request leaves, so `options.analyse` has nothing to read. A consumer branches on `UNSUPPORTED_OPERATION`; the message is for people.

**Why a refusal, and not SAP's `404`.** The consumer reads "not on this system" instead of a `404` it would have to interpret, and the legacy MCP server, which builds its tools from what the legacy client offers, exposes no tool that can only fail.

### How each member was decided

1. **Measured served** — a run on 7.40 SP04 accepted the request; the member sends exactly that.
2. **Measured not served** — over RFC, 7.40 SP04 answered `404`, `405` or a `400` refusing the request kind; the member is refused.
3. **Not measured, advertised** — the path belongs to a collection 7.40's `/sap/bc/adt/discovery` lists; the member keeps its request (**not measured, kept**). If 7.40 does not serve it, the answer is SAP's `404`, which the strict default reads as a failure, never as success.
4. **Not measured, not advertised** — **refused until measured**.

A measurement overrides the discovery catalogue both ways: `/deletion/*` is not advertised and measured absent; `/packages/{name}` is advertised and measured absent over RFC.

### Key differences in AdtClientLegacy

| Component | Modern (AdtClient) | Legacy (AdtClientLegacy) |
|-----------|-------------------|--------------------------|
| Content types | `AdtContentTypesModern` (v2+/v3+/v4+) | `AdtContentTypesBase` (v1 / versionless) |
| Delete | `POST /sap/bc/adt/deletion/check` + `/delete` | One `DELETE {objectUrl}?lockHandle=…` under the caller's lock — see [Delete](#delete-lock-delete-with-the-handle-unlock) |
| Deletion check | `POST /sap/bc/adt/deletion/check` | refused: 7.40 has no deletion API |
| Transport | `/sap/bc/adt/cts/transportrequests` | `/sap/bc/cts/transportrequests` — list and read only |
| Source content type | `text/plain; charset=utf-8` | `text/plain` (requires `SAP_UNICODE=false` in the session file `MCP_ENV_PATH` names) |
| Write guard (`ifMatch`, sent as `If-Match`; adt-clients 42.2.0) | SAP refuses a write whose `If-Match` is not the document's current ETag (`412`; measured on premise and on the cloud for a program's and a class's source and a domain's metadata, 2026-11-03) | **none**: 7.40 does not act on `If-Match` — the write takes place whatever it says ([measured](#measured-on-basis-740-support-package-not-recorded)) |

## Delete: lock, delete with the handle, unlock

Measured on 7.40 SP04 over RFC:

- `DELETE <object>` **without** a lock handle answered `400` "Parameter lockHandle could not be found." for a class (`B3-cycle-20261023-1544` s8-delete), a program (`B3-deletes-20261023-1601` p2c), an interface (i2c) and a function group (g2c).
- Without a handle, a function module (m2c) and a DDL source (d2c) answered `200` and were gone.
- `LOCK` (stateful) → `DELETE <object>?lockHandle=…` (stateless) → `UNLOCK` (stateful) deleted all six: class (`B3-cycle-20261023-1544` c1–c4), program (`B3-deletes-20261023-1601` p2e), interface (i2e), function group (g2e; `B3-deletes-lock-20261023-1612` g2e), function module (`B3-deletes-lock-20261023-1612` m2e, `B3-fugr-v1-20261023-1632` a2-9), DDL source (`B3-deletes-lock-20261023-1612` d2e); the read afterwards answered `404` each time. The `UNLOCK` after a successful delete answered `200`.

An include and a message class were not in that run: `B4-cycles-20261026-2019` measured them. A raw `DELETE /programs/includes/<name>?lockHandle=` (Accept `application/xml`) under a library lock answered `200`, the `UNLOCK` `200`, and the read afterwards `404` (n8-rawDELETE, n8-read404); `DELETE /messageclass/<name>?lockHandle=` under a library lock answered `200` and the name validated free afterwards, while the read of the class answers `200`, empty — there is no `404` for an absent message class (r2-m12-rawDELETE, r2-m12-read404, r3-msag-validate); the library's own `delete` of both refused at the time of that run (n7-libDelete, r2-m11-libDelete), a refusal the `DELETE` above replaces. B4 repeated the six: lock → `DELETE` → unlock, then `404` (i10, d8, p9, c8, f9, g9, and `r2-*`).

So the eight legacy `delete` members — class, program, interface, function group, function module, DDL source, include, message class — send **one request**: `DELETE <object URI>?lockHandle=<options.lockHandle>`, plus `&corrNr=<transportRequest>` when the config's `transportRequest` is given, stateless, with the caller's header pair and the caller's `options.timeout`. The handle is **yours**, from `lock()`; the member does not lock, does not unlock and does not retry. Without a handle the request still goes, and SAP's `400` reaches you as the failure it is (`ok: false`, `origin: 'connection'`, status `400`).

```typescript
const program = client.getProgram();          // AdtClientLegacy, over RFC
const config = { programName: 'ZREPORT' };

const locked = await program.lock(config);    // stateful
if (!locked.ok) throw new Error(locked.getError().message);
const lockHandle = locked.getResult().value;

try {
  const deleted = await program.delete(config, { headers, lockHandle });   // one DELETE, stateless
  if (!deleted.ok) throw new Error(deleted.getError().message);
} finally {
  await program.unlock(config, lockHandle);   // stateful; answered 200 after the delete
}
```

**Measured on 7.40 SP04:** a delete with `corrNr` in a transportable package — lock, `DELETE ?lockHandle=&corrNr=` naming the request, unlock, then `404` on read (`LegacyTransportable.test.ts`, the 2026-10-26 live run of `integration/legacy` (366 of 366 passed), `LegacyTransportable` cases "writes under the lock with corrNr naming the request", "the transport list and readMetadata name the request", "deletes with the lock handle and corrNr; the read answers 404"). The B4 cycles themselves ran in `$TMP` with no transport.

### The other deletes

| member | decision |
|---|---|
| `getInclude().delete`, `getMessageClass().delete` | **sends** one `DELETE ?lockHandle=` under your lock — measured on 7.40 SP04 (B4, above) |
| `getFunctionInclude().delete` | **refused**: it went through `/sap/bc/adt/deletion/*`, which 7.40 does not serve. A direct `DELETE ?lockHandle=` on a function include is **not measured** and is not implemented on inference: refused until measured. A function include is removed with its function group (B3-fugr-v1 a2-9) |
| `getUtils().deleteObjectsGroup` | **refused** — `/deletion/*` |
| `getPackage().delete`, `getRequest().delete` | refused |
| a message of a message class | since 0.12.0 (adt-clients 48, C7) the caller's `update` with `removeMessage: true` under the locks it took (`lockMessage`, `lockClassForMessage`, then `unlockMessages`): one `PUT` of the class, no `/deletion/*` — measured 2026-11-27 (`MessageClassCycle.test.ts`, the #333 live run). Before, `getMessageClassMessage().delete` ran the chain itself (read, two locks, the `PUT`, two unlocks; B4 r2-m9, historical) |
| `getLocalTestClass/Types/Definitions/Macros().delete` | kept: an `update` with empty source; the write is the include `PUT`, measured for the test-class include (`B3-cycle-20261023-1544` s3-update) |

### No deletion check

7.40 SP04 has no deletion API: `POST /sap/bc/adt/deletion/check` answered `404` "No application class found for URI" over RFC (`B3-cycle-20261023-1544` s7-checkDeletion; again `B3-cycle-options-20261023-1730` s7-checkDeletion). Every `checkDeletion` the legacy client hands out — class, program, interface, function group, function module, DDL source, package, include, function include, message class, transport request — and `getUtils().checkDeletionGroup` is **refused**. The message says that `delete` with the object's lock handle is the delete.

## Object Type Support Matrix

"Measured" means measured on 7.40 SP04 over RFC, with the record and step; "kept" means not measured, the request kept; "refused" means answered without a request. Deletes and deletion checks are in [Delete](#delete-lock-delete-with-the-handle-unlock).

| Handler (getter) | Measured on 7.40 SP04 | Not measured, kept | Refused |
|---|---|---|---|
| Class (`getClass()`, `AdtClassLegacy`) | `create` — unversioned pair (`B4-cycles-20261026-2019` c1-create), `lock`/`unlock` (c2), `update` — stateless `PUT ?lockHandle=` for main and each local include (c2-update-*), `activate` (c3), `check` (c4-check-main), `validate` — free `200`, existing `400 InvalidClifName` (r3-class-validate, c7-validate), `read`/`readMetadata` (`B2-reads-20261023-1749` s8; `readMetadata` only with the unversioned `Accept`, `class-metadata-accept-2026-10-26`), `getVersions` — `includes/main/versions` (B2 s9-class-versions) and each include's (B4 c5-*), `getVersionSource` (B4 c5b-*; once, in the first full run of `T6-20261027`, the class main include's version content — the only entry of its version list, read right after a leftover of the same class name was deleted — answered `404`; the class cycle alone and two later full runs answered `200`; not reproduced, cause not measured, `t6-class-versionSource-404-once`), `delete` (c8) | `activateTestClasses`, `readEnhancementElements`, `readEnhancementOptions` | `readTransport` (`GET …/transport` `404`, c6-readTransport), `checkDeletion`, `updateMetadata` (refused until measured) |
| Local test class, types, definitions, macros (`getLocalTestClass()` …) — own members | `read` ×4 (B2 s7-*), `update` ×4 (B4 c2-update-*), `check` ×4 with `source` (B4 r2-c4-check-*; without it the library throws before sending, c4-*/c7-*), `validate` ×4 with `source` (a check run, r2-c7-validate-*), `getVersions` (each include's own `includes/<type>/versions`, B4 c5-*), `getVersionSource` (c5b-*) | — | `readTransport` (the container class's `GET …/transport`, `404`, c6-readTransport) |
| the same four — members inherited from `AdtClassMemberBase` | `lock`/`unlock`, `activate`, `readMetadata` — **of the container class** (below) | — | `readTransport` — of the container class, refused as `getClass()`'s is (`404`, c6-readTransport) |
| Program (`getProgram()`, `AdtProgramLegacy`) | `create` (B4 p1), `lock`, `update`, `unlock` (p2), `activate` (p3), `check` (p4), `validate` — free `200`, existing `400 InvalidProgramName` (r3-prog-validate, p7-validate), `getVersions`, `getVersionSource` (p5, p6), `read`/`readMetadata` (B2 s1: a system program; of a program the run created, `T6-20261027` ProgramCycle: `200`), `delete` (p9) | enhancement readers | `readTransport` (`404`, p8-readTransport), `checkDeletion`, `updateMetadata` and `checkWorkingArea` (refused until measured) |
| Interface (`getInterface()`, `AdtInterfaceLegacy`) | `create` — v5 pair, `201` (B4 i1-create), `lock`/`update` — `text/plain`/`unlock` (i2), `activate` (i3), `read` (i4), `readMetadata` (i5), `check` (i6), `getVersions` — `source/main/versions` (i7), `getVersionSource` (i7b), `validate` — free `200`, existing `400 InvalidClifName` (r3-intf-validate, i8-validate), `delete` (i10) | — | `readTransport` (`404`, i9-readTransport), `checkDeletion`, `updateMetadata` (refused until measured) |
| Function group (`getFunctionGroup()`, `AdtFunctionGroupLegacy`) | `create`, `activate`, `check`, `validate` (`200`), `delete` (B4 g1–g9, r2-g*), `lock`/`unlock` (`B3-deletes-20261023-1601` g1, g2e), `readMetadata` (`B2-reads-20261023-1749` s3-fg-meta: a system group), `validate` of a free name `200` (`T6-20261027` FunctionGroupCycle), `read` of the group's source — `GET …/source/main`, `Accept: text/plain`, `200 text/plain` (the main program `SAPL<group>`; `?version=active` / `inactive` too), `update` of it — `PUT …/source/main?lockHandle=…`, `Content-Type: text/plain; charset=utf-8`, `Accept: text/plain`, `200`, under `lock`/`unlock`; the source read back after `activate` equal to what was written (`fugr740-source-2026-10-29`, in `$TMP`), `getVersions` — `GET …/source/main/versions` `200`, the Atom feed (the group's own `…/<name>/versions` `404`, not asked), `getVersionSource` — `200 text/plain` (`versions740-2026-12-14`, the system's group `SVIM`) | `updateMetadata`, enhancement readers | `readTransport` (`404`, g8-readTransport), `checkDeletion` |
| Function module (`getFunctionModule()`, `AdtFunctionModuleLegacy`) | `create` — `201` (B4 f1), `lock`, `update` — a plain body, `unlock` (r2-f2; a parameter comment block `500`, f2-update), `activate` (f3), `read` (r2-f3b), `check` (r2-f4), `getVersions`, `getVersionSource` (r2-f5, r2-f6), `validate` — `200` (r2-f7-validate), `delete` (r2-f9), `readMetadata` (B2 s3-fm-meta: a system module; of a module the run created, `T6-20261027` FunctionGroupCycle: `200`), `validate` of a free name `200` (`T6-20261027`) | — | `readTransport` (`404`, r2-f8-readTransport), `checkDeletion`, `updateMetadata` (refused until measured) |
| DDL source (`getDdl()`, `AdtDdlLegacy`) | `create` — `201` (B4 d1), `lock`, `update`, `unlock` (d2), `activate` (d3), `read`, `readMetadata` (d4, d5), `check` (d6), `validate` — free name `200` (r3-ddl-validate), `delete` (d8) | — | `getVersions` (`/ddic/ddl/sources/<n>/versions` `404`, B4 d7), `getVersionSource` (no version list to take its `contentUri` from), `readTransport` (`GET …/ddic/ddl/sources/<name>/transport` on a source created in `$TMP` and activated answered `404`, `T6-20261027` t6-ddl-readTransport), `checkDeletion`, `checkCdsTestDoubles` (`/sap/bc/adt/aunit/dbtestdoubles/cds/validation` absent), `updateMetadata` (refused until measured) |
| Function include (`getFunctionInclude()`, `AdtFunctionIncludeLegacy`) | `create` with the v1 pair (below), `lock`, `update`, `unlock` (`B3-fugr-v1-20261023-1632` a2-5), `activate` (a2-6), `read` (`B2-reads-20261023-1749` s5-finc-read; of an include the run wrote, `T6-20261027` FunctionIncludeCycle: `200`), `readMetadata` (`GET <include>` `200`, `T6-20261027`), `check` (`T6-20261027`), `validate` (a `GET` of its group `200`, the include itself `404` while absent, `T6-20261027`) | `updateMetadata`, `getVersions`, `getVersionSource` | `delete`, `checkDeletion` |
| Include (`getInclude()`, `AdtIncludeLegacy`) | `create` — the unversioned pair, `200` (B4 n1-create-alt; the v2 pair `400`, n1-create), `lock`, `update`, `unlock` (n2), `activate` (n3), `read` (n4), `readMetadata` (n5), `validate` — free `200`, existing `400 InvalidProgramName` (r3-incl-validate, n6-validate), `delete` — one `DELETE ?lockHandle=` (n8-rawDELETE), `getVersions` — `GET …/source/main/versions` `200`, the Atom feed, `getVersionSource` — `200 text/plain` (`versions740-2026-12-14`, the system's include `LSVIMTOP`) | enhancement readers | `checkDeletion`, `updateMetadata` (refused until measured), `readMainPrograms` (refused until measured) |
| Message class (`getMessageClass()`, `AdtMessageClassLegacy`) | `create` — `application/xml`, `201` (B4 r2-m1), `lock`/`unlock` (r2-m2), `readMetadata` — an absent class reads `200`, empty (r2-m0), a present one `200` (r2-m3), `validate` — free `200`, existing `400 InvalidMcName` (r3-msag-validate, r2-m4-validate), `delete` — one `DELETE ?lockHandle=` (r2-m12-rawDELETE) | — | `updateMetadata` (the `PUT` answered `400 ExceptionInvalidData`, r2-m2-updateMetadata), `checkDeletion` |
| Message class message (`getMessageClassMessage()`) | `read` — the whole class document, the message present in it (`B2-reads-20261023-1749` s6-msg-read); since 0.12.0 the four members `lockMessage`, `lockClassForMessage`, `update` (upsert, or `removeMessage: true`), `unlockMessages`, one request each, composed by the caller (`MessageClassCycle.test.ts`, 2026-11-27, #333 live run). Historical, adt-clients 47 and earlier: `create`, `update`, `delete` each ran read, two locks, the `PUT`, two unlocks (B4 r2-m5 … r2-m10) — the same requests the four members now send | `readMetadata` | — |
| Package (`getPackage()`, `AdtPackageLegacy`) | — | — | every member — [Packages](#packages) |
| Transport request (`getRequest()`, `AdtRequestLegacy`) | `list`, `readMetadata` | — | every other member — [Transports](#transports) |

**The function group's activation sends the group alone.** adt-clients 38's
`AdtFunctionGroup.activate()` adds the group's main program (`FUGR/I`
`SAPL<group>`) as a second reference, measured on S/4HANA 2025 and ABAP cloud;
on 7.40 that second reference is not sent, so `AdtFunctionGroupLegacy`
keeps the one reference it sent before, measured in the B4 group cycle. After
a write of the group's source this one reference activated the group **and**
its main program — the inactive-objects list named neither afterwards
(`fugr740-source-2026-10-29`, in `$TMP`; a transportable package was not
tried on 7.40, where on S/4HANA 2025 the one reference left both inactive).

**The local includes' inherited members act on the container class.** The four local-include handlers inherit six public members from `AdtClassMemberBase` — `lock`, `unlock`, `activate`, `readMetadata`, `readTransport`, `getVersionSource` — and every one addresses the *container class*, not the include. So `getLocalTestClass().activate()` activates the whole class, `getLocalTypes().readMetadata()` reads the class's metadata, and the include's `lock` is the class's lock — which is what the include `PUT` needs, measured (`B3-cycle-20261023-1544` s3-lock → s3-update → s3-unlock). They answer exactly as the same members of `getClass()`.

**Enhancement readers** (`readEnhancementElements`, `readEnhancementOptions` on a class, program, include, function group) are kept, not measured: 7.40 advertises no enhancement collection, but their path lies under the object's own advertised collection, and an absent resource answers `404` over RFC.

### Function include create: the v1 pair

7.40 SP04 refused the v2 type — `400` "No content handler found for content type 'application/vnd.sap.adt.functions.fincludes.v2+xml'" (`B3-unmeasured-20261023-1631` a2-4) — and created the include with **`application/vnd.sap.adt.functions.fincludes+xml` both ways** (`B3-fugr-v1-20261023-1632` a2-4, `200`). The pair is the caller's (`options.headers`, since 36.0.0), so `create` sends what you pass: on 7.40, pass the v1 pair.

```typescript
await client.getFunctionInclude().create(config, {
  headers: {
    accept: 'application/vnd.sap.adt.functions.fincludes+xml',
    contentType: 'application/vnd.sap.adt.functions.fincludes+xml',
  },
});
```

### Types 7.40 does not serve, or does not advertise: the `*AbsentLegacy` handlers

`ADT_TYPES_BASIS_740` has no such API, so since 0.2.0 the getter does not compile on `AdtClientLegacy`. Called from outside the type system, it still hands out a handler, and every public operation of that handler answers the refusal without a request. Since 0.12.0 (C5 of #304) the handler is a subclass of the modern one (`clients/absentHandlers.ts`: `AdtDomainAbsentLegacy` extends `AdtDomain`, and so on), constructed with the options the modern factory gives; it overrides every public operation, and keeps the modern private helpers, which only those operations reach. Before, `absentOnLegacy` built a plain object of refusing functions.

| Object Type | Getter | Endpoint | Evidence (RFC) |
|-------------|--------|----------|------------------|
| Transformation | `getTransformation()` | `/sap/bc/adt/xslt/transformations` | the library's `read` answered `404` (`B2-reads-20261023-1749` s11-xslt-read) |
| Scalar function | `getScalarFunction()` | `/sap/bc/adt/ddic/dsfd/sources` | the collection answered `404` (s11-dsfd-collection) |
| Scalar function implementation | `getScalarFunctionImplementation()` | `/sap/bc/adt/ddic/dsfi` | **not measured**, not advertised: refused until measured |
| Append structure | `getAppendStructure()` | `/sap/bc/adt/ddic/structures` | the collection answered `404` (s11-append-collection) |
| Structure | `getStructure()` | `/sap/bc/adt/ddic/structures` | the same collection, `404` |
| Enhancement | `getEnhancement()` | `/sap/bc/adt/enhancements/*` | `404` (s11-enho-read-raw) |
| Table | `getTable()` | `/sap/bc/adt/ddic/tables` | a table's source `404` (s11-table-read-raw) |
| Domain | `getDomain()` | `/sap/bc/adt/ddic/domains` | `404` (s11-domain-meta-raw) |
| Data Element | `getDataElement()` | `/sap/bc/adt/ddic/dataelements` | `404` (s11-dtel-meta-raw) |
| Table settings | `getTableSettings()` | `/sap/bc/adt/ddic/db/settings` | not measured; not advertised (7.40's `typestructure` lists `TABL/DTT`, its discovery has no such collection) |
| Table Type | `getTableType()` | `/sap/bc/adt/ddic/tabletypes` | not measured; not advertised |
| Type group | `getTypeGroup()` | `/sap/bc/adt/ddic/typegroups` | not measured; not advertised (7.40's `typestructure` lists `TYPE/DG`, its discovery has no such collection) |
| Adobe form | `getAdobeForm()` | `/sap/bc/adt/formobjects/sfpf5f` | not measured; not advertised (7.40 SP04's discovery has no such collection) |
| ATC check variant | `getCheckVariant()` | `/sap/bc/adt/atc/checkvariants` | not measured; not advertised (7.40 SP04's discovery lists only `/sap/bc/adt/atc/customizing` and `/sap/bc/adt/atc/runs`) |
| Access Control | `getAccessControl()` | `/sap/bc/adt/acm/dcl/sources` | not measured; not advertised |
| Service Definition | `getServiceDefinition()` | `/sap/bc/adt/ddic/srvd/sources` | not measured; not advertised |
| Service Binding | `getServiceBinding()` | `/sap/bc/adt/businessservices/bindings` | not measured; not advertised |
| Behavior Definition | `getBehaviorDefinition()` | `/sap/bc/adt/bo/behaviordefinitions` | not measured; not advertised |
| Behavior Implementation | `getBehaviorImplementation()` | `/sap/bc/adt/bo/behaviordefinitions` | not measured; not advertised |
| Metadata Extension | `getMetadataExtension()` | `/sap/bc/adt/ddic/ddlx/sources` | not measured; not advertised |
| Authorization Field | `getAuthorizationField()` | `/sap/bc/adt/aps/iam/auth` | not measured; not advertised |
| Feature Toggle | `getFeatureToggle()` | `/sap/bc/adt/sfw/featuretoggles` | not measured; not advertised |

## Packages

7.40 SP04 over RFC: `GET /sap/bc/adt/packages/{name}` answered `404` "No suitable resource found" (`B3-unmeasured-20261023-1631` b1-2, b2-0); `POST /sap/bc/adt/packages` answered `405` "Resource controller does not support method Create" (b2-1). The item resource is not served, although the collection is advertised. Package contents come through `repository/nodestructure` with `parent_type=DEVC/K` (b1-3, `200`) — `getUtils().fetchNodeStructure('DEVC/K', name)`, not `getPackage()`. One level per request: the package's root node answers its subpackages and one node per object type (with its `NODE_ID`), and the objects come with that `NODE_ID` as `nodeId` (`T6-20261027` t6-nodestructure-root, t6-nodestructure-prog).

| `AdtPackageLegacy` member | decision |
|---|---|
| `create`, `readMetadata` | refused — measured |
| `updateMetadata`, `delete`, `validate` | refused — not measured |
| `lock`, `unlock`, `readTransport` | refused: the item resource answered `404` to the read; its `?_action=LOCK` and `/transport` are on the same resource. **Not measured** themselves |
| `check` | refused: a check of an object 7.40 cannot address through ADT. **Not measured** |
| `checkDeletion` | refused — measured (no deletion API) |

## Transports

7.40 SP04 over RFC: `GET /sap/bc/cts/transportrequests` answered `200` with a `tm:root` document, with and without `?user=` (`B3-unmeasured-20261023-1631` c1-1, c1-2); `POST /sap/bc/cts/transportrequests` with the modern create's document answered `400` "user action is not supported" (c2-1). `/sap/bc/adt/cts/*`, which the modern members use, is not advertised.

| `AdtRequestLegacy` member | decision |
|---|---|
| `list` | measured: `GET /sap/bc/cts/transportrequests`; `configUri` is not a saved search there and is refused when given, and so is the root's query by user (`user`, `requestStatus`, …), which that endpoint does not read |
| `readMetadata` | measured: the same GET as `list` — the user's list |
| `create` | refused — measured |
| `updateMetadata`, `delete` | refused (not measured; changes are refused) |
| `searchConfigurations`, `checkDeletion`, `readObjects`, `readActionLog` | refused: `/sap/bc/adt/cts/*` is not advertised |
| `addObject`, `removeObject`, `moveObjects`, `sortAndCompress`, `createTask`, `changeTaskType` | refused, for the same reason, and because they change a request |

So a legacy client lists and reads its user's requests and does nothing else with transports. The list is answered as it arrived. **Measured:** a populated list — after a write under the lock with `corrNr`, the list and `readMetadata` name the request (`LegacyTransportable.test.ts`, the 2026-10-26 live run above). The earlier probe (`B3-unmeasured-20261023-1631`) found the user's list empty.

## ABAP Unit runners and executors

7.40 SP04 has no `/abapunit/runs`; `POST /sap/bc/adt/abapunit/testruns` (`application/xml` both ways) runs the tests and answers the finished result. Measured over RFC:

- a class: without `<options>`, two methods, one passed, one failed (`B3-cycle-20261023-1544` s6a-run, s6b-runSync); with `<options>`, the same result (`B3-cycle-options-20261023-1730` s6b-raw-testruns);
- a program, with `<options>`: two methods, one alert (`B3-unmeasured-20261023-1631` a1-6);
- a function group and a function module, with `<options>`: two methods, one alert (`B3-fugr-v1-20261023-1632` a2-7, a2-8) once the group held a test include; without one, `noTestClasses` (`B3-unmeasured-20261023-1631` a2-7, a2-8). The module's URI ran the group's tests.

| Runner member (`AdtExecutorLegacy`) | decision |
|---|---|
| class, program, function group `runSync` | measured — the modern `runSync`, inherited: one testruns POST with `<options>`, read by the `result` strategy |
| class, program, function group `run` | the same request, read by the `run` strategy: on 7.40 the testruns POST is the run |
| function module `runSync` | measured — inherited |
| function module `run` | refused: `run(functionModuleName)` names no group, and the measured request needs the module's URI under its group. Use `runSync({ functionGroupName, functionModuleName })` |
| generic runner (`AbapUnitTestRunnerLegacy`) `runSync(uris, { headers })` | inherited — the modern request: one testruns POST with `<options>` and the caller's headers, read by the `result` strategy |
| generic runner `run`, object or package target | refused: both name a run on `/abapunit/runs`, which 7.40 does not have, and testruns has no form for either — it names objects by URI, not by `osl:object type`, and has no package set. Use `runSync` with the objects' URIs |
| every `getStatus`, `getResult` | refused: a legacy run answers finished; there is no run id |

`<options>` is always sent — the caller's scope, risk levels and durations, with `run`'s defaults.

| Executor member | endpoint | decision |
|---|---|---|
| class `run`, `runWithProfiler` (`ClassExecutorLegacy`) | `/sap/bc/adt/oo/classrun/{c}` | refused: 7.40 has neither `IF_OO_ADT_CLASSRUN` nor `/oo/classrun` |
| program `run`, `runWithProfiler` (`ProgramExecutorLegacy`) | `/sap/bc/adt/programs/programrun/{p}` | refused until measured: **not measured**, not advertised |
| class/program `listObjectTypes`, `listProcessTypes` | `…/abaptraces/objecttypes`, `/processtypes` | refused until measured: **not measured**, not advertised |
| class/program `listRequests`, `getRequestsByUri`, `scheduleTrace` | `…/abaptraces/requests`, `/parameters` | **not measured, kept**: both collections are advertised |

## Shared Utilities (`getUtils()`, `AdtUtilsLegacy`)

| member | decision |
|---|---|
| `search` | measured (`B2-reads-20261023-1749` s10-search, `B3-cycle-20261023-1544` s0-search) — `/repository/informationsystem/search`. The filter is a name of `ADT_SEARCH_TYPES_BASIS_740` (0.3.0): measured over RFC 2026-10-29, `DEVC`, `CLAS`, `INTF`, `PROG`, `FUGR`, `FUNC`, `DDLS`, `MSAG`, `TABL`, `ENHO` and `ENHS` select, a code selects as its main type, and `STRU`, `DTAB`, `REPO`, `INCL`, `BADI` and an unknown name answer `200` with no hits; `objecttypes` answers `404`. Recorded in adt-clients' corpus (`informationsystem/basis-740/`, `query=*`, `maxResults=200`, 2026-10-30): each selecting name answers hits of its own type (`PROG` 197 `PROG/P`, `FUGR` 199 `FUGR/F`, `FUNC` `FUGR/FF`); the conformance check enters no divergence. With one hit asked, `PROG` and `FUGR` answered none: the server caps the hits before it filters them by type (inferred). Any other filter does not compile and is refused without a request |
| `fetchNodeStructure` | measured (`B3-unmeasured-20261023-1631` b1-3; `T6-20261027` t6-nodestructure-root, t6-nodestructure-prog) — `POST /repository/nodestructure`, one level per request: for `DEVC/K` the root node answers the package's subpackages and one `SEU_ADT_OBJECT_TYPE_INFO` per object type with its `NODE_ID`, not the objects; the same request with `node_id` set to the `PROG/P` node answers the package's programs |
| `getObjectStructure` | measured (`B2-reads-20261023-1749` s10-objstruct) |
| `getObjectOutline` | not measured on 7.40 — inherited, sent as the modern client sends it (`GET <object uri>/objectstructure`); SAP's answer is the verdict |
| `getNavigationTarget` | not measured on 7.40 — inherited, sent as the modern client sends it (`POST /sap/bc/adt/navigation/target?uri=…`; 7.40's discovery lists the collection); SAP's answer is the verdict |
| `discovery` | measured — 125 collections (s10-discovery) |
| `getInactiveObjects` | measured (s10-inactive); 7.40 answers the older `adtcore:objectReferences` document |
| `readObjectMetadata`, `readObjectSource` for the served types (program, class, interface, function group and module, DDL source, …) | measured through the handlers, which send the same request (`B2-reads-20261023-1749` s1–s4, s8) |
| `readObjectMetadata`, `readObjectSource`, `fetchNodeStructure`, `getObjectStructure` for a code `ADT_TYPES_BASIS_740` does not list — `DOMA/DD`, `DTEL/DE`, `TABL/DS`, `TABL/DT`, `TTYP/DA`, `BDEF/BDO`, `SRVD/SRV`, `DDLX/EX`, `DCLS/DL`, `ENHO/XHH`, … (`DEVC/K` stays served for the two structure reads) | does not compile; from a caller outside the type system refused (answered, not thrown, no request): their families answered `404` or are not advertised |
| `activateObjects` for a code 7.40 does not activate (`AdtActivationCode<'basis740'>` names the codes) | does not compile. A caller that bypasses the types is not guarded: the request is sent as the base member builds it (a code no table activates, such as `MSAG/N`, is still thrown by the base before any request), and SAP's answer is the verdict |
| `getTypeStructure` | kept: `POST /repository/typestructure`, the caller's headers; 7.40's answer is recorded in adt-clients' corpus (`typestructure/system-description-basis-740--07-typestructure`) |
| `activateObjects` | inherited from adt-clients 45: the group activation of 7.40, synchronous `POST /activation?method=activate&preauditRequested=…` (default `false`), references with uri, type and name, read through `objectActivation`. Measured on 7.40 SP04 (2026-11-09, below): `200`, empty body, the objects active afterwards. `VIEW/DV` is sent (`ADT_UTILITY_CODES_BASIS_740` lists its group activation, not measured). A reference as the worklist listed it (`IAdtListedReference`, `{ listed: { uri, type, name } }`) is sent as on the modern client; not measured on 7.40. The answer is judged as any activation's (below) |
| `activateObjectsGroup` | refused without a request: `/activation/runs` is not in 7.40's discovery (measured on 7.40 SP04, 2026-11-09, below); the message points to `activateObjects` |
| `getInclude` | not measured, kept (`/programs/includes` advertised) |
| `getWhereUsed`, `getWhereUsedScope` | refused — measured: `usageReferences` answered `404` (s11-usage). 7.40 serves where-used only through RIS (`fullnamemapping` → `metadata` → `whereused?RIS_REQUEST_TYPE=WHERE_USED_LAZY`), another family; the message names it |
| `modifyWhereUsedScope` | kept: edits XML you hold, sends nothing |
| `getVirtualFoldersContents` | refused — measured: `404` (s11-vfolders); package contents are `fetchNodeStructure` with `DEVC/K` |
| `getAllTypes` | refused — measured: `objecttypes` answered `404` (s11-objecttypes); 7.40 has `repository/typestructure`, another family |
| `getActivationRun`, `getActivationResults` | refused: a legacy group activation yields no run id; `/activation/runs` is not advertised |
| `checkDeletionGroup`, `deleteObjectsGroup` | refused — measured (no deletion API) |
| `getTableColumns`, `getTableContents`, `getSqlQuery`, `getObjectProperties` | refused (`/datapreview/*`, `objectproperties/values` absent) |
| `getStructureElementInfo`, `getServiceDefinitionElementInfo` | refused without a request — the 7.40 discovery lists neither `/sap/bc/adt/ddic/elementinfo` nor `/sap/bc/adt/ddic/srvd/elementinfo`, and 7.40 serves neither structures (`TABL/DS`) nor service definitions |
| `supportsSourceCode`, `getObjectSourceUri` | kept: pure, send nothing |

## The clients' own members

`AdtClientLegacy` inherits `unlockAll()`, `pendingLocks` and `[Symbol.asyncDispose]()` from `AdtClient`. They send nothing of their own: `unlockAll` (and the dispose) sends, for every lock still tracked, the `UNLOCK` of the handler that took it. That `UNLOCK` is measured for a class, program, interface, function group, function module, DDL source, function include, include and message class (B4 n2-unlock, r2-m2-unlock). A handler whose `lock` is refused (package) tracks nothing. `AdtExecutorLegacy` has only getters.

## Outside the legacy client: no legacy variant

`AdtRuntimeClient`, `AbapDebugger`, `AmdpDebugger`, `MemorySnapshots`, `AdtBatchConnection`, `AdtAbapGitClient` and `AdtClientsWS` have no legacy variant: on a 7.40 system they send their modern requests and nothing refuses them. **None of these families was measured over RFC on 7.40 SP04.** On a legacy system, call only what is measured — which, today, is none of them. "Advertised" is whether 7.40's `/sap/bc/adt/discovery` lists the collection, which is not a measurement (see [Discovery Reference](#discovery-reference)).

| Family | Client | Endpoint | Advertised by 7.40 |
|---|---|---|---|
| Cross trace | `AdtRuntimeClient.getCrossTrace()` | `/sap/bc/adt/crosstrace/*` | no |
| ST05 trace | `getSt05Trace()` | `/sap/bc/adt/st05/trace/*` | no |
| Application log | `getApplicationLog()` | `/sap/bc/adt/applicationlog/objects` | no |
| ATC check variants, worklists, findings, logs | `getAtc()`, `getAtcLog()` | `/sap/bc/adt/atc/variants`, `/worklists`, `/checkfailures/logs`, `/results/{id}/log` | no |
| ATC run, run status, check variant | `getAtc()` | `/sap/bc/adt/atc/runs`, `/atc/customizing` | yes — `/atc/customizing` answered `404` in the earlier BASIS 7.40 measurement |
| ATC results by Display ID (`listResults`, `getResult`, adt-clients 42.1.0) | `getAtc()` | `/sap/bc/adt/atc/results`, `/atc/results/{displayId}` | no |
| A stored ATC result in a worklist (`loadResult`, `getObjectSet`, `createWorklist()` without a variant, adt-clients 50.0.0) | `getAtc()` | `/sap/bc/adt/atc/result/worklist/{worklistId}/{displayId}`, `/atc/worklists/{worklistId}/{objectSetName}`, `/atc/worklists` | no |
| DDIC activation graph | `getDdicActivation()` | `/sap/bc/adt/ddic/logs/activationgraph` | no |
| Profiler traces | `getProfiler()` | `/sap/bc/adt/runtime/traces/abaptraces/*` | yes |
| Feeds | `getFeeds()` | `/sap/bc/adt/feeds` | yes |
| Runtime dumps | `getDumps()` | `/sap/bc/adt/runtime/dumps` | no |
| System messages | `getSystemMessages()` | `/sap/bc/adt/runtime/systemmessages` | no |
| Gateway error log | `getGatewayErrorLog()` | `/sap/bc/adt/gw/errorlog` | no |
| Memory snapshots | `MemorySnapshots` | `/sap/bc/adt/runtime/memory/snapshots` | no |
| ABAP debugger — root, breakpoints, listeners | `AbapDebugger` | `/sap/bc/adt/debugger/*` | yes |
| ABAP debugger — watchpoints, batch | `AbapDebugger`, `AdtBatchConnection('debugger')` | `/sap/bc/adt/debugger/watchpoints`, `/debugger/batch` | no |
| AMDP debugger | `AmdpDebugger` | `/sap/bc/adt/amdp/debugger/main`, `/datapreview/amdpdebugger` | no |
| Communication batch | `AdtBatchConnection('communication')` | `/sap/bc/adt/communication/batch` | no |
| abapGit (ADT-integrated) | `AdtAbapGitClient` | `/sap/bc/adt/abapgit/*` | no (ABAP Platform 2022+ / Steampunk) |
| WebSocket | `AdtClientsWS` | the URL you give | — |

`getSystemInformation` and `isModernAdtSystem` are the root package's, overridden nowhere. The second's reading of `core/discovery` is measured over RFC: `404`, `false` (`B2-reads-20261023-1749` s12-isModern).

## Not measured on 7.40 SP04

Each row ships as decided until a run on 7.40 SP04 measures it. The live checks (below) measure several of them when they are run. Rows that `B4-cycles-20261026-2019` and `T6-20261027` measured are not here: the cycle suites assert them and `T6-20261027` ran them.

| member(s) | shipped decision | argued from |
|---|---|---|
| `delete` of a function include (a direct `DELETE ?lockHandle=`) | refused until measured | `/deletion/*` is measured absent; a direct DELETE would be an inference |
| package `lock`, `unlock`, `readTransport`, `check` | refused | the item resource answered `404` to a read |
| `programrun`; trace `objecttypes`, `processtypes` | refused until measured | not advertised |
| `getScalarFunctionImplementation()` (`/sap/bc/adt/ddic/dsfi`) | refused until measured | not advertised; its sibling's collection answered `404` |
| `readObjectMetadata`/`readObjectSource` for table types | refused | not advertised; the other DDIC families answered `404` |
| enhancement readers; versions of a function include; the `check`s and `activate`s not listed as measured | kept | under advertised collections; at worst a `404`, read strictly |
| `updateMetadata` of a class, interface, program, function module, DDL source and include (adt-clients 38) | refused until measured | no run on 7.40 has sent the `PUT` of their metadata document; 7.40's table lists none |
| program and function group `checkWorkingArea` | refused until measured | no run on 7.40 has sent a check run without `chkrun:version`; without one it cannot be said which parts 7.40 takes |
| function group `activate` with its main program as a second reference | not sent: the group alone, as before; `preauditRequested` as given, absent `true` | the second reference is measured on S/4HANA 2025 and ABAP cloud only |
| message class message `readMetadata`; `activateTestClasses`; function group `updateMetadata` | kept | `/oo/classes` and the other collections are advertised; the inherited members address the container class |
| trace `listRequests`, `getRequestsByUri`, `scheduleTrace` | kept | advertised |
| function module runner `run` | refused | not a 7.40 statement: `run(functionModuleName)` names no group, and the measured request needs the module's URI under its group |
| `getUtils()` `getActivationRun`, `getActivationResults`, `activateObjectsGroup` | refused | a legacy group activation (`activateObjects`) yields no run id; `/activation/runs` is not advertised |
| `getRequest()` `updateMetadata`, `delete` | refused | changes to a request are refused on legacy |
| the other `getRequest()` members (`searchConfigurations`, `checkDeletion`, `readObjects`, `readActionLog`, `addObject`, `removeObject`, `moveObjects`, `sortAndCompress`, `createTask`, `changeTaskType`) | refused | not advertised (`/sap/bc/adt/cts/*`) |
| `getMessageClass().updateMetadata` | refused until its document is measured | the `PUT` of the class document answered `400 ExceptionInvalidData`; 7.40 expects another root element (B4 r2-m2-updateMetadata) |
| HTTP as a legacy wire | unsupported, documented; no branch in the library | the HTTP measurements above; the legacy MCP server is RFC-only |
| the runtime, debugger, batch, abapGit and WS families | no legacy variant | outside the legacy client |

## Live checks on a 7.40 SP04 system

The live checks under `src/__tests__/integration/legacy/` — the older suites and one cycle per type 7.40 serves (`cycles/`) — ran whole on 7.40 SP04 (`T6-20261027`); how to run them, and the test environment they use (prefix `ZLG7`, the environment classes run through ABAP Unit or, with `legacy_env.runner: manual`, by hand in SE24 (`ZCL_LG7_ENV_RUN`), `npm run legacy:setup` / `legacy:status` / `legacy:teardown` / `legacy:uninstall`, the 7.40 system's overlay named by `MCP_TEST_OVERLAY`), is in [LIVE_TESTING.md](LIVE_TESTING.md). They run only on a configuration with `is_legacy: true` and `connection_type: "rfc"`, and skip with the reason elsewhere — a legacy configuration over HTTP included ("the legacy client is supported over RFC only"). The package's `test:live` passed whole on 7.40 SP04 on 2026-10-27: 15 suites, 385 tests, the nine cycle suites included (`T6-20261027`).

## From the 37.3 legacy client

The legacy classes of `@mcp-abap-adt/adt-clients` 37.3.x are this package's, with these changes (the 37.3 account, with the probe behind each claim, is in that version's CHANGELOG entry):

- **Where they live.** Install `@mcp-abap-adt/adt-clients-legacy` and construct `AdtClientLegacy` / `AdtExecutorLegacy` from it over RFC; `createAdtClient()` / `createAdtExecutor()` no longer return them.
- **Include and message class `delete` send** one `DELETE ?lockHandle=` under your lock (37.3 refused both).
- **`readTransport` is refused** for a class, program, interface, function group, function module and DDL source (37.3 sent it). `GET <object>/transport` answered `404` for the first five (B4); the DDL source's `GET …/ddic/ddl/sources/<name>/transport` answered `404` too (`T6-20261027` t6-ddl-readTransport).
- **The four local class includes refuse `readTransport` too**: it is the container class's `GET …/transport` (`404`, B4 c6-readTransport).
- **A DDL source's `getVersions` and `getVersionSource` are refused** (`404` on `/ddic/ddl/sources/<n>/versions`).
- **A message class's `updateMetadata` is refused** until its document is measured.
- **`AdtPackageLegacy.read` is not carried over**: a member `AdtPackage` does not have.
- **Unchanged from 37.3:** a legacy `delete` needs the object's lock handle; there is no `checkDeletion`; where-used, virtual folders and object types are refused; the program and function group runners' `run` and `runSync`, and the function module runner's `runSync`, send one `POST /abapunit/testruns` with `<options>`; function include create takes the v1 pair ([above](#function-include-create-the-v1-pair)); HTTP to a legacy system is unsupported ([why](#http-is-not-a-supported-legacy-wire)).

## Measured on 7.40 SP04

The measurements this document cites, in one place; each names its record and step (over RFC unless marked HTTP).

- **Delete:** without a lock handle `400` for class, program, interface, function group; `200` for function module and DDL source; lock → delete with the handle → unlock deleted all six, the read afterwards `404` ([Delete](#delete-lock-delete-with-the-handle-unlock)).
- **No deletion API:** `POST /deletion/check` `404` (`B3-cycle-20261023-1544` s7-checkDeletion, `B3-cycle-options-20261023-1730` s7-checkDeletion).
- **ABAP Unit:** `/abapunit/testruns` answered the finished result for a class (with and without `<options>`), a program, a function group and a function module ([runners](#abap-unit-runners-and-executors)).
- **Function include:** v2 `400`, v1 created (`B3-unmeasured-20261023-1631` a2-4, `B3-fugr-v1-20261023-1632` a2-4).
- **Transports:** list `200`, create `400` (`B3-unmeasured-20261023-1631` c1-1, c1-2, c2-1).
- **Packages:** item `404`, create `405`, `nodestructure` `200` (`B3-unmeasured-20261023-1631` b1-2, b2-0, b2-1, b1-3).
- **Absent families:** transformations, scalar functions, structures, enhancements, tables, domains, data elements, `usageReferences`, virtual folders, `objecttypes` — `404` (`B2-reads-20261023-1749` s11-*).
- **Served reads:** search, node structure, object structure, discovery (125 collections), inactive objects, and every handler read in the matrix (`B2-reads-20261023-1749` s1–s10).
- **`core/discovery`:** `404`, so `isModernAdtSystem()` is `false` (`B2-reads-20261023-1749` s12-isModern).
- **Cycles (`B4-cycles-20261026-2019`, RFC, `$TMP`, no transport):**
  - an interface, a DDL source, an include, a message class with a message, a class with its four local includes, a program, and a function group with a module ran create → lock → update → unlock → activate → read → check → versions → delete → `404`, each as listed in the matrix;
  - the include's create accepts only the unversioned pair (`400` for v2), and its `delete` under a lock answers `200`;
  - a message class's `delete` under a lock answers `200`, and its read answers `200`, empty; its `updateMetadata` answers `400 ExceptionInvalidData`;
  - `readTransport` answers `404` for a class, program, interface, function group and function module; a DDL source's `/versions` answers `404`;
  - a function module's source with a parameter comment block answers `500`, a plain body `200`;
  - `validate` of an existing name answers `400` for a class, interface, program, include and message class, and `200` for a function group and module; a free name answers `200` for a class, interface, program, include, message class and DDL source; a local class include's `check` and `validate` run with `source` and fail to send without it.
- **Cycles and readers (`T6-20261027`, RFC, `$TMP`, no transport):** `test:live` passed whole — 15 suites, 385 tests — with every request each cycle asserts (`expectSent`: method, path, status) as measured, the nine cycle suites included; the reads of created objects (program, function module, function include) answer `200`; a free name's `validate` for a function group and module answers `200`; the DDL source's `readTransport` request answers `404` (t6-ddl-readTransport); `nodestructure` answers one level per request (t6-nodestructure-root, t6-nodestructure-prog).
- **Class metadata:** `GET /oo/classes/<name>` answers `200` only for the unversioned `Accept` (`class-metadata-accept-2026-10-26`).
- **Function group source (`fugr740-source-2026-10-29`, RFC, `$TMP`, no transport):** `GET …/functions/groups/<g>/source/main` with `Accept: text/plain` answers `200 text/plain`, the main program `SAPL<g>` (`?version=inactive` / `active` the same); `LOCK` → `PUT …/source/main?lockHandle=…` with `Content-Type: text/plain; charset=utf-8` → `UNLOCK` answer `200` each; the one-reference activation then activates the group and its main program; the active source read back equals what was written. The legacy function group cycle holds these steps (not yet run there).
- **HTTP:** logon only with the CSRF endpoint overridden; writes `423`; reads that disagree with RFC; empty `200`s read as success; `/sap/bc/cts/*` unreachable ([HTTP](#http-is-not-a-supported-legacy-wire)).

## Measured on BASIS 7.40 (support package not recorded)

On premise, BASIS 7.40, 2026-10-01, over RFC and over HTTP. **These measurements do not state the system's support package**, so they are not 7.40 SP04 claims; where they and a 7.40 SP04 record speak to the same thing, the 7.40 SP04 record is the one cited. They also do not state whether the delete in the RFC cycle carried a lock handle — "create and delete need no lock", which earlier versions of this document derived, is contradicted by the 7.40 SP04 measurement for four of six types.

- **No update over HTTP.** In three session shapes — no `x-sap-adt-sessiontype`
  header; the header on `LOCK`/`UNLOCK` only; the header and the full cookie jar
  on every request — `LOCK` answered `200` with a `LOCK_HANDLE` and set no
  `sap-contextid`, and the next `PUT` under that handle answered `423`
  "Resource … is not locked (invalid lock handle: …)". Over RFC on the same
  system create → lock → two writes → unlock → activate → delete were all
  accepted.
- **`/sap/bc/adt/activation/inactiveobjects` answers the older document**, a flat
  `adtcore:objectReferences` with one `adtcore:objectReference` per object
  (`adtcore:uri`, `adtcore:type`, `adtcore:name`; a function module carries its
  group as `adtcore:parentUri`), not `ioc:inactiveObjects`. `getInactiveObjects()`
  keeps the document (`inactive: rawDocument`); a reading of the newer shape
  alone answers an empty list over objects that are inactive.
- **A group activation answers `200` with an empty body on success** — no
  checklist, no messages, no run id. Six objects activated that way; the
  inactive-objects list read afterwards named none of them.
- **A single-object activation answers `200` with an empty body, and it
  activated** (2026-11-09, over RFC, fr0ster/mcp-abap-adt#351): a fresh class
  in `$TMP` with one method, saved inactive, activated with
  `preauditRequested=true` and one reference (uri and name); the inactive list
  read at once and about 10 s later no longer named the class, and its active
  source carried the method (adt-clients' corpus,
  `activation-class-basis-740`). `analyseActivation` of adt-strategies 0.22.0
  reads every empty `200` as activated. Should 7.40 ever answer
  `activationExecuted="false"` without a message (not seen on 7.40), the
  activation sends nothing more (adt-clients 49.0.0, one member, one request):
  the caller reads the flat inactive list (`getInactiveObjects`, which keeps
  the older document) and hands it with the uris the activation named to its
  reading.
- **`/sap/bc/adt/activation/runs` is not in the discovery** (2026-11-09, over
  RFC, the same 34 609-character document as recorded on 2026-10-27,
  `system-description-basis-740`): `/activation` and
  `/activation/inactiveobjects` are listed, `/activation/runs` and
  `/activation/results` are not. So `activateObjects` is the group
  activation and `activateObjectsGroup` refuses.
- **The group activation through this package** (2026-11-09, over RFC, two
  programs in `$TMP` written inactive): `activateObjectsGroup` answered the
  refusal and sent no request; `activateObjects` sent one
  `POST /sap/bc/adt/activation?method=activate&preauditRequested=false`,
  answered `200` with an empty body, read as activated, and the inactive list
  named neither program afterwards. The utils cycle (`UtilsReaders.test.ts`)
  runs these steps on a program of its own.
- **No write guard** (2026-11-03, over RFC). A source read answers an `ETag`;
  a source write answers none. A source `PUT` with a stale `If-Match`, and one
  with an arbitrary `If-Match`, each answered `200`, and the write took place:
  7.40 does not act on `If-Match`. A legacy `update` given `ifMatch` sends the
  header all the same — the request is the root member's, inherited — and
  nothing guards the write; a caller that needs the guard has none on 7.40.
- **`/sap/bc/adt/core/discovery`** answers `404` "No application class found
  for URI" over RFC and `200 text/html`, empty, over HTTP — see
  [Overview](#overview).

## Validation Endpoints on Legacy

Advertised by the legacy discovery document. `validate` is measured on 7.40 SP04 for a class, interface, program, include, message class and DDL source (a free name `200`, an existing one `400` for the first five), and for a function group and module (`200`); the endpoint below that a handler uses is the one that answered:

| Endpoint | Used by |
|----------|---------|
| `/sap/bc/adt/oo/validation/objectname` | Class, Interface validation |
| `/sap/bc/adt/programs/validation` | Program validation |
| `/sap/bc/adt/functions/validation` | Function Group, Function Module validation |
| `/sap/bc/adt/ddic/views/$validation` | View validation |
| `/sap/bc/adt/ddic/ddl/validation` | DDL Source validation |
| `/sap/bc/adt/includes/validation` | Include validation |

Not advertised (their handlers are refused on legacy):

| Endpoint | Would be used by |
|----------|-----------------|
| `/sap/bc/adt/packages/validation` | Package validation |
| `/sap/bc/adt/ddic/domains/validation` | Domain validation |
| `/sap/bc/adt/ddic/dataelements/validation` | DataElement validation |
| `/sap/bc/adt/ddic/tables/validation` | Table validation |
| `/sap/bc/adt/ddic/structures/validation` | Structure validation |
| `/sap/bc/adt/ddic/tabletypes/validation` | TableType validation |

## Content Type Versioning

Legacy systems do not support versioned content types. The `AdtContentTypesBase` class provides v1/versionless headers:

| Operation | Legacy (Base) | Modern |
|-----------|--------------|--------|
| Class create | `application/vnd.sap.adt.oo.classes+xml` | `application/vnd.sap.adt.oo.classes.v4+xml` |
| Program create | `application/vnd.sap.adt.programs.programs+xml` | `application/vnd.sap.adt.programs.programs.v2+xml` |
| Function group create | `application/vnd.sap.adt.functions.groups+xml` | `application/vnd.sap.adt.functions.groups.v3+xml` |
| Function include create | `application/vnd.sap.adt.functions.fincludes+xml` (measured on 7.40 SP04; pass it as `headers`) | `application/vnd.sap.adt.functions.fincludes.v2+xml` |
| Include create | `application/vnd.sap.adt.programs.includes+xml` **only** (the v2 pair answers `400 ExceptionContentHandlerNotFound`; `B4-cycles-20261026-2019` n1-create, n1-create-alt; pass it as `headers`) | `application/vnd.sap.adt.programs.includes.v2+xml` |
| Interface create | the v5 pair `application/vnd.sap.adt.oo.interfaces.v5+xml` works, `201` (B4 i1-create) | the v5 pair |
| DDL source create | `Accept: application/vnd.sap.adt.ddlSource.v2+xml, application/vnd.sap.adt.ddlSource+xml`, `Content-Type: application/vnd.sap.adt.ddlSource+xml`, `201` (B4 d1-create) | the same |
| Message class create | `application/xml` both ways, `201` (B4 r2-m1-create) | `application/xml` |
| Function module create | `application/vnd.sap.adt.functions.fmodules+xml` both ways, `201` (B4 f1-create) | the same |
| Source artifact | `text/plain` (a class, an interface, a function module); `Content-Type: text/plain; charset=utf-8` was accepted for a program, include and DDL source write (B4 p2, n2, d2) | `text/plain; charset=utf-8` |

Headers are the caller's: the library passes them through, and the measured pairs are what the tests pass as a consumer would.

### The Accept of a metadata read is the caller's

**Class metadata on 7.40 SP04: only the unversioned media type.** Measured over
RFC on 2026-10-26, `GET /sap/bc/adt/oo/classes/<name>` answered `200`
(`content-type: application/vnd.sap.adt.oo.classes+xml`) only for exactly
`Accept: application/vnd.sap.adt.oo.classes+xml`. `…classes.v4+xml`,
`…classes.v3+xml`, `…classes.v2+xml`, the lists `v4, unversioned` and
`v2, unversioned`, and `application/xml` each answered `400`
`ExceptionContentHandlerNotFound` — not the `406` a modern system answers for
an unknown type. So no reading of a `406` sees it, and a list naming a version
the system does not know is refused whole.

`getUtils().readObjectMetadata('CLAS/OC', …)` sends the shared
default (`ACCEPT_CLASS`, v4 … v1) unless the caller gives `options.accept`;
the library passes the caller's `accept` through unchanged and sets no legacy
default of its own. Choosing the media type for 7.40 is the consumer's (the
legacy MCP server's): it sends `accept: 'application/vnd.sap.adt.oo.classes+xml'`,
as `LegacyRefusals.test.ts` does. `getClass().readMetadata()`
and a local include's send the caller's `accept` when it is given (since
adt-clients 37.4.0), and `AdtContentTypesBase`'s unversioned type as the default;
that default is measured `200`.

**Measured on 7.40 SP04 (B4):** the interface's metadata read with its default list (v5 … unversioned) answers `200` (i5-readMetadata), the include's with the v2 type answers `200` (n5-readMetadata), the DDL source's `200` (d5), the program list (v2, v1) `200`. **Not measured on 7.40:** the other versioned defaults of the same read — function group (v2, v1), function module and the rest of `getMetadataAcceptHeader`. They are candidates for a 7.40 header-probe corpus (`npm run header:discovery` in this package, which needs the root package built first; none captured on 7.40 yet).

## Discovery Reference

Measured catalogue sizes — collections advertised by `/sap/bc/adt/discovery`:

| System | Collections |
|---|---|
| Legacy on-prem, SAP_BASIS 7.40 SP04 (`B2-reads-20261023-1749` s10-discovery) | 125 |
| Legacy on-prem (BASIS ~7.40, support package not recorded) | 124 |
| Modern on-prem (S/4 HANA) | 818 |
| ABAP Cloud (a trial account and a production tenant, separately) | 918 each |

The legacy system advertises **15%** of what the modern one does, and the two
cloud captures were functionally identical — their only differences were their
own base URLs.

**Advertised is not available.** The legacy catalogue lists
`/sap/bc/adt/atc/customizing`, and a `GET` of it answers
`404 No suitable resource found`; on 7.40 SP04 the packages collection is
advertised and its item resource answers `404` over RFC. So a hit from
`fetchDiscoveryEndpoints` means the system says it has the resource; a miss is
the stronger signal.

The raw catalogues are not kept in the tree — re-fetchable from any system in
one request, and in git history for anyone who wants the exact bytes.

Use `fetchDiscoveryEndpoints(connection)` from the public API to read a specific system's catalogue at runtime.
