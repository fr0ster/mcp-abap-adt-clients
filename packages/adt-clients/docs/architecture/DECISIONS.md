# Decisions, and why

Every entry here is a choice that could reasonably have gone the other way. The
point is not the choice — it is the reasoning and the evidence, so that whoever
meets the question next can tell a decision from an accident, and can reopen one
without re-deriving it from scratch.

**Adding an entry.** One per decision, in the shape used below, and it starts
from the **problem** — the thing that was actually hit, not the principle it
illustrates. Then what was decided, what it was decided *against*, why, and what
would change it. An entry that cannot name what would overturn it is a
preference, not a decision; an entry that cannot name the problem is a rule
somebody invented.

**This file replaces committed run logs and probe captures.** Those used to be
landed under `docs/evidence/` and kept. They should not be: a log is the raw
material a decision is made from, and once the decision is written the log is a
large file nobody reads, carrying whatever the run happened to print. What is
worth keeping is what/how/why — and the log itself stays in git history for
anyone who wants to check the distillation.

**Superseding.** Do not delete an entry. Mark it superseded and link to the one
that replaces it: the history of a reversed decision is the most useful part of
it.

The **contract's** decisions — what belongs in a type, what a capability atom
may state — live in `@mcp-abap-adt/interfaces`, in its own `DECISIONS.md`.
Entries here are about this implementation.

---

## 1. A method the factory cannot return is not API

**Problem.** `getProfiler()` is typed `IProfiler`. Four methods on the concrete
`Profiler` class — `latestTraceId()`, `listTraceIds()`,
`listTraceFilesResponse()`, `listTraceFiles()` — were not in that contract, so
no consumer could call them. One had a caller inside this package; three had
none. Meanwhile the gap they appeared to fill (getting the newest trace) was
reported as unmet, because for anyone outside it was.

**Decided.** Removed, in 15.0.0. A capability reaches consumers through the
contract the factory returns, or it does not exist.

**Against.** Keeping them as a documented "advanced" surface reachable by
casting to the concrete class, or widening `IProfiler` to include them.

**Why.** An unreachable method is worse than a missing one: it reads as coverage
in the class, so nobody writes the thing that is actually needed. It also
invites the cast, and a cast in a test is a test reaching past the contract it
exists to check — `ProgramExecutor.test.ts` had exactly that, with a comment
explaining that the contract "does not carry `latestTraceId()` yet".

**What would change it.** A consumer need that the contract cannot express. Then
the answer is to widen the contract, not to re-add a method beside it.

---

## 2. A removal ships with a replacement a consumer can import

**Problem.** The migration published for decision 1 was `list()` reduced with
`compareRecordedAt`. That function existed and `src/index.ts` did not re-export
it, so the documented migration would not have compiled. The gate meant to catch
this passed, because it matched documented names against every identifier
anywhere under `src`.

**Decided.** `compareRecordedAt` is public since 15.0.0, and `check:docs`
measures each documented import against the surface of the package it is
imported *from* — this package against what `src/index.ts` reaches through its
barrels, each dependency against its own `types` entry.

**Against.** Telling consumers to write the comparison themselves, and treating
the doc gate as a linter rather than a proof.

**Why.** Comparing `recordedAt` as text is wrong across UTC offsets — `09:00:00Z`
is later than `10:00:00+02:00` and sorts lower — so "write it yourself" hands
every consumer the same subtle bug. And a gate that reports nothing is
indistinguishable from a gate that finds nothing: this one had two holes at once
(pooled packages, and `import type` unread) and still printed success.

**What would change it.** Nothing about the rule. The gate's strictness would
change if a documented snippet legitimately needed an internal path — it can,
via a relative import, which is measured against the loose set on purpose.

**Since 23.0.0** `compareRecordedAt` is exported by `@mcp-abap-adt/adt-strategies`
rather than here, beside the profiler readings it orders (decision 15). The rule
held: the removal shipped with the replacement a consumer imports.

---

## 3. A checker reads code with a parser, not with a pattern

**Problem.** The doc gate read imports with a regular expression, and review
found three holes in it in a row: `import type { … }` unread, a specifier in
double quotes unread, and — before those — names measured against a pooled set
of packages. Every one of them made a line **invisible** rather than
mis-parsed, and an invisible import is a passing one. A fourth was waiting in
any import wrapped across lines. The same regex had been copied into the
`docsImportsResolve` unit test, so both had the same blind spots.

**Decided.** No part of the gate reads code with a pattern. Fences come from a
Markdown parser (`markdown-it`), each block from the TypeScript parser, and what
a module exports comes from the TypeScript **type checker** — which answers that
question, rather than describing what the text looks like. One reader,
`scripts/doc-imports.js`, is shared by the gate and the test.

The export side was the last to go, and it went before review asked: it was
still matching `export …` lines while the sibling test had used the checker all
along, so the same gate held its two halves to different standards. The cost is
runtime — about four seconds against instant — which for a lint step is the
cheaper half of the trade.

**Against.** Widening the pattern once more — cheaper on the day, and it would
have been the third such widening.

**Why.** Quoting, line breaks, `type` modifiers, aliases and import-looking text
inside comments are decided questions for a parser and open ones for a pattern.
The failure mode is what makes it worth the change: a pattern that does not
match reports success, so each hole cost a review round to find and left the
gate's claim untrue in the meantime.

