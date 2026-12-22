# What ADT actually answers

This is evidence, not advice. Every row below is a recorded exchange — request,
status, headers and body — captured from a running system and kept as a file, so
that a consumer choosing a failure strategy chooses from measurements rather than
from this package's opinion.

The recordings live in this repository under [`corpus/adt/answers/`](../../corpus/adt/answers): one
`.json` per step carrying the request and the response metadata, beside a
`.body.xml` or `.body.txt` with the payload as it arrived (an XML body laid
out one element per line, only the whitespace between tags changed). Case names say what
each demonstrates — `refusal-check-nonexistent-object`,
`refusal-validation-name-taken-ddl`, and so on.

Collect them with `npm run corpus:capture`, which drives this package's own
public surface and records each raw exchange above the layer that adds
credentials. The same corpus is kept in the consumer repository as well — see
[`corpus/README.md`](../../corpus/README.md) for why both copies exist.

**Why this document exists.** `@mcp-abap-adt/adt-clients` ships no error
strategy. That is not modesty: it is the only defensible position once these
answers are laid side by side, because no single rule reads them all correctly.

## A refusal is usually not a status

Ten recorded refusals arrive inside a **2xx**. The status says the conversation
succeeded, which it did — the server understood the question and answered it. The
answer is "no".

| what was refused | status | how the "no" is written |
|---|---|---|
| activation of a class with a syntax error | 200 | `<chkl:messages>` with `<msg type="E">` |
| a check of a class that does not exist | 200 | `<chkrun:checkReport chkrun:status="notProcessed">` |
| a check of source with a syntax error | 200 | `<chkrun:checkMessage>` entries |
| deleting a class held by another session | 200 | `<del:deletionResult>` with `del:isDeleted="false"` |
| a deletion check on that class | 200 | `<del:checkResponse>` with `del:isDeletable="false"` |
| validating a DDL name already taken | 200 | `<asx:abap>` with `<SEVERITY>ERROR</SEVERITY>` |
| validating a function group name already taken | 200 | the same `asx:abap` shape |
| a node structure for a package that is not there | 200 | **an empty body** |

Seven recorded refusals arrive as a status instead:

| what was refused | status | body |
|---|---|---|
| locking a class another session holds | 403 | `<exc:exception>` |
| reading the source of a class that does not exist | 404 | `<exc:exception>` |
| reading a package that does not exist | 404 | `<exc:exception>` |
| writing without a valid lock handle | 423 | `<exc:exception>` |
| validating a class name already taken | 400 | `<exc:exception type="InvalidClifName">` |
| validating a domain name already taken | 400 | `<exc:exception>` |
| validating a table name already taken | 400 | `<exc:exception>` |

## The same question, two different answers

Read the last rows of both tables together.

**"Is this name already taken?"** is one question, asked of one endpoint family,
and the server answers it two ways depending on the object type:

| type | status | shape |
|---|---|---|
| class | 400 | `exc:exception`, `InvalidClifName` |
| domain | 400 | `exc:exception` |
| table | 400 | `exc:exception` |
| DDL source | **200** | `asx:abap`, `SEVERITY` = `ERROR` |
| function group | **200** | `asx:abap`, `SEVERITY` = `ERROR` |

A strategy that treats a non-2xx as the failure gets three of these right and
misses two — silently, reporting a taken name as available. A strategy that reads
`SEVERITY` gets those two and has nothing to read in the other three. Neither is
wrong; they are answers to different systems' habits, and which you need depends
on which types you touch.

**This is why the failure strategy is a parameter of the call.** It is not a
configuration knob that was left open for flexibility's sake.

## Two answers that are indistinguishable

Worth knowing before writing any rule of your own.

**An activation that had nothing to do and one that did nothing.** Both HTTP
200, both `chkl:messages` with `activationExecuted="false"` and no message:

| asked to activate | answer | still inactive after |
|---|---|---|
| a class that is already active (S/4HANA 2025, ABAP cloud) | `activationExecuted="false"`, no `msg` | nothing |
| a function group's reference alone, `preauditRequested=false` (S/4HANA 2025) | `activationExecuted="false"`, no `msg` | the group and its main program |

Only the inactive list read after the answer separates them
(`activation-reactivate-active-s4-2025`, `activation-group-alone-s4-2025`).
A checklist with no `activationExecuted` and warnings alone is the same kind
of answer: SAP_BASIS 7.52 gave it for a program it activated
(fr0ster/mcp-abap-adt#360, from the report; no recording here), and SAP sets
the attribute only once its activation run starts. Onprem 816 and cloud
answer that activation `activationExecuted="true"` with the warning.
Beside them, an activation may answer `ioc:inactiveObjects` and activate
nothing (`activation-preaudit-still-inactive-751`,
`activation-group-alone-s4-2025` 01), or an empty body and activate
(`activation-sync-activated-751`, `activation-class-basis-740` 01). The
verdicts `analyseActivation` takes from them are in
[`ERRATA.md`](ERRATA.md).

**A clean check and a check of something absent.** Both HTTP 200, both with zero
messages. Only `chkrun:status` differs:

| asked about | `chkrun:status` | `chkrun:statusText` | messages |
|---|---|---|---|
| a class that exists and compiles | `processed` | `Object … has been checked` | 0 |
| a class that does not exist | `notProcessed` | `Resource CLASS … does not exist.` | 0 |

Count messages and these are the same answer. `src/__tests__/integration/shared/checkRun.test.ts`
asserts the distinction.

**An empty package and a package that is not there.** `/repository/nodestructure`
answers `200` with an empty body for both. The status cannot separate them and
there is no document to read. `/sap/bc/adt/packages/{name}` can: it answers `404`
for a name that was never created and `200` with a document for one that exists
and is empty.

## What this package does with all of it

Nothing, and deliberately.

- **No error strategy ships.** `nothingIsARefusal` is the only one here, and it
  finds none: every exchange that produced an answer comes back as a success
  carrying it. A request that never completed is still a failure — there is no
  answer to read.
- **The reading is injected**, once, at construction. Since 23.0.0 every
  shipped default hands back the document as it arrived — or nothing, where ADT
  answers nothing — because a document is the one shape that loses nothing.
- **The verdict is injected** per call, through `analyse`, because whether an
  answer is a failure depends on what you were doing when you asked. No member
  supplies one of its own when you pass none; until 23.0.0 ten did.

Build both from the corpus above, against the types and the system you actually
use. Reading this package's source will tell you what it does; it will not tell
you what your server says.

**If you have no opinion yet**, this repository's tests have one, in
`src/__tests__/helpers/readings/` (test code, not published): one failure strategy per
document form above, each derived from the refusal it came from *and* the
success it has to be told apart from (their own tests left with the strategies
package; the suites that use them still read `corpus/adt/`). It also holds the result readings this
package used to apply on its own — the transport tree, the version feed, search
hits, a unit-test run id, the ATC, profiler, feed and abapGit readings — for a
caller who asks for those shapes rather than the document.

## See also

- [`MIGRATION-23.md`](MIGRATION-23.md) — the readings and verdicts that moved
  to `@mcp-abap-adt/adt-strategies` in 23.0.0
- [`MIGRATION-19.md`](MIGRATION-19.md) — what moved to the consumer in 19.0.0
- [`ERRATA.md`](ERRATA.md) — what SAP ADT answers that a caller would misread
- [`../../examples`](../../examples) — the sequences, written out
