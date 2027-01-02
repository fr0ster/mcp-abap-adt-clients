# @mcp-abap-adt/adt-clients – Changelog

All notable changes to this package are documented here.

**This repository holds more than one package, and each keeps its own
changelog.** This file is `adt-clients`', in `packages/adt-clients`;
`packages/adt-clients-legacy` and `packages/adt-code-analyzer` have their own
([adt-clients-legacy](../adt-clients-legacy/CHANGELOG.md),
[adt-code-analyzer](../adt-code-analyzer/CHANGELOG.md)).
`@mcp-abap-adt/adt-strategies` was a package of this repository until
49.4.2 (its last release 0.30.7, tag `adt-strategies-v0.30.7`).

There is no repository-wide changelog and there will not be one. The versions
here move independently — `adt-clients` is at 19.0.0 while `adt-strategies`
starts at 0.1.0 — so a single file would be a list of entries most readers have
to skip, against versions their package never had. A monorepo that bumps every
package together can have one; this one cannot. Tags follow the same rule:
each package is tagged `<package directory>-v<version>` —
`adt-clients-v<version>`, `adt-strategies-v<version>`,
`adt-clients-legacy-v<version>`. The tags made before the
packages moved under `packages/` are `v<version>` and `adt-strategies@<version>`.

Releases go out with `npm run release:publish` at the repository root, which
publishes only the packages whose version is missing from the registry — the
same consequence of independent versions.
  
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [50.3.0] - 2027-01-02

A minor, on `@mcp-abap-adt/interfaces-adt` `^34.14.0` (was `^34.13.0`).
`@mcp-abap-adt/adt-clients-legacy` is unchanged and not released.

### Added

- **2027-01-02 — `RuntimeDumps.locateInclude({ program, include, line })`:**
  where an include of a dump's stack is in its object's source, from
  `GET /sap/bc/adt/crosstrace/urimapping`. ADT refuses an include name longer
  than 30 characters, which a class pool's includes have; SAP maps the place
  to the class and the line in its source. Measured on premise: a method
  include (`…CM003`, `…CM00D`), `…CCIMP` and a function group's include. Its
  result slot `location` is optional; left out, the member answers the
  document as it arrived. Implements `IDumpIncludeLocatable` of
  `@mcp-abap-adt/interfaces-adt`.

## [50.2.1] - 2026-12-30

### Fixed

- **2026-12-30 — `getObjectStructure()` and the CDS view's
  `checkCdsTestDoubles()` encode the object's name once.** They encoded it
  twice, so a name with a character a URL escapes (`/ABC/GROUP`, `$TMP`)
  reached SAP escaped, as `%2FABC%2FGROUP`. To the first SAP answered `200`
  with an empty structure (measured on premise). A name of letters, digits and
  `_` is sent as before.

## [50.2.0] - 2026-12-30

A minor, on `@mcp-abap-adt/interfaces-adt` `^34.13.0` (was `^34.12.0`).
Released with `@mcp-abap-adt/adt-clients-legacy` 0.19.0, whose ranges name
`^50.2.0`.

**Added:**

- **2026-12-30 — `checkWorkingArea()`** of `getProgram()` and
  `getFunctionGroup()` (the atom `IAdtWorkingAreaCheckable`): one check run
  that names no `chkrun:version`, so SAP checks each part in the caller's
  inactive version where there is one and in the active version otherwise.
  Measured on premise (S/4HANA 2025, one user, own objects): the version names
  the main program's alone; `check(…, 'inactive')` with no inactive main program
  answers a false "The REPORT/PROGRAM statement is missing, …", and
  `check(…, 'active')` misses an error in an inactive main program. `check()`
  sends what it sent. See the README's "Checking a program or a function group
  as you see it".
- **2026-12-30 — `activateObjects` and `activateObjectsGroup` take a reference
  as SAP listed it** (`IAdtListedReference`, `{ listed: { uri, type, name } }`),
  among by-name references, in the order given: the way to activate a part of
  an object (a class include, section or method). The caller reads it from the
  system's worklist (`getInactiveObjects`) itself; it is not for a value an end
  consumer supplies. It is sent as given, escaped, with no `parentUri`:
  measured on premise, with it on a program's text elements SAP left the source
  inactive and still answered `activationExecuted="true"`. By-name references
  send what they sent. See CLIENT_API_REFERENCE, "AdtUtils (Group activation
  and deletion)".

## [50.1.0] - 2026-12-29

ATC check variants and the ATC check catalogue. A minor, on
`@mcp-abap-adt/interfaces-adt` `^34.12.0` (was `^34.11.0`), whose widened
unions are breaking only for an exhaustive consumer of them (see its
changelog). Released with `@mcp-abap-adt/adt-clients-legacy` 0.18.0, whose
ranges name `^50.1.0`.

**Added:**

- **2026-12-29 — `getCheckVariant()`** (`AdtClientOnPrem`, `CHKV/TYP`), the
  handler `AdtCheckVariant`: `validate`, `create`, `readMetadata`,
  `updateMetadata`, `lock`, `unlock`, `activate`, `getVersions` /
  `getVersionSource` and the locked `delete` (`IAdtLockedDeletable`, no
  deletion check), one request each, the shapes measured on SAP_BASIS 816
  (2026-12-29: one `$TMP` variant created, written, activated and deleted;
  one version's content read on an existing variant). The variant is its
  document (`chkv:checkvariant`, Accept `application/vnd.sap.adt.chkvv4+xml`),
  written whole by a `PUT` under the caller's lock; only `LOCK` and `UNLOCK`
  are stateful; a version's content is read with Accept `application/json`.
  Every slot of `checkVariantDocuments` answers the document as it came. On premise
  only: the cloud is not measured. Exports `AdtCheckVariant`,
  `AdtCheckVariantVariant`, `CheckVariantValues`, `CHECK_VARIANT`,
  `checkVariantDocuments`.
- **2026-12-29 — `AdtRuntimeClient.getAtcCheckCatalogue()`**, the handler
  `AtcCheckCatalogue` (`IAtcCheckCatalogue`): `readFormTemplate()` (`GET
  /sap/bc/adt/atc/checkvariants/formtemplate`, Accept `application/xml`) and
  `readCheckDefaults(checkName)` (`?test=<check>`, encoded, Accept
  `application/json`; SAP answers the JSON as `text/plain`, and the read keeps
  its text byte for byte, `rawText`, as `getVersionSource` of a check variant
  does). Its own result
  set, `IAtcCheckCatalogueResults` (`formTemplate`, `checkDefaults`) with
  `atcCheckCatalogueDocuments`; `IAtcResults` is not touched.
- Tests: the request shapes of every member from the recorded answers
  (`unit/core/checkVariant/checkVariant.test.ts`), the check variant in the
  capability manifest, the activation, conditional-reader, address and header
  tables, and the conformance records (no `CHKV/TYP` sample recorded yet: a
  sample divergence). A live cycle, `check_variants/adt_check_variant`
  (on premise; creates and deletes a variant of its own in `$TMP`, and deletes
  only one whose create succeeded): `integration/core/checkVariant/`.
- Docs: README (supported types, "ATC check variants", the runtime list),
  CLIENT_API_REFERENCE ("ATC check variants", "ATC check catalogue"),
  ARCHITECTURE, ADT_OBJECT_ENTITIES (regenerated).

## [50.0.0] - 2026-12-29

A major: see [MIGRATION-50.md](docs/usage/MIGRATION-50.md). Released with
`@mcp-abap-adt/adt-clients-legacy` 0.17.0 and `@mcp-abap-adt/adt-code-analyzer`
0.3.2, whose ranges name `^50.0.0`.

**Breaking:**

- **2026-12-29 — `IAtcResults` requires `loadedResult` and `objectSet`**, the
  result slots of the two new members below: a parse strategy is the
  caller's, for every member (the owner's decision). A result set written out
  slot by slot no longer compiles as `getAtc`'s argument or the
  constructor's `results`. **Migration:** spread `...atcDocuments`, which names
  both as `rawDocument`, or add both slots
  ([MIGRATION-50.md](docs/usage/MIGRATION-50.md#an-atc-result-set-names-the-loaded-result-and-the-object-set)).
  A plain `getAtc()` needs nothing.

**Added:**

- **2026-12-29 — a stored ATC result loaded into a worklist, and one object
  set of a worklist read by name** (fr0ster/mcp-abap-adt#497). The result
  document (`getResult`) shortens each finding's text; a worklist the result
  is loaded into answers SAP's full text. Three members of `getAtc()`, one
  request each:
  - `createWorklist()` takes no check variant (`createWorklist()` or
    `createWorklist(undefined, options)`): the `POST /atc/worklists` goes with
    no query. A variant given, an empty one included, is sent as before.
  - `loadResult(worklistId, displayId, { contactPerson? })` — `PUT
    /atc/result/worklist/{worklistId}/{displayId}`, no body, `Accept: */*`,
    `contactPerson` only when given. Result slot `loadedResult`.
  - `getObjectSet(worklistId, objectSetName)` — `GET
    /atc/worklists/{worklistId}/{objectSetName}`, the worklist `Accept`, no
    query. Result slot `objectSet`.
- Measured on SAP_BASIS 816 (2026-12-29). The POST answers `200`, a bare id and
  `Location`, and the new worklist holds one `ALL` set. The PUT answers `200`
  with an empty body, also for a Display ID SAP holds no result for, so its
  status proves nothing. The worklist then uses an `IMPORTED_RESULT` set,
  which on one result left out three of five objects while saying
  `objectSetIsComplete="true"`; the `ALL` set read by name held them all.
  `contactPerson` narrows the imported set to that person's findings. A
  worklist cannot be deleted through ADT (`DELETE` answers `405`), and SAP
  removes it seven days after its last read. No part of a worklist smaller
  than one object set can be read: `timestamp`, object, type and priority
  parameters change nothing, the summary media type is `406`, and the
  object and finding URIs in the document are `404`
  (`docs/usage/CLIENT_API_REFERENCE.md`, "ATC check runs").
- `IAtcResults` gains the two slots, required (see **Breaking**), both
  `rawDocument` in `atcDocuments`.
- The live case `atc_run/adt_atc_result_worklist`
  (`integration/runtime/atc/AtcResultWorklist.test.ts`) loads a stored result
  of the test user into a new worklist and reads the worklist and its `ALL`
  set. It leaves that worklist in the system, as ADT cannot delete it.

## [49.7.0] - 2026-12-25

**Added:**

- **2026-12-25 — `AdtAdobeForm.create` takes `abapLanguageVersion`
  (`'standard' | 'cloudDevelopment'`)**, sent as `adtcore:abapLanguageVersion`
  on the `blue:blueSource`, only when given. Measured on an on-premise
  system: a form created without a language version was refused by SAP's form
  reader as a legacy form, one created with `cloudDevelopment` printed; the
  create used to have no way to say it.
  Needs `interfaces-adt` `IAdobeFormConfig.abapLanguageVersion` (34.11.0).

## [49.6.0] - 2026-12-24

**Security:**

- **2026-12-24 — axios floor raised to ^1.23.0 (GHSA-6746-99mh-37fc,
  GHSA-26pv-57r2-4g6r).**

**Added:**

- **2026-12-24 — `AdtAdobeForm.readLayout` and `readSchema` take
  `options.version` (`'active' | 'inactive'`)**, sent as `model_version`;
  absent, `inactive` for the layout and `active` for the schema, as before,
  so no existing call changes. Measured on premise on an active form:
  `active` answers the active layout; `inactive` with no inactive version,
  `422` "The model could not be retrieved from the database". The live
  cycle reads the replaced layout as the active one and that `422`.
- **2026-12-24 — `AdtAdobeForm.update`: an Adobe form's source write, which
  sets its data provider.** One `PUT` of `source/main` under the caller's
  lock (`options.lockHandle`, and `config.transportRequest` as `corrNr`),
  with the caller's headers (measured: `application/json; charset=utf-8`).
  `options.source` is the form's whole JSON document, sent as given — the
  library builds, parses and corrects nothing. The data provider is
  `generalInformation.dataprovider`, **all lowercase**: SAP skips
  `dataProvider` without a word, the `PUT` still answers `200`, and the
  activation is refused "Data Provider is empty". SAP's behaviour, measured:
  each write empties the form's generated data context until the next
  activation. A guarded write (`ifMatch`) drops the `Content-Type`'s charset,
  as the form's ETag carries the media type; measured, a guarded write with
  `application/json` (no `charset`) answered `200`. Result slot `updated`.
- **2026-12-24 — `AdtAdobeForm.readSchema`: an Adobe form's data schema (the
  XSD).** One `POST` of the ADT action `downloadxsd` carrying
  `options.modelSource`, sent with the `model_version` `options.version`
  names (`active` when absent, the measured one; `inactive` not measured); it answers the
  `actions:actionResult` whole, the XSD encoded as `readLayout`'s XDP is.
  Result slot `schema`.
- **2026-12-24 — `update` keeps the JSON byte for byte, both ways.** The
  source goes as its UTF-8 bytes, so Axios's request transform (which, under
  a JSON `Content-Type`, trims a string and wraps one that does not parse in a
  JSON string) leaves it alone; the answer is read with `rawText`, so the
  `updated` slot is the text SAP sent, its formatting kept, instead of a
  parsed and re-serialised copy.
- Both measured on S/4HANA 2025 (2026-12-24): a `$TMP` form with a `$TMP`
  data provider (class, custom entity, service definition), its data
  provider written, a layout uploaded, activated with no message, its schema
  read (a `schema` element naming the provider's entity), everything deleted.
  `adobeFormDocuments` carries the two slots; the layout action module's
  function is now `runAdobeFormAction` (internal). The live cycle
  `adobe_forms/adt_adobe_form_data_provider` runs it. Needs the
  `@mcp-abap-adt/interfaces-adt` that declares `IAdtSchemaReadable` and the
  two slots.
- **2026-12-24 — `AdtAdobeForm.updateMetadata`: an Adobe form's object
  metadata write, which lets the layout of an active form be replaced.** One
  `PUT` of the form's own address under the caller's lock
  (`options.lockHandle`, and `config.transportRequest` as `corrNr`), with the
  caller's headers (measured: `application/vnd.sap.adt.blues.v1+xml` both
  ways); `options.source`, the `blue:blueSource` document, goes as its UTF-8
  bytes and the answer is read with `rawText`, byte for byte as `update`. It
  does not lock. SAP's behaviour, measured on premise: the write opens the
  form's inactive version, its layout a copy of the active one, so `lock` →
  `updateMetadata` → `updateLayout` → `unlock` → `activate` replaces the
  layout, the data provider kept. Without it SAP answers, uploaded straight
  onto the active form, `422` `BLUE_AFF_MESSAGES` `000` "The model could not
  be retrieved from the database"; after `update` instead, an upload of
  `200` "The file is uploaded successfully" that writes nothing, and an
  activation of `E SWB_TOOL(004)` "Please upload layout and click
  Save/Check". `updateLayout`'s comment and the README say so, with an
  example. Result slot `metadataUpdated`, carried by `adobeFormDocuments`.
  The live cycle `adobe_forms/adt_adobe_form_data_provider` now replaces the
  active layout and reads it back. Needs the `@mcp-abap-adt/interfaces-adt`
  that declares the slot.

## [49.5.0] - 2026-12-24

**Added:**

- **Adobe forms (`SFPF/5F`), on premise only.** `AdtClientOnPrem` and
  `AdtClient<'onprem'>` hand out `getAdobeForm()`, gated by the on-premise
  type table of `@mcp-abap-adt/interfaces-adt` (the cloud table has no row, so
  the factory does not compile there). `AdtAdobeForm` validates a name,
  creates a form (`blue:blueSource`), reads its metadata and its source
  (`source/main`, a JSON document), locks and unlocks it, activates it, and
  deletes it under the caller's lock. Its layout (the XDP) is read and written through
  the ADT actions `download` and `upload`: `readLayout` and `updateLayout`
  take the form's source as read (`modelSource`); `updateLayout` takes the
  XDP (`layout`) and the caller's `lockHandle`, which the contract requires
  and the action does not send (on S/4HANA 2025 an upload under a lock
  without the handle read back byte for byte). The layout is sent as its
  UTF-8 bytes, neither parsed nor transcoded, so its XML declaration must
  say UTF-8 or name no encoding. Since the form is on premise only,
  `AdtAdobeForm`'s variant is `AdtAdobeFormVariant` (the variants whose table
  serves it, and 7.40's refusing handler): `AdtAdobeForm<…, 'cloud'>` does
  not compile. Measured on S/4HANA 2025,
  2026-12-24, with one `$TMP` form created and deleted; a form with no
  interface is refused activation by SAP (`SWB_TOOL(004)`, "Data Provider is
  empty"). The readings are `adobeFormDocuments`; the endpoints `ADOBE_FORM`.
  It needs the `@mcp-abap-adt/interfaces-adt` that declares the Adobe form
  contracts (`IAdtAdobeForm`, `IAdtLayoutReadable`, `IAdtLayoutUpdatable`).

## [49.4.4] - 2026-12-22

49.4.4, a patch: a message's where-used name is no longer judged.

**Changed:**

- **A message's number goes to SAP as given.** 49.4.3 refused, before any
  request, a message name with more than one `|` or a number that is not one
  to three decimal digits (`FE|1000`, `FE|A`, `FE|0752`, `FE|752|001`). SAP
  answers for any number itself — a message that does not exist is used
  nowhere — so those refusals added nothing and are gone. The name is split at
  its first `|`: the class before it, the number everything after
  (`FE|752|001` is asked about as number `752|001`, encoded, not truncated).
  A number of digits shorter than three is still padded (`FE|1` → `001`,
  `FE|75` → `075`), ADT's own spelling. Still thrown before any request: a name
  with no `|`, no class or no number (`FE`, `|752`, `FE|`) — no address can be
  built for it.

## [49.4.3] - 2026-12-22

49.4.3, a patch: one more code where-used takes; nothing else changes.

**Fixed:**

- **Where-used of a single message of a message class (`MSAG/NN`).**
  `getWhereUsed` and `getWhereUsedScope` took no message: `AdtWhereUsedCode<V>`
  left `MSAG/NN` out as having no address of its own, and
  `whereUsedObjectUri` threw for it. SAP serves it — measured on premise:
  `POST …/usageReferences?uri=/sap/bc/adt/messageclass/fe/messages/752`
  answered `200`, three references, scope `globalType="MSAG/NN"`
  (`corpus/adt/answers/read-where-used-list-message-s4-2025--01-informationsystem-usagereferences`).
  A message is now named `CLASS|NUMBER`, as a function module is named
  `GROUP|FM`: `{ object_name: 'FE|752', object_type: 'MSAG/NN' }`, asked about
  at the address ADT gives it in the class's document
  (`MESSAGE_CLASS.message`: the class lower-cased, the number in three
  digits, a shorter one padded — SAP answers `messages/1` with no references
  and `messages/0752` with `500`; `docs/usage/ERRATA.md`). The name is exactly
  `<class>|<number>`, the number one to three decimal digits (SAP's
  three-character NUMC); anything else (`FE`, `FE|752|001`, `FE|1000`, `FE|A`,
  `FE|0752`) is thrown before any request. `FUGR/I` and `CLAS/OCX` stay
  out, and activation and deletion still refuse a message, as a row of its
  class. The contract takes it too: `@mcp-abap-adt/interfaces-adt` is now
  `^34.8.0`, whose `AdtWhereUsedCode<V>` (and so `IAdtTypedWhereUsed<…, V>`)
  includes `MSAG/NN`; `utilsTypedAtoms.test.ts` holds the library's set equal
  to the contract's. Live: `integration/shared/whereUsed.test.ts`,
  `where_used_message` (on premise).

## [49.4.2] - 2026-12-22

49.4.2, a patch: the API is unchanged.

**Changed:**

- **The package reads with its own internal code; it no longer depends on
  `@mcp-abap-adt/adt-strategies`.** The one reading it applied itself — the
  abapGit facts reducer (`abapGitFacts`, `abapGitErrorFacts`) and the facts
  types its result sets name (`IAbapGitReposFacts` and the rest) — is now an
  internal module (`dist/clients/abapGit/readings/`), copied unchanged from
  adt-strategies 0.30.7 and exported from no entry point. The emitted
  declarations differ only in where those types are imported from; every
  export, signature and type is the same.
- **`@mcp-abap-adt/adt-strategies` left the repository** (its last release,
  0.30.7, stays on the registry). The readings and verdicts the tests apply
  are test code (`src/__tests__/helpers/readings/`), never published; the
  tests that only tested that package left with it. A consumer that took its
  strategies from it passes its own (`IResultStrategy`, `IAnalyse`), as
  before: this package never shipped one.

## [49.4.1] - 2026-12-21

**Fixed:**

- **`AdtBatchConnection.execute()` could leave parts unsettled and the batch
  unusable.** Four cases, each fixed so that every recorded part settles,
  `execute()` rejects with what failed first, nothing is sent again, and the
  same instance runs the next batch:
  - The wrapped connection's `getSessionType()` or `getSessionMode()` threw
    when `execute()` read the mode to restore. The queue was already taken, so
    no part ever settled, and every later `execute()` was refused as "already
    in progress". Now every part rejects with the "not sent" error whose
    `cause` is what the getter threw (a credential refusal SAP was never asked
    about reaches every part as it came), nothing is sent, and no mode is
    restored, since none was read.
  - Restoring the wrapped connection's mode (`setSessionType`) threw after the
    batch: the batch's state was not reset, and every later `execute()` was
    refused as "already in progress". The state is now reset whatever the
    restore does.
  - The envelope failed and the restore failed too: `execute()` rejected with
    the restore's error instead of the envelope's. The envelope's error — the
    same object, `undefined` included — is now `execute()`'s, and the restore's
    failure is logged at `warn` in fixed words (a logger that throws changes
    nothing). After a batch that succeeded, a restore that throws is still
    `execute()`'s rejection; the parts keep the answers they settled with.
    The restore is not retried, and what it left in the wrapped connection's
    session is the caller's.
  - The envelope's failure was a value whose inspection throws (a Proxy whose
    `getOwnPropertyDescriptor` or `defineProperty` trap throws): `execute()`
    rejected with the trap's error and the parts never settled. Such a failure
    now settles every part like any other, without the envelope's `request`
    when it cannot take one. The library's reading of a credential refusal
    answers "not one" for a value it cannot inspect, wherever it is asked, so
    a client member over the batch answers such a failure as `ok: false`
    instead of rejecting with the trap's error.
- **A long follow-up queue was lost.** Requests recorded by member
  continuations were added to the next envelope with one spread call; a queue
  too long for one call (measured at 150,000) overflowed the stack, and none of
  them ever settled. They are now added one by one.
- **A failure before an envelope was sent was labelled as its POST.** When the
  envelope's mode switch (`setSessionType`), the logger's `debug` or the lookup
  of the wrapped connection's `makeAdtRequest` threw, the parts of that
  envelope rejected with that error, and the envelope's
  `request` (`POST …/batch`) was written onto it, though nothing was sent.
  Those parts are now "not sent", like every later part, with the error as
  `cause`, and nothing is written onto it.
- **abapGit's new forms could report an identity provider's answer as SAP's.**
  A thrown value's answer was read from its own `response` or, failing that,
  from its `cause`'s. Every credential refusal leaves as `noResponse` (since
  46.2.0), so the `cause` was read only from values not recognised as one —
  among them a refusal whose shape cannot be read, whose cause may hold a
  provider's `401`. Only the value's own `response` is read now.
- **A credential refusal was inspected twice.** A value that answered the
  second inspection differently could get the envelope's `request` written
  onto it. It is now inspected once, and that answer decides both what the
  unsent parts receive and whether the request is written.
  `docs/usage/BATCH.md`.

## [49.4.0] - 2026-12-14

On `@mcp-abap-adt/interfaces-adt` ^34.7.0 (was ^34.6.0), and on
`@mcp-abap-adt/adt-strategies` ^0.30.6 (was ^0.30.5), which declares the same
`interfaces-adt` range. A minor: with 34.7.0 the SAP_BASIS 7.40 variant gains
two capabilities at type level. The legacy client's type gates are evaluated
through this package's copy of interfaces-adt, so
`@mcp-abap-adt/adt-clients-legacy` 0.14.0, which serves the two members on
7.40, goes with this release.

**Added:**

- **The version history of an include and a function group on the 7.40
  variant.** `ADT_TYPES_BASIS_740` of interfaces-adt 34.7.0 lists `versions`
  for `PROG/I` and `FUGR/F` (measured on 7.40 SP04, 2026-12-14), so
  `getInclude().getVersions` / `getVersionSource` and
  `getFunctionGroup().getVersions` / `getVersionSource` compile on
  `AdtClient<'basis740'>` too. No code of this package changed: the members
  send the same requests as on premise (`…/source/main/versions`, then
  `GET <contentUri>`).

## [49.3.0] - 2026-12-14

On `@mcp-abap-adt/interfaces-adt` ^34.6.0 (was ^34.5.0), and on
`@mcp-abap-adt/adt-strategies` ^0.30.5 (was ^0.30.4), which declares the same
`interfaces-adt` range, so this package, adt-strategies and
adt-clients-legacy all take 34.6.0 (with 34.5.0 under adt-strategies, the
exact typechecks failed with TS2742). A legacy
consumer upgrades `@mcp-abap-adt/adt-clients-legacy` to 0.13.2 with it:
0.13.1 accepts 49.3.0 as its peer, and its absent domain and data element
handlers would inherit `getVersions` unrefused, sending the request to a 7.40
system.

**Added:**

- **Version lists of a domain and a data element, on premise.** `AdtDomain`
  and `AdtDataElement` implement `IAdtVersionListable` (interfaces-adt
  34.6.0): `getVersions(config, options?)` lists the Atom feed, one GET
  answered through the result set's `versions` slot (`rawDocument` in the
  shipped sets; adt-strategies' `objectVersions` reads the feed into entries).
  Gated by `ADT_TYPES_ONPREM`, which lists `versionList` for `DOMA/DD` and
  `DTEL/DE` since interfaces-adt 34.6.0: the member compiles on
  `AdtClientOnPrem`, not on the cloud client or the default modern one. There
  is no `getVersionSource`: SAP refuses an entry's content with `403
  ExceptionActionNotSupported` ("Request version for DTEL is not supported",
  `BLUE_SDK_MSGS 041`) for every `Accept` and every revision tried. Measured
  on premise (SAP_BASIS 816, 2026-12-14):

  | handler | feed |
  |---|---|
  | `getDomain()` | `/sap/bc/adt/ddic/domains/{name}/versions` |
  | `getDataElement()` | `/sap/bc/adt/ddic/dataelements/{name}/versions` |

  `AdtDomain` and `AdtDataElement` carry the client's variant (`V`, as
  `AdtFunctionGroup` does), so `getDomain()` and `getDataElement()` answer
  `AdtDomain<…, V>` and `AdtDataElement<…, V>`. Live:
  `integration/core/versions/onPremVersions.test.ts` (`domain_versions`,
  `data_element_versions`), read only, off until the overlay names the
  objects (`docs/development/TEST_CONFIG_SCHEMA.md`). See
  [Object version history](docs/usage/CLIENT_API_REFERENCE.md#object-version-history).

**Changed:**

- **The two result sets require the `versions` slot.** `getDomain(results)`
  and `getDataElement(results)` take `AdtDomainResults` and
  `AdtDataElementResults` (exported): interfaces-adt's `IDomainResults` and
  `IDataElementResults` with `versions` required, since the new member reads
  its answer through it. `domainDocuments` and `dataElementDocuments` name it
  (`rawDocument`), so a set spread from them and left to inference (or checked
  with `satisfies`) is unchanged. **Migration:** a result set written out in
  full, without spreading the shipped one, adds `versions` (`rawDocument`, or
  a strategy of its own); a set annotated as `IDomainResults` or
  `IDataElementResults` keeps the slot optional even when spread, so annotate
  it as `AdtDomainResults` or `AdtDataElementResults`, or check it with
  `satisfies` instead. Until it does, the factory call does not compile.
  Released as a minor, as interfaces-adt 34.6.0 was: the member is new and a
  spread set is untouched.

## [49.2.0] - 2026-12-14

On `@mcp-abap-adt/interfaces-adt` ^34.5.0 (was ^34.3.0), and on
`@mcp-abap-adt/adt-strategies` ^0.30.4 (was ^0.30.0), which declares the same
`interfaces-adt` range, so the installed tree holds one copy of it. A legacy
consumer upgrades `@mcp-abap-adt/adt-clients-legacy` to 0.13.1 with it:
0.13.0 accepts 49.2.0 as its peer, and its include, function group and
service binding handlers would inherit the new version members unrefused,
sending their requests to a 7.40 system.

**Added:**

- **Version reads on a program include, a function group and a service
  binding, on premise.** `AdtInclude`, `AdtFunctionGroup` and
  `AdtServiceBinding` implement `IAdtVersionable`: `getVersions(config,
  options?)` lists the Atom feed, `getVersionSource(contentUri, options?)`
  reads one version, each one GET answered through the result set's
  `versions` and `versionSource` slots (`rawDocument` in the shipped sets;
  adt-strategies' `objectVersions` reads the feed into entries). Gated by
  `ADT_TYPES_ONPREM`, which lists `versions` for `PROG/I`, `FUGR/F` and
  `SRVB/SVB` since interfaces-adt 34.5.0: the members compile on
  `AdtClientOnPrem`, not on the cloud client or the default modern one.
  Measured on premise (SAP_BASIS 816, 2026-12-14):

  | handler | feed | a version's content (`Accept`) |
  |---|---|---|
  | `getInclude()` | `/sap/bc/adt/programs/includes/{name}/source/main/versions` | `text/plain` |
  | `getFunctionGroup()` | `/sap/bc/adt/functions/groups/{name}/source/main/versions` (`…/{name}/versions` is `404`) | `text/plain`, the function pool's main program |
  | `getServiceBinding()` | `/sap/bc/adt/businessservices/bindings/{name}/versions` | `application/json`: `formatVersion`, `header`, `bindingType`, `bindingTypeCategory`, `services` — read as the text SAP sent (`rawText`; a connector that honours it, such as `@mcp-abap-adt/connection` 25.2.0 or later, keeps it unparsed) |

  A class enhancement's includes (`<enhancement name padded with "=" to
  30>E` and `…EIMP`) read through the include versions, whose feed answers
  where their `/source/main` is refused. `getInclude()` no longer says an
  include is not versionable. Live:
  `integration/core/versions/onPremVersions.test.ts`, read only, off until the
  overlay names the objects (`object_versions.test_cases[…]`,
  `docs/development/TEST_CONFIG_SCHEMA.md`). See
  [Object version history](docs/usage/CLIENT_API_REFERENCE.md#object-version-history).

**Changed:**

- **The three result sets require the version slots.** `getInclude(results)`,
  `getFunctionGroup(results)` and `getServiceBinding(results)` take
  `AdtIncludeResults`, `AdtFunctionGroupResults` and `AdtServiceResults`
  (exported): interfaces-adt's `IIncludeResults`, `IFunctionGroupResults` and
  `IServiceResults` with `versions` and `versionSource` required, since the
  new members read their answers through them, as `AdtUtilResults` does for
  the outline and the navigation. `includeDocuments`,
  `functionGroupDocuments` and `serviceDocuments` name both (`rawDocument`),
  so a set spread from them and left to inference (or checked with
  `satisfies`) is unchanged. **Migration:** a result set written out in full,
  without spreading the shipped one, adds `versions` and `versionSource`
  (`rawDocument`, or a strategy of its own); a set annotated as
  `IIncludeResults`, `IFunctionGroupResults` or `IServiceResults` keeps the
  two slots optional even when spread, so annotate it as the package's
  `AdtIncludeResults`, `AdtFunctionGroupResults` or `AdtServiceResults`, or
  check it with `satisfies` instead. Until it does, the factory call does not
  compile. Released as a minor, as interfaces-adt
  34.5.0 was: the members are new and a spread set is untouched.

## [49.1.1] - 2026-12-05

**Fixed:**

- **Two failures did not name the request that produced them.**
  `IAdtError.request` (`{ method, url }`) was empty on a non-`2xx` status a
  connection resolved instead of rejecting — a `406` or `415` among them —
  and a batch part SAP refused inside its envelope rejected with its answer
  alone. A caller deciding by the request's method (a `406` to a read is
  another matter than one to a write) had nothing to read. A resolved refusal
  now carries the request its answer carries: the `{ method, url }`
  `withRequestTrace` puts on every answer of a connection a client was given,
  the same request a refusal that was thrown names. `AdtBatchConnection`
  rejects a refused part with that part's own `{ method, url }` beside its
  `response`, whether or not a request trace sits above the batch. Every other
  failure names the request it named before. `AbapDebugger` and
  `AmdpDebugger` now trace the connection they are given, as the clients and
  `AdtUtils` do, so their failures name their request too (their session
  handling is unchanged); `AdtAbapGitClient` stays untraced. README
  ("Accept Negotiation"): reading `request.method` before a resend.
  `docs/usage/BATCH.md`,
  `docs/usage/CLIENT_API_REFERENCE.md` ("`IAdtError`").

## [49.1.0] - 2026-12-04

On `@mcp-abap-adt/interfaces-adt` ^34.3.0.

**Added:**

- **`getSqlQuery` takes `lineBreak`** (`IGetSqlQueryParams.lineBreak`,
  `SqlLineBreak`: `'crlf'` or `'lf'`): the line break every line of the
  statement is sent with. Not given is `'crlf'`.

**Fixed:**

- **On SAP_BASIS 751 a wrapped statement was refused as one line.**
  `getSqlQuery` broke a line longer than 255 with LF, and 751 ends a line of
  the freestyle statement only at CRLF: the statement stayed one line, refused
  as "Maximum number of character exceeds 255 in line 1" (mcp-abap-adt#363).
  Every line break now goes out as CRLF by default — the ones the wrap inserts
  and the caller's (LF, CR or CRLF), wherever they stand, inside a literal too.
  Newer releases replace CRLF and CR by LF and split at LF
  (`CL_ADT_REST_PLAIN_TEXT_HANDLER`), so they treat CR, LF and CRLF alike and
  CRLF ends a line on every release. A statement with no line break whose line
  fits is still sent as given.

## [49.0.1] - 2026-12-01

On `@mcp-abap-adt/interfaces-adt` ^34.2.1, `@mcp-abap-adt/interfaces-adt-connection`
^5.3.1 and (dev) `@mcp-abap-adt/connection` ^25.2.2.

**Fixed:**

- **A read whose answer the caller holds downloads it again.** Every `read`
  and `readMetadata` of an object handler, and `getUtils()`'s
  `readObjectSource` / `readObjectMetadata`, take `ifNoneMatch`: sent as
  `If-None-Match` with `admitNotModified`, exactly when given; the rest of the
  request is unchanged. A `304` — resolved, or thrown with the answer attached
  by a connection that does not honour `admitNotModified` — is a success with
  `notModified: true`, read from that answer, and `analyse` is not asked to
  judge its empty body. Every other status keeps its verdict; without
  `ifNoneMatch` a `304` stays a failure, and a `200` never carries
  `notModified`. The request function behind each read sends through one seam
  (`sendRead`), which marks its answer as a conditional read's; `answering`
  reads the mark and drops it, so it serves exactly one answer. The request
  functions that took no options for it (`getIncludeSource`,
  `getIncludeMetadata`, `readFunctionIncludeSource`, `readFeatureToggle`,
  `getTransport`) take an optional one, and the option types of the include's,
  the message class's and its message's, the service binding's and the
  transport request's reads gain `ifNoneMatch`. SAP's `304` is measured for a
  program, a program include, an interface, a function group, a class's local
  includes and a class's metadata (`IReadOptions.ifNoneMatch`); a class's own
  `source/main` and any other read may answer `200`, a whole answer. README, "Reading only if the object changed".
- `AdtBatchConnection` refuses a request with `admitNotModified`, like `noLog`
  and `noResend` (`BATCH_REFUSES_FLAGGED`), before anything is queued.

## [49.0.0] - 2026-11-29

A major: see [MIGRATION-49.md](docs/usage/MIGRATION-49.md). On
`@mcp-abap-adt/interfaces-adt` ^34.2.0 (was ^33.0.0) and
`@mcp-abap-adt/adt-strategies` ^0.30.0.

**Breaking:**

- **C7 of the owner's rule — one member, one endpoint, one request** (#336):
  every `activate` sends the activation alone (`answeringActivation` is gone;
  the caller reads the inactive list), and `AdtTableSettings.patchMetadata` is
  gone, split into the read and `patchTableSettings`, with
  `TableSettingsPatchConfig` and the `variant: 'cloud'` constructor option;
- **Node 22 or later** (#317): `engines.node` is `>=22`.

What it carries, by pull request of fr0ster/mcp-abap-adt-clients:

- #334 (fr0ster/mcp-abap-adt#391): no bound of the library's own on the data
  preview, quick search, ATC run and object types;
- #335 (#305): type groups, `getTypeGroup()` (interfaces-adt 34.0.0);
- #336: the C7 split above;
- #337 (fr0ster/mcp-abap-adt#401, PR A): `AdtUtils.getNavigationTarget` and
  `getObjectOutline` as declared atoms;
- #341 (fr0ster/mcp-abap-adt#404): the support reads — the definitions of
  application log objects, application job catalogs and templates, and the
  ABAP keyword documentation;
- #342: a lock leaves the registry only when SAP released it, in every
  handler's unlock;
- #338, #339, #340: CI cancels a pull request's superseded runs; the live
  baseline follows what SAP and the connection answer; the abapGit unlink case
  asserts what unlink does (nothing in the published package changes);
- #317: the tests on node:test, and Node 22 or later;
- #343 (fr0ster/mcp-abap-adt#401, PR B): `getNavigationTarget(uri, { source })`
  sends the source as the body (interfaces-adt 34.1.0), and with
  interfaces-adt 34.2.0 ABAP cloud's `PROG/I` row lists `mainPrograms`: a
  cloud client's `getInclude().readMainPrograms` now compiles, as on premise.

### Added

- **Type groups (`TYPE/DG`): `getTypeGroup()`**, `AdtTypeGroup`,
  `TypeGroupValues`, `typeGroupDocuments` and the address record `TYPE_GROUP`
  (fr0ster/mcp-abap-adt-clients#305, interfaces-adt 34.0.0). One request per
  member: `validate`, `create`, `readMetadata`, `read`, `update`, `lock`,
  `unlock`, `activate`, `getVersions`, `getVersionSource` and `delete` — a
  `DELETE` under the caller's lock with no deletion check
  (`IAdtLockedDeletable`). The name goes into every address and body as the
  caller gave it, never case-folded, and `buildObjectUri` keeps a `TYPE/DG`
  name as given too; the description is sent whole. ABAP Cloud is served
  `validate`, the reads and the versions: its row lists no write. See
  [Type groups](docs/usage/CLIENT_API_REFERENCE.md#type-groups-gettypegroup)
  and [ERRATA](docs/usage/ERRATA.md#type-groups-what-their-answers-say).
- **`AdtClient.getApplicationJobCatalog()` and `getApplicationJobTemplate()`**
  (`ApplicationJobCatalog`, `ApplicationJobTemplate`, `applicationJobDocuments`):
  `getObject` (`application/vnd.sap.adt.blues.v2+xml`) and `getSource`
  (`application/json`), one `GET` each, `version` and `accept` as given. Measured
  `200` on ABAP cloud and on premise, an absent name `404` (2026-11-28).
- **`AdtClient.getApplicationLog()`**, gated by the type tables, answering the
  handler `AdtRuntimeClient.getApplicationLog()` answers.
- **`AdtRuntimeClient.getKeywordDocumentation()`** (`KeywordDocumentation`,
  `keywordDocumentationDocuments`): `query`, `topic` and `position`, one `GET`
  each on `/sap/bc/adt/docu/abap/langu`, `language`, `version` and `format`
  sent only when given, as given, `''` included. See ERRATA for the no-hit
  `200`, the topic form missing from discovery and the `500` of an unknown
  `version`.
- **The address records** `APPLICATION_LOG`, `APPLICATION_JOB_CATALOG`,
  `APPLICATION_JOB_TEMPLATE` and `KEYWORD_DOCUMENTATION`, exported.
- **`accept`** on both application log reads.
- **`AdtUtils.getNavigationTarget(uri, options?)`** — one `POST /sap/bc/adt/navigation/target`:
  where a reference leads. `uri` is sent as the query value, encoded once; `filter`,
  `fullname` only when given; `application/xml` by default; no body; its answer through the
  `navigationTarget` slot (fr0ster/mcp-abap-adt#401).
- **`getNavigationTarget(uri, { source })`** (interfaces-adt 34.1.0): the source the
  navigation starts in, sent exactly as given as the `text/plain; charset=utf-8` body; still
  one stateless request. Without `source`, no body and no `Content-Type`, as before. SAP's
  handler reads the body as the editor's source: a local class's link with its include's
  source answers its `CLASS … DEFINITION` (measured on premise, 2026-11-29; ERRATA,
  "Navigation on an event…").
- **`AdtUtils` implements `IAdtObjectOutlineReadable` and `IAdtNavigationTargetReadable`**
  (interfaces-adt 34.0.0): a consumer's contract composed from the atoms reaches both members.
- Corpus: navigation answers recorded on ABAP cloud and on premise.
- ERRATA: a source position's end stops before the period; a function group include's
  outline answers the whole group; a local method's definition link by system; `HEAD` on a
  source is refused.
- **`patchTableSettings(read, changes, variant)`**, typed by the declared
  system kind (on premise neither the change nor the answer carries
  `isWritableByAMDP`), with `TableSettingsPatch`,
  `TableSettingsPatchRefusal` and `ITableSettingsPatchRead`: the settings read
  with `changes` overlaid — sends no request. Every setting not named as read,
  `buffering` field by field, `translation` by its value, the cloud's
  `isWritableByAMDP` as read unless named; refuses
  (`area-key-fields-need-type-g`) an `areaKeyFields` change whose resulting
  type is not `G`.

### Fixed

- **A lock leaves the client's registry only when SAP released it.** Every
  handler's `unlock` drops the registry entry only when SAP answered the
  UNLOCK with a 2xx, before any `analyse` runs; a refused (`403`), failed
  (`500`) or unanswered UNLOCK keeps it, so `unlockAll` can still release a
  lock SAP still holds. One request either way. Before, all but the table
  settings and the text elements dropped the entry whatever SAP answered.
- **A LOCK SAP granted is success.** A `LOCK` answered `2xx` with a handle is
  answered as success without asking the caller's `analyse`, and recorded in
  the registry: SAP builds the handle only from an enqueue entry it holds
  ([ERRATA](docs/usage/ERRATA.md#a-lock-handle-means-sap-holds-the-lock)).
- **The include, the service binding and a message's two locks are recorded**
  in the client's registry, as every other lockable handler's; before, none
  was. A message's own lock (`lockMessage`) leaves it on SAP's 2xx for
  `unlockMessages`; its class's lock for the save (`lockClassForMessage`)
  shares the class's key, so the class's `unlock` releases it.

### Changed (breaking)

- **Node 22 or later: `engines.node` is `>=22`** (was `>=18.0.0`). Node 18 and
  20 are no longer supported; the packages follow the Node lines SAP BTP Cloud
  Foundry offers, 22 and 24, and CI runs on both
  (fr0ster/mcp-abap-adt-clients#317). See
  [MIGRATION-49.md](docs/usage/MIGRATION-49.md#node-22-or-later).

- **Every activation member sends the activation alone.** Each handler's
  `activate`, `getClass().activateTestClasses` and `getUtils().activateObjects`
  send `POST /sap/bc/adt/activation` and call `analyse` with the verdict and the
  answer, never a context. After a checklist that does not state its outcome
  (`activationExecuted="false"` with no message, or no `activationExecuted` and
  only `W`/`I`/`S` messages) they no longer read
  `GET /sap/bc/adt/activation/inactiveobjects`: the caller reads it
  (`getInactiveObjects`, adt-strategies' `readUnstatedActivation` says when)
  and hands it to `analyseActivation` as `context.activation`. With
  `analyseActivation` alone such an answer is now "not decided".

- **A utilities result set names `objectOutline` and `navigationTarget`.**
  `getUtils(results)` and `AdtUtils` take `AdtUtilResults` (exported):
  interfaces-adt's `IUtilResults` with both slots required, since
  `getObjectOutline` and `getNavigationTarget` read their answers through
  them. `utilDocuments` names both (`rawDocument`). See
  [MIGRATION-49.md](docs/usage/MIGRATION-49.md#a-utilities-result-set-names-the-outline-and-the-navigation).

### Removed (breaking)

- **`answeringActivation`**, and with it the activation exchange and this
  package's copy of the activation reading (`activationReading.ts`, the copy of
  adt-strategies' `severity()`). A handler class built on the package answers
  with `answering`.
- **`AdtTableSettings.patchMetadata`** and the type **`TableSettingsPatchConfig`**
  (interfaces-adt decision 51, superseded by 53). A settings change is the
  caller's `readMetadata`, `patchTableSettings` and `updateMetadata` with the
  read's ETag. With it went its runtime checks before the PUT (a failed read, a
  read without an ETag, an incomplete document, a declared cloud read without
  `ts:isWritableByAMDP`, a change set naming no setting): the caller checks
  them, adt-strategies' strict readings throw for an incomplete or a cloud
  read without the flag, and an empty change set does not compile.
- **The `variant: 'cloud'` constructor option of `AdtTableSettings`**
  (`TableSettingsVariantOption`): `patchMetadata`'s cloud check was its only
  reader. `AdtClientCloud.getTableSettings()` still answers a `'cloud'`-typed
  handler.

### Tests and docs

- Every capability-manifest member issues exactly one request
  (`behaviour.test.ts`); every activation member sends the POST alone after a
  silent and an unstated checklist (`activationOneRequest.test.ts`); the uris
  each activation names are pinned against `buildObjectUri`
  (`activationNamesItsUris.test.ts`); the caller's recipe
  (`helpers/activationJudged.ts`) gives 48.0.0's verdicts on every recorded
  answer (`activationEquivalence.test.ts`); the settings change is counted call
  by call (`patch.test.ts`). The live suites read the list and patch the
  settings as a caller. README, CLIENT_API_REFERENCE, ERRATA, DECISIONS
  (decision 20) and MIGRATION-49.
- **The tests run on node:test** (fr0ster/mcp-abap-adt-clients#317), Jest and
  its configuration gone: every test file in a process of its own through
  `tools/run-tests.mjs`, over the test build; the live harness's setup and
  teardown in the runner's process, the session marker
  `.test-shared-session.json`. A path is an exact source path, never a
  pattern; Node 22.3.0 or later. Nothing in the published package changes.
  See [RUNNING_TESTS.md](docs/development/RUNNING_TESTS.md).

fr0ster/mcp-abap-adt#391: the library picks no bound of its own. A bound the
caller gives goes out exactly as given, `0` included; without one the request
carries none, and SAP's own bound applies. Measured on the BTP ABAP environment
(2026-11-27).

### Fixed

- **A namespaced application log object name** was written into the path raw,
  as several segments; it is now one segment, percent-encoded with its case
  as given (the name goes to SAP exactly as given). Measured `200` on premise for
  the `%2f` names, and on ABAP cloud at the upper-, mixed- and lowercase
  addresses alike (2026-11-28).

- **`getSqlQuery` sends `row_number` as given, and no `rowNumber` without
  one.** A missing or `0` bound was sent as 100. Without `rowNumber` SAP answers
  100 records (selections of 163, 249, 1716 and 8466 measured); it refuses `0`,
  a negative number and 2147483647 with `400`, and 2147483646 was the largest
  it accepted.
- **`search` sends `maxResults` as given, and none without one.** A missing or
  `0` bound was sent as 100. Without `maxResults` the quick search answers 200
  hits (of 8886 measured), and `maxResults=0` answers 200 too.
- **`getAllTypes` sends no `maxItemCount` without one.** A missing one was
  sent as 999. Without it SAP answers 100 object types of 375, `0` the same;
  999 and 100000 answer all 375.
- **`getTableContents` sends `max_rows` as given, and no `rowNumber` without
  one.** A missing or `0` bound was sent as 100. `/datapreview/ddic` without
  `rowNumber` answers 101 records and ignores `0`.
- **`getAtc().startRun` sends no `maximumVerdicts` without one.** A missing cap
  was sent as 100; SAP accepts a run payload without the attribute. A cap given
  is still refused before the request when it is not a positive integer.

### Documentation

- **ERRATA, "The debugger freeing its session is answered as an ICF 500":**
  SAP's `400` "Session no longer exists" on the next request reaches the
  caller as the connection's verdict since `@mcp-abap-adt/connection` 22.0.1 —
  a failure with `sessionError: 'ADT_SESSION_REPLACED'` and no response
  (on premise, 2026-11-28, connection 25.2.0). The library passes it on as it
  came; no code changed.

## [48.0.0] - 2026-11-27

fr0ster/mcp-abap-adt-clients#304: this package's `src` holds no cast but
`as const`, no `any`, no value narrowed by hand after it was widened to
`unknown`, no regular expression and no type predicate over a typed value — a
guard test (`sourceRules.test.ts`, over `tools/sourceRules.js`) refuses each,
with no baseline. The types now say what each member needs and answers, which
is the reason for the major. On `@mcp-abap-adt/interfaces-adt` ^33.0.0 and
`@mcp-abap-adt/adt-strategies` 0.29.0. The migration note is
[`docs/usage/MIGRATION-48.md`](docs/usage/MIGRATION-48.md).

### Changed (breaking)

- **D1: a member requires what addresses the object.** Every member that
  addresses one object takes interfaces-adt's identity: the object's own name,
  its parent where it has one (a function module and a function include name
  their group), and a field the member sends (a function module's `validate`
  its description, a program's and an include's their package, the
  enhancement's `readMetadata` its `enhancementType`, which names the read's
  Accept).
- **A create names every field its request builder reads**: `description` on
  the behaviour definition, function group, function module, interface,
  metadata extension, structure and service binding; the binding's
  `serviceName`, `serviceDefinitionName`, `serviceVersion` and
  `bindingVariant`; the enhancement's `enhancementType`. An absent one was a
  `TypeError` at run time.
- **C7: a write requires its lock handle, and its source** (`IAdtLockedWrite`,
  `AdtRequiredUpdateOptions<'source'>`): no member locks for itself. The
  binding's publication (`getServiceBinding().update`) and the transport's
  document (`getRequest().updateMetadata`) are lock-free and refuse a
  `lockHandle` by type. A function group's and a feature toggle's write send the
  handle given in every case.
- **C7: a message class message is four members, one request each** —
  `lockMessage`, `lockClassForMessage`, `update` (an upsert, or with
  `removeMessage: true` a removal: one PUT of the class document the caller
  read, under both handles) and `unlockMessages`. Its `create` and `delete` are
  gone; the old six-request chain is the caller's recipe, which sends the same
  requests in the same order, the 403 fallbacks included.
- **D3: every member generic in its failure is the overload pair** of
  interfaces-adt 32: generic with `analyse` required, answering
  `IAdtResponse<T, E | IAdtError>` (abapGit's new forms
  `E | IAbapGitStructuredError`), and plain, answering `IAdtResponse<T>`. A call
  naming `E` without `analyse` no longer compiles; a strategy's own failure
  field is read after narrowing. **C3**: the library's own verdict stands where
  no answer came back and `analyse` cleared it, and the helpers answer the union
  without a cast. `getUtils().readObjectSource` / `readObjectMetadata` take the
  pair with the parent before the options (`ParentedArgumentsBefore`).
- **C1: `AdtBatchConnection.makeAdtRequest` takes no type parameters**; it
  answers `IAdtWireResponse`, `data` `unknown`.
- **C2: `AdtClientsWS.request` is typed by a reader**: plain it answers
  `unknown`; with `{ read }`, what the reader makes of the payload. A reader that
  throws rejects that request alone.
- **C4: the old abapGit `link` and `checkExternalRepo` forms are removed**
  (interfaces-adt 32).
- **D4: the abapGit client takes a facts reader for every slot.**
  `new AdtAbapGitClient(connection, { results })` passes all 14
  (`FactsReaders<T>`, spread `abapGitFactsDefaults`) and names `T`;
  `AdtAbapGitClient.create` fills them.
- **D4: values from outside the type system are shape-checked** where they
  fill a typed field: a thrown value's `message` only when a string, its
  `response` only when an object with an integer `status`, its `request` as its
  string `method` and `url`; a batch part's `params` a string, a
  `URLSearchParams` or a plain object of string, number or boolean values, else
  `BATCH_REFUSES_PARAMS`.
- **interfaces-adt ^33.0.0** (was ^31.0.0; 32.0.0 is #304's contract, 33.0.0
  requires a create's fields in its configs too): a full config literal of
  those seven types gives the fields, and a partial of one no longer takes an
  explicit `undefined` for them (`exactOptionalPropertyTypes`).
- **A message removal is read by the `deleted` strategy** (the old `delete`
  read it with `written` and cast it); a batch part's `params: null` is
  refused (`undefined`, omitted, still adds no query); the message's
  `lockMessage`, `lockClassForMessage` and `unlockMessages` take
  `options.timeout` and send it, as the old chain did on every request.
- **K5: a rejection with `null` or `undefined`** is rethrown as it came, not as
  a `TypeError` of the library's own.
- **D2 (adt-strategies 0.29.0): a trace reading throws on a missing required
  field.**

### Changed

- Every regular expression is a scanner (`utils/scan.ts`: the multipart
  reader, the where-used scope rewrite, the discovery hrefs, the cloud host
  test), each held to the regex's answers by a differential test.
- Every parsed document and thrown value is read through typed readers
  (`utils/ownValue.ts`); the profiler dispatches its views through a map typed
  per view; an abandoned enhancement lock is released with the type it was
  taken with.

### Removed

- `lock.ts`'s `lockMessageIfGranted` and `lockClassForMessageOrPlain`; the
  message's `create` and `delete`.

### Documentation

- `docs/usage/MIGRATION-48.md`; the README's migration list, "Strategies"
  (the failure type) and "`update()` writes the whole content" (the lock is
  yours); `CLIENT_API_REFERENCE.md` (the message class, `ifMatch`, the
  activation example, abapGit's forms), `BATCH.md`, `OBJECT_LIFECYCLE.md`,
  `CHECK_LOCAL_TEST_CLASS.md` and `docs/architecture/ARCHITECTURE.md`.

## [47.0.2] - 2026-11-23

Documentation only, released with `@mcp-abap-adt/adt-strategies` 0.28.2 (published
first; the range is now `^0.28.2`, so the behaviour documented is the one
installed). No code or type change.

### Fixed

- **`docs/usage/ERRATA.md`** (shipped in the package) matches adt-strategies
  0.28.2: the transport entry says `transportObjectEntries` leaves out a
  `tm:abap_object` without a name or a type, and that the complete
  readings — the new `transportObjectEntryList`, and `transportItem`'s task
  item — answer it in `incompleteEntries` and count it.
- **`docs/usage/CLIENT_API_REFERENCE.md`** (shipped) says the same for
  `readObjects()` with `transportObjectEntries` /
  `transportObjectEntryList` and with `transportItem(number)`.

## [47.0.1] - 2026-11-23

Documentation only, released with `@mcp-abap-adt/adt-strategies` 0.28.1 (published
first; the range is now `^0.28.1`, so the behaviour documented is the one
installed). No code or type change.

### Changed

- **`docs/usage/ERRATA.md`** (shipped in the package) matches adt-strategies
  0.28.1: a new entry, "A node SAP cannot load is answered as a tree line"
  (`SEU_ADT 101`, answered by `utilNodeContents` as `notLoaded`; a node
  without its name, technical name or URI in `incompleteObjects`), and the
  transport entry now says `transportItem(number)` picks the item by the
  number asked.
- **`docs/usage/CLIENT_API_REFERENCE.md`** (shipped) states the same
  selection rule for `transportItem(number)`.

## [47.0.0] - 2026-11-22

Released with `@mcp-abap-adt/adt-strategies` 0.28.0 (published first; the
range is now `^0.28.0`), on `@mcp-abap-adt/interfaces-adt` `^31.0.0`. A major:
the breaking changes below. Migration:
[`docs/usage/MIGRATION-47.md`](docs/usage/MIGRATION-47.md).

### Breaking

- **`INamedItem.description` is optional** (it was `string`), as in
  adt-strategies 0.28.0, whose `utilNamedItems` fills the `types` slot and
  leaves an absent description absent. With the two disagreeing, the
  documented pairing `getUtils({ ...utilDocuments, types: utilNamedItems })`
  failed to compile against this package's `INamedItem` (TS2322); pinned by
  `unit/shared/namedItemPairing.test.ts`. A strict consumer that reads
  `item.description` as a `string`, or forwards the item where a required
  `description` is declared, no longer compiles. No other type is declared
  both here and in adt-strategies.
- **`SystemMessages.getById`, `getSystemMessage` and the `message` slot of
  `ISystemMessagesResults` / `systemMessagesDocuments` are removed.** They
  asked for `/runtime/systemmessages/{id}`, a route SAP does not register:
  `CL_STSK_ADT_RES_APP->register_resources` (l. 31-48, the same on premise
  and on the cloud) registers the collection alone. `SystemMessages`
  implements `ISystemMessages` without `getById`. Each listed message
  carries its text, id, creation and author.
- **The system-message readings lose `severity`, `validFrom` and `validTo`**
  (adt-strategies `ISystemMessageEntry`): SAP writes none of them
  (`CL_STSK_ADT_RES_SYSTEM_MESSAGE`, `lcl_atom_service->map_feed_entry`); the
  entry carries `messageId`, `text` (every line), `createdOn`, `createdBy`,
  `author`, `updated`.
- **The gateway error readings' entries changed shape** (adt-strategies
  `IGatewayErrorEntry`, every field optional): `transactionId` is the
  `Transaction ID` cell (it was the `atom:id`), `username` the name alone
  (`userId` beside it), the title's prefix is `kind`; new `opid` and
  `detailUri`. `feedGatewayErrorDetail` refuses an answer that names no
  error (an unknown OPID's empty skeleton, an empty body).

- **The types a constructing or exhaustive caller writes against changed**
  (adt-strategies 0.28.0, the shapes these readings answer):
  - `IGatewayErrorDetail`: `serviceInfo`'s six fields, `errorContext.errorInfo`
    and `sourceCode.errorLine` are optional; `errorContext.tree`
    (`IGatewayContextNode[]`) is **required** — a caller that builds detail
    values (a test double, a fixture) adds it.
  - `IGatewayException.text` is optional.
  - `IWhereUsedReference.kind` (`'package' | 'object'`) is **required** — a
    caller that builds references adds it; `description` is new and optional.
  - `ISystemMessageEntry`'s fields are all optional (see above).
  - `SystemMessagesValues` loses its `message` key with the slot.
  - Additions only, not breaking: `ITransportObjectEntry.task` / `.info`,
    `IRepositoryObjectNode.description` (optional), and the new
    `ITransportItem`, `ITransportItemHeader`, `ITransportRequestItem`,
    `ITransportTaskItem`, `ITransportTaskSummary`, `IGatewayContextNode`,
    `WhereUsedReferenceKind`.
- **On `@mcp-abap-adt/interfaces-adt` `^31.0.0`** (was `^30.2.0`), which drops
  `ISystemMessages.getById` and its `TMessage` parameter
  (`ISystemMessages<TList>`); `SystemMessages` implements it whole. A consumer
  that types a value as `ISystemMessages<TList, TMessage>` writes
  `ISystemMessages<TList>`.

### Changed

- **The gateway error document is asked for as `text/html`**
  (`GatewayErrorLog.getById`, `FeedRepository.gatewayErrorDetail`; it was
  `application/xml` and the Atom feed type): `/IWBEP/CL_ERROR_LOG_VIEWER->get`
  negotiates against `text/html` alone (onprem l. 89-93, cloud l. 93-97).
  `getGatewayError`'s `errorId` is documented as what the viewer takes — the
  OPID (l. 59/73), not the transaction id — and its kind as the system's
  viewer spells it (`BackendError` on premise, `Backend Error` on the cloud,
  l. 57); an entry's `detailUri` carries both.

### What the readings now answer

No member of adt-clients changed: every default is still the document, and no
default set ships one of the readings 0.28.0 fixes. What changed is what those
readings answer when a caller passes them:

- `transportObjectEntries` (`objects`): each entry once, with the number of
  the task it is on (`task`) and `info`; a request's entries no longer come
  twice.
- `transportCreated` (`created`, `createdTask`): a created task under a named
  parent answers the task's number, the parent as `parent`; a document naming
  no number throws instead of answering `transportNumber: ''`.
- `transportTree` (`list`): its error is fixed words with nothing of the body,
  and a root that carries nothing (`<tm:root/>`) is refused, not read as an
  empty list.
- `utilWhereUsedReferences` (`whereUsed`): package nodes are kept, with `kind`.
- `utilInactiveObjects` (`inactive`): reads the SAP_BASIS 7.40 form and
  refuses an answer that is no inactive list.
- `utilSearchHits`, `utilNamedItems`, `utilNodeContents`: references decoded,
  nothing coerced, descriptions kept.
- `stillInactiveAmong` — what `analyseActivation` / `analyseAny` decide a
  silent checklist by, after the inactive list the activation members read —
  reads every object and reference of an entry; one listed beside another in
  the same entry was missed.
- The feed readings (`FeedRepository`'s slots): text as written (`0042` no
  longer `42`), references decoded (`&amp;` in an `href` is `&`), and an
  entry with several links, authors or categories read.
- `feedGatewayErrors` / `feedGatewayErrorDetail` and `feedSystemMessages`:
  read what SAP writes — see Breaking above and adt-strategies' changelog.
- The inactive list, read by `utilInactiveObjects` and the activation
  verdict through one reader, fails closed: a list it cannot read whole is
  refused, never read as nothing inactive.
- New: `transportItem(number)`, a request or task document read as what it
  is.

The details, and the old values, are in
[adt-strategies' changelog](../adt-strategies/CHANGELOG.md); the transport
and where-used sections of `docs/usage/CLIENT_API_REFERENCE.md` describe the
new readings. The unit tests that pass these readings
(`objectActions.test.ts`, `searchConfigurations.test.ts`) pin the new
answers.

## [46.2.0] - 2026-11-22

Released with `@mcp-abap-adt/adt-strategies` 0.27.0 (published first, its
facts reducer `abapGitFacts` is now a runtime dependency), on
`@mcp-abap-adt/interfaces-adt` `^30.2.0` (the abapGit facts contracts and
`ABAPGIT_ERROR_MESSAGES`) and `@mcp-abap-adt/interfaces-adt-connection`
`^5.3.0` (the request flags `noLog`, `noResend`, `stateless`, `rawText`);
tested with `@mcp-abap-adt/connection` `^25.2.0`, which implements them.

### Added

- **The new abapGit forms**, addressed by the repository's key, each one
  request: `listReposQuiet` (R1, no credential), `pullRepo` (R4, by key;
  `selection` writes the `pull.req.v1` document), `pullRepoInDialog` (R5),
  `getModifiedObjects` (R6), `getStatus` (R7), `getRunLog` (R8, by key and
  `appLogKey`), `getStaging` (R9), `push` (R10, the library builds the
  `abapgitstaging` document), `checkRepo` (R11), `getFile` (R12),
  `getBranchInfo` (R14), `switchBranch` (R15, `?create=true` only when
  `create` is true), and the new forms of `link` (R2) and `checkExternalRepo`
  (R13): `options.credentials` given — an `IAbapGitCredentials`, or `null` for
  an anonymous call. Every path is built from the key, one encoded segment at
  a time; an empty, `.` or `..` key or segment is refused with nothing sent.
- **Credentials exactly where each route reads them:** R2 and the `repo.v3`
  pulls in `remoteUser` / `remotePassword`, the selective pull in
  `abapgitpullrequest:user` / `password`, R13 and R14 in
  `abapgitexternalrepo:user` / `password`, the key-addressed routes in the
  headers `Username` and `Password` (base64). R7 and R8 read none and get
  none. No credential is part of a result, an error or the request an error
  describes.
- **Fourteen result slots of their own**, each optional: `reposFacts`,
  `linkedFacts`, `externalRepoFacts`, `repoPulled`, `repoPulledInDialog`,
  `runLog`, `modifiedObjects`, `status`, `staging`, `pushed`, `checked`,
  `file`, `branchInfo`, `switched`. Each takes a facts reader
  (`IAbapGitFactsResultStrategy`); left out, the member answers
  `IAbapGitFactsResponse<F>` as `abapGitFacts` reduced it. `AbapGitValuesOf`
  and `AbapGitStrategiesOf` (exported with `FactsValue`,
  `AbapGitDefaultFacts`, `AbapGitFactsSlot`, `IAbapGitFactsOf`,
  `IAbapGitFactsResults`) tell a required, an optional and an omitted slot
  apart by the key, so a required reader types its member's result as its
  own, an optional one as its own or the default facts, an omitted one as the
  default facts — the same with `exactOptionalPropertyTypes` on and off.
  `create<R>` returns `AdtAbapGitClient<AbapGitValuesOf<R>>`.
- **The facts exchange** every new form goes through: SAP's answer reduced by
  `abapGitFacts[route]`, a failure — answered or thrown — by
  `abapGitErrorFacts` into a fresh `IAbapGitStructuredError` (one of
  `ABAPGIT_ERROR_MESSAGES`, the status, the T100 key, R11's `gitHttpStatus`,
  the method and the path without the query), before the caller's reader or
  analyser or the client's logger sees anything. Strict by default: every
  non-2xx is the error; an analyser clears a failure only where there are
  facts to read. The new members log fixed words only.
- **No thrown value leaves a new form:** every refused SAP credential
  (`AuthRefusedError`) is `noResponse`, status `0`, its cause — an identity
  provider's headers and body — left behind; a `401` cause too, since
  connection 25.1.0 names no field that tells SAP's answer from a
  provider's. The git host's
  status (`gitHttpStatus`, `gitHostRefused`) is R11's alone.
- **Request documents read against SAP's transformations (Code):** the
  selective pull writes `overwriteObjects`, `packageWarningObjects`, their
  entries and `action` in `agitpullmodifiedobjects`
  (`ABAPGIT_ST_REPO_SELECTIVE_PULL` L5, L42, L55); a push writes all three
  stage lists in order (`ABAPGIT_ST_REPO_STAGE` L14, L25, L36); a push and
  a selective pull write every attribute SAP reads under a `not-initial`
  check — `wbkey`, `version`, a file's `name` / `path` / `localState` /
  `remoteState`, the comment and the people, the object reference's `uri` /
  `type` / `packageName` — only when it has a value, because a present, empty
  one fails the whole document (Code). Measured for the push on premise: 400,
  T100 `00`/`001` "Check of condition failed" — staging answers
  `remoteState` empty for every new file, so the first push of an object was
  refused; the cloud push of the same document was refused with a T100
  message. The selective pull's refusal is Code only; the pulls send the
  caller's `Content-Type` exactly (SAP refuses a `; charset=…` suffix).
- **Signatures and result types:** `link` and `checkExternalRepo` declare the
  deprecated overload last, so `Parameters<…>` and `ReturnType<…>` are
  46.1.0's. A new-form slot's value in a values map is boxed
  (`AbapGitFactsSlotValue<X>`), so a reader's own `undefined` is kept apart
  from an optional slot's; with facts slots, `new` takes its values map
  (`new AdtAbapGitClient<AbapGitValuesOf<typeof results>>(…)`), `create`
  infers it.
- **`getFile` answers the file as SAP sent it:** it sends `rawText`, so the
  HTTP wire neither parses a JSON-looking file nor strips its BOM (R12 answers
  only `text/plain; charset=utf-8`).
- **Every new form sends `timeout: 0`, `noLog`, `noResend` and
  `stateless`.** The legacy forms and `unlink` send none of them, as before.
- **`AdtBatchConnection` refuses a request carrying `noLog` or `noResend`**
  with a synchronous throw ("this request cannot be recorded into a batch"),
  before anything is queued — never as a rejected promise, since a recorder
  above it numbers and keeps an entry before it sees a rejection.
- `ERRATA.md`: what each abapGit answer says (a cloud `202` from R4/R10 is
  an accepted job, from R5 a finished pull; onprem R4 ignores `branchName`;
  R15 without `create` on a missing branch changes nothing; R9's cloud `409`;
  R3's unread `corrNr`; R7's fixed text; R11/R15 success statuses not yet
  measured).

### Changed

- **The legacy forms are deprecated and otherwise unchanged:**
  `getErrorLog(logLink)`, `pull({ pullLink })`, and the `remoteUser` /
  `remotePassword` forms of `link`, `pull` and `checkExternalRepo` keep
  46.1.0's wire fields, callbacks, behaviour and answers. `unlink` is
  unchanged and not deprecated.
- **`pull` and `getErrorLog` send only the link a key would build:**
  exactly `/sap/bc/adt/abapgit/repos/{key}/pull` and `…/repos/{key}/log/{id}`,
  taken apart, decoded and rebuilt; an absolute URL, another host, a query, a
  fragment, an empty, `.` or `..` segment, or another path is refused in fixed
  words with nothing sent. An accepted link keeps today's request.
- **The legacy forms' options carry `credentials?: never`**, so a legacy and
  a new form never mix. Every call that compiled against 46.1.0 still
  compiles, with **one edge case**: an options *variable* (not a literal)
  that carried an extra, undeclared `credentials` property compiled against
  the legacy form before and is now rejected — or, when its value is a
  credential or `null` and the arguments fit, selects the new form. It stays a
  minor because `credentials` was never a declared field. The same edge case
  shows in an extracted options type: `keyof Parameters<AdtAbapGitClient['link']>[1]`
  (and `checkExternalRepo`'s) is now `'headers' | 'analyse' | 'credentials'`,
  where 46.1.0's was `'headers' | 'analyse'`; the parameter and return types
  themselves are 46.1.0's (the deprecated overload is the last one), so a
  type built from those keys — a `Record<keyof Parameters<AdtAbapGitClient['link']>[1], …>`
  — now needs `credentials` too. Adding an optional property is a minor (the
  owner's ruling, as for interfaces-adt-connection 5.2.0 and 5.3.0).

### Fixed

- **The `checkExternalRepo` defect, in the new form:** the legacy form writes
  `remoteUser` / `remotePassword` into R13, which SAP's transformation does
  not read (`extensible="deep"`, optional fields), so a private repository
  was checked anonymously (Code; the effect unmeasured). The new form writes
  `abapgitexternalrepo:user` / `password`. The legacy form keeps its 46.1.0
  fields exactly.

### Verified live

- The corrected documents are accepted (measured 2026-11-22; ground in
  ERRATA): `push` answered `200` on premise and `202` on cloud, its job ended
  `S` "Pushed successfully"; the selective `pullRepo` (cloud only — on
  premise there is no selective pull) answered `202`, its job ended `S` and
  imported the one selected interface of two changed on both sides — a selection decides only for objects changed locally (ERRATA), inactive as every
  cloud pull; `pullRepoInDialog` (cloud) answered `202` with the pull run;
  `pullRepo` with `repo.v3` (on premise) answered `200` with the source
  changed.

## [46.1.0] - 2026-11-19

Released with `@mcp-abap-adt/adt-strategies` 0.26.0 and
`@mcp-abap-adt/adt-clients-legacy` 0.11.1, on `@mcp-abap-adt/interfaces-adt`
`^30.1.0`.

### Fixed

- **A cloud settings write through the cloud client no longer resets
  `isWritableByAMDP`** (`AdtClientCloud`, a handler declared `'cloud'`, or a
  read through `cloudTableSettings`; a generic `AdtClient` still writes a
  flagless read without it, see below). SAP writes
  every DD09L field the transformation maps from the settings document, and
  the cloud's `CL_TABT_WB_PERSIST->move_adt_to_ddv` maps
  `allowed_for_amdp_write` too (Code, cloud); a PUT without
  `ts:isWritableByAMDP` read back `false` (measured on the cloud). 46.0.0
  never wrote it, so every cloud write reset it. The document now carries
  `ts:isWritableByAMDP` whenever the settings carry it, any boolean, `false`
  included. `updateMetadata` is typed by the handler's variant
  (`ITableSettingsUpdateConfig<V>`): the type of `AdtClientCloud`'s handler
  requires the flag and that of `AdtClientOnPrem`'s refuses it (nothing maps
  it there, Code); the generic `AdtClient` getter types its handler for both
  newer kinds. These are type rules: at run time `updateMetadata` checks only
  the empty lock handle.
- **The translation wording.** `ts:translation` is not required by SAP: the
  transformation reads it inside a `tt:cond` (Code, both systems), a document
  without it was accepted, one with an attribute missing refused `400`
  `00/001` with an `XML_PATH` property (measured on both). The README and the
  document builder said every attribute was required on every write.

### Added

- **`AdtTableSettings.patchMetadata`** (interfaces-adt 30.1.0, decision 51):
  a GET of `?version=inactive` with its ETag, then the whole document, the
  named changes overlaid, PUT with `If-Match` and the media type without a
  charset, under the caller's lock. Thrown before any request: an empty lock
  handle, a change set whose top-level fields are all absent or `undefined`
  (an empty nested change, `{ buffering: {} }`, is refused by the type
  alone). Answered as a failure carrying the read, before the PUT: a read
  without an ETag, a document without every setting the write needs (an
  area-key count past the safe integers included), an `areaKeyFields` change
  whose merged buffering type is not `G` (SAP writes the count only for `G`,
  Code on both), and on a declared cloud handler a read without
  `ts:isWritableByAMDP`. A custom `analyse` may clear any of these. The
  library retries nothing; the connection may refresh its CSRF token and
  resend.
- **The declared cloud kind reaches the settings handler.**
  `AdtClientCloud.getTableSettings()` overrides the base getter, as
  `AdtClientLegacy` overrides the getters it serves differently, and
  constructs the handler with `variant: 'cloud'` — the declaration, never
  inferred from an answer. The refusal above follows the instance, not the
  static type: an `AdtClientCloud` held as `AdtClient<'cloud'>`, or answered
  by the union overload of `await createAdtClient(connection, { variant })`
  with `variant` `'cloud'`, refuses too. An `AdtClient` constructed directly
  does not: it writes a read without the flag as read — without the flag,
  unless the patch names it, in which case it writes the value named,
  `false` included. On a cloud system use `AdtClientCloud` (or
  `createAdtClient`), and read with adt-strategies' `cloudTableSettings`. A
  handler constructed directly gets the cloud guard when constructed with
  `variant: 'cloud'`, which its type parameter must admit. The class declares no `implements
  IAdtTableSettingsPatchable`; `typechecks/exact/tableSettingsVariants.ts`
  assigns each kind's handler to `IAdtTableSettingsPatchable` and
  `IAdtTableSettingsUpdatable` of that kind.
- **Function group text elements on the cloud.** ABAP cloud serves function
  groups and their text elements: the group (`FUGR/F`) and its text elements
  (`PROG/PX` at `/textelements/functiongroups/{group}`) activated in one
  synchronous `/activation` request and left the inactive list (measured
  2026-11-19). The live case `adt_text_elements_function_group` runs on both
  systems, and activates through the client of the system under test.
- Recorded answers: a table activation SAP executed and cancelled
  (`activationExecuted="true"` with `E` messages, on premise and on the
  cloud); a class's text elements on the inactive list as `PROG/PX`
  `ZCL_…====CP` (on premise); the cloud function group's write, lists and
  activation.

### SAP's rule, documented

- The cloud does not activate a table writable by AMDP that is buffered,
  logged or replaced: a write with the flag and logging on was accepted
  (measured on the cloud), and the activation answered `200` with an `E`
  message, the table left inactive (measured on the cloud in the 46.1.0 live
  run). The message is DT 771 "AMDP writes to table &1 not possible (&2)",
  one per condition: "Buffering allowed" for `allowed` not `N`, "Logging
  activated", "replacement object exists" for a `viewref`. Checked only with
  `allowed_for_amdp_write = 'X'` (`CL_DDACT_TABL_CHECK_TCHSET_CL` → local
  class `chk_writable_amdp_usage` → `RADTTCHK` FORM
  `chk_writable_amdp_usage`, Code on the cloud; on premise no such check,
  Code). The README says so; the live case sets buffering `N` and logging off
  in the patch that turns the flag on.

### Activation verdict, checked

An activation can be answered `activationExecuted="true"`
`generationExecuted="false"` with messages of type `E`, the object left
inactive (measured on both systems: a data class SAP stored but its
activation refuses). adt-clients judges no activation itself: every
activation member hands the answer to the caller's `analyse`. It reads the
inactive list once only after a checklist that does not state its outcome —
`activationExecuted="false"` with no message (silent), or no
`activationExecuted` with `W`/`I`/`S` messages alone — and not after this
one. With no `analyse` the default verdict reads the status: a `2xx`
checklist is no failure, except that after a silent one a failed list read
is the call's failure (after the warnings-only one it is not). The shipped
verdict, adt-strategies' `analyseActivation`, refuses any checklist with an
`E` message, whatever `activationExecuted` says. A test drives the recorded
answers through every member that shares the code: the `activate` of
`accessControl`, `appendStructure`, `authorizationField`,
`behaviorDefinition`, `behaviorImplementation` (through its class), `class`,
`dataElement`, `ddl`, `domain`, `enhancement`, `featureToggle`,
`functionGroup`, `functionInclude`, `functionModule`, `include`,
`interface`, `localDefinitions`, `localMacros`, `localTestClass`,
`localTypes`, `metadataExtension`, `program`, `scalarFunction`,
`scalarFunctionImplementation`, `serviceBinding`, `serviceDefinition`,
`structure`, `table`, `tableType`, `transformation`, and
`AdtUtils.activateObjects`.

### Source break (TypeScript)

- Code that writes settings through `AdtClientCloud` (or a handler typed
  `'cloud'`) without `isWritableByAMDP` fails to compile (TS2322 or TS2345,
  depending on how the argument is written; the generic `AdtClient<'cloud'>`
  getter still types its handler for both newer kinds, so it does not): read
  with adt-strategies' `cloudTableSettings` (0.26.0), whose settings carry
  the flag as a `boolean`, and pass them back as a whole — or name the value
  wanted. That code reset the flag on every write; the type now says so.
  On-premise and variant-generic clients compile as before.

## [46.0.0] - 2026-11-19

Released with `@mcp-abap-adt/adt-strategies` 0.25.0 and
`@mcp-abap-adt/adt-clients-legacy` 0.11.0, on `@mcp-abap-adt/interfaces-adt`
`^30.0.0`. 45.6.0, 0.24.0 and 0.10.0 were tagged but never published: this
release carries their table settings and adds the text elements. See
[`docs/usage/MIGRATION-46.md`](docs/usage/MIGRATION-46.md).

### Breaking

- **Where-used of `PROG/PX` names its `container`.** interfaces-adt 30.0.0
  adds `PROG/PX` (a program's text elements, and a function group's) to the
  codes `getWhereUsed` and `getWhereUsedScope` take, with `container:
  'program' | 'functionGroup'` required, and every other code refuses a
  `container`. A call whose `object_type` is a variable of the whole
  where-used union no longer compiles (`TS2345`): exclude `PROG/PX` from it or
  handle it apart (measured with `examples/where-used.ts`, which compiled on
  45.5.5 and now excludes it). `CLAS/OCX` is not in the where-used codes: the
  systems measured serve no where-used for it. The address of a `PROG/PX`
  where-used follows the container (`/textelements/programs/{name}` or
  `…/functiongroups/{name}`).
- **The client's code and API sets gain the table settings and the text
  elements** (`TABL/DTT`, `PROG/PX`, `CLAS/OCX`, `tableSettings`,
  `textElements`, `table_settings`, `text_elements`), so a consumer's
  exhaustive map over them adds the members: a `Record<AdtTypeCode, …>`
  written for 45.5.5 misses three keys (`TS2739`).
- **The where-used parameters (interfaces-adt 30.0.0) are type aliases**,
  their `object_type` and `container` readonly and their code every code but
  `CLAS/OCX`: extending them as an interface (`TS2312`), assigning
  `object_type` (`TS2540`) and `IGetWhereUsedParams<AdtTypeCode>` (`TS2344`)
  stop compiling. Each case was compiled against 45.5.5 from the registry and
  against 46.0.0; MIGRATION-46 has the remedies.

### Added

- **`getTextElements()`: a program's, a class's or a function group's text
  elements** — text symbols, selection texts, list and column headings — at
  `/sap/bc/adt/textelements/{programs|classes|functiongroups}/{name}`, one
  part per sub-resource, under their own lock (`TEXT`). `AdtTextElements`
  implements `IAdtTextElementsReadable`, `IAdtTextElementsUpdatable` and
  `IAdtLockable`, one request each:
  - `read(config, version?)` — `GET …/source/{part}[?version=…]` with the
    part's media type (`TEXT_ELEMENTS_MEDIA_TYPES`) as `Accept`;
  - `lock` / `unlock` — stateful `_action=LOCK&accessMode=MODIFY` /
    `UNLOCK` on the object's address; the registry follows the wire before
    any `analyse` runs, one tracker per kind, so `unlockAll()` releases each
    at its own address; a LOCK SAP refused (non-2xx) keeps SAP's
    classification, and only a 2xx answer without a handle is `LOCK_FAILED`;
  - `update` — `PUT …/source/{part}?lockHandle=…[&corrNr=…]` of the whole
    part, built from the typed list (`textSymbolsBody`, `selectionTextsBody`,
    `textHeadingsBody`, `textElementsBody`). SAP deletes every entry the list
    leaves out. A part read and written back unchanged is the same bytes,
    over every recorded answer; a line break in a value, `=` in a key or a
    name, or a length that is not a count is refused before any request; an
    empty `lockHandle` throws.
  - `textElementsActivationReferences(object)`: the object's reference and
    its text elements', for one activation through `activateObjects` (a
    write lands inactive, and naming the object alone runs nothing for them —
    measured). `PROG/PX` and `CLAS/OCX` are sent though their API lists no
    `activate`, and a `PROG/PX` reference's own `uri` is its address, so a
    function group's text elements go under `functiongroups` (measured on
    premise).
  - Not on SAP_BASIS 7.40: the factory does not compile there, and
    adt-clients-legacy refuses it.
- **`getTableSettings()`: a table's technical settings** (`TABL/DTT`), as
  45.6.0 describes below — `readMetadata`, `lock`, `updateMetadata` (the
  whole DD09L row from the typed settings, `lockHandle` required, the
  translation's four attributes, `If-Match` without the charset) and
  `unlock`, the registry following the wire; activating the table activates
  them.
- `TEXT_ELEMENTS` (the address records) and `textElementsDocuments` (the
  shipped result set) exported.

### Fixed

- **A settings LOCK SAP refused keeps SAP's classification.** In the
  unpublished 45.6.0 a refused (non-2xx) LOCK that a connection resolved was
  answered `LOCK_FAILED`, because its body has no handle; now it gets the
  default verdict of a resolved refusal, and `LOCK_FAILED` applies only to a
  2xx answer without a handle. The text elements' lock does the same.
- Recorded answers of the text elements research in `corpus/adt/answers/`
  (`*text-*`): reads and writes on premise and on the cloud, refusals
  (`406` `SEDX_ADT/101`, `102`, `106`, `110`), and a function group's
  activation with its text elements.

### Changed

- **`@mcp-abap-adt/interfaces-adt` is `^30.0.0`** (was `^29.0.0` in the
  unpublished 45.6.0, `^27.4.0` in 45.5.5), and `@mcp-abap-adt/adt-strategies`
  `^0.25.0`.

## [45.6.0] - 2026-11-19 (tagged, not published)

Tagged as `adt-clients-v45.6.0` and never published; its content ships in
46.0.0. Released with `@mcp-abap-adt/adt-strategies` 0.24.0 and
`@mcp-abap-adt/adt-clients-legacy` 0.10.0.

### Added

- **`getTableSettings()`: a table's technical settings** (`TABL/DTT`) —
  data class, size category, buffering, logging and the rest of DD09L, at
  their own resource `/sap/bc/adt/ddic/db/settings/{name}`, under their own
  lock (ESDICT `TABT`, which the table's lock does not cover). `AdtTableSettings`
  has four members, one request each:
  - `readMetadata` — `GET` with the v2 Accept
    (`application/vnd.sap.adt.table.settings.v2+xml`; a v1 Accept is answered
    `406`), the document answered as it arrived;
  - `lock` — `POST ?_action=LOCK&accessMode=MODIFY`, stateful. A LOCK answered
    without a handle is a refusal (`LOCK_FAILED`, the answer kept as its
    `response`). The registry follows the wire: a handle SAP answered with a
    2xx status is tracked before any `analyse` runs, whatever it rules, so
    `unlockAll()` can release it;
  - `updateMetadata` — `PUT ?lockHandle=…[&corrNr=…]` of the document built
    from the typed `ITableSettingsUpdateConfig` (every setting and the
    `description`; `lockHandle` required, `source` refused), `If-Match` when
    `ifMatch` is given. **It replaces every setting**: SAP writes the whole
    DD09L row and resets a field left out — read, change, write back. The
    translation goes out with all four attributes (`ts:value`, `ts:isVisible`,
    `ts:isEditable`, `ts:granularity`), which SAP requires (`400` `00/001`
    without `ts:isVisible`, measured); the cloud's `ts:isWritableByAMDP` is
    never written. An empty `lockHandle` throws before any request, since the
    query would drop it. With `If-Match` the `Content-Type` goes without its
    charset, as every guarded document write: the settings' ETag carries the
    media type without it, and SAP refused the guarded PUT with
    `; charset=utf-8` (`412` SADT_RESOURCE/043) and accepted it without
    (measured on premise and on the cloud, 2026-11-19);
  - `unlock` — `POST ?_action=UNLOCK&lockHandle=…`, stateful. The lock leaves
    the client's registry only when SAP answered the UNLOCK with a 2xx status,
    decided before any `analyse` runs and whatever it makes of the answer — a 403 or a 500 a
    connection resolved keeps it — so `unlockAll()` can retry a failed one.

  SAP creates the settings with the table and activating the table activates
  them, so there is no create, delete or activation of their own. The result
  set is `tableSettingsDocuments` (`metadata`, `metadataUpdated`), the address
  `TABLE_SETTINGS`. Served on premise and on the cloud; not on SAP_BASIS 7.40,
  whose discovery has no such collection.
- Recorded answers of the settings read (on premise and cloud), the write, and
  the write refused without a description (`corpus/adt/answers/*table-settings*`).

### Fixed

- **A refusal a connection resolved instead of rejecting is a failure by
  default.** Every member's default analysis (no `analyse`) answered `ok: true`
  for an answer with a status outside 2xx that the connection resolved — the
  connection contract has it reject on SAP's refusal, so the shipped
  connection never did, but another one may. Such an answer now starts from
  the same verdict a rejected one has (`recogniseFailure`), which a caller's
  `analyse` may still clear.
- **`unlockAll()` keeps a lock whose UNLOCK a connection resolved with a
  status outside 2xx** and reports it as a failure, where it dropped it as
  released; the next `unlockAll()` tries it again. A thrown UNLOCK was kept
  before and still is. This holds for every handler that tracks its locks in
  the client's registry: class and its local includes, interface, program,
  function group, function module, function include, DDL source, table,
  table settings, structure, append structure, table type, domain, data
  element, package, message class, access control, behavior definition,
  metadata extension, service definition, scalar function, scalar function
  implementation, transformation, enhancement, feature toggle and
  authorization field.

### Changed

- **`@mcp-abap-adt/interfaces-adt` is `^29.0.0`** (was `^27.4.0`): 28.0.0
  added the table settings contract and `tableSettings` / `TABL/DTT` to the
  type tables, 29.0.0 made the settings' `translation` its four attributes. A
  consumer whose exhaustive map over `AdtApiName`, `AdtTypeCode`,
  `AdtObjectKind` or a union derived from the tables (`AdtApi`,
  `AdtTypeCodeOf`, `AdtApiWith`, …) types its keys adds the new member —
  interfaces-adt 28.0.0's and 29.0.0's migration notes.
- The type-table conformance check records the missing `TABL/DTT` sample as an
  open divergence: the live conformance run builds a sample's reads from its
  recorded files, so a code with none has to be seeded first — a separate
  tooling task.

## [45.5.5] - 2026-11-18

The same code as 45.5.4, released together with adt-strategies 0.23.5 from one
commit. 45.5.4 was tagged (`adt-clients-v45.5.4`) but never published: a release
publishes every package from main's HEAD, and adt-strategies 0.23.4 landed after
it. Everything 45.5.4 lists below is in 45.5.5.

## [45.5.4] - 2026-11-18 (tagged, not published)

### Fixed

- **`getSqlQuery` sends a line of up to 255 characters as it is**
  (mcp-abap-adt#363; a length in UTF-16 code units, as ABAP counts characters). 45.5.1 wrapped every line whose code was longer than 72
  characters (#350), and SAP_BASIS 751 refuses a line break anywhere inside the
  freestyle statement: `400`, the LF glued into a token (`Unknown column name
  "AS4LOCAL\n="`, measured by the reporter), so every statement longer than 72
  characters failed there. Now only a line whose code is longer than 255 — the
  length SAP's handler keeps (`SEO_SECTION_SOURCE`, CHAR 255) — as written is
  wrapped, at the last break point within 255 characters; the other rules stay:
  never inside a `'…'` or `` `…` `` literal or a `"` comment, never before a
  `*` or a comment. A token with no break point within 255 goes on a line of its
  own, as it is, longer than 255, and SAP's answer is the caller's. A statement
  whose lines all fit goes out as given, as before 45.5.1. On 751 a line longer
  than 255 still cannot be sent whole: unwrapped, SAP cuts it; wrapped, 751
  refuses the line break.

## [45.5.3] - 2026-11-18

Released with `@mcp-abap-adt/adt-strategies` 0.23.2 and
`@mcp-abap-adt/adt-clients-legacy` 0.9.6.

### Added

- **`getRequest().list()` lists transports by user, with no saved
  configuration** (owner decision 2026-11-18). `GET
  /sap/bc/adt/cts/transportrequests` takes two forms, and `list()` /
  `listTransports()` now take either: `{ configUri }`, as before, or the query
  SAP's handler reads (`CL_CTS_ADT_TM_RES_COLL_CONT`, `GET_QUERY_PARAMETER`;
  measured on premise) — `{ user, requestStatus, requestType?, targets?,
  releasedFromDate?, releasedToDate? }` (`IListTransportsQuery`).
  `user` matches the request owner or a task owner; `requestStatus` takes the
  letters `D` (modifiable) and/or `R` (released) and is required (nothing is
  selected without one; the deprecated `status=D` does nothing);
  `requestType` the letters `K`, `W`, `T`; `targets: true`;
  `releasedFromDate` / `releasedToDate` are `YYYYMMDD`, applied to released
  requests only (SAP's default is the last 14 days). SAP answers
  `targets=true` without a `requestType` with an empty `<tm:root/>`, so the
  type requires `requestType` beside `targets`. With `requestType` `KW` the
  query answers byte-identically to the saved configuration (measured).
  Exactly the parameters given are sent, each value encoded and the letters
  joined in the order given; the library adds no default. Same `Accept`. New
  exported types: `IListTransportsQuery`, `IListTransportsBySearch` (the
  saved-search form, every query field excluded beside `configUri`, so one
  does not compile rather than being dropped), `ListTransportsParams` (the
  union),
  `TransportLetters`, `TransportRequestStatus`, `TransportRequestType`.
  `AdtRequest.list()` is wider than interfaces-adt's `IListTransportsOptions`,
  which names the saved search alone: a caller that types what it holds as
  `IAdtRequest` keeps that form.

### Changed

- **`listTransports` no longer throws for an empty `configUri`**: the union
  states the two forms, and what is given is sent.

## [45.5.2] - 2026-11-16

### Fixed

- **An activation reads the inactive list after a checklist with no
  `activationExecuted` and only `W`/`I`/`S` messages** (fr0ster/mcp-abap-adt#360,
  #314), as it does after the silent checklist, and hands it to `analyse` as
  `context.activation`. SAP_BASIS 7.52 answered such a checklist for a program
  it activated; with adt-strategies 0.23.1 `analyseActivation` judges it by
  the list. The client judges nothing: a read that fails after this answer
  leaves the call's verdict as it was (no failure, as before the read
  existed) and hands the refusal's response, if any, as the list; without an
  `analyse` the answer is what it was, one `GET` later. After every other
  answer nothing more is sent, as before. A message type is read as
  adt-strategies reads it (`warning`, `info`, `success`, `OK`, `tolerable`
  and the single letters), so the client reads the list after exactly the
  checklists that strategy decides by it. adt-strategies' range is `^0.23.1`
  (dev).

## [45.5.1] - 2026-11-13

### Fixed

- **`AdtUtils.getActivationRun` meets interfaces-adt's `IAdtGroupLifecycle`
  under `exactOptionalPropertyTypes`.** Its `withLongPolling` option is
  declared `?: boolean | undefined`, as the contract declares it since
  interfaces-adt 27.4.0; it was `?: boolean`, so a consumer compiling with
  the option saw `AdtUtils` not meet the `Pick<IAdtGroupLifecycle, …>` it
  implements. Types only; nothing sent changes. `npm run test:check` now
  checks the built declarations under the option (`tsconfig.test.exact.json`,
  `skipLibCheck: false`), so every class's `implements` clause is checked
  against the contracts it claims as such a consumer compiles them; this was
  the one mismatch it found.
- **`getSqlQuery` keeps a long one-line statement whole**
  (mcp-abap-adt#350). The freestyle preview keeps 255 characters of each line
  and drops the rest without a word (measured on premise): a literal crossing
  the mark answered `400` ("The text literal … is longer than 255
  characters"), and a condition past it was silently lost — one row answered
  where none was right. The member now sends the statement with every line
  whose code is longer than 72 characters wrapped: at a run of blanks or right
  after a comma, never inside a `'…'` or `` `…` `` literal or a `"` comment,
  never before a `*` or a comment. A statement that fits is sent as given;
  nothing is refused. Measured live after the change: the long line, the
  condition past 255 and a 100-character literal inside `concat( )` all
  answer correctly. `getTableContents` (`/datapreview/ddic` reads a long line
  whole, measured) is unchanged.

## [45.5.0] - 2026-11-12

### Changed

- **On `@mcp-abap-adt/interfaces-adt-connection` `^5.0.0`** (was `^4.2.0`),
  whose `IAbapConnection.makeAdtRequest(options)` takes no type parameter and
  answers `Promise<IAdtWireResponse>` (`data: unknown`). A connection written
  to that signature is now taken by `AdtClient`, `createAdtClient` and every
  other member that takes a connection; one whose method is still generic
  (`@mcp-abap-adt/connection`'s) is taken as before, so no caller breaks. And
  on `@mcp-abap-adt/interfaces-adt` `^27.4.0` (was `^27.3.0`), which depends
  on it and declares its optional fields `?: T | undefined`.
- **The library hands no type argument on.** The connection an activation
  sends through (it keeps the request it sent, for the read after a silent
  checklist), the request trace wrapped around every connection
  (`withRequestTrace`) and the header probe's `send` call
  `makeAdtRequest(options)` with none; `AdtBatchConnection.makeAdtRequest`
  keeps its signature, which v5's `IAbapConnection` accepts.
- **The document patches' inputs take `undefined`.** Every field of
  `IDomainChanges` (and `IDomainFixedValue.high`), `IDataElementChanges`,
  `ITableTypeChanges`, `IFunctionGroupChanges`, `IPackageChanges` and
  `IMessageClassChanges` is declared `?: T | undefined`, so a caller compiling with
  `exactOptionalPropertyTypes` passes a value that may be absent as it is. A
  patch already left a field holding `undefined` untouched; nothing it writes
  changes.
- **`@mcp-abap-adt/adt-strategies` devDependency `^0.23.0`** (was
  `^0.22.3`), the sibling on the same ranges.
- **`@mcp-abap-adt/connection` devDependency `^24.0.0`** (was `^20.0.0`),
  the connector on interfaces-adt-connection `^5.0.0`, so the repository's
  tree holds one version of the connection contract (5.0.0). The tests and
  the development tools (`tools/`, `scripts/`) use it; the published
  package does not depend on it.

## [45.4.0] - 2026-11-12

### Added

- **An answer says what the connection said about the SAP session**
  (`@mcp-abap-adt/interfaces-adt` 27.3.0), so a caller reads it by field,
  never from the message:
  - `IAdtError.sessionError` on a connection failure: the connection's
    session error code the request was thrown with, one of `ADT_SESSION_ERROR`
    (`ADT_NOT_CONNECTED`, `ADT_SESSION_REPLACED`, `ADT_RELEASE_PENDING`),
    read as the thrown value's own `code`. A debugger stop over a spent
    connection answers `ADT_NOT_CONNECTED`.
  - `IAdtError.sessionLost` and `IAdtResult.sessionLost`: the request the
    answer answers was answered with the SAP session replaced
    (`@mcp-abap-adt/connection` 23.0.0 marks such a stateless answer). On a
    refusal from the thrown value's own mark — a refusal the connection
    layers over a frozen error included — or from the 2xx answer a refusal
    was read from; on a success from the answer, beside `value`, whatever
    result strategy made the value, and from a thrown refusal whose verdict
    `analyse` cleared.
  - Each answer carries the facts of the one request it answers: a chain's
    success the mark of its last request and its failure the failing
    request's facts; `getSystemInformation` the mark of its one request on
    every verdict and success; activation's read after a silent checklist
    its own facts when it fails and nothing when it succeeds; each part of a
    batch the mark of the envelope it travelled in.
  - A verdict a caller's own `analyse` answers is answered as it came (the
    same object); such a strategy carries the fields itself.
- **`EPIPE` is a connection cause** (`ADT_CONNECTION_CAUSES`,
  interfaces-adt 27.3.0): a write to a socket the server had reset, measured
  on an established connection, is `connectionCause: 'EPIPE'`.

### Fixed

- **The request trace never replaces what was thrown.** `withRequestTrace`
  wrote `request` onto a thrown value by plain assignment; on a refusal
  connection 23.0.0 layers over a frozen error (whose `request` is then an
  inherited read-only field), and on a frozen error or a thrown primitive,
  the assignment threw a `TypeError` in place of SAP's refusal. It now sets
  an existing writable `request`, else defines an own one, and writes nothing
  where neither is taken; the value is rethrown as it came.

### Changed

- **On `@mcp-abap-adt/interfaces-adt` `^27.3.0`** (was `^27.2.0`) and
  **`@mcp-abap-adt/interfaces-adt-connection` `^4.2.0`** (was `^4.1.0`); the
  devDependency on `@mcp-abap-adt/adt-strategies` is `^0.22.3`.

## [45.3.0] - 2026-11-12

### Added

- **`IAdtError.rfc`** (`@mcp-abap-adt/interfaces-adt` 27.2.0) on a
  connection failure: when a request failed in an RFC call and the thrown
  value carries the connection's `rfc` (`IRfcErrorInfo`,
  `@mcp-abap-adt/interfaces-adt-connection` 4.1.0), the failure carries a
  fresh copy of its four fields — `key`, `group`, `code`, `codeString` — so a
  caller tells the system closing the conversation (`codeString`
  `RFC_CLOSED`, as freeing the debugger over RFC ends) from any other failure
  without reading the message. Each field is read as an own data property (a
  getter is never run) and checked: `key` a string, `group` and `code`
  integers, `codeString` one of `RFC_RCS`; one field that fails, or an
  inspection that throws, leaves `rfc` absent, and the classifier never
  throws. It is present whenever the thrown connection error carries a
  well-formed one, whatever else that error carries, and absent otherwise
  (the errors of an HTTP connection carry none); a refusal and SAP's `401`
  never carry it. Every other
  field of the failure is unchanged, and every member that answers through
  the default error strategy carries it.

### Changed

- **On `@mcp-abap-adt/interfaces-adt` `^27.2.0`** (was `^27.1.0`) and
  **`@mcp-abap-adt/interfaces-adt-connection` `^4.1.0`** (was `^4.0.0`), for
  the field above; `adt-strategies` and `adt-clients-legacy` declare the
  same ranges in the repository (their unit tests and type checks need one
  copy of each contract package).

## [45.2.0] - 2026-11-11

### Added

- **A patch per document type**: `patchDomainDocument`,
  `patchDataElementDocument`, `patchTableTypeDocument`,
  `patchFunctionGroupDocument`, `patchPackageDocument` and
  `patchMessageClassDocument`, with their changes types (`IDomainChanges`,
  `IDomainFixedValue`, `IDataElementChanges`, `ITableTypeChanges`,
  `IFunctionGroupChanges`, `IPackageChanges`, `IMessageClassChanges`) and
  their answer (`DocumentPatch`, `DocumentPatchRefusal`). Each takes the
  document `readMetadata` answered and the fields the caller names, and
  answers that document with exactly those changes — every other byte as SAP
  stored it — or a refusal (`not-a-document`, `not-this-type`,
  `element-missing`) and no document. `not-a-document` also refuses a read
  the patch cannot edit safely — more than one root, a DOCTYPE or other
  markup declaration, a malformed reference, a character that is not an XML
  Char, `--` in a comment; a leading BOM is kept. It sends no request: an update stays
  `readMetadata`, the patch, `updateMetadata`. An element is found by its path
  from the root, never by the first of its name; the description is written
  on the root, and added there when a fresh object's read carries none; a
  value table or a super package is changed by name alone, which SAP resolves
  (measured on premise and on the cloud). The description is passed as given,
  and SAP's answer to one over its limit reaches the caller as it is: a
  refusal (`SWB_TOOL` `018`; `FUNC_ADT` `103` for a function group), or, for a
  message class, the first 60 characters stored (measured on premise and on
  the cloud). The fields and paths: `docs/usage/CLIENT_API_REFERENCE.md`,
  "Patching a metadata document"; why: decision 19 in
  `docs/architecture/DECISIONS.md`.
- **`corpus/adt/documents/`**: the six types' metadata documents of both
  releases, and a freshly created domain's, data element's and table type's
  read-back (no description on the root), the patches' unit-test fixtures.

### Fixed

- **A create keeps LF, tab and CR in what it writes.** An attribute value
  wrote them literally, and a conforming XML parser reads a literal LF, tab
  or CR in an attribute value as a space (XML 1.0 §3.3.3), so a description
  `"a\nb"` reached SAP as `"a b"`. Every XML body the library writes now
  escapes through one pair of functions in `src/utils/xml.ts`: an attribute
  value `&`, `<`, `>`, both quotes, and LF, tab and CR as `&#10;`, `&#9;`,
  `&#13;`; element text `&`, `<`, `>` and CR as `&#13;` (§2.11 reads a literal
  CR as LF). The creates, the message class and transport writes, the
  feature toggle, authorization field and function include builders, the
  debugger, profiler, abapGit and virtual-folder bodies and the document
  patches share it; ten modules' own escapers and `documentEdit.ts`' pair are
  gone.

### Changed

- **The test suites patch through the shipped functions.** The internal,
  never exported `src/utils/xmlPatch.ts` (a regex, first-match patcher) is
  deleted with its test, and with it the `describe` command of
  `scripts/transport-admin.ts`, its last user; no first-match patcher is left
  in the repository.
- **A test overlay states `environment.transport_search_configured`**
  (required, boolean): whether the account holds a saved transport search
  configuration. `false` skips the list-through-a-saved-search case, saying
  why. The master-language case follows the library (no language configured,
  none sent), and the transport-request deletion check skips, saying why,
  when no transport is configured.
- **On `fast-xml-parser` `^5.12.0`** (was `^5.9.3`), past GHSA-474x-hrwr-fgx4
  (5.11.2 and earlier); `adt-strategies` and `adt-clients-legacy` declare the
  same range (released as 0.22.2 and 0.9.2). Its `XMLValidator` is unchanged; the parser's changes touch only
  `captureMetaData` and `stopNodes`, which the library does not use.

## [45.1.0] - 2026-11-11

### Added

- **`IAdtError.connectionCause`** (`@mcp-abap-adt/interfaces-adt` 27.1.0) on
  a connection failure: when a request throws below the ADT conversation —
  a socket that would not open, a connection the system reset, a name that
  did not resolve — the failure carries the thrown value's `code` when it is
  one of `ADT_CONNECTION_CAUSES` (`ECONNREFUSED`, `ECONNRESET`, `ENOTFOUND`,
  `EAI_AGAIN`, `ETIMEDOUT`, `EHOSTUNREACH`, `ENETUNREACH`). The code is read
  as an own data property (a getter is never run), compared as it is, and
  the message is never read; any other code, or none, leaves the field
  absent. A refusal and SAP's `401` carry none. Every other field of the
  failure is unchanged, and every member that answers through the default
  error strategy carries it.

### Changed

- **On `@mcp-abap-adt/interfaces-adt` `^27.1.0`** (was `^27.0.0`), for the
  field above. Released with `@mcp-abap-adt/adt-strategies` 0.22.1 and
  `@mcp-abap-adt/adt-clients-legacy` 0.9.1, on the same range.

## [45.0.0] - 2026-11-09

Released with `@mcp-abap-adt/adt-strategies` 0.22.0 and
`@mcp-abap-adt/adt-clients-legacy` 0.9.0 (fr0ster/mcp-abap-adt#351).
Migration: [MIGRATION-45](docs/usage/MIGRATION-45.md).

### Changed — breaking

- **On `@mcp-abap-adt/interfaces-adt` `^27.0.0`** (was `^26.0.0`):
  `IUtilResults.objectActivation` is a required slot; `utilDocuments` names
  it (`rawDocument`). A full result set written out names it.
- **`activateInclude` and `activateEnhancement`** (exported) take
  `preauditRequested: boolean` as their last parameter, with no default;
  `activateObjectInSession` and every activation function behind the members
  take it too, so the value is decided once, in the member.

### Added

- **`getUtils().activateObjects(objects, preauditRequested = false, options)`**:
  one `POST /sap/bc/adt/activation?method=activate&preauditRequested=…` with
  the body `activateObjectsGroup` sends to `/activation/runs` (one function
  builds both), read through `objectActivation`; it refuses an unaddressable
  or non-activated code before any request. `getUtils()` is an
  `IAdtObjectActivation<…, V>`. No member reads discovery: the caller picks
  this or `activateObjectsGroup` (unchanged) from the system's discovery
  (`utilDiscoveryCollections`, `ACTIVATION_RUNS_COLLECTION` of adt-strategies
  0.22.0). SAP_BASIS 751 and 7.40 SP04 list no `/activation/runs`.
- **`options.preauditRequested` on every single-object activation**
  (`IAdtActivationOptions`): `activate` of every handler and
  `getClass().activateTestClasses` send it; absent, `true`, today's request.
- **The one read after a silent checklist**: after an
  activation answered `chkl:messages` with `activationExecuted="false"` and
  no message — and after no other answer — the member reads
  `GET /sap/bc/adt/activation/inactiveobjects` once, with the `Accept`
  `getInactiveObjects` sends, and hands `analyse` the list and the uris its
  request named as `context.activation` (`IAdtAnalyseContext`). A read that
  fails is the call's failure ("the activation's outcome could not be
  decided"), carrying the read's response. Measured on S/4HANA 2025: the same
  document answered a re-activation that had nothing to do and an activation
  that left a function group inactive. `analyse` gets the third parameter only
  where a member read one.

### Documentation

- `CLIENT_API_REFERENCE.md`: what `activate()` answers, `preauditRequested`,
  the read after a silent checklist, the two group members and the choice by
  discovery, and the read a run-sequence consumer makes after a silent
  results checklist (`stillInactiveAmong`). `ERRATA.md` and
  `ANSWER_SHAPES.md`: the activation answers by release. README: the
  activation note; the header members' list names `activateObjects`, and
  no doc states their number any more — the list does.

## [44.0.0] - 2026-11-09

Released with `@mcp-abap-adt/adt-strategies` 0.21.0 and
`@mcp-abap-adt/adt-clients-legacy` 0.8.0. Migration:
[MIGRATION-44](docs/usage/MIGRATION-44.md).

### Changed — breaking

- **On `@mcp-abap-adt/interfaces-adt-connection` `^4.0.0`** (was `^3.0.0`),
  where `IAbapConnection.getBaseUrl()` answers `Promise<string | undefined>`:
  an RFC connection has no HTTP origin. `AdtBatchConnection.getBaseUrl()`
  answers `Promise<string | undefined>` and hands on what the wrapped
  connection answers, `undefined` included. **Migration:** a caller reading
  `getBaseUrl()` narrows (`if (origin !== undefined)`); install
  interfaces-adt-connection 4 beside this package so one copy is installed. A
  connection answering a string still conforms. No request changes.
- `isCloudEnvironment(connection)` is unchanged in behaviour: without a URL it
  asks `systeminformation`, as it did for an empty one (pinned by
  `connectionWithoutUrl.test.ts`).

### Changed — the test harness

- **`@mcp-abap-adt/connection` `^20.0.0` and `@mcp-abap-adt/interfaces-auth-sap`
  `^4.0.0`** (devDependencies; were `^19.0.0`, `^3.3.0`): an RFC config has no
  URL and states its address.
- **`environment.connection_type` is required** in the test overlay: `"http"`
  or `"rfc"`, stated, never guessed. Absent or another value is refused naming
  the key (`getConnectionType`, `check:config`, the migration); until now an
  absent one was HTTP. Every overlay form states it (on-prem: a placeholder to
  fill, cloud: `"http"`). **Migration:** add
  `"environment.connection_type": "http"` (or `"rfc"`) to your overlay.
- **The RFC test configuration states its address.** `getConfig` reads the
  wire first (`environment.connection_type`), then that wire's keys. Over RFC:
  `SAP_ASHOST` + `SAP_SYSNR`, or `SAP_MSHOST` with `SAP_MSSERV` and/or
  `SAP_SYSID` and `SAP_GROUP`; `SAP_CLIENT` and `SAP_LANGUAGE`, required;
  `SAP_SAPROUTER` when stated; no `SAP_URL`. Refused, naming keys and never a
  value: an RFC configuration stating `SAP_URL`, two addresses, none, an
  incomplete one, no client or language; an HTTP configuration stating an RFC
  address key; ABAP Cloud over RFC (`connectionSpec`). Nothing is derived from
  a URL and nothing is defaulted. **Migration:** an RFC session file drops
  `SAP_URL=http://host:80NN` and states `SAP_ASHOST=host`, `SAP_SYSNR=NN`,
  `SAP_CLIENT` and `SAP_LANGUAGE`.
- `connectionSpec` builds each spec's config in the branch that narrowed it;
  `ITestWire` has no `connectionType` (the config's discriminant decides).
  A stated `SAP_URL` or any RFC address key counts as a configured system
  (`sapIsConfigured`, the case gate, `globalSetup`); `globalSetup` names the
  RFC address instead of a URL.

## [43.1.0] - 2026-11-05

Issue #300.

### Added

- **`AdtUtils.getStructureElementInfo(structureName, options?)`**: one GET of
  `/sap/bc/adt/ddic/elementinfo?path=<structure>` — the structure's
  components in order, each include and append as an `.include` / `.append`
  element naming the included structure (`ddicIncludeName`) and its source
  URI, every field with its data element, type, length and, inside an
  include, `ddicIsPartOfInclude` and `ddicIncludeHierarchyLevel`.
- **`AdtUtils.getServiceDefinitionElementInfo(serviceDefinitionName,
  options?)`**: one GET of `/sap/bc/adt/ddic/srvd/elementinfo?path=<name>` —
  the exposed entities, each with its name, DDL source URI and `alias` (none
  when the `expose` has no `as`), an extension's included, and a link to each
  extension.
- Both send `Accept: application/vnd.sap.adt.elementinfo+xml`, the only one
  SAP answers (`406` to any other), replaced by `options.accept`; both answer
  the document as it came (`IUtilResults` has no slot for them), which
  adt-strategies 0.20.0 reads. Measured on premise and on ABAP cloud
  (2026-11-05): an unknown name answers `200` with an element info naming
  nothing; a named include is an `.include` like an anonymous one; an
  `extend type` append is listed as `.append`. Recorded in
  `corpus/adt/answers/read-elementinfo-*`.

### Changed

- The adt-strategies dev range moves to `^0.20.0`.

## [43.0.1] - 2026-11-05

### Changed

- **On `@mcp-abap-adt/interfaces-adt` `^26.0.0`** (was `^25.2.0`), so a
  consumer on interfaces-adt 26 installs one copy of it. With 43.0.0 such a
  consumer got a nested 25.2 copy under this package, and TypeScript failed
  on the duplicate types (TS2883, measured in the MCP server). interfaces-adt
  26 removed `IClassConfig.abstract` and `IProgramConfig.programType`, which
  43.0.0's creates already refused; `AdtClass.create` and
  `AdtProgram.create` keep `abstract?: never` / `programType?: never`, so the
  contract is unchanged. The adt-strategies dev range moves to `^0.19.0` with
  it. The README's dependency table names the range.

## [43.0.0] - 2026-11-04

Issue #297. [MIGRATION-43.md](docs/usage/MIGRATION-43.md) says what a consumer
on 42.x does.

### Breaking

- **A create states its language once, and invents none**
  (fr0ster/mcp-abap-adt#348). SAP takes a new object's original language from
  the request's logon language and ignores `adtcore:masterLanguage` in the
  body: measured on ABAP cloud (2026-11-04), logon EN with a body in DE made an
  EN object, and `sap-language: DE` on the create's POST alone made a DE one.
  Every create that writes a language — class, interface, program, include,
  function group, domain, data element, DDL, structure, table, table type,
  behaviour definition, metadata extension, service definition, service
  binding, access control, transformation, package, message class,
  enhancement, append structure, scalar function and its implementation —
  now writes `adtcore:language` and `adtcore:masterLanguage` and sends
  `sap-language`, all the one language given (config, else the client's
  system context). With none given it writes neither attribute and sends no
  header: the `EN` default is gone, and SAP uses the logon language (measured
  on ABAP cloud: a class create with neither attribute answered `200`, and
  the class read back in the logon language). **Migration:** a caller that
  relied on `EN` without saying so passes `masterLanguage: 'EN'` (or sets it
  in the client's system context).
- **`AdtFunctionModule.validate` requires `description`.** The endpoint
  answers `400` without one (measured), so the config type now requires it and
  the request always carries it. **Migration:** pass the description you will
  create the module with.
- **Class create no longer takes `abstract`, and program create no longer
  takes a program type; SAP ignores both on create (measured). Set them
  afterwards.** Measured on premise (2026-11-04): a class create carrying
  `class:abstract="true"` answered `200` and left the class not abstract
  (SEOCLASSDF-CLSABSTRCT blank) while `class:final` in the same body was
  taken; programs created with `modulePool`, `subroutinePool`, `M` or `F` all
  read back `executableProgram`, and a program create with no
  `program:programType` answered `200` and read back the same. `AdtClass.create`
  takes `abstract?: never`, `AdtProgram.create` takes `programType?: never`,
  and the program body carries no `program:programType` (the letter mapping is
  gone).
- **A language given as blank is no language**, in the config and in the
  system context alike: every create resolves its language one way — the
  config's, else the context's, else none (`createLanguage`). A blank config
  falls through to the context; the metadata extension's create now takes the
  context's language too (it read the config only).

### Added

- `AdtUtils.getObjectOutline(objectType, objectName, options?)`: an object's
  outline, one GET of `<object uri>/objectstructure` with `Accept:
  application/vnd.sap.adt.objectstructure.v2+xml`, for the kinds SAP serves
  one (`AdtOutlineCode`: `CLAS/OC`, `INTF/OI`, `PROG/P`, `PROG/I`, `FUGR/F`;
  measured on premise and on ABAP cloud). It answers the document as it came
  (no `IUtilResults` slot yet); adt-strategies' `readObjectOutline` reads it.
  The outlines recorded on premise are in the corpus
  (`answers/read-outline-*`).
- `AdtBehaviorImplementation.readImplementations(config, version?, options?)`:
  the pool's implementations include (CCIMP), one GET of
  `…/oo/classes/<pool>/includes/implementations`, answered through the
  `source` slot. A standard pool's CCIMP is in the corpus
  (`answers/read-behavior-pool-implementations`).

### Fixed

- **Every create escapes every value it writes into an attribute**: the
  description (cut to 60 characters first, then escaped, so an entity is never
  cut in two), the object's name, its package, what it refers to (superclass,
  function group, service definition), the responsible person and the master
  system — class, interface, program, function group, function module, domain,
  data element, DDL, structure, table, table type, behaviour definition,
  metadata extension, service definition, service binding, access control,
  transformation and transport request. A description such as `R&D` or one
  with `<` or a quote made a body SAP could not parse. `escapeXmlAttr` no
  longer uses regular expressions.
- **`CreateTransport` `customizing` is a Customizing Request, `tm:type="W"`.**
  It was `T`, a Transport of Copies, which SAP refuses without a real target
  (SCTS_ADT_MSG 009 with target `LOCAL`, measured); `W` with `LOCAL` or an
  empty target answered `201`. `workbench` stays `K`.
- **Profiler `getTraceStatements` sends `autoDrillDownThreshold` as given**:
  `0.1` went out as `0`.
- **The ABAP Unit run id is percent-encoded** in the run status and result
  URLs: an id with `/`, `?`, `#` or `%` addressed another resource. A run id
  of exactly `.` or `..` — a path step encoding cannot keep in its segment —
  is refused before anything is sent, in fixed words.
- **Validation sends no parameter it was not given**: the domain, data
  element, authorization field and behaviour definition validations sent
  `description=undefined` (and `rootEntity` / `implementationType` alike).
- **`AdtTable.check` sends the given source**, as the structure check does; it
  checked only what was saved.
- Doc comments: `moveObjects` — SAP moves an entry by its name and does not
  check its `position` (measured on premise); `getActivationRun` — a running
  run reads `runs:status="running"`, its progress in `progressMessage` and
  `progressPercentage`.

## [42.2.1] - 2026-11-03

### Fixed

- **`MemorySnapshots.list`: the `user` and `originalUser` filters go in upper
  case.** SAP keeps a user name in upper case and matches these filters
  case-sensitively. Measured on premise: a name in lower or mixed case listed
  nothing, and the same name in upper case listed the user's snapshots. A
  caller passing the user name as configured never found its own snapshots.

### Tests

- Every integration suite passes on premise and on the cloud trial:
  - the where-used cases name `TABL/DT`, a code of the ADT type tables, as
    the where-used requests take since 38.0.0;
  - `readMetadata` expects its own refusal of an unknown type;
  - the request's object list measures `removeObject` on a live object's
    entry. It is its own case, `transport_object_list`, that a system whose
    test package is local turns off, because a local package records no
    entry;
  - the package case may state `record_changes` per system. A local parent
    takes none: `TR 434`, "No change recording for local packages";
  - a full workflow test takes `timeouts.test` (200 s). On the cloud several
    ran past the 60 s default, and a test past its timeout lost its cleanup.

## [42.2.0] - 2026-11-03

### Added

- **A write that requires the object unchanged.** Every `update` and
  `updateMetadata` that writes a document takes `IAdtUpdateOptions`
  (`@mcp-abap-adt/interfaces-adt` 25.2.0) and with it `ifMatch`: the ETag a
  read answered for that document. The write sends it as `If-Match`, the value
  as given, exactly when it is given; without it no `If-Match` is sent and the
  write is the one it was. SAP refuses a write whose `If-Match` is not the
  document's current ETag — `412`, `ExceptionPreconditionFailed`, nothing
  written — and the refusal reaches the caller through `analyse` like any
  other. Measured on premise and on the cloud (2026-11-03) for a program's and
  a class's source and a domain's metadata document. SAP compares with the
  newest version (the inactive one when it exists), and the ETag has a
  resolution of one second: a change made in the same second as the read is
  not detected. The ETag is a header of the read's answer (`wireItself` in the
  read's slot keeps it).
- One place builds the headers of an update: `updateRequestHeaders`, beside
  `requestHeaders`; its writer states whether a guarded write keeps its
  `charset` (`GuardedCharset`). 53 update members send through it; the
  low-level writers take `ifMatch` after the caller's headers. The message class message's
  `update` sends it on the `PUT` of the class document only. The service
  binding's `update` is its publication job, writes no document, keeps
  `IAdtOperationOptions` and sends no `If-Match`. Reads and creates send none.
- **A guarded write of a document whose ETag SAP builds with the media type
  goes without `charset`.** SAP builds the ETag of an object's XML document and
  of a DDIC source with the media type, and on a write compares it with the
  write's `Content-Type`: a domain `PUT` of
  `application/vnd.sap.adt.domains.v2+xml` with the read's ETag answered `200`,
  the same with `; charset=utf-8` answered `412`; a structure's source read
  answered an ETag ending `text/plain2`, and a write with
  `text/plain; charset=utf-8` was refused where `text/plain` was not (measured
  on premise, 2026-11-03). So, when `ifMatch` is given, every `updateMetadata`,
  the message class message's `update` and the DDIC source `update`s
  (structure, table, append structure) send their `Content-Type` without the
  `charset` parameter (an XML document's declaration carries its encoding);
  every other source keeps it — its ETag carries no media type, and a guarded
  write with it was measured passing for a program, a class and a DDL source.
  Without `ifMatch` every header goes byte for byte as before. Whether a DDIC
  source with non-ASCII text survives a write without `charset` is what the
  structure live suite checks; it has not run yet.
- `ifMatch.test.ts`: every update row of the capability manifest, with and
  without `ifMatch`; the table is closed over every class method named
  `update` or `updateMetadata`; reads and creates handed an `ifMatch` send
  none.
- Live suites, one per write path, written and not yet run (cases of the new
  `if_match` section, off by default; the overlay turns each on and names its
  package — `$TMP` on premise, on the cloud the test package that takes no
  transport): a program's source (on premise), a class's main source (cloud),
  a class's local implementations include, a function module's source, a DDL
  source, a structure's source and a domain's document. Each creates its
  objects under fresh names, writes with the ETag read, is refused `412` with
  the first one, writes with the new one, and deletes what it created. The
  structure suite's last write carries a non-ASCII label (`'Größe Ü ж'`) and
  reads it back intact. The function module suite deletes the module and reads
  its absence back before it deletes the group. There is no table suite.
- `@mcp-abap-adt/interfaces-adt` `^25.2.0`.

## [42.1.0] - 2026-11-03

### Added

- **ATC results by Display ID.** `getAtc()` implements `IAtcResultsReadable`
  (`@mcp-abap-adt/interfaces-adt` 25.1.0): `listResults({ createdBy,
  centralOnly?, ageMin?, ageMax? })` is one `GET /sap/bc/adt/atc/results` with
  only the parameters given (`centralOnly: true` sends `centralResult=true`),
  `getResult(displayId)` one `GET /sap/bc/adt/atc/results/{displayId}`, the
  Display ID URI-encoded; both `Accept: application/xml`. An empty
  `createdBy`, or one of spaces only, is refused before the request
  (`ADT_VALIDATION_FAILED`). Measured on premise and on the cloud (2026-11-02).
- `IAtcResults` gains two slots, `resultList` and `result`, both `rawDocument`
  in `atcDocuments`. A consumer that wrote its own complete `IAtcResults` adds
  them; one that spreads `atcDocuments` has them.
- `@mcp-abap-adt/interfaces-adt` `^25.1.0`.

## [42.0.0] - 2026-11-02

A create without a package no longer compiles, nor does a program or include
name validation without one; any other validation without a package sends an
empty `packagename`, never the text `undefined`. What SAP does with an empty
package was read in its handlers on an on-premise system (2026-11-02).
[MIGRATION-42.md](docs/usage/MIGRATION-42.md) says what a consumer on 41.x
does. 41.0.1 was tagged but not published to npm: its change (the profiler's
view read without a cast) ships with this release.

### Breaking

- **`create` takes `packageName: string`, required, in its config type**, on
  every handler whose create request needs a package: `AdtAccessControl`,
  `AdtAppendStructure`, `AdtAuthorizationField`, `AdtBehaviorDefinition`,
  `AdtBehaviorImplementation`, `AdtClass`, `AdtDataElement`, `AdtDdl`,
  `AdtDdicTableType`, `AdtDomain`, `AdtEnhancement`, `AdtFeatureToggle`,
  `AdtFunctionGroup`, `AdtInclude`, `AdtInterface`, `AdtMessageClass`,
  `AdtMetadataExtension`, `AdtProgram`, `AdtScalarFunction`,
  `AdtScalarFunctionImplementation`, `AdtServiceBinding`,
  `AdtServiceDefinition`, `AdtStructure`, `AdtTable`, `AdtTransformation`
  (and the getters that answer them). Each config was
  `Omit<IXConfig, 'source'> & { source?: never }`, in which `packageName` is
  optional, and twenty-two of them read it through `config.packageName as
  string`; it is now `Omit<IXConfig, 'source'> & { source?: never;
  packageName: string }`, read without a cast. SAP creates nothing without a
  package: the class, interface and function group handlers refuse it
  (`cx_adt_res_wrong_data`), every other create is refused by the transport
  system (CTS_WBO_API 018, "Object cannot be created without a package"), and
  a message class is answered `201 Created` with nothing created (its TADIR
  insert fails and the handler returns quietly). The string `undefined` is
  refused `403 Package UNDEFINED does not exist`. The runtime guard against an
  empty package stays — the type cannot rule out `''` — and its message now
  says why: `packageName is required for create: SAP creates nothing without
  one` (it said an object made without one could not be deleted through ADT,
  which SAP's code does not bear out). Objects created inside another
  (function module, function include, class local includes, message class
  messages), packages and transport requests are unchanged.
- **`AdtProgram.validate` and `AdtInclude.validate` take `packageName: string`,
  required** (`Partial<IXConfig> & { packageName: string }`): SAP's program
  validation, which also serves includes, refuses an empty package (SEDI_ADT
  003) and an absent one with `400`.

  **Migrating:** pass `packageName` to `create` of the handlers listed above
  and to `AdtProgram.validate` / `AdtInclude.validate`; a config typed
  `IXConfig` (with `packageName?`) is typed `IXConfig & { packageName: string }`
  where it reaches them. A call that already passes a package sends the same
  request. Code matching the empty-package guard's message matches the new
  words.

### Fixed

- **`validate` without a package sends `packagename=` empty**, not
  `packagename=undefined`: `AdtAccessControl`, `AdtBehaviorDefinition`
  (`package=`), `AdtBehaviorImplementation`, `AdtClass`, `AdtDdl`,
  `AdtInterface`, `AdtMetadataExtension`. SAP's handlers accept an empty value
  — a parameter declared mandatory is refused only when absent — and use the
  package only for a namespace check or, when given, an existence check;
  measured for a class name: an empty `packagename` is answered as a real one
  (free name `CHECK_RESULT X`, taken name `400 … already exists`), no
  parameter `400 Parameter packagename could not be found`.
  `AdtServiceBinding.validate` threw a `TypeError` (`toUpperCase` of
  `undefined`) before any request; it now sends the empty value. The config
  type stays `Partial<IXConfig>`, and a validate given a package sends the same
  request as before. `AdtFunctionGroup.validate` already sent its documented
  optional `packagename` empty.
- **`AdtServiceBinding.readTransport` without a package sends an empty
  `DEVCLASS`**, not the text `undefined`: SAP's transport check in check mode
  refuses no binding for a missing package and falls back to the package TADIR
  records. Its config type stays `Partial<IServiceBindingConfig>`.
- `AdtDomain.updateMetadata` no longer builds a `package_name` field its
  update request never read (it took `config.packageName as string` through a
  cast of the whole parameter object). Nothing on the wire changes.

## [41.0.1] - 2026-11-02

### Fixed

- **The last result-strategy cast is gone.** `Profiler.read` read its view's
  strategy through `this.results[view] as IResultStrategy<ViewResult<…>>`:
  interfaces-adt's `ViewResult` is a conditional type the compiler cannot
  resolve for a generic view name. `IProfilerViews<T>` is now a mapped type
  over the view names, `{ [K in …]: ITraceView<T[K], …> }`, and `read`
  answers `IProfilerViews<T>[K]['result']` — `T[K]`, what the view's strategy
  answers — with no cast, still satisfying `ITraceReading`. For every `T` the
  types are the same; `IProfilerViews` is a type alias now, not an interface.
  No request or answer changes.

## [41.0.0] - 2026-11-02

Types only: no request, header, URL or answer changes.
[MIGRATION-41.md](docs/usage/MIGRATION-41.md) says what a consumer on 40.x
does.

### Breaking

- **A handler class is typed by the values its result slots answer**, not by
  its result strategies. Every handler class — the `Adt*` object classes, the
  executors and ABAP Unit runners, `TraceScheduling`, the runtime classes
  (`AdtAtc`, `AtcLog`, `ApplicationLog`, `DdicActivation`, `RuntimeDumps`,
  `FeedRepository`, `SystemMessages`, `GatewayErrorLog`, `Profiler`,
  `CrossTrace`, `St05Trace`), `AbapDebugger`, `AmdpDebugger`,
  `MemorySnapshots` and `AdtAbapGitClient` — was
  `X<R extends IXResults = typeof xDocuments>` and read each slot through a
  cast (`this.results.slot as IResultStrategy<ReturnType<R['slot']>>`); it is
  now `X<T extends XValues = ResultValuesOf<typeof xDocuments>>`,
  holds `results: ResultStrategiesOf<T>` and answers `T['slot']`, with no cast.
  The getters and `create` factories answer `X<ResultValuesOf<R>>` for the
  results they are given, which is the type they answered before, so
  `getX()` / `getX(results)` calls are unchanged. `IProfilerViews<T>` takes the
  profiler's values. **Migrating:** code that names a class's type parameter
  (`AdtClass<typeof classDocuments>`, a subclass's `extends AdtClass<R>`) now
  names the values (`AdtClass<ResultValuesOf<typeof classDocuments>>`, a
  subclass `T extends ClassValues` passing `AdtClass<T>`); `getX()` /
  `getX(results)` calls are unchanged.

### Added

- `ResultValuesOf<R>` and `ResultStrategiesOf<T>` (from
  `utils/resultStrategy`), and one `<X>Values` per result-set contract —
  `ClassValues`, `ProgramValues`, `IncludeValues`, …, `AtcValues`,
  `ProfilerValues`, `AbapDebuggerValues`, `AbapGitValues`,
  `AbapUnitRunnerValues` — exported from the package root.

## [40.1.0] - 2026-11-02

### Added

- **An include's main programs.** An on-premise client's `getInclude()` has
  `readMainPrograms` (`IAdtMainProgramsReadable`, interfaces-adt 25.0.2): one
  `GET …/programs/includes/{name}/mainprograms` with Accept
  `application/vnd.sap.adt.programs.includes.mainprograms+xml`, answered
  through the result slot `mainPrograms` (the shipped set: the document as it
  came). SAP answers `adtcore:objectReferences`, one reference per main
  program — a program (`PROG/P`), or a function group (`FUGR/F`) for its
  includes (`LSVIMTOP` answered `SVIM`) — and none for an include no program
  includes directly; a name that is no include answered `404` (measured on
  premise, 2026-11-02). Only the on-premise table lists it, so on an ABAP cloud
  or the default modern client the call does not compile. A results set of
  your own for `getInclude()` adds `mainPrograms` (interfaces-adt 25.0.2
  requires it). `@mcp-abap-adt/interfaces-adt` `^25.0.2`.

## [40.0.1] - 2026-11-02

### Fixed

- `AdtMessageClassMessage.create`, `update` and `delete` read the parent class
  with no version before building the class PUT. Since 40.0.0 every read sends
  exactly the version it is given, and the library's own reads state theirs: a
  message write edits the working area, so that read now asks
  `version=workingArea`. Measured on premise (2026-11-01): a read with no
  version answers the working area, the same document, so the answer is
  unchanged; the request now names it. It was the only internal read of the
  library that sent no version. Found by Codex review of mcp-abap-adt #336.

## [40.0.0] - 2026-11-01

On `@mcp-abap-adt/interfaces-adt` `^25.0.0` and `@mcp-abap-adt/adt-strategies`
`^0.18.0`. A major because it raises interfaces-adt across a major and every
read's version parameter widens to its `AdtReadVersion`.
[MIGRATION-40.md](docs/usage/MIGRATION-40.md) says what a consumer on 39.x
does. A read sends exactly the version its caller gives, and none when the caller
gives none — for the reads that dropped, rewrote or defaulted it on 39.x, a
changed request (listed under Breaking and Added).

### Breaking

- **Every read takes `AdtReadVersion` — `active`, `inactive` or
  `workingArea` — as interfaces-adt 25.0.0 types every read contract:**
  `read(config, version)` of every handler, `readMetadata(config,
  { version })`, `getUtils().readObjectSource` / `readObjectMetadata` /
  `getObjectSourceUri`, the feature toggle's `readSource`, the service
  binding's `read`, and the application log's `getObject` / `getSource`
  (their options typed `string` before). `workingArea` is sent to
  `?version=` (or the `version` request parameter) as the other two. Measured
  on S/4HANA 2025 (2026-11-01) for the application log object and its source:
  `200` for the three values, `400` for any other.
  Migrating: install `@mcp-abap-adt/interfaces-adt@^25.0.0`; a class that
  extends a handler and overrides a read widens its version parameter to
  `AdtReadVersion`.
- **A read given no version sends no version — no default.** Until now
  these sent one when the caller named none: `readMetadata` of package,
  function include, service definition, access control, behavior definition,
  transformation, scalar function, authorization field and feature toggle
  (`active`), of scalar function implementation and append structure
  (`inactive`); `read` of the class includes, enhancement, function include,
  service definition, access control, behavior definition, transformation,
  scalar function and feature toggle (`read` and `readSource`) (`active`),
  of scalar function implementation and append structure (`inactive`). What
  ADT answers without a version is ADT's — measured on premise
  (2026-11-01): the inactive version where one exists.
  Migrating: pass the version you mean — `'active'` for what is active.

### Added

- **Every metadata read sends the version its caller names**, beside
  `withLongPolling=true` when that is asked for too
  (`version=…&withLongPolling=true`, built with `URLSearchParams` by one
  helper). The reads that dropped it until now send it: domain, data
  element, table type, function group, include (whose options took none),
  message class (whose options took one and dropped it), metadata extension
  and enhancement. Behavior definition's reads were typed `string`.
- **Every read sends exactly the version it is given — none is dropped or
  rewritten.** Requests that change for a given version (a correction of
  39.x; [MIGRATION-40.md](docs/usage/MIGRATION-40.md#requests-that-change)):
  a class include's (local types, definitions, macros, test classes) and an
  enhancement's `read`, and the address `getObjectSourceUri('ENHO/XHH', …)`
  builds, carry `inactive` as `version=inactive` (was `workingArea`;
  `readObjectSource` reads no `ENHO/XHH`, unchanged); a
  metadata extension's `read` and `getBehaviorImplementationImplementations`
  send `active` as `version=active` (was no version); a message class
  message's `read` / `readMetadata` send the version (was dropped). Measured
  on premise (2026-11-01, read only): a class include and a metadata
  extension source answer `200` to `active`, `inactive` and `workingArea`.
  Migrating: a caller that relied on the rewrite passes `'workingArea'` for
  a working area and `'active'` for what is active.
- Why the caller names it: measured on premise (2026-11-01, read only), a
  class with an inactive version answered its inactive document and source
  to a read with no version, to `inactive` and to `workingArea`, and its
  active ones only to `active` — a read without a version is not "the active
  version". The README's "Name the version you mean" has the measurement per
  endpoint family (which refuse an unknown value `400`, which answer it
  `200`).

### Unchanged

- **No version, no `version`.** The reads that sent none without a version
  still send none; those that defaulted one no longer do (Breaking). The include's metadata read
  still sends no `withLongPolling`, nor do the feature toggle's and the
  service binding's reads; the transport request takes no version (a message
  class message's `read` / `readMetadata` send the version they are given —
  Added).

### Fixed

- **`getUtils().readObjectMetadata('TTYP/DA', …)` asks for
  `application/vnd.sap.adt.tabletype.v1+xml`**, the Accept of
  `getTableType().readMetadata()`. The list it sent
  (`tabletypes.v2+xml, tabletypes.v1+xml, blues.v1+xml`) was refused `406`
  on premise (2026-11-01, read only) while this one answered `200`.

### Security

- **`overrides` for three dev-only advisories with no fix inside the
  ranges jest declares**, so `npm audit --audit-level=moderate` passes again
  (all three reached only through jest 30's dependencies; nothing is
  published with them):
  - `deepmerge` `4.1.1` — GHSA-gcqx-w48m-w2h4 (prototype poisoning,
    `>=4.2.0 <=4.3.1`, no fixed release). 4.1.1 is the last release outside
    the range; jest-config uses only `deepmerge.all`, which 4.1.1 has.
  - `glob` `^14.0.2` — GHSA-3g3m-2fjr-6pw4 (`>=9.0.0 <=14.0.1`); jest-config,
    jest-runtime, `@jest/reporters` and test-exclude declare `^10` / `^13`.
  - `minimatch` `^11.0.1` — GHSA-g3hv-75wg-m249 (`<11.0.1`); glob and
    test-exclude declare `^9` / `^10`.
  The whole suite (and a coverage run, test-exclude's path) passes with them.
  `follow-redirects` (GHSA-mrwp-f3q8-3g9p, axios) is 1.16.2 in the lockfile,
  inside axios's range — no override.

## [39.0.0] - 2026-10-30

On `@mcp-abap-adt/interfaces-adt` `^24.0.1` and `@mcp-abap-adt/adt-strategies`
`^0.17.0`. A major because the search filter's type is stricter: a code no
longer compiles as the filter. [MIGRATION-39.md](docs/usage/MIGRATION-39.md)
says what a consumer on 38.x does. No request changes for a call that
compiles on both.

### Breaking

- **`getUtils().search` takes the variant's search names.** The filter is
  `IAdtSearchObjectsParamsOf<V>` of interfaces-adt 24.0.0: a name of the
  release's object types list (`ADT_SEARCH_TYPES_ONPREM`, 385 names;
  `ADT_SEARCH_TYPES_CLOUD`, 372) or, on 7.40, of the eleven measured there
  (`ADT_SEARCH_TYPES_BASIS_740`). It took the variant's codes
  (`AdtCodeOf<V>`), and a code is no filter value: on S/4HANA 2025 and ABAP
  cloud one that is no item's type selects as the text before its `/`
  (`ENHO/XHH` answers as `ENHO`) and an unknown one answers nothing, silently
  (measured 2026-10-29). `'DEVC/K'`, `'TABL/DS'` and `'NOPE'` no longer
  compile as the filter, nor `'STRU'` on a 7.40 client; pass `'DEVC'`,
  `'STRU'`. `AdtSearchCode<V>` is removed; the type is interfaces-adt's
  `AdtSearchTypeOf<V>`. The request is unchanged: the name as `objectType`.
- **`AdtUtils` no longer implements `IAdtInformationSystem`, `IAdtWhereUsed`
  or the group members of `IAdtGroupLifecycle`.** Its where-used and group
  members take the typed atoms' references (below), which hold `VIEW/DV` —
  a code the 21.0.0 atoms' `IObjectReference` cannot carry. It implements
  `IAdtObjectSearch`, `IAdtVirtualFolders`, `IAdtTypeCatalogue` and the run
  and inactive members of `IAdtGroupLifecycle` instead; a consumer composes
  `IAdtTypedWhereUsed<…, V>` and `IAdtTypedGroupLifecycle<…, V>`.
- **A group reference to a parented code requires `parentName`.**
  `activateObjectsGroup`, `checkDeletionGroup` and `deleteObjectsGroup` take
  `IAdtCodedReference<C>[]` of interfaces-adt: `{ type: 'FUGR/FF', name }`
  without its group does not compile (it threw before any request).
  `IAdtGroupReference` stays exported, the shape the request builders read.

### Changed

- `@mcp-abap-adt/interfaces-adt` is `^24.0.1` (its 7.40 search names state
  the codes their recorded searches answered) and the
  `@mcp-abap-adt/adt-strategies` development range `^0.17.0` (its own range
  moves with this one).
- **The literal scan** (`typeCodeScan.ts`) holds a main-type literal
  (`'ENHO'`, `AdtMainType`) and a search-name literal (`'STRU'`,
  `AdtSearchType`) to the rule a code literal is held to: in production
  source it passes only where the compiler types it by the tables.
- **The conformance check gains the search-name rules**
  (`searchTypesConformance.test.ts`, spec 3.6): `ADT_SEARCH_TYPES_ONPREM` and
  `_CLOUD` equal the recorded object types list of their release, name for
  name, `type` for `type`, groups as groups (`HOTA` a code and a group); on
  7.40 every name has a recorded search whose hits carry exactly the codes
  its entry's `answered` states, and every recorded name the table lacks
  answered none; every `main` of each type table is a search
  name of its variant; every evidence name is a recorded case. Recorded in
  `corpus/adt/informationsystem/<release>/`: the two lists, 7.40's `404` and
  its seventeen quick searches (`maxResults=200`; with one hit asked, `PROG`
  and `FUGR` answered none, the server capping the hits before it filters them
  by type — inferred). No search-name divergence is entered for any release.

### Fixed

- **`getUtils()` satisfies interfaces-adt's typed atoms**
  (`IAdtTypedGroupLifecycle<…, V>`, `IAdtTypedWhereUsed<…, V>`). Its code sets
  are the contract's per variant — `VIEW/DV` in group activation, group
  deletion and where-used, `DEVC/K` in a modern group activation — and its
  references require `parentName` where the table names a parent (spec 2.3).
  `AdtUtils<R, 'onprem'>`, `<R, 'cloud'>`, `<R, 'basis740'>` and the modern
  default are each assignable to both atoms of their variant
  (`utilsTypedAtoms.test.ts`), so a consumer's contract composed from them
  takes `getUtils()`. `VIEW/DV` was addressed before for a caller outside the
  type system; it is sent as then.

## [38.0.0] - 2026-10-29

Two changes of contract, released once, on `@mcp-abap-adt/interfaces-adt`
`^23.1.1`:

- **A contract lives where it is accepted** (#216). A factory accepts a result
  set, so the result-set contracts move to `@mcp-abap-adt/interfaces-adt`; a
  consumer accepts the client, so the consumer composes the client contract it
  needs, and this package declares no composition of its own.
- **The ADT type tables decide** (#282). interfaces-adt declares, per release
  variant, every API the library offers, its codes and the operations each
  performs (`ADT_TYPES_ONPREM`, `ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740`).
  A client is fixed to its variant (`AdtClient<V>`, `AdtClientOnPrem`,
  `AdtClientCloud`), a factory or member the variant's table lacks does not
  compile, every type code is a code of the tables (`AdtTypeCode`), and every
  address is built from them. New members fill the table's operations:
  `updateMetadata` for fifteen types, and a function group's source. ABAP
  Unit runs what its registry (`ABAP_UNIT_RUN_TYPES`) names, through a
  generic runner beside the four per-object ones.

[MIGRATION-38.md](docs/usage/MIGRATION-38.md) says what a consumer on 37.x
does. Requests change in four places, each listed below: the function group's
metadata Accept, its activation, the codes a member takes (a code no table
holds is no longer sent), and the new members.

### Fixed

- **A function group's metadata through `getUtils().readObjectMetadata`
  asks for `functions.groups.v3+xml` first.** Measured on S/4HANA 2025, read
  only, 2026-10-28: `GET /sap/bc/adt/functions/groups/<group>` answers `406`
  with the Accept it sent, `functions.groups.v2+xml, functions.groups.v1+xml`,
  and `200` with `functions.groups.v3+xml`. The Accept now lists v3, then v2
  and v1, so the releases that serve only those still answer.
  `getFunctionGroup().readMetadata` sends `*/*` and is unchanged.
- **A function group's activation names its main program too.** A group's
  `source/main` is an activation object of its own (`FUGR/I` `SAPL<group>`):
  in a transportable package, activating the group alone left both inactive.
  `getFunctionGroup().activate()` sends both references in one request
  (measured 2026-10-29 on S/4HANA 2025 and ABAP cloud). The legacy group
  keeps the one reference (adt-clients-legacy 0.2.0).
- **A required member of the connection is called as the contract types
  it.** `inStatefulSession` called `setSessionType?.(…)`, a program's upload
  `getSessionId?.()`, and `withRequestTrace` handed back a connection without
  `makeAdtRequest` unwrapped — runtime guards on members `IAbapConnection`
  declares required, which let a fake lacking one skip the stateful switch
  of every lock window in silence. They are called directly now. A
  connection that implements the contract sees no change; two test fakes
  cast from `{}` implement it instead (`RecordingConnection`).

### Breaking

- **A getter answers what it was given; a constructor takes an options
  object with its results.** Every getter of `AdtClient` (35),
  `AdtRuntimeClient` (11) and `AdtExecutor` (7), and every handler's,
  runner's and executor's constructor, had
  `results: R = <x>Documents as unknown as R`:
  `client.getClass<MyResults>()` compiled and answered the shipped documents
  typed as `MyResults`. Each getter now has two overloads — `getX()` answers
  `X<typeof xDocuments, V>`, `getX(results)` answers `X<R, V>` — so a custom
  `R` without its results does not compile; the variant gates are unchanged.
  The constructors of every `core/*` handler (`AdtClass` … `AdtUtils`,
  `AdtRequest`), every `runtime/*` handler (`Profiler` … `AbapDebugger`,
  `AmdpDebugger`, `MemorySnapshots`), `AdtAbapGitClient`, `ClassExecutor`,
  `ProgramExecutor`, `ClassTestRunner`, `ProgramTestRunner`,
  `FunctionGroupTestRunner`, `FunctionModuleTestRunner`,
  `AbapUnitTestRunner`, `TraceScheduling` and the abstract `AbapUnitRunner`
  take `(connection, options)`: `options.results` required, every other
  parameter they took — `logger`, `systemContext`, `contentTypes`,
  `lockRegistry`, `AbapDebugger`'s `onConflict` — optional and by name
  (`AdtHandlerOptions<R, K>`; a part the class does not read is refused). A
  logger a class required is a required field of its options: `AdtUtils` and
  the runtime handlers but the debuggers and memory snapshots take
  `(connection, { logger, results })` (`AdtLoggedOptions<R>`; a call without
  the logger does not compile), so every constructor has the one shape
  `(connection, options)`. The fields and the behaviour of each
  class are unchanged; the legacy classes inherit the constructors. No
  `as unknown as` is left in the package's source. No request and no answer
  changes. A caller of a getter with no argument, or with its own documents,
  changes nothing; `getX<MyResults>()` passes its results; a caller
  constructing a handler directly passes the options
  (`new AdtClass(connection, { logger, results: classDocuments })`,
  `new AdtUtils(connection, { logger, results: utilDocuments })`,
  `new ClassTestRunner(connection, { logger, results: classTestRunnerDocuments })`),
  takes it from the getter, or — for the four classes no client hands out —
  from their static `create` (below). See MIGRATION-38, "A getter answers
  what it was given; a constructor takes an options object".
- **A client is fixed to its release variant.** `AdtClient<V extends
  AdtVariant = AdtModernVariant>`; `AdtClientOnPrem` (`'onprem'`, S/4HANA
  2025) and `AdtClientCloud` (`'cloud'`, ABAP cloud) fix it, and a plain
  `AdtClient` serves what both modern tables serve. A factory takes
  `this: this & AdtServedBy<'<api>'>` and a member whose availability differs
  by variant `this: this & AdtPerformedBy<'<api>', '<operation>'>`, so a
  factory or an operation the variant's table lacks is a compile error naming
  it. The executors and ABAP Unit runners are gated the same way
  (`AdtExecutor<V>`: `run`, `runWithProfiler`, `run` / `runSync` /
  `getStatus` / `getResult` of the runners). Nothing is checked at run time
  for a caller inside the type system.
- **`createAdtClient(connection, { variant, logger?, …options })`** — the
  variant is declared, required, and answers `AdtClientOnPrem` or
  `AdtClientCloud` (`AdtClient` for a variant known only as one of the two).
  It was `createAdtClient(connection, logger?, options?)`. It still probes
  nothing; `new AdtClient(connection, logger?, options?)` stays.
- **Every type code is a code of the tables.** The unions
  `AdtObjectType`, `AdtObjectTypeLower`, `AdtSourceObjectType` and
  `AdtSourceObjectTypeLower` are gone from interfaces-adt with 21.0.0;
  `IObjectReference.type`, `ISearchObjectsParams.objectType` and where-used's
  `object_type` are `AdtTypeCode`s. Gone with them, because no table holds
  them: `FUNC`, the bare R3TR aliases (`CLAS`, `PROG`, …), the lower-case
  spellings (`clas/oc`, …), the friendly names (`class`, `functionmodule`,
  `view`, `structure`, `table`, …), `STRU/DS`, `STRU/DT`, `TTYP/DF`,
  `TTYP/TT` and `INTF/IF`. New from the tables: `TTYP/DA` (table type),
  `MSAG/N` (message class). `VIEW/DV` stays for group activation, group
  deletion and where-used only, typed as a group-only code
  (`AdtGroupOnlyCode`).
- **`getUtils()` takes each code as its variant serves it** (`AdtUtils<R, V>`,
  the code sets exported as `AdtMetadataReadCode`, `AdtSourceReadCode`,
  `AdtActivationCode`, `AdtDeletionCode`, `AdtDeletionCheckCode`,
  `AdtWhereUsedCode`, `AdtStructureCode`, `AdtSearchCode`). The generic reads
  take exactly the codes they read before: `readObjectMetadata` `CLAS/OC`,
  `INTF/OI`, `PROG/P`, `FUGR/F`, `FUGR/FF`, `DDLS/DF`, `TABL/DT`, `TABL/DS`,
  `TTYP/DA`, `DOMA/DD`, `DTEL/DE`, `DEVC/K`; `readObjectSource` `CLAS/OC`,
  `INTF/OI`, `PROG/P`, `FUGR/FF`, `DDLS/DF`, `TABL/DT`, `TABL/DS`. A group
  activation takes the codes whose API lists `activate` (and `DEVC/K` on the
  modern variants, as before); deletion and its check take `delete` /
  `deletionCheck`. Any other code does not compile, and from a caller outside
  the type system is refused before any request.
- **An API with a parent takes it.** A function module (`FUGR/FF`) and a
  function include (`FUGR/I`) are addressed under their group: their members
  take the group by type (`functionGroupName`), `readObjectMetadata` /
  `readObjectSource` / `getObjectSourceUri` require it for `FUGR/FF`, an
  `IObjectReference<'FUGR/FF'>` requires `parentName`. Where-used does not take `FUGR/I`; a function module there is still
  named `GROUP|FM`.
- **Addresses come from the tables.** `buildObjectUri` builds a code's
  collection, then the name, and a parented code under its parent's address;
  its hand-written switch and `WHERE_USED_ALIASES` are gone. `MSAG/NN` has no
  address of its own: a message is read from its class's document (the
  owner's ruling, recorded as a conformance divergence with its reason).
- **`getUtils().getTypeStructure({ headers })`** reads
  `/sap/bc/adt/repository/typestructure` with the caller's headers, answered
  as the document came.
- `@mcp-abap-adt/adt-strategies` `^0.16.0` (was `^0.10.0`): a code read from an answer is an
  `IAdtAnsweredObject` — `type` (an `AdtTypeCode`) or `unknownType` (the text
  as ADT sent it). See its [CHANGELOG](../adt-strategies/CHANGELOG.md).
- **The result-set contracts come from `@mcp-abap-adt/interfaces-adt` 20.2.0.**
  The 30 client result-set contracts (`IClassResults`, `IProgramResults`, …,
  `IUtilResults`, `IMessageClassMessageResults` with its generic parameters) and
  `IServiceBindingPublicationConfig` are no longer declared or exported here;
  import them from `@mcp-abap-adt/interfaces-adt`. The `<x>Documents` defaults
  stay, each `satisfies` its contract with its narrow slots. The executor,
  runtime, abapGit and WebSocket result sets are unchanged.
- **The compositions are gone; each factory answers its class.**
  `IClassContract<R>` and its 34 siblings are deleted, among them the eleven
  exported for subclasses. Each of the 35 factories has one signature,
  `getX<R extends IXResults = typeof xDocuments>(results?: R): AdtX<R>`; without
  a result set its slots are as narrow as before. What a class has beyond its
  old composition is now on the type: `getUtils()` answers `AdtUtils`,
  `getMessageClassMessage()` answers `AdtMessageClassMessage` (with
  `readMetadata`, the request `read` sends), and a member's signature is the
  class's single generic one. `createAdtClient()` still answers
  `Promise<AdtClient>`.

### Added

- **The generic ABAP Unit runner, `AbapUnitTestRunner`**
  (`AdtExecutor.getAbapUnitTestRunner()`, default result set
  `abapUnitTestRunnerDocuments`), implementing interfaces-adt 23.1.0's
  `IAbapUnitRunner`. `run(target)` starts one `AbapUnitRunTarget` on
  `POST /sap/bc/adt/abapunit/runs`: `{ kind: 'object', name, type }` as an
  `osl:flatObjectSet` with one `osl:object`, `type` any key of
  `ABAP_UNIT_RUN_TYPES` (`AbapUnitRunObjectType`) — `CLAS/OC`, `CLAS/OCL`,
  `DDLS/DF`, `FUGR/F`, … —, or `{ kind: 'package', name,
  includeSubpackages }` as an `osl:packageSet` with one `osl:package`, the
  one form measured to run a package's tests (2026-10-29, S/4HANA 2025 and
  ABAP cloud). `runSync(uris, { headers })` runs objects by ADT URI on
  `/abapunit/testruns`, always with `<options>`; `getStatus` / `getResult`
  by the run id. Scope, risk levels and durations as every runner's. **A CDS
  view's tests are assigned tests**: local test classes marked
  `"! @testing <view>`, executed by `DDLS/DF` (or `DDLS`) only with
  `scope: { foreignTests: true }`; with the default
  `addForeignTestsAsPreview: true` they are listed without being executed —
  no alerts, a failing test looks like a pass — so a consumer reading a CDS
  run sets `foreignTests: true`. **A wrong type is no error**: the endpoint
  answers `201` and an empty `<aunit:runResult/>`, so only the compiler
  catches it. `run`, `getStatus` and `getResult` are gated on a modern
  variant; adt-clients-legacy 0.2.0 refuses them on 7.40 and keeps
  `runSync`.
- **`updateMetadata`** for the class, interface, program, function module,
  DDL source, access control (`DCLS/DL`), metadata extension (`DDLX/EX`),
  behavior definition (`BDEF/BDO`), service definition (`SRVD/SRV`), scalar
  function (`DSFD/SCF`), transformation (`XSLT/VT`), table, structure,
  include and service binding. One PUT of the caller's document
  (`options.source`) as it is, to the object's resource with the caller's `lockHandle` (and `corrNr` when the
  config names a request) and headers, answered through
  `results.metadataUpdated`. The library builds and merges no field: read
  the metadata, change it, pass the whole document back. Gated by the
  tables: the program's and the include's on premise only, the service
  binding's on both modern variants; `update` of a service binding stays its
  publication.
- **A function group's source:** `getFunctionGroup().read(config, version?)`
  is one GET of `.../source/main` (`text/plain`), and `update(config,
  { source, lockHandle, headers })` one PUT of the caller's text — the
  function pool's main program. Every variant: 7.40's table lists them too
  since interfaces-adt 23.1.1 (measured on SAP_BASIS 7.40 SP04,
  2026-10-29), and `@mcp-abap-adt/adt-clients-legacy` 0.2.0 serves them.
- **The conformance check of the type tables**: in CI against the recorded
  answers of each release (`corpus/adt/conformance/`), and live on demand —
  see the README's [conformance section](README.md#the-type-tables-conformance-check).
- **A static `create` on the four classes no client hands out** —
  `AdtAbapGitClient`, `AbapDebugger`, `AmdpDebugger`, `MemorySnapshots` —
  with the getters' two overloads: `X.create(connection, options?)` answers
  `X<typeof xDocuments>` with the shipped documents (`options` takes the
  logger and, for `AbapDebugger`, `onConflict`, and no `results`);
  `X.create(connection, { results, … })` answers `X<R>`. A custom `R`
  without its results does not compile. Each builds the instance its
  constructor builds, so what it sends is the same. `AdtAbapGitClient` stays
  a standalone client, not a factory on `AdtClient`.
- `AdtHandlerOptions<R, K>`, `AdtLoggedOptions<R>`, `IAdtHandlerContext` and
  `AdtShippedOptions<K>` (what a constructor and a `create` take), and
  `AbapDebuggerConstructorOptions<R>`.
- `AdtClientOnPrem`, `AdtClientCloud`, `ICreateAdtClientOptions`, the gate
  types (`AdtServedBy`, `AdtPerformedBy`, `IAdtServedOn`, `AdtCodeOf`,
  `AdtCodeWith`, `AdtModernVariant`, …), `EnhancementTypeWith`,
  `IAdtGroupReference`, `ParentedArguments`, `AdtAddressableCode`.

### Changed

- `@mcp-abap-adt/interfaces-adt` `^23.1.1` (was `^20.1.0`; #216 needed
  `^20.2.0`, the type tables `^21.0.0`, the `metadataUpdated` slots and the
  function group's source `^23.0.1`–`^23.0.4`, the ABAP Unit run registry
  and the generic runner's contract `^23.1.0`, the function group's source
  on 7.40 `^23.1.1`).
- **The four ABAP Unit runners' `osl:object type` is typed
  `AbapUnitRunObjectType`**, the union of `ABAP_UNIT_RUN_TYPES`' keys:
  `AbapUnitRunner.startByObject`'s `type` (protected) and
  `IUnitTestRunObject.type` were `string`. The union holds every value the
  endpoint was measured to run or that `/abapunit/metadata` lists; a
  subclass passing any other text no longer compiles (such a run answered an
  empty result). The runners keep sending `CLAS`, `PROG`, `FUGR` and
  `FUNC` — requests unchanged.
- Decision 10 ("a factory's return type is a contract") is superseded by
  decision 17 in `docs/architecture/DECISIONS.md`.

### Tests

- **The literal scan of type codes** (`typeCodeLiterals.test.ts` in each
  package, `typeCodeScan.ts`): a code literal in production source passes
  only where the compiler types it by the tables, and a code named in a
  comment or inside a longer string (a message, a template's text span) must
  be a code of the tables; the allow-list of non-codes carries a reason per
  entry.
- The literal scan counts the ABAP Unit run registry's keys among the codes
  of the tables, so a literal typed `AbapUnitRunObjectType` passes, and the
  four allow-list entries for the runners' `CLAS`, `PROG`, `FUGR` went.
- **The conformance check's ABAP Unit rules**, against the recorded
  `GET /abapunit/metadata` of S/4HANA 2025 and ABAP cloud
  (`corpus/adt/abapunit/`): every listed `globalWorkbenchType` is a key of
  `ABAP_UNIT_RUN_TYPES`, and every key entered on the metadata's evidence is
  listed; a negative fixture per rule.
- Request-shape tests of the generic runner: an object target, a package
  target with and without subpackages, a URI run with the headers as given.
  Live suites (`unitTest/AbapUnit{Class,Cds,Package}Run`, case section
  `run_abap_unit`, off by default): a class by `CLAS/OC`, a CDS view's
  assigned tests by `DDLS/DF` — executed with `foreignTests` (a failing
  one carries its `failedAssertion`), absent with own tests only and no
  preview, listed without an alert with the preview —, a package run —
  each in a local package, under fresh names, deleted and read back absent.
- **The constructors' options and the static `create`**
  (`clientResultDefaults`, `executorResultDefaults`, `handlerFactories`, and
  the legacy `legacyClientResultDefaults`): options without `results` do not
  compile, a part a class does not read is refused, and each `create` answers
  the shipped documents' type with no results, the given type with them — from
  a variable too — and refuses a custom `R` without them; `create` sends what
  the constructor sends, `onConflict` included. The header guard's scan skips
  static members, which implement no contract. `requiredLogger` (and the
  legacy `AdtUtilsLegacy` case): each of the twelve classes that require a
  logger refuses options without it at compile time.
- **The critical section** (`utils/criticalSection.test.ts`,
  `messageClassMessageCriticalSection.test.ts`, with the recording
  connection's `CriticalSectionConnection`): `beginCriticalSection` opens
  before the request and closes after it, also when the body throws, and once
  however often its closer is called; a message's write opens it after the
  class is read and before the first lock, closes it after the last unlock —
  once, after the unwinding unlocks, when the PUT fails — and answers the
  PUT's answer. No test had supplied the capability before.
- **The header probe's wire capture fails loudly** (`onTheWire`,
  `tools/header-probe/capture.ts`; `unit/scripts/onTheWire.test.ts`): a
  connection without the connector's `transport.send` throws instead of being
  handed back unchanged, when the probe would have run recording nothing on
  the wire. The seam is typed by the connector's `IAdtTransport`, read
  through a type guard, with no cast; with the seam, every request but a CSRF
  fetch is recorded into the call that sent it.
- Negative compile checks (`variantGates`): a factory the variant lacks, an
  operation the API lacks, an operation one code lacks, a missing parent.
- Request-shape tests for every `updateMetadata`, the function group's
  source and its two-reference activation; a live metadata-update step in
  the integration flow (on in 16 suites).

- The shape check reads the classes the factories answer;
  `factoryReturnsCoverClass.ts` asserts that every public method `getUtils`,
  `getFeatureToggle` and `getServiceBinding` answer is declared by an
  interfaces-adt atom; `messageClassMessage.metadataReadable` is recorded as a
  known disagreement.
- `factoryDefaults.ts` pins the slot types a factory answers without a result
  set; `consumerContract.test.ts` proves that a contract composed from
  interfaces-adt alone accepts `AdtClient` and a hand-written object and
  refuses one missing a member it names.

### Documentation

- `docs/usage/ADT_OBJECT_ENTITIES.md` is regenerated from the sources and can
  no longer go stale silently. `npm run adt:entities` reads them with the
  TypeScript parser instead of regular expressions — a getter with type
  parameters had dropped out of the regular expression, and with it every
  object section of the file — and `npm run check:entities` (part of
  `check:docs`, so of `lint:check`) fails when the committed file differs.
  The file gains the function group's source read and upload, the
  enhancement's version token, `AdtClassMemberBase`, `AdtAbapGitClient.create`,
  `AdtClientOnPrem` / `AdtClientCloud` with what they extend, and a section
  for the runtime classes, among them the static `create` of `AbapDebugger`,
  `AmdpDebugger` and `MemorySnapshots`.

### Migration

See [MIGRATION-38.md](docs/usage/MIGRATION-38.md). In short:

- Name the variant: `createAdtClient(connection, { variant: 'onprem', logger })`
  or `new AdtClientOnPrem(connection, logger)`; a 7.40 system is
  `AdtClientLegacy` of adt-clients-legacy.
- Pass codes of the tables (`'CLAS/OC'`, `'FUGR/FF'`, `'TABL/DT'`) where a
  friendly name, a bare R3TR type or a lower-case spelling was passed; type
  them `AdtTypeCode` (or a code set above), never `string`.
- Name the function group of a function module or include wherever it is
  addressed.
- Read `type ?? unknownType` from an answered object (adt-strategies 0.16.0).
- A runner subclass that passes a `string` to `startByObject` types it
  `AbapUnitRunObjectType`; text outside the registry no longer compiles.
- Read a CDS view's ABAP Unit run with `scope: { foreignTests: true }`:
  without it the view's assigned tests are listed, not executed.
- Import the result-set contracts from interfaces-adt, and compose the client
  contract you accept from it (#216).
- Construct a handler, runner or executor with its options:
  `new AdtClass(connection, logger)` → `new AdtClass(connection, { logger,
  results: classDocuments })`, or take it from the getter; a debugger, memory
  snapshots or the abapGit client from its `create`. A required logger moves
  into the options too: `new AdtUtils(connection, logger)` →
  `new AdtUtils(connection, { logger, results: utilDocuments })`, likewise
  the runtime handlers but the debuggers and memory snapshots.

## [37.4.0] - 2026-10-27

The legacy classes leave this package. `AdtClientLegacy`, `AdtExecutorLegacy`
and every `*Legacy` class are now the package
[`@mcp-abap-adt/adt-clients-legacy`](../adt-clients-legacy/README.md), which
`extends` this package's classes and only overrides; this package holds no
legacy class, no legacy word and no `/sap/bc/cts` address. The 37.3 legacy
members were measured on 7.40 SP04; they move because of the package layout.
This is a minor: nobody used the legacy members (the owner's ruling), and
nothing modern changes.

### Repository layout

The package's source moved to `packages/adt-clients` in a workspace repository
(tags are `adt-clients-v<version>`). Nothing changes for a consumer of the npm
package.

### Removed

- **The exports `AdtClientLegacy`, `AdtExecutorLegacy` and `AdtRequestLegacy`**
  (and the six legacy runners and executors behind `AdtExecutorLegacy`).
- **The legacy choice in `createAdtClient` and `createAdtExecutor`.** They
  detect nothing and return `AdtClient` / `AdtExecutor`. `createAdtClient` no
  longer asks `/sap/bc/adt/core/discovery`: it sends no request, so one request
  fewer per call, and a credential refusal now shows at the first real request,
  not at the factory. Both stay `async`, so a caller needs no change.
- `ICreateAndGenerateServiceBindingParamsLegacy` is no longer re-exported by
  `core/service/types` (it is a contract type: import it from
  `@mcp-abap-adt/interfaces-adt`).

### Changed

- **A read member sends the caller's `accept` when it is given**, its own type
  only as the default: the class and local-include `readMetadata`
  (`AdtClassMemberBase`), the authorization field read, and the function include
  metadata read. Before, the first sent the content types' class `Accept`
  whatever the caller passed, and the other two a fixed one.
- `IMessageClassMessageContract` declares `delete`, which the implementation
  has: `getMessageClassMessage()` hands out a handler a consumer deletes a
  message through without a cast.
- `AdtInclude` and `AdtMessageClass` `connection` / `results`, and
  `AdtRequest.connection`, are `protected`, so a subclass in another package
  uses them.
- `isModernAdtSystem` stays exported, unchanged: a probe the consumer may call
  itself; nothing here calls it.

### Added

The exports the legacy package needs and nothing else (the compiler's list, not
a new API to build on):

- handler classes: `AdtAccessControl`, `AdtAuthorizationField`,
  `AdtBehaviorDefinition`, `AdtBehaviorImplementation`, `AdtClass`,
  `AdtDataElement`, `AdtDdicTableType`, `AdtDdl`, `AdtDomain`, `AdtEnhancement`,
  `AdtFeatureToggle`, `AdtFunctionGroup`, `AdtFunctionInclude`,
  `AdtFunctionModule`, `AdtInterface`, `AdtLocalDefinitions`, `AdtLocalMacros`,
  `AdtLocalTestClass`, `AdtLocalTypes`, `AdtMetadataExtension`, `AdtPackage`,
  `AdtProgram`, `AdtRequest`, `AdtServiceDefinition`, `AdtStructure`, `AdtTable`,
  `AdtTransformation`, `AdtUtils`; `ClassExecutor`, `ClassTestRunner`,
  `FunctionGroupTestRunner`, `FunctionModuleTestRunner`, `ProgramExecutor`,
  `ProgramTestRunner`;
- client contract types: `IAppendStructureContract`, `IFunctionIncludeContract`,
  `IIncludeContract`, `ILocalDefinitionsContract`, `ILocalMacrosContract`,
  `ILocalTestClassContract`, `ILocalTypesContract`, `IMessageClassContract`,
  `IScalarFunctionContract`, `IScalarFunctionImplementationContract`,
  `ITransformationContract`;
- address records: `ACCESS_CONTROL`, `AUTHORIZATION_FIELD`,
  `BEHAVIOR_DEFINITION`, `CLASS`, `DATA_ELEMENT`, `DDL_SOURCE`, `DOMAIN`,
  `ENHANCEMENT`, `FEATURE_TOGGLE`, `FUNCTION_GROUP`, `FUNCTION_MODULE`,
  `INTERFACE`, `MESSAGE_CLASS`, `METADATA_EXTENSION`, `PACKAGE`, `PROGRAM`,
  `PROGRAM_INCLUDE`, `SCALAR_FUNCTION`, `SCALAR_FUNCTION_IMPLEMENTATION`,
  `SERVICE_BINDING`, `SERVICE_DEFINITION`, `STRUCTURE`, `TABLE`, `TABLE_TYPE`,
  `TRANSFORMATION`, `TRANSPORT_REQUEST`, and `versionsUri`;
- wire helpers: `answering`, `failed`, `withCallTimeout`, `writeQuery`,
  `requestHeaders`, `buildObjectUri`, `startUnitTestRunSync`,
  `startClassUnitTestRunSync`, `containersOf`.

### Documentation

`docs/architecture/LEGACY.md` moved with the code to
`packages/adt-clients-legacy/docs/LEGACY.md`; the README, `ARCHITECTURE.md`,
`DECISIONS.md` and the usage guides describe the separate package.
`RFC_TESTING.md` links to the legacy package's docs for the 7.40 test system
instead of carrying that section.

### Migration from 37.3.x

A consumer that used the legacy client through this package:

1. Install `@mcp-abap-adt/adt-clients-legacy` (it depends on
   `@mcp-abap-adt/adt-clients` `^37.4.0`).
2. Construct the legacy classes from it, over an RFC connection:
   `new AdtClientLegacy(connection, logger)` and
   `new AdtExecutorLegacy(connection, logger)`. The system type is the
   consumer's to declare: `createAdtClient()` / `createAdtExecutor()` no longer
   return a legacy class on any system, so a consumer that relied on
   `createAdtClient()` finding a 7.40 system must now choose the legacy class
   itself.
3. A consumer that imported `AdtRequestLegacy` from this package imports it
   from `@mcp-abap-adt/adt-clients-legacy`.
4. A consumer that does not use a legacy system changes nothing, and saves the
   discovery request `createAdtClient()` used to send.

## [37.3.0] - 2026-10-26

The legacy client (`AdtClientLegacy`, `AdtExecutorLegacy`) now matches what a
SAP_BASIS 7.40 SP04 system serves through ADT, **measured on SAP_BASIS 7.40 SP04
over RFC**: each member sends the request measured accepted there, or keeps an
unmeasured request under a collection 7.40 advertises (listed under *Not
measured on 7.40 SP04* below), or answers the library's refusal without a
request. No new export and no change to the package's dependencies. The public
types are 37.2's, with one exception: the legacy runners' `run` / `runSync`
that refused in 37.2 declared no parameters there; they now send, and declare
the base runner's parameters, so a call without arguments — refused at run time
in 37.2 — no longer compiles. What a consumer on 7.40 does differently is in
`docs/architecture/LEGACY.md` ("What changes on 7.40 for a consumer of 37.2"),
with the full account and the probe record and step behind every claim.

### Changed

- **RFC is the legacy wire; HTTP to a legacy system is unsupported.** Measured
  through the library over HTTP on 7.40 SP04: the logon fails without a
  workaround (no CSRF token from `core/discovery`, which is
  `@mcp-abap-adt/connection` issue #91); with the CSRF endpoint overridden,
  `LOCK` succeeds and every source `PUT` under the handle answers `423`, in the
  stateless and in the stateful session alike; a class that exists reads `404`
  and its test run answers no methods; families 7.40 does not have answer an
  empty `200` that reads as success; `/sap/bc/cts/*` is unreachable. The
  library does not detect the wire and has no branch for it.
- **The class handler's `update` override is removed.** It claimed to keep lock,
  update and unlock in one stateful HTTP session (GitHub #11); over HTTP no
  session shape gets a write through, and over RFC the measured write is the
  inherited stateless `PUT ?lockHandle=` under a lock taken in the stateful
  conversation. The override only called the inherited `update`.
- **A legacy `delete` needs the object's lock handle.** On 7.40 SP04 a
  `DELETE` without `lockHandle` answers `400` for a class, program, interface
  and function group (a function module and a DDL source answered `200`).
  The six `delete` members — class, program, interface, function group,
  function module, DDL source — send one `DELETE <object>?lockHandle=<handle>`
  (plus `&corrNr=` when `transportRequest` is given), stateless; the handle is
  the caller's, from `lock()`. 37.2's documentation said a delete needs no lock;
  on 7.40 SP04 that is wrong.
- **Function include create takes the v1 pair.** 7.40 SP04 refused
  `application/vnd.sap.adt.functions.fincludes.v2+xml` (`400`) and created the
  include with `application/vnd.sap.adt.functions.fincludes+xml` both ways; the
  pair is the caller's (`options.headers`), so pass the v1 pair on 7.40.

### Fixed for 7.40

- **Runners that refused now send.** The program and function group runners'
  `run` and `runSync`, and the function module runner's `runSync`, send one
  `POST /sap/bc/adt/abapunit/testruns` with `<options>`, measured to run the
  tests on 7.40 SP04. The class runner's request now carries `<options>` too,
  so a caller's scope, risk levels and durations reach SAP (37.2 dropped them
  silently); the measured answer is the same. The function module runner's
  `run` is refused: it names no group, and the measured request needs the
  module's URI under its group — use `runSync({ functionGroupName,
  functionModuleName })`. Every runner's `getStatus` and `getResult` is
  refused: a legacy run answers finished and has no run id.
- **Members that sent a request in 37.2 and now refuse without one**
  (`UNSUPPORTED_OPERATION`, answered, never thrown; the message names the
  operation, the missing endpoint and what to use instead), by handler:
  - every object's `checkDeletion` (class, program, interface, function group,
    function module, DDL source, package, include, function include, message
    class) and `getUtils().checkDeletionGroup` — 7.40 has no deletion API
    (`/deletion/check` answers `404`);
  - `delete` of an include, a function include and a message class, and
    `getUtils().deleteObjectsGroup` (a direct `DELETE ?lockHandle=` on the
    three is not measured and is not implemented on inference);
  - every member of `getTransformation()`, `getScalarFunction()`,
    `getScalarFunctionImplementation()` and `getAppendStructure()`, now
    `absentOnLegacy` — their families are absent or not advertised;
  - `getUtils()`: `getWhereUsed`, `getWhereUsedScope` (7.40 serves where-used
    only through RIS), `getVirtualFoldersContents`, `getAllTypes`,
    `getActivationRun`, `getActivationResults`, and `readObjectMetadata` /
    `readObjectSource` for the DDIC and package types;
  - `getRequest()`: `searchConfigurations`, `checkDeletion`, `readObjects`,
    `readActionLog`, `addObject`, `removeObject`, `moveObjects`,
    `sortAndCompress`, `createTask`, `changeTaskType` — they are on
    `/sap/bc/adt/cts/*`, which 7.40 does not advertise;
  - `getPackage()`: `lock`, `unlock`, `readTransport`, `check` (the item
    resource answers `404`); package contents come through
    `getUtils().fetchNodeStructure('DEVC/K', name)`;
  - `getClassExecutor()` and `getProgramExecutor()`: `run`, `runWithProfiler`,
    `listObjectTypes`, `listProcessTypes` (7.40 has no `/oo/classrun`;
    `programrun` and the trace type lists are refused until measured).

### Added (repository only — nothing in the published package)

- **An own 7.40 test environment and live checks.** The checks under
  `src/__tests__/integration/legacy/` run only on a configuration with
  `is_legacy: true` and `connection_type: "rfc"` (the 7.40 system's overlay,
  named by `MCP_TEST_OVERLAY`, turns them on; the base keeps them off) and
  skip with the reason elsewhere;
  `npm run legacy:setup`, `legacy:status`, `legacy:teardown` and
  `legacy:uninstall` manage the environment (prefix `ZLG7`), described in
  `docs/development/RFC_TESTING.md`. **Run on SAP_BASIS 7.40 SP04 over RFC on
  2026-10-26: all six suites, 366 of 366 checks, passed.**
- **A manual runner for the environment.** Where ABAP Unit may not run the env
  runner classes (a client's `SAUNIT_CLIENT_SETUP` limits the risk level below
  `DANGEROUS`, as measured on the 7.40 system), `legacy_env.runner: manual`
  installs `ZCL_LG7_ENV_RUN`, whose static `PREPARE` / `STATUS` / `TEARDOWN` /
  `REMOVE` the test user runs in SE24; the npm scripts do the ADT steps around
  them, and `LEGACY_ENV_REQUEST` hands the request to the transportable check.
- **The environment touches only the test user's objects.** Every object in
  scope, `$TMP` and `ZLG7_TEST` alike, must have the test user as its TADIR
  author; the package `ZLG7_TEST` is adopted or deleted only when its owner is
  the test user; an existing fixture is rewritten only when its own metadata
  names the test user (on 7.40 a function module's names no one, so it is never
  replaced); a source is skipped only when its active version matches, and an
  activation is read back. A transportable object deleted under the request is
  reported as recorded there, its TADIR row left to the request. `TEARDOWN`
  deletes the function group `ZLG7_FX` whole.
- **The request recorder of the live checks records each request once.** A
  client's request trace wrote through the recorder's Proxy onto the real
  connection, so every request was recorded twice and a deny recorder denied
  another session's reads; the recorder now keeps what is written through it.
- **The class metadata read on 7.40 takes the caller's Accept.** Measured:
  `GET /sap/bc/adt/oo/classes/<name>` answers only
  `application/vnd.sap.adt.oo.classes+xml`; every list naming a version answers
  `400 ExceptionContentHandlerNotFound`. The library passes the caller's
  `accept`; the live check sends that media type, as a legacy server will.

### Not measured on 7.40 SP04

Each ships as decided in `docs/architecture/LEGACY.md` until a run measures it:
a delete with `corrNr`; `delete` of an include, function include and message
class (refused until measured); package `lock`, `unlock`, `readTransport`,
`check` (refused); `programrun` and the trace `objecttypes` / `processtypes`
(refused); `getScalarFunctionImplementation()` and the table-type reads
(refused); a populated transport list; enhancement readers, `readTransport`,
`validate`, and the `check`s and `activate`s not listed as measured (kept; at
worst SAP's `404`, read strictly); message class create, update, lock and
message operations (kept); trace `listRequests`, `getRequestsByUri`,
`scheduleTrace` (kept); `activateObjectsGroup` (kept, measured only on an
earlier BASIS 7.40); the runtime, debugger, batch, abapGit and WebSocket
families, which have no legacy variant and were not measured.

### Repository

- **The test configuration is a tracked base plus a small local overlay**
  (#130). `test-config.yaml.template` stays the base and holds everything
  shared; `test-config.overlay.yaml` (gitignored) holds only the system-specific
  keys, written flat (`environment.default_package`,
  `create_package.test_cases[adt_package].params.package_name`). The loader, the
  corpus capture script and `check:config` read the merge. An overlay key outside
  the allowed list, a required key it omits, a value still written as
  `<PLACEHOLDER>`, and a leftover full `test-config.yaml` are each refused with
  the key named — no silent fallback to the template. With no overlay the base
  alone is loaded, as the template was before, and the integration tests keep
  registering as configuration defects.
  **Migration:** run `npm run test-config:migrate` (writes the overlay from your
  full `test-config.yaml`, never printing a value, never overwriting an overlay),
  then delete the old file. New checkouts: `npm run test:init -- onprem|cloud`
  copies the tracked form (`src/__tests__/helpers/overlays/`); `test:reinit` is
  gone. `check:config` now verifies the overlay's keys instead of counting
  sections. Details: `docs/development/TEST_CONFIG_SCHEMA.md`.
  Overlay values are typed (no `null`, real booleans, non-empty strings except
  where `""` is a statement), and the merged result may keep no `<PLACEHOLDER>`
  in `environment`, `shared_dependencies` or an enabled case.
- **One overlay per system, named by `MCP_TEST_OVERLAY`.** A checkout that runs
  against several systems keeps an overlay for each
  (`src/__tests__/helpers/test-config.overlay.<system>.yaml`, gitignored by
  pattern) and names the one a run reads, as mcp-abap-adt names its config with
  `MCP_TEST_CONFIG`. `test:init`, `test-config:migrate`, `check:config` and the
  loader read it; a named overlay that does not exist is refused, never replaced
  by the default one. Without the variable nothing changes.
- **The standard transformation `ID` is read on cloud too.** Its
  `standard_objects` entry named only on-premise and legacy, while
  `read_standard_transformation` runs on cloud, so the test failed there with
  "Standard transformation not configured". `ID` reads back on a BTP trial
  (200), and the test passes there.
- **The cloud form says why its two checks are off, with both measurements.**
  `verify_lock_released` and `read_message_class_after_create` stay `false` in
  `overlays/cloud.yaml`: a cloud system answered 404 for a new object on one run
  and a BTP trial passed with both `true` on another, so the 404 comes some runs
  only, and an off check is said in the run.
- **The AbapGit suite reads the environment the others read.** It called
  `dotenv.config()` with no path, which reads a `.env` in the working directory
  beside the file `MCP_ENV_PATH` names; it now relies on the test helper's load
  alone, like every other suite.
- **`shared_dependencies.package` is marked `← CHANGE`** in the template, as the
  other system-specific keys were. Its being unmarked is what let a realignment
  replace it with a placeholder unnoticed and cost a full run on 2026-09-01.

### Changed (repository only — nothing in the published package)

- **The tests run on `@mcp-abap-adt/connection` ^19.0.0** (dev dependency, was
  ^16.0.0). 17 dropped its own deadlines (`getTimeout`, `SAP_TIMEOUT_*`), 18
  made `rfcParamsFrom` return `RfcAddress`, 19 moved the RFC transport to
  `@mcp-abap-adt/sap-rfc-lite` ^0.3.2. No helper or test here used what 17 and
  18 removed or retyped (the `getTimeout` of the test helpers is this
  repository's own Jest timeout), so no test code changed. Measured on an
  on-prem system: a class lifecycle and the unit-test runner over HTTP, a
  source read over RFC.
- **`allowScripts` no longer names `@mcp-abap-adt/sap-rfc-lite`**: 0.3.x has no
  install script — `npm ci` compiles nothing — and loads a prebuilt binding
  (linux-x64 glibc, win32-x64, darwin-arm64) at run time. `supplyChain.test.ts`
  holds the list to exactly the lockfile's packages with an install script.
- `docs/development/RFC_TESTING.md` and `docs/usage/RFC_CONNECTION.md` no
  longer describe a binding compiled at install: on a platform without a
  prebuild, the binding is built from sap-rfc-lite's own repository.
- **Every integration suite decides whether a case applies when the test is
  registered** (fr0ster/mcp-abap-adt-clients#230). A case that is disabled,
  unavailable on the system (`available_in` against `environment.system`) or
  has nothing to read here registers as `it.skip` and is reported `○ skipped`;
  before, 80 of 80 suites decided inside the running `it`, returned early, and
  Jest counted the test as passed — four of the eight cases of one suite did
  nothing in 0–1 ms and were reported as passing. `helpers/caseGate.ts` gains
  `gateOn` (an arbitrary predicate on the configured system),
  `gateStandardObject` (a standard object of that type is configured for the
  system) and `gateAll` (every gate must register) beside `gate`.
  `BaseTester` no longer has a skip: `shouldSkip()` and `getSkipReason()` are
  gone, `beforeEach()` turns a missing, not-enabled or package-less case into
  the setup error, which `flowTestAuto()`, `modifyFlowTestAuto()`,
  `readTestAuto()` and the new `requireConfig()` raise, and it no longer
  decides `available_in` a second time. The hand-rolled `skipReason` of the
  other suites became the same kind of failure. Whether something is
  available on a system is the configuration's to say — the case's `enabled` /
  `available_in` at registration — never inferred from a refusal: a refused
  call fails with what SAP said, whatever its status. So the append-structure
  and scalar-function creates no longer skip on `404`/`405`/`501`, a
  validation answering `404`/`405`/`501` is no longer stepped over
  (`BaseTester`, `groupActivation`), the feature-toggle suite no longer skips
  on its `403` "not allowed to create/update feature toggles", and
  `shared/checkRun` no longer skips on an `S_ABPLNGVS` /
  `ExceptionResourceNoAccess` refusal — returned as a failure or as an
  exception document inside a 200 (`helpers/checkReport.ts`,
  `expectCheckReport`). The checks now register under a case of their own,
  `check_run` / `class_check`, and the overlay accepts `enabled` for it and
  for the scalar-function, scalar-function-implementation, append-structure
  and feature-toggle cases, so a system that cannot run one turns it off in its
  configuration. Only two answers stay accepted: an HTTP `406` where
  `allow_406` says so, and a binding already in the publication state the
  test asks for. Every
  expected-success call in the suites and helpers is read for its answer
  (`expectResult`, and in `helpers/contract.ts` the new `releasing` for a
  lock window, `cleanupRefusal` / `noteCleanupRefusal` / `raiseAfterCleanup`
  for cleanups, `saysAbsent`; `expectRemovedOrAbsent` in
  `helpers/objectPresence.ts`): a refused create, update, unlock, activation,
  validation or cleanup fails the test with its reason — a refused cleanup
  after a failed body is added to that failure rather than replacing it.
  `BaseTester` fails on a refused unlock after an update, on a refused
  `readMetadata` step (406 only where `allow_406` says so), on every
  refused step of `modifyFlowTest`, on an error table in a validation 200
  and on a refused or throwing post-create object-properties read. Nothing
  turns a failure into a success afterwards: a read that could not find out
  is never "absent", a refused create is never forgiven by a later read that
  finds the object (the shared package, a shared dependency, the
  service-binding subpackage, the function group), a failed read never falls
  through into a write (`sharedSourceIsCurrent`), and a shared function group
  that cannot be activated fails the setup (`activateSharedFunctionGroup`
  throws). The FunctionModule / FunctionInclude suites no longer fall back to
  a group in the default package when the shared setup fails: the case's new
  `params.function_group_route` (`shared`, the base, or `default_package`,
  an overlay key) chooses the route before the run, and that route's failure
  fails the test. The debugger, batch, CSRF, transport, unit-test and
  deletion-check suites fail on refusals they used to log; a unit-test run is
  judged by its result on every system, legacy included. The lock-release
  check fails on a refused verification LOCK, a 404 included (no retry, no
  "inconclusive" warning). A debugger test's run must settle within its wait
  with its output or a termination's HTTP 500 (`helpers/runSettlement.ts`);
  a timeout or any other answer fails, and the run is kept until it has.
  ABAP Unit results and activation results are parsed as XML
  (`helpers/xmlTree.ts`), so attribute order, whitespace and namespace
  prefixes do not hide an alert or an error message, and an error is any
  `msg` of type E whatever its text. `SAP_AUTH_TYPE` is required by the test
  helpers and the hand-run scripts (`scripts/lib/adtTarget.ts`): missing, or
  outside `basic`, `jwt`, `xsuaa`, it is refused naming the key — the mode is
  never read off the credentials. **Migration:** add `SAP_AUTH_TYPE=basic`
  (or `jwt` / `xsuaa`) to every `.env` that lacks it. A refusal inside an
  HTTP 200 is read wherever a test expects success: every activation passes
  `analyseActivation`, every delete — cleanups included — `analyseDeletion`,
  `BaseTester`'s validation `analyseValidation`, and the other validation
  table forms are read by structure (`helpers/validationVerdict.ts`);
  `cleanupRefusal` and `expectRemovedOrAbsent` read the deletion document of a
  200. ABAP Unit results must have the format's root (an exception document
  fails), alerts count at every scope (run, class, method), and a filtered
  run must show no methods and no failure; CdsUnitTest judges its result.
  Whether the second-session lock-release check and the message class's read
  right after its create are made is the system's configuration: the new
  required overlay keys `environment.verify_lock_released` and
  `environment.read_message_class_after_create` (booleans; the forms state
  `true` on premise, `false` on cloud, where a second session can meet a 404
  for a new object). On, any refusal — the 404 included — fails; off, nothing
  is sent and the run logs a line naming the key. `VERIFY_LOCK_RELEASED` is
  no longer read. Whether the transformation flows validate the name first is
  the third such key, `environment.validate_transformation_names` (the forms
  state `true`; `false` where the system has no `/sap/bc/adt/xslt/validation`,
  a 404 measured on premise). **Migration:** add the three keys to
  `test-config.overlay.yaml`.
  Every call the integration suites and the test helpers make to an
  adt-clients member now passes an `analyse` strategy — `analyseException` by
  default, and a specific judge only composed with it
  (`helpers/judged.ts`, `judged(analyseX)`), since a specific judge answers an
  exception document inside a 200 as "no failure". The validation reading
  rejects an exception document before any table. A source test
  (`unit/integrationCallsAreJudged.test.ts`, the compiler's type checker over
  the suites and helpers) fails on any call without one, outside a commented
  allow-list. `tools/discovery-to-markdown.ts` refuses a missing or unknown
  `SAP_AUTH_TYPE` too; no document names a default for it any more.
  The guard also sees through receivers typed by a local interface that
  narrows a member (refused unless it keeps the `analyse` option) and refuses
  an `any`-typed receiver; the helpers that had such interfaces
  (`lockTargets`, `abapUnitRun`, `functionGroupRoute`) now take their types
  from the client and judge every call. A group activation's verdict is a
  strategy passed to the results call, `analyseActivationExecuted`
  (`helpers/sharedActivation.ts`): stricter than the library's reading — an
  activation that did not execute fails, since the objects were written
  inactive — and composed through `judged()`.
  The guard resolves both ends through the type checker: which member a call
  is (computed, bound and destructured members included; `call` / `apply` and
  `any` receivers refused) and which judge it passes (imported aliases,
  shorthand, `const` options and spreads in their order; an `analyse` that
  may be `undefined` is refused). It fails closed, and its allow-list is
  keyed by the judge each allowed call passes.
  An options object held in a `const` is read from its initializer only when
  nothing in its file can change or leak it: a property assignment, `delete`,
  a method call on it, an alias, or passing it to any call but the member
  call itself is refused.

## [37.2.0] - 2026-10-23

### Added

- **`runSync` on `ProgramTestRunner`, `FunctionGroupTestRunner` and
  `FunctionModuleTestRunner`** — the synchronous ABAP Unit runner for reports,
  function groups and function modules, as 37.1.0 added it for classes
  (fr0ster/mcp-abap-adt#286). One `POST /sap/bc/adt/abapunit/testruns`,
  `application/xml` both ways, naming the object by its URI (a report
  `/programs/programs/<name>`, a group `/functions/groups/<group>`, a module
  `/functions/groups/<group>/fmodules/<module>`), answering the finished
  `aunit:runResult`; read by each runner's `result` strategy and judged by the
  caller's `options.analyse`. `run` (asynchronous) stays the default; nothing
  picks a runner by release or discovery. `FunctionModuleTestRunner.runSync`
  takes `{ functionGroupName, functionModuleName }`
  (`IFunctionModuleTestRunSyncTarget`), since the module's URI lies under its
  group's.

  The run configuration always carries the Eclipse-style `<options>` (scope,
  risk levels, durations, with `run`'s defaults). Measured on premise
  (SAP_BASIS 816, 2026-10-23), one passing and one failing test per test class:
  a report with its test class in its own source, a report pulling it in from
  an include, a function group and its modules each gave the same methods, the
  same failed method and the same `failedAssertion` through `run` and `runSync`
  (`runSync` 150–420 ms against 530–830 ms for start, poll and result);
  excluding harmless tests ran none. The same body without `<options>` answered
  `200` with an empty `aunit:runResult` for every one of them — which is what
  the 2026-09-30 note on `ProgramTestRunner` had measured, and why.

  **A module's `runSync` runs every test of its group**: the result names the
  group (`FUGR/F`), a test class that calls no module included, and the run of
  a module no test calls answered the same. Nothing filters it. On the same
  system `run` (`osl:object type="FUNC"`) did the same, which does not
  reproduce the 2026-09-30 note that it kept to the module's tests. With an
  ABAP Doc `"! @testing FUNC:<module>` relation on a test class, the default
  scope answered the group's tests as a preview (`isForeign="true"`, nothing
  executed) and `scope: { foreignTests: true }` ran them.

  The legacy runners of the three types refuse `runSync` without a request, as
  they refuse `run`: no legacy system has been measured with `<options>`.

### Changed

- The `/abapunit/testruns` request lives once, in `core/shared/abapUnit`
  (`startUnitTestRunSync`, taking object URIs); `startClassUnitTestRunSync`
  hands it the class URIs. A class's body — with and without `<options>` — is
  unchanged byte for byte.

### Security

Supply-chain hardening of the repository (worms of the Shai-Hulud kind spread
through dependencies' install scripts and stolen tokens). Nothing published
changes: no code of the package and no dependency range of it.

- **No dependency runs an install script.** `package.json` `allowScripts`
  names the three dependencies with one and denies each:
  `@mcp-abap-adt/sap-rfc-lite` (its binding ships prebuilt for linux-x64,
  darwin-arm64 and win32-x64; elsewhere it is compiled explicitly, see
  `docs/development/RFC_TESTING.md`), `@parcel/watcher` and `unrs-resolver`
  (Jest's; both ship prebuilt binaries as optional dependencies). `.npmrc`:
  `strict-allow-scripts=true`, so a new dependency with an unreviewed install
  script fails the install. No release-age gate (`min-release-age`): it
  conflicts with the gating audit — a security fix younger than the gate
  could not be installed while the audit kept CI red on the advisory it
  fixes. The install-script policy, the lockfile's integrity hashes,
  `npm ci --ignore-scripts` and the gating audit are the defence.
- **Workflows install with `npm ci --ignore-scripts`** (npm reads
  `allowScripts` in full only from 11.19.0), gate on
  `npm audit --audit-level=moderate` for both lockfiles — this package's and
  `packages/adt-strategies`' —, dev dependencies included, and cap every job
  with `timeout-minutes`.
- **No `npx`.** Package scripts, the pre-commit hook, the runner scripts and
  the workflows call the installed bins (`biome`, `tsc`, `jest`, `ts-node`).
  `ts-node` was never installed, so every `npx ts-node` script fetched it from
  the registry at run time: it is a dev dependency now (`^10.9.2`). The unit
  suite has its script, `npm run test:unit`.
- **Lockfile refreshed within ranges**: follow-redirects 1.16.1 under axios
  and markdown-it 14.3.3 (dev range now `^14.3.3`; 14.3.2 had
  GHSA-vfgh-jcmw-g37q and GHSA-gfr2-rv44-r23c, both high), jest 30.5.2,
  ts-jest 29.4.15, Biome 2.5.15 (two findings of its new rules fixed),
  fast-xml-parser 5.11.2. `npm audit`: 0, `--omit=dev`: 0.
- `src/__tests__/unit/supplyChain.test.ts` holds both packages, both
  workflows, the hook and the runner scripts to this.

## [37.1.0] - 2026-10-22

### Added

- **`ClassTestRunner.runSync(target, options?)` — the synchronous ABAP Unit
  runner for classes** (fr0ster/mcp-abap-adt#286). One `POST
  /sap/bc/adt/abapunit/testruns`, `application/xml` both ways, answering the
  finished `aunit:runResult`; read by the runner's `result` strategy, the one
  `getResult` uses, and judged by the caller's `options.analyse`
  (`analyseUnitTest`). The asynchronous `run` (`/abapunit/runs`, then
  `getStatus` and `getResult`) stays the default: `runSync` is the caller's
  explicit choice, for a system without `/runs` — an on-prem S/4HANA 2023
  (SAP_BASIS 758) has only `/testruns`. Nothing in the library picks a runner
  by release or discovery.

  Measured 2026-10-22 on premise (SAP_BASIS 816) and on ABAP Cloud, a class
  with one passing and one failing test, through both runners: the same two
  methods, the same failed method, one `failedAssertion` alert each, the same
  root (`aunit:runResult` in `http://www.sap.com/adt/aunit`); excluding
  harmless tests ran none on either runner, so the options are applied.
  Differences from `run`: whole classes only — test-class targets run each
  distinct container whole — and `title`/`context` are not sent; scope, risk
  levels and durations go in the run configuration's `<options>` with `run`'s
  defaults.

  On `ClassTestRunnerLegacy`, `runSync` sends the request its `run` sends and
  reads it with `result`.

### Changed

- The `/abapunit/testruns` request lives once, in the class core
  (`startClassUnitTestRunSync`), for the regular runner's `runSync` and the
  legacy runner's `run`; `core/class/runLegacy.ts` is gone. The legacy body is
  unchanged byte for byte — no `<options>` is sent to a legacy system.

## [37.0.0] - 2026-10-21

On `@mcp-abap-adt/interfaces-adt` `^20.1.0`.

### Added

- **`getUtils().getObjectProperties(objectUri, options?)`** — one GET to
  `/repository/informationsystem/objectproperties/values?uri={objectUri}` for
  any object uri, `Accept:
  application/vnd.sap.adt.repository.objproperties.result.v1+xml`, answered
  through the new `objectProperties` slot of `IUtilResults` (default: the
  document). A transaction is named by its workbench uri
  `/sap/bc/adt/vit/wb/object_type/trant/object_name/{name}` (measured on
  premise, SAP_BASIS 816: `200`; the old `/sap/bc/adt/transactions/{name}`
  answers `422`). `AdtUtilsLegacy` refuses it (`UNSUPPORTED_OPERATION`), as
  legacy discovery lists no such endpoint. `getUtils()`'s contract carries it
  as `IAdtObjectProperties` (`@mcp-abap-adt/interfaces-adt` 20.1.0).

  **BREAKING: `IUtilResults` has one more required slot, `objectProperties`.**
  A result set that spreads `utilDocuments` is unaffected; one written slot by
  slot no longer compiles until it names it, with the shipped reading or its
  own:

  ```typescript
  import { rawDocument, utilDocuments } from '@mcp-abap-adt/adt-clients';

  const results = {
    ...utilDocuments, // already has it
    // or, written out:
    objectProperties: rawDocument,
  };
  ```

### Changed

- `@mcp-abap-adt/interfaces-adt` is `^20.1.0`.
- **BREAKING: `getSystemInformation(connection, options?)` answers an
  `IAdtResponse`, and only a `404` is the endpoint absent.** It answered `null`
  for a `404`, `405` or `501` and also for a `2xx` whose body it could not read,
  so a caller could not tell a system without the endpoint from a logon page a
  proxy answered with. Now:
  - a `2xx` with a JSON object is `{ present: true, info }`, each field read
    only when it is a string;
  - a `404` is `{ present: false }` — the status the MCP server's own reader
    takes as the endpoint absent on premise; no `405` or `501` has been seen
    for this endpoint;
  - any other status (`405`, `501`, `500`, `401`, …), no answer, or a `2xx`
    whose body is no JSON object is `ok: false`, with the response and the
    request — a status a connection hands back instead of throwing included.

  The verdict goes through `options.analyse`, which receives the library's
  (`ADT_NO_FAILURE` for a `404` and for a readable `2xx`) and the response: it
  may name a `404` a failure (a system that must have the endpoint), or clear
  one — a cleared other status is `{ present: false }`, a cleared `2xx` a
  record naming nothing. A credential refusal SAP was never asked about still
  rejects as it came. **Migrating:** read `answer.ok`, then
  `answer.getResult().value.present`; where `null` was read as on-premise, a
  failure is now one; to keep reading a `405`/`501` as absent, pass an
  `analyse` that clears them.
- `isCloudEnvironment` (internal, used by the integration tests) raises a
  failure of `getSystemInformation` instead of reading it as on-premise — a
  malformed `2xx` included.

### Migration

Two breaking changes; [`docs/usage/MIGRATION-37.md`](docs/usage/MIGRATION-37.md)
has the code before and after for each.

- **`getSystemInformation`** answers an `IAdtResponse`: read `ok`, then
  `present`. A `404` is `{ present: false }`; a `405`, a `501`, a malformed
  `2xx` and every other failure is `ok: false` instead of `null` or a throw.
  Pass `analyse` to read a status otherwise.
- **`IUtilResults`** has the required slot `objectProperties`: a result set
  written slot by slot names it (`rawDocument`, or a reading of your own); one
  that spreads `utilDocuments` needs nothing.

`@mcp-abap-adt/adt-strategies` 0.14.0, released beside this, makes
`analyseMessageClassMessage` refuse an answer that is no message class
document.

## [36.0.2] - 2026-10-19

Three requests SAP refused on every call, and a transport request owner sent in
the wrong case, all measured on an on-premise system.

### Fixed

- **`getFeatureToggle().validate`** (`POST /sap/bc/adt/sfw/featuretoggles/validation`)
  sends `Accept: application/vnd.sap.as+xml`, the type every other name
  validation sends. It sent `application/vnd.sap.adt.blues.v1+xml`, which SAP
  refuses `406` "Accepted content types: application/vnd.sap.as+xml"; with the
  new type it answers `200` with `<CHECK_RESULT>`. `validate` is
  `IAdtValidatable`'s, which takes no `options.headers`, so the type stays the
  member's, as in every other `validate`.
- **`getEnhancement().check`** (`POST /sap/bc/adt/checkruns`) sends the
  `chkrun:checkObjectList` document every other `check` sends, with the
  reporter in the query (`?reporters=abapCheckRun`). It sent a
  `chkrun:checkRunRequest`, which SAP refuses `400` under
  `application/vnd.sap.adt.checkobjects+xml`, the only type it accepts. The pair
  to pass is every other check's — `Accept:
  application/vnd.sap.adt.checkmessages+xml`, `Content-Type:
  application/vnd.sap.adt.checkobjects+xml`; the one 35.0.0 sent and
  MIGRATION-36 recorded, `application/vnd.sap.adt.checkrun.v1+xml` for both, is
  refused `415`. With the two together it answers `200`. MIGRATION-36 lists the
  pair under [the corrected pairs](docs/usage/MIGRATION-36.md#the-corrected-pairs-measured).
- **`getApplicationLog().getObject`** sends `Accept:
  application/vnd.sap.adt.blues.v1+xml` and **`getSource`** `Accept:
  application/json` (`GET /sap/bc/adt/applicationlog/objects/{name}[/source/main]`).
  Both sent `application/xml`, which SAP refuses `406` (SADT_RESOURCE 037).
  On an existing application log object the object answers `200` with its
  `blue:blueSource` document, and the source `200` with JSON; the source
  refuses `application/vnd.sap.adt.blues.v1+xml` (`406`).
- `getRequest().create()` sends its owner, and `createTask()` its `targetUser`,
  in upper case. CTS compares the name as given, and a lower case SAP user name
  was refused with `SCTS_ADT_MSG 009` ("User … does not exist in the system (or
  locked)"), measured on premise.

### Documentation

- `docs/usage/SAP_HEADER_CHECKS.md`: when SAP's ADT REST framework checks `Accept`
  and `Content-Type`, what a `401`/`403`/`404`/`405`/`500`/`415`/`406` says about the
  headers, and that a `406` on a write may come after the work, which may or may not
  have been rolled back (read from SAP's ABAP sources and measured on an on-premise
  system).
- Transport requests (`CLIENT_API_REFERENCE.md` and the member doc comments):
  a refused `create()` can leave an empty request behind, which the caller
  deletes; what `moveObjects()`, `changeTaskType()` and `addObject()` require
  of holder, target and package; and that there is no release member —
  releasing stays a person's decision.

## [36.0.1] - 2026-10-18

### Fixed

- `extractSupportedContentType(error)` reads only the list SAP writes into its
  `415` body, `Supported Media Types: …`, and answers `[]` for a bare
  `Unsupported Media Type`. Measured on an on-premise system: SAP's `415` is
  its exception document with `content-type: application/xml`, and the
  parser answered that type and two fragments of the document's namespace URI
  (`www.sap.com/abapxml`, `types/communicationframework`) before the type SAP
  named, so a consumer taking the first entry sent `application/xml`. It reads
  no header any more; a `415` that names its types only in a header answers
  `[]`. `extractSupportedAccept` (`406`) shares the same list reader.

## [36.0.0] - 2026-10-18

On `@mcp-abap-adt/interfaces-adt` `^20.0.0`: the `options.headers` of its
19.0.0, and `IAdtClientOptions` without `enableAcceptCorrection` (20.0.0).

### Changed (breaking)

- **A request's `Accept` and `Content-Type` are the caller's.** The 32 members
  whose request sets both take them as `options.headers: IAdtHeaders`
  (required): `AdtAbapGitClient` `link`, `pull`, `checkExternalRepo`; every
  object handler's `create`, `update`, `updateMetadata`, `delete`,
  `checkDeletion`, `check`, `activate`; the feature toggle's `checkState`; the
  transport request's `removeObject`, `addObject`, `createTask`,
  `changeTaskType`, `moveObjects`; `getUtils()`' `getWhereUsed`,
  `getWhereUsedScope`, `getVirtualFoldersContents`, `fetchNodeStructure`,
  `activateObjectsGroup`, `checkDeletionGroup`, `deleteObjectsGroup`,
  `getSqlQuery`, `getTableContents`; the executors' `scheduleTrace`;
  `AbapDebugger`'s `setBreakpoints`, `getChildVariables`, `getVariables`,
  `syncBreakpoints`, `setDebuggerSettings`; `AmdpDebugger`'s `getDataPreview`.
  In every implementation the pair is the only source of those two headers: no
  constant of the member's own, nothing merged in, defaulted or replaced.
- Their options are required, and the optional positional parameter before
  them is `T | undefined`: `check` (`status`), `checkState` (`opts`),
  `activateObjectsGroup` (`preauditRequested`), `deleteObjectsGroup`
  (`transportRequest`).
- Requests that set one header send the whole pair: `create` of a function
  group, message class and message class message; `update` of a feature toggle
  and a message class message; `updateMetadata` of a message class; `delete` of
  a metadata extension and a transport request. So do the ones that set
  neither: a transport request's `checkDeletion`, and the legacy client's
  direct `DELETE` of a class, interface, program, DDL source, function group
  and function module.
- A message class message's `create`, `update` and `delete` give the pair to
  their main write, the `PUT`; the chain's read, locks and unlocks keep their
  own types.
- The client options no longer choose those requests' types: `contentTypes` /
  `unicode` for the create of a class, program, include and function group, the
  function group's `updateMetadata` and the source `Content-Type` of an update.
  Both options stay, for what they still decide outside those headers: the
  artifact type inside a check-run document (`check`, and `validate` through
  the check run) and a class's `readMetadata` `Accept`.

### Removed (breaking)

- **Accept negotiation.** No request is corrected, sent again or remembered:
  a `406`/`415` is the call's answer. Gone: `enableAcceptCorrection` on
  `AdtClient`, `AdtClientLegacy`, `createAdtClient` (from `IAdtClientOptions`,
  in interfaces-adt 20.0.0) and `AdtRuntimeClient`; `setAcceptCorrectionEnabled`, `getAcceptCorrectionEnabled`,
  `ADT_ACCEPT_CORRECTION`, `clearAcceptCache`, `cachedAccept`, `rememberAccept`,
  `wrapConnectionAcceptNegotiation`, `makeAdtRequestWithAcceptNegotiation`.
  The read members that negotiated directly call the connection's
  `makeAdtRequest`.
- **`exemptFromAcceptNegotiation` and `getBaseRequest`.** The mark was read by
  negotiation alone, and with nothing wrapping a connection
  `getBaseRequest(connection)` was `connection.makeAdtRequest` bound. A batch
  sends its envelope through the connection's `makeAdtRequest`; a consumer that
  forwarded through `getBaseRequest(c)` calls `c.makeAdtRequest`, and one that
  marked a wrapper drops the call.
- **abapGit's options.** `AdtAbapGitClient` takes `(connection, logger?,
  results?)`: `IAdtAbapGitClientOptions` held only `contentTypeVersion`, which
  chose what `link` and `pull` sent; they send `headers` now.

### Kept

- `extractSupportedAccept` (the `406` body list) and
  `extractSupportedContentType` (`415`, unchanged): pure functions over an
  error, for a consumer that corrects a request itself.
- **`extractSupportedAccept` reads only SAP's list.** SAP's `406` (measured on
  an on-premise system) names the acceptable types only in its body, as
  `Accepted content types: …` (often empty). The parser read five headers and
  every `type/subtype` in the body, answering two fragments of the exception's
  namespace URI (`www.sap.com/abapxml`, `types/communicationframework`) for
  every `406`; it reads that list and nothing else now. Accept negotiation
  reads a `406` through it. `extractSupportedContentType` (`415`) is unchanged.

### Migration

Pass `headers: { accept, contentType }` in the options of every call to the
32 members, and `undefined` for the positional parameter before the options
where it was optional. To send what 35.0.0 sent, take the pair from the table
in [`docs/usage/MIGRATION-36.md`](docs/usage/MIGRATION-36.md); for the members
that sent one header or none, the same document lists the completed pairs and
what an on-premise system answered to each (all accepted; the feature toggle's
`update` could not be reached there). A
consumer that read a header-borne `406` with `extractSupportedAccept` gets `[]`
now: SAP names the types in the body.

A consumer that relied on the correction corrects the request itself: on a
`406`/`415`, read the types with `extractSupportedAccept` /
`extractSupportedContentType` and call the member again with the `headers` it
chooses; nothing in the package keeps that choice. Drop `enableAcceptCorrection`
and `ADT_ACCEPT_CORRECTION`; replace `getBaseRequest(c)` with
`c.makeAdtRequest`; drop `exemptFromAcceptNegotiation(…)`; pass the result set
of `AdtAbapGitClient` as its third argument.

## [35.0.0] - 2026-10-18

### Changed (breaking)

- Accept negotiation is **off by default**. Without an explicit switch the
  library corrects and resends nothing: a `406` (Accept) or `415`
  (Content-Type) is the call's answer, as any other status. The switches are
  unchanged: the `enableAcceptCorrection` option, `setAcceptCorrectionEnabled`
  and the `ADT_ACCEPT_CORRECTION` environment variable; the variable now turns
  correction on only when it is exactly `true` (unset or any other value leaves
  it off, where only `false` turned it off before). This covers the direct
  `makeAdtRequestWithAcceptNegotiation` calls inside the read members too.
- `cachedAccept` (below) reads the cache whatever the switch says.

**Migration.** A consumer that relied on the default being on must either
switch it on explicitly (`new AdtClient(connection, logger, {
enableAcceptCorrection: true })`, or `ADT_ACCEPT_CORRECTION=true`), or correct
the request itself: read the `406` with `extractSupportedAccept(error)`, keep
the result with `rememberAccept(connection, request, accept)`, and send the
request again. See `docs/usage/MIGRATION-35.md`.

### Added

- `extractSupportedAccept(error)` is exported: the acceptable media types a
  `406` answer names, read from its response headers and body exactly as accept
  negotiation reads them. A consumer that corrects a batch part answered with
  `406` itself, since a batch connection is exempt from accept negotiation,
  parses the answer the same way. Its behaviour is unchanged.
- `cachedAccept(connection, request)` and `rememberAccept(connection, request,
  accept)` are exported: a plain read (whatever the switch says) and a write
  of the connection's accept cache that accept negotiation itself uses, under
  the same key (method and URL).
  A correction a consumer learns on a batch part can then be served to a request
  through an `AdtClient` with correction on over the same connection, and one
  the non-batch path learned can be read back.

## [34.2.1] - 2026-10-18

### Fixed

- A batch envelope that fails as a whole names its own request. Every part of
  the envelope rejects with that one failure, and each part's request trace used
  to write the part's own request onto it, so every part's failure named the
  last part — a request never sent on its own. The failure now carries the
  envelope's `POST …/batch` as its `request`, and the trace leaves it as it
  came. The "not sent because an earlier batch envelope failed" error, shared by
  every unsent part, is left as it came too: it names no part. A failure that
  takes no property — a frozen error — reaches every part and `execute()` as it
  came, without the envelope's `request`; the trace no longer turns it into a
  `TypeError`.

## [34.2.0] - 2026-10-16

### Added

- `getBaseRequest(connection)` is exported: a connection's request as it was
  before an `AdtClient` with accept correction on wrapped it. A consumer whose
  batch connection wraps a forwarder of its own over such a connection forwards
  the envelope through it, so accept negotiation never corrects or resends the
  envelope.

## [34.1.0] - 2026-10-16

### Added

- `exemptFromAcceptNegotiation(connection)` is exported: it marks a connection
  so accept negotiation never corrects or resends through it, as an
  `AdtBatchConnection` marks itself. For a consumer that hands members its own
  wrapper over a batch connection, which is otherwise negotiated like any other
  connection.

## [34.0.0] - 2026-10-16

**BREAKING:** nothing in a batch is corrected or sent again. A batch part
answered `406`/`415` used to be corrected and resent in a follow-up envelope; it
is now that call's answer. No type changes; see
[MIGRATION-34.md](docs/usage/MIGRATION-34.md).

### Changed

- Accept negotiation no longer corrects or resends anything in a batch.
  - A part answered `406`/`415` used to be corrected by its member's
    negotiation and sent again in a follow-up envelope, replacing SAP's answer;
    it is now that call's answer. An `AdtBatchConnection` is exempt from accept
    negotiation: an `AdtClient` built over it does not wrap it, whatever
    `enableAcceptCorrection` it is given, and a member that negotiates by itself
    sends through it once.
  - A `406`/`415` answered to the envelope, on a connection an `AdtClient`
    wrapped with correction on, used to be corrected and the whole envelope sent
    again; it now reaches `execute()` and the envelope's parts as it came.
  - The connection's own handling of the envelope request (credential renewal,
    CSRF recovery, session) is unchanged.

## [33.0.0] - 2026-10-16

**BREAKING:** a credential the provider refused before SAP was asked now
rejects instead of answering a failure. No type changes; see
[MIGRATION-33.md](docs/usage/MIGRATION-33.md).

### Changed

- `answering` (every member) rethrows the connection's credential refusal
  (`AuthRefusedError`) as the same object when SAP was never asked — the
  provider refused before the request reached SAP. It used to come back as
  `origin: 'connection'` with the message alone, its `refusal` dropped, so a
  caller could not tell it from a network failure and walked on, asking the
  provider again for every further object. `analyse` and the reading are not
  called for it.
- A credential SAP refused (a `401` the provider could not renew) comes back as
  a failure carrying SAP's `401` response and request from the refusal's cause,
  in the refusal's words; `analyse` cannot clear it. It used to carry neither.
- A refusal is recognised by shape (own data `refusal.kind`, `refusal.reason`,
  `at`, no own `response`), never by `instanceof`; getters are never run. SAP
  answered only when `cause.response.status === 401`, one level down; any other
  status there (an identity provider's `400` a provider threw) rejects.
- No internal catch converts, wraps or swallows a refusal SAP never saw. A
  chain (lock, write, unlock) runs its unlocks and rollbacks, then rejects with
  the same object; a rollback that did not complete is logged, not attached.
  A refusal an unlock meets rejects the chain too, after every cleanup ran.
- `AdtClient.unlockAll()` and `await using` stop at the refusal and reject with
  it, the remaining locks kept in `pendingLocks`; it used to be returned as one
  `LockFailure` among many.
- `AdtBatchConnection.execute()` rejects every part — sent, unsent, recorded
  while settling — with the refusal, not with the "not sent" error.
- The request trace no longer writes `request` onto a refusal.

## [32.2.0] - 2026-10-16

### Changed

- No SAP system identity in the package or the repository: system ids, cloud user ids,
  a tenant host and system-named files are gone from comments, JSDoc examples, docs and
  tests; observations keep their meaning ("an on-premise system", "an ABAP Cloud
  system", "a trial ABAP Cloud account" where the fact is a property of a trial account).
  `docs/discovery/textsearch_*_objecttypes.xml` are renamed `textsearch_onprem_a` /
  `textsearch_onprem_b`. No API or behaviour change.
- The repository guard against system names now checks file paths as well as contents,
  across tests, scripts, docs, the strategies package, `CHANGELOG.md`, `README.md` and
  `.gitignore`.

## [32.1.0] - 2026-10-16

### Added

- `AdtBatchConnection` (`src/batch/`): an `IAbapConnection` that records the requests
  unchanged client members issue and sends them on `execute()` as multipart envelopes to
  `/sap/bc/adt/communication/batch` or `/sap/bc/adt/debugger/batch`. Each recorded call
  settles with its own inner answer: 2xx resolves, any other status rejects with the
  response attached, exactly as a direct request does. See `docs/usage/BATCH.md`.
- An envelope never mixes session modes: on `communication`, consecutive LOCKs,
  UNLOCKs and stateless requests each go in their own envelope, LOCK and UNLOCK
  stateful, everything else stateless; `debugger` is one stateful envelope on the
  attached session. Request order is kept; nothing is reordered.
- A failed envelope stops `execute()`; requests not yet sent reject with a library
  error saying so. 406/415 Accept-negotiation retries recorded while settling go out
  in a follow-up envelope.
- Measured on an on-premise system and ABAP Cloud: `communication/batch` accepts mixed
  GET + POST (the 500 behind the 2026-09 removal was `debugger/batch`); a request that
  needs another part's answer (a lock handle) cannot share its envelope; 100 domains
  through create → lock → write → unlock + group activation took 19.3 s against
  111.9 s one request at a time; five debugger steps with variables in one envelope
  took ~130 ms against ~1.1 s through the plain debugger.

## [32.0.0] - 2026-10-15

**BREAKING:** `@mcp-abap-adt/interfaces-adt` is `^18.0.0`. The enhancement
contract now describes the three subtypes SAP serves through ADT, and custom
result sets for enhancement hosts need two more slots. See *Migrating from 31*
below and [MIGRATION-32.md](docs/usage/MIGRATION-32.md).

### Added

- `getEnhancement().updateMetadata()` writes a whole object document under
  the caller's lock. Measured PUTs write a BAdI spot's definitions (`enhsxsb`)
  and an implementation container's BAdI implementations (`enhoxhb`), returning
  the document through `metadataUpdated`. `enhoxhh` uses its own media type
  too; its document PUT remains unmeasured.

### Changed

- **`EnhancementType` is `enhoxhb | enhoxhh | enhsxsb`.** `enhoxh` and
  `enhsxs` are gone: the measured reads answered 500, rather than an ADT
  document. The subtype codes are SAP's `ENHO/XHB`, `ENHO/XHH` and `ENHS/XSB`,
  replacing the invented `ENHO/EXHB`, `ENHO/EXHH` and `ENHS/EXSB`.
- Each subtype sends its own Accept and Content-Type:
  `enhoxhb` uses `application/vnd.sap.adt.enh.enhoxhb.v4+xml`, `enhoxhh`
  uses `application/vnd.sap.adt.enh.enhoxhh.v3+xml`, and `enhsxsb` uses
  `application/vnd.sap.adt.enh.enhs.v2+xml`. The old shared type answered
  406 on reads and 415 on create; the 406 carried no acceptable types for
  negotiation to retry. `enhoxhh` source reads send Accept `text/plain`:
  `text/plain; charset=utf-8` answered 406.
- Create bodies use SAP's ENHO/ENHS namespaces and subtype-specific content.
  `enhoxhb` names its `enhancementSpot`; `enhoxhh` carries `enhancedObject`,
  `enhancementOption` and `enhancementMode`; `enhsxsb` carries the BAdI
  definition container. Create remains one POST, without a source write.
- `IClassResults`, `IProgramResults`, `IFunctionGroupResults` and
  `IIncludeResults` require `enhancementElements` and `enhancementOptions`.
  Their shipped document sets supply `rawDocument` for both.
- `@mcp-abap-adt/interfaces-adt` moves from `^16.0.0` to `^18.0.0`.
  The `@mcp-abap-adt/adt-strategies` devDependency stays `^0.10.0`.

### Added

- **`readEnhancementElements` and `readEnhancementOptions`** on class,
  program and function group via `IAdtEnhancementHost`, and on include via
  `IAdtIncludeEnhancementHost` — closes #227. Each is one GET and answers its
  document by default. An include's two reads take `context`, the main
  program's name (without it SAP answered 400 ED/258); the implementation
  builds the program's ADT URI from it.
- The first enhancement-family integration tests, exercised on an on-premise system and an ABAP Cloud system:
  subtype lifecycles, metadata/source reads and host elements/options. ABAP Cloud
  refuses the `enhoxhh` collection with 403; XHH lifecycle coverage is on an on-premise system.

### Migrating from 31

- Declare `@mcp-abap-adt/interfaces-adt` `^18.0.0` wherever you import its
  contracts; `adt-strategies` 0.12.0 declares that range too.
- Custom result sets for class, program, function group and include add
  `enhancementElements: rawDocument` and `enhancementOptions: rawDocument`,
  or strategies of their own. Spreading the shipped document set supplies them.
- Remove code using `enhoxh` or `enhsxs`; neither is in `EnhancementType`.
- Pass `enhancementSpot` when creating `enhoxhb`. For `enhoxhh`, pass
  `enhancedObject`, `enhancementOption` and `enhancementMode`: get the option
  name from the host's `readEnhancementOptions` document. Its mode is the word
  `static` or `dynamic`; create takes the corresponding code `S` or `D`.

## [31.1.0] - 2026-10-13

### Changed

- **No request carries a deadline of the library's.** A client deadline closes
  the socket, and SAP then ends the synchronous request still running on it — a
  write in it is lost. Every request now sends `timeout: 0` (none) and waits for
  SAP's answer. Gone: the per-request default read through `getTimeout`, the
  publication jobs' 120 s fallback (`AdtService` publish/unpublish now use only
  the caller's `options.timeout`), the function group activation's fixed 30 s
  and the include validation's fixed 45 s.
- **`SAP_TIMEOUT_*` are no longer read** (`SAP_TIMEOUT_DEFAULT`,
  `SAP_TIMEOUT_LONG`, `SAP_TIMEOUT_CSRF`). If you want a deadline, set
  `options.timeout` per call; it still reaches every request of the operation.
- The caller's `options.timeout` now reaches the legacy deletes too
  (`AdtClientLegacy`: class, DDL, function group, function module, interface,
  program), which dropped it.
- `AdtClientsWS` has no default request deadline (it was 30 s): a request waits
  for its correlated answer unless you pass `requestTimeoutMs` to the
  constructor or `timeoutMs` to `request()`; when the transport closes, or on
  `disconnect()`, every waiting request is rejected at once ("connection closed
  before the answer"), and a request reusing a `correlationId` still in flight
  is refused before it is sent (the first one is kept), as is an empty
  `correlationId`; an error answer whose payload cannot be serialised still
  rejects its request, in fixed words.
- Unchanged: the protocol long-polls (the debugger listener and the AMDP event
  wait) keep a deadline derived from the hold they ask SAP for.

## [31.0.0] - 2026-10-13

**BREAKING:** the contract packages move a major —
`@mcp-abap-adt/interfaces-adt` `^16.0.0` and
`@mcp-abap-adt/interfaces-adt-connection` `^3.0.0`. Their types are this
package's public API, so a consumer declares the same ranges (see *Migration*
below and [MIGRATION-31.md](docs/usage/MIGRATION-31.md)).

### Changed

- `@mcp-abap-adt/interfaces-adt` is `^16.0.0` and
  `@mcp-abap-adt/interfaces-adt-connection` is `^3.0.0`: the removal of the
  per-request `signal`, `ADT_REQUEST_ERROR`, `IAdtClientOptions.signal` and
  `IAdtError.refusal` (added in 15.4.0 / 2.1.0). This package used none of
  them, and no member answers differently.
- `@mcp-abap-adt/interfaces-network` is `^2.0.1`,
  `@mcp-abap-adt/interfaces-utils` `^1.1.1`, `@mcp-abap-adt/logger` `^0.4.1`.
- The SQL tools (`getSqlQuery`, `getTableContents`) no longer raise or default
  a timeout: they sent `getTimeout('long')` (`SAP_TIMEOUT_LONG`, 120 s by
  default) and now send `timeout: 0` — none; the caller's is used as given.
- Dev: `@mcp-abap-adt/connection` `^16.0.0`, `@mcp-abap-adt/auth-providers`
  `^6.0.2`, `@mcp-abap-adt/interfaces-auth` `^7.5.0`,
  `@mcp-abap-adt/interfaces-auth-sap` `^3.3.0`. The test harness follows
  connection 16 — one connection instance is one SAP session: it builds with
  `createConnection`, a recycled session is a new instance, and no instance is
  connected again after `disconnect()` or disconnected twice.

### Migration

Declare the new ranges if your package imports the contracts, so npm installs
one copy of each (`npm ls @mcp-abap-adt/interfaces-adt` shows one version):

```json
"@mcp-abap-adt/interfaces-adt": "^16.0.0",
"@mcp-abap-adt/interfaces-adt-connection": "^3.0.0"
```

Code written for 30.x — which declared `^15.3.0` / `^2.0.0` — compiles
unchanged. Only code that took up 15.4.0 / 2.1.0 has more to do: drop `signal`
from client and request options, and any read of `IAdtError.refusal` or match
on `ADT_REQUEST_ERROR`. An `IAbapConnection` of your own drops the same.

## [30.0.0] - 2026-10-12

**BREAKING:** `ITransportResults` has two more required slots,
`sortedAndCompressed` and `movedObjects`. A result set that spreads
`transportDocuments` is unaffected; a hand-written one names both (see
*Migration* below and [MIGRATION-30.md](docs/usage/MIGRATION-30.md)).

### Added

- **`getRequest().sortAndCompress(taskNumber)`** — the transport organizer's
  *Sort and compress* for a task, as Eclipse ADT sends it: a `POST` on
  `…/transportrequests/<task>/sortandcompress` with no body. A task holding
  the same entry twice refuses `removeObject` with `SCTS_ADT_MSG 009`, long
  text TR292, until it has run. Measured on premise (2026-10-12, BASIS 816):
  `200` with an empty body; a task of 161 entries with four held twice
  re-read as 157, each once; an empty task answers the same `200`. Its reading is
  the new `sortedAndCompressed` slot of `ITransportResults`, `rawDocument` by
  default — a hand-written result set names it too, or spreads
  `transportDocuments`.
  `getRequest()`'s contract carries it as `IAdtTransportSortAndCompress`.
- **`getRequest().moveObjects(sourceTask, targetNumber, objects)`** — the
  organizer's *Move Objects*, as Eclipse ADT sends it: a `POST` on the source
  task's `moveobjects`, the target as the document's `tm:number`, each entry by
  its `position` in the source. Measured on premise (2026-10-12, BASIS 816):
  one and two entries per call answered `200` echoing them, and both tasks read
  back with them moved. Its reading is the new `movedObjects` slot of
  `ITransportResults`, `rawDocument` by default. `getRequest()`'s contract
  carries it as `IAdtTransportMoveObjects`.

### Changed

- `@mcp-abap-adt/interfaces-adt` is `^15.3.0`.

### Migration

A result set for `getRequest()` written slot by slot no longer compiles: add
the two slots, with the shipped reading or your own —

```typescript
import { rawDocument, transportDocuments } from '@mcp-abap-adt/adt-clients';

const results = {
  ...transportDocuments, // already has both
  // or, written out:
  sortedAndCompressed: rawDocument,
  movedObjects: rawDocument,
};
```

Nothing else changed: no member answers differently, and a set that spreads
`transportDocuments` compiles as it was.

## [29.1.0] - 2026-10-12

### Added

- **A run can carry the debuggee's ids.** `ClassExecutor.run` and
  `ProgramExecutor.run` take `debuggee: { terminalId, ideId }`
  (`@mcp-abap-adt/interfaces-adt` 15.1.0) and send them in `SAP-PASSPORT`, the
  way the ADT client does, so the terminal-mode listener with those ids catches
  the run. Measured on premise (2026-10-12, BASIS 816): caught with the ids,
  not without; the passport matches SAP's own passport library byte for byte.
  The ids do not separate the breakpoints: `setBreakpoints` under other ids of
  the same user replaced the set.

### Changed

- `@mcp-abap-adt/interfaces-adt` is `^15.1.0`.

## [29.0.0] - 2026-10-11

Breakpoints on `@mcp-abap-adt/interfaces-adt` 15: `skipCount` is gone and every
kind can carry a `clientId`. See [MIGRATION-29.md](docs/usage/MIGRATION-29.md).

### Changed (breaking)

- **`skipCount` leaves the breakpoint type**, and the refusal of a value above 0
  goes with it. The server ignored it on an external breakpoint: the first hit
  stops (measured on premise (2026-10-11), BASIS 816).
- **`@mcp-abap-adt/interfaces-adt` is `^15.0.0`**; `adt-strategies` 0.10.0
  declares the same range.

### Added

- **`clientId` on a breakpoint of any kind**, sent as the row's `clientId`
  (escaped). The server echoes it on every row of the answer, placed and
  refused, and answers the rows out of the request's order, refused first - so
  the tag is what pairs an answer row with its request row. Measured on premise
  (2026-10-11), BASIS 816.
- A sanitised recording of that answer as a unit fixture.

## [28.0.0] - 2026-10-11

The ABAP debugger on `@mcp-abap-adt/interfaces-adt` 14 (#217): the identity
states its mode, breakpoints can be replaced by name, a debuggee can be let go
without ending it, the debugger settings and a listener check that starts
nothing are new, and what ADT cannot do is written down with its measurements.
See [MIGRATION-28.md](docs/usage/MIGRATION-28.md).

### Changed (breaking)

- **`IDebuggerIdentity` is a union on `debuggingMode`**, required with no
  default: `{ debuggingMode: 'user', requestUser, terminalId, ideId }` or
  `{ debuggingMode: 'terminal', terminalId, ideId }`. Every request sends the
  mode the identity names, and `requestUser` only in `user` mode. A catch in
  terminal mode is unmeasured.
- **`attach(identity, debuggeeId, options?)`** replaces
  `attach(requestUser, debuggeeId, options?)`.
- **`condition` is typed on a line breakpoint only**, and refused at run time on
  another kind.
- **`IAbapDebugger` gains `TSettings` and five members**, and
  **`IAbapDebuggerResults` gains `settings`** (the raw document by default).
  `@mcp-abap-adt/interfaces-adt` is `^14.0.0`.
- **`skipCount` above 0 is refused**, answered `ok: false` without a request:
  the server accepts it on an external breakpoint and ignores it. `0` sends
  nothing. The field leaves the contract in its next major.

### Added

- **`syncBreakpoints(identity, sync)`**: `scope: 'full'` replaces the key's set
  (`[]` clears it), `scope: 'partial'` replaces the line breakpoints of the main
  programs its objects map to and keeps the rest.
- **`checkListener(identity)`**, a `GET` that starts nothing, and
  **`readListenerConflict(error)`**, which reads `conflictText` and `ideUser`
  from the `409` of a held user.
- **`detachDebugger({ debuggeeId? })`** and **`terminateDebugger()`**.
- **`setDebuggerSettings(settings)`**, answering the settings in force.
- Request builders `buildSyncBreakpointsXml` and `buildDebuggerSettingsXml`.

### Measured

On premise (2026-10-11), BASIS 816; the server source was read the same day.

- **`setBreakpoints` replaces the key's set**, `validationOnly` included, and
  **`stopListener` deletes it**. The old text said the request only adds.
- **`skipCount` is ignored** on an external breakpoint: the first hit stops.
- **`terminateDebugger`** answers a plain `500` and frees the debugger's own
  session; the program runs on. `analyseDebuggerFreed` from
  `@mcp-abap-adt/adt-strategies` 0.9.0 takes that `500` as no failure (errata
  entry in `docs/usage/ERRATA.md`). **`detachDebugger`** with the id of a caught,
  unattached debuggee releases the run at once.
- **One ABAP session listens for one user**: the listener context is bound by
  the first identity a listen, check, stop or attach used. Another identity
  needs another debug session: a new `AbapDebugger` on a connection of its own.
- **Another user's run is caught end to end** with `requestUser`, given
  `S_DEVELOP` `DEBUG` ACTVT 90; a request already running is never caught.
- **Terminal mode**: check, listen, stop, set and delete answer `200`; deleting
  needs `requestUser=` empty. A catch is unmeasured.
- **`showDataAging` does not merge** in `setDebuggerSettings`; the other
  settings do.
- The research note and `CLIENT_API_REFERENCE.md` carry the details.

## [27.0.0] - 2026-10-10

Every factory of `AdtClient` now answers a contract (#109): the last three
that answered their concrete class — `getUtils`, `getFeatureToggle` and
`getServiceBinding` — answer a named composition of contracts, each holding
every method its class has. See [MIGRATION-27.md](docs/usage/MIGRATION-27.md).

### Changed (breaking)

- **`getServiceBinding()` answers `IServiceBindingContract`**, not
  `AdtServiceBinding`: the lifecycle atoms plus `IAdtServiceBindingTypes` and
  `IAdtServiceGroupReadable` from `@mcp-abap-adt/interfaces-adt` 13.2.0, now
  `^13.2.0` here and in `adt-strategies`. `IServiceGroupParams` comes from there
  too; the local copy is gone.

- **`getUtils()` and `getFeatureToggle()` answer their contracts, not the
  concrete class** (#109). The overload taking a result set already did; the
  one without now answers the same composition, named `IUtilsContract` and
  `IFeatureToggleContract`. Each holds every public method its class has — a
  compile-time check (`capabilities/factoryReturnsCoverClass.ts`) fails naming
  any method a class gains outside it — so no call a consumer makes is lost.
  The comment that kept the concrete returns pointed at package walkers removed
  since, and at toggle members the contract has carried since interfaces-adt
  11. **Migrating:** a variable typed `AdtUtils` or `AdtFeatureToggle` that holds
  a factory's answer takes `IUtilsContract<typeof utilDocuments>` or
  `IFeatureToggleContract<typeof featureToggleDocuments>` instead, or no
  annotation.

### Removed

- **`AdtServiceBinding.generateServiceBinding`** — it sent the request
  `getServiceGroup` sends, a `GET` of the service group, and generated nothing;
  its `IGenerateServiceBindingParams` and the `generation` result slot go with
  it. Call `getServiceGroup`.
- **`AdtServiceBinding.classifyServiceBinding`** — a `GET` to
  `/businessservices/release`, answered `405` on premise and on the cloud
  (2026-10-10), called by nobody and implemented by no other ADT client found;
  its `IClassifyServiceBindingParams` and the `classification` result slot go
  with it. It returns once the request Eclipse sends has been recorded.
- **`AdtClient.getService()`**, the deprecated alias of `getServiceBinding()`.
- **`AdtService`**, the empty subclass of `AdtServiceBinding` kept "for
  existing imports" since 0.3.18: import `AdtServiceBinding`.
- **The deprecated low-level reads** `getClass`, `getProgram`, `getInterface`,
  `getFunction`, `getTable`, `getStructure`, `getTableType` and `getDdl` in
  `core/*/read.ts`, deprecated since 2025 — each was one line calling its
  `get…Source` sibling, which stays. None was exported from the package; four
  integration tests called them and call the sources now.
- Deprecated aliases live a couple of releases at most from now on; these had
  lived far longer.

### Fixed

- `AdtServiceBinding.create`'s doc described a chain — create, activate,
  generate — that had already gone; it is one `POST`, and says so.

## [26.1.0] - 2026-10-10

### Added

- **`AdtAtc.listCheckVariants(name, { maxItemCount? })`** — the check variants
  whose name matches a pattern, one `GET /atc/variants`. `name` is required:
  without it the list is empty, not complete. `*` lists every variant, the
  match ignores case, a name without `*` matches exactly. The limit is exact on
  premise but not on the cloud (3 answered 6), and `totalItemCount` counts what
  was returned. Measured on SAP_BASIS 758 (#205, by @CoVeles), 816 and SAP BTP
  ABAP Environment.

## [26.0.1] - 2026-10-10

Tagged, not published to npm: its fix ships in 26.1.0.

### Fixed

- A class create no longer sends `adtcore:responsible`. SAP stores that
  attribute on a class create as the class's **creator** (`createdBy`,
  `SEOCLASSDF-AUTHOR`), and records the logon user as the **responsible**
  person (`TADIR-AUTHOR`) whatever is sent. Measured on an on-premise system
  (2026-10-04): a create sending another user as responsible left
  responsible = logon user and createdBy = that other user; a create without
  the attribute left both as the logon user. No ADT request sets it later
  either: a locked metadata `PUT` carrying another responsible answers `200`
  and changes neither field, and discovery offers no resource for it. So
  `responsible` (in the config or the system context) is not sent for a class
  or a behavior implementation; it only ever falsified the creator. The
  responsible person of a class is set outside ADT (object directory entry,
  SE03 / SE80).

## [26.0.0] - 2026-10-10

The ABAP debugger, the AMDP debugger and memory snapshots, measured on premise
(SAP_BASIS 758 and 816, HTTP and RFC) and on SAP BTP ABAP Environment, against
the contracts `@mcp-abap-adt/interfaces-adt` 13.1.0 brought back. Breaking for a
consumer through its dependencies only: see
[MIGRATION-26.md](docs/usage/MIGRATION-26.md).

### Added

- **`AbapDebugger`** (`IAbapDebugger`): breakpoints of four kinds with
  conditions, the listener, attach, stack, variables, `step` and `stepToLine`,
  the stack position, a value set, termination, watchpoints, and the debuggee's
  memory (`getMemorySizes`, `createMemorySnapshot`). The listener holds one
  stateful session; each debuggee caught is attached on a new one, routed to its
  application server by `saplb` (`attach`'s `server`). A listener conflict is a
  constructor option: `onConflict: 'refuse'` (the default) or `'takeOver'`.
- **`AmdpDebugger`** (`IAmdpDebugger`): session, breakpoints, events, steps,
  ending a debuggee, stop, and a table variable's rows (`getDataPreview`).
- **`MemorySnapshots`** (`IMemorySnapshots`): the list, a snapshot, its
  overview, ranking list, children and references, and the same views as a
  delta between two snapshots. Each view asks for the one type it serves.
- All three, with their default result sets, exported from `./runtime` and the
  root. `AdtRuntimeClient` does not hand them out: each needs sessions only the
  caller can open.
- **The debugger corpus**: 148 recorded exchanges on SAP_BASIS 758 contributed
  with #207 by @CoVeles, and a termination and two snapshot lists recorded on
  816; `docs/research/debugger-endpoints.md` says where the releases differ.
- **`docs/usage/CLIENT_API_REFERENCE.md#debugging`**, and an `ERRATA.md` entry:
  the debuggee ending is answered as a failure (`analyseDebuggeeEnd` in
  `@mcp-abap-adt/adt-strategies` 0.8.0).

### Changed (breaking)

- **`@mcp-abap-adt/interfaces-adt` `^13.1.0` and
  `@mcp-abap-adt/interfaces-adt-connection` `^2.0.0`**, moved together with
  `@mcp-abap-adt/adt-strategies` 0.8.0, which declares the same ranges. An
  untyped answer's `data` is `unknown` now, not `any`: `getSystemInformation`
  reads its fields off a typed record, and three unit-test stubs of
  `makeAdtRequest` are generic — the eight edits the connection package's
  2.0.0 migration note predicts.

### Removed

- **The WebSocket debugger session client**, never published from this
  package and never run: it spoke an envelope to a backend nobody built.
  `AdtClientsWS` stays.

### Fixed

- `docs/usage/RFC_CONNECTION.md` called `setSessionType()` a no-op over RFC;
  stateful requests share one conversation and the rest do not, so it matters
  there as over HTTP (from #207).

## [25.0.1] - 2026-10-03

Every create carries the responsible person and the master system the client
holds. Measured on an on-premise system (2026-10-03): a message class, a
program include and a transformation created with a system context record its
responsible person; the system records its own id as the master system of a
local object, whatever is sent.

### Fixed

- Every create carries the responsible person and master system the client has,
  and writes no attribute it lacks. A message class create now sends
  `adtcore:masterSystem` and `adtcore:responsible` from the client's system
  context (an include create also falls back to the context's master language);
  an include create and a behavior implementation create (obtained
  through `AdtClient`) now receive that context too, where they had an empty
  one. Service definition, transformation and access control creates wrote
  `adtcore:responsible=""` when there was no responsible person; they now omit
  the attribute, as `adtcore:masterSystem` already was.

## [25.0.0] - 2026-10-02

ATC checks programs and every kind of include, and every object address is
built in one place. See [MIGRATION-25.md](docs/usage/MIGRATION-25.md).

### Breaking

- **`@mcp-abap-adt/interfaces-adt` `^12.0.0`** (was `^11`). Its `IAtcObjectRef`
  is a union that carries what each kind's address needs. A consumer that
  imports `interfaces-adt` itself moves to 12 as well, or the tree holds two
  copies and TypeScript sees two types. (#200)
- **Group activation, group deletion and where-used throw for a reference they
  cannot address**, before any request: one without a type, one with a type
  this library has no address for, and a function module or function include
  without its group. Until now a missing type was guessed from the name
  (`ZCL_…` → class, anything else → program) and an unknown type built
  `/sap/bc/adt/<type>/<name>`, an address that exists nowhere. (#197)
- **On a legacy system (BASIS < 7.50), the factories for object types it lacks
  no longer throw.** `getDomain`, `getDataElement`, `getStructure`, `getTable`,
  `getTableType`, `getAccessControl`, `getServiceDefinition`,
  `getServiceBinding` (and the deprecated `getService`),
  `getBehaviorDefinition`, `getBehaviorImplementation`,
  `getMetadataExtension`, `getEnhancement`, and now also
  `getAuthorizationField` and `getFeatureToggle`, hand out a handler whose every
  member answers a refusal (`origin: 'refusal'`, `UNSUPPORTED_OPERATION`)
  without sending a request. The last two used to send their requests. (#192)

### Added

- **ATC over programs and every kind of include**: `program`,
  `program_include`, `function_include` (with `functionGroup`) and
  `class_include` (with `includeKind`), each sent at its own address. ATC
  checks an include as the object that owns it, and the findings are not
  limited to the include sent. Measured on an on-premise and a cloud system;
  see [ATC check runs](docs/usage/CLIENT_API_REFERENCE.md#atc-check-runs).
  (#200)

### Fixed

- **`getVersions()` reaches the version history** of DDL sources, access
  controls, function includes and table types. It asked an address SAP answers
  with `404`. (#197)
- An enhancement with a namespaced name is no longer encoded twice (`%252f`).
  (#197)

### Changed

- **Every object address comes from one registry** (`src/endpoints/objects.ts`),
  checked against an on-premise and a cloud system; a unit test fails on an
  object address written anywhere else. Names go out lowercase, a namespace as
  `%2F`; a transport request number keeps its case, because SAP reads it
  case-sensitively. Request traffic is otherwise unchanged. (#197)
- `adt-strategies` is no longer a workspace: adt-clients' tests take it from
  npm (`^0.7.0`), and it builds against what it installs. Nothing a consumer
  installs changes. (#198)
- Legacy documentation: what BASIS 7.40 answers over RFC and HTTP, measured.
  (#195)
- `axios` 1.20.0, `brace-expansion` patched. (#188, #190)

## [24.1.0] - 2026-10-01

### Added

- **A feed's `$query`, sent as given.** `IFeedQueryOptions.query`
  (`@mcp-abap-adt/interfaces-adt` 11.1.0) reaches every feed-backed reader —
  dumps, system messages, the gateway error log — through
  `buildFeedQueryParams`. A runtime feed filters on the attributes its
  descriptor declares (the dumps feed: user, runtime error, exception, object,
  package, component, the responsible people, date/time), combined with
  `and`/`or`; `user` alone reached one of them. When `query` is set, `user` is
  not turned into a query of its own: one request carries one `$query`, so the
  caller puts the user into the expression.

## [24.0.1] - 2026-09-30

A developer release: not published to npm.

### Changed

- **Tests and documentation on `@mcp-abap-adt/connection` 10.** The credentials a connector is handed now come from `@mcp-abap-adt/auth-providers` (a dev dependency, like `connection`): `BasicAuthProvider`, and `TokenAuthProvider.fixed(token)` in place of `new TokenAuthProvider(token)`. The TLS material is no longer wired into the HTTP transport by hand — the provider hands it over at logon. The README and `docs/usage/` snippets import the providers from there. Nothing in the published package changes.

## [24.0.0] - 2026-09-30

### Removed — BREAKING

- **The unit-test handlers: `getUnitTest()`, `getCdsUnitTest()`, `AdtUnitTest`,
  `AdtCdsUnitTest`, `AdtUnitTestLegacy`.** A unit test is not an object type —
  it is a local test class in a class's `testclasses` include — and measured
  against the endpoints, no member of either handler had a request of its own:
  create was the class's POST, read/update/delete the local test class's GET
  and PUT, lock the class's LOCK, the CDS delete the class's DELETE. Each now
  lives with the object it touches. See
  [MIGRATION-24.md](docs/usage/MIGRATION-24.md).
- **`AdtClass.lockTestClasses`, `unlockTestClasses`, `checkTestClass`.** The
  first two were `lock`/`unlock` of the same class without the lock tracker;
  the third was `getLocalTestClass().check`'s request.
- **`IUnitTestResults`, `unitTestDocuments`.**
- **The duplicate run module.** `core/unitTest/run.ts` was a byte-identical copy
  of the ABAP Unit half of `core/class/run.ts`, and the two handlers imported
  from both.

### Added

- **`AdtExecutor.getClassTestRunner()`** — running a class's ABAP Unit tests
  (`run`, by class name or by `{ containerClass, testClass }` list) and asking
  about the run (`getStatus`, `getResult`), with its own result set
  `classTestRunnerDocuments`. Running is an executor's, beside `classrun`.
- **`AdtExecutor.getProgramTestRunner()`** — running a report's ABAP Unit
  tests, wherever they sit: its own source or an include it pulls in. Same
  `/abapunit/runs` as a class, naming the report as `osl:object type="PROG"` —
  what Eclipse sends. Measured on premise (2026-09-30) against a report with its
  test class inline and one with it in an include; both ran. Own result set
  `programTestRunnerDocuments`. The legacy runner refuses without a request:
  `/abapunit/testruns` given a report's URI answered an empty result for a
  report whose tests `/abapunit/runs` found.
- **`AdtExecutor.getFunctionGroupTestRunner()` and
  `getFunctionModuleTestRunner()`** — every ABAP Unit test of a function group
  (`osl:object type="FUGR"`), or the tests that exercise one module
  (`type="FUNC"`, what Eclipse sends). Measured on premise (2026-09-30): the
  group run found all seven test methods of a group; the module run found the
  seven that exercise the module and none for a module they do not. Legacy
  variants refuse without a request, as the report's does.
- **`AbapUnitRunner`** — the base every runner stands on: `getStatus` and
  `getResult` by run id, and a start for one object of the runner's type. One
  result set, `abapUnitRunnerDocuments`; the per-runner names
  (`classTestRunnerDocuments`, `programTestRunnerDocuments`,
  `functionGroupTestRunnerDocuments`, `functionModuleTestRunnerDocuments`) are
  the same object.
- **Integration tests for every runner.** `ProgramUnitTest` and
  `FunctionGroupUnitTest` build their objects (a report with its test class in
  an include; a group, a module and a test include), run them, assert the test
  methods they wrote were found and raised no alert, and delete them;
  `UnitTest` also runs its class by name. New test cases
  `run_program_unit_test` and `run_function_group_unit_test` in
  `test-config.yaml.template`.
- **`core/shared/abapUnit.ts`** — starting a run for one object of any type,
  and polling and fetching a run by id, once for every runner.
  `startClassUnitTestRunByObject`, `getClassUnitTestStatus` and
  `getClassUnitTestResult` stay exported and delegate to it.
- **`AdtExecutorLegacy` and `createAdtExecutor`** — the executor twin of
  `AdtClientLegacy`/`createAdtClient`. Below 7.50 the runner posts to
  `/abapunit/testruns`, answers the finished result, and refuses
  `getStatus`/`getResult` without a request.
- **`getDdl().checkCdsTestDoubles()`** — the CDS test-doubles check, on the
  view's handler, answered through the new `ddlDocuments.testDoubles` slot.
  `AdtDdlLegacy` refuses it without a request.

### Fixed

- **A namespaced name reached ABAP Unit as another name.** The run body is XML,
  and the object name went into it URL-encoded: `/ACME/CL_CLASS` was sent as
  `%2FACME%2FCL_CLASS`, which XML does not decode. It is escaped for an XML
  attribute now — in the run by object, in the `containerClass` of a run by test
  class (both older than this release), and in `title`, `context` and the test
  class name, which were not escaped at all.

## [23.0.5] - 2026-09-29

### Fixed

- **An OData V2 publication could not succeed.** The publish and unpublish jobs
  were posted with no query string, so the server had no service to resolve and
  answered `200` with `<SEVERITY>ERROR</SEVERITY>`, naming an EMPTY service and
  version `0000`: *"Local un-publish of service ␠ with version 0000 failed —
  Service ZMCP_PRV_SB version ␠ does not exist."* The binding was active and
  `srvb:allowedAction` named the very action asked for.

  `servicename` and `serviceversion` had been dropped from the request because a
  capture of Eclipse showed neither and the job answered `SEVERITY OK` — measured
  on one system, and it does not hold for V2. Measured on an ABAP Cloud system, 2026-09-29, one
  binding per protocol with a known publication state and a single job each, the
  only difference being the query string:

  **All four binding variants, measured** — because the branch is by protocol and
  whether the CATEGORY mattered was the question that could have invalidated it:

  | variant | no query string | with it | on the wire |
  |---|---|---|---|
  | `ODATA_V2_UI` | the refusal above | `200`, `SEVERITY OK`, published | `?servicename=ZMCP_PRV_V2&serviceversion=0001` |
  | `ODATA_V2_WEB_API` | the same refusal | `200`, `SEVERITY OK`, published | `?servicename=ZMCP_PRV_WA2&serviceversion=0001` |
  | `ODATA_V4_UI` | `200`, `SEVERITY OK` (two bindings) | not measured | — |
  | `ODATA_V4_WEB_API` | `200`, `SEVERITY OK` | not measured | `POST …/odatav4/publishjobs`, no query string |

  Web API behaves exactly as UI does on each protocol, so the category is not the
  axis and `serviceType` is. Had Web API gone through without the query string, this
  branch would have had to be by category instead — which is why it was measured
  first.

  **Verified with the patched code against the system**, through this repository's
  own `serviceBinding/publication` integration test on a V2 binding created for it:
  `before: published=false allowedAction=PUBLISH` → one request, `POST
  …/odatav2/publishjobs` → *the job answered OK after 133s* → `settled at
  published=true after 135s`. That is the same call that answered the blank-service
  refusal before this change.

  So a V2 job now carries `?servicename=<SERVICE>&serviceversion=<VERSION>` and a
  V4 job still carries none. V4 is left exactly as it was measured working: whether
  it also accepts the query string was never measured, and an unmeasured change is
  not an improvement. New entry in
  [`ERRATA.md`](docs/usage/ERRATA.md#a-v2-publication-job-resolves-the-service-by-name-and-version).

### Changed

- **`IServiceBindingPublicationParams` is a union per protocol.**
  `serviceType: 'odatav2'` now requires `serviceName` and `serviceVersion`;
  `'odatav4'` accepts neither. The demand is in the type because that is where a
  caller sees it — the same reason `serviceType` itself was made required rather
  than checked in the implementation. `update()` throws, naming both fields, for a
  V2 config that omits them, which is the runtime half for JavaScript callers.

  **A patch, not a break.** A V2 caller that passed only `serviceType` does stop
  compiling — worth knowing before upgrading — but that call could not succeed
  against any system: it is the exact request the fix above measures being refused.
  Nothing that worked stops working, so there is no working contract to break.

### Development

- `@mcp-abap-adt/connection` `^9.4.2` (was `^9.4.0`), a dev dependency: 9.4.2
  requires `sap-rfc-lite` `^0.2.1`, the first npm package whose JS client has
  `resetServerContext` — 0.2.0 was packed with a stale `lib/`, so RFC runs fell
  back to a new connection per stateless call (about 1010 s against 684 s for a
  full run). The lockfile resolves 0.2.1. Consumers are unaffected: they choose
  their own connector.

## [23.0.4] - 2026-09-27

**Documentation only — no library code changed.**

### Documentation

- `ERRATA.md`: **a package walk lists a binding's generated objects** —
  `G4BA`, `SCO2`, `SUSH` beside a published binding, with no ADT address. A
  group deletion check over them refuses the whole group ("No URI-Mapping
  defined for URI"); leave them out, they go with the binding. Measured on a
  cloud system while cleaning a test package. Linked from the service binding's
  branch of the object tree.

## [23.0.3] - 2026-09-27

**Documentation and tests only — no library code changed.** What ships in
`docs/usage/` changes: `WORKAROUNDS.md` and `TROUBLESHOOTING.md` are gone, and
`ERRATA.md` replaces both. A link into either old file from outside this
package now needs `ERRATA.md` — the anchors are listed in its contents. Use it
with `@mcp-abap-adt/adt-strategies` 0.6.0, which ships the same errata and
`analysePublicationLock`.

### Documentation

- **`WORKAROUNDS.md` is now `ERRATA.md`, and `TROUBLESHOOTING.md` is merged
  into it** — one document for what SAP answers that it does not mean. It opens
  with **the object tree**: every object this library addresses, as it hangs
  together (a child lives in its parent or is built on it), each branch with an
  unusual answer linked to its section, the sections in tree order — first
  among them a `403` on a service binding's LOCK, which is to be ignored
  (`analysePublicationLock`). Then every case with symptom, cause, rule,
  workaround and evidence. Four cases that lived only in troubleshooting are
  entries now: a validation answering a taken name inside a `200`, a deletion
  check that says no, "No URI-Mapping" inside a `200`, and an object created
  without a package that cannot be deleted; the `S_ABPLNGVS` explanation moved
  into its entry. Every link is updated. It ships in adt-clients under
  `docs/usage/` and, copied at pack time, in adt-strategies.
- `ERRATA.md`: two entries on service bindings, measured on a cloud
  system. **A binding publishes only once it is active** — a publish straight
  after the create answers `200` with "Service Binding … does not exist";
  neither the lock nor the service information `GET` changes that, the
  activation does. **An unpublish straight after a publish is refused** —
  "Error while creating service interface …" within a second, while the same
  request minutes later succeeds (134 s). The binding-lock entry now says that
  Eclipse posts the job after its own LOCK's `403`, and points to
  `analysePublicationLock` (adt-strategies). The publication example in
  `CLIENT_API_REFERENCE.md` passes it, unlocks only a handle it got, and
  activates a new binding first.

- `ERRATA.md`: two new entries. **A function module's source answers
  `500`** ("An exception was raised", `SY/530`) for a module that does not
  exist; only its long text says so (FL651), while the metadata answers `404`.
  **An empty responsible person is refused as "Check of condition failed"**
  (`00/001`, `XML_OFFSET` at the end of the root start tag). The table of what
  a bare create leaves said a service definition's POST is refused outright;
  that measurement came from a client without a responsible person. With one,
  the POST answers `201` and the source reads empty. `OBJECT_LIFECYCLE.md`
  said the same and is corrected.

### Tests

- `serviceBinding/publication.test.ts` runs the sequence the errata
  recommends — lock read by `analysePublicationLock`, the job read by
  `analysePublication`, unlock only of a handle taken — and fails at once on a
  refusal that arrives immediately instead of waiting it out. Run on a cloud
  system: publish under our lock, 134 s.
- `publicationLock.test.ts`: a binding LOCK answered `403` goes through
  `AdtServiceBinding.lock` as a lock without a handle under
  `analysePublicationLock`, and as a refusal without it.

- **`shared:setup` asks about existence on the object's metadata, and judges
  a refusal by SAP's text.** It read the source and took an empty one for
  absence. A service definition created but not written answers `200` with an
  empty source, so a second run called it missing and created it again. A
  missing function module's source answers `500`; the check read the
  transport's "Request failed with status code 500" rather than SAP's
  "does not exist", and stopped. `answerSaysAbsent` reads the document first
  and falls back to the status only when there is no text.
- **A shared service definition with `skip_activation` gets its source.** Since
  23.0.0 `create` is the POST alone and ignores `source`. The deferred branch
  wrote nothing, so the object stayed an empty inactive shell that a service
  binding was then built on. It is now locked, written and unlocked, and left
  for the group activation (`writeSource`).

## [23.0.2] - 2026-09-27

**Upgrade if you use `@mcp-abap-adt/connection` 9.3.1 or later** — `^9.x`
resolves to it. There, the UNLOCK of an include, a service binding or a
message class released nothing on 23.0.1 and earlier. Nothing
else changes for a consumer: no API change, and the connector stays a dev
dependency. A consumer with its own `IAbapConnection` must carry the ABAP
context on the `LOCK` and the `UNLOCK` — see `STATEFUL_SESSION_GUIDE.md`.

### Fixed

- **`AdtInclude`, `AdtService` and `AdtMessageClass` send their UNLOCK
  stateful.** Only the LOCK and the UNLOCK are stateful: `lock` returns to
  stateless once its request answers, so `unlock` must switch to stateful for
  its own request, as every other handler does. These three sent it stateless.
  An older connector carried the context cookie on every request, which hid
  it; from `@mcp-abap-adt/connection` 9.3.1 a stateless request carries no
  `sap-contextid`, so the UNLOCK ran in a fresh ABAP context, answered `200`
  and released nothing. Measured on an on-premise system with connection
  9.4.0: the include activation then answered `403` EU/510 "currently
  editing", and its cleanup delete was refused the same way. **Anyone on
  adt-clients 23.0.1 with connection 9.3.1 or later is affected** — `^9.x`
  resolves to it. `behaviour.test.ts` now stamps every LOCK and UNLOCK with the
  mode it went out in, for every lockable handler.

### Documentation

- `STATEFUL_SESSION_GUIDE.md`, `OBJECT_LIFECYCLE.md`, `ARCHITECTURE.md` and
  `docs/README.md` said `unlock` "restores stateless". They now say what the
  code does: the `LOCK` and the `UNLOCK` each go out stateful and nothing
  between them does. The guide says why the `UNLOCK` must be stateful.

### Development

- `@mcp-abap-adt/connection` `^9.4.0` (was `^9.3.0`), a dev dependency: the
  integration suite now runs on the connector that keeps a request that is not
  stateful out of the stateful context, over HTTP (9.3.1) and RFC (9.3.2,
  9.3.4; 9.4.0 requires `sap-rfc-lite` 0.2.0, so the lockfile resolves it and
  the RFC context reset is used). `ERRATA.md` notes that the connector handles PAK/058; the
  entry stays for callers with their own `IAbapConnection`.

### Tests

- **Every UNLOCK the integration suite relies on is now proven, not assumed.**
  The suites checked only that an UNLOCK answered 200, which is exactly what a
  stateless UNLOCK does while releasing nothing. `expectLockReleased`
  (`src/__tests__/helpers/lockReleased.ts`) opens a second ABAP session and
  LOCKs the same object: a refusal fails the test with SAP's sentence (e.g.
  403 EU/510 "currently editing"), a grant is released again, and the session
  is closed in every case. It runs after `BaseTester`'s update-step UNLOCK —
  every lockable type in the flow tests, class includes against the class
  lock — and after the hand-written lock windows in the append structure,
  scalar function, scalar function implementation, behavior implementation,
  unit test, group activation and transport suites. On by default;
  `VERIFY_LOCK_RELEASED=false` turns it off, since each check is one extra
  logon. `createTestConnection` takes `{ ownSession: true }` for this, and
  `closeOwnTestConnection` ends such a session.

## [23.0.1] - 2026-09-27

### Fixed

- **A package update without a lock handle no longer sends
  `?lockHandle=undefined`.** `updatePackage` interpolated
  `encodeURIComponent(lockHandle)` unconditionally, so a call with no handle
  asked SAP to check a handle literally named `undefined`, and the refusal
  (423 `SADT_RESOURCE/026`, "invalid lock handle: undefined", measured on
  on premise, BASIS 816) named a handle nobody passed. The PUT now builds its query with
  `writeQuery`, like every other write: an absent handle or transport is left
  out. No change for a caller that passes both.

### Documentation

- **SAP-side behaviour a consumer has to work around is in one place:
  [`docs/usage/ERRATA.md`](docs/usage/ERRATA.md).** Sixteen cases,
  each with the same sections — symptom, cause, rule, workaround, evidence
  (system and date) and the members it bites: PAK/058, the session-type
  header, class includes under the class lock, the service-binding lock,
  refusals inside a `200`, empty `200` reads, the untyped `S::000` message on a
  successful delete, `S_ABPLNGVS` for a missing package, what a bare create
  leaves, check runs without the object, activation flags and settling, the
  transport search, tree and task typing, and the ATC check variant.
- **PAK/058 now states the rule for both transports.** A package can be saved
  only once per ABAP session: over RFC from the create onward, over HTTP every
  stateful lock → update → unlock counts (the stateless create does not), and
  a delete from a session that saved the package is refused. Measured on premise (BASIS 816)
  over HTTP and RFC (#176). It is `CL_PACKAGE`'s session buffer, not state lost
  between RFC contexts.
- **The guides point to it instead of repeating it.** `RFC_TESTING.md`,
  `RFC_CONNECTION.md`, `STATEFUL_SESSION_GUIDE.md`, `TROUBLESHOOTING.md` and
  `OBJECT_LIFECYCLE.md` keep a sentence or two and a link, and the
  `AdtPackage` `create` / `updateMetadata` / `delete` comments carry the
  one-line rule. Linked from `README.md`, `docs/README.md` and
  `ANSWER_SHAPES.md`.

## [23.0.0] - 2026-09-26

**This package interprets nothing.** Every member makes one ADT request. What
the answer becomes is the result strategy the implementation was built with —
and every shipped default is the document as it arrived (`rawDocument`) or
`nothing`. Whether it is a failure is the `analyse` the caller passes with the
call — and no member supplies one of its own. Every reading and verdict this
package used to apply is a named strategy in `@mcp-abap-adt/adt-strategies`.
A failure caused by SAP's answer comes back through the strategy; a member
throws only for a cause inside the library. Decision 15 in
[`docs/architecture/DECISIONS.md`](docs/architecture/DECISIONS.md).

**[`docs/usage/MIGRATION-23.md`](docs/usage/MIGRATION-23.md) has the replacing
code for every item below**; the section numbers in brackets point into it.

### Added

- **A result set for every runtime, executor and abapGit implementation**, and
  its default: `abapGitDocuments`, `applicationLogDocuments`, `atcDocuments`,
  `atcLogDocuments`, `classExecutorDocuments`, `crossTraceDocuments`,
  `ddicActivationDocuments`, `feedDocuments`, `gatewayErrorLogDocuments`,
  `profilerDocuments`, `programExecutorDocuments`, `runtimeDumpsDocuments`,
  `st05TraceDocuments`, `systemMessagesDocuments`, `traceSchedulingDocuments`,
  with their `I…Results` types. Build with one to get a shape
  (`runtime.getProfiler({ ...profilerDocuments, list: profilerTraceEntries })`).
- **`versions` and `versionSource` slots** in every versionable type's result
  set; **`switched`, `runtimeState` and `checkState`** in the feature toggle's,
  which `getFeatureToggle(results)` is now typed by (`IFeatureToggleObject`).
- **`@mcp-abap-adt/interfaces-adt-connection` `^1.0.0`** as a dependency.

### Changed

- **BREAKING: `@mcp-abap-adt/interfaces-adt` `^11.0.0`** (was `^9.0.0`), and the
  connection contract from `@mcp-abap-adt/interfaces-adt-connection`:
  `IAbapConnection`, `IAdtWireResponse`, `IAbapRequestOptions`, `ITimeoutConfig`,
  the connection capability atoms and `ADT_SESSION_ERROR` are no longer exported
  by `interfaces-adt`. Import them from the connection package, and move
  `interfaces-adt` to 11 in the same step so one copy of each contract is in the
  tree [§1].
- **BREAKING: every member takes `options.analyse`** — 79 that had none,
  including `lock`, `unlock`, `getVersions`, the unit-test run members, every
  `getUtils()`, runtime, executor and abapGit member. Where a member had no
  options parameter, it is a new last parameter [§2].
- **BREAKING: no member applies a verdict of its own.** `getPackage().delete`,
  `getServiceBinding().update`, `getMessageClassMessage().read`, `validate` on
  scalar function, scalar function implementation, append structure and
  transformation, `getUnitTest().run`, `getCdsUnitTest().run(className)` and
  `checkCdsTestDoubles` answer SAP's reply. Pass `analyseDeletion`,
  `analysePublication`, `analyseMessageClassMessage(msgno)`,
  `analyseUnsupportedStatus(statuses, what)`, `analyseUnitTestStart` or
  `analyseCdsTestDoubles` to keep the old verdict [§3].
- **BREAKING: every default reading is the document.** The transport listing,
  created request, object entries and search configurations; `getVersions`;
  unit-test `run`; the feature toggle's states; `search`, `getAllTypes`,
  `fetchNodeStructure`, `getInactiveObjects`, `activateObjectsGroup`; the
  abapGit listing, error log and external-repository check; ATC, profiler,
  trace-scheduling and feed members. **Most are typed `unknown` either way, so
  the compiler will not show this** — pass the reading from adt-strategies for
  the slot [§4, §9].
- **BREAKING: `getRequest().list({ configUri })` requires the saved search it
  runs** and makes one request; it no longer reads the configurations and
  chooses. Take one from `searchConfigurations()`. `AdtClientLegacy`'s `list`
  takes none and refuses one [§4].
- **BREAKING: every slot of `ITransportResults` is required.** The seven added
  after 19.0.0 were optional and fell back to the shipped defaults inside the
  implementation; a hand-written result set now names every slot — spread
  `transportDocuments` and override.
- **BREAKING: `lock` answers `''` for a `200` without a handle** instead of
  throwing "Failed to obtain lock handle" as a connection failure; **`unlock`
  answers SAP's reply** instead of an empty value built here [§5].
- **BREAKING: `getVersions`/`getVersionSource` answer the feed and the source as
  they came**; a `404`/`406` is the transport's failure instead of a thrown
  `UNSUPPORTED_OPERATION` [§4].
- **BREAKING: unit tests remember nothing.** `run` answers the start's document
  (the id is in a header — `unitTestRunId` reads it); `getStatus(runId, …)` and
  `getResult(runId, …)` take the run. On a legacy system `getStatus`/`getResult`
  refuse with `UNSUPPORTED_OPERATION` instead of replaying a remembered answer
  [§6].
- **BREAKING: `getMessageClass().updateMetadata` is one PUT of `options.source`**
  under `options.lockHandle`; it no longer reads the class and patches
  `config.description` into it [§7].
- **BREAKING: `AdtAbapGitClient`** makes one request per member and takes a
  result set as its fourth constructor argument; `unlink({ repositoryId })` and
  `getErrorLog(logLink)` take what `listRepos` reported [§8].
- **BREAKING: `AdtRuntimeClient` and `AdtExecutor` factories take a result set
  and build a fresh implementation per call** — no caching, so one caller's
  readings never reach another. `getAtc().resolveCheckVariant()` and
  `createWorklist()` answer `IAdtResponse` instead of a bare string, and ATC's
  and trace scheduling's throws on SAP's answer are gone [§9].
- **BREAKING: `getUtils().deleteObjectsGroup` answers SAP's reply** instead of
  throwing on `del:isDeleted="false"`; pass `analyseDeletion` [§4].
- **BREAKING: where-used addresses objects with `buildObjectUri`**, the address
  group activation and deletion use; friendly names map onto type codes, and
  `'intf/if'` and `'stru/dt'` — not ADT codes — are thrown before any request.
  Use `'interface'`/`'INTF/OI'` and `'structure'`/`'TABL/DS'` [§4].
- **BREAKING: `isModernAdtSystem`, `getSystemInformation` and
  `fetchDiscoveryEndpoints` raise failures other than `404`/`405`/`501`**
  instead of answering `false`/`null`/empty, so `createAdtClient` no longer hands
  a legacy client to a modern system reached over a broken connection [§10].
- **Accept negotiation keeps its state per connection.** The caches and the
  on/off switch were module globals shared by every client in the process [§10].
- **Creates and unlocks no longer rewrap a refusal** in an `Error` that dropped
  the response (behavior definition, interface, table, table type, transport);
  the interface create no longer re-checks the status, the function-include
  delete no longer judges `isDeleted`, and the legacy transport read no longer
  fabricates a `404` [§11].
- **`@mcp-abap-adt/interfaces-auth` is a dev dependency.** Nothing outside the
  test helpers imports it; as a dependency it went to every consumer for
  nothing.
- `@mcp-abap-adt/connection` (dev) `^9.3.0`.

### Removed

- **BREAKING: the readings exported from the root** — `parseTransportTree`,
  `parseCreatedTransport`, `parseObjectEntries`, `parseSearchResults`,
  `searchHits`, `namedItems`, `nodeContents`, `inactiveObjects`,
  `activationRunId`, `extractRunId`, `whereUsedReferences`, `compareRecordedAt` —
  and the types that described their output (`ObjectVersion`, `ISearchResult`,
  `ITransportTree` and its node types, `ICreatedTransport`,
  `ITransportObjectEntry`, `IWhereUsedListResult`, …). All are in
  `@mcp-abap-adt/adt-strategies`, the parsers as strategies [§12].
- **BREAKING: `TransportSearchConfigurationMissing`** and the resolver that
  threw it [§4].
- **BREAKING: `AdtAbapGitClient.getRepo`**; take the entry from `listRepos`
  [§8]. `IAbapGitAbortedError`/`IAbapGitTimeoutError`, thrown by a poll loop
  gone since 19.0.0.
- **BREAKING: unit-test `getRunId`, `getStatusResponse`, `getResultResponse`,
  `getClassName`, `getCdsViewName`** [§6].
- Dead code nothing reached: `LockCapability`, `VersionsCapability`, the
  `*ForUpdate` lock helpers, `acquireLockHandle`, `getDomainInfo`,
  `checkTransportRequirements`, `parsePackageDeletionCheck`,
  `searchObjectsTyped`, the `Unsupported*OperationError` classes, the internal
  verdicts (`packageDeletionRefusal`, `publicationRefusal`,
  `validationUnsupported`, `validationUnavailable`, `startedRun`,
  `testDoublesVerdict`, `runId`), `utils/managementOperations.ts`,
  `utils/readOperations.ts`, `utils/validation.ts`, and `answeringValue`, which
  wrapped a value the library computed in a fabricated `200`.

### Fixed

- **Group activation and group deletion address eleven types the way each
  type's own activation does** (#173). Where the two disagreed, SAP resolved the
  address to nothing and answered `activationExecuted="false"` with no message,
  which reads as success — measured on premise (BASIS 816) for `BDEF/BDO`, which the group left
  inactive. `BDEF/BDO`, `PROG/I`, `FUGR/I`, `XSLT/VT`, `AUTH`, `FTG2/FT` and the
  enhancement types now get their real addresses; a bare `ENHO`/`ENHS` without
  its subtype, or a `FUGR/I` without its group, is thrown naming what is
  missing.
- **A declined deletion names SAP's reason** (#172) — through `analyseDeletion`
  in `@mcp-abap-adt/adt-strategies`, which now reads every `del:message` and its
  T100 key. See that package's changelog.

## [22.0.1] - 2026-09-25

Documentation only — no code changed, and nothing a consumer imports or sends
is different.

### Documentation

- **A task is typed by CTS only in the edit flow; a task made by hand has to
  be typed by its caller.** 22.0.0 said *"CTS assigns the type when the first
  object lands"*. That is not so for a task created through `newtask` /
  `createTask()`. When an object is locked and the user picks or creates a
  request, CTS creates the task and gives it its type. A request and task
  created by hand stay `Unclassified`, and the direct `addobject` is not that
  flow. On premise, 2026-09-25, `addObject()` onto a fresh Unclassified task
  was refused with `400 SCTS_ADT_MSG 009` and longtext TK127, *"Changes to
  objects are only allowed in correction/repair"*. After
  `changeTaskType(task, 'S')` the same call answered 200. SAP documents the
  rule in
  [Changing a Task Type](https://help.sap.com/docs/ABAP_Cloud/bbcee501b99848bdadecd4e290db3ae4/36fa0d5b537d499ab361d862bcfa51ce.html):
  *"You cannot add any objects if the task type is Unclassified. You need to
  change the task type to Development/Correction or Repair."*
- **Why every task on the ABAP Cloud system read as Unclassified.** The ABAP Cloud system has no
  transport system configured, so the CTS edit flow never creates a request
  there, and every request and task on it was made by hand through `newtask`.
  Until `changeTaskType` existed, nothing typed them.
- The `addObject` / `addObjectToTransport` docs name the TK127 refusal next to
  the held-elsewhere one, which carries the same `SCTS_ADT_MSG 009`.

## [22.0.0] - 2026-09-24

### Why this is a major

Measured against the published 21.0.0 tarball, following every re-export:
**586 names then, 592 now, and nothing removed.** Six were added — the transport
request's object-list members. So no import of a consumer's breaks, and semver
would allow a minor.

It is a major for two things a name count cannot show:

1. **The contract moves a major, and a consumer has to move with it.** 21.0.0
   declares `@mcp-abap-adt/interfaces@^48.0.0` — the facade, which is now
   deleted. This release declares `interfaces-adt@^9.0.0` and four siblings. A
   consumer holding types from the facade, or from `interfaces-adt@8`, ends up
   with two copies of the contract in one tree and types that do not match
   across the seam. That is work on their side, and a minor would say otherwise.

2. **`updateMetadata` reads `options.source` only.** There is no `config.source`
   left in any `src/core/*/update.ts`. A caller who passed the body in the config
   now sends nothing there, and the compiler catches it only once they are on
   `interfaces-adt@9`, where the field is gone from those six config types.

### Changed — the contract packages, by name

- **BREAKING: the `@mcp-abap-adt/interfaces` facade is gone from this package.**
  It takes `@mcp-abap-adt/interfaces-adt` `^9.0.0`, `-network` `^2.0.0`,
  `-utils` `^1.1.0` and `-auth` `^1.2.0` directly, plus `-auth-sap` `^1.0.0` as
  a **dev** dependency, for the one unit test that builds an `ISapConfig`. 729
  import and re-export statements across 694 files were repointed; all names
  resolved and **none** needed the facade, which is now deleted — npm serves
  51.0.0 to anyone pinned to it and nothing further ships there.

  Re-measured against the released packages: **189 distinct names — 178 from
  `-adt`, 6 `-network`, 3 `-utils`, 1 `-auth`, 1 `-auth-sap`.**

- **Three contracts changed package, and this release follows them.**
  `interfaces-adt` 9.0.0 moved everything that is not ADT out, so:

  | name | was | is | why |
  |---|---|---|---|
  | `HttpError` | `-adt` | `-network` | nothing about an HTTP failure is ABAP; 14 files here import it |
  | `XmlNode` | `-adt` | `-utils` | a parser's output shape is not an ADT contract |
  | `ITimeoutConfig` | `-network` | `-adt` | its `csrf` field names an SAP operation, not a transport primitive |

  17 files repointed, nothing renamed and no shape changed, so a consumer that
  imports these names from this package's dependencies changes an import path
  and nothing else. The packages were resolved from each one's installed
  `dist/index.d.ts` rather than from a list written by hand.

  **Why it matters to a consumer, measured.** Every symbol the facade forwards
  is already marked *"@deprecated Import from …"*, and forwarding is what
  couples a consumer to everyone else's release rate: the facade has had 48
  majors, `interfaces-adt` 5, `-auth` 1, `-utils` and `-network` none. Across
  the sibling repositories the effect is not churn but **freezing** — they sit
  on facade majors 2, 5, 7, 11, 39 and 46 because one step costs them every
  other package's history.

  A consumer of this package imports the contract itself (this package
  re-exports none of it), so the change reaches them as an import path at
  their next dependency update.

- **BREAKING: the six document writes read `options.source` only.** 21.0.0's
  successor shipped them reading `options?.source ?? config.source`, because
  the contract said where a write's body goes twice and differently. It chose
  in `interfaces-adt` 7.0.0 — decision 33 — and took `source` off
  `IDomainConfig`, `IDataElementConfig`, `IPackageConfig`, `ITableTypeConfig`,
  `IFunctionGroupConfig` and `ITransportConfig`, so the fallback had nothing
  left to read.

  ```diff
  - await domain.updateMetadata({ domainName, source: edited }, { lockHandle });
  + await domain.updateMetadata({ domainName }, { source: edited, lockHandle });
  ```

  A `check` or `validate` still takes its source in the config: it compiles
  text the server does not hold yet and has no options channel. Those six types
  have no such member, which is why they are the six.

- **`TransportTaskType` is gone; `AdtTaskType` and `ADT_TASK_TYPE` come from
  the contract.** The local alias repeated a union the contract declared
  inline, because there was no name to import. There is now, and the letters
  are SAP's: `changeTaskType(task, ADT_TASK_TYPE.developmentCorrection)`.

  **Not a break, and the earlier claim that it was one is wrong.** The alias and
  the union are mutually assignable, and the name was never in a published
  surface: the 21.0.0 tarball exports 586 names and `TransportTaskType` is not
  among them. It was added and removed between releases.

### Added

- **`AdtRequest.changeTaskType(task, type)`** — a task is created without a
  type, and this is how one is given.

  Measured against BTP ABAP, 2026-09-23. Every task reads back as
  `Unclassified` after `newtask`, including tasks created long before this
  library existed, and `tm:type` passed to the creating call is accepted and
  ignored. CTS assigns the type when the first object lands; a caller who
  wants it sooner assigns it here.

  **The type goes on a `tm:task` child, not on the root**, which is the whole
  of the difficulty and took six refusals to establish: every spelling tried
  on the root answered `400 "Specified request type or task type  is
  unknown"` — two spaces where the value belongs, an empty read each time.
  The nested shape answers 200 and a re-read shows the new type. The same
  message names the value when one arrives (`… type K is unknown`), which is
  what told an empty read apart from a wrong one.

  Vocabulary, from the same run: `S` Development/Correction, `R` Repair, `X`
  back to Unclassified. `Q` is refused — *"You can only change the type of
  tasks in workbench requests"* — and `K`/`W` are request types, refused as
  unknown.

  Addressed at the TASK's own URL, which is where the listing puts the
  `changetasktype` link. `taskTypeChanged` joins `ITransportResults` as an
  optional slot, like every member added since 19.0.0.

  It reaches the contract as well as the class: `AdtRequest` now declares
  `IAdtTransportObjectActions` — with the sixth type argument the member
  brought — so `client.getRequest().changeTaskType(...)` compiles for a
  consumer holding the contract, and a member going missing becomes a build
  error rather than a runtime one.

  Exercised against a live system in `Transport.test.ts`, at the one moment a
  task is known to be fresh: `newtask`, then the type, then a re-read that has
  to show `tm:type="S"`.

### Changed — `@mcp-abap-adt/interfaces` ^50.0.0

- **BREAKING: one name for what a write sends — `source`.** The payload had
  eleven names across this package's configs and options: `sourceCode` in 15
  configs, `document` in 6, `ddlCode` and `ddlSource` for the same thing in
  neighbouring files, `testClassSource`, and on the write options `sourceCode`
  *and* `xmlContent`, divided by what the body happened to contain. All of them
  are `source`.

  ```diff
  - await cls.update({ className }, { sourceCode, lockHandle });
  + await cls.update({ className }, { source, lockHandle });

  - await domain.updateMetadata({ domainName, document: edited }, { lockHandle });
  + await domain.updateMetadata({ domainName }, { source: edited, lockHandle });
  ```

  This library does not read what it carries. For a class it is ABAP, for a
  domain the object's own XML document, for a scalar function implementation
  JSON — and which is which is documentation, not a type:
  `docs/usage/OBJECT_LIFECYCLE.md` gains **"What a write sends: one field, and
  what belongs in it"**, with the shape of a domain document and the rule that
  an `updateMetadata` is a replace, never a merge.

  Recorded as **decision 32** in `mcp-abap-adt-interfaces`. It withdraws the
  half of decision 31 that called for a typed document model;
  `docs/superpowers/specs/inputs-per-operation.md` says so and keeps what is
  still to do.

- **BREAKING: a create takes no payload, and now it cannot.** Every `create`
  here excluded `sourceCode` from its config; the field it must exclude is
  `source`, and leaving the exclusion on the old name would have re-opened the
  hole it was added to close — a create accepting a body the endpoint drops.
  32 handlers moved.

  `AdtCdsUnitTest.create` is the one place this changed behaviour. Its template
  path required `className && classTemplate && testClassSource`, and the source
  it required was never used in the branch — which posts the class and nothing
  else. With the payload off the member, that condition could no longer be met
  by anyone and the path was unreachable. **The template alone selects it now.**

- **Fixed on review: the documented `updateMetadata` call sent `undefined`.**
  The six document writes — domain, data element, package, table type,
  function group, transport request — read the body from `config.source` only,
  while `IAdtMetadataUpdatable.updateMetadata` documents `options` as
  "`source` for the body". The call in this package's own documentation was
  the broken one.

  The contract states both, in two places: the atom puts the body in the
  options, and each type's config says a caller "reads the document … and
  passes it here". So both are read now, the options winning, which makes
  neither sentence a lie — and **which of the two the contract keeps is a
  decision for `mcp-abap-adt-interfaces`**, not one to settle by silently
  preferring one here. Two unit tests pin both channels.

- `scripts/transport-admin.ts describe` never sent a body at all: it passed a
  `description` field no request builder reads, and reported success. It reads
  the request, patches `tm:desc` and writes the document, like every other
  caller of a document write.

- The test harness follows: `IFlowTestOptions.sourceCode` and `.xmlContent`
  are one `source`. How an update's content is compared — text equality or an
  XML subset — used to be decided by which of the two fields the caller filled
  in; it is decided by `updateTakesDocument`, which already marks the types
  whose write takes a whole document. No suite passed `xmlContent`, so nothing
  changes in what runs.

### Fixed

- A comment in `AdtCdsUnitTest` had Cyrillic in an English word — "not
  активated". Present since 18.0.0.


## [21.0.0] - 2026-09-22

### Removed — `@mcp-abap-adt/interfaces` ^48.0.0

- **The parameter shapes moved here, where the code that reads them lives.** 84
  `ICreate*Params` / `IUpdate*Params` types left the contract in
  `interfaces-adt` 3.0.0 and are declared in their own module's `types.ts`
  instead. They describe the argument of the request builders in the same
  folder; a search of every dependent repository found them imported by nobody,
  and twelve that *are* imported stayed behind.

  Being nobody's contract is how they came to lie. **85 of their fields were
  ignored by the very code that took them**: a domain created with
  `datatype: 'CHAR', length: 10` came back with `<doma:datatype/>` empty, and
  SAP refused to activate it — `DO(251) Data type ' ' does not exist`, measured
  on the ABAP Cloud system beside a domain whose type was in the request body, which
  activated with no messages at all. Whether a field is honoured is decided in
  this package, which is now also where it is declared.

  The compiler found every place this package was handing those fields over:
  **44 forwarding lines in five files**, `AdtDataElement.updateMetadata` alone
  passing nineteen.

- **46 fields left 16 `IXxxConfig` types** in `interfaces-adt` 4.0.0 — the types
  a consumer writes against. Two were worse than a dropped value: `onLock` was
  declared on nine types and invoked on one, so a caller who passed a callback
  was promised a call that never came; `sessionId` was declared on five and read
  by none, the locks it was meant for taking a parameter named `_sessionId`.

  `IDomainConfig` loses the eight that say what a domain *is*,
  `IDataElementConfig` its type name and four labels, `IStructureConfig` its
  `fields` and `includes` (a structure is built from its `ddlCode`),
  `IFunctionModuleConfig` a `packageName` a module takes from its group,
  `ITableTypeConfig` the row-type kind, the access type and the primary-key
  pair.

### Migration

- **If you imported one of the 84 parameter types**, declare it yourself. They
  were never re-exported from this package's `src/index.ts`, so a consumer that
  only used the public surface is unaffected.
- **If you set one of the 46 config fields**, stop: it was being dropped before
  and nothing you send changes. Not setting an optional field compiles against
  both 47.0.0 and 48.0.0, so the edit can be made before upgrading.
- **A domain, a data element, a table type and their neighbours take their
  shape through `document`.** Read the object with `readMetadata`, patch what
  you mean to change, and pass the result to `updateMetadata` — the update is a
  replace, not a merge. `docs/usage/OBJECT_LIFECYCLE.md` shows the sequence.

### Fixed

- **A table type's create keeps the description it was given.** Trimming the
  update's dead fields took `description` out of the create call as well, where
  `createTableType` does read it — an object created in between would have been
  described by its own name. Caught in review before release.


## [20.0.0] - 2026-09-21

### Changed — `@mcp-abap-adt/interfaces` ^46.0.0

- **The contract a consumer holds agrees with the object behind it.** 20.0.0
  was built against 45.1.0, where `createTask`'s options argument and
  `removeObject`'s `position` were both optional and `readObjects` did not
  exist at all. So `getRequest()` handed back a type that permitted
  `createTask(n)` and `removeObject(n, { name, type })` — the two calls the
  first server run had just measured to be impossible — while hiding the
  member added to answer them. The implementation required what the contract
  did not, a disagreement only a consumer finds, and only at runtime.

  `interfaces-adt` 2.0.0 / `interfaces` 46.0.0 carry all three, so
  `IRequestContract` names the fifth type argument and the local
  `IAdtTransportObjectListing` — declared here for one commit while the
  contract caught up — is gone.

  Both wrong shapes are pinned as `@ts-expect-error` in
  `src/__tests__/unit/clients/transportObjectActionsContract.test.ts`: if
  either requirement is loosened, the directive errors as unused and the build
  says so.

### Changed — the contracts these members need moved to their own package

- **Needs `@mcp-abap-adt/interfaces` 45.1.0**, up from 44.0.0. That package
  split its contracts into four in 45.0.0 and became a facade that re-exports
  them; nothing a consumer imports disappeared and no contract changed shape,
  but the dependency graph did, and a consumer holding 44 alongside this
  package would have two declarations of every type — which TypeScript
  reconciles for interfaces and does not for enums.

  This is why the release is a major. The API below is additive.

- **`IAbapObjectEntry` and `IAdtTransportObjectActions` are imported, not
  declared here.** They were declared in `AdtClient.ts` for one release,
  beside `IAdtTransportSearchable` and for the same stated reason: the
  interfaces package was a major ahead, and tying a transport capability to
  that bump would have held it hostage. It is not ahead any more —
  `@mcp-abap-adt/interfaces-adt` 1.2.0 carries both, which is where a request
  parameter and a capability contract belong.

  `IAdtTransportSearchable` stays declared locally until it makes the same
  journey. `core/transport` re-exports `IAbapObjectEntry` so a caller reaching
  for it there still finds it, and the package no longer exports a second
  declaration of its own.

### Added

- **The three user actions on a request's object list, its action log, and
  the reading that lists it.** `AdtRequest` gains `removeObject`, `addObject`,
  `createTask`, `readActionLog` and `readObjects`.

  Deleting an ABAP object does not free its name: the CTS object-directory
  entry stays on the request that carried it, and SAP says so as it happens —
  *"Release transport … to remove the object directory entry."* Until that
  entry is detached, creating the same name again is refused with
  `CTS_WBO_API 019`, **even when the same request is passed as `corrNr`**. The
  ways out were releasing the whole request and shipping everything else in
  it, or SE09 by hand. That is what found this: an on-premise integration
  suite where two shared function groups became permanently unusable
  (consumer-side report, fr0ster/mcp-abap-adt#221).

  The library was already half-committed to these. `ITransportTreeLink` keeps
  every `atom:link` a request and its tasks carry and says why — *"so a caller
  follows an href rather than assembling a URL by convention"* — and
  `ITransportTreeTask.links` keeps them in document order for the same reason.
  So the operation URIs were handed over on purpose, with nothing that could
  act on one: following an href meant a raw `PUT` with a hand-built `tm:root`
  and a `useraction` attribute. Which is the gap `searchConfigurations()`
  closed for the listing itself in 19.1.0.

  Every request shape here is a capture, from Eclipse ADT 3.60.0 against an
  on-premise system on 2026-09-21, and the tests assert what that server was
  sent and answered rather than what looks tidy:

  - **`removeObject(task, object, options?)`** — `useraction="removeobject"`,
    addressed at the **task**, since objects live on tasks. Its answer merely
    echoes the object it was asked about, so `readActionLog` — or a re-read
    with `readObjects` — is what confirms the removal landed. **`position` is
    required**: see the measurement below.
  - **`readObjects(task, options?)`** — the entries the request or task holds,
    each with the `tm:position` `removeObject` needs. **It exists for the
    parsing, not for the request.** This first said `readMetadata` sends no
    `Accept` and therefore gets a representation carrying no `tm:abap_object`,
    so the positions could not be read from it however it was parsed. Measured
    against an on-premise system — the same URL with the header and without —
    that is false: 95411 bytes and 166 `tm:abap_object` for a request, 55549
    and 88 for a task, byte for byte either way. The header settles nothing.
    What this member gives a caller is entries whose `position` is a value,
    where `readMetadata` gives a document they would have to regex. The
    reading walks the document for `tm:abap_object` rather than addressing a
    path, because only the elements and their attributes were measured, not
    where in the tree they sit.

    `position` is **optional** on a listed entry. Every entry measured carried
    one, but filling a missing `tm:position` with `''` — which this did — is
    the one answer the member must never give: `''` satisfies `removeObject`'s
    required `position`, so the call compiles, reaches the server and removes
    nothing while answering `200`. That is the defect these members exist to
    end, re-created by the reading added to prevent it. Left optional, such an
    entry is still reported — the request does hold the object — and cannot be
    spread into `removeObject` without the caller deciding what to do.
  - **`addObject(task, object, options?)`** — the same shape, the other
    action. Refused when the object is held by an unrelated task, with
    `SCTS_ADT_MSG 009` and a longtext naming the holder: *"There are no links
    to this request/task."* A third lock flavour, distinct from the enqueue
    lock and from the request-versus-task one — the server's verdict to read,
    not a state this client checks for first.
  - **`createTask(request, { targetUser })`** — `useraction="newtask"`,
    answering 200 with the number both in `Location` and as `tm:number` on the
    root. The task is itself a request resource at the same endpoint shape.
    **`targetUser` is required**: see below.
  - **`readActionLog(request, options?)`** — one `log:entry` per lifecycle
    event: created, object added, object deleted, owner changed.

  **Two of these signatures were refuted by the first run against a server**,
  before any of it shipped, and the members below say what the captures could
  not. Eclipse sends every attribute on every call, so no capture of Eclipse
  could show which of them were load-bearing.

  - **`removeObject` requires `object.position`.** Twenty-two objects asked
    for by `pgmid`/`type`/`name` alone each answered `200` with the usual echo
    document, and a re-read of the task found all twenty-two still on it. The
    same documents carrying `tm:position` removed every one, 22 down to 0,
    each confirmed by a re-read. A `200` from this endpoint remains no
    evidence of anything.
  - **`createTask` requires `targetUser`.** Without `tm:targetuser` the server
    resolves the owner to an empty name and refuses: `400 SCTS_ADT_MSG 009`,
    *"User  does not exist in the system (or locked)"* — two spaces. The same
    call carrying it answered 200 and a task number. This client cannot fill
    it in: the connection does not say who is authenticated, and asking would
    cost a second request.

  `pgmid` defaults to `R3TR`, and `obj_desc` is written only when given —
  decoration either way. Both `PUT`s go out as `Content-Type: text/plain` with
  the transport-organizer `Accept` — a pairing that looks wrong for an XML
  body, is what Eclipse sends, and is pinned in a test so it is not
  "corrected" by someone reading only the body.

  `removedObject`, `addedObject`, `createdTask`, `actionLog` and `objects` are
  **optional** slots in `ITransportResults`, for the same reason
  `searchConfigurations` is: a hand-written result set from before these
  members existed keeps compiling.

  **`parseCreatedTransport` reads two shapes now.** A created request carries
  its fields on `tm:request` inside the root; a created *task* carries them on
  the root itself and has no `tm:request` at all. Read the old way,
  `createTask()` answered `transportNumber: ''` for every task — a number
  nothing can be done with, handed back as a success. The root stands in where
  the request element is absent; a request document is unaffected, since its
  root carries none of those attributes.

  `IAbapObjectEntry` is exported from the package, beside `ICreatedTransport`
  and the tree types. A parameter type a caller cannot name is a parameter
  they cannot build.

  `IAdtTransportObjectActions` is declared in this package rather than in
  `@mcp-abap-adt/interfaces`, exactly as `IAdtTransportSearchable` was and for
  the same reason — that package is a major ahead of what this one depends on,
  and tying a transport capability to that bump would hold it hostage. Without
  it the members would exist at runtime and be invisible to a consumer's
  compiler.

## [19.1.0] - 2026-09-16

### Added

- **`AdtRequest.searchConfigurations(options?)` — where a `configUri` comes
  from.** A transport listing is a saved search, and `list()` resolves one
  itself when it is not given a `configUri`. That resolution was unreachable
  in both directions a caller might need it:

  - **its answer could not be read.** The request happens inside a member
    called for something else, behind a `protected` method, so a caller's
    `analyse` never saw it and their result strategy never shaped it. A
    refusal from `/searchconfiguration/configurations` arrived as a throw out
    of `list()`.
  - **its verdict could not be acted on.** On a system holding several saved
    searches the resolver throws — rightly, since the payload carries no
    default marker — and tells the caller to pass a `configUri` explicitly,
    while `getTransportSearchConfigurations()` was documented as "internal to
    `list()`'s resolution step and not part of the public surface". The advice
    named no supported way to follow it. The consumer that hit this reached
    the URL with a raw request of its own, which is this library failing at
    its job rather than the consumer misusing it.

  One request, the caller's strategies over it, and the choice theirs:

  ```typescript
  const request = client.getRequest();
  const configurations = await request.searchConfigurations({ analyse });
  if (!configurations.ok) return configurations.getError();
  for (const { uri } of configurations.getResult().value) {
    await request.list({ configUri: uri });
  }
  ```

  `list()` is untouched, and so is its request count: `searchConfigurations()`
  followed by `list({ configUri })` makes the same two requests `list()` alone
  makes, with the first one now the caller's.

- **`IAdtTransportSearchable<TConfigurations>`, and `IRequestContract` carries
  it.** Without this the member was on the implementation and invisible to the
  compiler: `client.getRequest()` answers `IRequestContract`, and a consumer
  writing the call from the documentation got `TS2339: Property
  'searchConfigurations' does not exist`. The capability belongs beside
  `list()` in `IAdtRequest`, in `@mcp-abap-adt/interfaces`, and should move
  there — it is declared in this package instead because that one is at 45.0.0
  while this depends on `^44.0.0`, so putting it there would tie a transport
  fix to a major dependency bump. A test reaches the member through
  `client.getRequest()`, so the contract cannot lose it silently: the test file
  stops compiling.

- **A `searchConfigurations` slot on `ITransportResults`**, so that member's
  reading is injected like every other. **Optional, where every other slot is
  required** — it arrived after 19.0.0, and making it required would stop a
  hand-written result set compiling over a member it never had. Left out, the
  shipped `parseSearchConfigurations` reads it: the same reading the internal
  resolver has always used.

- **`requestTransportSearchConfigurations(connection)`** in the transport low
  level — the same request as `getTransportSearchConfigurations`, answering
  the wire response instead of a parse, so the answer can reach a strategy
  before anything is made of it. The parsing sibling stays for the internal
  resolver.


## [19.0.0] - 2026-09-12

**BREAKING — this package stops deciding anything.**

Two rules produced every change, and both were the design's stated intent. The
verdict on a response belongs to the consumer, because the strategies are
injected so that decision is theirs. And one member issues one endpoint call,
because a member that sends several has already chosen an order and cannot be
given a reading at all — `IResultStrategy` takes one answer.

Needs `@mcp-abap-adt/interfaces` 44.0.0.

Full migration: [`docs/usage/MIGRATION-19.md`](docs/usage/MIGRATION-19.md).

### Removed — readings that produced a verdict

`activationRefusal`, `validationRefusal`, `deletionRefusal` — the three failure
strategies, unwired from the 81 call sites where they were the default.
`parseCheckRunResponse` and the `CheckMessage` shape. `parseDeletionCheck`,
`assertDeletable`, `DeletionNotPermittedError`, `assertActivationSucceeded`.
`withRefusalDetection` — see Changed. `waitForCleanCheckRun`, which polled a
check run until the report came back empty and judged every answer on the way.

Their source is recoverable at the `18.0.2` tag.

### Removed — members that made several requests

The package walks `getPackageContents`, `getPackageContentsList`,
`getPackageHierarchy`; the object walks `getIncludesList`,
`listFunctionModules`, `listFunctionGroupIncludes`; and the sequences
`getWhereUsedList`, `AdtClass.updateTestClasses`, `updateClassWithCheck`,
`AdtAtc.run`, `runWithProfiling` on both executors.

Every single-request step they were built from stays, and the migration shows
the sequence for each. `AdtMessageClassMessage.writeClass` is the one exception:
a message is a row inside its class's document, and no endpoint writes one.

### Added

- `nothingIsARefusal` — the one failure strategy here, and it finds none. Every
  exchange that produced an answer comes back as a success carrying it.
- `withRequestTrace` — the mechanical half of the old connection wrapper: it
  puts `{ method, url }` back on an answer the connection normalised it off, on
  both the returning and the throwing path.
- `whereUsedReferences` — the reference-list shape the old walker returned,
  offered by name rather than imposed. Not a default.
- `getTableColumns`, `getActivationRun`, `getActivationResults`, `activationRunId`,
  `extractRunId`,
  `AdtAtc.resolveCheckVariant`, `AdtAtc.createWorklist`, `AdtAtc.startRun` — the
  steps promoted so a caller can compose what the removed members joined.
- `pullLink` on `IAbapGitRepoStatus`, because a caller who cannot see it cannot
  start a pull.

### Changed

- **The default `analyse` is none.** An ADT refusal delivered inside a `2xx` now
  arrives as a success carrying that document. A transport failure is still a
  failure, carrying its response and its request.
- **Eighteen `check.ts` modules return their report** instead of raising. A
  check run that finds a syntax error is a check run that worked, and the throw
  cost the findings, the line numbers and the T100 keys. The `ddl` and
  `accessControl` retries went with them: both were waits on the server.
- **`update` writes the whole content, on every type.** It always did — ADT's
  `PUT` replaces — but six types hid it by fetching the current document and
  patching the config's named fields into it: domain, package, dataElement,
  tableType, transport and functionGroup. They take `config.document` now, and
  the patch helpers went with the read. For source-bearing types nothing
  changed; what changed is that the rule is now stated, in the migration note,
  the README, the API reference and the doc comment of every `update`. An
  incomplete write does not announce itself — the server accepts a document that
  says less, and the object becomes what was sent.
- **`pull` is one POST** and answers nothing, like `link` and `unlink`.
  `IAbapGitPullResult` held a `finalStatus` and an `errorLog`, both products of
  the polling.
- **`getTableContents` posts the statement it is given.**
- **A create no longer reads `/core/http/systeminformation`** to fill
  `masterSystem` and `responsible`. Both come from the config, and that read
  swallowed its own failure and answered `null`.
- **454 input guards are gone.** The field was already required in the type; the
  guard added a string this package invented, thrown out of a member whose
  contract promises an `IAdtResponse`. **One stays**, on the `create` of the 25
  handlers whose object lives in a package: an object created without one cannot
  be removed through ADT at all.
- **Three validations stop reading a status.** `metadataExtension` and
  `behaviorImplementation` caught a `400` and handed the response back as a
  success; `behaviorDefinition` replaced the error with a sentence this package
  invented, losing the response. All three now let the exchange through as it
  came. One status cannot be the rule: recorded in `corpus/adt/`, a name already
  taken answers `400` with an `exc:exception` for a class, a domain and a table,
  and `200` with `<SEVERITY>ERROR</SEVERITY>` for a DDL source and a function
  group. A caller who reads a taken name as a success says so in `analyse`,
  which receives the document either way.
- **Notes name no system.** 51 references to the system an observation came from
  are gone across 32 files; the observations and their dates stay.

### Changed — every member of `AdtUtils` takes a reading

`IUtilResults` grew from five slots to twenty: one for each member that makes a
request.

The fifteen added are not a widening. Those members were typed
`IAdtResponse<string>` in the contract until `@mcp-abap-adt/interfaces` 44.0.0,
so the contract had chosen the document and no reading could have been offered
for them. Now each result is a type parameter, and every one is filled from the
injected set:

`whereUsedScope`, `folders`, `objectStructure`, `activation`, `run`, `results`,
`deletionCheck`, `deletion`, `query`, `columns`, `contents`, `discovery`,
`source`, `metadata`, `include`.

`modifyWhereUsedScope`, `supportsSourceCode` and `getObjectSourceUri` take none
and never will: they make no request, so there is no answer for a strategy to
read.

### Unchanged

**No member answers differently.** Every one of the fifteen new slots defaults
to the shape that member already produced — `rawDocument` for fourteen of them,
and `activationRunId` for `activateObjectsGroup`, which is what it already
applied. `wireItself` still hands back the whole exchange.

## [18.0.2] - 2026-09-08

**Documentation only — what `FINDING_STATS` counts, measured twice instead of
once.**

The ATC client returns the server's triple verbatim and says so, and until now
it also said that which position means which severity had been seen exactly
once. That was true when it was written. It is not any more, and a consumer
reading the published docs would still be told to treat the ordering as
unknown.

### Documentation

- **`docs/usage/CLIENT_API_REFERENCE.md`** and the JSDoc on
  `IAtcRunResult.findingStats`: a worklist with one priority-3 finding read
  `"0,0,1"`, and a worklist with one priority-2 finding read `"0,1,0"` (the ABAP Cloud system, 2026-09-08). Two points, and `(priority 1, priority 2, priority 3)` is
  the only ordering that fits both. A non-zero **first** position has still
  never been observed, which is why `findingStats` remains a string rather than
  becoming `{ errors, warnings, infos }` — naming the fields would publish a
  guess about the one position nobody has watched the server fill.

### Unchanged

No behaviour changed, and no API. `src/runtime/atc/types.ts` carries no runtime
export at all — the diff there is a comment. Everything else in this release is
test and probe material, which the package does not ship: an ATC integration
test, the shared class it runs against, and the check-variant probe that
produced the measurement above.

## [18.0.1] - 2026-09-08

**Documentation only — 18.0.0 shipped without the migration note it owed.**

This repository's rule for a breaking release is a note saying what a consumer
on the old contract must now do. 18.0.0 is forty-odd breaking entries listed in
the order they were made, which is the wrong order for someone holding 17.x code
that has stopped compiling.

### Documentation

- **`docs/usage/MIGRATION-18.0.md`** (new): organised by what a consumer has to
  change, with the 17.x call beside its replacement — the write sequence is
  theirs now, every member answers instead of throwing, eight types have no
  source and answer `readMetadata`, `delete` no longer asks permission for you,
  a write states what it needs, timeouts and the session, and the smaller
  removals as a table. It ends with the three questions that resolve almost
  every compile error.
- `README.md` carries the notice, and `docs/README.md` the link.

### Packaging

- **`docs/usage` now ships in the package** (+172 KB on a 3.0 MB tarball). The
  migration note is no use to a consumer if reading it means leaving their
  editor for GitHub, and the same holds for the API reference and the object
  lifecycle beside it. The rest of `docs/` — architecture, development,
  discovery dumps — is for contributors and stays on GitHub.

### Upgrading

Nothing to do. Patch over 18.0.0: no source, no declaration, no behaviour.

## [18.0.0] - 2026-09-08

Requires `@mcp-abap-adt/interfaces@^39.0.0`.

**Every member answers the contract, issues one request, and the reading is
yours.** 17.0.0 moved `getUtils()` onto `IAdtResponse` and said the per-type
handlers had not followed; this is them following, plus the decisions the
contracts made in 30.0.0 through 34.0.0 — one member per endpoint, the result
shape injected into the implementation once rather than chosen at each call, and
the sequence around a write handed back to the consumer.

### Breaking

- **BREAKING: no client-side deadline by default.** Every request this library
  makes carried `timeout: 45000` — 436 of them — and `SAP_TIMEOUT_DEFAULT` now
  defaults to `0`, which the HTTP clients here read as "do not abort".

  Aborting a request the server is still executing costs more than it saves.
  Measured on an ABAP Cloud system: `POST /deletion/delete` was aborted at 45 s, the
  retry came back `400 … Session Timed Out or Not Found` **with a new session
  cookie**, and everything after it ran in a session nobody asked for. Of 794
  responses in that run, 30 carried `set-cookie` — 29 were `_action=LOCK`
  binding a stateful session, and the 30th was that error.

  The damage is not the failed request. Over HTTP a session is two layers: the
  ICF one the cookie addresses, and the ABAP one beneath it that holds the
  enqueue locks. An abort replaces the first and strands the second — the lock
  handle dies, the lock does not, and nothing can reach it again. That is the
  same effect already recorded here as "a session recycle does not clear it;
  only the unlock does". RFC never shows it, having one ABAP session for the
  connection's lifetime and no ICF layer to replace.

  **A caller who wants a deadline still has one** — `IAdtOperationOptions.timeout`
  per call, `SAP_TIMEOUT_DEFAULT` for a system-wide floor. What is gone is this
  library choosing it for them, which is the rule it already follows for the
  lock window and the operation sequence.

  That per-call promise is now kept, which it was not when this entry was first
  written. The low-level functions take positional arguments and end in
  `makeAdtRequest({ …, timeout: getTimeout('default') })` at 444 places, none of
  which could see the option — so `options.timeout` did nothing anywhere except
  a service binding's publication, and a caller who wanted a deadline had a
  documented parameter that was ignored and an environment variable that was
  process-wide. A member wraps its connection once now
  (`withCallTimeout`, `src/utils/callTimeout.ts`) and everything below inherits
  the deadline, including low-level functions that issue more than one request.
  287 members across 36 files; `undefined` returns the connection itself, so a
  caller who asks for nothing gets exactly what they had. A parameterised guard
  asserts, for every member that declares an options bag, that the number the
  caller passed is on every request the member issues.

  A request that genuinely hangs now waits for the server or for TCP. That is
  the trade, made deliberately: the abort ended nothing server-side, it only
  ended what this side knew.

- **A failed lock window restores the session.** `LockCapability` and
  twenty-six handlers set the session stateful, ran the request, and set it back
  as the last statement of the success path — so a refused `LOCK` left the
  connection stateful. The connection is shared, so the next unrelated request
  went out inside a session nobody asked for, and what the server takes during
  such a request is held until that session ends. The rationale for the
  success-only form named three cleanup layers, and the third of them — the
  operation chains' catch blocks — is what this release removed. One atom now
  holds the invariant (`inStatefulSession`, `src/core/shared/capabilities/statefulSession.ts`),
  41 unprotected windows became 0, and a guard that refuses every request
  asserts it for both members of every lockable type. That guard found seven
  sites a mechanical sweep had missed, because they spell the call
  `setSessionType?.(`.

- **A write takes its source from `options.sourceCode` and nowhere else.**
  Sixteen `update`/`updateMetadata` implementations read
  `options?.sourceCode || config.sourceCode`, so one value had two channels and
  the contract documented one. `AdtProgram.create` had the same expression and
  handed the result to a function that ignores it — the POST carries metadata
  only — and `AdtBehaviorImplementation.update` had three channels, of which
  nothing in this repository ever set two.

  `config.sourceCode` stays on the config types, because `check` needs it and
  has nowhere else to get it: a syntax check compiles a source that is not on
  the server yet. Its meaning is now single — the source being checked, not a
  second way to write.

  ```typescript
  // before — either worked
  await cls.update({ className, sourceCode }, { lockHandle });
  await cls.update({ className }, { sourceCode, lockHandle });

  // now — the second one
  await cls.update({ className }, { sourceCode, lockHandle });
  ```

  A write with no `options.sourceCode` is refused before the request, as it
  always was when neither channel carried one.

  **Two more creates were handing a source to a function that ignores it.**
  `getTable().create()` passed `ddl_code` and `getDdl().create()` passed
  `ddl_source`; `createTable` reads five fields and `createDdl` seven, and
  neither reads those. Same silence as the program's, found by looking for the
  same expression. Both are gone from the call.

  The type-specific channels that remain are the class includes and the DDL
  configs — `testClassCode`, `localTypesCode`, `definitionsCode`, `macrosCode`,
  `ddlCode`, `ddlSource` — which callers and tests do set, and which are a
  separate decision from this one.

- **A write states what it needs.** Every implementation of `IAdtUpdatable` and
  `IAdtMetadataUpdatable` now names its own config instead of inheriting a
  `Partial` the atom applied on everyone's behalf. For the 37 types whose write
  really is all-optional nothing changes but the spelling —
  `IAdtUpdatable<Partial<IClassConfig>, …>` — and for the one where it is not,
  the requirement is finally sayable: a service binding's `update` is its
  publication job, and `IServiceBindingPublicationConfig` demands the binding
  name and the protocol that selects the endpoint. Previously the class narrowed
  the parameter and the interface let the bad call through anyway, because
  method parameters are bivariant; it compiled and threw before the wire.

- **One endpoint, one member — the operation chains are gone.** A member issues
  exactly one ADT request. `create` is the POST; `update` is the write and
  carries `options.lockHandle` as given; `delete` is the DELETE. None of them
  validates, checks, locks, polls for readiness, activates or rolls back any
  more, and none of them touches `connection.setSessionType()`.

  A multi-step operation is the consumer's sequence, because it is the consumer
  that knows what belongs between the steps and what a failure at each one
  means:

  ```typescript
  // before — one call, six requests, and no way to see or steer them
  await client.getClass().create(config, { activateOnCreate: true });

  // after — the calls are yours, and every one answers
  const cls = client.getClass();
  await cls.create(config);

  const locked = await cls.lock(config);
  if (!locked.ok) throw new Error(locked.getError().message);
  const lockHandle = locked.getResult().value;
  try {
    await cls.update(config, { sourceCode, lockHandle });
  } finally {
    await cls.unlock(config, lockHandle);
  }

  await cls.activate(config);
  ```

  **Passing no lock handle is allowed.** Whether an unlocked write is accepted
  is ADT's judgement about that object on that system, and its refusal comes
  back in the answer. The seven low-level writes that used to throw
  `lockHandle is required` before reaching the wire no longer do — they were
  turning a server verdict into an exception the caller could not read.

- **`activateOnCreate`, `activateOnUpdate` and `deleteOnFailure` are gone** from
  `IAdtOperationOptions` (interfaces 34.0.0). They asked for extra steps, and
  there are none left to ask for. Call `activate()` when you want the object
  active. Nothing needs a rollback: a `create` that answers a result made
  exactly one object, and one that answers a failure made none.

- **`checkDeletion()` is a member of `IAdtDeletable`, on 30 types.** The
  deletion approval ADT wants before a delete used to run inside `delete()`,
  where a caller could neither skip it nor read what it said. Call it yourself:

  ```typescript
  const approved = await client.getClass().checkDeletion(config);
  if (!approved.ok) throw new Error(approved.getError().message);
  await client.getClass().delete(config);
  ```

  Deleting without it is allowed — ADT answers its own refusal. What you lose is
  the reason: the check's document names what still points at the object.

  It is not a capability of its own. Almost everything created can be removed;
  what varies is the *moment* — something still references it, a transport holds
  it, another user holds its lock — and every one of those is the server's to
  answer. So anything that can be deleted can be asked, and the two members are
  one atom.

  **It reads its own document.** Every result set that carries the member gained
  a `deletionCheck` strategy beside `check`, defaulting to `rawDocument`, and
  the contract's third type parameter comes from that slot. The two are
  different documents from different endpoints — `chkl:messages` from
  `POST /checkruns` against `del:checkResponse` from `POST /deletion/check` —
  and a consumer who injects a parser for their check runs must not have it
  handed a deletability verdict.

  **Not every type asks the deletion service.** A transport request cannot:
  `/sap/bc/adt/deletion/check` answers `No URI-Mapping defined for URI
  /sap/bc/adt/cts/transportrequests/…` — a fact about the address, not about the
  request. `AdtRequest.checkDeletion` reads the request itself instead, where
  the two things ADT actually requires (empty, unreleased) are stated. Measured
  on the ABAP Cloud system; a standalone include and a metadata extension *are*
  resolved by the service, and answer as a class does.

  Measured on an ABAP Cloud system: the check is asked about a **URI**, and its
  answer names the type and package it resolved that address to. A type with an
  address has something to ask with, whether or not its own delete goes through
  the deletion service — which is how `getInclude()`, `getMetadataExtension()`
  and `getRequest()` came to offer it.

- **Seven types no longer declare `IAdtDeletable`**, because they do not delete:
  `getLocalTestClass()`, `getLocalTypes()`, `getLocalDefinitions()`,
  `getLocalMacros()`, `getMessageClassMessage()`, `getUnitTest()` and
  `getCdsUnitTest()`. Removing any of them is a **write of the parent** —
  `delete()` on a class include is literally `update({ testClassCode: '' })`,
  and removing a message rewrites its message class. There is no resource to
  DELETE and none to ask about; the deletion service resolves a *message class*
  and knows nothing of the rows inside it.

  The concrete classes keep a `delete()` as the name for writing emptiness, but
  the contract the factory hands back no longer declares it. **A caller reaching
  it through the factory writes the empty content instead**, which is the
  operation ADT actually offers:

  ```typescript
  // before
  await client.getLocalTestClass().delete({ className: 'ZCL_X' });

  // after
  await client.getLocalTestClass().update(
    { className: 'ZCL_X', testClassCode: '' },
    { lockHandle },
  );
  ```

- **Two endpoints that were reachable no other way became members**, and both
  ended up with the names the resource split gave them: writing a function
  include's `/source/main` is `update` (its `finclude` document is
  `updateMetadata`), and the generated shell that binds a behavior
  implementation to its definition is written with the **class's** `update`,
  from the exported `mainSourceFor`. The `updateSource()` and `updateMain()`
  names existed briefly on this branch and are not in the release.

- **Removed for being compositions rather than requests:**
  `AdtServiceBinding.createAndGenerateServiceBinding()` (call `create` then
  `generateServiceBinding`), and the implicit unpublish inside a binding's
  `delete()` — a published binding is unpublished with
  `update({ desiredPublicationState: 'unpublished' })`, which is a call whose
  answer you can see.

- **`AdtUnitTest` and `AdtCdsUnitTest`: `create` is the container class's POST
  and `validate` is its name validation.** Writing the tests into the class is
  `getLocalTestClass().update()`, and the class must be active before its
  include can be locked — an order that is not free, which is exactly why it
  belongs to the caller rather than to a chain it cannot see into.

- **`switchOn` / `switchOff` on a feature toggle answer the toggle's own
  response**, not a runtime state read after it. Use `getRuntimeState()` for the
  state.

- **`AdtMessageClassMessage` keeps its chain, and is the only member that does.**
  A message is a row inside its class's document: the write is one PUT, but it
  needs two lock handles and a read-modify-write of XML this library assembles.
  Making it single-request would mean publishing that assembly.

- **`getInactiveObjects()` takes its reading from the result set.** It is one
  GET with one answer, which is exactly what an `IResultStrategy` types, and it
  was the last such member answering a shape nobody could change. `IUtilResults`
  gained an `inactive` strategy, `getUtils(results)` declares
  `IAdtGroupLifecycle<ReturnType<R['inactive']>>`, and the `includeRawXml` flag
  is gone with the split — a consumer who wants the document passes
  `rawDocument`, the same removal that flag got on `getWhereUsedList`.

  `getPackageContents`, `getPackageHierarchy` and `getWhereUsedList` keep their
  fixed readings, and the reason is measured rather than habitual: each makes
  *several* requests — one node-structure request per object type plus a walk
  into subpackages, or the scope then the search — and assembles one shape from
  all of them. `IResultStrategy<T> = (answer: IAdtWireResponse) => T` cannot
  type that. A consumer who wants another shape implements
  `IAdtPackageBrowsing` or `IAdtInformationSystem` themselves; that the factory
  cannot hand them one is a gap in the composition, recorded as open in the
  contracts package's `DECISIONS.md` rather than claimed to be solved here.

- **Every member answers `IAdtResponse<T>`.** `client.getClass().create(...)`
  and its neighbours return a result or a failure instead of a state object, and
  signal a refusal in the answer instead of throwing. Reading the result without
  narrowing on `ok` does not compile.

  ```typescript
  // before
  const state = await client.getClass().create(config);
  if (state.errors.length) { /* … */ }

  // after
  const answer = await client.getClass().create(config);
  if (!answer.ok) throw new Error(answer.getError().message);
  answer.getResult().value;
  ```

- **The `IXxxState` types are gone**, all twenty-eight of them, along with the
  stored envelopes on them (`createResult`, `updateResult`, `checkResult`,
  `readResult`, `validationResponse`, `transportResult`, …) and the `errors`
  array. A member answers one value; a failure is the other half of the answer.

- **`AdtFailureOrigin` has two values**, `'connection'` and `'refusal'`, and
  `IAdtError.cause` is gone. `'parse'` described *this library* failing to read a
  document, which is not a verdict about the server — it pointed callers at a
  system that had answered them correctly. That case throws `AdtParseError` as
  itself now, and so does a consumer's own reading.

- **The reading is injected once, at construction.** Every `parse` parameter and
  every overload taking one is gone: `readWith(parse, …)`, `listNodes(parse)`,
  `search(query, parse)`. Pass a result set to the factory instead:

  ```typescript
  import { classDocuments } from '@mcp-abap-adt/adt-clients';

  const parsed = client.getClass({
    ...classDocuments,
    source: (answer) => myParser(String(answer.data)),
  });
  ```

- **One endpoint, one member.** Removed for having a twin over the same request:
  `AdtUtils.searchObjects` (use `search`), `AdtRequest.listNodes` (use `list`),
  `Profiler.readWith` (implement `IProfiler`), `AdtServiceBinding`'s eight
  `xxxServiceBinding` duplicates (use the atoms: `create`, `read`, `update`,
  `delete`, `activate`, `check`), and `getWhereUsedList`'s `includeRawXml` flag
  (use `getWhereUsed`, which answers the document).

- **Result shapes moved to this package.** `ISearchResult`, `IWhereUsedListResult`,
  `ITransportTree` and its four node types, `IRepositoryNodeContents`,
  `INamedItem`, `IPackageHierarchyNode`, `IObjectReference`,
  `IInactiveObjectsResponse`, `ObjectVersion`, the feed/ATC/trace shapes and the
  abapGit ones now come from `@mcp-abap-adt/adt-clients` rather than from
  `@mcp-abap-adt/interfaces`. A contract carries what is needed to use or replace
  it; a shape a replacement reading would not produce is neither.

- **`AdtRuntimeClientExperimental` is deleted.** It was `class X extends
  AdtRuntimeClient {}` — an empty body, a rename wearing a class. Use
  `AdtRuntimeClient`.

- **`AdtAuthorizationField` no longer claims `IAdtTransportAware`.** The APS IAM
  endpoint exposes no transport resource; `readTransport()` re-read the object at
  its own URL and returned that.

- **`AdtFunctionInclude.readSource()` is gone.** `read()` is the source, as the
  contract says of an object that has one.

- **`publishODataV2` and `unpublishODataV2` are gone.** They were two method
  names for one endpoint with a `serviceType` parameter, and both issued a GET
  to a `…jobs` URL that Eclipse POSTs to — so neither was the publish they were
  named for. `update({ desiredPublicationState, serviceType })` covers odatav2
  and odatav4 alike.

- **`getODataV2ServiceBinding` and `getODataV4ServiceBinding` are one member:**
  `getServiceGroup({ objectname, serviceType, … })`. Same defect, next door. Its
  `Accept` now carries v1 as well as v2, as Eclipse sends it; v2 alone is a 406
  on a system that serves only v1.

- **The capability guard counts requests now, and found seven members that
  make more than one.** Naming the right request proves it happened, not that it
  happened alone — a member that reads the object and then writes it passed
  every assertion the guard had. Two kinds turned up, both recorded as named
  exceptions rather than quietly allowed:

  - **read-modify-write**, which is ADT's shape and not a choice: a domain, a
    data element, a table type, a package, a message class, an authorization
    field and a function group *are* their document, and the endpoint takes it
    whole, so changing one field is GET, patch, PUT. A caller holding the whole
    document passes `options.xmlContent` and skips the read;
  - **`getSystemInformation()`**, which decides cloud or on-premise and is
    cached per client — a request, but not a step of the operation.

  Everything else issues exactly what its capability names. The rule now fails
  a build rather than a review.

- **BREAKING: publishing takes the binding and the protocol, and nothing else.**
  `serviceType` is **required** — it selects the endpoint, `odatav2` or
  `odatav4`, and a caller holding a binding knows it from the variant. The
  service name and version are **not accepted any more**: the job is posted with
  no query string, to a body naming the target by type and name, so there is
  nowhere for them to go.

  ```typescript
  await bindings.update(
    { bindingName: 'ZAC_SRVB01', desiredPublicationState: 'published',
      serviceType: 'odatav4' },
    { timeout: 300_000 },
  );
  ```

  **The signature says so.** `update` on a binding takes
  `IServiceBindingPublicationConfig`, not `Partial<IServiceBindingConfig>`:
  `serviceType` is required and `desiredPublicationState` is
  `'published' | 'unpublished'`. Both calls that used to compile and then throw
  before the wire now fail to compile, which is where a caller meets them.

  Mid-branch this member read the binding first and filled all three in from its
  own document. That read made one member two requests, and the state check it
  also did is the server's answer anyway. A caller who wants to decide
  beforehand reads the binding and looks at `srvb:allowedAction`.

- **`desiredPublicationState: 'unchanged'` is refused by `update`.** A binding's
  update *is* its publication, so there is no request that changes nothing. It
  stays legitimate on a binding's *config*, where it says a create should not
  publish.

- **`AdtServiceBinding` gains `lock()` and `unlock()`**, and the manifest's
  claim that "ADT offers no lock for a service binding" is retired — measured
  from Eclipse, it takes one: `_action=LOCK&accessMode=MODIFY` before a publish
  job, `_action=UNLOCK&lockHandle=…` when the editor closes. Publishing is what
  editing a binding is.

  **The library does not take it for you.** How long a lock is held is a policy
  — an editor holds one across several publishes, a script for one call — and
  the connection is shared. See "Service bindings: publishing is the editing" in
  `docs/usage/CLIENT_API_REFERENCE.md` for the shape a consumer writes.

- **`IAdtServiceBinding` is gone from `@mcp-abap-adt/interfaces`**, and
  `IServiceBindingPublicationParams` / `IServiceGroupParams` are declared in this
  package. A per-object interface that restated the capability atoms told a
  consumer nothing the atoms did not, and it named two members that no longer
  exist.

- **`AdtInclude.delete` takes no lock handle, and `deleteInclude` lost the
  parameter.** A `PROG/I` include was the one type deleted with
  `DELETE /programs/includes/<name>?lockHandle=…`, and the file said so: "requires
  a lock, like every other ADT deletion". Both halves were wrong. A lock is what
  an *update* needs; a deletion is `POST /deletion/check` then
  `POST /deletion/delete`, which every other type here already used, and an
  existing lock does not let a delete through — it blocks it.

  So the endpoint answered `400 Parameter lockHandle could not be found` to every
  caller that had none, which is every cleanup, since nothing locks an object in
  order to remove it. `Include - Full workflow` failed that way on both
  transports.

  Measured on premise (BASIS 816) against a leftover the broken suite had left behind — no lock
  taken, no stateful session:

  ```
  POST /sap/bc/adt/deletion/check   -> del:isDeletable="true" adtcore:type="PROG/I"
  POST /sap/bc/adt/deletion/delete  -> del:isDeleted="true"
  ```

  `options.lockHandle` is gone from the signature rather than ignored, so a
  caller cannot pass one and believe it mattered. As everywhere else, `200` from
  the deletion service means accepted — `del:isDeleted` in the body is the
  verdict.

- **`AdtRequest.create()` answers the created request**, not its document:
  `{ transportNumber, description, type, targetSystem, owner, uri, … }`. The
  low-level `createTransport` hands the document on and `parseCreatedTransport`
  is its shipped reading — it used to parse inside the writer and return the
  object in place of the response, so the reading had nothing to read.

### Fixed

- **`withLongPolling` never reached the wire for five reads.** The four
  class-include reads — `definitions`, `macros`, `testclasses`,
  `implementations` — and `getBehaviorImplementationImplementations` took
  `IReadOptions`, used it for `accept`, and never asked about long polling. A
  caller set the option and nothing happened.

  What they had in common is the separator. Their URL already carries
  `?version=…`, so the `'?withLongPolling=true'` literal used elsewhere in that
  layer could not be reused, and they dropped the option rather than joining it
  correctly. `longPollingQuery(url, wanted)` now holds that decision in one
  place.

  The other 23 reads taking `IReadOptions` were never affected: they hand it to
  `objectSourceWire`, `objectMetadataWire`, a local `buildQuery` or
  `getClassTransport`, and all four read it. A count of 28 comes from grepping
  bodies for the literal without following the delegation.

  Pinned by ten unit tests asserting the whole URL, not merely that the
  parameter appears in it — a second `?` is silently wrong, since SAP reads the
  query up to it and ignores the rest. Unit coverage was necessary because the
  integration suites cannot catch this: one full the on-premise system run put 47 class-include
  reads on the wire and not one asked for long polling, because no caller sets
  it.

- **A `deleteOnFailure` create deleted the object it had just made.** The
  rollback was registered with `chain`'s `onScopeEnd`, which runs on every path
  including success, and its `created` guard was true by then. Twenty-four
  handlers. Fixed by naming the two kinds apart — `chain` gained `onFailure`
  beside `onScopeEnd` — and then removed entirely with the chains themselves: a
  `create` that is one POST has nothing to roll back. Recorded because the
  defect shipped, and because the shape that produced it (cleanup and rollback
  sharing one registration) is worth recognising elsewhere.

- **A refused activation was reported as a connection failure.** Every activation
  path threw a plain `Error` for the `<msg type="E">` ADT delivers inside a 200,
  and `recogniseFailure` classified it `origin: 'connection'` — a caller told to
  check a network that had worked. The writers hand the answer on, and all
  forty-four `activate` call sites default to `activationRefusal`.

- **`AdtEnhancement.readTransport` and `AdtTransformation.readTransport` read the
  object**, not the transport. `getEnhancementTransport` and
  `getTransformationTransport` were still there, unused.

- **The authorization field and the feature toggle polled `version=active` after
  a write they had not activated** — the version the update cannot have changed.

- **`AdtUnitTest.validate` took the create path on any failed read**, so a 500
  validated a NAME for a class that already existed. Only an empty body and a 404
  mean absence.

- **`AdtScalarFunctionImplementation.validate` lost its `validationUnsupported`
  default**, reporting a rejected name where the system simply has no validation
  resource.

- **`AdtFunctionModuleLegacy.delete` passed `(module, group)`** to a lock taking
  `(group, module)`.

- **A publish or unpublish job's own verdict was thrown away.** `POST
  …/{serviceType}/publishjobs` answers `<SEVERITY>` and `<SHORT_TEXT>` in an
  `asx:abap` envelope — measured: `OK` / `ZAC_SRVB01 published locally`. The
  member answered the document and a caller checking `ok` learned only that the
  request completed. `publicationRefusal` reads it, and is the default `analyse`
  for the publication path.

- **`LockCapability.lock` and `Profiler.read` classified caller errors as
  connection failures.** A missing name and a view the family does not have are
  the caller's mistake and throw before any request. The first full run against
  a system found the same shape across `AdtUtils`: an empty object name, a
  missing SQL query, a type with no source resource — every low-level guard
  threw inside the request `answering` runs, so it came back as
  `origin: 'connection'`. They are raised in the contract members now.

- **`rawDocument` answered `[object Object]` for every JSON endpoint.** The
  transport parses `application/json` on the way in, so `answer.data` is an
  object by the time a reading sees it; it is re-serialised rather than
  stringified. The DSFI source read is the member this was visible on.

- **Twenty-two low-level `delete` functions replaced the server's document**
  with `{ success: true, …, message: 'X deleted successfully' }` — a sentence
  this library wrote about a call it had not read. They hand the response on.

- **Every successful package delete was reported as a refusal.** `AdtPackage`
  used `deletionRefusal` for the delete step as well as the check, but a check
  answers `del:isDeletable` and a deletion answers `del:isDeleted` — so the
  check parser found no flag and defaulted to refusing. `packageDeletionRefusal`
  reads the deletion result, and treats an empty body as nothing said.

### Added

- **`src/index.readings.ts`** — the injection surface. The strategy
  implementations (`rawDocument`, `nothing`, `wireItself`), one `IXxxResults`
  interface and `<type>Documents` default per object type, the shapes those
  readings build, and the two error strategies a caller's own `analyse` can defer
  to (`activationRefusal`, `deletionRefusal`). Without it the seam the contracts
  name is unreachable from outside the package.

- **`chain`'s `onFailure`** — a rollback that runs only when the chain fails.
  One member uses `chain` now (`AdtMessageClassMessage.writeClass`); the helper
  stays exported because a consumer composing its own sequence wants the same
  unwind, including the visibility of a rollback that could not complete.

- **`parseCreatedTransport`** — the reading of a transport create response.

### Documentation

- **[`docs/usage/OBJECT_LIFECYCLE.md`](docs/usage/OBJECT_LIFECYCLE.md)** — the
  flow **you** compose: create → lock → update → unlock → activate. What
  `create()` does and does not do (it makes the object shell, and nothing else),
  that `update()` is the write with the lock window around it as a `try/finally`
  of your own, that `delete()` takes no lock and stands beside `checkDeletion()`,
  and the places the flow does not hold — a service binding, which is published
  rather than edited, and a transport request, which is not a locked object.

- **`README.md`, `CLAUDE.md`, `docs/README.md`,
  [`STATEFUL_SESSION_GUIDE.md`](docs/usage/STATEFUL_SESSION_GUIDE.md),
  [`CLIENT_API_REFERENCE.md`](docs/usage/CLIENT_API_REFERENCE.md) and
  `TROUBLESHOOTING.md` (since merged into [`ERRATA.md`](docs/usage/ERRATA.md))** — every example that
  passed an option to run a step now makes the call. The session guide states
  the invariant that replaces the old automatic handling: only `lock` and
  `unlock` change the session type.

### Migration

1. Narrow on `ok` at every call site. `answer.getResult()` does not exist on the
   failure half and `answer.getError()` does not exist on the success half, so
   the compiler finds them all for you — **in typed code**. It does not find
   them in JavaScript, or anywhere a value is held as `any`: there,
   `if (result !== undefined)` still compiles and is now always true, because a
   member always answers an object. This package's own JavaScript test harness
   broke exactly that way and reported creating objects it never created, so
   search for `!== undefined` and `if (result)` around calls you migrate.
2. Replace `state.errors` checks with `!answer.ok`, and `state.xxxResult` reads
   with `answer.getResult().value`.
3. Replace `try/catch` around a refusal with the failure half. Keep a `catch` for
   `AdtParseError` — an answer this library could not read still throws.
4. Move result-shape imports from `@mcp-abap-adt/interfaces` to
   `@mcp-abap-adt/adt-clients`; the shapes themselves are unchanged.
5. Replace a `parse` argument with a result set passed to the factory.
6. If you branched on `origin === 'parse'`, catch `AdtParseError` instead.
7. **Write the sequence a chain used to run for you.** A create that must end
   active is now `create` → `lock` → `update` → `unlock` → `activate`, and each
   one answers. Drop `activateOnCreate` / `activateOnUpdate` and call
   `activate()`; drop `deleteOnFailure` and, if your own sequence can stop after
   the POST, call `delete()` on that path yourself.
8. **Pass `lockHandle` to every `update` and `delete` that needs one.** The
   member no longer takes a lock, and it no longer refuses when none was given:
   a write without a handle goes to ADT, and ADT decides. If your calls start
   coming back with lock refusals from the server, that is the missing step.
9. **Call `checkDeletion()` before `delete()`** where you relied on the delete
   refusing an object something still points at.
10. **Rename `read`/`update` to `readMetadata`/`updateMetadata` on the eight
    document-only types**, and check the two whose `update` changed which
    resource it writes (`getFunctionInclude()`, `getFeatureToggle()`). The
    compiler finds the first group for you; it cannot find the second, because
    the call still type-checks and writes somewhere else.
11. **Replace `delete()` with `update()` on the seven types that do not delete**
    — the four class includes, a message-class message, and the two unit-test
    handlers. Writing empty content is what removing them has always meant, and
    the contract now says so.

## [17.0.0] - 2026-09-02

Requires `@mcp-abap-adt/interfaces@^28.0.0`.

### Licence

- **This package is now `LGPL-3.0-only`.** It was MIT through 16.x, and those
  versions stay MIT — a licence change is not retroactive, and anyone already
  using 16.x under MIT keeps that grant for 16.x.

  The library licence of the GNU family, chosen for what it does *not* ask:
  linking it into your own program — importing it, as every consumer of an npm
  package does — does not put your program under the LGPL. What it asks is that
  changes to this library stay free and that your users can substitute their own
  build of it.

  Both texts ship in the package: `LICENSE` is the LGPL, `COPYING` is the GPL it
  is written on top of. The LGPL is a set of additional permissions over the GPL,
  so it cannot be read without both.

  Copyright © 2025–2026 Oleksii Kyslytsia.

**Breaking in three ways, and the third is a behaviour change no signature shows:**
six public methods are gone, `getUtils()` returns contracts instead of the class,
and a refusal SAP sends with a 2xx now throws where it used to be reported as
success.

### Changed

- **BREAKING: `getUtils()`'s members answer `IAdtResponse`, and a failure comes
  back instead of flying past.**

  ```typescript
  const answer = await client.getUtils().search({ query: 'ZCL_*' });

  if (answer.ok) {
    answer.getResult().value;      // ISearchResult[]
  } else {
    answer.getError().origin;      // 'connection' | 'refusal' | 'parse'
    answer.getError().message;     // what SAP said
  }
  ```

  All 22 asynchronous members. `ok` is what makes the check compulsory: an
  exception is invisible to the type system, and a caller who never learns a
  failure path exists is the one this contract is for.

  The default error strategy recognises three origins, and they are not
  decoration — a caller cannot act on "something went wrong". Reauthenticate, ask
  the server something else, or fix a parser are three different days of work.

  **A consumer's own parser is outside that classification.** An exception from
  the strategy they passed to `search(criteria, parse)` surfaces as itself,
  untouched: it is not the library's failure to describe. The first version of
  this ran the parser inside the classifier, which labelled their bug
  `origin: 'connection'` — advice to reauthenticate, over a defect in their own
  code.

- **BREAKING: the transport frame is `IAdtWireResponse`** throughout, matching
  interfaces 28.0.0. 320 files renamed; the type is unchanged, only its name and
  what it is allowed to mean. `IAdtResponse` now names the answer a member gives.

- **`AdtUtils` no longer declares `IAdtSearchable`.** That atom says
  `search(criteria): Promise<ISearchResult[]>` and `IAdtInformationSystem` says
  the same member answers `IAdtResponse`. One class cannot satisfy both, and the
  compiler said so. The atom migrates with the rest of the interfaces package,
  member by member; until it does, the information system is what `getUtils()`
  hands out and therefore what this class answers to.

- **`AdtClientLegacy.getUtils()` answers the contract too**, and its refusals are
  failures rather than throws. Both were broken in the same way and neither
  failed a check: an unannotated override infers the class, so the published
  `.d.ts` handed out `AdtUtilsLegacy` while the modern client handed out the
  intersection — the class satisfies the contract, so the compiler was content
  and the legacy surface quietly exposed members the contract does not carry.

  `getSqlQuery` and `getTableContents` on a legacy system now answer
  `origin: 'connection'` — the endpoint is not there, which is the same remedy as
  an unreachable host and a different thing from a server refusing about an
  object. Throwing would have made one implementation of a member behave unlike
  the other for a reason invisible in the type.

- **`orThrow()` marks the boundary with code that has not migrated.** The
  per-type handlers still return state objects and signal failure by throwing,
  and the low-level helpers pass a wire response around. Every use of `orThrow`
  is a call site that has not moved, which makes the remaining work countable
  instead of invisible — 11 files today, and each one is deleted rather than
  edited when its caller migrates.

### Added

- **`TransportSearchConfigurationMissing` is now this package's class**, exported
  from the root and `./core`, and no longer imported from
  `@mcp-abap-adt/interfaces`. A contract says what a thing is; a class is one way
  of being it, and shipping one from the contracts package makes "swap in your own
  implementation" untrue for that piece.

  Nothing changes for a caller yet — the class in `interfaces` still exists at
  27.0.0, so the two are separate constructors and `instanceof` against the
  `interfaces` one stops matching what this package throws. **Catch it from here.**
  The removal on the other side is its own release.

  It survives the move where `AdtOperationError` will not, and the difference is
  what each carries: this names one condition, says what to do about it, and hands
  over the `endpoint` a caller needs to act on it.

### Fixed

- **A group deletion that did not delete is now a failure (#136).** ADT answers
  `/deletion/delete` with **200** and a document reporting per object:

  ```xml
  <del:object del:isDeleted="false" adtcore:name="ZADT_BLD_PKG03">
    <del:message del:type="E"><del:text>Package contains 2 objects</del:text></del:message>
  </del:object>
  ```

  The transport succeeded and the body is not an `<exc:exception>`, so the
  refusal check passed it through and `deleteObjectsGroup` answered `ok: true`
  for objects still on the system. It now answers a failure carrying the server's
  own sentence.

  **`checkDeletionGroup` is deliberately unchanged.** Asked "can this be
  deleted", `isDeletable="false"` with a reason is the answer to the question,
  not a failure to answer it — the same reason a probe's "not found" is a result.
  Only a *delete* that reports objects left behind is a failure.

- **`buildObjectUri` maps `DEVC/K` (#137).** It fell through 40 mapped types to a
  fallback that lowercases the type code, producing `/sap/bc/adt/devc/k/{name}`.
  ADT answers that address with `No URI-Mapping defined for URI` — inside a 200,
  where nothing was reading it. Every group operation asked about packages there:
  deletion check, delete, activate. `AdtPackage` has always used
  `/sap/bc/adt/packages/{name}` directly, which is why package CRUD worked while
  the group operations did not.

  Both were found by probing a live system after the release, not by review: the
  deletion check answered "Package contains 2 objects" for a package that has
  two, and "No URI-Mapping defined for URI" for the address we built.


- **A refusal SAP sends with a failing status is now recognised as a refusal.**
  The check only inspected successful answers, because the case it was written
  for was ADT answering 200 with an exception document. A live system answering
  "Resource CLASS Z… does not exist" does it with **404**: the transport throws,
  the document rides along on `error.response`, and nobody read it. The caller
  got `origin: 'connection'` and "Request failed with status code 404" — the
  transport's sentence about itself — while the server's own words sat unread two
  fields away.

  Now `origin: 'refusal'`, with SAP's message, its `adtType`, and the request
  that produced it. A failing status carrying nothing to read is still
  `'connection'`, which is the honest distinction.

  Found by an integration test against a real system. The unit tests were green
  either side of it, because they send the document *I* wrote in the situation
  *I* imagined.

- **`request` is carried on connection failures too.** It was set only for
  refusals, leaving the most common failure the one a caller could not locate in
  a chain of six calls.

- **A package that does not exist is no longer an empty package.** Probed:
  `/repository/nodestructure` answers **200 with zero bytes** for a package that
  does not exist, and 200 with a tree for one that does — the same status, and no
  document to tell them apart. `getPackageHierarchy` built a node out of the name
  it was given, so `getPackageHierarchy('ZZ_NO_SUCH')` answered
  `{ name: 'ZZ_NO_SUCH', children: [] }` — the caller's own input handed back as a
  fact. It now raises, with what the server did and why that is not an empty
  package.

  Only at the root: a *sub*package answering empty is a real package with nothing
  in it, and the parent already proved it exists by listing it.


- **BREAKING: a refusal SAP sends with a 2xx is no longer reported as success.**

  The status code is the channel; the response is the result. ADT answers some
  refusals with a 2xx carrying an `<exc:exception>` document — the request did
  reach the server and come back, so the transport admits it and nothing throws.
  Every layer above then stored that body as a result.

  Measured, with a connection answering 200 and "Object ZNOPE is locked by user
  XYZ" to every request:

  | call | `state.errors` was | the caller was told |
  |---|---|---|
  | `getClass().create()` | 0 | the class was created |
  | `getClass().delete()` | 0 | the class was deleted |
  | `getClass().activate()` | 0 | the class was activated |
  | `getDomain().create()` | 0 | the domain was created |
  | `getClass().read()` | 0 | it was read |
  | `getClass().update()` | threw | "Class may be locked by another user" |

  Five of seven probed chains reported success on a refusal, and three of those
  are writes: a caller believed an object existed that did not, and that one had
  been deleted that had not. The refusal sat in `state.createResult.data` the
  whole time, but nothing said to look — a successful call is not read twice.
  `delete()` went on to issue its second request after the first had already been
  refused.

  The two that did throw invented their own reason and never showed the caller
  `XYZ`, which is the part that makes the message worth having.

  Now `AdtSAPError` is raised the moment such a response arrives,
  carrying **the server's own message**, the document verbatim in `.document`,
  and `.adtType` / `.namespace`.

  **Installed once**, where a connection enters the library, rather than at the
  241 places that assign a response into a state object — a rule applied in 241
  places has 241 chances to be forgotten, and the next member written would be
  the 242nd. It composes with accept negotiation by replacing `makeAdtRequest`
  and calling what it captured, the same shape that wrapper already uses. A
  `Proxy` was tried first and recursed: accept negotiation keys a `WeakMap` by
  the connection object, and a proxy is not its target.

  Unchanged: a failing status still throws from the transport with the full
  response attached, an empty body is still a faithful "nothing", and validation
  is unaffected — its "already exists" answer arrives as a 400, which threw
  before this and throws now.

  **For consumers:** calls that previously returned a state with `errors: []`
  will now throw where SAP refused. That is the point, and it is a behaviour
  change to plan for.

  ```typescript
  import { AdtSAPError } from '@mcp-abap-adt/adt-clients';

  // The per-type handlers still throw — they have not moved to the response
  // contract yet, and this is the change to test first: before it they answered
  // `errors: []` and reported success while SAP had refused.
  try {
    await client.getClass().create({ className: 'ZCL_X', packageName: 'ZP' });
  } catch (error) {
    if (error instanceof AdtSAPError) {
      error.message;          // what SAP said, including who holds the lock
      error.response?.data;   // the answer, untouched
      error.adtType;          // e.g. 'ExceptionResourceNotFound'
      error.request;          // create() issues six calls — which one was refused
    }
  }
  ```

  `getUtils()`'s members are the ones that answer instead of throwing; the two
  paths coexist in 17.0.0 on purpose, and `orThrow()` marks every place still on
  the old one.

  `AdtSAPError` is exported from the package root and from
  `./core`, and the export-surface manifest lists it — the first draft of this
  change threw a class nothing outside the package could name, which makes
  `instanceof` impossible and `.document` unreachable. `adtExceptionIn` and
  `throwIfAdtException` are deliberately **not** exported: a consumer catches a
  refusal, it does not detect one.


- **A refusal from SAP no longer becomes an empty result.** ADT answers some
  refusals with 200 and an `<exc:exception>` document — the transport succeeded,
  so nothing throws. That was harmless while these members returned the response
  and the caller could read it. Typing them put a parser in between, and a parser
  finding no nodes in an exception document reported "nothing here" where the
  server said "no": the message, the type and the document all gone, with no
  status to give it away.

  `fetchNodeStructure` and `getAllTypes` answer a failure carrying `AdtSAPError`'s
  information,
  which carries the server's own message plus the document **verbatim** in
  `.document`, and `.adtType` / `.namespace` when the document names them. A
  refusal whose own XML will not parse is still reported as a refusal, with the
  raw document attached.

  A genuinely empty result stays an empty result. Telling those two apart is the
  whole job — "throw when the parse yields nothing" would make every legitimate
  empty read fail.

  The other two paths were verified rather than assumed: a failing status still
  arrives as a throw carrying the full response (status, headers, body
  byte-for-byte), because nothing here catches it; and `search(criteria, parse)`
  hands the parser the document untouched, so a consumer inspecting the payload
  themselves sees exactly what they saw before.


- **A node id was losing its leading zeros.** The node-structure parser left
  `fast-xml-parser` on its default `parseTagValue`, so
  `<NODE_ID>000010</NODE_ID>` arrived as the number `10` — and that id goes
  straight back to the server as the `node_id` parameter of the next request.
  Codes are strings; only counts are numbers.

  Present in both copies of this parser before they were consolidated, and found
  by a unit test written for the consolidated one rather than by anything the
  compiler could see.

### Changed

- **`AdtUtils.fetchNodeStructure` returns `IRepositoryNodeContents`** and
  `getAllTypes` returns `INamedItem[]`, matching what
  `@mcp-abap-adt/interfaces` promises. Both returned `IAdtResponse` until
  `AdtUtils` was declared `implements` against the atoms and the compiler said
  so. **Breaking** for anyone reading `response.data` off either.

  `childNodes` pairs each object type with the node id holding it, which is what
  makes `contents.childNodes.find((c) => c.objectType === 'PROG/I')?.nodeId`
  expressible — interfaces 27.0.0 exists because the first shape carried the ids
  alone.

- **The node-structure parser lives in `nodeStructure.ts`**, beside the request
  that produces it. It had been copied into `packageContentsList` and
  `packageHierarchy`, identical but for a logger on the catch, and a third copy
  was the alternative. The local `IObjectTypeInfo` twins went with it:
  `IRepositoryNodeChild` from the contract means the same thing, and two
  declarations of one shape drift.

### Known gap

- **`getWhereUsed` is not on the contract, and `getWhereUsedList` cannot replace
  it.** Both hit `/repository/informationsystem/usageReferences`, so one endpoint
  is one member — but their parameters differ: `getWhereUsed` takes a scope
  document the caller already fetched and edited, while `getWhereUsedList` builds
  a scope from flags. A caller running the two-step flow has nowhere on the
  contract to hand their scope back.

  The integration test for that flow therefore constructs `AdtUtils` directly,
  which states the gap rather than hiding it behind a cast. Closing it means
  `IGetWhereUsedListParams` accepting an optional scope document — additive, in
  `@mcp-abap-adt/interfaces`, and not bundled into this release.

### Requires

- `@mcp-abap-adt/interfaces@^27.0.0`.


### Changed

- **`AdtUtils.search()` takes an optional parser.** One endpoint is one member:
  `search` and `searchObjects` issue the same request to
  `/repository/informationsystem/search`, and having both made "how far the
  answer was parsed" a property of which method a caller happened to use rather
  than of the contract. `IAdtInformationSystem` in
  `@mcp-abap-adt/interfaces` therefore names one member with a strategy
  overload, and this implements it:

  ```typescript
  // unchanged — the parsed hits
  const hits = await utils.search({ query: 'ZCL_*' });

  // the document, read by the caller
  const xml = await utils.search({ query: 'ZCL_*' }, (data) => String(data));
  ```

  The parser is handed the **raw body**, untouched, and the same request goes out
  either way — both asserted in `src/__tests__/unit/shared/searchStrategy.test.ts`
  and each proved by breaking the implementation and watching that case fail. A
  strategy that quietly issued a different request would otherwise still return
  the caller's type and still compile.

  `searchObjects()` is unchanged and still returns `IAdtResponse`. It is not in
  the contract, so it will disappear from `getUtils()`'s type when that factory
  narrows to the atoms — a consumer using it for the document moves to the parser
  above and gets a contract instead of a guess at `response.data`.


### Removed

- **BREAKING: six `AdtUtils` methods that nobody called** — `getTypeInfo()`,
  `getTransaction()`, `getBdef()`, `getEnhancements()`, `getEnhancementSpot()`,
  `getEnhancementImpl()`.

  Not "few callers" — none. Every occurrence of those names across this
  repository and its siblings was their own `@example` block, plus one
  `AdtUtilsLegacy` override whose only purpose was to refuse `getTransaction`.
  That override went too, along with four now-unreachable modules under
  `src/core/shared/` (`typeInfo`, `transaction`, `enhancements`,
  `enhancementImpl`) and the internal `getTransaction` re-export from
  `src/core/shared/index.ts`. None of the four was exported from the package,
  so no import path outside these deletions changes.

  Three were a second door to a handler that is already typed, and the same
  request is still one call away:

  ```typescript
  // utils.getBdef('Z_I_MYENTITY', 'active')
  client.getBehaviorDefinition().read({ name: 'Z_I_MYENTITY' }, 'active');

  // utils.getEnhancementImpl('enhoxhh', 'zpartner_update_pai')
  client.getEnhancement().read({
    enhancementType: 'enhoxhh',
    enhancementName: 'zpartner_update_pai',
  });

  // utils.getEnhancementSpot('zspot')  — the removed member fixed the type to 'enhsxsb'
  client.getEnhancement().readMetadata({
    enhancementType: 'enhsxsb',
    enhancementName: 'zspot',
  });
  ```

  Those three calls were compiled against this package before being written
  here; a migration note nobody runs is how the first draft of it got the
  argument shapes wrong twice.

  What changes for a caller besides the name: these return the handler's state
  object rather than the response, and each state names the payload differently
  — `state.readResult` for the behaviour definition, `state.sourceCode` for the
  enhancement source, `state.metadataResult` for the spot metadata. Errors no
  longer throw past the caller; they arrive in `state.errors`.

  Two of those three fields still hold `IAdtResponse`, which is the gap
  `@mcp-abap-adt/interfaces` decision 13 is about, not something this removal
  introduces.

  `getTypeInfo()` was a fourth of that kind: it tried
  `/ddic/domains/{n}/source/main`, then `/ddic/dataelements/{n}`, then
  `/ddic/tabletypes/{n}` and kept whichever answered — three resources
  `getDomain()`, `getDataElement()` and `getTableType()` each read directly,
  without guessing which type the name is.

  Two endpoints lose their only route, and are recorded in the `AdtUtils` header
  so a typed handler can be written if one is wanted:
  `/repository/informationsystem/objectproperties/values?uri=…` (reached by
  `getTypeInfo` with a domain uri and by `getTransaction` with a transaction
  one — the same request about different objects, which is what made two members
  of it) and
  `/oo/classes/{n}/source/main/enhancements/elements`.

  Why remove rather than type: the atoms in `@mcp-abap-adt/interfaces` state
  what a consumer gets, and every member a contract carries is a member each
  implementation must provide. For these six the open question was never which
  result to promise — it was why they were in a contract at all. Adding a member
  when a need appears costs less than carrying six that never had one.


## [16.1.0] - 2026-09-01

Requires `@mcp-abap-adt/interfaces@^26.1.0`.

### Changed

- **`getRequest()` returns `IAdtRequest`, the contract, instead of the concrete
  `AdtRequest`.**

  A class as a return type asserts nothing — it satisfies itself by definition,
  so the factory compiles whatever the class happens to be that day. A contract
  makes the compiler check the handler at the point it is handed out.

  Measured, because the first reason given for this change was wrong. Remove
  `list()` from `AdtRequest`:

  | return type | what fails |
  |---|---|
  | `AdtRequest` | two errors **inside the transport module** — a call site and an `override`. Nothing at the factory. |
  | `IAdtRequest` | `AdtClient.ts: Property 'list' is missing in type 'AdtRequest' but required in type 'IAdtRequest'` |

  Had no internal caller existed, `list()` could have vanished with a green build
  while every consumer lost it.

  Two further consequences, real but not what decided it: a consumer can
  substitute their own handler where the type names a contract, and can intersect
  it with their own types. Neither is possible against a class.

  **Naming the type.** A consumer that needs to write the type down takes it from
  the contract package, not from here:

  ```ts
  import type { IAdtRequest } from '@mcp-abap-adt/interfaces';

  const requests: IAdtRequest = client.getRequest();
  ```

  This package does not re-export interface types — one import point is the
  reason the contract package exists.

  **Not breaking.** `AdtRequest` was never exported — not from the barrels, not
  in the public-surface manifest — so no consumer could name it, and every method
  it has is in `IAdtRequest`.

  Checked against the consumer rather than inferred from the export surface:
  `mcp-abap-adt` calls `getRequest().create()` and `getRequest().list()`, both in
  the contract, and never names the class. That is a source inspection, not a
  compile — it is six majors behind, so nothing here was type-checked against it.

  Recorded as decision 10 in `docs/architecture/DECISIONS.md`, with the reason
  that was wrong kept beside it: the capability guard was *not* blind to the
  concrete returns, and one experiment settles it.

  `getUtils(): AdtUtils` is the other concrete return and is deliberately not
  changed here — 35 methods, which want decomposing into atoms rather than one
  interface with 35 members. Tracked in #109.

## [16.0.0] - 2026-09-01

Requires `@mcp-abap-adt/interfaces@^26.0.0`.

Everything here was found by running the integration suite against an on-prem
system twice — once over HTTP, once over RFC — and chasing what differed. Three
of these defects meant a method could not work at all; each had a test that
skipped, or a comment that named the wrong cause, keeping it green.

### Changed

- **`FeedRepository.variants()` takes a required `category`**, following
  `@mcp-abap-adt/interfaces@26.0.0`.

  It was optional for one release only because the old contract declared no
  parameter and a required one would not have satisfied it — a method the
  published contract told you to call and that could not succeed. The interface
  landed first; the workaround goes with it.

  The runtime check stays: the compiler refuses a missing category, JavaScript
  callers reach the method anyway, and it says so rather than sending the request
  the server answers with `400 ExceptionParameterNotFound`. Same shape as
  `Profiler.read()` refusing a view that does not exist.

### Fixed

- Adding or deleting a message failed outright when the message class had been
  created in the same ABAP session — every time over RFC, where one conversation
  is one session for its whole life.

  `LOCK_MSG` answers 403 "user is currently editing" there. The chain asked for
  it first and treated the refusal as fatal, without trying the other two locks
  the endpoint offers. Measured on premise (BASIS 816): in exactly that situation
  `?_action=LOCK&msgNo=…&onSave=X` is granted, and a save carrying its handle as
  `mc:lockhandle` answers 200. `lockMessageIfGranted` now swallows 403 there —
  and only 403 — and the class-for-message handle stands in. The full lifecycle
  passes over RFC in 2.4 s where it previously spent 33.7 s failing.

- `AdtMessageClassMessage` released its two locks in the wrong order.

  A trace of Eclipse editing a message shows the class `UNLOCK` first and the
  message `UNLOCK_ALL` second. All four release paths here did the reverse —
  both happy paths and both cleanup blocks — behind a comment claiming the class
  lock "must be the final release of the process". The lock order was already
  right; only the release was inverted.

- `AuthorizationField` create and update sent the wrong root element, and every
  write against `/sap/bc/adt/aps/iam/auth` failed with HTTP 500.

  The payload was built as `auth:authorizationField`; the endpoint accepts only
  `auth:auth` — the root it returns itself on a GET — and rejects anything else
  in that namespace with `System expected the element
  '{http://www.sap.com/iam/auth}auth'`. The namespace and every attribute were
  already correct, so the fix is the local name alone, in the one builder that
  create and update share. Confirmed on premise (BASIS 816) over both http and rfc; the same
  POST with only the root changed goes from 500 to 201.

- `FeedRepository.variants()` never worked: `/sap/bc/adt/feeds/variants` requires
  a `category` and the request was sent without one, so it always answered
  `400 ExceptionParameterNotFound`, `SADT_RESOURCE/017`. It takes a category now
  — required, per the **Changed** entry above.

  Its integration test caught that 400 and turned it into a skip, with a comment
  naming the cause correctly. The method was broken and green for as long as
  that stood.

- `AdtFeatureToggle.readMetadata()` turned a 404 into a plain `Error`, so a
  caller could not tell "no such toggle" from "the read broke". The thrown error
  now carries the status.

- `validateFeatureToggleName()` sent `GET /sap/bc/adt/sfw/featuretoggles` — the
  collection, which answers `400 "URI-Mapping cannot be performed"` to a GET —
  and discarded the name, package and description it was given. It now POSTs to
  `/sap/bc/adt/sfw/featuretoggles/validation`, the resource discovery advertises,
  with those three as query parameters.

## [15.0.0] - 2026-08-30

Requires `@mcp-abap-adt/interfaces@^25.0.0`.

### Added

- **`Profiler.delete(traceId)`** — a trace can be taken back out.

  Every entry in the trace feed carries a delete link beside the links for its
  three views, and the `DELETE` it points at answers `200` — measured on an
  on-prem system. Until now a trace could be listed and read and never removed,
  so every profiled run was permanent: the feed grew 58 → 61 across one
  afternoon of integration runs.

  Takes an id or a full URI, like every other trace reader here, so a caller can
  hand back what `list()` gave it without unpicking the URI first.

  **And the integration suites now use it.** Three files run something with
  profiling; before this release none of them could remove what the run wrote,
  which is where the 58 → 61 came from. Each now deletes at teardown, so a red
  test cleans up too, and only ids resolved by `waitForNewTrace` are deleted —
  provably this run's, being the newest entry absent before it. Nothing sweeps
  the feed by diffing it again at the end: on a shared system a trace that
  appeared in between belongs to somebody else.

  **What a missing id does is not measured.** `void` describes the resolved
  value and says nothing about failure — a `404`, or any transport error,
  rejects. Code that must tolerate a missing id has to catch until somebody
  measures a repeat delete.

- **`compareRecordedAt` is now a public export.**

  It already existed, and `src/index.ts` did not re-export it — so the migration
  below could not have been followed. A replacement a consumer cannot import is
  no replacement. Sorting a trace listing needs it: `recordedAt` compared as
  text gets the order wrong across UTC offsets, and every caller would otherwise
  write that bug by hand.

### Fixed

- **`check:docs` holds this package's own documentation to its entry point.**

  It matched documented imports against every identifier anywhere under `src`,
  so a snippet naming a real-but-unreachable symbol passed — which is how the
  `compareRecordedAt` example above got written. Imports from
  `@mcp-abap-adt/adt-clients` are now resolved through the barrels from
  `src/index.ts`; relative imports keep the loose set, since those name internal
  paths deliberately. Proven by removing the new export and watching the gate go
  red on the exact line.

  It also read documents with a regular expression, and that was wrong three
  times in a row — each time making a line **invisible** rather than
  mis-parsing it, which a gate reports as success: `import type { … }` unread
  (seven such lines in the docs), then a specifier in double quotes unread, and
  an import wrapped across lines would have been the fourth.

  The extraction is now done by parsers on both halves. Fences are found by a
  Markdown parser (`markdown-it@^14.1.0`, a new devDependency — v15 pulls
  `entities@8`, which requires Node 20.19 and would have contradicted this
  package's `engines: node >=18`) and each TypeScript block
  is parsed by the TypeScript compiler's parser, with the import declarations
  read from the syntax tree.

  Both halves had to change, and the second was found the same way as the first:
  after the imports moved to a parser, the fences were still matched by hand, so
  `~~~typescript` and ```` ```ts title="example" ```` never reached it — valid
  CommonMark, invisible to the gate. Quoting, line breaks, `type` modifiers,
  aliases, import-looking text in comments, fence length, tilde fences, info
  strings and fences nested in list items are now all the parsers' business.

  The export side is the type checker now as well: what a package hands out is
  asked of `getExportsOfModule`, not matched off `export …` lines. That half had
  never been reported broken — the sibling test had used the checker all along,
  so the gate was holding its two halves to different standards.

  A default import is checked as well. `import X from '…'` binds the module's
  `default` export, none of the first-party packages has one, so such a line is
  always wrong — and it used to be read as binding nothing and pass. The report
  names what the reader wrote rather than the word `default`, and when that name
  is a named export it says so, because that is the correction.

  A namespace import (`import * as X`) and a side-effect import (`import '…'`)
  name no export, but the module they name still has to exist, so they are
  checked for that and nothing else. They used to be discarded before any check
  ran — which, once unmeasurable imports became fatal, made
  `import * as missing from './does/not/exist'` the one shape that could still
  walk past it.

  The one relative import in the documentation is measured too, against the
  exports of the file it names. **An import that cannot be measured now fails
  the gate**, in its own section with its own reason — a relative path matching
  no file is a stale document, a missing first-party package is an incomplete
  install, and in neither case can the gate do what it claims. It used to print
  a note and exit `0`, which is the same defect as every other hole here: an
  unchecked import is indistinguishable from a clean one.

  The reader lives in `scripts/doc-imports.js` and backs both the gate and the
  `docsImportsResolve` unit test, which had the identical holes and no longer
  has its own copy to drift.

  And it pooled the exports of all three packages into one set, so the specifier
  a name was imported *from* did not matter:
  `import { AdtClient } from '@mcp-abap-adt/interfaces'` passed, because
  `AdtClient` is real here — while a reader following that line would be told to
  import from a package that has no such export. Each specifier now answers for
  itself: this package against its entry point, each dependency against its own
  `types` entry, relative imports against the loose set. When a name is real but
  lives elsewhere the gate says where, so the report is the fix:

  ```
  README.md:232  AdtClient  (not exported by @mcp-abap-adt/interfaces
                              — it is in @mcp-abap-adt/adt-clients)
  ```

  A package that is not installed is reported as unmeasured rather than passed
  in silence, since a skipped package otherwise looks exactly like a clean one.

  All three holes are proven closed by planting the failure and watching the
  gate name the exact line.

  Across 29 documents it found nothing else, so this fixes a gap rather than a
  backlog.

- The worked profiler example in `docs/usage/CLIENT_API_REFERENCE.md` sorted
  traces with `a.recordedAt > b.recordedAt` — string comparison, which a note
  further down the same page calls wrong.

### Removed

- **BREAKING** — four methods on `Profiler` that `getProfiler()` never exposed:
  `latestTraceId()`, `listTraceIds()`, `listTraceFilesResponse()` and the
  deprecated `listTraceFiles()`.

  `getProfiler()` returns `IProfiler`, so none of them was reachable by a
  consumer — they were callable only by code inside this package, and only one
  had a caller. That is how a gap hides: the need looks met because the method
  exists, and nobody can use it.

  **Migration.** `list()` returns `IAbapTraceEntry[]` with the ids in it.
  For the newest, reduce with `compareRecordedAt` — which is exported, and which
  exists because comparing ISO timestamps as strings is wrong across UTC
  offsets:

  ```ts
  const traces = await profiler.list();
  const newest = traces.length
    ? traces.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b))
    : undefined;
  ```

  **Keep the guard.** `latestTraceId()` answered `undefined` when nothing had
  been profiled yet, and an empty feed is a normal state — while `reduce` with
  no initial value throws `TypeError` on `[]`. A migration that turns "nothing
  yet" into a crash is not the same method by another name, so the unit suite
  pins both halves: the newest across a UTC offset, and `undefined` on an empty
  feed.

  There is no replacement for `listTraceFilesResponse()`, and deliberately so.
  The feed is an id and a few identifying fields, measured on two systems that
  agreed; there is nothing in it to read a second way. A `listWith` was proposed
  for symmetry with `readWith` and rejected — see decision 11 in the contract's
  `DECISIONS.md`.

## [14.0.0] - 2026-08-29

Requires `@mcp-abap-adt/interfaces@^24.0.0`.

Everything here follows one raw capture taken on an on-prem system — the trace
feed and all three views, whole files rather than logged excerpts. It closes the
two things 13.0.0 shipped without. The capture is not kept in the tree: what it
established is stated below and pinned by the parser tests, which are
transcribed from it.

### Changed

- **BREAKING** — `Profiler.list()` returns `IAbapTraceEntry[]`, not
  `ITraceEntry[]`.

  Ten fields the feed always carried and this library was throwing away:
  `system`, `client`, `host`, `size`, `runtime`, `runtimeABAP`, `runtimeSystem`,
  `runtimeDatabase`, `isAggregated`, `amdpFileSize`. Four more — `user`,
  `objectName`, `state`, `expiresAt` — are no longer optional, because the
  measurement found them on all sixty entries.

  `client` is a `string`: a client is a code, and `010` is not `10`. Pinned by a
  test, since a number is the obvious wrong choice.

  **Migration.** Readers gain fields and lose four optionality checks. Code that
  declared a variable as `ITraceEntry` still compiles — `IAbapTraceEntry`
  extends it.

- **BREAKING** — `grossTime` and `traceEventNetTime` are `ITraceTiming`
  (`{ time, percentage }`) instead of whatever the XML parser produced.

  They were handed through unopened while the contract typed them `unknown`.
  The capture settles the shape: both attributes, in the hit list and the
  statements, with no variant. The **unit of `time` is still not named** — the
  wire gives a figure and no unit.

  **Migration.** `entry.grossTime?.time` is a number; no narrowing needed.

- **The entry reader looks only under `trc:extendedData`.**

  It used to look there *and* directly on the entry, because which nesting was
  real had never been read end to end. It has been now: sixty entries, every
  `trc:` field inside the container, not one outside it. The second lookup was a
  placeholder for a measurement and the measurement arrived, so it is gone —
  keeping it would be reading for a document nobody has seen.

  A test pins the new behaviour by asserting that a `trc:objectName` placed on
  the entry is **not** read.

## [13.0.0] - 2026-08-28

Requires `@mcp-abap-adt/interfaces@^23.0.0` — `readWith()` arrives there.

### Changed

- **BREAKING — `Profiler` reads; it no longer configures.**

  `list()` returns parsed `ITraceEntry[]` instead of a raw response, and
  `read(traceId, view)` replaces `getHitList()` / `getStatements()` /
  `getDbAccesses()`. Those were one operation under three names, and every
  caller re-parsed the response by hand. `read` returns the view's own type, so
  a hit list is a hit list and an unknown view name is a compile error rather
  than a 404.

  The raw feed is still available as `listTraceFilesResponse()`.

  **Migration.** `p.getHitList(id, o)` → `p.read(id, 'hitlist', o)`, and the
  same for the other two. `p.list()` no longer has `.status`/`.data`; use
  `listTraceFilesResponse()` if you want the document.

- **BREAKING — scheduling moved to the executors.** `createParameters`,
  `listObjectTypes`, `listProcessTypes`, `listRequests` and `getRequestsByUri`
  are gone from `Profiler`. `IClassExecutor` and `IProgramExecutor` carry them
  now, with `createParameters` renamed `scheduleTrace()` because it answers with
  a request id and created nothing readable back — reading the created resource
  gives `200` with an **empty body**, measured.

  The catalogues return `INamedItem[]` and the schedule returns
  `ITraceRequestEntry[]`, parsed rather than raw.

- **BREAKING — `getParameters()`, `getParametersForCallstack()` and
  `getParametersForAmdp()` are deleted.** Three names for one byte-identical
  call, on a URL measured to answer `405` to `GET` on both platforms. There is
  no replacement, because there was no operation.

- **BREAKING — `runWithProfiling` no longer returns a `traceId`, and no longer
  waits for one.**

  It polled five times and then **threw** when it found nothing, turning "SAP
  has not written the trace yet" — the normal case — into a failed run. Its
  fallback took the first id in the feed, and position there is not age: it
  could return a trace from eight days earlier with nothing to say it had.

  `ClassExecutor` lost 107 lines to this. The class and program profiling
  results are now the same shape, and `traceLookupUris`, `maxTraceAttempts` and
  `traceRetryDelayMs` are gone from the options.

  **Migration.** Note `profiler.list()` before running, then look for an id
  that is new. `src/__tests__/helpers/traceHelpers.ts` does exactly that, and
  is the pattern to copy: only the caller knows how long it is willing to wait.

- **BREAKING — `programType: 'include'` now throws.** It mapped to `'I'` and
  then posted a `program:abapProgram` document with `adtcore:type="PROG/P"` to
  the programs collection. That was not a parameter needing correction; it was
  the wrong object. Use `getInclude()`.

### Added

- **`AdtClient.getInclude()` — standalone `PROG/I` includes.**

  A new `src/core/include/` module: create, read, readMetadata, update, delete,
  validate, activate, lock, unlock. The chain is transcribed from a captured
  Eclipse exchange — create, lock, `PUT source/main`, unlock, then the generic
  `/sap/bc/adt/activation`.

  **This is not the function-group include**, which already existed and stays
  where it was:

  | | `getInclude()` | `getFunctionInclude()` |
  |---|---|---|
  | type | `PROG/I` | `FUGR/I` |
  | collection | `/sap/bc/adt/programs/includes` | `/sap/bc/adt/functions/groups/{group}/includes` |
  | belongs to | nothing | its function group |

  Discovery lists the first on every system checked; the second is a
  sub-resource of a group and not a discovery collection at all.

  `IAdtOperationOptions` is honoured: `sourceCode` from options wins over the
  config's, `lockHandle` means the caller holds the lock (so the handler writes
  without locking or unlocking), activation is opt-in via `activateOnCreate` /
  `activateOnUpdate`, both defaulting to `false` as the contract says, and
  `deleteOnFailure` removes the include again when a step after the metadata
  POST fails.

  An empty string is a source: `sourceCode: ''` clears an include, and only
  `undefined` means none was given.

  The return type names only the capabilities an include has — creatable,
  readable, updatable, deletable, validatable, activatable, lockable. Not
  versionable, checkable or transport-aware: nothing measured says it is, and
  the captured create shows no such call.

  Creating one works on **modern on-prem only** — only there does discovery
  give the collection an `app:accept`, and a collection without one is not a
  POST target.

- `AdtContentTypesBase.includeCreate()`, returning the measured
  `application/vnd.sap.adt.programs.includes.v2+xml`. No `Modern` override: it
  is the only version any system advertises.

- `TraceScheduling`, and trace document parsers in
  `src/runtime/traces/traceParsing.ts`.

- **`Profiler.readWith(parse, traceId, view, …)`** — the same read, parsed by
  the caller, from `@mcp-abap-adt/interfaces@^23.0.0`.

  `read()` maps the document onto the view's type and does nothing more. A
  consumer that needs it read differently, or whose system answers in a shape
  the default mapping does not fit, passes its own reader and keeps a type. Both
  go through one request path, so they cannot drift on URL or options.

  This is the pattern the transport tree already uses on `listNodes()`.

### Not done here, on purpose

The parsers **do not validate**. Judging SAP's own documents is not this
library's job: the server is the authority on its own responses, and where a
check is genuinely needed ADT has an endpoint for it — `getInclude().validate()`
posts to `/includes/validation`.

An earlier version of this branch grew the opposite: a `TraceDocumentError`
thrown at six levels — document root, rows, fields, nested elements, containers,
values — plus an RFC 3339 timestamp validator, each added in answer to a review
finding. Every step had an argument; the sum did not. It asserted things about
the wire nobody had measured, and it introduced a failure of its own by refusing
timestamps a legitimate Atom feed may carry. It is gone, and the parser went
from 1020 lines to 343.

Searching and filtering are likewise not here. They belong to the server, which
has the endpoints for them.

### Notes on what is and is not verified

The catalogue and the stored trace request were parsed from raw bodies, so those
are transcription. The traces feed's `trc:` nesting was **not** read end to end,
so the entry reader looks both directly on the entry and under `extendedData`
rather than guessing one.

`grossTime` and `traceEventNetTime` are handed over as parsed, because the
contract types them `unknown` — the elements are on every row, their attributes
were never captured, unlike `accessTime`'s.

## [12.1.0] - 2026-08-18

ATC check runs: start one, ask whether it is done, read what it found.

### Added

- **`AdtRuntimeClient.getAtc()`** — an ATC handler returning
  `IAdtRunnable<IAtcRunTarget, IAtcRunResult, IAtcRunOptions> & IAtcRunStatusReadable &
  IAtcFindings`. Three capabilities and no more: a check run is run and then read, never
  created, locked, activated or versioned, and the type says so rather than offering the rest
  and throwing.

  ```typescript
  const atc = runtime.getAtc();

  const started = await atc.run({
    objects: [{ objectType: 'class', objectName: 'ZCL_MY_CLASS' }],
  });

  // `waited` is the discriminant — narrowing on it is what yields runId.
  if (!started.waited) {
    // Poll under a bound you choose, then read the worklist.
    const status = await atc.getRunStatus(started.runId);
    if (status.isFinished) await atc.getFindings(started.worklistId);
  }
  ```

- **`AdtAtc`** is exported from the package root and from `@mcp-abap-adt/adt-clients/runtime`.

- **`wait: true`** hands the request to the server until the checks finish. It is not a timing
  flag: the two modes answer with different shapes, so `IAtcRunResult` is a discriminated union
  on `waited` — `{ worklistId, runId }` without waiting, `{ worklistId, findingStats }` with.

- **Seven checkable object types** — `class`, `interface`, `function_group`, `package`,
  `ddl_source`, `table`, `behavior_definition`. Each was confirmed on the ABAP Cloud system by a
  run submitted at the URI this client builds whose **finished** worklist then listed that
  object under that type. A run being *accepted* proves nothing: a URI that cannot exist is
  answered `201` too. `program` and `include` are absent because ABAP Cloud refuses to hold
  either (`403`, `S_DEVELOP`), so nothing there could confirm them; adding them later is a
  major, since the union is exhaustible.

### Notes

- **Nothing here defaults a missing value.** Each response the chain depends on carries one
  thing the next step cannot work without — the check variant, the worklist id, the `Location`,
  `FINDING_STATS`, `runs:status` — and where that thing is absent the call rejects naming it
  (`ATC_NO_CHECK_VARIANT`, `ATC_NO_WORKLIST_ID`, `ATC_NO_RUN_LOCATION`,
  `ATC_NO_FINDING_STATS`, `ATC_RUN_STATUS_MISSING`). The dangerous outcome on an unfamiliar
  system is not an exception; it is a confident zero that reads exactly like a clean check.

- **No `waitForRun` helper, deliberately.** Waiting needs a stopping condition for a run that
  does not finish; no failed or cancelled run has been observed, so a helper would have to
  invent one. `isFinished` is **completion, not success** — it says the run reached an end, not
  that the end was a good one — and `status` travels beside it so a caller can report the state
  they last saw. `docs/usage/CLIENT_API_REFERENCE.md` shows the loop with a caller-chosen bound.

- **`findingStats` is the server's triple verbatim** (`"0,0,1"`), not parsed into named counts:
  which position is which severity has been seen once, beside a single priority-3 finding,
  which fits several orderings.

- **`getAtc()` and `getAtcLog()` are different resources.** The first runs checks and reads a
  worklist; the second reads the execution and check-failure logs and takes an execution id.
  Neither accepts the other's identifier.

- **Five questions the ABAP Cloud system could not answer** — what a failed run reports, what
  `withLongPolling` does to a run in flight, whether `includeExemptedFindings` changes a
  finished worklist, what the `FINDING_STATS` positions mean, and `program`/`include` on an
  on-prem system — are tracked in
  [#111](https://github.com/fr0ster/mcp-abap-adt-clients/issues/111). None blocks anything
  shipped here.

### Changed

- **`@mcp-abap-adt/interfaces` floor raised to `^17.1.0`**, which is where the ATC contract
  (`AtcObjectType`, `IAtcRunTarget`, `IAtcRunOptions`, `IAtcRunResult`, `IAtcRunStatus`,
  `IAtcRunStatusReadable`, `IAtcFindings`) is defined. Additive: 17.1.0 adds these and changes
  nothing that existed in 17.0.0.

## [12.0.0] - 2026-08-15

Every handler now declares what ADT gives it, and nothing else. This finishes what 8.0.0 began.

### Removed — BREAKING

- **Every method that threw.** Fifteen handlers carried methods refusing at runtime what their
  type promised; they are deleted rather than narrowed, so the call no longer compiles:

  | handler | gone |
  |---|---|
  | `domain`, `dataElement`, `functionGroup` | `getVersions`, `getVersionSource` |
  | `package` | `activate`, `getVersions`, `getVersionSource` |
  | `messageClass` | `activate`, `check`, `readTransport`, `getVersions`, `getVersionSource` |
  | `messageClassMessage` | `validate`, `activate`, `check`, `readTransport`, `lock`, `unlock`, `getVersions`, `getVersionSource` |
  | `authorizationField` | `readTransport`, `getVersions`, `getVersionSource` |
  | `functionInclude` | `readTransport` |
  | `featureToggle` | `readTransport`, `getVersions`, `getVersionSource` |
  | `serviceBinding` (and `getService()`) | `lock`, `unlock`, `getVersions`, `getVersionSource` |
  | `transport` | `validate`, `activate`, `check`, `readTransport`, `lock`, `unlock`, `getVersions`, `getVersionSource` |
  | `unitTest` | `activate`, `check`, `readTransport`, `getVersions`, `getVersionSource` |

  `transport.validate` did not even throw: it checked an argument and returned an empty state,
  which reads to a caller as success.

- **`create()` on the four class-include handlers** — `getLocalTestClass()`, `getLocalTypes()`,
  `getLocalDefinitions()`, `getLocalMacros()`. An include is not created: it exists because its
  class does, and writing source into it is a PUT, which is `update`. **Call `update()`** — the
  same request, the same chain. `AdtMessageClassMessage` keeps `create`: a message class is not
  an ABAP class, and a message in one is genuinely added.

- **A dead lock path** — `src/core/unitTest/classTest.ts` entire, and
  `lockClassTestClasses`/`unlockClassTestClasses` from `class/testclasses.ts`. Nothing called
  them; ADT locks the class, never the include, and the include is written under the class's
  handle.

### Changed — BREAKING

- **`unitTest` means something different.** `create()` used to start a run, which is why
  `update` and `delete` threw — with creation meaning execution there was nothing to update.

  ```typescript
  // Before
  const state = await client.getUnitTest().create({ tests: [{ containerClass, testClass }] });
  const poll  = await client.getUnitTest().read({ runId: state.runId });
  poll.runStatus; poll.runResult;

  // After
  await client.getUnitTest().create({ className, packageName, description, classTemplate, testClassSource });
  const runId  = await client.getUnitTest().run([{ containerClass, testClass }]);
  const status = await client.getUnitTest().getStatus(runId);
  const result = await client.getUnitTest().getResult(runId);
  ```

  `create` POSTs the container class, activates it and writes the tests into its `testclasses`
  include; `update`/`delete`/`read` manage that include; `lock`/`unlock` take the container's
  lock, which is what ADT locks. `run` needs no CRUD call — the tests may have been in the class
  for years. `AdtUnitTestLegacy` no longer overrides `create`; its endpoint sits behind `run`.

- **Narrowed factory return types.** `getDomain()`, `getDataElement()` and `getFunctionGroup()`
  returned `IAdtNonVersionedObject`, which interfaces 15.0.0 deleted; they now return the
  intersection they satisfy. `getMessageClassMessage()` no longer returns `IAdtCrud`,
  `getRequest()`'s handler no longer declares `IAdtObject`, and the four include getters return
  their honest set instead of `IAdtSourceObject`.

- **Requires `@mcp-abap-adt/interfaces` ^17.0.0.**

### Fixed

- **`delete` on the class includes never worked.** It writes empty source, and `update` rejected
  a falsy value, so it threw before issuing a request. All four handlers and the shared
  low-level guard now treat an empty string as source and only a missing argument as an error.
- **Service binding activation reported success whatever the server said** — `errors: []` with
  an error-severity `<msg>` in the response, the same defect `functionGroup` had before 11.1.0.
- **A service binding was deleted without asking ADT first.** It POSTed
  `/deletion/delete` straight away — alone among the 28 handlers that use the deletion service,
  every other one of which checks first. A delete the server never approved is one a caller has
  no reason to believe happened. Found by the capability guard, which requires both halves of
  the operation.
- **`unitTest.validate` validated the wrong thing.** It now checks what is about to be born: the
  container's name only when the class does not exist yet, and the test source whenever there is
  source to check.

### Added

- **A guard that keeps this true** (`src/__tests__/unit/capabilities/`). A manifest authored from
  ADT rather than from the code; a compile-time comparison of all 36 factory return types against
  the 10 atoms **in both directions**; a completeness check over both clients' prototype chains,
  so a new factory cannot arrive unnoticed; and a behavioural pass calling every method of every
  claimed capability against a recording connection, asserting it issues the request its
  capability names — the verb included, and for activation, that an error-severity message
  reaches the caller.

  Its first runs found three defects nothing else had: the broken include `delete`, the service
  binding's silent activation, and one wrong entry in the manifest itself.

- **`AdtClassMemberBase`**, shared by `AdtClass` and the four include handlers. The includes no
  longer extend `AdtClass`, so they no longer inherit its `create` — which would have created a
  global class from a handler whose subject is an include.

## [11.1.0] - 2026-08-13

### Fixed

- **`functionGroup.activate()` reported success no matter what the server answered — a false positive in an operation's result, not a missing feature.** It POSTed `/sap/bc/adt/activation?method=activate` correctly, then threw the response away: neither the handler nor its caller ever read `<msg type="E">`, so a failed activation reached the caller as `errors: []`, indistinguishable from a real success. This is the strongest reason to take this release — every other fix here is a capability that was missing; this one was a wrong answer reported as a right one. Nine other object types already share one activation rule via `assertActivationSucceeded` (10.0.2); function group had its own inline activation and was missed when that fix went in, because the 10.0.2 guard only catches a handler that decides success on its own from `activationExecuted` — not one that parses nothing at all. The check now lives inside `core/functionGroup/activation.ts`, so a caller cannot bypass it by calling the low-level function directly.

- **`transport.update()` and `transport.delete()` work.** Both were stubs that threw a fixed string claiming ADT could not do it: "immutable after creation" and "cannot be deleted via ADT". Both claims were false — ADT changes a request's description and deletes a request that holds no objects, against the same server `AdtPackage` already talks to for its own read-modify-write update.

  - `update()` is GET the current XML → patch `tm:desc` → PUT, the same read-modify-write shape `package.update()` uses, because building the PUT body from scratch would drop every server-managed field this client does not model (owner, type, target, tasks, links).
  - `delete()` is a plain `DELETE` on the item resource (`/sap/bc/adt/cts/transportrequests/<NUMBER>`). ADT accepts it only while the request is empty; a request still holding objects is rejected by the server, not by this client.

  Both are new low-level modules, `core/transport/update.ts` and `core/transport/delete.ts`, wired into `AdtRequest.update()` / `AdtRequest.delete()`. `AdtRequestLegacy` extends `AdtRequest` and had not overridden either, so it silently inherited these two and would have called the modern `/sap/bc/adt/cts/transportrequests/<NR>` endpoint on systems that do not have it — the same class of bug already fixed once on this class for `list()`. It now explicitly overrides both to reject: whether the legacy `/sap/bc/cts/transportrequests` endpoint supports changing a description or deleting a request has never been captured, and inventing a payload for an uncaptured endpoint is exactly the guessing this release exists to stop.

- **Unit test validation is real.** `AdtUnitTest.validate()` returned what its own comment called "a mock success response", regardless of whether the container class existed. ADT's only validation for a unit test run is a *name* check performed **before** the object it belongs to is created, so what "validate" can honestly mean depends on what `create()` is about to build — and the two handlers do not get the same amount of it:

  - **Testing an existing class** (`getUnitTest()`) — the container class already exists; there is no new name to check. `validate()` now reads that container (`this.adtClass.read(...)`) and throws `AdtOperationError` (`OBJECT_NOT_FOUND`, HTTP 404) if it is missing, instead of always answering success. It checks **only** that the container exists: `IUnitTestConfig` carries no field for the local test class's source, and `checkClassLocalTestClass` needs that source to check anything — there is nothing to hand it.
  - **Testing CDS** (`getCdsUnitTest()`) — when `className`, `classTemplate` and `testClassSource` are all present, `create()` creates a *new* global dummy class and puts a local test class inside it, and `ICdsUnitTestConfig` **does** carry `testClassSource`. `AdtCdsUnitTest` previously inherited the parent's mock outright; it now overrides `validate()` to check both halves of what `create()` is about to build: `validateClassName()` against the dummy class name (the one genuinely-new name in unit testing), and `AdtLocalTestClass.validate()` against the local test class code. A plain test run (no class being created) still defers to the parent, which confirms the container exists.

  The gap is named rather than hidden: a reader of `getUnitTest().validate()` should know they get container-existence only, not a code check, and know why — the config shape they are holding cannot carry what a code check would need.

No public type changed and nothing was removed — all three fixes are inside existing method bodies (or, for function group, an existing internal function). `getRequest()` continues to return the concrete `AdtRequest` type, so `update()`/`delete()` becoming real does not change any declared surface.

## [11.0.0] - 2026-08-12

### Breaking

- **`getRequest().list()` no longer takes filter parameters — it takes `configUri`.** `/sap/bc/adt/cts/transportrequests` is a saved-configuration search, not a filtered query. Probed live on 2026-08-07: `?user=`, `?status=`, the search configuration's own property spellings, and no parameters at all each answered with the same 309-byte empty `<tm:root/>` — while the system held 15 transport requests. `?configUri=<href>` against the same system in the same minute returned 137 181 bytes, 16 requests. There was no server-side filtering by `user`/`status`/`dateRange`/`targetSystem`/`requestType` to lose, because those fields were never read.

  | before | after |
  |---|---|
  | `listTransports(conn, { user, status?, date_range?, target_system?, request_type? })` | `listTransports(conn, { configUri })` — `configUri` is required |
  | `client.getRequest().list({ user: 'CB99', status: 'R' })` did one request and returned nothing | `client.getRequest().list()` resolves the saved configuration and returns matches; `client.getRequest().list({ configUri })` skips resolution |
  | `getTransportSearchConfigurations()` did not exist | new: the saved searches this system holds, one request, parsed |

  **Migration:** call `list()` with no argument — it resolves the one saved search a system exposes, or throws naming every href if there is more than one, or throws `TransportSearchConfigurationMissing` if there are none. Pass `configUri` to pin a specific saved search or skip resolution.

  ```typescript
  // Before (11.0.0 and earlier — never returned a transport request; see Fixed below)
  await client.getRequest().list({ user: 'CB99', status: 'R' });

  // After
  await client.getRequest().list();
  // or, pinning a specific saved search / on a batch client:
  await client.getRequest().list({ configUri: '/sap/bc/adt/cts/transportrequests/searchconfiguration/configurations/<id>' });
  ```

  On `AdtClientBatch`, `configUri` is **required**: resolving "no argument" needs a response the recording connection cannot deliver until `batchExecute()` runs, so `batch.getRequest().list()` throws immediately rather than deadlocking, while `batch.getRequest().list({ configUri })` records and resolves normally.

  `AdtRequestLegacy.list()` is unaffected — it already used `/sap/bc/cts/transportrequests` (no `configUri` concept on legacy systems) and `listTransportsLegacy()` continues to work as before; it had simply never been wired to anything before this release either.

- **adt-clients no longer declares or exports any contract type.** 34 types moved to `@mcp-abap-adt/interfaces@14.0.0`, now a **runtime dependency** (`dependencies`, not `devDependencies`): the client-configuration contract (`IAdtClientOptions`, `IAdtSystemContext` — 2), the header-provider contract (`IAdtContentTypes`, `IAdtHeaders` — 2; the two shipped implementations, `AdtContentTypesBase` and `AdtContentTypesModern`, stay in this package), the three `IBatch*` shapes, the twelve abapGit types, the ten executor types, and the five debugger types. Names and shapes are unchanged — this is a path change only:

  ```typescript
  // Before
  import type { IAdtClientOptions, IAdtSystemContext } from '@mcp-abap-adt/adt-clients';
  import type { IBatchRequestPart, IBatchResponsePart, IBatchPayload } from '@mcp-abap-adt/adt-clients';
  import type { IClassExecutor, IProgramExecutor } from '@mcp-abap-adt/adt-clients';
  import type { DebuggerStepAction, IDebuggerAttachParams } from '@mcp-abap-adt/adt-clients';
  import type { IAbapGitLinkArgs, IAbapGitPullResult } from '@mcp-abap-adt/adt-clients';
  import type { IAdtContentTypes, IAdtHeaders } from '@mcp-abap-adt/adt-clients';

  // After
  import type { IAdtClientOptions, IAdtSystemContext } from '@mcp-abap-adt/interfaces';
  import type { IBatchRequestPart, IBatchResponsePart, IBatchPayload } from '@mcp-abap-adt/interfaces';
  import type { IClassExecutor, IProgramExecutor } from '@mcp-abap-adt/interfaces';
  import type { DebuggerStepAction, IDebuggerAttachParams } from '@mcp-abap-adt/interfaces';
  import type { IAbapGitLinkArgs, IAbapGitPullResult } from '@mcp-abap-adt/interfaces';
  import type { IAdtContentTypes, IAdtHeaders } from '@mcp-abap-adt/interfaces';
  ```

  **Version pairing.** Because these types are now sourced rather than copied, `@mcp-abap-adt/interfaces` is a hard peer of this package's public API: a major bump there implies a bump here.

- **The 26 handler-type aliases are deleted**: `AdtClassType`, `AdtRequestType`, `AdtDomainType`, and 23 others (`AdtAccessControlType`, `AdtAppendStructureType`, `AdtBehaviorDefinitionType`, `AdtBehaviorImplementationType`, `AdtDataElementType`, `AdtDdlType`, `AdtEnhancementType`, `AdtFunctionGroupType`, `AdtFunctionModuleType`, `AdtInterfaceType`, `AdtMessageClassType`, `AdtMessageClassMessageType`, `AdtMetadataExtensionType`, `AdtPackageType`, `AdtProgramType`, `AdtScalarFunctionType`, `AdtScalarFunctionImplementationType`, `AdtServiceDefinitionType`, `AdtStructureType`, `AdtTableType`, `AdtDdicTableTypeAlias`, `AdtTransformationType`, `AdtUnitTestType`). Each was a bare alias — `IAdtObject<IXxxConfig, IXxxState>` (or the narrower `IAdtSourceObject`/`IAdtNonVersionedObject`) — with both halves already available from `@mcp-abap-adt/interfaces`, and none was referenced anywhere in this codebase or, as far as usage could be found, downstream.

  ```typescript
  // Before
  import type { AdtClassType } from '@mcp-abap-adt/adt-clients';

  // After — reassemble from the atoms interfaces already exposes
  import type { IAdtSourceObject } from '@mcp-abap-adt/interfaces';
  import type { IClassConfig, IClassState } from '@mcp-abap-adt/interfaces';
  type AdtClassType = IAdtSourceObject<IClassConfig, IClassState>;
  ```

### Added

- `getTransportSearchConfigurations(connection)` — the saved transport searches this system holds, one request, parsed into `ITransportSearchConfiguration[]` (used internally by `list()`'s resolution step).
- `getRequest().listNodes()` — the transport tree, parsed: requests, their tasks,
  and the containers they were nested under. Adds no request to `list()`.

  ```ts
  const tree = await client.getRequest().listNodes();
  tree.requests[0].attributes['tm:number'];   // verbatim, never renamed
  tree.requests[0].tasks;
  tree.requests[0].containers;                // outermost first
  ```

  Pass your own parser when the default does not fit your system — the return
  type follows it:

  ```ts
  const mine = await client.getRequest().listNodes(myParse);
  ```

  Not supported on legacy systems: the `/sap/bc/cts/transportrequests` payload
  has never been captured.

- `parseTransportTree()` — exported standalone, for a response obtained elsewhere.

### Fixed

- **`getRequest().list()` had never returned a transport request since #7 added it.** `Transport.test.ts` stayed green throughout because it asserted only `expect(listState.listResult).toBeDefined()` — a check an empty root satisfies as readily as a populated one. Verified fixed against a live system 2026-08-12: `list()` now returns 60 162 bytes, 7 requests, 7 tasks, from the same endpoint that returned an empty root under the old filter-parameter contract.

## [10.1.0] - 2026-08-07

### Fixed
- **A read-modify-write update no longer writes what it could not patch.** A full run failed with `update FAILED (HTTP 400): The description is missing for ZAC_DOM01` on a domain whose description was in the configuration throughout. Between the slow read and the rejected write sat two silent steps:

  | step | what happened |
  |---|---|
  | `GET /ddic/domains/zac_dom01` | slow, or the object not yet ready |
  | `extractXmlString(...)` | no check at all |
  | `patchXmlAttribute('adtcore:description')` | no match → returned the body unchanged, silently |
  | `PUT` | 400: the description is missing |

  ADT answers a read of a not-yet-ready object with **HTTP 200 and an empty body**, never a 404, so no status revealed it; and `patchXmlAttribute`, being `String.replace`, found nothing to replace and said nothing. The varying response time of the ABAP system is the trigger and cannot be fixed here — what changes is the conversion. A slow read now surfaces as a read error naming the object (`Cannot update domain ZAC_DOM01: the read returned an empty body`) instead of a malformed write blamed on the server.

  `extractXmlString` rejects a body that cannot be patched — empty, non-string (it used to `JSON.stringify` an object and pass it on as XML), or not XML. This covers all five read-modify-write modules at once — `domain`, `dataElement`, `package`, `tabletype`, `functionGroup`, the last of which carried its own inline copy of the same fallback. The four patch helpers throw `XmlPatchError` rather than passing the XML through untouched: a caller only reaches a patch when it intends the change, since `patchIf` skips the call for an absent value.

### Changed
- **Setting a reference that was not set before now takes effect.** `patchXmlElementAttribute` adds the attribute when the element is present without it, instead of silently doing nothing. Probed on a live system, ADT emits `<doma:valueTableRef/>` for a domain with no value table and `<pak:superPackage/>` for a package with no parent — so the previous behaviour ignored `value_table` and `super_package` in exactly the case where a caller would set them for the first time. Only a missing *element* is an error now.

  This is the one behavioural change to a path that previously "succeeded": an update passing `super_package` for a root package used to change nothing and report success, and now moves the package. `patchXmlElement` needed no such split — ADT always emits the element, self-closing when empty (`<doma:conversionExit/>`), which its regex already matched.

  No public export was added, removed or changed; `xmlPatch` is internal.

## [10.0.2] - 2026-08-06

### Fixed
- **Activation no longer refuses objects that were already active.** `activationExecuted="false"` was treated as a failure signal in its own right, so `AdtClient` threw `Activation of ZAC_… failed: activationExecuted=false` over objects that were active and complete. Probed against an ABAP Cloud system, the flag does not mean what the code assumed:

  | scenario | HTTP | `activationExecuted` | `msg` |
  |---|---|---|---|
  | class already active | 200 | `false` | none |
  | DDIC table already active | 200 | `true` | none |
  | class does not exist | 200 | `false` | `E` |
  | locked by another session | **403** | — | — |

  An object needing no activation answers `false` with an empty message list — by the flag alone, indistinguishable from an object that does not exist. The flag reports whether ADT did any work, not whether the work succeeded; only the messages carry the verdict. **Failure is now an error-severity `<msg>` alone.**

  This corrects two claims made for the 7.5.1 fix below. A lock is answered with HTTP 403 and never reaches the body parser, so the flag clause never covered that case; and a syntax error emits `<msg type="E">`, which the other half of the condition already matched. The clause added no coverage and produced false refusals, contradicting the helper's own documented promise to fail *"only on an explicit failure signal"*.

- **The nine object types that parsed their own activation response now share the one rule.** `accessControl`, `appendStructure`, `authorizationField`, `dataElement`, `featureToggle`, `scalarFunction`, `scalarFunctionImplementation`, `serviceDefinition` and `transformation` each carried a byte-identical private `parseActivationResponse`, so the same SAP answer meant "activated" through the shared helper and "failed" through any of them. (The 7.5.1 entry called these nine "unaffected"; they were affected in the opposite direction — they never received the fix.) They were wrong twice over: `success: activated && checked` refused a valid response, and the `<msg>` list was never read at all, so a genuine failure lost SAP's own wording — `Class ZAC_… does not have a TMDIR entry` — to the fixed string `Activation failed`. All nine now call a shared `assertActivationSucceeded`, keeping their own message prefix, which was the only type-specific part. A unit guard fails the build if any `core/*/activation.ts` starts deciding activation success on its own again.

  Internal change only: `activationUtils` is not part of the public surface, and no exported name was added, removed or changed.

  Verified against an ABAP Cloud system rather than by types alone — `scalarFunction` (2 suites), `accessControl`, `appendStructure`, `dataElement`, `transformation`, `serviceDefinition` pass; `authorizationField` and `featureToggle` are on-prem-only and skip on cloud. The `CdsUnitTest` integration test, which this bug had blocked outright, now runs its full chain.

## [10.0.1] - 2026-08-05

### Fixed
- **The scalar-function test exercises the definition instead of skipping past it.** `create_scalar_function` had no `source_code`, so the branch that updates and activates never ran: the test did `create → read → delete` and left an empty definition behind whenever the delete did not take. A scalar function **definition** activates without an AMDP class — that requirement belongs to the separate implementation object (DSFI), which has its own test — so there was nothing standing in the way.

  The object name in the DDL is `{name}`, substituted from `scalar_function_name`, so renaming the object cannot leave the source declaring a different one — the config invites the rename, and a hardcoded name would create one object and try to fill another.

  The DDL is configured without a leading annotation, because the parser refuses one: `Unexpected token "@". Expected was "DEFINE"`. A definition starts with the statement itself.

  The full chain `create → update → activate → read active → delete` now runs, and the object is gone afterwards rather than left as a shell.

## [10.0.0] - 2026-08-05

### Migration

Three of the changes below alter behaviour a caller can depend on:

| before | after |
|---|---|
| `delete()` resolved even when ADT refused | throws `DeletionNotPermittedError` on `isDeletable="false"` or a type-`E` message |
| `update()` refused to write when its own pre-check found something | writes; checking the source first is the caller's decision, via `check()` or `waitForCleanCheckRun()` |
| `chkrun:version` accepted any `string` | `CheckRunVersion` = `active \| inactive \| new` |

A caller that treated a resolved `delete()` as proof the object was gone was being misled and needs no change; one that relied on `update()` vetoing a write must now run the check itself.

### Fixed
- **The LOCK…UNLOCK window is a critical section.** The connector has offered `beginCriticalSection()` since 1.9.0 — it raises the effective timeout for exactly this span — and this package never called it. Every request between LOCK and UNLOCK went out with the caller's plain 45s.

  Only half of the resulting problem had been solved. A timeout mid-window unlocked and rethrew, so the lock was released; but the update never happened, and the object was left as `create()` made it. That is how an append structure came to sit in a package as an empty shell:

  ```
  extend type zac_shr_appstru with zadt_s_append_s {
  }
  ```

  Applied to **38 lock windows** — every `try` that actually acquires a lock, and nothing else. Two earlier attempts got this wrong in opposite directions and are worth recording, because the mistake was the same both times: trusting a script's output instead of checking what it had done.

  The first pass wrapped one window per file and skipped six handlers on the reasoning that their lock chain "already ends in a `finally`" — but a `finally` restoring stateless has nothing to do with a critical section. The second pass claimed "49 of 49" from a count of occurrences per file, and in fact had attached **24 of them to methods with no lock at all** — `activate`, `check`, `readTransport`, and a `delete` whose own comment says "No lock". Wrapping those raises the caller's timeout for ordinary stateless requests and, on a shared connection, extends the protection across concurrent work. Meanwhile `AdtTable`, `AdtInterface` and `AdtDdicTableType` had no protection at all, because they acquire locks through `acquireTableLockHandle`-style helpers that the pattern never matched.

  The count is now verified by mapping each section back to its enclosing method: 38 in methods that lock, 0 elsewhere, and no lock-holding file left without one.

  The disposer runs **last** in every `finally`, so cleanup that still needs the window — an unlock, say — is covered rather than orphaned by an early close.

- **`delete()` reads the verdict ADT returns instead of discarding it.** Twenty-seven modules posted to `/sap/bc/adt/deletion/check`, ignored the answer, and sent the DELETE regardless. When SAP refused, the object survived, the call reported `errors: []`, and the caller was told the deletion had happened. Now 22 handlers assert on it: `isDeletable="false"` or a message of type `E` throws `DeletionNotPermittedError`, carrying the reference counts and SAP's own wording. A `W` is a warning and passes — blocking on one would invent a prohibition the server did not state.
- **`AdtMessageClass` declared `withLongPolling` and dropped it.** `readMetadata` accepted the option and never passed it on; `read()` took no options at all. Now the contract's `(config, version, options)` shape, with the flag reaching the URL.

### Changed
- **`CheckRunVersion` replaces a bare `string`** for `chkrun:version`: `active | inactive | new`. `new` is what ADT sends for an object created and never activated — it has neither an active nor an inactive version — and it was reachable but unnamed. Twelve call sites were passing an arbitrary string.
- **Handlers no longer check on the caller's behalf before writing.** Verifying the source about to be written is the consumer's decision: only they know whether the object is new or merely inactive, and what a finding should mean for their flow. `check()` and the new `waitForCleanCheckRun()` are available for it.
- **`waitForCleanCheckRun()`** repeats a check until the report comes back with no messages, the way ADT does — a trace of an Eclipse session shows six checkruns, each answering ~1.2 KB of findings, then one 0.3 KB empty report, and only then the PUT.

### Tests
- **Three tests shared `ZAC_DOM01` and `ZAC_DTEL01`.** Two of them are lock-registry tests that create the objects as lock targets and never removed them, so `Domain`'s and `DataElement`'s full workflows saw "already exists" and skipped — every run, on every system. Two flows that never executed and still reported green. Each test now owns its objects and cleans up after itself.
- **The append-structure test asserted `status === 200` and not the content.** This system answers 200 with an empty body for an object created but never filled, so the assertion could not tell a written append from an empty shell — and did not, leaving one behind on every "passing" run. It now asserts the field arrived.
- **The ABAP source of the append structure moved into `test-config.yaml`.** Which field name and which type are permitted is a DDIC rule — only `zz_*`, and the type must match the base's `#EXTENSIBLE_*` category — so it is configuration, not a literal buried in a test file.
- **`structures` is a managed shared-dependency type.** It was declared in the config and ignored by every one of the four places that decide what gets created, torn down and verified — `typeOrder`, the teardown sequence, `ALL_SECTIONS`, and the type dispatch in `ensureSharedDependency`. The whole section was dead. Two extensible bases (`ZAC_SHR_APPSTRU`, `ZAC_SHR_APPTABL`) were added for the append tests, which previously pointed at unmanaged objects nobody creates or owns.
- **Test objects no longer live in shared-object packages**, and the `ZMCP_` prefix — which belongs to the `mcp-abap-adt` server project — is gone from this package.
- **`csrf.test.ts` never called `connect()`**, so every endpoint answered `ADT_NOT_CONNECTED` and the diagnostic reported "NO CSRF token from any endpoint" — a connection defect dressed up as a server one.

### Fixed
- **`AdtMessageClass` declared `withLongPolling` and dropped it.** `readMetadata` accepted `options?: { withLongPolling?: boolean }` and passed none of it on — it called `this.read(config)`, and `read()` took no options at all. The only occurrence of the word in the whole module was that parameter. The signature is now the contract's `(config, version, options)` shape and the flag reaches the URL, as in the other 26 handlers. This is about the handler matching what it claims, **not** about fixing readiness — see below.

### Changed
- **The README no longer presents `withLongPolling` as a readiness guarantee.** Measured against an ABAP Cloud system, the parameter changes nothing on an object read: creating a message class and reading it immediately returned `404` in ~650ms **with** the flag, the same latency as without, and the server did not hold the request. That system's discovery document declares `withLongPolling` for exactly **one** resource out of 601 templates — `/sap/bc/adt/activation/runs/{run_id}`, background activation runs — while this package appends it to object reads in 27 files.

  The option is kept and still passed: another system may honour it more widely, and removing it would take away a choice that costs nothing. What is removed is the claim that it *waits*. The underlying rule is blunter: **no ADT operation that changes system state guarantees when the change becomes visible.** Where readiness matters, poll with a bound.

  The interface contract in `@mcp-abap-adt/interfaces` is deliberately untouched.
- **The MessageClass integration test polls instead of asking once.** It now waits for the class to be readable, and retries the message create — the class endpoint can already read the object while the messages endpoint still answers `Resource MSAG ... does not exist`. The two do not agree on when the class exists.

## [9.0.0] - 2026-08-03

### Changed — BREAKING
- **Requires `@mcp-abap-adt/interfaces` ^13.1.0**, and the field renames it carries surface here. Anything reading a package hierarchy node or a package contents item must move:

  | before | after |
  |---|---|
  | `node.adtType` | `node.type` |
  | `node.type` (the `PackageHierarchySupportedType` enum) | `node.kind` |
  | `node.is_package` | `node.isPackage` |

  The ADT type code now lives under `type` in every "located object" shape — search hits, where-used references, object references, package contents, hierarchy nodes — because they all extend the new `IAdtObjectHit`. Previously it was `type` in three of them and `adtType` in the other two, and "is this a package" was `is_package` in one and `isPackage` in its sibling.

- **`getUnitTest()` and `getCdsUnitTest()` return their honest capability set** — `IAdtCreatable & IAdtReadable & IAdtValidatable` — instead of the fat `IAdtObject`. They were the last two accessors on the wide type. ADT exposes no update, delete, activate, check, lock or version resource for a test run, so the old type promised thirteen methods of which nine threw at runtime. Calling one of those nine is now a compile error.

  `AdtUnitTest` declares the same three atoms. The refusing methods remain on the class so an existing caller still gets a clear error rather than `undefined is not a function`, but they are no longer part of the contract.

  Both accessors also hand out `IAdtTestRunnable` (`IAdtCdsTestRunnable` for CDS) — starting a run and collecting its outcome, which is the reason the handler exists. No contract described it before `interfaces` 13.1.0, so callers cast past the declared type to reach it; `UnitTest.test.ts` did `client.getUnitTest() as any`. That cast is gone, and its removal is the check that the capability actually reaches a consumer rather than merely existing on the class.

- The dev-time connector moves to **^3.0.0**.
- **`AxiosResponse` is called `IAdtResponse` throughout.** The type is `IAdtResponse` from `@mcp-abap-adt/interfaces`; 265 TypeScript files imported it as `AxiosResponse` and used that name in 933 places, and four JSDoc blocks in a `.js` test helper described ADT responses by it. The name was a leftover from when axios was a direct dependency, and it had become a lie: responses arrive over HTTP *or* RFC, and a reader of `Promise<AxiosResponse>` in an RFC path had to know it did not mean what it said. Internal naming only — no exported name changes, and the public surface is byte-for-byte the same. `AxiosError`, which really is axios's, is untouched.
- **This package no longer re-exports types owned by `@mcp-abap-adt/interfaces` — all 145 of them.** That was **more than half** of a 249-name public surface, which is now 108. A consumer could hold `IClassConfig`, `IPackageState` or even `IAbapConnection` believing it came from this client, and see a type appear to change whenever this client released, for reasons that had nothing to do with it. Import them from the package that owns them:

  ```ts
  // before
  import type { IClassConfig, ILogger } from '@mcp-abap-adt/adt-clients';
  // after
  import type { IClassConfig, ILogger } from '@mcp-abap-adt/interfaces';
  ```

  Runtime exports go from 45 to **44**, and the one that leaves is the reason to say so plainly.

  **One of the 145 is a runtime value, not a type: `SERVICE_BINDING_VARIANT_MAP`.** It is defined in `@mcp-abap-adt/interfaces` and was republished from here, so it goes with the rest — but unlike the types, a `import { SERVICE_BINDING_VARIANT_MAP } from '@mcp-abap-adt/adt-clients'` fails at runtime, not just at compile time. Import it from `@mcp-abap-adt/interfaces`. `resolveBindingVariant` beside it is genuinely this package's own and stays.

  The first pass removed seventeen and reported the job done. It was not: that scan looked at a single barrel, and types reached the root through several. The count came from asking the compiler for both packages' export sets and intersecting them, which is the only way to get it right.

  Seventeen of them were republished from the root — thirteen under de-`I`-prefixed aliases (`IObjectReference` as `ObjectReference`, `IPackageHierarchyNode` as `PackageHierarchyNode`, and so on) plus four under their own names. Import them from `@mcp-abap-adt/interfaces` directly:

  ```ts
  // before
  import type { PackageHierarchyNode, ObjectReference } from '@mcp-abap-adt/adt-clients';
  // after
  import type { IPackageHierarchyNode, IObjectReference } from '@mcp-abap-adt/interfaces';
  ```

  The aliases were a temporary measure that outlived its purpose. Thirteen of the eighteen appeared **only** in this package's own barrel — they existed to be re-exported and for nothing else; five were referenced nowhere at all; no production file used any of them. Two integration tests did, and now import from `interfaces` like any other consumer. Public surface: 266 exported names down to 249, with the 45 runtime exports unchanged.

### Fixed
- **The session stub modelled a SAP behaviour that does not exist.** Its CSRF endpoint minted a new `SAP_SESSIONID` on every fetch, ignoring the cookie the client presented. Real SAP returns a fresh token for the *same* session when one is presented — which is the only reason a 403 mid-lock is survivable at all. Once connector 3.0.0 began treating a changed session identity as fatal (correctly: a changed identity means the lock is gone), an ordinary token refresh started reading as a replacement and the mid-lock recovery test failed. The stub now keeps a presented session and still opens a distinct one when none is presented, so a silent re-establishment stays visible.

### Added
- **The documented API now matches the exported one, in both directions.** Two examples — in `README.md` and `docs/usage/CLIENT_API_REFERENCE.md` — imported `AdtObjectType` and `AdtSourceObjectType` from this package; they now come from `@mcp-abap-adt/interfaces`, which owns them. The README described three clients — `ManagementClient`, `LockClient`, `ValidationClient` — that exist nowhere in the codebase and never did in this package; a reader would have gone looking for them. Meanwhile eight real exports were documented nowhere: six handler classes and the `isModernAdtSystem` / `resolveContentTypes` helpers. Both sides are now written down.
- **The README no longer promises enhancement exports the package does not make.** It listed `ENHANCEMENT_TYPE_CODES` and the URL helpers (`getEnhancementBaseUrl`, `getEnhancementUri`, `supportsSourceCode`, `isImplementationType`, `isSpotType`) among this package's runtime exports. None of them ever reached the root — they are internal to `core/enhancement` and stay internal. Exporting them to make the sentence true would have been backwards: the API is decided deliberately and the documentation describes it, not the other way round, and an export is a promise to keep.
- **The runtime surface is pinned by an explicit manifest.** `publicApiSurface.test.ts` lists every value the package hands out and asserts the set matches exactly. Adding or losing an export fails the suite and has to be acknowledged by editing the list — which is the point: the surface is a decision, not a side effect of a barrel edit.

  The README's claim lists are marked with `surface:begin`/`surface:end` and checked against that surface. An earlier attempt recognised claims by their shape in prose and kept missing them — a list wrapped onto a second line, two helpers separated by a slash, a section it was never pointed at, and it read `null` out of "the record, or `null`" as a promise. Heuristics over prose are not a guard but the appearance of one; the fences say what is a claim instead of leaving it to be guessed.
- **A test that every documented import resolves** (`docsImportsResolve.test.ts`), across `README.md` and all of `docs/`. It exists because the manual version failed three times, the last one instructively: the check was run *before* a batch of exports was removed, passed, and was then reported afterwards as though it still held. A snapshot of a moving surface is not a check. `CHANGELOG.md` is deliberately excluded — a migration note showing the old import is correct precisely because it no longer resolves.
- **A test of the public API surface** (`publicApiSurface.test.ts`), importing from the package entry point the way a consumer does. It exists because a claim here outran the code: `parseSearchResults` was described as exported while the symbol never reached the public barrel — it had `export` in its own module, the module was not re-exported, and only a deep import into `dist/` could reach it, which is a consumer stepping past the package boundary rather than an API. A `src/`-relative import would have passed with the barrel unwired and proved nothing.
- **A conformance test that pins the handed-out capabilities** (`unitTestContractConformance.test.ts`). Written from the consumer's side deliberately: a class's `implements` clause is already checked by the compiler, so repeating it would prove nothing. What nothing pinned is the other half — that `AdtClient.getXxx()` passes the capability outwards. Narrow a getter back and every `implements` clause still compiles while the consumer silently loses the capability, which is precisely how `run()` came to be unreachable. The test also asserts the narrowing bites: `update`, `delete`, `activate`, `lock` and `getVersions` must stay *out* of the handed-out type. Verified to fail when the contract is regressed, not just to pass.
- **`AdtUtils.search()`** — the `IAdtSearchable` capability, returning `ISearchResult[]`. `searchObjects()` still returns the raw response and is not going anywhere: one answers "what came back over the wire", the other "which objects matched", and both are legitimate questions. `parseSearchResults()` is exported **from the package root** for callers that already hold the XML — it needs no connection, so `getUtils()` is not a route to it.

  The parser accepts the objectReference attributes with or without the `adtcore:` prefix. That is not defensive padding: the payload is not consistent about it across releases, and pinning one spelling would return silently empty hits on a system that uses the other.

- **`AdtClient` refuses a handler over a connection nobody connected.** Every `getXxx()` factory checks first, and throws with `code: ADT_NOT_CONNECTED`. Connecting stays the **consumer's** job — this library does not own the connection and must not connect on anyone's behalf — but a connector injected without `connect()` used to surface deep inside an operation chain: the handlers collect failures into `state.errors` rather than stopping, so the result was a state object full of `ADT_NOT_CONNECTED` after the chain had walked its whole length. It now fails before anything happens.

  Only asked of a connection that **answers the question** — `isConnected()` lives on `ISessionLifecycleAware`, not on `IAbapConnection`. An RFC connection has no HTTP session and no such method, and a transport that cannot answer is not blocked on its silence. That is a real limit rather than an oversight: a transport with no session has no "not connected" state to catch, so the guarantee is narrower than "every `IAbapConnection`".

  The check looks for `isConnected` alone, which is the only method it calls. Deliberately *not* the whole atom: a type **predicate** narrows to the whole interface and so must verify all of it, but this asks one question, and demanding the other two would only make it step aside for a connection that could have answered.

### Changed
- **Unit tests run without SAP, with the plain command.** `globalSetup`'s connectivity preflight now skips a unit-only run, and is bounded by a timeout (`SAP_PREFLIGHT_TIMEOUT_MS`, default 10s) when it does run. Before, `npx jest src/__tests__/unit` demanded a reachable SAP: with a stale `.env` it aborted the whole suite, and against a host that accepts a socket then says nothing it simply waited — and since `testTimeout` is 15 minutes, that was indistinguishable from a hung test, with the blame landing on whichever test was next. Running unit tests needed an undocumented `MCP_ENV_PATH=/tmp/nonexistent-env` to sidestep it; that trick is no longer necessary.
- **Test contract updated to the 2.0.0 lifecycle.** `connectorSessionContract.test.ts` had a test documenting the old defect — a request on a never-connected connector opened a session on the fly, and `reset()` was followed by a silent new session under the same conversation id. It now pins the fix from the other side: the request is refused, and **nothing reaches the server**, which is the part that matters — a refusal after the LOCK landed would still have left a lock behind.

## [8.0.0] - 2026-07-22

### Changed (BREAKING)
- **Handlers now declare their honest capability set.** Each object handler `implements` only the capability atom interfaces it genuinely supports (e.g. `AdtDomain` implements everything except `IAdtVersionable`, since it has no `/source/main`), instead of the fat `IAdtObject`. Correspondingly, `AdtClient.getXxx()` — and, by inference, `AdtClientBatch.getXxx()` — return types are **narrowed** to that honest set.
- **Consequence:** calling a capability a handler does not have is now a **compile error** instead of a runtime throw. For example `client.getDomain().getVersions(...)` no longer type-checks. This **only** breaks code that referenced methods which always threw at runtime (`ADT_UNSUPPORTED_OPERATION`); no working code is affected. Requires `@mcp-abap-adt/interfaces ^11.3.0` (the capability composites).
- The removed-from-contract methods remain on the classes at runtime, marked `@deprecated`, and will be deleted in a later major.

### Deferred (still return the wide type this release)
- `getFeatureToggle`, `getServiceBinding` (implement widening interfaces `IFeatureToggleObject` / `IAdtServiceBinding` that extend `IAdtObject`), and `getRequest`, `getUnitTest`, `getCdsUnitTest` (wrong-contract / test-runner — `AdtRequest.update`/`delete` are known defects to fix first). These will be narrowed in a follow-up.

## [7.6.0] - 2026-07-21

### Changed
- **Pilot of the capability-composition architecture.** `AdtClass`, `AdtDomain` and `AdtServiceDefinition` now route lock/unlock (and, for the two source-backed types, version history) through shared `LockCapability` / `VersionsCapability` implementations parameterized by a per-handler strategy, instead of bespoke per-type wrappers. `AdtDomain` composes no `VersionsCapability` — it has no `/source/main`, so the absence is structural rather than a throwing stub. Requires `@mcp-abap-adt/interfaces ^11.2.0` (the capability atom interfaces `IAdtCrud`, `IAdtLockable`, `IAdtVersionable`, …).

No API change from the composition work: the `IAdtObject` public surface is byte-identical (verified across all seven entry points — empty diff) and behaviour is unchanged (full unit suite, including cross-handler lock/unlock ordering conformance). This release also carries the 7.5.1 activation fix below.

## [7.5.1] - 2026-07-21

### Fixed
- **`activateObjectInSession` no longer masks a failed activation as success (#78).** ADT's `/sap/bc/adt/activation` endpoint returns HTTP 200 even when activation fails (object locked by another session, syntax errors), carrying a `<chkl:messages>` body with `chkl:properties activationExecuted="false"` and/or `<msg type="E">` entries. The shared helper previously returned that response unchecked, so every object type built on it (domain, program, table, structure, class, interface, ddl, tabletype, functionModule, functionInclude, metadataExtension, behaviorDefinition, enhancement, unitTest — 15 in total) reported a false success on a locked/failed activation. This is the root cause of the downstream false `success:true` in fr0ster/mcp-abap-adt#154 (`UpdateDomain` on a locked domain). The helper now inspects the body and throws on an **explicit** failure signal only (`activationExecuted="false"` or error-severity `<msg>`), collecting the ADT error text into the thrown message. Empty, unparseable, or unrecognized bodies are still treated as success, so the differing success-body shapes across the 15 types are never regressed into false failures. The 9 object types that already parse their own activation response (dataElement, serviceDefinition, accessControl, scalarFunction, scalarFunctionImplementation, transformation, appendStructure, authorizationField, featureToggle) are unaffected — they do not route through the shared helper.

## [7.5.0] - 2026-07-19

### Changed
- **All public types are now sourced from `@mcp-abap-adt/interfaces` (requires `^11.0.0`).** The library no longer declares its own copies of the types that also exist in the contract package. Every low-level `*Params` interface (83 across 26 modules), every `IXxxConfig`/`IXxxState` pair, the promoted option/result types, and the 25 cross-cutting types in `src/core/shared/types.ts` are now `export type { … } from '@mcp-abap-adt/interfaces'` re-exports. This removes the duplication that had silently drifted between the two packages — there is now a single definition site per type.
- **No API break.** The public surface was captured before and after the migration across all 7 entry points (`index`, `index.core`, `index.runtime`, `index.batch`, `index.ws`, `index.abapgit`, `index.executors`) — 537 exported names, byte-identical diff. Every promoted type was additionally checked for mutual structural assignability against its interfaces counterpart before the local declaration was removed; zero mismatches. Import paths are unchanged, including the widely-used `../shared/types` route to `IReadOptions`.
- Runtime exports stay local and untouched: `enhancement` (`ENHANCEMENT_TYPE_CODES`, `getEnhancementBaseUrl`, `getEnhancementUri`, `supportsSourceCode`, `isImplementationType`, `isSpotType`) and `service` (`resolveBindingVariant`, `SERVICE_BINDING_VARIANT_MAP`). `IAdtClientOptions` is deliberately kept local — it describes this client, not the contract.

Consumers are encouraged to import types directly from `@mcp-abap-adt/interfaces` rather than through this package; the re-exports exist so that existing imports keep working.

## [7.4.4] - 2026-07-17

### Changed
- **Bump `@mcp-abap-adt/interfaces` to `^10.0.0`.** interfaces 10.0.0 removes the no-op `source_code` from its create-params (completing the 7.4.3 drift resolution — see interfaces CHANGELOG). No adt-clients code change: adt-clients uses its own local param copies and never imported the removed fields. Build, lint, and the full unit suite (348) pass against interfaces 10.0.0.

## [7.4.3] - 2026-07-16

### Changed
- **Removed dead `source_code` from create-params.** The no-op `source_code` field is removed from 4 internal `ICreateXxxParams` (accessControl, functionInclude, scalarFunction, serviceDefinition) and its 3 dead `create()` pass-throughs (accessControl, serviceDefinition direct; functionInclude `buildCreateParams`). `create()` posts metadata only — source is written by `update()`, mirroring Eclipse ADT. `ICreateEnhancementParams.source_code` is publicly exported, so it is kept and marked `@deprecated` rather than removed (no API break). `program` and the live `IUpdateXxxParams.source_code` fields are untouched.
- **featureToggle: removed ignored `withLongPolling` plumbing.** The low-level `readFeatureToggle` accepted a `withLongPolling` option (via a featureToggle-local `IReadOptions` duplicate) it never sent. The dead parameter and the duplicate type are removed; the public `read()`/`readMetadata()` keep the option (mandated by `IAdtObject`) but it is documented as not forwarded — SFW readiness is a plain GET (endpoint support unverified, on-prem).

No published-API break: the one public field (`ICreateEnhancementParams.source_code`) is preserved as `@deprecated`; everything else removed is internal.

## [7.4.2] - 2026-07-16

### Fixed
- **Final read in `update()` returned the stale active version instead of the written one.** Follow-up to 7.4.1, which fixed the readiness read (step 3.5); this fixes the *final* read at the end of `update()` in the non-activate path. When `update()` runs without `activateOnUpdate`, it writes the source under a lock and stops, then reads the object back into `readResult` — three handlers read the **active** version there, which (with no activation) holds pre-update content, or nothing for a never-activated object, so the returned `readResult` could not reflect the write.
  - `authorizationField` and `functionInclude` passed `'active'` explicitly; `enhancement`'s `getEnhancementSource` defaults to `'active'` and now passes `'inactive'` (mapped to `workingArea` in the enhancement URI dialect). The other 12 source-bearing handlers already read `inactive` here.
  - `package` is deliberately unchanged: verified live that a package returns identical content for `version=active` and `version=inactive` (no distinct inactive version, no activation step), so reading active there is equivalent, not stale.
  - No API change: the final read is an internal step of `update()`. New unit test asserts the invariant across all 15 source-bearing handlers — `update()` without activation never issues a `version=active` read.

## [7.4.1] - 2026-07-16

### Fixed
- **Post-update readiness read polled the wrong version.** After `update()` writes source/metadata under a lock, the object exists only as the *inactive* version — but the readiness read (step 3.5) polled the *active* one, so it could never observe the write it was meant to wait for. It now polls the version that was just written.
  - Verified against a live system: while an activated service definition is updated and not yet reactivated, `version=active` returns the content that predates the update, and `version=inactive` returns what the `PUT` just wrote. For an object that was never activated, the active version is empty.
  - The step never surfaced as a failure: `read()` maps 404 to `undefined` (and on cloud this endpoint answers `200` with an empty body rather than 404), and the call sits in a `try`/`catch` — so the flow logged `object is ready after update` regardless and tests stayed green. The bug was a silent no-op, not an error.
  - Applies to the 16 handlers whose `read()` forwards the version: `accessControl`, `authorizationField`, `behaviorDefinition`, `behaviorImplementation`, `class`, `ddl`, `enhancement`, `featureToggle`, `functionInclude`, `functionModule`, `interface`, `package`, `program`, `serviceDefinition`, `structure`, `table`, `transformation`. Unchanged where the version is dropped before the request (`metadataExtension`, `domain`, `dataElement`, `functionGroup`, `tabletype`) — the literal has no effect there. The post-activation read (step 6.5) still reads `active`, which is correct.
  - No API change: the readiness read is an internal step of `update()`.
- **`AdtServiceDefinition` docblock corrected.** It described `create()` as running a `validate → … → activate` chain and called the object DDLS. `create()` posts metadata only (SRVD/SRV); the source code is written by a subsequent `update()`, mirroring Eclipse ADT.

## [7.4.0] - 2026-07-16

### Added
- **Session-scoped lock registry with `unlockAll()` safety net.** `AdtClient` now owns one `LockRegistry` shared by every handler it creates, so all enqueue locks held in the session are tracked in one place. New API on `AdtClient`: `unlockAll()` releases every dangling lock in a single call and returns the ones it could not release (`LockFailure[]`); `pendingLocks` lists the keys currently held (e.g. `Domain/ZFOO`, `DataElement/ZBAR`); and `[Symbol.asyncDispose]` enables `await using client = …` cleanup.
  - This is a **last-resort** safety net for abandoned locks (a forgot-to-unlock, or a managed flow that threw before its unlock). It deliberately does **not** make the lock→unlock critical section non-interruptible — preventing a client timeout from interrupting that section remains the caller's responsibility. On process crash/kill the ultimate backstop is SAP releasing the session's enqueue locks on session-drop.
  - Every lock-holding handler is wired to track on lock and untrack on clean unlock — across public `lock()`/`unlock()`, the managed `create()`/`update()` chains, and error-cleanup unlock. Nested handlers (`functionModule`/`functionInclude`) use composite `Type/group/name` keys; `enhancement` captures its type in the unlock; class-includes (`LocalTestClass`/`Types`/`Definitions`/`Macros`) inherit the wired `AdtClass` lock/unlock. No-op-lock handlers (`service`/`transport`/`unitTest`/`messageClassMessage`) are excluded — their `lock()` is unsupported.
  - `unlockAll()` runs the whole batch under a single `stateful`→`stateless` transition, so a per-unlock switch to stateless cannot clear the session mid-batch (as `RfcAbapConnection` does) and invalidate the remaining lock handles. `[Symbol.asyncDispose]` is best-effort: it never throws (so it cannot mask the error that ended the `using` scope), logs a warning for any residual failure, and leaves those locks observable via `pendingLocks`.

## [7.3.1] - 2026-07-04

### Fixed
- **Message class: wire `corrNr` (transport request) from config**, completing the deferred transport support. `transportRequest` now flows into every mutating call like the other CRUD object types: class create adds `?corrNr=`, class update and the message PUTs add `&corrNr=`, and class delete emits `<del:transportNumber>`. The value comes solely from `config.transportRequest` — local packages send no `corrNr`, transportable systems flow the configured transport.

## [7.3.0] - 2026-07-04

### Added
- **Message class (MSAG) CRUD.** Two new `IAdtObject` handlers via `AdtClient`: `getMessageClass()` (the class shell — create/read/update/delete/validate, no activation) and `getMessageClassMessage()` (an individual message, read-modify-write over the parent class). New config/state types `IMessageClassConfig`/`IMessageClassState` and `IMessageClassMessageConfig`/`IMessageClassMessageState`; requires `@mcp-abap-adt/interfaces` `^9.2.0` for the param types.
  - Empirically verified against the ADT contract (the ABAP Cloud system + Eclipse traces): class delete uses the stateless deletion service (`/sap/bc/adt/deletion/check` + `/delete`); a message is added/updated with a two-level lock (`LOCK_MSG` + class `LOCK …&onSave=X`) then a full-class PUT, and deleted by moving it into `<mc:deletedmessages>` (not by omission or a message-level DELETE); `validate` POSTs to `/messageclass/validation`.
  - Non-applicable operations throw `AdtOperationError` with `code === UNSUPPORTED_OPERATION`. Message/class attributes round-trip verbatim (including unknown/future namespaces and attributes). Transport (`corrNr`) is not yet wired — local-package path only.

## [7.2.1] - 2026-07-01

### Security
- **Bump vulnerable dependencies.** Raise `axios` floor to `^1.18.1` (fixes SSRF / prototype-pollution / credential-leak / ReDoS advisories) and `fast-xml-parser` to `^5.9.3` (fixes entity-expansion and injection advisories), refreshing their transitives (`form-data`, `follow-redirects`, `fast-xml-builder`). `npm audit` now reports 0 vulnerabilities. No API changes.

## [7.2.0] - 2026-06-30

### Added
- **Version history now surfaces the transport request.** `getVersions` (`parseVersionsFeed`) reads each version entry's transport-request `<atom:link>` and populates the new optional `IObjectVersion.transportRequest` (e.g. `'DEVK901917'`) and `transportDescription` (its short text). An entry may carry two such links (sapgui + adt) with the same request — the first wins; versions without a transport leave both undefined. Requires `@mcp-abap-adt/interfaces@^9.1.0`.

## [7.1.0] - 2026-06-28

### Added
- **Per-group subpath exports.** New entry points let a consumer load only the subgraph it needs instead of the whole barrel: `@mcp-abap-adt/adt-clients/core` (CRUD: `AdtClient`, `createAdtClient`, all object-type types + `AdtUtils`), `./runtime`, `./batch`, `./ws`, `./abapgit`, `./executors`. `AdtClient` has zero static edges into runtime/batch/ws/abapgit/executors, so `/core` never evaluates those barrels. The root `'.'` import is unchanged (re-exports every group barrel) — fully backward compatible.

### Changed
- `yaml` moved from `dependencies` to `devDependencies` (only a non-shipped `tools/` script used it).

### Fixed
- **Where-used result parsing is namespace-prefix agnostic.** `getWhereUsedList` now parses the `usageReferences` response whether SAP returns the `usagereferences:` or `usageReferences:` namespace prefix (some systems differ), instead of silently returning zero references (fr0ster/mcp-abap-adt-clients#60).

## [7.0.1] - 2026-06-28

### Fixed
- **Where-used resilient to systems without `/usageReferences/scope`.** Some S/4 releases answer the `/sap/bc/adt/repository/informationsystem/usageReferences/scope` sub-resource with HTTP 404 for every object type, which aborted the whole search and silently returned zero references (surfacing downstream as `GetStructuresList` reporting 0 append structures). `getWhereUsed` no longer auto-fetches a default scope — with no `scopeXml` it posts the minimal Eclipse-style `usageReferenceRequest` and lets SAP apply its default scope; it never calls `/scope` itself. `getWhereUsedList` still uses the two-step scope flow for server-side type filtering where available, but catches a missing-scope-resource (404/406) and falls back to an unscoped search with client-side type narrowing; auth/network/5xx still propagate (fr0ster/mcp-abap-adt-clients#58).

> Note: 7.0.0 (object version history) was tagged and GitHub-released but not published to npm; 7.0.1 is the first npm release of the 7.x line and includes both 7.0.0 and this fix.

## [7.0.0] - 2026-06-28

### Added
- **Object version history.** Every object handler now implements `getVersions(config)` (list the SAP version history as `IObjectVersion[]`) and `getVersionSource(contentUri)` (fetch a specific version's source). Each handler owns its own version endpoint: source-bearing types GET `<sourceUri>/versions` (classes use `/includes/{type}/versions`) as an Atom feed; non-source types and types without a version resource throw `AdtOperationError(code = UNSUPPORTED_OPERATION)` — raw HTTP is never surfaced. Verified on an ABAP Cloud system end-to-end for table, class, interface, and serviceDefinition; other source types build a candidate URL that safely degrades to `UNSUPPORTED_OPERATION` where the endpoint is absent.

### Changed (BREAKING)
- **Requires `@mcp-abap-adt/interfaces@^9.0.0`** (up from `^7.3.0`), which adds the required `getVersions`/`getVersionSource` methods and `IObjectVersion`/`AdtObjectErrorCodes.UNSUPPORTED_OPERATION` to `IAdtObject`. Consumers that implement `IAdtObject` themselves must add the two methods; consumers pinned to an older `interfaces` major must upgrade. Major bump.

## [6.1.0] - 2026-06-26

### Added
- **`getWhereUsedList` type filtering** — new `enableOnlyTypes?: string[]` and `disableTypes?: string[]` on `IGetWhereUsedListParams`. `enableOnlyTypes` restricts the where-used search to specific ADT object types (e.g. `['TABL/DS', 'TABL/DT']`), so SAP applies the selection server-side and never searches — nor returns — the unwanted types (e.g. hundreds of `CLAS/OC`). `disableTypes` prunes types from the default scope. `enableOnlyTypes` takes precedence over `enableAllTypes`; `disableTypes` is applied on top.

### Fixed
- **`modifyWhereUsedScope` attribute-order bug** — the `enableOnly` / `enable` / `disable` options silently never matched, because the implementation assumed the scope XML emits `name` before `isSelected`, whereas SAP emits `isDefault isSelected name` (name LAST). Reworked to flip `isSelected` per `<usagereferences:type>` tag independent of attribute order, preserving tag order and the opaque `payload` blob. `enableAll` was unaffected.

## [6.0.0] - 2026-06-25

### Added
- **`AdtClient.getScalarFunction()`** — CRUD + lifecycle client for **CDS scalar functions** (`DSFD/SCF`, `/sap/bc/adt/ddic/dsfd/sources`). Source-based object created via the `blue:blueSource` envelope; full create → check → lock → update → unlock → activate chain mirroring `serviceDefinition`. Exposes `IScalarFunctionConfig`/`IScalarFunctionState`.
- **`AdtClient.getAppendStructure()`** — CRUD + lifecycle client for **append structures** (`TABL/DS`, `/sap/bc/adt/ddic/structures`) that extend a base **table or structure** via the `adtcore:adtTemplate`/`base_structure` create property and `extend type …` source (both base kinds use the same `base_structure` key — verified live). Exposes `IAppendStructureConfig`/`IAppendStructureState`.
- **`AdtClient.getScalarFunctionImplementation()`** — CRUD + lifecycle client for **scalar function implementations** (`DSFI/SFI`, `/sap/bc/adt/ddic/dsfi`), completing the scalar-function feature (definition + implementation). Created via the blues **v2** envelope + base64 `additionalCreationProperties` (`scalarFunctionName`/`engineValue`: `sqlEngine`|`amdpEngine`). Asymmetric contract: `read()` returns the implementation **JSON** (`/source/main`), `update()` writes that JSON, `updateMetadata()` writes the blues v2 XML object. The DSFD+AMDP+DSFI trio is activated by the consumer via `getUtils().activateObjectsGroup`. Exposes `IScalarFunctionImplementationConfig`/`IScalarFunctionImplementationState`.
- All three new factory methods are mirrored on **`AdtClientBatch`**.
- Shared: `escapeXmlAttr` (`src/utils/xml.ts`); `getObjectUri` (checkRun) and `buildObjectUri` (group activation) mappings for `dsfd/scf`, `tabl/ds`/`append_structure`, and `dsfi/sfi`.

### Changed
- **BREAKING — `View` client renamed to `Ddl`** (fr0ster/mcp-abap-adt#49). The client always targeted the generic DDL-source endpoint `/sap/bc/adt/ddic/ddl/sources/` (CDS views, AMDP table functions, other DDL sources), so the `View` name was misleading. **Migration:** `AdtClient.getView()` → **`getDdl()`**; `AdtView`/`AdtViewLegacy` → `AdtDdl`/`AdtDdlLegacy`; `IViewConfig`/`IViewState` → `IDdlConfig`/`IDdlState`; config field `viewName` → `ddlName`. No endpoint or behaviour changes — mechanical rename only.

## [5.8.0] - 2026-06-17

### Changed
- **`getFunctionInclude().read()` now returns the include SOURCE**, matching the `IAdtObject` contract and the behaviour of `class`/`program`/`functionModule` `read()`. It previously returned the include's `finclude` metadata XML, which was inconsistent. The metadata is now obtained via **`readMetadata()`** (unchanged). `readSource()` remains available and `read()` is an alias of it. Internal create/update readiness polling and `readMetadata()` use a private metadata read, so the CRUD chain is unchanged. **Migration:** if you called `getFunctionInclude().read()` expecting metadata XML, switch to `readMetadata()`.

## [5.7.1] - 2026-06-16

### Fixed
- **`getFunctionInclude().delete()` no longer reports a phantom success.** The ADT deletion service answers HTTP 200 even when it refuses to delete (e.g. `<del:object del:isDeleted="false"><del:message del:type="E"><del:text>Only delete function module includes using Function Builder</del:text>`); the low-level `deleteFunctionInclude` previously hardcoded `{ success: true }` and ignored the result. It now parses `del:deletionResult` and throws with the server's message when `isDeleted` is not `true` (verified against a real system). Lets callers distinguish a real delete from a server-refused one (some FUGR includes can only be removed via the Function Builder).

## [5.7.0] - 2026-06-15

### Added
- **`AdtUtils.listFunctionModules(functionGroupName)`** and **`AdtUtils.listFunctionGroupIncludes(functionGroupName)`** (`getUtils().list…(...)`) — read-only listing of a function group's function modules (`FUGR/FF`) and includes (`FUGR/I` — TOP, UXX collector, custom FORM includes) via an ADT nodestructure drill-down (root → child-type node → names). Both share one core (`listFunctionGroupChildren`). `NODE_ID`s are read as strings (`parseTagValue: false`, so zero-padded ids like `000007` are preserved). Responses are validated in two layers — well-formedness (`XMLValidator`) and expected `asx:abap/asx:values/DATA` envelope (plus `OBJECT_TYPES` on the root) — and a malformed, non-2xx, or wrong-shape response throws rather than silently returning `[]`. Names are deduped by uppercased key (first occurrence wins, order preserved). Additive; `getIncludesList` is unchanged.

## [5.6.0] - 2026-06-13

### Added
- **`package` create now honours the configurable master language** (fr0ster/mcp-abap-adt#105). `IPackageConfig.masterLanguage` + `ICreatePackageParams.master_language` (interfaces 7.3.0) feed both `adtcore:language` and `adtcore:masterLanguage`; resolves `config.masterLanguage → systemContext.masterLanguage → EN`, with blank (empty/whitespace) treated as unset and surrounding spaces trimmed. Default stays EN. Brings `package` in line with the other object types.

### Changed
- Bumped `@mcp-abap-adt/interfaces` from `^7.0.0` to `^7.3.0` (adds `ICreatePackageParams.master_language`).

### Fixed
- **behaviorDefinition: URL-encode namespaced object names in ADT paths** (#37, thanks @eseuve). Namespaced behavior definitions (`/NSP/…`) could not be read/locked/updated/activated/checked/unlocked/deleted because the raw `/` broke the ADT path; names are now wrapped with `encodeSapObjectName(...)` across all path-based operations, matching class/interface/view.

## [5.5.0] - 2026-06-12

### Added

- **Master/original language for newly created objects is now configurable** instead of always hardcoded to `EN`. `IAdtClientOptions.masterLanguage` is carried into `IAdtSystemContext.masterLanguage`, and every language-aware `create` now resolves `config.masterLanguage ?? this.systemContext.masterLanguage` and writes the result to **both** `adtcore:language` and `adtcore:masterLanguage`. Covered: class, program, interface, view, domain, structure, table, table type, data element, function group, service definition, access control, transformation, enhancement, behavior definition, metadata extension. When unset it still defaults to `EN`, so existing behaviour is unchanged. Consumers source this from the logon language (`SAP_LANGUAGE`) with an optional per-call `config.masterLanguage` override. (fr0ster/mcp-abap-adt#105)
- Optional `masterLanguage?` on each `IXxxConfig` and `ICreate*Params`. Additive; no breaking change.

### Fixed

- **metadata extension** create no longer emits a contradictory payload: `adtcore:language` was hardcoded to `EN` while `adtcore:masterLanguage` honoured the configured language. Both now use the resolved language. It also gained the missing `systemContext` fallback (previously only `config.masterLanguage`).
- **behavior definition** create now passes the resolved master language (it previously ignored it and always created as `EN`).
- **ServiceBinding** now receives `systemContext` (`getServiceBinding()` previously constructed it without one), so the global `IAdtClientOptions.masterLanguage`/`masterSystem`/`responsible` are honoured. Resolution order is `params → systemContext → getSystemInformation() auto-detect → default` — an explicit override now wins over auto-detection.

### Note

- `package` is intentionally not covered — its `ICreatePackageParams` lives in `@mcp-abap-adt/interfaces` and will follow once that field is added upstream.

## [5.4.4] - 2026-06-11

### Fixed

- Object writes (update/delete) no longer fail with `423 … not locked (invalid lock handle)` on older ABAP systems (e.g. BASIS 7.55) over HTTP. The handlers acquired the lock in a **stateful** request but then immediately switched the connection back to **stateless** (`setSessionType('stateless')`) before sending the lock-bound PUT, so the lock handle was no longer valid on kernels where it is only honoured inside stateful requests. The connection now stays **stateful for the whole lock→check→update→unlock chain**; `unlock()` (and error/cleanup paths) restores stateless afterwards. Newer kernels (758/816) tolerated the stateless write, which is why this only surfaced on older BASIS. Applied uniformly across all object types — both the standalone `lock()` methods and the inline create/update/delete chains (class, interface, program, function module/group/include, domain, package, table, structure, view, table type, data element, service definition, metadata extension, access control, transformation, behavior definition, enhancement, authorization field, feature toggle). `AdtClassLegacy` already followed this pattern. (#106)

## [5.4.3] - 2026-05-13

### Fixed

- `checkAccessControl` no longer throws with an empty message when the ADT CHECK reporter intermittently returns `has_errors=true` with zero items in `errors`. Under sustained load on the ABAP Cloud system (full integration suite), the async validation occasionally has not materialized yet — `parseCheckRunResponse` sets `has_errors=true` because `status='notProcessed'`, even with no real findings. The check now retries once with a 2 s delay and treats the state as a warning if it persists, matching the retry-on-transient pattern used in `src/core/view/check.ts`. Real findings (`errors` non-empty) still throw with the full message as before. (#20)

## [5.4.2] - 2026-05-13

### Changed

- Bumped `@mcp-abap-adt/connection` dev dependency from `^1.8.0` to `^1.8.1` to pick up the stale-CSRF token recovery fix. On on-prem SAP with basic auth, a cached CSRF token could become stale and cause `401 + HTML login form` on POST/PUT/DELETE; the connection layer now recognizes this as a stale-token signal, clears the cached token/cookies, and retries. (#34)

## [5.4.1] - 2026-04-20

### Fixed

- `tools/adt-object-entities.js` now enumerates standalone top-level clients under `src/clients/` (AdtAbapGitClient, AdtRuntimeClient, AdtExecutor, AdtClientsWS, DebuggerSessionClient). Previously the generator only scanned `src/core/*` and `AdtClient.ts`, so clients added as non-IAdtObject siblings were invisible in `docs/usage/ADT_OBJECT_ENTITIES.md`. Regenerated. (#32)

## [5.4.0] - 2026-04-20

### Added

- **AdtAbapGitClient** — standalone top-level client (not a factory on AdtClient) wrapping the SAP-official ADT-integrated abapGit (`/sap/bc/adt/abapgit/*`). Covers link, pull (with async status polling and an abort/timeout recovery contract that attaches `lastKnownStatus` to thrown errors), unlink (via `DELETE /repos/{key}`), listRepos, getRepo, getErrorLog, and checkExternalRepo (pre-link probe with access mode and branch list). Specialized `IAdtAbapGitClient` interface. Available on SAP BTP ABAP Environment / cloud and modern on-prem from ABAP Platform 2022+; absent on legacy kernels. (#30)

## [5.3.0] - 2026-04-19

### Added

- **featureToggle** core module: FTG2/FT type handler with full CRUD + lifecycle, plus five domain methods (switchOn, switchOff, getRuntimeState, checkState, readSource) through the specialized IFeatureToggleObject interface. New AdtClient.getFeatureToggle() factory. Endpoint /sap/bc/adt/sfw/featuretoggles/{name}. Hybrid XML metadata + JSON source payload — first JSON-source-bearing core module. Available on modern on-prem and cloud MDD; absent on legacy kernels. (#27)

### Documentation

- Expanded CLIENT_API_REFERENCE featureToggle section with full coverage of all five domain methods, realistic source-body example, update semantics, and an environment-matrix table (modern on-prem / cloud / legacy). (#28)

## [5.2.1] - 2026-04-19

### Fixed

- Remove vestigial `optionalDependencies.node-rfc` from `package.json` and regenerate `package-lock.json`; RFC transport has been provided by `@mcp-abap-adt/sap-rfc-lite` via `@mcp-abap-adt/connection` for several releases, and the direct `node-rfc` entry was dead metadata. (#23, #24)

### Documentation

- Align `docs/usage/RFC_CONNECTION.md`, `docs/architecture/LEGACY.md`, and `CLAUDE.md` to reference `@mcp-abap-adt/sap-rfc-lite` instead of `node-rfc`. (#24)

## [5.2.0] - 2026-04-19

### Added

- **authorizationField** core module: SUSO / AUTH type handler with full CRUD + lifecycle. New `AdtClient.getAuthorizationField()` factory. Endpoint `/sap/bc/adt/aps/iam/auth/{name}`. Available on modern on-prem (BASIS 816+) and cloud MDD; absent on legacy systems. (#19)
- **functionInclude** core module: FUGR/I source-bearing handler with full CRUD + lifecycle and dedicated `readSource()`. New `AdtClient.getFunctionInclude()` factory. Endpoint `/sap/bc/adt/functions/groups/{groupName}/includes/{includeName}`. Available on all systems (legacy, modern on-prem, cloud). (#19)

### Documentation

- README, CLIENT_API_REFERENCE, ARCHITECTURE, LEGACY, ADT_OBJECT_ENTITIES updated for the two new modules. (#21)

## [5.1.0] - 2026-04-16

### Changed

- **Dependencies**: `@mcp-abap-adt/connection` upgraded to `^1.8.0`

## [5.0.0] - 2026-04-14

### Breaking Changes

- **ServiceBinding**: `ICreateServiceBindingParams` now requires `bindingVariant: ServiceBindingVariant` instead of separate `bindingType`/`bindingVersion`/`bindingCategory` fields (#17)
- **ServiceBinding**: `ICreateAndGenerateServiceBindingParams` no longer has a `serviceType` field — derived from variant automatically
- **Dependencies**: `@mcp-abap-adt/interfaces` upgraded to `^7.0.0`, `@mcp-abap-adt/connection` to `^1.7.0`

### Added

- **Transformation module**: Full CRUD support for SAP XSLT transformations (`SimpleTransformation` and `XSLTProgram`) via new `AdtClient.getTransformation()` factory method
  - Types: `ITransformationConfig`, `ITransformationState`, `TransformationType`
  - Operations: validate, create, read, readMetadata, readTransport, update, delete, lock, unlock, check, activate
  - Endpoint: `/sap/bc/adt/xslt/transformations`
  - Content-Type: `application/vnd.sap.adt.transformations+xml`
- **ServiceBindingVariant**: `resolveBindingVariant()` helper, `SERVICE_BINDING_VARIANT_MAP` re-exported from interfaces
  - Variants: `ODATA_V2_UI`, `ODATA_V2_WEB_API`, `ODATA_V4_UI`, `ODATA_V4_WEB_API`
- **checkRun**: Added `transformation` / `xslt/vt` object type support

### Fixed

- **BatchRecordingConnection**: Add missing `connect()` method required by `IAbapConnection` interface (interfaces v7.0.0)
- **Transformation validation**: Handle 404 on `/sap/bc/adt/xslt/validation` endpoint (not available on all systems)

## [4.0.5] - 2026-04-13

### Fixed
- **BehaviorDefinition lock**: Add missing `Content-Type: application/xml` header to `lock()` and `lockForUpdate()` requests — without it the XML body was sent as `text/plain`. (#16)

## [4.0.4] - 2026-04-13

### Fixed
- **Package create**: Validate that responsible person is provided (in package config or AdtClient options) before sending request to SAP — prevents cryptic SAP error when the field is missing. (#15)

## [4.0.3] - 2026-04-12

### Fixed
- **Package**: URL-encode `$` in query parameters and XML URI paths — fixes `ERR_UNESCAPED_CHARACTERS` when `super_package` is `$TMP`. Axios default serializer does not encode `$`; switched to `URLSearchParams` via new `buildQueryString()` utility. (#14)
- **Package create**: Apply `escapeXml()` to `package_name` in XML attributes.
- **ServiceBinding**: URL-encode query parameters in publish/unpublish, generate, OData read, and classify operations.
- **ReadOperations**: URL-encode query parameters in `fetchNodeStructure`.

## [4.0.2] - 2026-04-11

### Changed
- **CI**: Upgrade GitHub Actions to Node.js 24 versions — `actions/checkout` v4→v6, `actions/setup-node` v4→v6, `softprops/action-gh-release` v1→v2.

## [4.0.1] - 2026-04-11

### Fixed
- **FeedRepository**: Disable XML entity processing (`processEntities: false`) to prevent `Entity expansion limit exceeded` error when parsing large Atom feeds from SAP ADT (e.g. dumps with >1000 entries). Also mitigates potential XXE vectors. (#13)

## [4.0.0] - 2026-04-11

### Breaking Changes
- **AdtRuntimeClient**: Refactored from ~80 flat methods to `getX()` factory methods returning interfaces from `@mcp-abap-adt/interfaces@6.0.0`. All domain objects implement `IRuntimeAnalysisObject`; listable ones also implement `IListableRuntimeObject`.
- **Debugger**: Composite object — `getDebugger()` returns `getAbap()`, `getAmdp()`, `getMemorySnapshots()`.

### Added
- **FeedRepository**: New domain object with Atom XML parsing — `dumps()`, `systemMessages()`, `gatewayErrors()`, `gatewayErrorDetail()`, `list()`, `variants()`, `byUrl()`.
- **SystemMessages**: SM02 system messages feed reader.
- **GatewayErrorLog**: `/IWFND/ERROR_LOG` gateway error feed reader with detail view.
- **AmdpDebugger**: AMDP debugging domain object.
- **Domain objects**: `AbapDebugger`, `MemorySnapshots`, `ApplicationLog`, `CrossTrace`, `Profiler`, `RuntimeDumps`, `St05Trace`, `DdicActivation`, `AtcLog` — all as standalone domain objects with `getX()` factory accessors.

### Fixed
- **GatewayErrorLog**: Use `username` attribute for user filter instead of `author`.

## [3.14.5] - 2026-04-05

### Fixed
- **Domain create**: Use single-line XML and `limitDescription()` in create payload — same fix as DataElement in 3.14.4. Pretty-printed XML with newlines between declaration and root element caused intermittent 400 "description is missing" on the ABAP Cloud system. (#12)

## [3.14.4] - 2026-04-05

### Fixed
- **DataElement create**: Remove `<dtel:dataElement>` child elements from create XML payload — SAP rejects the request with "description is missing" when type details are included at creation time. Create now sends minimal XML (root element + packageRef only), matching Eclipse ADT behavior. Type details are set via update. (#11)
- **DataElement Accept header**: Fix version negotiation order to `v1, v2` matching Eclipse ADT.

## [3.14.3] - 2026-04-04

### Fixed
- **Package update**: Empty string params (`master_system`, `responsible`, `package_type`, etc.) no longer overwrite existing SAP-managed values in read-modify-write pattern. Fixes `Check of condition failed` error on the ABAP Cloud system. (#10)
- **Profiler traces**: `listTraceFiles()` now supports `?user=` filter parameter. `ClassExecutor.runWithProfiling()` resolves current user via `getSystemInformation()` and polls trace files filtered by user — fixes `Failed to resolve traceId` on BTP. (#10)

### Added
- **Docs**: Root package prerequisite documented in test-config template, tests README, and CLAUDE.md.

## [3.14.2] - 2026-04-04

### Fixed
- **Biome lint**: Fix formatting in `RuntimeDumps.test.ts` that caused CI failure.
- **Pre-commit hook**: Add full `src/` Biome check alongside staged-files auto-fix — prevents committing when any file in `src/` has lint errors, matching CI behavior.

## [3.14.1] - 2026-04-02

### Fixed
- **Exports**: Export `buildDumpIdPrefix`, `buildRuntimeDumpsUserQuery`, `IRuntimeDumpsListOptions`, `IRuntimeDumpReadOptions`, `IRuntimeDumpReadView` from package index for standalone usage.
- **Integration tests**: Add test coverage for `from`/`to` datetime filtering in `listRuntimeDumps` and `listRuntimeDumpsByUser`.

## [3.14.0] - 2026-04-02

### Added
- **from/to datetime filter**: `listRuntimeDumps()` and `listRuntimeDumpsByUser()` now support `from` and `to` query params (YYYYMMDDHHMMSS format) for server-side time-range filtering. (#9)
- **buildDumpIdPrefix()**: New helper to compose a runtime dump ID prefix from datetime, hostname, sysid, and instance number — useful for locating dumps discovered via CALM events.

## [3.13.0] - 2026-03-26

### Added
- **listTransports()**: New `AdtClient.getRequest().list()` method to query transport requests via `GET /sap/bc/adt/cts/transportrequests` with proper Accept header negotiation. Supports filtering by `user`, `status`, `dateRange`, `targetSystem`, `requestType`. (#7)

## [3.12.0] - 2026-03-26

### Fixed
- **Content-Type Negotiation**: Fixed 415 (Unsupported Media Type) errors on ECC on-premise systems by auto-detecting and caching correct Content-Type per endpoint. Mirrors the existing Accept (406) negotiation mechanism. Affects `checkruns`, `deletion/check`, and any other endpoint where Content-Type varies by SAP system version. (#6)

### Changed
- **Accept/Content-Type correction enabled by default**: `enableAcceptCorrection` is now `true` by default — both 406 (Accept) and 415 (Content-Type) auto-retry work out of the box without explicit opt-in. Disable with `enableAcceptCorrection: false` or `ADT_ACCEPT_CORRECTION=false`.

## [3.11.5] - 2026-03-21

### Added
- **Pre-commit hook**: Add husky with Biome auto-fix on staged files — prevents committing code with lint/format errors.

## [3.11.4] - 2026-03-21

### Fixed
- **Batch payload**: Fix multipart boundary separation in `buildBatchPayload()` — request body content was merging with boundary markers when inner requests contained a body (POST/PUT with XML/text data). Added `\r\n` between parts and before closing boundary.

### Added
- **Batch POST tests**: Exploratory integration tests verifying POST operations (validate, check, mixed GET+POST) work through the batch endpoint.

## [3.11.3] - 2026-03-14

### Fixed
- **Legacy class update**: Keep lock→check→update→unlock in a single stateful session on legacy SAP systems (BASIS < 7.50). Fixes HTTP 423 errors caused by lock handle invalidation when switching to stateless between lock and update (GitHub #11).

### Added
- **read-object script**: Universal `scripts/read-object.ts` for reading any ADT object (source code and/or metadata) with `--type`, `--read=source|metadata|both` flags. Supports all 18 object types.

## [3.11.2] - 2026-03-13

### Fixed
- **Biome lint**: Fix `noUselessTernary` in `Package.test.ts` — simplify `=== true ? true : false` to `=== true`.
- **Biome lint**: Fix `noUselessConstructor` in `AdtUnitTestLegacy` — remove redundant constructor.
- **Biome lint**: Fix `noUnusedFunctionParameters` in `domain/check.ts` — prefix unused `logger` param with underscore.

## [3.11.1] - 2026-03-13

### Changed
- **CI**: Upgrade Node.js from 18/20 to 24 in CI and Release workflows.

## [3.11.0] - 2026-03-13

### Added
- **interfaces v5**: Upgrade `@mcp-abap-adt/interfaces` to v5 — package CRUD interfaces (`ICreatePackageParams`, `IUpdatePackageParams`, `IDeletePackageParams`, `IReadPackageParams`) moved to interfaces package.
- **Package lock**: `lockPackage` now returns `{ lockHandle, corrNr }` — `corrNr` is used as fallback transport request in update flow.
- **Package update**: Patching `master_system` field is now supported in update XML.
- **BaseTester**: Add `cleanupObject` hook for custom pre-test cleanup logic.
- **README**: Add Stand With Ukraine badge.

### Fixed
- **Package create**: Remove redundant `checkPackage(inactive)` after create — packages are containers with no source code, no syntax check needed.
- **Package update**: Remove redundant final `checkPackage(inactive)` after update.
- **Package update**: Fix `setSessionType` placement — stateful mode is now held across the full lock→update→unlock sequence.
- **Package URLs**: Normalize package name to lowercase in lock, unlock, and update URLs to avoid HTTP 404 on case-sensitive ADT endpoints.
- **Package create**: Fix `masterSystem` → `master_system` field name in low-level params.
- **Package update**: Pass `master_system` and `record_changes` consistently in all update calls.
- **ProgramExecutor test**: Adapt to fire-and-forget profiling — `traceId` is now resolved via `listTraceRequests()` + `extractTraceIdFromTraceRequestsResponse()`.
- **Test config**: Separate `connection_type` (transport mechanism) from `is_legacy` (system type) — legacy detection now uses explicit `is_legacy: true` flag instead of inferring from `connection_type: "rfc"`.

## [3.9.3] - 2026-03-11

### Fixed
- **Legacy read tests**: Enable read tests on legacy systems — remove unnecessary `available_in` restrictions from standard_objects for classes, interfaces, views, tables, function groups, function modules. These objects are available on all systems including legacy (BASIS < 7.50).
- **View flow test**: Remove `available_in: ["onprem", "legacy"]` restriction — views work on cloud.
- **Package $TMP**: Add `"legacy"` to `available_in` for standard $TMP package.

### Changed
- **Shared dependencies**: Add `available_in` to access_controls, behavior_definitions, service_definitions (`["onprem", "cloud"]`) — not available on legacy systems (BASIS < 7.50).

## [3.9.1] - 2026-03-11

### Fixed
- **Package/Domain/DataElement/TableType update**: Refactor XML update to read-modify-write pattern — GET current XML, patch only changed fields, PUT back. Previously XML was built from scratch, losing SAP-managed fields like `abapLanguageVersion`.
- **FunctionGroup update**: Remove unused XML parsing; use shared `patchXmlAttribute` utility.
- **Package delete after update**: Reset connection session before cleanup delete to release lingering locks from the update session.

### Added
- **`xmlPatch` utility** (`src/utils/xmlPatch.ts`): Shared helpers for safe XML patching — `patchXmlAttribute`, `patchXmlElement`, `patchXmlElementAttribute`, `patchXmlBlock`, `patchIf`, `extractXmlString`.

## [3.9.0] - 2026-03-11

### Added
- **Shared dependencies**: Add `ZAC_SHR_SRVD01` (service definition) exposing `ZAC_SHR_CDSUT_DDLS` to shared dependencies for read-only tests.
- **Admin scripts**: Add `service_definitions` support to setup, teardown scripts and `test-helper.js`.
- **Admin scripts**: Add `available_in` filtering to shared dependencies setup/teardown — items not available in the current environment (cloud/onprem) are skipped automatically.

### Changed
- **Cloud test coverage**: Enable all flow tests that can work on cloud by removing unnecessary `available_in: ["onprem"]` restrictions (domain, data element, table, tabletype, structure, class, interface, function group, function module, behavior definition, behavior implementation, metadata extension, transport, group activation, unit test).
- **Group activation**: Rename test objects from `ZAC_*_GRP` to `ZAC_*_GA01` (domain, data element, structure) with corrected DDL code.
- **Group activation**: Add pre-cleanup to delete leftover objects from failed previous runs, use low-level lock/update/unlock with try/finally for guaranteed unlock.
- **Shared dependencies**: Mark programs as `available_in: ["onprem", "legacy"]` (programs don't exist on cloud).
- **Shared dependencies**: Rename behavior provider class `ZBP_AC_SHR_BIMP_DDLS` → `ZAC_BP_SHR_BIMP_DDLS`.

### Fixed
- **Interface test**: Fix `Read undefined failed: no response` on cloud by skipping initial source read after create (same as class — source not yet available immediately after creation).
- **Package test**: Add `software_component: "ZLOCAL"` and `record_changes: false` for packages on ABAP Cloud.

## [3.8.9] - 2026-03-11

### Changed
- **Test config**: Migrate `standard_objects` from system-dependent SAP objects to own shared dependencies (`ZAC_SHR_*`) to avoid ABAP version/system differences across test environments.
  - classes: `CL_ABAP_CHAR_UTILITIES` → `ZAC_SHR_RUN01`
  - interfaces: `IF_BUPA_API_MODIFY` → `ZAC_SHR_IF01`
  - views: `H_T000` → `ZAC_SHR_CDSUT_DDLS`
  - programs: `RSHOWTIM` → `ZAC_SHR_PROG`
  - function_groups: `EDIN` → `ZAC_SHR_FUGR`
  - function_modules: `IDOC_INBOUND_XML_SOAP_HTTP` → `Z_AC_SHR_FM01`
  - Basic DDIC objects (MANDT, SYST, T000, STRING_TABLE, ABAP_BOOL) kept as-is.
- **Test config**: Rename all test object names from `ZADT_BLD_*` prefix to `ZAC_*` (shorter, avoids collision with `mcp-abap-adt` project).
- **Test config**: Enable all tests by default in template (`enabled: true`); use `available_in` for environment-specific restrictions instead of `enabled: false`.

### Added
- **Shared dependencies**: Add `ZAC_SHR_IF01` (interface) and `Z_AC_SHR_FM01` (function module in `ZAC_SHR_FUGR`) to shared dependencies.
- **Admin scripts**: Add `interfaces` and `function_modules` support to setup and teardown scripts.

### Fixed
- **ServiceDefinition**: Fix leaked YAML comment (`#`) in `source_code` block causing CDS syntax error on update.
- **BatchEndpointScope**: Wrap verbose payload/response logging behind `DEBUG_ADT_TESTS` env var.
- **readAccept/readAcceptCorrected**: Skip local test classes read on cloud (standard classes have no test includes).

## [3.8.8] - 2026-03-11

### Fixed
- **Biome formatting**: Fix formatting in `check.ts` for class and view modules after i18n refactoring.

## [3.8.7] - 2026-03-11

### Fixed
- **Check results (i18n)**: Replace English text matching (`"has been checked"` / `"was checked"`) in `parseCheckRunResponse` with language-independent approach — filter E-type echo messages by `statusText` comparison, extract structured `code`/`msgId`/`msgNo` from check messages. Removes hardcoded English strings from all 12 `check.ts` files. Fixes [fr0ster/mcp-abap-adt#13](https://github.com/fr0ster/mcp-abap-adt/issues/13).

## [3.8.6] - 2026-03-11

### Fixed
- **Error response logging**: Replace `JSON.stringify(e.response.data)` with `safeStringify()` in create/update/unlock error handlers across class, enhancement, interface, program, table, tabletype, transport, function group modules — `JSON.stringify` on Axios error responses throws `TypeError` due to circular references, masking the original SAP error message.

### Added
- **`safeStringify` utility** (`src/utils/internalUtils.ts`): Serializes objects with circular reference protection via replacer function.

## [3.8.5] - 2026-03-11

### Fixed
- **Logger error calls**: Replace raw `AxiosError` objects passed to `logger.error()`/`logger.warn()` with `safeErrorMessage()` utility across all 34 ADT object modules — `AxiosError` objects contain circular references that crash `JSON.stringify` inside logger implementations. `safeErrorMessage()` safely extracts HTTP status, response data snippet, and error message.

### Added
- **`safeErrorMessage` utility** (`src/utils/internalUtils.ts`): Extract safe, loggable string from error objects (HTTP status + response data + message) without circular reference risks.
- **Test scripts**: `test:reinit` — cross-platform (Windows compatible) script to recreate `test-config.yaml` from template (replaces `cp -n` which doesn't work on Windows).

## [3.8.4] - 2026-03-10

### Fixed
- **Test config**: Add missing `typeMap` entries for `serviceBinding`, `tabletype`, `accessControl` in `resolveStandardObject()` — root cause of these read tests being skipped.
- **Test config**: Fix transport test case name mismatch (`adt_transport` → `builder_transport`).
- **Package test**: Skip activation step (packages don't require activation in ADT), add `record_changes: false` for local packages without transport.
- **Access control DCL**: Fix invalid `pfcg_auth` syntax in shared and build access controls.

### Added
- **Shared dependencies**: Add `ZAC_SHR_AC01` access control (for CDS view `ZAC_SHR_CDSUT_DDLS`) to `shared_dependencies` and `standard_objects`.
- **Shared setup**: `ensureSharedDependency` now re-activates existing objects when source differs from config (previously skipped objects that already existed).
- **Admin scripts**: Add `access_controls` support to setup, teardown, and check scripts.

## [3.8.3] - 2026-03-09

### Changed
- **Test config**: Replace hardcoded object names with YAML config in shared tests (readMetadata, readSource, whereUsed, sqlQuery, tableContents). All tests now use `standard_objects` / `shared_dependencies` via `TestConfigResolver`.
- **Test config**: Add missing YAML sections — `read_source`, `read_metadata`, `where_used`, `read_transport`, `run_program`, and 11 readonly read sections.

### Dependencies
- **@mcp-abap-adt/connection**: `^1.5.0` → `^1.5.1` — fixes RFC query params encoding.

## [3.8.2] - 2026-03-09

### Added
- **Where-used test config**: Added `where_used` section (7 test cases) to YAML template and config using `ZAC_SHR_VTABL` from shared dependencies for consistent results across environments.
- **Read metadata test config**: Added `read_metadata` section (4 test cases) to YAML template and config.

### Changed
- **Where-used tests**: Replaced hardcoded object names (`CL_ABAP_CHAR_UTILITIES`, `T000`) with YAML config-driven params via `TestConfigResolver`.

## [3.8.1] - 2026-03-09

### Fixed
- **Profiler trace ID resolution**: `ClassExecutor.runWithProfiling` now falls back to `listTraceFiles` when `listTraceRequests` returns a feed without trace file IDs (previously only fell back on exception).
- **Profiler statements Accept header**: Use `application/vnd.sap.adt.runtime.traces.abaptraces.aggcalltree+xml, application/xml` for `/statements` endpoint (matching Eclipse ADT behavior).

### Added
- **Shared runnable classes**: `ZAC_SHR_RUN01` (if_oo_adt_classrun with Hello World loop) and `ZAC_SHR_DMP01` (division by zero for dumps) as shared dependencies — created once, never modified by tests.
- **Profiler traces integration test**: 6 test cases — list endpoints, create parameters, run with profiling, discover traces, read trace details (hitlist/statements/dbAccesses), requests by URI.
- **Runtime dumps integration test**: Read dumps feed, generate artificial dump via shared class, read dump by ID with views (default/summary/formatted).
- **Shared dependency support for classes**: `ensureSharedDependency` and setup script now handle `classes` type.
- **`ACCEPT_TRACE_CALLTREE`** content type constant for profiler trace statements.

## [3.7.0] - 2026-03-07

### Changed
- **Legacy unit test synchronous results**: Legacy systems (BASIS < 7.50) return test results synchronously from POST `/testruns` (`aunit:runResult`) — no run ID, no async polling. `AdtUnitTestLegacy` now handles this correctly with synthetic `legacy-sync` run ID and cached results.
- **Removed unused legacy endpoints**: `getClassUnitTestStatusLegacy` and `getClassUnitTestResultLegacy` removed — legacy systems don't support separate status/result polling.
- **Legacy XML format**: `runLegacy.ts` uses correct `aunit:runConfiguration` with `adtcore:objectReferences` format (matching Eclipse ADT behavior).

### Fixed
- **Unit test integration test**: Use single `unitTest` instance for read/readMetadata to preserve cached state across operations.
- **Test config**: `run_unit_test` now available for `legacy` environment.

## [3.6.0] - 2026-03-07

### Added
- **Legacy unit test support**: `AdtUnitTestLegacy` class for systems with BASIS < 7.50 that use `/sap/bc/adt/abapunit/testruns` endpoint instead of `/sap/bc/adt/abapunit/runs`.
- **Legacy unit test run functions**: `runLegacy.ts` with `startClassUnitTestRunLegacy`, `getClassUnitTestStatusLegacy`, `getClassUnitTestResultLegacy` using `application/xml` content types.
- **AdtClientLegacy.getUnitTest()**: Override returns `AdtUnitTestLegacy` for legacy systems.

## [3.5.0] - 2026-03-07

### Fixed
- **Class includes check on legacy**: Pass `artifactContentType` through to `checkClassDefinitions`, `checkClassLocalTypes`, `checkClassLocalTestClass`, `checkClassMacros` — fixes "Dirty Source: Wrong content type" errors on non-unicode legacy systems.
- **checkClassLocalTestClass refactored**: Deduplicated into shared `checkClassInclude` function (was a standalone copy-paste).
- **Macros test config**: Remove stray `CLASS ZADT_BLD_CLS01 IMPLEMENTATION` from `macrosCode_update` (copy-paste error).

### Added
- **SAP_UNICODE documentation**: Document `SAP_UNICODE=false` env var in CLAUDE.md, RFC_TESTING.md, RFC_CONNECTION.md, LEGACY.md, and test-config.yaml template.

## [3.4.0] - 2026-03-07

### Added
- **Unicode support**: `unicode` parameter in `AdtContentTypesBase` and `IAdtClientOptions` for correct `Content-Type` headers on legacy non-unicode systems (`text/plain` vs `text/plain; charset=utf-8`).
- **Interface contentTypes**: Pass `contentTypes` through to `AdtInterface` for check and update operations on legacy systems.
- **Class local includes contentTypes**: Pass `sourceArtifactContentType` to `AdtLocalTestClass`, `AdtLocalTypes`, `AdtLocalDefinitions`, `AdtLocalMacros` update operations.
- **Pre-existing object cleanup**: `objectExists` flag in `ensureObjectReady` return type enables BaseTester to delete pre-existing objects when test is skipped.

### Fixed
- **FunctionModule test**: Fix missing `await` on `tester.beforeEach()()` causing `ensureObjectReady` to run without waiting.
- **FunctionModule existence check**: Use `readMetadata()` instead of `read()` (source) for reliable FM existence detection on legacy.
- **Interface check on legacy**: Pass `artifactContentType` to `checkInterface` to avoid "Wrong content type" errors on non-unicode systems.
- **CSRF test**: Skip on RFC connections (CSRF tokens are HTTP-only).
- **Test template**: Add default `available_in` markers for all flow test cases.

## [3.3.2] - 2026-03-07

### Fixed
- **Cloud compatibility**: Rewrite CSRF diagnostic test to use `connection.makeAdtRequest()` instead of raw axios (supports JWT auth on cloud).
- **FunctionGroup**: Add retry with delay on post-create read 404 (cloud eventual consistency).
- **FunctionModule**: Add function groups to shared dependencies for consistent test setup.
- **ServiceBinding**: Increase default long timeout from 60s to 120s for publish/unpublish operations.
- **Legacy support**: Auto-detect legacy content types for FunctionGroup/FunctionModule.

### Changed
- **Tests**: Add environment-based test filtering for legacy/cloud/onprem systems.

## [3.3.1] - 2026-03-07

### Fixed
- **CI/Release**: Resolve `@mcp-abap-adt/interfaces` from npm registry instead of local symlink in `package-lock.json`.

## [3.3.0] - 2026-03-07

### Fixed
- **Biome linter**: Replace all `any` types with strict alternatives to satisfy `noExplicitAny` rule.

## [3.2.0] - 2026-03-07

### Added
- **Legacy environment type**: Three-tier environment classification (`cloud`, `onprem`, `legacy`) for test infrastructure. Tests can now specify `available_in: ["onprem", "legacy"]` to control which systems they run on.
- **`AdtUtilsLegacy`**: Throws clear errors for operations not available on legacy systems (`getTableContents`, `getSqlQuery`, `getTransaction`) instead of returning cryptic HTTP 404.
- **`AdtClientLegacy.getUtils()`**: Returns `AdtUtilsLegacy` with unsupported operation guards.
- **Shared test programs**: `ensureSharedDependency` now supports `programs` type for auto-creating test programs.
- **`TestConfigResolver.isTestAvailable()`**: Static convenience method for tests that don't use BaseTester.
- **Auto-detect legacy in BaseTester**: Determines legacy status from `AdtClientLegacy` constructor name — no manual `isLegacySystem` flag needed.

### Fixed
- **UnitTest**: Use `createTestAdtClient()` instead of `new AdtClient()` to get correct content types on legacy systems.
- **Program run test**: Use shared program with fixed name instead of creating temporary programs with dynamic suffix.

## [3.0.0] - 2026-03-06

### Added
- **RFC transport**: Support for legacy SAP systems (BASIS < 7.50) where HTTP stateful sessions are not available. Uses `SADT_REST_RFC_ENDPOINT` function module — the same mechanism Eclipse ADT uses via JCo.
- **AdtClientLegacy**: Extended client for legacy systems with per-object handlers (direct DELETE, versionless content types). Unsupported object types throw clear errors referencing missing ADT discovery endpoints.
- **`createAdtClient()` factory**: Auto-detects modern vs legacy systems via `/sap/bc/adt/core/discovery` endpoint.
- **7 legacy handlers**: `AdtClassLegacy`, `AdtProgramLegacy`, `AdtInterfaceLegacy`, `AdtFunctionGroupLegacy`, `AdtFunctionModuleLegacy`, `AdtPackageLegacy`, `AdtViewLegacy`.
- **Content type system**: `AdtContentTypesBase` / `AdtContentTypesModern` for version-aware Accept/Content-Type headers.
- **Discovery utilities**: `fetchDiscoveryEndpoints()` and `isEndpointInDiscovery()` for endpoint availability checking.
- **CSRF diagnostic test** for connection troubleshooting.
- **Documentation**: `LEGACY.md` (support matrix), `RFC_CONNECTION.md` (consumer guide), `RFC_TESTING.md` (developer guide), discovery endpoint analysis across cloud/on-prem modern/on-prem legacy.

### Fixed
- Fix double URL-encoding in 16 validation files (`$TMP` was encoded as `%2524TMP` instead of `%24TMP`).
- Fix missing `encodeURIComponent(lockHandle)` in 33 update/unlock files (base64 lock handles from RFC contain spaces/+/= that break URLs).
- Fix missing Accept header in table, interface, and view update operations.
- Fix FunctionGroup read via RFC (only `*/*` Accept works).
- Fix BaseTester multi-word object name lookup (camelCase prefix).
- Fix missing `adtView` property declaration in `AdtCdsUnitTest`.
- Resolve Biome lint errors across the codebase.

## [2.3.0] - 2026-03-06

### Added
- **Jest globalSetup**: SAP connection preflight check — validates connectivity once before any test file runs. If `SAP_URL` is configured but unreachable, the entire suite fails immediately with a clear error instead of letting 24+ test files silently skip.

### Changed
- **Content type constants**: Extracted all inline `Accept` / `Content-Type` header strings into `src/constants/contentTypes.ts`. Replaces ~370 scattered string literals across 130+ core module files with named constants (`ACCEPT_*` for Accept headers, `CT_*` for Content-Type headers).
- **Test config template**: Simplified `shared_dependencies`, aligned `create_view` template, replaced placeholders with concrete `ZADT_SHR_*` names, added BDEF shared dependencies.

### Fixed
- Aligned `create_view` template field names with shared table definition.
- Simplified `shared_dependencies` template to match actual usage (removed unused BDEF table/view entries).
- Updated `@mcp-abap-adt/connection` to `^1.3.2`.
- Stateful session only on lock/unlock requests.
- Rewritten `getTableContents` to use DDIC Data Preview endpoint.
- Corrected Accept header for freestyle SQL query endpoint.

## [2.2.0] - 2026-03-01

### Changed
- **Test infrastructure**: moved dependency objects (tables, CDS views, BDEFs) to a persistent shared sub-package (`ZOK_TEST_0003_SHARED`) with "ensure on first use" strategy — check if exists, create only if missing, never delete.
- Added `shared_dependencies` section to `test-config.yaml.template` as single source of truth for all dependency DDL sources.
- Added `test-helper.js` to git tracking (previously caught by `src/**/*.js` gitignore rule).

### Added
- `ensureSharedPackage()` — creates shared sub-package on first use (in-memory flag skips after first verification).
- `ensureSharedDependency()` — centralized "ensure on first use" for tables, views, and behavior definitions with in-memory cache per `type:name`.
- `resolveSharedDependency()`, `getSharedDependenciesConfig()`, `getSharedPackage()`, `resetSharedDependencyCache()` helpers in `test-helper.js`.

### Removed
- Inline dependency creation/deletion in `View.test.ts`, `BehaviorDefinition.test.ts`, `CdsUnitTest.test.ts`, `BehaviorImplementation.test.ts` — replaced with shared dependency helpers (~490 lines removed).
- Module-level `ensureDependency` and `delay` helper functions from `CdsUnitTest.test.ts` and `BehaviorImplementation.test.ts`.
- Inline `dep_*_source` / `dep_*_ddl_source` / `table_source` fields from test case definitions (now resolved from `shared_dependencies`).

## [2.1.0] - 2026-03-01

### Added
- Export `getSystemInformation` from public API (`src/index.ts`).
- `resolveSystemContext()` helper in test infrastructure — resolves `masterSystem`/`responsible` for both cloud (systeminformation endpoint) and on-premise (test-config.yaml) systems.
- `run_program` test section in test-config.yaml template for direct `runProgram()` testing.

### Fixed
- **UnitTest**: read-based existence check instead of delete-before-create — reuses existing class if present, avoids transport lock conflicts.
- **CdsUnitTest**: full dependency management (table → CDS view → test class) with `ensureDependency` helper; 10-second delay after view activation for CDS metadata propagation.
- **ReadOnlyClient**: check `resolver.isEnabled()` to properly skip disabled test cases (fixes `readView`/`readServiceDefinition` failures).
- **Package**: added `resolveTransportRequest`, `recordChanges`, and `transport_layer`/`software_component` support; parent package must be structure/main type.
- **BehaviorDefinition**: auto-create dependency chain (table → CDS view) with `ensureDependency` helper; uses `define root view entity` syntax.
- **BehaviorImplementation**: auto-create full dependency chain (table → CDS view → BDEF → implementation class); uses `authorization master ( instance, global )`.
- **MetadataExtension**: updated source code to use `annotate entity` syntax instead of `extend view`.
- All integration tests: unified `systemContext` passing via `resolveSystemContext()` for consistent `masterSystem`/`responsible` resolution.

### Changed
- Updated test-config.yaml.template: all `transport_request` fields commented out (uses `default_transport` fallback), added `default_master_system` environment setting, added dependency sections for BDEF/BIMP/CDS tests, updated MetadataExtension syntax, added `run_program` section.
- Template now uses `annotate entity` (modern syntax) for metadata extensions instead of `extend view`.

## [2.0.0] - 2026-02-28

### Changed
- **BREAKING**: Moved `masterSystem`/`responsible` resolution from internal `create.ts` to caller. All `create()` calls now require explicit `masterSystem`/`responsible` in config for on-premise systems.

## [1.3.0] - 2026-02-28

### Fixed
- Fixed program validation: use `PROG/P` object type and pass `packagename` parameter to `/sap/bc/adt/programs/validation` endpoint. Previously used incorrect `prog` type causing "InvalidProgramName" on on-premise systems.
- Fixed `isCloudEnvironment()` detection: check URL patterns first (`*.hana.ondemand.com` → cloud, `http:` with port → on-premise) before falling back to systeminformation endpoint. Modern on-premise systems expose the systeminformation endpoint too, causing false cloud detection.

### Added
- Program CRUD integration tests: full workflow (validate → create → update → activate → delete), read standard object, read transport request.
- `run.test.ts` — self-contained `runProgram()` integration test (creates program, runs, cleans up).
- Test infrastructure: `test-helper.js` with `isHttpStatusAllowed`, `getAcceptHint`, `withAcceptHandling` utilities for Accept header negotiation in tests.

### Changed
- Program test `ensureObjectReady` now performs active cleanup (deletes existing program) instead of silently skipping when test object already exists.
- Program update test uses different source code for create vs update to verify actual content change.
- Cross-platform `npm run clean` — uses Node.js `fs.rmSync` instead of `rm -rf`.
- Simplified `npm test` script for Windows compatibility.

## [1.2.2] - 2026-02-27

### Removed
- Removed `resolveTransport` function (added in 1.2.0). The approach based on `/sap/bc/adt/cts/transportchecks` with `OPERATION` field was unreliable. Transport resolution is now handled at the MCP server level via `ListTransports` tool.

## [1.2.1] - 2026-02-27

### Fixed
- Removed `$TMP` hardcode from `isLocal` check in `resolveTransport`.

## [1.2.0] - 2026-02-27

### Added
- `resolveTransport(connection, params)` — resolve transport request for any object via `/sap/bc/adt/cts/transportchecks`.

## [1.1.1] - 2026-02-27

### Fixed
- Added missing URI mappings in `buildObjectUri` for group activation: DCLS/DL, TTYP, SRVD, SRVB, DDLX, BDEF, ENHO, FUGR/FF. Without them, `activateObjectsGroup` generated invalid ADT URIs causing "Failed to extract activation run ID" errors.
- `IObjectReference` gains optional `parentName` for function module activation (FUGR/FF requires group name in URI).

## [1.1.0] - 2026-02-27

### Added
- Full CRUD support for Access Control objects (DCLS/DL): `getAccessControl()` with `create`, `read`, `readMetadata`, `update`, `delete`, `activate`, `check`, `lock`, `unlock`.
- `AdtClientBatch` for batching multiple read operations into a single HTTP request.

## [1.0.6] - 2026-02-27

### Fixed
- Added missing `corrNr` query parameter to metadata extension update operation (`updateMetadataExtension`). Without it, SAP rejected updates in transportable packages with "Parameter corrNr could not be found" (HTTP 400).

## [1.0.5] - 2026-02-27

### Fixed
- Fixed `typeName` mapping for data elements with `typeKind: 'domain'`. The create and update operations incorrectly used `data_type` (underlying ABAP type, e.g. `CHAR`) instead of `type_name` (domain name, e.g. `ZD_ACTION`) for the `<dtel:typeName>` XML element, causing "No active domain CHAR available" errors.

## [1.0.4] - 2026-02-26

### Fixed
- Added missing `corrNr` query parameter to package update operation (`updatePackage`). Without it, SAP rejected package updates in transportable packages with "Parameter corrNr could not be found" (HTTP 400).

## [1.0.3] - 2026-02-26

### Fixed
- Added missing `corrNr` query parameter to create operations for `metadataExtension`, `behaviorDefinition`, and `serviceBinding`. Without it, SAP rejected creation of these objects in transportable packages with "Parameter corrNr could not be found" (HTTP 400).

## [1.0.2] - 2026-02-26

### Changed
- Removed redundant post-create `getPackage()` read from `AdtPackage.create()`. Packages are containers with no active/inactive versioning — the final read caused transient 404 errors when SAP had not yet committed the object to the database.

## [1.0.1] - 2026-02-26

### Added
- Added `recordChanges` option to `IPackageConfig` (and `record_changes` to `ICreatePackageParams`) for controlling the `pak:recordChanges` XML attribute on package create and update operations. Previously hardcoded to `"false"`, which prevented transport recording on created packages.

## [1.0.0] - 2026-02-26

### Added
- **Batch request infrastructure** — new `src/batch/` module providing reusable multipart/mixed batch support for SAP ADT.
- `AdtClientBatch` — batch-capable wrapper around `AdtClient`; record multiple independent read operations and execute them in a single HTTP round-trip via `POST /sap/bc/adt/debugger/batch`.
- `AdtRuntimeClientBatch` — same batch pattern for `AdtRuntimeClient`.
- `BatchRecordingConnection` — `IAbapConnection` proxy that intercepts `makeAdtRequest()` calls, collects them as batch parts, and resolves deferred promises after batch execution.
- `buildBatchPayload()` / `parseBatchResponse()` — multipart/mixed request builder and response parser, extracted from debugger-only helpers into a reusable module.
- Integration tests for batch operations: class+program, class+interface, domain+dataElement+structure metadata reads, reset, and sequential batch executions.
- Batch types exported from package root: `IBatchRequestPart`, `IBatchPayload`, `IBatchResponsePart`.

### Changed
- Refactored `src/runtime/debugger/abap.ts` to import shared `createBatchBoundary()` and `createRequestId()` from `src/batch/buildBatchPayload.ts` instead of local duplicates.
- Added explicit default `Accept` headers to `getDomain()` and `getDataElement()` read functions — required by the SAP ADT batch endpoint for inner GET requests.

### Fixed
- Fixed `.trim()` bug in `buildDebuggerBatchPayload()` that stripped the required `\r\n\r\n` terminator from inner HTTP requests.

### Documentation
- Updated README with `AdtClientBatch` / `AdtRuntimeClientBatch` in Features, Architecture, and Quick Start sections.
- Added full `AdtClientBatch` API reference to `docs/usage/CLIENT_API_REFERENCE.md` (batch-safe operations, sequential batches, reset).
- Updated `docs/README.md` index with batch client entries.

## [0.3.22] - 2026-02-20

### Added
- Added runtime dump read `view` option to `getRuntimeDumpById(dumpId, { view })` for `default`, `summary`, and `formatted` payloads.
- Added integration flow that can generate an artificial dump (division by zero), discover generated dump IDs, and validate dump reads end-to-end.
- Added explicit integration logs for dump discovery source and selected dump read mode.

### Changed
- Aligned runtime dump endpoints with ADT behavior:
  - list via `/sap/bc/adt/runtime/dumps`
  - read by ID via `/sap/bc/adt/runtime/dump/{id}` with `summary`/`formatted` views.
- Aligned dump read `Accept` headers with ADT request patterns.
- Simplified runtime dump consumer API to two operations:
  - list dumps
  - read dump by ID with `view` selector.
- Added `X-sap-adt-profiling: server-time` header for class profiling execution parity with program profiling.
- Stabilized executor integration tests for class/program run output matching and profiling startup timing.

## [0.3.21] - 2026-02-19

### Added
- Added program execution API (`runProgram`) for ADT endpoint `POST /sap/bc/adt/programs/programrun/{program}`.
- Added `ProgramExecutor` implementing `IExecutor` with methods `run`, `runWithProfiler`, and `runWithProfiling`.
- Added `AdtExecutor.getProgramExecutor()` and exported related program executor types from package root.
- Added integration coverage for program execution with profiling via `ProgramExecutor`.
- Added `execute_program` integration test configuration in `test-config.yaml` and template.

### Changed
- Updated documentation to include `AdtExecutor` execution API and program execution examples.

## [0.3.20] - 2026-02-19

### Changed
- Updated runtime dependency `fast-xml-parser` to `^5.3.6`.
- Updated dev dependency `@biomejs/biome` to `^2.4.2`.
- Updated dev dependency `@mcp-abap-adt/connection` to `^1.1.0`.
- Updated dev dependency `@types/node` to `^25.3.0`.
- Updated dev dependency `dotenv` to `^17.3.1`.

## [0.3.19] - 2026-02-19

### Added
- Added unit coverage for runtime profiler trace helpers and endpoint request builders (`runtime/traces/profiler`).
- Added unit coverage for runtime memory snapshot request builders and validation (`runtime/memory/snapshots`).
- Added integration tests for runtime dumps with YAML-driven configuration and standardized test progress logging.

### Changed
- Removed runtime memory snapshots from public `AdtRuntimeClient` API surface for this release.
- Kept memory snapshots as internal/runtime-level implementation pending additional ADT compatibility validation.

### Documentation
- Extended runtime API reference with contract-level sections for profiling and dumps; documented memory snapshots as deferred.
- Added runtime test coverage snapshot to architecture documentation.

## [0.3.18] - 2026-02-19

### Added
- Added dedicated integration coverage for `ServiceBinding` lifecycle (`create -> publish -> unpublish -> delete`) with YAML-driven configuration.
- Added automatic test subpackage provisioning for ServiceBinding integration tests, including parent package metadata inheritance.

### Changed
- Refactored service binding API to `AdtServiceBinding` object model and added `AdtClient.getServiceBinding()`.
- Aligned service binding operations with CRUD-style object flow; `create` now performs create + generate lifecycle.
- Updated publish/unpublish implementation for service bindings to use `POST` with ADT `objectReferences` payload and ADT-compatible headers/content types.
- Updated integration test run hints to Jest 30 syntax (`--testPathPatterns`).

### Fixed
- Added Service Binding delete operation via ADT deletion endpoint (`POST /sap/bc/adt/deletion/delete`) with pre-delete unpublish handling when binding is published.
- Improved ServiceBinding integration reliability for package creation/read eventual consistency (409/404 recovery + retry reads).

### Documentation
- Updated architecture documentation to describe ServiceBinding CRUD/lifecycle behavior and publication-state transitions.

## [0.3.17] - 2026-02-18

### Added
- Added `IAdtService` facade and typed service-binding lifecycle operations for RAP BO service flows outside generic CRUD.
- Added support for reading available service binding types via ADT (`GET /sap/bc/adt/businessservices/bindings/bindingtypes`).
- Added dedicated methods for service binding create/read/update/check/activate/generate and create+generate orchestration.

### Changed
- Updated dependency `@mcp-abap-adt/interfaces` to `^2.6.0`.
- Documented service lifecycle architecture and separation from `IAdtObject` CRUD in architecture docs.

## [0.3.16] - 2026-02-15

### Changed
- Renamed runtime dump read API to ID-based access: `getRuntimeDumpById(dumpId)` now builds ADT dump URL internally and rejects URI input.


## [0.3.15] - 2026-02-15

### Added
- Added `AdtClientsWS` realtime facade for `IWebSocketTransport` with request/response correlation and event handlers.
- Added `DebuggerSessionClient` over WS operations (`debugger.listen`, `debugger.attach`, `debugger.detach`, `debugger.step`, `debugger.getStack`, `debugger.getVariables`).
- Exported WS transport interfaces and new WS clients from package root.
- Added runtime dumps API (`listRuntimeDumps`, `listRuntimeDumpsByUser`, `getRuntimeDumpById`) to `AdtRuntimeClient`.
- Added `AdtRuntimeClientExperimental` and moved AMDP debugger/data preview APIs there as in-progress APIs.
- Added ABAP debugger batch step API for `stepInto`, `stepOut`, `stepContinue` via `POST /sap/bc/adt/debugger/batch` with multipart payloads.
- Added unit tests for runtime dumps and debugger batch-step payload/execution.

### Changed
- Updated dependency `@mcp-abap-adt/interfaces` to `^2.4.0`.
- Restricted step actions in `executeDebuggerAction`: `stepInto`, `stepOut`, and `stepContinue` must use debugger batch API.
- Updated README and docs to describe stable vs experimental runtime clients and debugger batch endpoint usage.

## [0.3.14] - 2025-12-30

### Added
- **Where-Used List**: `AdtUtils.getWhereUsedList()` returns parsed where-used references with structured `IWhereUsedListResult` instead of raw XML. Supports `enableAllTypes` for Eclipse "select all" behavior and optional `includeRawXml` for debugging.
- **Types**: New `IWhereUsedReference`, `IWhereUsedListResult`, `IGetWhereUsedListParams` interfaces for typed where-used results

## [0.3.13] - 2025-12-29

### Added
- **Package contents list**: `AdtUtils.getPackageContentsList()` returns a flat `IPackageContentItem[]` for a package, optionally traversing subpackages and preserving descriptions so callers can build tables or reports.
- **Scripts**: Added `scripts/read-package-contents.ts` so consumers can dump package contents as a table, tree, or JSON output via CLI options such as `--subpackages`, `--json`, `--tree`, and `--depth`.

## [0.3.12] - 2025-12-29

### Fixed
- **Package Hierarchy**: `getPackageHierarchy()` now fetches all object types (classes, interfaces, tables, views, etc.) by querying each `NODE_ID` from `OBJECT_TYPES` response; previously only subpackages were returned

### Added
- **Script**: `npm run package:contents <PACKAGE_NAME>` - displays package hierarchy tree with all objects

## [0.3.11] - 2025-12-29

### Added
- **CLAUDE.md**: Added project guidance file for Claude Code with build/test commands, architecture overview, and code standards

## [0.3.10] - 2025-12-29

### Changed
- **Read Versions**: Source and metadata reads now support explicit `version` selection while allowing no-version reads for initial post-create state.
- **Flow Tests**: Added active/inactive read verification with XML-aware comparison for XML-based objects.
- **Test Logging**: Renamed builder test logger utilities and removed “Builder” labels from test logs.

## [0.3.9] - 2025-12-27

### Changed
- **Docs**: Clarified where-used flow in `AdtUtils` (scope fetch, optional scope edit, search execution) and cross-linked usage/architecture notes

## [0.3.8] - 2025-12-27

### Fixed
- **Lint**: Addressed lint errors

## [0.3.7] - 2025-12-27

### Changed
- **Types**: Added strict `AdtObjectType`/`AdtSourceObjectType` for `AdtUtils.readObjectMetadata()` and `readObjectSource()`; exported via public API

## [0.3.6] - 2025-12-27

### Changed
- **Lint**: Applied Biome fixes during publish build (logger call formatting in class/enhancement/function group/interface; shared exports/package hierarchy typing cleanup)

## [0.3.5] - 2025-12-27

### Changed
- **Package Hierarchy**: `AdtUtils.getPackageHierarchy()` now builds tree via node structure traversal with recursive subpackages and `includeSubpackages`/`maxDepth` options
- **Package Hierarchy Output**: Nodes now include `is_package`, `codeFormat`, `type`, and `restoreStatus`

## [0.3.4] - 2025-12-27

### Changed
- **Create Results**: Populate `createResult` for function modules, views, structures, tables, table types, service definitions, metadata extensions, transports, and unit tests (including CDS unit tests)
- **Test Logging**: Unit test and transport integration tests now log steps consistently
- **Docs**: Documented create/read result fields in usage and README

## [0.3.3] - 2025-12-27

### Added
- **Accept Negotiation**: Optional auto-correction of `Accept` headers on 406 responses, with per-endpoint caching
- **Read Options**: `accept` override in read/readMetadata options for targeted header control
- **Package Hierarchy**: `AdtUtils.getPackageHierarchy()` builds a package/subpackage/object tree from virtual folders
- **Tests**: New integration coverage for package hierarchy and read Accept handling (corrected + uncorrected flows)

### Changed
- **Clients**: `AdtClient` and `AdtRuntimeClient` support `enableAcceptCorrection` and respect `ADT_ACCEPT_CORRECTION`
- **Read Endpoints**: Read/readMetadata helpers accept optional `accept` overrides and use updated defaults for class includes

## [0.3.2] - 2025-12-27

### Changed
- **Tooling**: Renamed ADT object mapping generator to entities (`adt:entities`, `tools/adt-object-entities.js`)
- **Docs**: Renamed generated output to `docs/usage/ADT_OBJECT_ENTITIES.md`

## [0.3.1] - 2025-12-27

### Changed
- **Builderless API**: Removed Builder classes and legacy ReadOnly/Crud clients in favor of `AdtClient` + `Adt*` objects
- **Shared Utilities**: Moved metadata/source helpers into `AdtUtils` and routed internal read helpers through it
- **Tests**: Standardized read tests to include `readMetadata`, added flow read-metadata step, and restored skip logging
- **Accept Headers**: Updated metadata Accept headers for interface, function module, table, and view endpoints
- **Docs**: Refreshed architecture/usage/dev docs and removed archived/deprecated documentation

## [0.3.0] - 2025-12-26

### Changed
- **Public API**: Root exports now include only client classes plus supporting types; internal builders and low-level utilities are no longer exported
- **Docs**: Updated README to reflect client-only public surface and usage

## [0.2.11] - 2025-12-26

### Added
- **Tooling**: `tools/adt-object-handlers.js` generator for ADT object handlers
- **Docs**: Generated `docs/usage/ADT_OBJECT_HANDLERS.md`

### Changed
- **Tools README**: Updated usage documentation for ADT handlers
- **Scripts**: Use `adt:handlers` for the new generator

### Removed
- **Legacy DDIC Handlers**: Removed outdated DDIC handlers documentation and alias

## [0.2.10] - 2025-12-26

### Fixed
- **Linter**: Formatting cleanup

## [0.2.9] - 2025-12-26

### Changed
- **Discovery Tooling**: `discovery-to-markdown` now uses `AdtUtils.discovery()`, writes pretty-printed XML next to `discovery.md`, and lists `Accept` media types per collection when present
- **Node Structure Request**: Send Eclipse-compatible ASX payload and add `parent_tech_name`, plus prefer `application/vnd.sap.as+xml` media type with fallback to existing vendor XML for node structure reads
- **Object Structure Accept**: Prefer `application/vnd.sap.adt.projectexplorer.objectstructure+xml` media type for object structure reads
- **TableType Update**: Use `adtcore:version="active"` to avoid create conflicts during update

### Fixed
- **Test Diagnostics**: Treat 406 responses as Accept-header issues and surface them consistently across shared integration tests

### Added
- **ADT Discovery**: Added `AdtUtils.discovery()` with required headers and request id generation
- **Discovery Tests**: Added integration test for ADT discovery in shared utils

## [0.2.8] - 2025-12-25

### Added
- **Shared Tests**: Added BaseTester-based integration tests for `getObjectStructure` and `fetchNodeStructure` with YAML-driven params

### Changed
- **ADT Headers**: Prefer vendor media types for objectstructure/nodestructure Accept headers with XML fallback

### Fixed
- **Test Stability**: Soft-skip 406 responses for objectstructure/nodestructure tests when endpoints are not supported

## [0.2.7] - 2025-12-24

### Fixed
- **Header Parsing**: Normalize ADT response headers before extracting run IDs and lock handles to handle non-string header values

## [0.2.6] - 2025-12-22

### Added
- **Biome Linter**: Replaced ESLint with Biome for faster, more efficient linting
  - 10-20x faster than ESLint
  - Single tool for linting and formatting (replaces ESLint + Prettier)
  - Added `biome.json` configuration with TypeScript rules
  - New npm scripts: `lint`, `lint:check`, `format`
  - Integrated into build process to catch issues before compilation

- **CI Workflow**: Added GitHub Actions CI workflow for continuous validation
  - Runs on every push and pull request
  - Validates with Biome lint (error-level diagnostics only)
  - Type checks with TypeScript compiler
  - Verifies successful build
  - Faster CI runs thanks to Biome performance

### Fixed
- **Code Quality**: Fixed 7 lint errors found by Biome
  - Removed unreachable code after throw statements in `AdtMetadataExtension.ts`
  - Fixed `forEach` callbacks returning values in `snapshots.ts`
  - Added explicit type for `RegExpExecArray | null` in `tableContents.ts`
  - Fixed assignment in expression pattern in while loop

- **TypeScript Errors**: Fixed 5 compilation errors
  - Added missing `logger` property in `AdtRuntimeClient`
  - Added missing `adtView` property in `AdtCdsUnitTest`
  - Added missing `logger` property in `AdtUtils`
  - Fixed `string | undefined` type issues in `create.ts` and `update.ts` for data elements

### Changed
- **Build Process**: Build now runs Biome lint before TypeScript compilation
  - Catches lint issues early in development
  - Ensures code quality standards before type checking
  - Prevents common errors from reaching production

## [0.2.5] - 2025-12-21

### Changed
- **Dependencies**: Updated `@mcp-abap-adt/interfaces` to `^0.2.5`
  - Compatible with simplified `IAbapConnection` interface
  - No breaking changes for adt-clients consumers

## [0.2.4] - 2025-01-27

### Changed
- **WhereUsed (Breaking Change)**: Refactored to match Eclipse ADT two-step workflow
  - **Step 1**: `getWhereUsedScope()` - Fetches scope configuration with payload (POST `/scope`)
  - **Step 2**: `getWhereUsed()` - Executes search with scope XML (POST `/usageReferences`)
  - Payload is now transmitted between requests for accurate results
  - `scopeXml` parameter is optional in `getWhereUsed()` - auto-fetches default scope if not provided

### Added
- **WhereUsed Scope Modification**: New `modifyWhereUsedScope()` helper function
  - `enableAll` - Select all object types (simulates Eclipse "select all")
  - `enableOnly` - Enable only specific types, disable others
  - `enable` / `disable` - Modify individual type selections
  - Allows fine-grained control over which object types to search

### Implementation Details
- Two usage patterns supported:
  1. **Simple**: Call `getWhereUsed()` alone - automatically fetches default scope
  2. **Advanced**: Fetch scope with `getWhereUsedScope()`, modify with `modifyWhereUsedScope()`, pass to `getWhereUsed()`
- SAP systems may return different default scope selections - this is expected behavior
- Comprehensive test coverage with 5 integration tests validating both usage patterns

## [0.2.3] - 2025-01-27

### Added
- **AdtRuntimeClient**: New standalone runtime operations client for debugging, tracing, memory analysis, and logs
  - Standalone client class (similar to `ReadOnlyClient` and `CrudClient`)
  - Independent from `AdtClient` - can be used separately
  - Centralized access to all runtime-related ADT operations
  - Clear separation from CRUD operations (via `IAdtObject`) and utility functions (via `AdtUtils`)
  - Located in `clients/AdtRuntimeClient.ts` (not in `runtime/`)
  - See [Architecture Documentation](docs/architecture/ARCHITECTURE.md) for details

- **Memory Snapshots Module** (`runtime/memory/`): Complete memory dump analysis functionality
  - 10 functions: `listSnapshots`, `getSnapshot`, `getSnapshotRankingList`, `getSnapshotDeltaRankingList`, `getSnapshotChildren`, `getSnapshotDeltaChildren`, `getSnapshotReferences`, `getSnapshotDeltaReferences`, `getSnapshotOverview`, `getSnapshotDeltaOverview`
  - Support for ranking lists, children, references, and overview with delta comparison
  - All functions accessible via `AdtRuntimeClient` class methods

- **ABAP Profiler Traces Module** (`runtime/traces/profiler.ts`): ABAP profiler trace management
  - 8 functions: `listTraceFiles`, `getTraceParameters`, `getTraceParametersForCallstack`, `getTraceParametersForAmdp`, `listTraceRequests`, `getTraceRequestsByUri`, `listObjectTypes`, `listProcessTypes`
  - Support for trace files, parameters (general, callstack aggregation, AMDP), requests, and metadata
  - All functions accessible via `AdtRuntimeClient` class methods

- **ABAP Debugger (Standard) Module** (`runtime/debugger/abap.ts`): Standard ABAP debugger for classes, programs, function modules
  - 20 functions covering session management, memory/system areas, breakpoints, variables, actions, stack, watchpoints, batch requests
  - Functions: `launchDebugger`, `stopDebugger`, `getDebugger`, `getMemorySizes`, `getSystemArea`, `synchronizeBreakpoints`, `getBreakpointStatements`, `getBreakpointMessageTypes`, `getBreakpointConditions`, `validateBreakpoints`, `getVitBreakpoints`, `getVariableMaxLength`, `getVariableSubcomponents`, `getVariableAsCsv`, `getVariableAsJson`, `getVariableValueStatement`, `executeDebuggerAction`, `getCallStack`, `insertWatchpoint`, `getWatchpoints`, `executeBatchRequest`
  - All functions accessible via `AdtRuntimeClient` class methods

- **AMDP Debugger Module** (`runtime/debugger/amdp.ts`): AMDP (ABAP Managed Database Procedures) debugger
  - 12 functions: `startAmdpDebugger`, `resumeAmdpDebugger`, `terminateAmdpDebugger`, `getAmdpDebuggee`, `getAmdpVariable`, `setAmdpVariable`, `lookupAmdp`, `stepOverAmdp`, `stepContinueAmdp`, `getAmdpBreakpoints`, `getAmdpBreakpointsLlang`, `getAmdpBreakpointsTableFunctions`
  - Support for debugger session management, debuggee operations, variable operations, lookup, step operations, breakpoints
  - All functions accessible via `AdtRuntimeClient` class methods

- **AMDP Data Preview Module** (`runtime/debugger/amdpDataPreview.ts`): Data preview during AMDP debugging
  - 2 functions: `getAmdpDataPreview`, `getAmdpCellSubstring`
  - Support for data preview and cell substring retrieval during AMDP debugging
  - All functions accessible via `AdtRuntimeClient` class methods

- **Cross Trace Module** (`runtime/traces/crossTrace.ts`): Cross-system trace analysis
  - 5 functions: `listCrossTraces`, `getCrossTrace`, `getCrossTraceRecords`, `getCrossTraceRecordContent`, `getCrossTraceActivations`
  - Support for listing traces with filters, getting trace details (with optional sensitive data), records, record content, and activations
  - All functions accessible via `AdtRuntimeClient` class methods

- **Application Logs Module** (`runtime/applicationLog/`): Application log object operations
  - 3 functions: `getApplicationLogObject`, `getApplicationLogSource`, `validateApplicationLogName`
  - Support for reading application log object properties, source code, and validation
  - All functions accessible via `AdtRuntimeClient` class methods

- **ATC Logs Module** (`runtime/atc/`): ATC (ABAP Test Cockpit) log operations
  - 2 functions: `getCheckFailureLogs`, `getExecutionLog`
  - Support for reading ATC check failure logs and execution logs
  - All functions accessible via `AdtRuntimeClient` class methods

- **Feed Reader Module** (`runtime/feeds/`): Feed repository access
  - 2 functions: `getFeeds`, `getFeedVariants`
  - Support for accessing feed repository and feed variants
  - All functions accessible via `AdtRuntimeClient` class methods

- **ST05 Performance Trace Module** (`runtime/traces/st05.ts`): Performance trace (ST05) operations
  - 2 functions: `getSt05TraceState`, `getSt05TraceDirectory`
  - Support for getting trace state and trace directory information
  - All functions accessible via `AdtRuntimeClient` class methods

- **DDIC Activation Graph Module** (`runtime/ddic/activationGraph.ts`): DDIC activation dependency graph with logs
  - 1 function: `getActivationGraph`
  - Support for getting activation dependency graph with logs
  - Accessible via `AdtRuntimeClient.getDdicActivationGraph()` method

- **Lock/Unlock Methods in IAdtObject Interface**: Added `lock()` and `unlock()` methods to `IAdtObject` interface
  - All `Adt*` classes now implement `lock()` and `unlock()` methods for explicit lock management
  - `lock()` returns lock handle that can be reused for multiple operations
  - `unlock()` accepts lock handle and releases the lock
  - Enables consumers to manage locks explicitly without going through full CRUD workflow
  - See [Architecture Documentation](docs/architecture/ARCHITECTURE.md) for usage examples

- **Lock Handle Support in Update Operations**: Added `lockHandle` parameter to `IAdtOperationOptions` interface
  - When `lockHandle` is provided in `update()` options, the full lock-check-update-unlock chain is bypassed
  - Only the low-level update operation is performed, allowing for more flexible update scenarios
  - Enables consumers to manage locks externally and perform multiple updates with the same lock handle
  - Prevents unnecessary lock/unlock operations when lock is already held

- **TestConfigResolver**: New centralized parameter resolution system for test configuration
  - Centralizes logic for resolving test parameters from `test-config.yaml`
  - Supports parameter overrides at test case level, global environment defaults, and environment variables
  - Handles `standard_objects` registry lookup with environment-specific fallbacks
  - Integrated into `BaseTester` to ensure all tests benefit from robust parameter resolution
  - Provides consistent parameter resolution across all integration tests

- **Conditional Test Execution**: Added `available_in` parameter for environment-specific test execution
  - Test cases can specify `available_in: ["cloud"]` or `available_in: ["onprem"]` to conditionally enable/disable tests
  - `BaseTester` automatically skips tests that are not available for the current environment
  - Enables tests to adapt to environment-specific limitations (e.g., table reading on cloud vs on-premise)
  - Applied to `table_contents`, `sql_query`, and `read_table` tests to handle cloud/on-premise differences

- **ReadOnlyClient Integration Tests**: Added comprehensive integration tests for `ReadOnlyClient` methods
  - Tests use `standard_objects` registry from `test-config.yaml` for environment-specific object names
  - Tests conditionally adapt to cloud/on-premise environments (e.g., CDS views for cloud, tables for on-premise)
  - Proper logging of test stages using `logBuilderTestStart`, `logBuilderTestSuccess`, `logBuilderTestError`
  - Tests located in `src/__tests__/integration/readonly/ReadOnlyClient.test.ts`

### Changed
- **Architecture Refactoring**: Separated runtime operations from utility functions
  - Runtime operations (debugging, tracing, memory analysis, logs) moved to standalone `AdtRuntimeClient` class
  - Utility functions (search, where-used, includes, enhancements) remain in `AdtUtils` class
  - Clear separation of concerns: CRUD operations (`IAdtObject`), utility functions (`AdtUtils`), runtime operations (`AdtRuntimeClient`)
  - `AdtRuntimeClient` is now an independent client (like `ReadOnlyClient` and `CrudClient`), not a factory method of `AdtClient`
  - `AdtClient` now provides two factory methods: `getClass()`, `getUtils()` (runtime operations via separate `AdtRuntimeClient`)

- **Module Organization**: Reorganized runtime modules into logical structure
  - `runtime/memory/` - Memory snapshots analysis
  - `runtime/traces/` - Tracing operations (profiler, cross-trace, ST05)
  - `runtime/debugger/` - Debugging operations (ABAP debugger, AMDP debugger)
  - `runtime/applicationLog/` - Application log operations
  - `runtime/atc/` - ATC log operations
  - `runtime/feeds/` - Feed reader operations

- **Update Method Behavior**: Enhanced `update()` methods in all `Adt*` classes to support `lockHandle` parameter
  - When `lockHandle` is provided, `setSessionType('stateful')` is not called (session already stateful)
  - Lock-check-unlock chain is bypassed, only low-level update is performed
  - Enables more flexible update scenarios where locks are managed externally
  - Applied to all `Adt*` classes: `AdtClass`, `AdtProgram`, `AdtInterface`, `AdtLocalTypes`, `AdtLocalTestClass`, `AdtLocalMacros`, `AdtLocalDefinitions`, `AdtBehaviorImplementation`, etc.

- **Test Parameter Resolution**: Migrated all integration tests to use `TestConfigResolver` for parameter resolution
  - Tests now use centralized parameter resolution instead of manual YAML parsing
  - Consistent parameter resolution priority: test case → global environment → default values
  - Better support for environment-specific parameters and standard objects lookup
  - Improved test maintainability and consistency

- **Documentation Updates**: Comprehensive documentation review and updates
  - Translated `CHECK_LOCAL_TEST_CLASS.md` from Ukrainian to English (project language is English)
  - Updated `ARCHITECTURE.md` to reflect `lock()`/`unlock()` methods and `lockHandle` parameter
  - Updated `CLIENT_API_REFERENCE.md` to reflect current client architecture
  - Updated `BUILDER_TEST_PATTERN.md` to reflect `BaseTester` and `AdtClient` usage
  - Updated `TEST_CONFIG_SCHEMA.md` to document `TestConfigResolver` and `available_in` parameter
  - Updated `OPERATION_DELAYS.md` and `OPERATION_DELAYS_SUMMARY.md` to reflect current test structure

### Fixed
- **Test Paths**: Fixed import paths in integration tests after refactoring test structure
  - Updated paths from `../../../` to `../../../../` for `clients/`, `core/`, and `utils/` imports in `integration/core/` tests
  - Updated paths from `../../helpers/` to `../../../helpers/` for helper imports in `integration/core/` tests
  - Updated paths from `../../helpers/test-helper` to `../../../helpers/test-helper` for test helper imports
  - Fixed `.env` file path resolution in `test-helper.js` to correctly find project root using `package.json` lookup
  - All integration tests now correctly locate YAML configuration files and environment variables

- **TableType Implementation**: Fixed TableType operations to correctly handle XML-based entity
  - Fixed `getTableTypeMetadata` Accept header from `application/vnd.sap.adt.tabletypes.v2+xml` to `application/vnd.sap.adt.tabletype.v1+xml` (removed 's' suffix, matching create/update headers)
  - TableType is now correctly implemented as XML-based entity (like Domain and DataElement), not DDL-based
  - Create operation creates empty TableType; `rowType` is added via update operation
  - Update operation uses proper XML format with `rowType`, `packageRef`, `description`, and `valueHelps` sections
  - Enhanced error logging in `getTableTypeMetadata` and `updateTableType` to output full server response details for debugging HTTP 406 errors

- **Test Logging**: Enhanced test step logging in shared integration tests
  - Added `logBuilderTestStep` calls with `testsLogger` to all shared integration tests for better visibility
  - Updated `logBuilderTestStep` function to accept optional logger parameter for consistent logging
  - All shared tests (`search.test.ts`, `whereUsed.test.ts`, `readMetadata.test.ts`, `readSource.test.ts`, `sqlQuery.test.ts`, `tableContents.test.ts`, `groupActivation.test.ts`) now log execution steps
  - Tests now use `createTestsLogger()` for consistent logging via `DEBUG_ADT_TESTS` environment variable
  - Improved test output visibility when running integration tests in shared folder

- **Circular Dependency**: Fixed circular dependency in `ReadOnlyClient` and `CrudClient`
  - Changed import in `src/core/interface/update.ts` from `import { encodeSapObjectName } from "../.."` to `import { encodeSapObjectName } from '../../utils/internalUtils'`
  - Prevents `TypeError: Class extends value undefined is not a constructor or null` errors
  - Resolves dependency cycle: `src/index.ts` → `ReadOnlyClient` → `CrudClient` → `core/interface/update.ts` → `src/index.ts`

- **Session Management**: Fixed incorrect `setSessionType('stateful')` calls in low-level update paths
  - `setSessionType('stateful')` is now only called immediately before lock operations
  - Not called in low-level update paths where `lockHandle` is already provided
  - Ensures proper session management and prevents unnecessary session state changes

- **Test Logging**: Improved test logging for `ReadOnlyClient` integration tests
  - Added explicit logging of test stages (`logBuilderTestStart`, `logBuilderTestSuccess`, `logBuilderTestError`)
  - Tests now properly log execution steps instead of silently skipping
  - Better visibility into test execution and failures

### Documentation
- Updated `ARCHITECTURE.md` with complete `AdtRuntimeClient` class documentation
- Added runtime modules structure and method descriptions
- Updated usage examples to show `AdtRuntimeClient` as standalone client
- See [DEBUG_TRACE_DUMP_FEED_ENDPOINTS Roadmap](docs/development/roadmaps/DEBUG_TRACE_DUMP_FEED_ENDPOINTS.md) for implementation details

## [0.2.2] - 2025-12-16

### Changed
- Dependency bump: `@mcp-abap-adt/interfaces` to `^0.1.17` for basic auth support in IConnectionConfig
- Package now supports basic authentication (username/password) for on-premise systems through updated interfaces

## [0.2.2] - 2025-12-13

### Fixed
- **Integration tests**: Fixed `TypeError: Cannot read properties of undefined (reading 'getConfig')` in all integration tests using `BaseTester`
  - Added `if (!hasConfig || !tester)` guard check before calling `tester.getConfig()` in all test files
  - Affected files: `Class.test.ts`, `Domain.test.ts`, `Table.test.ts`, `Interface.test.ts`, `Program.test.ts`, `Structure.test.ts`, `FunctionGroup.test.ts`, `BehaviorDefinition.test.ts`, `ServiceDefinition.test.ts`, `Package.test.ts`, `View.test.ts`, `BehaviorImplementation.test.ts`, `FunctionModule.test.ts`
  - Tests now properly skip when SAP configuration is unavailable instead of throwing errors
  - Prevents test failures when `tester` is undefined due to failed `beforeAll` setup

## [0.2.1] - 2025-12-13

### Changed
- Dependency bumps: `@mcp-abap-adt/interfaces` → `^0.1.16`, `@mcp-abap-adt/logger` → `^0.1.3` (align with latest interfaces/logger releases)

## [0.2.0] - 2025-12-12

### Added
- **High-Level CRUD API (AdtClient)**: Complete implementation of high-level CRUD operations
  - `AdtClient` class with factory methods for all 17 object types (`getClass()`, `getProgram()`, `getInterface()`, etc.)
  - `IAdtObject` interface for unified CRUD operations across all object types
  - Automatic operation chains: validate → create → check → lock → update → unlock → activate
  - Automatic error handling and resource cleanup (unlock, delete on failure)
  - Consistent session management (stateful only for lock/update/unlock operations)
  - All 17 object types supported: Class, Program, Interface, Domain, DataElement, Structure, Table, View, FunctionGroup, FunctionModule, Package, ServiceDefinition, BehaviorDefinition, BehaviorImplementation, MetadataExtension, UnitTest, Request
  - See [High-Level CRUD Roadmap](docs/development/roadmaps/HIGH_LEVEL_CRUD_ROADMAP.md) for details
- **AdtUtils Class**: Utility functions wrapper for cross-cutting ADT functionality
  - `AdtClient.getUtils()` method provides access to utility functions
  - Methods: `searchObjects()`, `getWhereUsed()`, `getInactiveObjects()`, `activateObjectsGroup()`, `readObjectSource()`, `readObjectMetadata()`, `getSqlQuery()`, `getTableContents()`, etc.
  - Separation of CRUD operations (via `IAdtObject`) and utility functions (via `AdtUtils`)
  - Stateless utility class (no state management)
- **Test Migration**: All integration tests migrated to `AdtClient` API
  - 15/15 object-specific integration tests migrated to `AdtClient`
  - 7/7 shared integration tests migrated to `AdtClient`/`AdtUtils`
  - All tests support cleanup parameters (`cleanup_after_test`, `skip_cleanup`)
  - Overall test migration: 22/24 applicable tests (92%)
- **BaseTester Migration**: Integration tests refactored to use `BaseTester` for consistency and maintainability
  - 13/15 object-specific integration tests migrated to `BaseTester` (87%)
  - Standardized CRUD workflow testing with `BaseTester.flowTestAuto()` and `BaseTester.readTest()`
  - Reduced boilerplate code and improved test consistency
  - `Class.test.ts`: Migrated to `BaseTester`, removed ABAP Unit test execution logic (run, getStatus, getResult)
  - `View.test.ts`: Migrated to `BaseTester`, removed CDS Unit test workflow (validate, create, run, getStatus, getResult)
  - Unit tests will be handled in separate test files for better separation of concerns
  - See [BaseTester Migration Roadmap](docs/development/roadmaps/BASE_TESTER_MIGRATION.md) for details
- **Long Polling Support**: Added `withLongPolling` parameter to all read operations for better reliability and performance
  - `IAdtObject.read()`, `readMetadata()`, and `readTransport()` methods now support `withLongPolling` option
  - `IBuilder.read()` methods now support `withLongPolling` option
  - All `AdtObject` implementations automatically use long polling in `create()` and `update()` methods to wait for object readiness
  - Replaces fixed timeouts with server-driven waiting, providing faster and more reliable operations
  - See [Migration Guide](docs/development/archive/roadmaps/MIGRATION_TIMEOUT_TO_LONG_POLLING.md) for details
- **ADT Discovery Script**: Added `discovery-to-markdown.ts` tool for generating ADT endpoint documentation
  - Fetches ADT discovery endpoint (`/sap/bc/adt/discovery`) and converts XML to readable markdown
  - Usage: `npm run discovery:markdown` or `npm run discovery:markdown -- --output custom-discovery.md`
  - See [Tools Documentation](tools/README.md) for details
  - Output: `docs/architecture/discovery.md` (default) or custom path
- **Long-polling test helper**: `scripts/test-long-polling-read.ts` for targeted validation of long-polling read flows

### Changed
- **Migration from Timeouts to Long Polling**: All `AdtObject` implementations now use long polling instead of fixed timeouts
  - `create()` methods: Added read with long polling after create, update, and activate operations
  - `update()` methods: Added read with long polling after update and activate operations
  - Integration tests: Replaced `setTimeout` calls with read operations using long polling
  - This provides better reliability and faster execution when objects are ready quickly
- **Read Operations After Create**: All `AdtObject` implementations now read 'inactive' version after create (instead of 'active') to match check operations
  - Ensures consistency between read and check operations
  - Affects: Domain, Class, DataElement, Program, Interface, Table, View, Structure, FunctionGroup
- **Function Group Check**: Improved error handling for empty function groups
  - Added workaround for "REPORT/PROGRAM statement is missing" error (expected for empty function groups)
  - Added workaround for Kerberos library errors in test environments
  - Errors are now properly categorized and documented
- **Architecture Documentation**: Updated to reflect new `AdtClient` high-level API
  - Added `AdtClient` as recommended API in architecture documentation
  - Updated README.md with `AdtClient` usage examples
  - Clarified separation between CRUD operations and utility functions
- **Test Infrastructure**: Improved test organization and documentation
  - All integration tests now use `AdtClient` for consistency
  - Shared tests use `AdtUtils` for utility functions
  - Better separation of concerns in test code
  - Introduced `BaseTester` class for standardized integration test workflows
  - 13/15 object-specific tests now use `BaseTester` for consistent CRUD testing patterns
  - Separated unit test logic from integration tests (`Class.test.ts`, `View.test.ts`) for better separation of concerns
- **Logging utilities**: `ILogger` now comes from `@mcp-abap-adt/interfaces`; legacy `src/utils/logger.ts` removed in favor of package-provided types and no-op defaults in clients

### Fixed
- **DataElement Check**: Fixed handling of empty data elements after create
  - Added proper error handling for "No domain or data type was defined" errors
  - These errors are now expected and ignored for newly created empty data elements
- **Test Naming**: Fixed test names in Program.test.ts
  - Changed from "ProgramBuilder" to "Program" to reflect actual usage of AdtClient.getProgram()
- **TypeScript Syntax Errors**: Fixed compilation errors in test files
  - `FunctionGroup.test.ts`: Removed unused `logBuilderTestStep` call
  - `ServiceDefinition.test.ts`: Removed unused `logBuilderTestStep` call
  - `FunctionModule.test.ts`: Added null check for `functionGroupName` before passing to `ensureFunctionGroupExists`

### Documentation
- Updated architecture documentation with `AdtClient` and `AdtUtils` details
- Added `AdtClient` usage examples to README.md
- Added comprehensive documentation for long polling feature in README.md
- Added migration guide from timeouts to long polling (archived in `docs/development/archive/roadmaps/`)
- Updated API reference to document `withLongPolling` parameter and high-level CRUD operations
- Added documentation for ADT discovery script in README.md and tools/README.md
- Updated IAdtOperationOptions documentation to clarify timeout vs withLongPolling usage
- Added BaseTester migration roadmap documenting test refactoring progress (13/15 tests migrated, 87%)
- Roadmap execution summary: ~95% complete (core functionality complete, documentation pending)

### Removed
- **CLI tools**: Removed legacy bin scripts (`lock-object`, `unlock-object`, `manage-locks`, `manage-sessions`, `unlock-test-objects`) and their README; repository now ships only the TypeScript/JS client APIs
- **Lock state helper**: Removed unused `src/utils/lockStateManager.ts` in favor of explicit lock handling inside builders and high-level clients

## [0.1.40] - 2025-12-08

### Fixed
- **Parameter Passing in Builder Reuse**: Fixed issue where `transportRequest` parameter was lost when reusing existing builders
  - Updated all `get*Builder` methods in `CrudClient` to update `transportRequest` when builder is reused for the same object
  - Affected methods: `getProgramBuilder()`, `getClassBuilder()`, `getInterfaceBuilder()`, `getFunctionModuleBuilder()`, `getDomainBuilder()`, `getViewBuilder()`
  - Previously, when a builder was reused (same object, same session), the `transportRequest` parameter was not updated, causing it to be lost in subsequent operations
  - Now, if `transportRequest` is provided in config, it is automatically updated via `builder.setRequest()` method
- **Transport Request URL Encoding**: Improved `transportRequest` parameter handling in `createView()` function
  - Added `encodeURIComponent()` for safe URL encoding of transport request values
  - Improved parameter validation with optional chaining (`?.`) for safer null/undefined handling
  - Better handling of empty strings and whitespace-only values

### Added
- **Parameter Passing Unit Tests Roadmap**: Added comprehensive roadmap for unit tests to verify parameter passing
  - Created `doc/roadmaps/parameter_passing_unit_tests_roadmap.md` in mcp-abap-adt
  - Detailed test strategy for verifying all parameters pass correctly from client to low-level functions
  - Test implementation plan with phases and examples
  - Coverage goals and success criteria

### Testing
- **BehaviorImplementation Test Configuration**: Fixed test configuration for BehaviorImplementationBuilder
  - Enabled `builder_behavior_implementation` test case in `test-config.yaml`
  - Test was previously skipped due to `enabled: false` setting

### Documentation
- **Architecture Documentation**: Updated documentation to reflect parameter update behavior
  - Added note in `ARCHITECTURE.md` about automatic parameter updates when reusing builders
  - Updated `STATEFUL_SESSION_GUIDE.md` with information about parameter preservation during builder reuse
  - Clarified that `transportRequest` and other parameters are automatically updated when builders are reused for the same object

## [0.1.39] - 2025-12-06

### Documentation
- **Removed Outdated Documentation**: Cleaned up documentation structure
  - Removed `CHECK_CONTENT_FORMAT.md` - information consolidated into `UPDATE_CONTENT_TYPES.md` and `CHECK_METHODS_COVERAGE.md`
  - Removed `docs/development/archive/` directory with outdated analysis documents:
    - `PARAMETERS_ANALYSIS.md` - outdated parameters analysis
    - `TEST_CLEANUP_ROADMAP.md` - outdated cleanup plan
    - `TEST_DEPENDENCIES_ROADMAP.md` - outdated dependencies plan

### Added
- **Check Methods Coverage Documentation**: Added comprehensive `CHECK_METHODS_COVERAGE.md`
  - Complete coverage table for all 21 check methods across all object types
  - Implementation details for text/plain (15 objects) and XML metadata (4 objects) checks
  - Usage patterns: Core functions → Builders → CrudClient
  - Check response format and error handling examples
  - 100% coverage verification across all layers (Core, Builder, CrudClient)

## [0.1.38] - 2025-12-06

### Changed
- **Unified Parameter Structures**: All low-level create and update functions now use parameter structures (Params) instead of individual parameters
  - **Create Functions**: All create functions now accept a single `CreateXParams` object
    - `createStructure()`: Now uses `CreateStructureParams` (camelCase)
    - `createInterface()`: Now uses `CreateInterfaceParams` (camelCase)
    - `createFunctionGroup()`: Now uses `CreateFunctionGroupParams` (camelCase)
    - `createFunctionModule()`: Already used `CreateFunctionModuleParams` (camelCase)
  - **Update Functions**: All update functions now accept a single `UpdateXParams` object
    - `updateFunctionModule()`: Now uses `UpdateFunctionModuleParams` (camelCase)
    - `updateBehaviorDefinition()`: Now uses `UpdateBehaviorDefinitionParams` (camelCase)
    - `uploadStructure()`: Now uses `UpdateStructureParams` (camelCase)
  - **Benefits**: Improved readability, type safety, scalability, and consistency across all functions
  - **Naming Convention**: All new Params interfaces use camelCase (matching BuilderConfig convention)
- **Removed sessionId Parameter**: Removed `sessionId` parameter from all check functions
  - Connection now manages session internally
  - Affected functions: `checkClass()`, `checkInterface()`, `checkView()`, `checkFunctionModule()`, `checkFunctionGroup()`, `checkProgram()`, `validateClassSource()`, `validateFunctionModuleSource()`
  - Low-level check utilities: `runCheckRun()`, `runCheckRunWithSource()` no longer accept `sessionId`

### Added
- **New Parameter Interfaces**: Added parameter structures for functions that previously used individual parameters
  - `CreateStructureParams`: Structure creation parameters (camelCase)
  - `CreateInterfaceParams`: Interface creation parameters (camelCase)
  - `CreateFunctionGroupParams`: Function group creation parameters (camelCase)
  - `UpdateFunctionModuleParams`: Function module update parameters (camelCase)
  - `UpdateBehaviorDefinitionParams`: Behavior definition update parameters (camelCase)
  - `UpdateStructureParams`: Updated to camelCase (was snake_case)

### Documentation
- **Parameters Analysis**: Added comprehensive analysis document in `docs/development/archive/PARAMETERS_ANALYSIS.md`
  - Documents advantages of using parameter structures
  - Migration status and recommendations
  - Naming convention guidelines

## [0.1.37] - 2025-12-05

### Added
- **Source Code Validation in Check Methods**: All check methods now support optional `sourceCode` parameter for validating new/unsaved code
  - **Table**: `checkTable(config, sourceCode?, version?)` - validates DDL code (base64 encoded in request)
  - **View**: `checkView(config, sourceCode?, version?)` - validates DDL code (base64 encoded in request)
  - **Structure**: `checkStructure(config, sourceCode?, version?)` - validates DDL code (base64 encoded in request)
  - **Class**: `checkClass(config, version?, sourceCode?)` - validates ABAP code (base64 encoded in request)
  - **Program**: `checkProgram(config, version?, sourceCode?)` - validates ABAP code (base64 encoded in request)
  - **FunctionModule**: `checkFunctionModule(config, version?, sourceCode?)` - validates ABAP code (base64 encoded in request)
  - **Interface**: `checkInterface(config, sourceCode?, version?)` - validates ABAP code (base64 encoded in request)
  - **BehaviorDefinition**: `checkBehaviorDefinition(config, sourceCode?, version?)` - validates BDEF code (base64 encoded in request)
  - **ServiceDefinition**: `checkServiceDefinition(config, sourceCode?, version?)` - validates SRVD code (base64 encoded in request)
  - **MetadataExtension**: `checkMetadataExtension(config, sourceCode?, version?)` - validates DDLX code (base64 encoded in request)
  - When `sourceCode` is provided, code is automatically base64 encoded and included in check request body as `<chkrun:artifacts><chkrun:content>`
  - This enables "live validation" of unsaved code, similar to Eclipse ADT editor behavior
  - All 11 code-bearing object types now support this feature

### Changed
- **CrudClient.checkBehaviorDefinition()**: Added `sourceCode?: string` parameter to support validation of new/unsaved BDEF code
- **CrudClient.checkMetadataExtension()**: Added `sourceCode?: string` parameter to support validation of new/unsaved DDLX code
- **Integration Tests**: Updated Table, View, and Structure tests to include validation of new code after lock/update operations
  - Tests now verify `check(new_code)` step before unlock, ensuring unsaved code can be validated

### Fixed
- **Domain and DataElement Check Methods**: Removed incorrect `sourceCode` parameter support (these objects are metadata-only and don't have source code)
- **Shared Module Tests - JWT Token Auto-Refresh**: Fixed all shared module integration tests to support automatic JWT token refresh
  - Updated `getConfig()` functions in all shared tests to include refresh credentials (`refreshToken`, `uaaUrl`, `uaaClientId`, `uaaClientSecret`)
  - Tests affected: `whereUsed.test.ts`, `readMetadata.test.ts`, `readSource.test.ts`, `search.test.ts`, `sqlQuery.test.ts`, `tableContents.test.ts`
  - Tests now automatically refresh expired JWT tokens during execution, preventing "JWT token has expired" errors
  - Connection automatically handles token refresh via `JwtAbapConnection.makeAdtRequest()` when refresh credentials are provided

## [0.1.36] - 2025-12-05

### Changed
- **npm Configuration**: Added `.npmrc` with `prefer-online=true` to ensure packages are fetched from npm registry
- **Version Alignment**: Updated `@mcp-abap-adt/connection` dependency in devDependencies from `^0.1.14` to `^0.1.15`

## [0.1.35] - 2025-12-04

### Added
- **Interfaces Package Integration**: Migrated to use `@mcp-abap-adt/interfaces` package for all interface definitions
  - All interfaces now imported from shared package
  - Dependency on `@mcp-abap-adt/interfaces@^0.1.1` added
  - Added `axios@^1.11.0` as dependency (required for `AxiosResponse` type)
- **Local Timeout Utilities**: Created local `getTimeout` implementation in `src/utils/timeouts.ts`
  - Removed dependency on `@mcp-abap-adt/connection` package
  - Timeout configuration now independent of connection package

### Changed
- **Removed Connection Dependency**: Removed `@mcp-abap-adt/connection` from dependencies
  - Package now depends only on `@mcp-abap-adt/interfaces` for type definitions
  - All connection-related types now use `IAbapConnection` and `IAbapRequestOptions` from interfaces package
- **Interface Renaming**: All connection types now use interface names with `I` prefix:
  - `AbapConnection` → `IAbapConnection` (imported from `@mcp-abap-adt/interfaces`)
  - `AbapRequestOptions` → `IAbapRequestOptions` (imported from `@mcp-abap-adt/interfaces`)
- **Type Exports**: Now exports only interface names from `@mcp-abap-adt/interfaces`:
  - `IAbapConnection`, `IAbapRequestOptions`

### Fixed
- **getPackage Accept Headers**: Fixed 404 (Not Found) errors by adding proper ADT-specific Accept header for package read operations
  - Accept: `application/vnd.sap.adt.packages.v2+xml, application/vnd.sap.adt.packages.v1+xml`
- **readMetadata Accept Headers**: Fixed 406 (Not Acceptable) errors by using proper ADT-specific Accept headers for different object types
  - Classes: `application/vnd.sap.adt.oo.classes.v4+xml` (with fallback to v3, v2, v1)
  - Tables: `application/vnd.sap.adt.tables.v2+xml` (with fallback to v1 and blues.v1)
  - Domains: `application/vnd.sap.adt.domains.v2+xml` (with fallback to v1)
  - Data Elements: `application/vnd.sap.adt.dataelements.v2+xml` (with fallback to v1)
  - Structures: `application/vnd.sap.adt.structures.v2+xml` (with fallback to v1)
  - Views: `application/vnd.sap.adt.ddlSource.v2+xml` (with fallback to v1)
  - Programs: `application/vnd.sap.adt.programs.programs.v2+xml` (with fallback to v1)
  - Function Groups: `application/vnd.sap.adt.functions.groups.v2+xml` (with fallback to v1)
  - Function Modules: `application/vnd.sap.adt.functions.fmodules.v2+xml` (with fallback to v1)
  - Packages: `application/vnd.sap.adt.packages.v2+xml` (with fallback to v1)
- **whereUsed Content-Type Headers**: Fixed 415 (Unsupported Media Type) errors by using proper ADT-specific headers for usageReferences API
  - Content-Type: `application/vnd.sap.adt.repository.usagereferences.request.v1+xml`
  - Accept: `application/vnd.sap.adt.repository.usagereferences.result.v1+xml`
- **Integration Tests**: Added proper error handling for 406, 415, and 404 errors in shared integration tests
  - Tests now provide clear error messages when these HTTP errors occur
  - Added `.env` file loading in all shared integration tests (`readMetadata`, `whereUsed`, `search`, `readSource`, `tableContents`, `sqlQuery`)
  - Added error handling for 404 errors in PackageBuilder tests with clear error messages
- **Test Cleanup Improvements**: Enhanced cleanup logic in integration tests to ensure objects are always cleaned up
  - Added final cleanup in `finally` blocks for guaranteed unlock even if previous cleanup failed
  - Fixed cleanup for tables created in `beforeEach` in ViewBuilder tests (now cleaned up in catch blocks)
  - Ensures objects are unlocked even if test fails after creation
- **Test Timeout Configuration**: Increased Jest global timeout to accommodate sequential test execution
  - Global `testTimeout` increased from 5 minutes (300000ms) to 15 minutes (900000ms)
  - Individual test timeout for `whereUsed` table test increased to 60 seconds (60000ms) for complex queries

## [0.1.34] - 2025-XX-XX

## [0.1.33] - 2025-12-01

### Dependencies
- Updated `@mcp-abap-adt/connection` to `^0.1.13`:
  - **CSRF Token Endpoint Optimization**: Connection layer now uses `/sap/bc/adt/core/discovery` endpoint instead of `/sap/bc/adt/discovery`
    - Lighter response payload (smaller XML response)
    - Available on all SAP systems (on-premise and cloud)
    - Standard ADT discovery endpoint ensures better compatibility
  - **CSRF Configuration Export**: `CSRF_CONFIG` and `CSRF_ERROR_MESSAGES` constants are now exported from connection package
    - Enables consistent CSRF token handling across different connection implementations
    - Provides centralized configuration for retry logic, delays, and error messages
    - See [PR Proposal](https://github.com/fr0ster/mcp-abap-adt/blob/main/packages/connection/PR_PROPOSAL_CSRF_CONFIG.md) for details
  - **Impact**: All CRUD operations and read operations benefit from optimized CSRF token fetching
    - Faster connection initialization
    - Reduced network traffic
    - Better compatibility across different SAP system versions

## [0.1.32] - 2025-11-30

### Added
- **Test cleanup control parameter** – added `skip_cleanup` parameter for controlling object deletion after tests:
  - Global parameter: `environment.skip_cleanup` in `test-config.yaml` (applies to all tests by default)
  - Per-test parameter: `params.skip_cleanup` in test case configuration (overrides global setting)
  - When `skip_cleanup: true`, objects are not deleted but are always unlocked (for analysis/debugging)
  - When `skip_cleanup: false` (default), normal cleanup is performed (unlock + delete)
  - Implemented in `ViewBuilder.test.ts`, `ClassBuilder.test.ts`, and `FunctionModuleBuilder.test.ts`
  - Unlock operations are always performed regardless of `skip_cleanup` setting (only delete is skipped)
  - Useful for debugging, analysis, and troubleshooting test failures

### Changed
- **Test cleanup logic** – improved cleanup behavior in integration tests:
  - Unlock operations are now always performed in cleanup blocks (even when `skip_cleanup: true`)
  - Delete operations are conditionally performed based on `skip_cleanup` parameter
  - Ensures objects are never left locked in SAP system, even when deletion is skipped
  - Clear logging when cleanup is skipped: `⚠️ Cleanup skipped (skip_cleanup=true) - objects left for analysis`

### Documentation
- **Test configuration documentation** – added comprehensive documentation for `skip_cleanup` parameter:
  - Updated `TEST_CONFIG_SCHEMA.md` with cleanup configuration section
  - Updated `BUILDER_TEST_PATTERN.md` with skip cleanup implementation pattern
  - Documented global and per-test configuration options
  - Added use cases and examples for debugging and analysis scenarios

### Fixed
- **CdsUnitTestBuilder double lock issue** – fixed HTTP 403 error during class activation:
  - Added `unlock()` call after `update()` in `CdsUnitTestBuilder.create()` method
  - Prevents "User is currently editing" error when activating class after creation
  - Ensures class is unlocked after test class source is added, allowing activation to proceed
  - Fixes sequence: create → lock → update → unlock (was missing unlock before)
- **Package existence check** – fixed `checkPackageExists` function:
  - Corrected module path from `../src/core/shared/search` to `../../core/shared/search`
  - Added fallback to try `dist/` first, then source directory
  - Changed query from wildcard `${packageName}*` to exact match `packageName` for better accuracy
  - Added diagnostic logging when `DEBUG_ADT_TESTS=true` to help troubleshoot package validation issues
- **Example file imports** – fixed `sessionPersistence.example.ts`:
  - Removed non-existent imports: `setupTestEnvironment`, `cleanupTestEnvironment`, `createClass`
  - Updated to use `getConfig()` and `CrudClient` instead
  - Example now compiles without errors

## [0.1.31] - 2025-11-29

### Fixed
- **Versioning and documentation alignment** – aligned CHANGELOG version dates with actual git release dates:
  - Corrected dates for versions 0.1.10 through 0.1.28 to match actual commit dates from git history
  - Ensures CHANGELOG accurately reflects when each version was actually released
  - Improves historical accuracy and maintainability of project documentation

### Changed
- **Version management rules** – established strict version management guidelines:
  - Added `.cursor/rules/main.mdc` with version management rules
  - Assistant now asks user for version number when adding CHANGELOG entries
  - Assistant never modifies `package.json` version without explicit user request
  - Prevents accidental version changes and ensures user control over versioning

## [0.1.30] - 2025-11-29

## [0.1.29] - 2025-11-29

## [0.1.28] - 2025-11-29

### Added
- **DataElement parameter validation** – added validation for required parameters based on `type_kind`:
  - `predefinedAbapType` and `refToPredefinedAbapType` require `data_type` parameter (e.g., CHAR, NUMC, INT4)
  - `domain`, `refToDictionaryType`, and `refToClifType` require `type_name` parameter
  - Validation added in low-level functions (`create.ts`, `update.ts`) and `DataElementBuilder` methods (`create()`, `update()`)
  - Clear error messages indicate which parameter is missing and what value is expected
  - Prevents runtime errors by catching invalid parameter combinations early

### Changed
- **DataElement domain handling** – improved domain name handling when `type_kind = 'domain'`:
  - When `type_name` is provided and `type_kind = 'domain'`, `type_name` is automatically used as `data_type` internally
  - This aligns with ADT API requirements where domain name must be passed via `data_type` parameter
  - Maintains backward compatibility: if `data_type` is explicitly provided, it takes precedence
  - Updated validation logic to check for either `type_name` or `data_type` when `type_kind = 'domain'`

### Fixed
- **DataElement parameter validation order** – fixed validation to check `args.type_kind` directly before assigning to intermediate variables:
  - Validation now uses `args.type_kind` directly in condition checks instead of intermediate `typeKindXml`/`typeKind` variables
  - Ensures validation occurs before any variable assignment
  - Improves code clarity and prevents potential issues with undefined values

## [0.1.27] - 2025-11-28

### Changed
- **Updated @mcp-abap-adt/connection dependency** – upgraded to `^0.1.12`:
  - Connection package no longer provides `loadEnvFile()`, `loadConfigFromEnvFile()`, or `getConfigFromEnv()` functions
  - Connection package no longer reads `.env` files or depends on `dotenv`
  - Consumers must now pass `SapConfig` directly to connection constructors
  - This change improves separation of concerns and resolves `stdio` mode output corruption issues

### Fixed
- **examples/read-object-transport.js** – updated to work with connection@0.1.12:
  - Removed usage of deprecated `loadConfigFromEnvFile()` and `getConfigFromEnv()` functions
  - Implemented manual `.env` file parsing and `SapConfig` creation
  - Example now reads environment variables and creates `SapConfig` object directly
  - Maintains backward compatibility with existing `.env` file structure

## [0.1.26] - 2025-11-28

### Added
- **DataElementBuilderConfig search help and parameter support** – added support for search help and parameter configuration:
  - `searchHelp?: string` – search help name for data element
  - `searchHelpParameter?: string` – search help parameter name
  - `setGetParameter?: string` – Set/Get parameter ID for data element
  - These parameters are now properly passed through `DataElementBuilder.update()` to `UpdateDataElementParams`
  - Enables full configuration of search help and parameter settings when updating data elements

### Changed
- **DataElementBuilder.update()** – updated to include search help and parameter fields:
  - Now passes `search_help`, `search_help_parameter`, and `set_get_parameter` from config to `UpdateDataElementParams`
  - Ensures all data element properties including search help configuration are properly updated

## [0.1.25] - 2025-11-28

### Changed
- **DomainBuilder.update() workflow detection** – improved workflow detection logic:
  - `update()` method now correctly determines CREATE vs UPDATE workflow based on `this.state.createResult`
  - For UPDATE workflow: uses `updateDomain()` low-level function (for existing domains)
  - For CREATE workflow: uses `upload()` function (for filling newly created empty domains)
  - Ensures proper workflow selection when updating existing domains vs filling newly created domains

### Fixed
- **Domain update workflow** – fixed issue where `DomainBuilder.update()` incorrectly used CREATE workflow for existing domains:
  - `update()` now properly checks `this.state.createResult` to determine workflow
  - If `createResult` exists, uses CREATE workflow (upload to fill empty domain)
  - If `createResult` does not exist, uses UPDATE workflow (updateDomain for existing domain)
  - Prevents "Domain already exists" errors when updating existing domains

## [0.1.24] - 2025-11-27

### Added
- **BehaviorImplementationBuilderConfig.implementationCode** – added optional `implementationCode` parameter to `BehaviorImplementationBuilderConfig`:
  - Allows specifying custom code for implementations include (local handler class) when updating behavior implementation
  - Can be set via config during builder initialization or using `setImplementationCode()` method
  - If `implementationCode` is provided, it takes precedence over `sourceCode` for implementations include updates
  - `BehaviorImplementationBuilder.updateImplementations()` now uses `implementationCode` if available, otherwise falls back to default generated code
  - Enables full control over local handler class implementation code in behavior implementation classes

### Changed
- **CrudClient.updateBehaviorImplementation()** – updated to accept `implementationCode` parameter:
  - Method signature now includes optional `implementationCode` in config: `Pick<BehaviorImplementationBuilderConfig, 'className' | 'behaviorDefinition' | 'implementationCode'>`
  - When `implementationCode` is provided, it is used for updating implementations include instead of default generated code
  - Maintains backward compatibility: if `implementationCode` is not provided, default code is generated as before

### Fixed
- **BehaviorImplementationBuilder constructor** – fixed to properly initialize `implementationCode` from config:
  - Now correctly uses `config.implementationCode` if available, otherwise falls back to `config.sourceCode`
  - Ensures custom implementation code is properly set when provided via config

## [0.1.23] - 2025-11-27

### Added
- **Complete type exports for Behavior Definition operations** – added comprehensive type exports for behavior definition operations:
  - `BehaviorDefinitionValidationParams` – validation parameters structure (`objname`, `rootEntity`, `description`, `package`, `implementationType`)
  - `BehaviorDefinitionImplementationType` – type union for implementation types (`'Managed' | 'Unmanaged' | 'Abstract' | 'Projection'`)
  - `ValidationResult` – validation result structure (`severity`, `shortText`, `longText`)
  - `BehaviorDefinitionCreateParams` – creation parameters structure
  - `LockResult` – lock operation result with lock handle and transport information
  - `CheckReporter` – check reporter type union (`'bdefImplementationCheck' | 'abapCheckRun'`)
  - `CheckMessage` – check message structure (`uri`, `type`, `shortText`, `code`)
  - `CheckRunResult` – check run result structure with reporter, status, and messages
  - Enables consumers to import and use all types directly from `@mcp-abap-adt/adt-clients` for type-safe operations
  - Supports proper type checking when constructing parameters and parsing results for behavior definition operations
- **Complete type exports for Behavior Implementation operations** – added type exports for behavior implementation:
  - `CreateBehaviorImplementationParams` – creation parameters structure for behavior implementation classes
  - Enables type-safe creation of behavior implementation classes
- **Complete type exports for Metadata Extension operations** – added type exports for metadata extension:
  - `MetadataExtensionValidationParams` – validation parameters structure
  - `MetadataExtensionCreateParams` – creation parameters structure
  - Enables type-safe validation and creation of metadata extensions

## [0.1.22] - 2025-11-27

### Added
- **BehaviorDefinitionValidationParams export** – added `BehaviorDefinitionValidationParams` type export to main package index:
  - Enables consumers to import and use the validation parameters type directly from `@mcp-abap-adt/adt-clients`
  - Type-safe access to validation parameters structure (`objname`, `rootEntity`, `description`, `package`, `implementationType`)
  - Supports proper type checking when constructing validation parameters for behavior definition validation operations

## [0.1.21] - 2025-11-27

### Added
- **Integration tests for Behavior Definition, Behavior Implementation, and Metadata Extension**:
  - Added `BehaviorDefinitionBuilder.test.ts` – full workflow test for behavior definition operations
  - Added `BehaviorImplementationBuilder.test.ts` – full workflow test for behavior implementation class operations
  - Added `MetadataExtensionBuilder.test.ts` – full workflow test for metadata extension operations
  - All tests follow consistent pattern: validate → create → lock → update → unlock → activate → check → delete
  - Tests gracefully skip if objects already exist (validation returns HTTP 400)
  - Tests only attempt cleanup if object was successfully created during test run
  - Test configuration support in `test-config.yaml.template`:
    - `create_behavior_definition` section with required parameters (`bdef_name`, `root_entity`, `implementation_type`, `description`, `package_name`, `source_code`)
    - `create_behavior_implementation` section with required parameters (`class_name`, `behavior_definition`, `description`, `package_name`, `source_code`)
    - `create_metadata_extension` section with required parameters (`ext_name`, `target_entity`, `description`, `package_name`, `source_code`)

### Fixed
- **Metadata Extension check run support** – added `DDLX/EX` object type to `getObjectUri()` function in `utils/checkRun.ts`:
  - Metadata Extension objects now correctly resolve to `/sap/bc/adt/ddic/ddlx/sources/{name}` URI
  - `checkMetadataExtension()` now passes only object name to `runCheckRun()`, allowing `getObjectUri()` to construct the full URI
  - Fixes "Unsupported object type: DDLX/EX" error during check operations
- **Stateful session management in BehaviorDefinitionBuilder** – explicit session type management:
  - `lock()` method now explicitly calls `this.connection.setSessionType("stateful")` to enable stateful session
  - `unlock()` method now explicitly calls `this.connection.setSessionType("stateless")` to disable stateful session
  - Ensures lock handle is correctly maintained across lock → update → unlock operations
  - Fixes HTTP 423 "Resource is not locked (invalid lock handle)" errors
- **Validation error handling** – graceful handling of existing objects:
  - `validateBehaviorImplementationName()` now catches HTTP 400 errors and returns `error.response` instead of throwing
  - `validateMetadataExtension()` now catches HTTP 400 errors and returns `error.response` instead of throwing
  - Tests can now check `validationResponse?.status === 400` to detect existing objects and skip gracefully
  - Prevents test failures when objects already exist in shared development environments

### Changed
- **Test parameter validation** – stricter parameter requirements for safety:
  - `BehaviorDefinitionBuilder.test.ts` now validates all required parameters (`bdef_name`, `root_entity`, `source_code`, `package_name`, `implementation_type`, `description`) upfront
  - Tests skip with descriptive error message if any required parameter is missing
  - Prevents unsafe auto-generation of critical parameters in multi-developer environments
  - All parameters must be explicitly configured in `test-config.yaml`
- **Test cleanup logic** – improved cleanup safety:
  - `MetadataExtensionBuilder.test.ts` now uses `objectCreated` flag to track if object was created during test
  - Cleanup in `finally` block only executes if `objectCreated === true`
  - Prevents attempts to delete pre-existing objects that were not created by the test
  - `BehaviorImplementationBuilder.test.ts` and `MetadataExtensionBuilder.test.ts` skip cleanup if validation detects existing object

### Documentation
- **API Reference updated** – added Behavior Definition and Metadata Extension to supported object types:
  - Updated `README.md` – added Behavior Definitions (BDEF) and Metadata Extensions (DDLX) to supported object types table
  - Updated `docs/usage/CLIENT_API_REFERENCE.md` – added complete method documentation:
    - Read operations: `readBehaviorDefinition()`, `readMetadataExtension()`
    - Create operations: `createBehaviorDefinition()`, `createMetadataExtension()`
    - Lock/Unlock operations: `lockBehaviorDefinition()`, `unlockBehaviorDefinition()`, `lockMetadataExtension()`, `unlockMetadataExtension()`
    - Update operations: `updateBehaviorDefinition()`, `updateMetadataExtension()`
    - Activate operations: `activateBehaviorDefinition()`, `activateMetadataExtension()`
    - Delete operations: `deleteBehaviorDefinition()`, `deleteMetadataExtension()`
    - Check operations: `checkBehaviorDefinition()`, `checkMetadataExtension()`
    - Validation operations: `validateBehaviorDefinition()`, `validateMetadataExtension()`, `validateBehaviorImplementation()`
- **Test configuration template updated** – `test-config.yaml.template` now includes complete examples for all three new test types:
  - All required parameters documented with placeholders
  - Source code templates provided for each object type
  - Comments explain parameter usage and requirements

## [0.1.20] - 2025-11-27

### Changed
- **DataElement creation simplified** – removed `domainName` parameter and automatic parameter determination:
  - Removed `domainName` from `CreateDataElementParams`, `UpdateDataElementParams`, and `DataElementBuilderConfig` types
  - Removed `setDomainName()` method from `DataElementBuilder`
  - When `typeKind = 'domain'`, domain name must be passed via `dataType` parameter (domain name goes to `typeName` in XML)
  - For other `typeKind` values, `typeName` comes from `type_name` parameter
  - Removed automatic determination of `typeName`, `dataType`, `length`, and `decimals` based on `typeKind`
  - Removed automatic `getDomainInfo()` calls that fetched domain information
  - Functions now use only provided values directly - no automatic parameter inference
  - If incorrect values are provided, errors will come from SAP system, not from client-side logic

### Removed
- **DataElement `domainName` parameter** – removed from all interfaces and methods:
  - `CreateDataElementParams.domain_name` – removed
  - `UpdateDataElementParams.domain_name` – removed
  - `DataElementBuilderConfig.domainName` – removed
  - `DataElementBuilder.setDomainName()` – removed
  - `CrudClient.createDataElement()` no longer accepts `domainName` in config
  - `CrudClient.updateDataElement()` no longer accepts `domainName` in config

### Migration Guide
- **Before (0.1.19)**:
  ```typescript
  await client.createDataElement({
    dataElementName: 'Z_TEST_DE',
    packageName: 'ZLOCAL',
    typeKind: 'domain',
    domainName: 'Z_TEST_DOMAIN'  // ❌ Removed
  });
  ```

- **After (0.1.20)**:
  ```typescript
  await client.createDataElement({
    dataElementName: 'Z_TEST_DE',
    packageName: 'ZLOCAL',
    typeKind: 'domain',
    dataType: 'Z_TEST_DOMAIN'  // ✅ Domain name via dataType
  });
  ```

## [0.1.19] - 2025-11-26

### Added
- **Complete type exports** – all BuilderConfig and BuilderState types are now exported from main package:
  - All `*BuilderConfig` types (ClassBuilderConfig, ProgramBuilderConfig, InterfaceBuilderConfig, DataElementBuilderConfig, DomainBuilderConfig, StructureBuilderConfig, TableBuilderConfig, ViewBuilderConfig, FunctionGroupBuilderConfig, FunctionModuleBuilderConfig, ServiceDefinitionBuilderConfig, BehaviorDefinitionBuilderConfig, BehaviorImplementationBuilderConfig, MetadataExtensionBuilderConfig)
  - All corresponding `*BuilderState` types for each BuilderConfig
  - `ClassUnitTestDefinition` and `ClassUnitTestRunOptions` types used in CrudClient unit test methods
  - Enables consumers to import and use all types that are returned by client methods (e.g., `getClassReadResult(): ClassBuilderConfig`)
  - Type-safe access to configuration objects returned from read operations
  - Full TypeScript support for all client method return types

## [0.1.18] - 2025-11-26

### Added
- **BehaviorImplementationBuilder** – new Builder class for ABAP Behavior Implementation operations:
  - Extends `ClassBuilder` for full class lifecycle support
  - High-level method `createBehaviorImplementation()` – executes complete workflow:
    1. Creates class as regular class
    2. Locks class
    3. Updates main source with "FOR BEHAVIOR OF" clause
    4. Updates implementations include with default local handler class
    5. Unlocks class
    6. Activates class
  - Specific methods:
    - `updateMainSource()` – updates main source with "FOR BEHAVIOR OF" clause
    - `updateImplementations()` – updates implementations include with hardcoded default handler class code
    - `getBehaviorDefinition()` – returns behavior definition name
  - Automatic generation of default local handler class code based on behavior definition
  - Integration with `CrudClient`:
    - `createBehaviorImplementation()` – full workflow
    - `updateBehaviorImplementationMainSource()` – update main source
    - `updateBehaviorImplementation()` – update implementations include
    - `validateBehaviorImplementation()` – validate class name
    - `getBehaviorImplementationBuilderInstance()` – get builder for advanced operations
  - All standard class operations (lock, unlock, activate, check, read, delete) available through `ClassBuilder` inheritance
  - Integration tests in `src/__tests__/integration/behaviorImplementation/BehaviorImplementationBuilder.test.ts`
  - Test configuration support in `test-config.yaml`:
    - `create_behavior_implementation` section for workflow tests
- **ClassBuilder.update() enhancements** – added support for updating multiple class parts:
  - `update(sourceCode?, options?)` – now accepts optional `options` parameter:
    - `options.implementations` – update implementations include
    - `options.testClasses` – update test classes include
  - All parts can be updated using the same lock handle (no separate lock needed for test classes)
  - New function `updateClassImplementations()` in `core/class/update.ts` for updating implementations include
- **UnitTestBuilder inheritance** – now extends `ClassBuilder` for CDS unit test classes:
  - For `objectType='cds'`: full class lifecycle through `ClassBuilder` inheritance
  - For `objectType='class'`: test include operations only (standalone)
  - CDS unit test classes can use all `ClassBuilder` methods: `create()`, `lock()`, `update()`, `unlock()`, `activate()`, `delete()`

### Changed
- **ClassBuilder fields visibility** – changed private fields to `protected` to enable inheritance:
  - `connection`, `logger`, `config`, `sourceCode`, `lockHandle`, `testLockHandle`, `state` are now `protected`
  - Enables `BehaviorImplementationBuilder` and `UnitTestBuilder` to extend `ClassBuilder`
- **ClassBuilder.update() for test classes** – now uses same lock handle as main source:
  - Removed requirement for separate `lockTestClasses()` when updating test classes via `update()`
  - Test classes can be updated using the same `lockHandle` from `lock()`
- **BehaviorImplementationBuilder.updateImplementations()** – removed parameter, always uses hardcoded default implementation code
- **CrudClient.createBehaviorImplementation()** – removed `sourceCode` parameter requirement:
  - Implementation code is now automatically generated based on `behaviorDefinition`
  - No need to provide implementation code manually

### Fixed
- **Description length limitation** – applied 60-character limit to all description fields across all object types:
  - Added `limitDescription()` utility function in `utils/internalUtils.ts`
  - Applied to all `create()`, `update()`, and `validate()` functions
  - Ensures compliance with SAP ADT description field limitations

## [0.1.17] - 2025-11-26

### Added
- **ServiceDefinitionBuilder** – new Builder class for CDS Service Definition operations:
  - Full CRUD support: `create()`, `read()`, `update()`, `delete()`, `lock()`, `unlock()`, `activate()`, `check()`, `validate()`
  - Low-level functions in `core/serviceDefinition/` module:
    - `create()` – create service definition with package and description
    - `read()` – read service definition metadata
    - `readSource()` – read service definition source code
    - `lock()` / `unlock()` – lock/unlock for modification
    - `update()` – update service definition source code
    - `check()` – syntax check with support for active/inactive versions
    - `activate()` – activate service definition
    - `delete()` – delete service definition
    - `validation()` – validate service definition name
  - Fluent API with Promise chaining support
  - Integration with `CrudClient` and `ReadOnlyClient`:
    - `CrudClient.createServiceDefinition()`, `lockServiceDefinition()`, `unlockServiceDefinition()`, `updateServiceDefinition()`, `activateServiceDefinition()`, `checkServiceDefinition()`, `validateServiceDefinition()`, `deleteServiceDefinition()`
    - `ReadOnlyClient.readServiceDefinition()`
  - Integration tests in `src/__tests__/integration/serviceDefinition/ServiceDefinitionBuilder.test.ts`
  - Test configuration support in `test-config.yaml`:
    - `create_service_definition` section for workflow tests
    - `read_service_definition` section for read-only tests
    - `standard_objects.service_definitions` registry for standard object tests
- **Service Definition support in checkRun utilities** – added `service_definition` and `srvd/srv` object types to `getObjectUri()` function in `utils/checkRun.ts`

### Changed
- **CrudClient parameter handling** – improved default value handling for ServiceDefinitionBuilder:
  - `getServiceDefinitionBuilder()` now only includes explicitly provided parameters (no forced defaults)
  - `validateServiceDefinition()` explicitly sets description on builder before validation
  - Prevents unintended default values from being used when parameters are not provided
- **ReadOnlyClient parameter handling** – removed unnecessary `description: ''` default for `readServiceDefinition()`:
  - Service definition read operations don't require description parameter
  - Builder created with only required `serviceDefinitionName` parameter

### Fixed
- **ServiceDefinitionBuilder test configuration** – added proper test case handling:
  - Test skips gracefully if `create_service_definition` or `read_service_definition` sections are missing from YAML
  - Read test uses separate `read_service_definition` section instead of `create_service_definition`
  - Support for environment-specific parameters (`service_definition_name_cloud`, `service_definition_name_onprem`)

## [0.1.16] - 2025-11-26

### Changed
- **Integration tests refactored to use CrudClient** – all integration tests now use `CrudClient` instead of direct Builder instantiation:
  - `DomainBuilder.test.ts` – migrated to CrudClient for full workflow and read operations
  - `DataElementBuilder.test.ts` – migrated to CrudClient with proper `typeKind` parameter handling
  - `ClassBuilder.test.ts` – migrated to CrudClient including ABAP Unit test operations
  - `InterfaceBuilder.test.ts` – migrated to CrudClient for full workflow
  - `ProgramBuilder.test.ts` – migrated to CrudClient for full workflow
  - `StructureBuilder.test.ts` – migrated to CrudClient with proper `ddlCode` handling
  - `TableBuilder.test.ts` – migrated to CrudClient with proper `ddlCode` handling
  - `ViewBuilder.test.ts` – migrated to CrudClient for main workflow (CDS unit test workflow remains with direct builders)
  - `FunctionModuleBuilder.test.ts` – migrated to CrudClient with error handling for standard objects
  - `FunctionGroupBuilder.test.ts` – migrated to CrudClient for full workflow
  - `PackageBuilder.test.ts` – migrated to CrudClient with proper `softwareComponent` handling
  - Benefits: consistent API usage, better session management, simplified test code, easier maintenance
- **CrudClient session management improved** – `CrudClient` now reuses Builder instances for the same object to maintain session state:
  - Each object type (Domain, Class, DataElement, etc.) has its own Builder instance stored in `CrudClient` state
  - Builder instances are reused when operating on the same object name, ensuring `lockHandle` and session cookies are preserved
  - Prevents "User is currently editing" errors when chaining `lock()` → `update()` → `unlock()` operations
  - One `CrudClient` instance corresponds to one ADT session, maintaining consistency across operations
- **Builder return types updated** – non-state-changing methods now return results directly instead of `this`:
  - `validate()` methods now return `Promise<AxiosResponse>` instead of `Promise<this>`
  - `check()` methods now return `Promise<AxiosResponse>` instead of `Promise<this>`
  - `read()` methods now return `Promise<BuilderConfigUnion | string | undefined>` instead of `Promise<this>`
  - State-changing methods (`create()`, `lock()`, `update()`, `unlock()`, `activate()`, `delete()`) continue to return `Promise<this>` for chaining
  - This makes the API more concise and intuitive: `const result = await builder.validate()` instead of `await builder.validate(); const result = builder.getValidationResponse()`
- **IBuilder interface enhanced** – introduced `BuilderConfigUnion` type for unified `read()` return type:
  - `read()` method can now return various `*BuilderConfig` interfaces or source code strings
  - Enables type-safe access to parsed configuration from read operations
  - Supports use cases where read result is used for subsequent update operations

### Fixed
- **Parameter passing in CrudClient** – fixed parameter handling for various object types:
  - `ddlCode` now properly passed to `StructureBuilder` and `TableBuilder` via `setDdlCode()` method
  - `softwareComponent` now required and properly validated for `PackageBuilder.create()`
  - `typeKind` now required and properly passed for `DataElementBuilder.create()`
  - All `get*Builder()` methods in `CrudClient` now update builder config using setters when reusing instances
- **Package creation** – `softwareComponent` is now mandatory for package creation:
  - `PackageBuilder.create()` validates that `softwareComponent` is provided
  - Low-level `createPackage()` function throws error if `software_component` is missing
  - `CrudClient.createPackage()` requires `softwareComponent` in method signature
  - Default value removed – must be explicitly provided (typically `"ZLOCAL"` for local development)
- **DataElement creation** – `typeKind` is now mandatory for data element creation:
  - `CrudClient.createDataElement()` requires `typeKind` in method signature
  - Ensures proper type definition when creating data elements
- **Asynchronous activation handling** – added retry logic for `check()` operations after `activate()`:
  - Created `retryCheckAfterActivate()` helper function in `tests/test-helper.js`
  - Retries `check()` operation up to 5 times with 1-second delay when activation is still in progress
  - Handles "Error while importing object from the database" errors that occur during asynchronous activation
  - Applied to all integration tests that perform `check(active)` after `activate()`
- **Circular JSON references** – fixed serialization errors in `ClassBuilder.test.ts`:
  - ABAP Unit test status and result retrieval now extracts specific properties (`status`, `statusText`, `data`) from `AxiosResponse` before logging
  - Prevents "Converting circular structure to JSON" errors when stringifying `AxiosResponse` objects
- **Standard object read errors** – improved error handling in `FunctionModuleBuilder.test.ts`:
  - Catches HTTP 404, 500, and 403 errors when reading standard SAP function modules
  - Treats these errors as skips instead of test failures, logging warnings instead
  - Makes tests more resilient to environment-specific data unavailability
- **ViewBuilder test compilation** – fixed TypeScript compilation errors:
  - Added missing `TableBuilder` import
  - Fixed type annotations for Promise chain parameters
  - Updated `validate()` usage to handle `AxiosResponse` return type correctly

### Added
- **Retry helper for activation checks** – `retryCheckAfterActivate()` function in `tests/test-helper.js`:
  - Encapsulates retry logic for `check()` operations after object activation
  - Configurable max attempts (default: 5) and delay (default: 1000ms)
  - Supports custom logger and object name for better error messages
  - Used by all integration tests that need to wait for asynchronous activation to complete

### Documentation
- Updated architecture documentation to reflect CrudClient Builder reuse pattern
- Updated test documentation to reflect migration to CrudClient usage

## [0.1.15] - 2025-11-25

### Changed
- **Updated dependency**: Upgraded `@mcp-abap-adt/connection` from `^0.1.10` to `^0.1.11`
  - Benefits from improved JWT token refresh handling in connection layer
  - Enhanced error messages for expired JWT and refresh tokens
  - Improved CSRF token fetching with automatic JWT refresh support
  - Better error handling for authentication scenarios

### Documentation
- Updated documentation to reflect connection package upgrade and its benefits

## [0.1.14] - 2025-11-25

### Added
- **Configurable package creation**: `CrudClient.createPackage()` now accepts either the legacy transport-request string or a richer options object (`packageType`, `softwareComponent`, `transportLayer`, `transportRequest`, `applicationComponent`, `responsible`). This enables Cloud-specific inputs such as `software_component: "ZLOCAL"` with an empty transport layer. Both `PackageBuilder` and the MCP handlers pass the options through automatically.
- **UnitTestBuilder** – new Builder class for ABAP Unit test operations:
  - Supports both class unit tests (test includes) and CDS view unit tests (full class lifecycle)
  - Methods: `lockTestClasses()`, `updateTestClass()`, `unlockTestClasses()`, `activateTestClasses()`, `runForClass()`, `runForObject()`, `getStatus()`, `getResult()`, `deleteTestClass()`
  - Low-level functions separated into `unitTest/classTest.ts` and `unitTest/run.ts` modules
  - Integration test for CDS unit tests in `ViewBuilder.test.ts` demonstrates complete workflow: table creation → CDS view creation → unit test class creation → test execution → result retrieval

### Changed
- **Standardized validation error handling** – all Builders now handle HTTP 400 validation responses consistently:
  - `StructureBuilder.validate()` now stores HTTP 400 responses in `validationResponse` instead of throwing errors, allowing consumers to parse and interpret validation results
  - `InterfaceBuilder.validate()` now stores HTTP 400 responses in `validationResponse` instead of throwing errors, allowing consumers to parse and interpret validation results
  - `FunctionGroupBuilder.validate()` now stores HTTP 400 responses in `validationResponse` instead of throwing errors, allowing consumers to parse and interpret validation results
  - This aligns validation behavior with `TableBuilder` and `ViewBuilder`, ensuring consistent error handling across all Builders
  - Integration tests now properly handle validation responses by parsing them and throwing appropriate errors when objects already exist
- **Validation test assertions simplified** – all integration tests now use Jest `expect` for validation checks:
  - Replaced `checkValidationResult()` helper with direct `expect(validationResponse?.status).toBe(200)` assertions
  - Added error output before assertion: when validation fails (non-200 status), the actual SAP error message is logged via `console.error` before Jest assertion error
  - This provides better visibility into validation failures by showing the actual SAP response data (HTTP status and error details) before the Jest assertion error
  - Removed `checkValidationResult` helper function and all imports from test files
- **Test timeout configuration** – timeouts now configured via third parameter of `it()` instead of `jest.setTimeout()`:
  - Full workflow tests use `getTimeout('test')` (120 seconds)
  - CDS unit test uses `getTimeout('long')` (200 seconds)
  - Timeouts are read from `test-config.yaml` via `getTimeout()` helper function

### Fixed
- **Interface creation timing** – increased default delay after interface creation from 3000ms to 5000ms in test configuration to prevent 404 errors when locking interfaces immediately after creation
  - Updated `tests/test-config.yaml` and `tests/test-config.yaml.template` with `operation_delays.create: 5000` for `builder_interface` test case
- **FunctionGroup Kerberos error handling** – FunctionGroup creation now ignores "Kerberos library not loaded" errors (HTTP 400) when the error message contains this text
  - SAP sometimes returns HTTP 400 with "Kerberos library not loaded" but still creates the FunctionGroup object
  - The create operation now returns a mock successful response (status 201) when this specific error occurs, allowing workflows to continue
  - Added detailed system information logging for FunctionGroup creation when `DEBUG_ADT_TESTS=true` or `NODE_ENV=test`
- **Interface validation endpoint** – fixed Interface validation to use correct ADT endpoint `/sap/bc/adt/oo/validation/objectname` with `objtype=INTF/OI` and `packageName` query parameter
  - Aligns with Eclipse ADT's validation behavior
  - Previously used incorrect endpoint which caused "wrong input data for processing" errors
- **FunctionGroup validation** – added `packageName` parameter to FunctionGroup validation request
  - `packageName` is now included in both query parameters and XML payload when provided
  - Ensures validation works correctly for FunctionGroups with package context
- **Interface create status verification** – added explicit status code verification in `create.ts` to ensure only HTTP 201/200 responses are accepted
  - Throws descriptive error if create returns unexpected status code
  - Improves error visibility when interface creation fails silently
- **Test workflow fixes** – removed duplicate `lock()` calls from integration tests
  - Fixed tests in `ClassBuilder`, `DataElementBuilder`, `DomainBuilder`, `FunctionModuleBuilder`, `FunctionGroupBuilder`
  - Two consecutive locks are invalid in ADT and caused test failures
- **Safe error logging** – implemented `logErrorSafely()` utility function to prevent credential leakage in error logs
  - All Builder `create()` methods now use `logErrorSafely()` instead of directly logging AxiosError objects
  - Limits response data to 500 characters and excludes sensitive headers
  - Applied to all 14 Builders: Class, Interface, Program, View, Table, Structure, DataElement, Domain, FunctionGroup, FunctionModule, Package, Transport, BehaviorDefinition, MetadataExtension
- **Interface test improvements** – added operation delays after create, lock, update, and unlock operations in InterfaceBuilder test
  - Ensures SAP has time to commit operations before proceeding
  - Added `waitForInterfaceCreation()` helper with retry logic and detailed logging
  - Improved error messages when interface is not found after creation

### Changed
- **Error logging security** – all Builder error logging now uses `logErrorSafely()` to prevent exposing credentials in logs
  - Replaced direct `logger.error()` calls with `logErrorSafely()` in all Builder `create()` methods
  - Error details are logged without sensitive information (credentials, full response data)
  - Response data is limited to first 500 characters for readability

### Documentation
- Updated `docs/usage/CLIENT_API_REFERENCE.md` to describe the new `createPackage(name, superPackage, description, transportOrOptions?)` signature and the available option fields.

## [0.1.13] - 2025-11-24

### Added
- **Class test include helper** – new low-level function and Builder/CrudClient APIs to upload ABAP Unit test classes for existing classes:
  - Added `updateClassTestInclude()` low-level function (PUT `/includes/testclasses`) that accepts a lock handle and raw ABAP test class source.
  - `ClassBuilder` gained `setTestClassCode()` and `updateTestClasses()` helpers plus `getTestClassesResult()` to inspect the response.
  - `CrudClient` now exposes `updateClassTestIncludes()` and `getTestClassUpdateResult()` for automation scenarios that provision ABAP Unit tests alongside productive code.
  - Added ABAP Unit orchestration helpers (`startClassUnitTestRun`, `getClassUnitTestStatus`, `getClassUnitTestResult`) and corresponding CrudClient methods (`runClassUnitTests`, `getClassUnitTestRunStatus`, `getClassUnitTestRunResult`) with getters for run/status/result responses.
  - ClassBuilder integration test now supports optional test-class configuration from `tests/test-config.yaml` (auto uploads test class include and executes ABAP Unit run when configured).
  - `tests/test-config.yaml.template` updated with richer example class (parent/child data builders) and optional `test_class` block.
- **Dedicated test-class lifecycle methods**:
  - Added low-level helpers (`lockClassTestClasses`, `unlockClassTestClasses`) and ClassBuilder methods (`lockTestClasses`, `updateTestClasses`, `unlockTestClasses`, `activateTestClasses`) so test includes can be managed explicitly.
  - CrudClient now proxies these methods 1:1, exposing `lockTestClasses()`, `updateClassTestIncludes()`, `unlockTestClasses()`, `activateTestClasses()` plus getters for lock/activation results.

## [0.1.12] - 2025-11-23

### Changed
- **Type definitions consolidated** – all type definitions moved to centralized `types.ts` files per module:
  - Created `types.ts` in each core module (class, program, interface, domain, dataElement, structure, table, view, functionGroup, functionModule, package, transport, behaviorDefinition, metadataExtension, shared)
  - **Low-level function parameters** use `snake_case` naming (e.g., `class_name`, `package_name`, `transport_request`)
  - **Builder configuration** uses `camelCase` naming (e.g., `className`, `packageName`, `transportRequest`)
  - Moved all interface definitions from individual files (create.ts, delete.ts, update.ts, Builder.ts) to centralized `types.ts`
  - Updated all imports to reference `types.ts` instead of individual files
  - Simplified module exports: `export * from './types'` provides all type definitions
  - Improved type consistency and maintainability across the codebase
- **Reorganized internal Client utilities** – moved Client implementation utilities from `src/core/` to `src/utils/`:
  - Moved `managementOperations.ts` – internal implementations for activation and check operations used by CrudClient
  - Moved `readOperations.ts` – internal implementations for read operations used by ReadOnlyClient
  - These are internal utilities used only by Client classes and not exported through public API
  - `src/core/shared/` remains for operations exposed through SharedBuilder (getInactiveObjects, activateObjectsGroup, search, whereUsed, etc.)
  - Clarified separation: `src/utils/` for internal utilities, `src/core/shared/` for public shared operations

### Added
- **Documentation index** – created `docs/README.md` as central documentation hub:
  - Organized documentation by categories: Architecture, Usage Guides, Development
  - Added quick navigation to all documentation files
  - Included visual directory structure
  - Added key concepts overview (Client classes, Builder pattern, Type system, Session management)
  - Provided links to main package documentation and support resources

## [0.1.11] - 2025-11-23

### Changed
- **Reorganized internal utilities** – moved internal helper modules from `src/core/shared/` to `src/utils/`:
  - Moved `systemInfo.ts` – system information and cloud environment detection (used internally by Builders)
  - Moved `validation.ts` – object name validation utilities (used internally by Builders)
  - Moved `checkRun.ts` – syntax and consistency check utilities (used internally by Builders)
  - These utilities are internal implementation details and not exported through public API
  - `src/core/shared/` now contains only operations exposed through CrudClient/ReadOnlyClient
  - Updated all imports in Builders, tests, and core modules

## [0.1.10] - 2025-11-23

### Changed
- **Unified logger architecture** – all Builder tests now use three separate loggers:
  - **`connectionLogger`** (type: `ILogger`) – for connection package logs, created by `createConnectionLogger()`, controlled by `DEBUG_CONNECTORS`
  - **`builderLogger`** (type: `IAdtLogger`) – for Builder library code logs, created by `createBuilderLogger()`, controlled by `DEBUG_ADT_LIBS`
  - **`testsLogger`** (type: `IAdtLogger`) – for test execution logs, created by `createTestsLogger()`, controlled by `DEBUG_ADT_TESTS`
  - Removed manual logger implementations and debug flag variables (`debugE2EEnabled`, `debugConnectionEnabled`, `debugLibsEnabled`)
  - Updated all 12 Builder integration tests to use helper functions
  - Fixed logger usage: `testsLogger` for `logBuilderTest*()` functions, `builderLogger` for Builder constructors
- **IAdtLogger interface unified** – all Builders now use shared `IAdtLogger` interface instead of custom logger types:
  - Created `IAdtLogger` in `src/utils/logger.ts` with optional methods (debug, info, warn, error)
  - Updated all 14 Builders (Class, Interface, Program, View, Table, etc.) to use `IAdtLogger`
  - Removed custom `XxxBuilderLogger` type definitions
  - Exported `IAdtLogger` and `emptyLogger` from main index
- **Lock handle output improved** – all lock operations now log full handle instead of truncated:
  - Changed from `lockHandle.substring(0, 10) + '...'` to full `lockHandle`
  - Affects all 13 Builders with lock() method
  - Updated `unlock.ts` error messages to show full handle
  - Improves debugging and lock tracking
- **Debug flags granular system** – 5-tier debug flag architecture:
  - `DEBUG_CONNECTORS` – connection package logs (renamed from `DEBUG_TESTS`)
  - `DEBUG_ADT_LIBS` – Builder library and core function logs
  - `DEBUG_ADT_TESTS` – Builder test execution logs
  - `DEBUG_ADT_E2E_TESTS` – E2E integration test logs
  - `DEBUG_ADT_HELPER_TESTS` – test helper function logs
  - `DEBUG_ADT_TESTS=true` enables all ADT scopes for backward compatibility
- **Operation delays now configurable** – test delays moved from hardcoded to YAML configuration:
  - **Default delays increased**: Changed from 2 seconds to **3 seconds** for better reliability
  - **Global configuration**: Set delays for all tests in `test_settings.operation_delays` section
  - **Test-specific overrides**: Each test case can override delays via `params.operation_delays`
  - **Configurable operations**: `lock`, `unlock`, `update`, `create`, and `default`
  - Added `getOperationDelay(operation, testCase)` helper in `tests/test-helper.js`
  - Updated all 7 Builder integration tests to use configurable delays
  - Improved test reliability when running test suites (multiple tests together)
- **Sequential test execution enforced** – added `maxConcurrency: 1` to `jest.config.js`:
  - Ensures only 1 test suite runs at a time (previously only limited workers)
  - Prevents SAP object conflicts between concurrent tests
  - Combined with existing `maxWorkers: 1` for complete sequential execution

### Added
- **Logger helper functions** in `src/__tests__/helpers/testLogger.ts`:
  - `createConnectionLogger()` – creates logger for connection package
  - `createBuilderLogger()` – creates logger for Builder library code
  - `createTestsLogger()` – creates logger for Builder test execution
  - `createE2ETestsLogger()` – creates logger for E2E tests
  - All helpers respect corresponding DEBUG flags
- **Operation delays documentation** – comprehensive guide in `docs/usage/OPERATION_DELAYS.md`:
  - Configuration examples (global and test-specific)
  - Usage patterns for all operation types
  - Troubleshooting guide for common timing issues
  - Performance tuning recommendations
  - Complete API reference for `getOperationDelay()`
- **Debug logging documentation** – updated `docs/usage/DEBUG.md`:
  - Granular debug flag system explanation
  - Usage examples for each debug scope
  - Logger helper function documentation
  - Backward compatibility notes

### Documentation
- **Reorganized documentation structure** – moved files into categorical subfolders:
  - **`docs/architecture/`** – system design and architecture (ARCHITECTURE.md)
  - **`docs/usage/`** – user guides (DEBUG.md, OPERATION_DELAYS.md, OPERATION_DELAYS_SUMMARY.md, STATEFUL_SESSION_GUIDE.md)
  - **`docs/development/`** – developer guides (BUILDER_TEST_PATTERN.md, TEST_CONFIG_SCHEMA.md)
  - Removed old `docs/reference/` folder
- **Cleaned up obsolete scripts** – removed deprecated development scripts:
  - `fix-builder-tests.sh`
  - `scripts/add-delete-methods.js`
  - `scripts/add-delete-to-builders.sh`

### Fixed
- **Deletion XML format** – all delete operations now send proper empty `<del:transportNumber/>` tag when no transport request specified:
  - Affected modules: Structure, Domain, DataElement, Table, View, FunctionGroup, FunctionModule
  - Previously sent empty string which caused malformed XML
  - Now consistent with Class, Interface, Program, Package, BehaviorDefinition
- **Test cleanup pattern** – removed duplicate `delete()` calls in integration tests:
  - `delete()` remains in Promise chain as part of test workflow verification
  - `finally` blocks now only contain `forceUnlock()` for cleanup on test failure
  - Prevents double deletion attempts which could cause test failures
  - Affected tests: ClassBuilder, ProgramBuilder, FunctionGroupBuilder, DomainBuilder, FunctionModuleBuilder, StructureBuilder, DataElementBuilder, InterfaceBuilder

### Changed
- **Cloud-aware attributes** – `masterSystem` and `responsible` now only sent for cloud systems
  - Affects: Structure, Table, Package, View, Interface, DataElement create/update operations
  - Uses `getSystemInformation()` to detect cloud environment instead of `process.env`
- **Builder test pattern improved** – all 10 Builder tests now follow consistent pattern:
  - Pre-check: verify object doesn't exist (safety, non-destructive)
  - Test flow: includes cleanup via `.delete()` method after activation
  - No `afterEach` cleanup blocks (cleanup in test flow only)
- **PackageBuilder test enhanced** – full workflow with update verification:
  - Adds wait periods after create and update operations
  - Verifies description update with second read operation
  - Complete workflow: validate → create → read → lock → update → unlock → read → verify → delete
- **ReadOnlyClient refactored to state pattern** – all read methods now return `Promise<this>` for chaining
  - Added private `state` with `readResult` field
  - Added `getReadResult()` getter method
  - All read operations now store result in state instead of returning directly
  - Enables consistent chaining pattern: `await client.readProgram(name); const result = client.getReadResult();`
- **CrudClient state renamed** – `state` → `crudState` to avoid conflicts with ReadOnlyClient's private state
  - Both classes now have separate private state fields
  - No breaking changes to public API - all getters remain the same

### Added
- **Delete functionality** – complete delete support across all layers:
  - **All 11 Builders** now have `delete()` method, `getDeleteResult()` getter, and `deleteResult` in state
  - **CrudClient** gained 11 new delete methods:
    - `deleteClass()`, `deleteProgram()`, `deleteInterface()`
    - `deleteTable()`, `deleteStructure()`, `deleteDataElement()`
    - `deleteDomain()`, `deleteView()`, `deleteFunctionGroup()`
    - `deleteFunctionModule()` – requires both `functionModuleName` and `functionGroupName`
    - `deletePackage()` – requires `superPackage` parameter
  - Added `deleteResult` to CrudClientState and `getDeleteResult()` getter
  - Low-level delete functions in `core/*/delete.ts` now properly exposed through Builder pattern
- **CrudClient complete method coverage** – added 55 new methods for 8 object types:
  - **FunctionModule** (7 methods): create, lock, unlock, update, activate, check, validate
  - **FunctionGroup** (6 methods): create, lock, unlock, activate, check, validate
  - **DataElement** (7 methods): create, lock, unlock, update, activate, check, validate
  - **Domain** (7 methods): create, lock, unlock, update, activate, check, validate
  - **Structure** (7 methods): create, lock, unlock, update, activate, check, validate
  - **Table** (7 methods): create, lock, unlock, update, activate, check, validate
  - **View** (7 methods): create, lock, unlock, update, activate, check, validate
  - **Package** (6 methods): create, validate, lock, unlock, update, check
  - **Transport** (1 method): create
- All non-read Builder operations now accessible through CrudClient
- Total 87 CRUD methods across all object types (delete + previous methods)

## [0.1.5] - 2025-11-21

### Changed
- **Public API simplified** – removed `/core` exports completely
  - Only CrudClient and ReadOnlyClient are now exposed as public API
  - All functionality accessible through these two client classes only

### Added
- **CrudClient.activateObjectsGroup()** – batch activation of multiple objects
- **CrudClient.parseActivationResponse()** – parse activation results and extract messages

### Removed
- **src/core.ts** – removed internal exports file
- **package.json /core export** – no more internal API exposure

## [0.1.4] - 2025-11-21

### Added
- **CrudClient** – unified client for CRUD operations across all 12 object types
  - Method chaining pattern: all methods return `Promise<this>` for fluent workflows
  - State management: internal state stores results from create, lock, unlock, update, activate operations
  - State getters: `getCreateResult()`, `getLockHandle()`, `getUnlockResult()`, `getUpdateResult()`, `getActivateResult()`, `getCheckResult()`, `getValidationResult()`
  - Extends ReadOnlyClient for all read operations
  - Example: `await client.createProgram(...).lockProgram(...).updateProgram(...).unlockProgram(...).activateProgram(...)` then `client.getCreateResult()`

- **ReadOnlyClient** – simple client for read-only operations
  - 12 read methods covering all object types (readProgram, readClass, readInterface, etc.)
  - Each method internally creates Builder, calls read(), and returns result via getState()
  - Returns `Promise<AxiosResponse>` directly (no chaining needed)

- **Specialized clients** (existing clients, now documented)
  - `LockClient` – wraps lock/unlock for all supported object types, logs `[LOCK]` entries, and registers handles inside `.locks/active-locks.json`
  - `ValidationClient` – shared entry point for ADT name validation (classes, programs, domains, etc.) so handlers no longer import internal modules
  - `ManagementClient` – batch activation and syntax checking operations

### Changed
- **Module exports cleaned** – all 12 core modules (interface, class, dataElement, program, domain, functionGroup, functionModule, structure, table, view, package, transport) now only export:
  - Builder classes (e.g., `ProgramBuilder`, `ClassBuilder`)
  - Type definitions
  - Low-level functions (create, upload, lock, unlock, update, etc.) are now PRIVATE to module folders and NOT exported
  
- **Client classes removed** – `InterfaceClient`, `ClassClient`, `ProgramClient` removed from public API
  - Replaced by unified `CrudClient` which provides the same functionality with better API design
  - Migration path: use `CrudClient` instead of object-specific clients

- **TableBuilder.update()** now calls a refactored `updateTable()` that requires the existing lock handle and session ID. This removes the duplicate LOCK/UNLOCK sequence that previously caused EU510 "currently editing" errors even when the table did not exist.

- **README** completely rewritten to document the new Client architecture:
  - Added "Architecture" section explaining three-layer API (Builders, Clients, Specialized)
  - Added "API Reference" section with CrudClient and ReadOnlyClient method signatures
  - Added "Migration Guide" section with breaking changes and before/after examples
  - Updated "Quick Start" to show CrudClient, ReadOnlyClient, and Builder usage patterns

### Fixed
- **Test imports** – FunctionModuleBuilder tests now use `FunctionGroupBuilder` instead of removed `createFunctionGroup()` function
- Workflow tests for tables now register locks through `onLock` + `LockClient`, ensuring clean unlock/cleanup after each run
- `updateTable()` no longer spawns a second stateful session; the existing ADT session (and cookies) are reused end-to-end

### Breaking Changes
- **Low-level function exports removed** – functions like `createProgram()`, `lockClass()`, `updateInterface()` are no longer exported from module index files
  - **Migration**: Use Builders directly (`new ProgramBuilder(...)`) or use `CrudClient` for simpler API
  - Example: `import { createProgram }` → `import { ProgramBuilder }` or `import { CrudClient }`

- **Object-specific client classes removed** – `InterfaceClient`, `ClassClient`, `ProgramClient` removed from exports
  - **Migration**: Use `CrudClient` which provides unified API for all object types
  - Example: `new InterfaceClient(connection)` → `new CrudClient(connection)`