**The lesson had to be learned three times.** The first fix moved the *imports*
to a parser and left the *fences* matched by hand, one line above — so `~~~typescript`
and ```` ```ts title="example" ```` still never reached it. Valid CommonMark,
invisible to the gate, found by the next review. Replacing one hand-rolled
matcher with a parser is not the decision; leaving none is.

Then the *exports* were still a pattern, one function below. Each fix removed
the matcher it was looking at and left the next one standing.

**And the principle outran the code.** This entry said "a pattern that does not
match reports success" while the gate itself printed unmeasurable imports as a
footnote and exited `0` — the same thing by another route. An import the gate
cannot check now fails it. Writing the rule down is not applying it.

**What would change it.** A document format neither parser can read. Nothing in
Markdown is.

---

## 4. Unmeasured behaviour is stated as unmeasured

**Problem.** `delete(traceId)` was added against a measured `DELETE` that
answers `200`. What a **missing** id answers was never measured.

**Decided.** The signature is `Promise<void>`, which describes the resolved
value and says nothing about failure; a `404` rejects like any transport error,
and the CHANGELOG and the reference both say the case is unmeasured, so a caller
that must tolerate it has to catch.

**Against.** Swallowing `404` to make deletion idempotent — the shape most
delete APIs take.

**Why.** Idempotence here would be a guess dressed as a guarantee. HTTP's
idempotence is about server state, not about the status a second call returns,
so "DELETE is idempotent" does not license us to invent the response. One
request on an on-prem system settles it; until then the honest contract is the
one that does not claim.

**What would change it.** That one request.

---

## 5. Assertions are the proof; a run log is not

**Problem.** The integration test for `delete()` polls the feed until the id is
gone, and its verdict lines are missing from the run log — a passing test whose
own evidence is invisible. Two plausible explanations were tested and **both
were wrong**: `process.stdout.write` followed by `process.exit()` loses nothing
on this platform, to a pipe or a file, at 1 MB; and a jest suite writing 2000
lines at the end of its last test kept them all.

**Decided.** No logging machinery was added. The mechanism is recorded where the
test is, and the test's assertion stands as the proof.

**Against.** Making the helper write synchronously to fd 1, or writing a verdict
file per run.

**Why.** The RFC run showed what actually happens: the line survives but lands
*after* jest's `Ran all test suites` summary. Progress written straight to
stdout from a jest worker reaches the parent through an asynchronous relay that
`forceExit: true` does not wait for — a race the last test loses. A fix built on
either of the two disproved theories would have added machinery that changes
nothing. And a green test already proves the loop ran: `stillListed` starts
`true`, so the assertion could not pass otherwise.

**What would change it.** Dropping `forceExit`, which needs the open handles
after a SAP run dealt with first.

**Since the move to node:test (49.0.0).** `forceExit` is gone with Jest: every
test file runs in a process of its own and ends when it ends, and its report
reaches the runner through its stdout, which the test loggers and the progress
lines therefore no longer write to (they write to stderr; on Node 22 a line
written to a test file's stdout breaks its report, measured). The history above
stays: it is what the suite was decided on while Jest ran it.

---

## 6. Only what a run makes is a run's to delete

**Problem.** The delete test needs a trace. The suite already resolves one —
possibly discovered from the feed rather than produced by this run — and these
tests run against systems other people are using.

**Decided.** Deletion is scoped to `traceIdFromThisRun`, set only by the
profiled run, never to the discovered id. When the run produced nothing, the
test skips.

**Against.** Reusing the id the reading tests already resolved, and — in the
executor suites — sweeping at teardown everything that appeared since the run
started, which would have collected the retry path's untracked first trace along
with any stranger's.

**Why.** On a shared system the newest trace in the feed belongs to whoever
profiled last. Taking it away mid-analysis is a test damaging someone's work to
assert something about itself.

**What would change it.** Nothing. It costs one variable.

---

## 7. A concrete system never stands in for a value

**Problem.** `buildDumpIdPrefix` documented itself with a real hostname and a
real SID, and two unit tests asserted the resulting string — one specific
machine named as sample data, in a public repository. The same host reached
committed run logs, because `globalSetup` prints the URL it checked.

**Decided.** Placeholders (`HOSTNAME`, `SID`) in code and tests. Run logs are
not kept in the tree at all — see the note at the top of this file.

**Against.** Keeping the real values because they came from a real run and
therefore "document reality".

**Why.** Nothing in the assertion depended on the host being real: the function
concatenates four arguments, and a placeholder shows that better, because it
names what the argument is for instead of where somebody once ran it.

**Deliberately not covered.** The ~35 comments reading "Measured <date>:
…" stay. Those are not identifiers the code uses; they are the provenance of a
measured fact, and stripping them would leave assertions about SAP with no
record of where the answer came from.

**What would change it.** A decision that provenance must go too — a different
question, and one this entry does not settle.

---

## 8. The save runs outside the lock session, and cleanup runs back inside it

**Problem.** A message class created inside one ABAP session cannot then be
locked by that session: `LOCK_MSG` answers `403 "user is currently editing"`.
Over HTTP nobody noticed, because our create is sent stateless and the roll area
— with the lock in it — is torn down when the request returns. Over RFC one
conversation is one session for its whole life, which is the entire reason RFC
is here, so the lock is still held when the next step asks for it.

**Decided.** The PUT that saves a message is sent `stateless`, the way Eclipse
sends it: the handle authorises the write, so the write does not need the
session that holds the handle. Cleanup switches back to `stateful`
**unconditionally** before releasing anything.

**Against.** Tearing the RFC session down on `setSessionType('stateless')`,
which would defeat the transport rather than fix the bug — lock handles have to
survive on SAP_BASIS 7.40, and that survival is what RFC is for.

**Why.** An Eclipse capture shows locks on one stateful session marked `enqueue`
and every GET and the PUT on separate stateless ones. We have one connection, so
we cannot reproduce that shape — but we can keep the *save* off the lock session,
which is the half that matters.

The unconditional switch back is the part worth stating. The failure path is
reached from every step, and answering "did we get far enough to have switched?"
is what produced the bug: an unlock sent stateless never reaches the session
holding the handles, the `catch` around it swallows the refusal, and the lock
stays on the object with nothing said. `cleanupSessionMode.test.ts` asserts the
mode **at the moment each unlock is sent**, because asserting that unlock was
called would have passed before the fix.

**What would change it.** A connection that can hold two sessions. Then the
locks get their own and none of this is needed.

---

## 9. A test that cleans up badly is worse than one that fails

**Problem.** A package lifecycle suite reported green on runs where it did
nothing: finding a leftover object from the previous run, it deleted it in
`ensureObjectReady` and returned early — running neither create nor update. The
run that *had* failed left the object behind, so the next run skipped and passed,
and the two alternated. Reading the verdict showed a flake; reading the steps
showed a defect that reproduces every time.

**Decided.** A cleanup that fails after a passing test body makes the test red,
and says which object was left. A cleanup that fails after an already-failing
test is logged at ERROR, not raised — the first failure is the one worth
reporting.

**Against.** Logging the cleanup failure at WARN and returning green, which is
what hid this.

**Why.** The object left behind is not a tidiness problem; it changes what the
*next* run does. A suite that silently becomes a no-op is indistinguishable, in
CI, from one that verified everything — the same shape as decision 3's
invisible-import and decision 5's missing log lines, in a third place.

**What would change it.** Nothing. A leftover object has to be visible where it
is created, because that is the only place that knows it is a leftover.

---

## 10. A factory's return type is a contract, so the compiler checks the handler

**Superseded in 38.0.0 by [decision 17](#17-a-contract-lives-where-it-is-accepted-a-factory-answers-its-class):**
a factory answers its class, and the contract is the consumer's.

**Problem.** `AdtClient` has 38 factories. Thirty-six return interfaces; two
returned the implementation — `getRequest(): AdtRequest` and
`getUtils(): AdtUtils`. A class as a return type asserts nothing: it satisfies
itself by definition, so the factory compiles whatever the class happens to be
on any given day.

**Decided.** The declared return is a contract. `getRequest(): IAdtRequest` as of
this release; `getUtils()` waits for `AdtUtils`' 35 methods to be decomposed into
atoms, because one interface with 35 members would satisfy the letter of this and
miss the point.

**Against.** Leaving it, on the grounds that the class *is* the contract in
practice and a consumer can read it.

**Why — measured, because the first reason given for this was wrong.** Remove
`list()` from `AdtRequest` and compare:

| return type | what fails |
|---|---|
| `AdtRequest` | `AdtRequest.ts:168` and an `override` in `AdtRequestLegacy` — two errors **inside the transport module**, none at the factory |
| `IAdtRequest` | `AdtClient.ts: Property 'list' is missing in type 'AdtRequest' but required in type 'IAdtRequest'` |

With the class, the removal is caught only by whatever happens to *call* the
method. Had no internal caller existed, `list()` could have disappeared with a
green build while every consumer lost it. With the contract, the class must
satisfy it **at the point it is handed out**, or the package does not build.

That is the whole of it: the contract makes "does this handler still offer what
it offered" a question the compiler asks, rather than one that depends on
somebody having written a call.

Two further consequences, real but not what decided it: a consumer can
**substitute** their own handler where the type names a contract, and can
**compose** it with their own types. Neither is possible against a class.

**The reason that was wrong, kept because it read plausibly.** The first draft
argued that `src/__tests__/unit/capabilities/` was blind to the two concrete
returns — "a comparison between a thing and itself". It is not. Planting a
capability the handler does not have makes that guard fail *identically* whether
the factory returns the class or the contract:

```
shape.ts: Type 'true' is not assignable to type
          '"transport.activatable — claimed but not offered"'
```

Its check is structural, and a class satisfies an atom the same way an interface
does. A guard reporting "36 of 38 verified" invites the assumption that the other
two are unchecked; the assumption deserved more scrutiny than the guard did.

**How to catch it.** A factory whose declared return is not an `I`-prefixed name.

**What would change it.** Nothing for the returns themselves. The *shape* stays
open: a set of atoms used by one handler is spelled at the getter and earns a
name when a second handler wants the same set.

**What this cannot reach, and why.** `AdtClientLegacy.getRequest()` declares the
same `IAdtRequest` while its handler refuses `create`, `update`, `delete` and
`listNodes` at runtime, and serves a `list` that rejects `configUri`. That is the
shape 12.0.0 removed everywhere else, and it survives here for a reason the type
system enforces:

```
Property 'getRequest' in type 'AdtClientLegacy' is not assignable
to the same property in base type 'AdtClient'
```

An override's return must be assignable to the base's, and offering *less* is the
one direction the language refuses. `AdtClientLegacy extends AdtClient` while
this handler is not a behavioural subtype — so the contract cannot be narrowed
where it is wrong.

A narrower contract was written and then thrown away rather than published,
because nothing could return it: an interface no factory can hand out is decision
11's mistake in another costume. Fixing this means changing the inheritance, not
the types, and that is tracked in #109 rather than smuggled into a release about
something else.

**Superseded by the exception in decision 11.** The legacy client keeps
inheriting and keeps declaring `IAdtRequest`; an operation the old system has no
endpoint for is answered as a refusal through that contract, which is a normal
answer a caller of `IAdtRequest` handles on a modern system too.

---

## 11. Moving to contracts means giving up inheritance, not renaming it

**Problem.** `AdtClientLegacy extends AdtClient`, and `AdtRequestLegacy extends
AdtRequest`. Both were written for implementation reuse, and both make a handler
that offers *less* pass as one that offers more. Decision 10 hit the wall this
builds: the legacy transport handler refuses four of seven methods, and its
factory cannot say so, because an override's return must be assignable to the
base's and offering less is the one direction the language refuses.

The inheritance is what made the mismatch type-check for years. Replacing the
declared class with a contract made the lie visible; it cannot make it go away.

**Decided.** Implementations do not extend implementations. A legacy client is
not a subclass of a modern one; it is a separate implementation of whatever
contract it actually satisfies, reusing code by **delegation** where reuse is
worth having.

Interfaces compose only where the contract genuinely needs it — where two
handlers share a set of members that means the same thing in both. Not to make
two types line up, and not to satisfy the compiler.

**Against.** Keeping `extends` for the code it saves and describing the
difference in comments — which is exactly what this repository has been doing,
and what decision 10 had to write down instead of fixing.

**Why.** Inheritance answers "is this the same kind of thing" with "yes" and
then makes the answer unfalsifiable: the subclass inherits every promise whether
or not it can keep it. Two clients that serve different endpoints, refuse
different operations and are chosen at runtime by a discovery probe are not the
same kind of thing. They implement overlapping contracts, which is a different
statement and one the compiler can check.

A composition written to please the type system is the same mistake in the other
direction: `IAdtRequest extends IAdtRequestReadOnly` would be reasonable if two
handlers wanted that set, and noise if the second handler is hypothetical — see
decision 11 in the contract package, which is about exactly that.

**What it commits us to.** ~~`AdtClientLegacy` stops extending `AdtClient`~~ —
withdrawn, see *The exception: legacy endpoints* below. What remains is
`createAdtClient()` returning a concrete `AdtClient`, and `getUtils()` returning
`AdtUtils`. Tracked in #109.

**The inventory, counted rather than guessed** — and the first count was wrong,
which is why it is here rather than in prose. 27 `extends` between classes under
`src/`, and they are not one thing:

| kind | count | verdict |
|---|---|---|
| `*Legacy extends *` — the same object on an old system's endpoints | 11 | **the exception** — see below |
| the `Unsupported*Error` hierarchy | 9 | not contracts; an error hierarchy is what `Error` is for |
| `AdtLocal* extends AdtClassMemberBase` | 4 | four members of the same kind sharing a base — the one case where "is this the same kind of thing" is genuinely yes |
| `AdtRuntimeClientExperimental extends AdtRuntimeClient {}` | 1 | an empty body: a rename wearing a class |
| `AdtService extends AdtServiceBinding {}` | 1 | the same, and already deprecated |
| `AdtContentTypesModern extends AdtContentTypesBase` | 1 | to re-examine: a table of values, not a handler |

So the rule is not "no `extends`". It is: **no implementation inherits promises
it cannot keep.** Two empty-bodied subclasses exist only to give a second name to
one thing, and four class members share a base because they are the same kind of
thing — neither is the failure this decision names.

**How to catch it.** A subclass that overrides a method to refuse what the base
performs. Every `*Legacy` in the table does that, which is why they are the list
and the error classes are not.

Also: an interface that exists so an `extends` clause compiles.

**Where this does not reach, said plainly because I nearly got it wrong.** This
is about *implementations* inheriting implementations. It is not a rule against
`extends` between interfaces.

A composite contract is extension where extension is needed: `IAdtCrud extends
IAdtCreatable, IAdtReadable, IAdtModifiable` names a set several handlers share,
and `IAdtRequest extends IAdtCrud` names the transport handler's contract —
`IAdtCrud` plus the two methods nothing else has. Neither invents a member,
neither exists to make a type line up, and dissolving them would leave every
getter spelling the same intersection by hand.

The line is what the extension is *for*: composing a contract someone needs, or
making a subclass pass as something it is not. The counted inventory of the
contract package — 85 heritage relations, 23 of them between capability
contracts — was read from the syntax tree after three greps gave three different
wrong answers, including one that reported zero capability extensions because the
`extends` sat on its own line. A rule about types is worth stating only on
numbers a parser produced.

**What would change it.** A pair of implementations that genuinely are the same
kind of thing, differing only in a value. There is none here: every pair found so
far differs in what it refuses.

---

### The exception: legacy endpoints

Decided 2026-10-01, by the owner: there is no rule without an exception, and
`*Legacy` is it.

A legacy implementation is not a different kind of object. It is the same object
on a system where some endpoints were different — `/sap/bc/cts/` instead of
`/sap/bc/adt/cts/`, an older content type, a request that did not exist yet. So
it extends the modern implementation and overrides **only** what the old system
answers differently: the workaround, not a rewrite. Re-implementing every legacy
class beside its modern one by delegation would duplicate the shared code to fix
a difference that lives in a handful of endpoints.

**Why it does not break substitution.** Since decision 15 an operation the old
system has no endpoint for does not throw; it answers a refusal through the same
contract (`origin: 'refusal'`, as `AdtRequestLegacy` does for `create`,
`update`, `delete`). A caller holding `IAdtRequest` already handles a refusal —
a modern system refuses for authorization, for a lock, for a missing transport.
So the legacy handler can stand where the modern one is expected, and keeps the
same declared contract. Narrowing the contract per system is not wanted: the
consumer would have to branch on the system kind to call the same factory.

**The limits of the exception.**

- An override changes the endpoint or the payload; it does not change what the
  member means.
- What the old system cannot do is answered as a refusal through the contract,
  never thrown and never answered as success.
- It covers `*Legacy` and their clients (`AdtClientLegacy`, `AdtExecutorLegacy`).
  It is not a licence for implementation inheritance anywhere else; the rest of
  this decision stands.

**The client follows the same rule as its handlers** (decided 2026-10-01). An
object type the old system lacks entirely — `getDomain()`, `getTable()` and
eleven more — is still handed out: the factory returns a handler of the modern
contract whose every member answers a refusal (`origin: 'refusal'`,
`UNSUPPORTED_OPERATION`) without a request. The legacy client says what it
cannot do; it does not crash the caller, and it does not send a request only to
let SAP say the endpoint is missing.

Until then these factories threw `Error` before any request, so a caller of
`AdtClient` handed the legacy client crashed where the modern one returned a
handler — the one place the substitution above did not hold.

**Where it lives now (37.4.0, the owner's decision).** The exception stands, and
its classes moved: the `*Legacy` classes and their clients are the package
`@mcp-abap-adt/adt-clients-legacy` (`packages/adt-clients-legacy`), which
`extends` this package's classes and only overrides. This package holds no legacy
class and no legacy word (`legacyStaysInLegacyClasses.test.ts`); the legacy
package's own rule (`legacyClassesOnlyOverride.test.ts`) holds the limits above.
The system type is declared by the consumer — it constructs `AdtClientLegacy` —
and `createAdtClient()` / `createAdtExecutor()` detect nothing.

---

### The boundary: contract surface, not every hierarchy

This decision is about the **contract surface** — a class a factory hands out as a
contract, where inheritance produced a member the class carries and refuses.
`AdtRequestLegacy extends AdtRequest` had every method of its parent and refused
four, and the compiler was content for years.

It does not reach internal implementations nobody substitutes across that
boundary. A default strategy that a descendant refines for one object type is not
a contract anybody holds; it is how this package is built inside, and inheriting
there promises nothing to a consumer that could be broken.

Recorded because the rule was applied too widely once, to argue against a
hierarchy of strategies — where it does not belong.

## 12. A method's result is named by a contract, not by `IAdtResponse`

The rule lives in `@mcp-abap-adt/interfaces`, decision 13. It is here because the
code it judges is here.

**Decided.** It does not matter what concrete type a method returns, as long as
it satisfies the contract the caller was promised. `Promise<T>` is a promise
about `T`; `T` is what the consumer holds, so `T` is a contract.
`Promise<IAdtResponse>` is not one — it names the transport envelope, which every
method could name.

**Where we stand.** `AdtUtils` has 31 public methods. **Eight** resolve to a
shape — `search`, `getWhereUsedList`, `getPackageContentsList`,
`getPackageHierarchy`, `getInactiveObjects` and the three list readers.
**Twenty-three** resolve to the envelope.

**Against.** Closing the twenty-three by inventing result types. Two parsers
exist for them, so twenty-one shapes would be guesses, and a guessed shape is
indistinguishable to a consumer from a measured one.

**Why it is not cosmetic.** A consumer decides what to do next from the type it
was handed. When that type is the envelope, the decision is made by reading our
implementation instead — the coupling decision 10 removed at the factory,
surviving one level down at every method.

**How each one closes.** Measured, or handed to the consumer's own parser, which
the implementation must satisfy. Which of the two is the same question decision 5
of the contract package answers for parsing: small and stable, measure it; large
or system-dependent, let the consumer read it.

**How to catch it.** `Promise<IAdtResponse>` on a public method. Correct only
where the answer really is the envelope, and that should be said at the method.

## The two criteria, because they decide the work rather than describe it

**A contract names an essence, not a method.** It differs from a concrete class
by saying *how to work with the thing*, and two methods return the **same**
contract when their results mean the same. This is already how the package works:
`IAdtObjectHit` serves `search`, `getWhereUsedList`, `getPackageContentsList` and
`getPackageHierarchy` through types that extend it — one essence, four methods.

Without this the rule reads as "write a result type per method", which is the
envelope's mistake with the sign reversed: instead of everything meaning one
thing, nothing would mean the same as anything.

**Whether two things are one contract is settled by substitution.**
Implementations of one contract are interchangeable — a caller holding it can be
handed either and carry on. Where the logic forbids putting one in the other's
place, they implement different contracts, **however identical their members**.

TypeScript does not answer this. Structural typing is about shape and silent
about meaning, and this repository has the proof: `AdtRequestLegacy` has every
method `AdtRequest` has, by inheritance, and refuses four of them. The compiler
was content for years — decision 11 is what that cost.

The same test decides grouping. Six of the open members were about to be gathered
as "object metadata" because they all return metadata-ish XML; whether a
transaction's metadata can stand where a type's is expected is a question
substitution asks and member-matching does not.

**The envelope's real reach.** `IAdtResponse<T = any>` defaults its body to
`any`, and the generic is not used: **1121** bare uses here against **5** that
name a type. Every method sharing that return shares one type, so a consumer
cannot tell one answer from another — apples and oranges in one container. In the
contract package the same count is 180 against 4, and only **one** of those 180
is in `connection/`, where an envelope belongs.

**What would change it.** Nothing. The twenty-three close one at a time, and
`getUtils()` cannot hand out contracts worth the name until they do — #109.

## 13. A refusal is raised once, at the edge, and goes back whole

**The problem, measured.** ADT answers some refusals with a 2xx and an
`<exc:exception>` document. The transport is right to admit it — the request did
come back — so nothing threw and every layer above stored the body as a result.
With a connection answering 200 and "Object ZNOPE is locked by user XYZ" to
everything:

| call | `state.errors` was | the caller was told |
|---|---|---|
| `getClass().create()` | 0 | the class was created |
| `getClass().delete()` | 0 | the class was deleted |
| `getClass().activate()` | 0 | the class was activated |
| `getDomain().create()` | 0 | the domain was created |
| `getClass().read()` | 0 | it was read |
| `getClass().update()` | threw | "Class may be locked by another user" |

Five of seven reported success, three of them writes. `delete()` issued its
second request after the first had already been refused. The two that threw
invented their own reason and never showed the caller `XYZ`.

**The status code is the channel; the response is the result.** A 2xx says the
request reached the server and came back. What the server decided is in the body,
and nothing in this library was reading it.

**Decided.** The check is installed once, where a connection enters the library —
`AdtClient`, `AdtRuntimeClient`, `AdtExecutor`, `AdtUtils`. Not at the 466 call
sites, and not at the 241 places that assign a response into a state: a rule
applied in 241 places has 241 chances to be forgotten, and the next member
written would be the 242nd.

`AdtExceptionDocumentError` carries the server's message, the document
**verbatim**, the ADT type and namespace, the response, and **the request that
produced it** — a chain has several calls, and "object is locked" means a
different thing depending on which asked. It is exported from the package root
and `./core`, because a consumer who cannot name it cannot tell a refusal from
any other failure.

**Against.** Putting the refusal into `state.errors` and returning normally,
which would keep existing callers compiling. Rejected: `state.errors` is what a
caller reads to decide, and a full one after a chain that carried on regardless
is a worse lie than a throw. The behaviour change is the point.

**How it is installed matters.** It replaces `makeAdtRequest` and calls what it
captured — the same shape `installAcceptNegotiation` already uses, so the two
compose in either order. A `Proxy` was tried first and recursed: accept
negotiation keys a `WeakMap` by the connection object, and a proxy is not its
target. A test asserts one request per call so that cannot come back.

**How to catch it.** A parser that answers empty for a document it could not
read. A `catch` that discards. Any path where a 2xx body is stored without being
looked at.

**What would change it.** The direction in decision 19 of
`@mcp-abap-adt/interfaces`: strategies for what to do with a result and with an
error. Three of its questions are answered and they bind here — **without a
strategy a refusal still throws**, so the safe path stays the default; a strategy
receives the refusal **whole**, so completeness is never the consumer's to lose
by accident; and strategies arrive as **one options object**, because hanging a
second signature on each member was tried across 23 of them and reverted.

## 14. What a member answers with, and the seam to what has not moved

**The change.** `getUtils()` hands out contracts, and each of its 22
asynchronous members answers `IAdtResponse` — a result or a failure, never both
and never neither. Decisions 17-19 in `@mcp-abap-adt/interfaces` are the design;
this records what implementing it cost here and the two choices that were local.

**A failure comes back rather than flying past.** `ok` is what makes handling
compulsory: `answer.getResult()` does not compile until the caller has asked
which half they hold. An exception is invisible to the type system — nothing
makes a caller catch one, nothing tells them it exists — and the caller who never
learns a failure path exists is who this is for.

**The default strategies ship in `src/utils/adtResponse.ts`.** The error strategy
recognises three origins, and they are not decoration: reauthenticate, ask the
server something else, or fix a parser are three different days of work, and
"something went wrong" makes a caller guess which.

**A consumer's own parser is outside that classification**, and this is the local
decision worth stating. `answering()` catches what the library's work raised;
`answeringWith()` keeps the caller's strategy outside the `try`, so an exception
from the parser they passed to `search(criteria, parse)` surfaces as itself. The
first version ran the parser inside, and the fallback in `recogniseFailure` calls
an unrecognised error a connection failure — so a bug in their code told them to
reauthenticate. A test caught nothing, because it asserted the error survived in
`cause` and never read `origin`.

**`orThrow()` is the seam, and it is deliberately ugly.** The per-type handlers
still return state objects and throw; the low-level helpers still pass a wire
response around. Those call sites cannot read `getError()` without becoming a
different design halfway, so they unwrap and raise. Every use is a place that has
not migrated — eleven files today — which makes the remaining work countable
instead of invisible. When a caller migrates, the fix is to delete the call.

**Against.** Migrating everything at once. Rejected: the per-type handlers are 28
object types with chains of six calls each, and a release that moves them
together is one nobody can review. Decision 19 says member by member, and the
seam is what makes that honest rather than a promise.

**How to catch a regression.** A `getUtils()` member whose return type is not
`Promise<IAdtResponse<...>>`. An `orThrow` added rather than removed. A catch
that turns a consumer's exception into an `IAdtError`.

**What would change it.** The handlers migrating, at which point `orThrow`
disappears and this decision is about the whole library rather than one class.

## 15. The library interprets nothing: readings and verdicts are strategies, given by the caller

**Problem.** 19.0.0 took the verdicts out of the defaults, and an audit before
23.0.0 found the same decision still being taken inside members, where the
caller could not see it. Ten members judged SAP's answer on their own — seven
fell back from the caller's `analyse` to a reading of their own
(`options?.analyse ?? packageDeletionRefusal`), three applied one with no way to
replace it. Five util slots and every transport, version, abapGit, ATC,
profiler and feed default were parses rather than the document. `list()` read
the saved transport searches and chose one; `getRepo` listed every repository
and filtered; `updateMetadata` on a message class read the class and patched a
field into it. A unit-test handler remembered its last run id and replayed a
remembered answer under a synthetic id on legacy systems. And the throws said
things about SAP: "Failed to obtain lock handle" for a `200` without one, a
`404`/`406` on a versions resource thrown as `UNSUPPORTED_OPERATION`, creates and
unlocks that rewrapped a refusal in a new `Error` and dropped the response.

The cost was measured, not argued. Issue #172: the deletion reading took
`del:message` as one element, fast-xml-parser gives an array for two, and a
service-binding check answering a `W` and an `E` came back as "0 strong and 0
weak external references" — SAP's reason replaced by counts, an `E` missed. The
abapGit parser read the key `000001` as the number `1`, which is the key
`unlink` is addressed by. Accept negotiation kept its corrections in module
globals, so a header learned on one system was sent to another. Each was a
reading nobody had asked for, applied where nobody could replace it.

**Decided.**

1. **The library ships only the document and nothing.** Every result set's
   default slot is `rawDocument` or `nothing`. The single reading an
   implementation owns is `lockHandleOf`, because the contract fixes `lock`'s
   answer as the handle that `update` and `unlock` must be given.
2. **Every interpretation is a strategy in `@mcp-abap-adt/adt-strategies`** —
   the readings (`transportTree`, `objectVersions`, `unitTestRunId`,
   `abapGitRepos`, `utilSearchHits`, the ATC, profiler and feed shapes) and the
   verdicts (`analyseDeletion`, `analysePublication`, `analyseUnitTestStart`,
   `analyseCdsTestDoubles`, `analyseMessageClassMessage(msgno)`,
   `analyseUnsupportedStatus(statuses, what)`), each tested against the recorded
   answer it was derived from.
3. **The result strategy is given at construction, the error strategy with every
   call** — decision 36 in `@mcp-abap-adt/interfaces`, which put
   `IAdtAnalyseOptions` on every member that answers an `IAdtResponse`. A
   consumer does not change what shape it wants between `create` and `read` of
   the same object; it does change what counts as a failure between a delete it
   expects to succeed and one it is probing.
4. **The throw boundary is the cause.** A failure caused by SAP's answer comes
   back through the strategy, with the response — never thrown, never rewrapped.
   A member throws only for a cause inside the library: an argument the caller
   left out, found before any request is built, or a defect. A reading that
   throws surfaces as itself.
5. **One member, one request** — decision 37 there. A member that needs a value
   from an earlier answer takes it as an argument: `list({ configUri })` from
   `searchConfigurations`, `unlink({ repositoryId })` and `getErrorLog(logLink)`
   from `listRepos`, `getStatus(runId)` from the run. Nothing is remembered
   between calls — which is also why the runtime and executor factories build a
   fresh implementation per call instead of caching the first caller's.

The one exception stands: `AdtMessageClassMessage`'s write, where a message is a
row inside its class's document.

> **Superseded in 48.0.0** by C7 of fr0ster/mcp-abap-adt-clients#304, the
> owner's decision: the exception is gone. A message is four members
> (`lockMessage`, `lockClassForMessage`, `update`, `unlockMessages`), one
> request each, and the chain is the caller's recipe
> ([MIGRATION-48](../usage/MIGRATION-48.md#a-message-class-message-is-four-members)).

**Against.**

- *Keep the readings as defaults and let a consumer override them.* It is what
  18.x–22.x did for results, and the audit is the argument against it: a default
  reading is a decision nobody sees until it is wrong, and #172 was wrong for
  every consumer at once. An override protects only the consumer who already
  knows the default is there.
- *Keep the verdicts as fallbacks* (`analyse ?? ours`). Rejected for the same
  reason, and because a fallback cannot be switched off: passing nothing still
  applied it. `src/__tests__/unit/onlyCorpusStrategiesShip.test.ts` now fails on
  any `analyse ??` under `src/`.
- *Throw for "SAP did not give me what I need"* (no lock handle, no run id). The
  cause is SAP's answer, and the throw reached the caller as a connection
  failure with that answer gone — pointing them at their network over a document
  they could have read. `''` and the response are more information, not less.
- *Ship the strategies inside `adt-clients`.* A consumer who needs none of them
  would install them anyway, and they would move at this package's release rate
  instead of at the rate evidence arrives. A separate package also keeps the line
  checkable: nothing under `src/` reads a verdict.

**How to catch a regression.** A result set whose default slot is anything but
`rawDocument`, `nothing` or `wireItself`. An `analyse ??` (the guard above). A
`throw` whose message describes what SAP answered. A member that makes two
requests, or reads a field it did not receive as an argument. A factory that
caches.

**What would change it.** A reading whose answer is fixed by the contract rather
than chosen by the consumer — as `lock`'s is — would belong to the
implementation, the way `lockHandleOf` does. And if the contract ever typed a
member's result as a specific shape rather than a strategy's output, that reading
would come back with it; the fix would be in the contract, decided there first.

## 16. `systeminformation` answers three ways, and only a `404` is absent

**Problem.** `getSystemInformation` answered `null` for a `404`, a `405`, a
`501` and for a `2xx` whose body it could not read, and `isCloudEnvironment`
read that `null` as on-premise. A logon page a proxy answered with `200` was a
system without the endpoint. The MCP server stopped using the helper and read
the endpoint itself, with its status, because its rules need the cases apart: on
premise a `404` falls back to the configured values; on ABAP Cloud a `404` is
an error; a malformed answer is an error everywhere.

**Decided.** It answers an `IAdtResponse` through the same composition as every
member: `{ present: true, info }`, `{ present: false }` for a `404`, else a
failure, with `options.analyse` seeing the library's verdict and the response.
Changed in place, marked BREAKING; no second function beside a deprecated one.

**Against.** A new function with the old one `@deprecated`. Nothing under `src/`
carries `@deprecated`, every behaviour change of this kind has shipped as a
breaking major with a migration note (23.0.0 changed this same helper's throws
that way), and decision 2 asks only that a removal ship with its replacement —
here the replacement is the same import. Keeping the old reading alive would
keep the `null` that made the defect.

**Why only `404`.** It is the status the server's reader takes as absent and
the one seen for this endpoint on premise. `405` and `501` came from the probe
helper shared with `isModernAdtSystem`, not from a measurement of this endpoint;
a caller who wants them read as absent clears them with `analyse`.

**What would change it.** A system measured answering this endpoint's absence
with another status.

---

## 17. A contract lives where it is accepted: a factory answers its class

**Problem.** Since decision 10 each factory answered a composition of atoms
declared in this package (`IClassContract<R>` and 34 siblings), and the result
sets a factory accepts (`IClassResults`, …) were declared here too. A contract
declared by the implementation is not the consumer's: mcp-abap-adt, which takes
a client and calls part of it, could only type itself against this package's
class or its compositions, and a consumer that wanted its own implementation had
to satisfy a type written for this one. A composition here beside the one a
consumer writes is the same contract twice. The compositions also drifted from
the classes: `IUtilsContract` was documented as narrower than `AdtUtils` long
after it was not, and `IMessageClassMessageContract` left out the
`IAdtMetadataReadable` the class implements.

**Decided.** Every contract lives in the package that accepts it as a
parameter. The result-set contracts and `IServiceBindingPublicationConfig` are
accepted by this package's factories, so they live in `@mcp-abap-adt/interfaces-adt`
(20.2.0). The client is accepted by the consumer, so the consumer composes the
client contract it needs from interfaces-adt's atoms, result-set contracts and
config types. This package declares no composition: each factory answers its
own class (`getClass(): AdtClass<ResultValuesOf<typeof classDocuments>>`, `getClass<R …>(results: R): AdtClass<ResultValuesOf<R>>` — since 41.0.0 a class is typed by the values its slots answer), and the values — the
`<x>Documents` defaults, `rawDocument`, `nothing` — stay here.

**Against.** Moving the compositions into interfaces-adt. The contract package
would then hold a client contract nobody accepts there, and a consumer that
calls three members of a class would still be handed a type naming twelve atoms;
the consumer's contract is the one that says what it calls.

**Why the compiler still checks the handler.** Decision 10 was about a method
removed from a class with a green build. Each class `implements` the atoms it
offers, so a removed member fails at the class's declaration;
`src/__tests__/unit/capabilities/shape.ts` compares what each factory answers
with the manifest in both directions; `factoryReturnsCoverClass.ts` refuses a
public method of `AdtUtils`, `AdtFeatureToggle` or `AdtServiceBinding` that no
interfaces-adt atom declares, since no consumer contract could reach it; and
`consumerContract.test.ts` proves that a contract composed from interfaces-adt
alone accepts `AdtClient` and a hand-written object. The consumer's compiler
checks, where it takes the client, that the implementation satisfies its
contract.

**What it costs.** The class's members are what a consumer reads: one generic
signature where an atom declares two (with and without `analyse`), and the
members a composition hid (`AdtMessageClassMessage.readMetadata`).

**What would change it.** A consumer that accepts the client and cannot express
its contract from interfaces-adt alone.


---

## 18. The ADT type tables decide what a client serves, per declared variant

**Problem.** Until 37.x the library knew its type codes from maps of its own: a
hand-written address switch, the friendly-name aliases of where-used, the
metadata Accept map, the legacy refusal maps. They disagreed with each other
and with the systems: `FUNC`, `STRU/DS`, `TTYP/DF` and lower-case spellings
were accepted that no release lists, a code could be sent to a release whose
ADT does not serve it, and nothing said which release a client was for.

**Decided.** `@mcp-abap-adt/interfaces-adt` declares, per release variant, the
APIs the library offers, their codes and the operations each performs
(`ADT_TYPES_ONPREM`, `ADT_TYPES_CLOUD`, `ADT_TYPES_BASIS_740`), and this
package is typed by them. A client is fixed to a variant the consumer declares
(`AdtClient<V>`, `AdtClientOnPrem`, `AdtClientCloud`; `AdtClientLegacy` is
`AdtClient<'basis740'>`); a factory or member the variant's table lacks is a
compile error, not a request. Every code taken or answered is a code of the
tables (`AdtTypeCode` or a subset); an address is built from the tables; an
API with a parent takes it by type. A code read from an answer is looked up
once (`IAdtAnsweredObject`: `type` or `unknownType`). `getUtils()`' generic
reads keep exactly the codes whose request they sent before, so no request
this library never sent becomes possible through them.

**Against.** Detecting the release at run time. A probe is a request the
consumer did not ask for, it can fail for reasons that say nothing about the
release, and it moves a compile-time fact to run time.

**Why it stays true.** The conformance check holds each table to what its
release answers (`typestructure`, `discovery`, per sample `urimapper` and
metadata), in CI against the recorded answers and live on demand; a known
divergence is data with its reason (`recorded.ts`). The literal scan
(`typeCodeLiterals.test.ts`) fails a code literal the compiler does not type
by the tables, and a comment or string naming a code no table holds.

**What it costs.** A consumer names its variant, and a code from outside the
type system (a tool argument, a file) is checked once where it enters, against
the tables.

**What would change it.** A release whose answers the tables cannot describe
as a variant, or one ADT answer that serves a code differently per system of
the same release.

## 19. A metadata document is changed by the library's patch, which the caller calls

**Problem.** Since 19.0.0 an update writes the whole document and nothing is
read on the caller's behalf, so a caller changing one field of a domain, a data
element, a table type, a function group, a package or a message class patched
the XML itself. Every caller did it by first match: the first `doma:length`
(the type length only because of document order), the first
`adtcore:description` (a package reference's, when the root of a fresh object
carries none). The library's own tests did the same through a regex helper, and
the server carried a second copy of it.

**Decided.** `@mcp-abap-adt/adt-clients` exports a pure function per type,
`patch<Type>Document(document, changes)`: the document the caller read, the
fields the caller names, typed per type; the answer is that document with
exactly those changes, or a refusal (`not-a-document`, `not-this-type`,
`element-missing`) and no document. An element is found by its path from the
root and an attribute on the root, added when the read lacks it; every other
byte comes back as read, because the change is a splice, not a rebuild. No
regular expression and no parse-and-rebuild: a linear scanner in plain string
code locates and splices. An update stays three calls: `readMetadata`, the
patch, `updateMetadata`. The description is passed as given; SAP's answer to
one over its limit — a refusal for five of the types, the first 60 characters
stored for a message class — reaches the caller as SAP sent it.

**Against.** A member that reads, patches and writes. That is the step decision
15 removed — `updateMetadata` on a message class read the class and patched a
field into it — and it does not come back: it is two requests behind one
member, a read the caller did not ask for, and a document the caller never saw
written. A patch the caller calls by name is none of those; it sends no
request and decides nothing about SAP's answer.

**Why it stays true.** `noRegexInDocumentPatches.test.ts` refuses a regex in
the patches and the scanner; the unit tests run each rule on SAP's recorded
documents of both releases (`corpus/adt/documents/`) and each was shown to go
red under its mutation; the six types' live suites patch through the shipped
functions and read back what SAP stored. No first-match patcher is left in the
repository.

**What it costs.** A field SAP adds to a document is reached only once its path
is added to the type's patch; until then the caller patches that one field
itself.

**What would change it.** A system whose documents use other prefixes or
another nesting for the same fields: the patch refuses them `element-missing`
rather than writing elsewhere, and the path table grows a variant.

## 20. An activation sends the activation alone; a settings change is the caller's three calls

**Decided 2026-11-28, for 49.0.0** (C7, the owner's rule: one member, one
endpoint, one request; the owner approved the split).

**Problem.** Two kinds of member still sent two requests. Every activation
member read `GET /sap/bc/adt/activation/inactiveobjects` after a checklist
that does not state its outcome (fr0ster/mcp-abap-adt#351, #360) and handed it
to `analyse`; `AdtTableSettings.patchMetadata` read the working area and PUT
the whole document (interfaces-adt decision 51).

**Decided.**

- An activation member sends `POST /sap/bc/adt/activation` alone and calls
  `analyse` with the verdict and the answer. When the answer leaves the
  outcome to the inactive list — `readUnstatedActivation` of adt-strategies,
  the predicate `readActivationRefusal` decides by — the caller reads it with
  `getInactiveObjects` and hands it to `analyseActivation` as
  `context.activation`, with the uris the activation named
  (`activationNamesItsUris.test.ts` pins them per member).
  `answeringActivation`, the exchange and this package's copy of the
  activation reading are gone: the client reads nothing of an activation's
  answer.
- `patchMetadata` is gone. A settings change is `readMetadata` under the
  lock, the pure `patchTableSettings(read, changes, variant)` — decision 19's kind of
  patch, over the typed read of adt-strategies' strict readings rather than
  the XML — and `updateMetadata` with the read's ETag as `ifMatch`
  (interfaces-adt decision 53). The handler's `variant` option went with it.

**Against.** Keeping either as a named exception: refused by the rule, as the
message class message's was in 48.0.0.

**Why it stays true.** `behaviour.test.ts` asserts exactly one request for
every member of the capability manifest; `activationOneRequest.test.ts` runs
every activation member against a silent and an unstated checklist (red on
48.0.0); `activationEquivalence.test.ts` runs the caller's recipe
(`helpers/activationJudged.ts`) against 48.0.0's verdicts on every recorded
answer; `patch.test.ts` counts the three calls one by one;
`consumerSequencesStayOut.test.ts` keeps `answeringActivation` from returning
as an export.

**What it costs.** Every consumer that judged an activation by the list
composes the two calls itself (mcp-abap-adt's follow-up), and every consumer
of `patchMetadata` the three.

**What would change it.** For the settings, decision 53's condition: SAP
accepting a partial settings document. For the activation, an answer that
states its outcome on every system.
