# Running the tests

Every test here talks to a real SAP system. A full run is about **27 minutes** and
1388 tests across 176 files; there are no mocks to make it faster.

Every command on this page runs in `packages/adt-clients`. At the repository
root, `npm test` runs only the unit suites of every package and needs no system.

## The entry points

The tests run on node:test, through `tools/run-tests.mjs`: each npm script builds
the test tree (`.test-build/`, compiled from `src/`) and runs the runner, which
starts every test file in a process of its own, one after another.

| Script | Without a path | Paths it takes | Global setup and teardown |
|---|---|---|---|
| `npm test` | `src/__tests__` without `admin/` | under `src/__tests__`, `admin/` refused | yes |
| `npm run test:unit` | `src/__tests__/unit` | under `unit/` only | no |
| `npm run shared:setup` / `shared:teardown` / `shared:check` | exactly `admin/shared-deps/<name>.test.ts` | none | yes |
| `npm run test:detached` | as `npm test` | as `npm test` | as `npm test` |
| `npm run test:sequential` | `npm test` once per group directory, continuing after a failure | none | per group |
| `npm run test:module -- <name>` | `integration/core/<name>` (or `integration/shared`) | the name only | yes |

- **A path** is a source path, `src/__tests__/…` or relative to `src/__tests__`
  (`npm test -- integration/core/class`), a file or a directory. It replaces the
  default set; one the script does not take is refused, and so is a path that
  does not exist or holds no test. There are no Jest-style patterns.
- **Options** the runner passes to node:test: `--test-name-pattern`,
  `--test-skip-pattern`, `--test-reporter` and `--test-reporter-destination`;
  `--env NAME=VALUE` sets a variable for setup, every test file and teardown.
  Anything else is refused: isolation, concurrency and timeouts are the runner's.
- **Node 22.3.0 or later** is needed (`mock.module`); the runner refuses an older
  Node.
- **`NODE_OPTIONS` reaches no test file:** the runner's children start without
  it (and without `NODE_TEST_CONTEXT`), so a flag set there cannot turn the
  per-file isolation off.
- **Global setup and teardown** run in the runner's own process, before and after
  the test files. Setup opens the run's one session (the marker
  `.test-shared-session.json`), and skips when every selected file is under
  `unit/`, when no system is configured, or under `SKIP_SAP_PREFLIGHT=1`.
  Teardown runs whatever the outcome once setup ran, and ends the session.
- **Output:** a test file's stdout carries its report to the runner, so the test
  loggers and the progress lines write to stderr.

## From an agent CLI — use the detached run

```bash
npm run test:detached                             # the whole suite
npm run test:detached -- integration/core/class   # one directory
tail -f test-run.log                              # the output goes only here
```

**Why this is not a preference.** An agent CLI supervises the processes its tool
calls start, and stops long-running ones when it judges the machine short of
memory — judging from the whole machine, not from the run. Measured in one
session: three full runs killed that way while the run (on Jest then) held **338 MB** and
**11 GB were free**, and `journalctl -k` had no OOM entry at all. The kernel had
not killed anything; the supervisor had.

`test:detached` (`scripts/run-detached.mjs`) starts `npm test` detached, so it
finishes on its own and the supervisor has nothing to stop, prints the run's PID
and returns. The output goes to `test-run.log` (or `DETACHED_LOG`) because there
is no terminal left to write to; when the run ends, the log's last line is
`exit: <code>`, the run's exit status.

The same applies to anything else that takes minutes — `shared:setup` included.

## From your own shell

```bash
npm test 2>&1 | tee test-run.log
```

Fine, because you are watching it. **Save the whole log and read the file** —
piping through `grep`, `tail` or `head` hides the thing you did not know to look
for. Every hard bug in this suite was found by reading a full log or a full wire
trace, never by filtering one.

## Order matters

```bash
npm run shared:setup 2>&1 | tee shared-setup.log   # first — creates shared dependencies
npm test 2>&1 | tee test-run.log                   # then everything else
```

Tests take their supporting objects from `shared_dependencies` rather than
building a chain each. Run the suite without the setup and they fail looking for
objects that are not there yet.

## One run at a time

A run holds a session on the target system, and a trial ABAP Cloud account grants **two**.
Two runs at once will take the third and be refused — and worse, they will fight
over the same shared objects. Do not rebuild the test tree while a run is in
flight either: the run executes `.test-build/`, compiled when it started, and a
second `npm test` or `npm run test:build` replaces it under the files still to
run, so the run would test two versions of the code.

## Proving an UNLOCK released the lock

```yaml
# test-config.overlay.yaml — required, stated per system
"environment.verify_lock_released": true    # false on cloud
```

An UNLOCK that answers 200 has not necessarily released anything: sent
stateless, it runs in a fresh ABAP context and leaves the enqueue entry where it
was, and the suite only saw it when a later activation was refused with EU/510
"currently editing". So after every UNLOCK a test does before it needs the object
unlocked — `BaseTester`'s update step, which covers every lockable type in the
flow tests, and the hand-written lock windows in the append structure, scalar
function, scalar function implementation, behavior implementation, unit test,
group activation and transport suites — `expectLockReleased`
(`src/__tests__/helpers/lockReleased.ts`) opens a **second ABAP session** of its
own and LOCKs the same object from there. A lock still held is refused and the
test fails with SAP's sentence; a released one is granted and released again.
A class include is checked against the class lock, which is the one it was
written under.

It costs one session logon per check. A trial ABAP Cloud account grants two sessions — the run's
and this one — and the check always closes its own before it returns, so the
two are never exceeded. Whether the check is made is the system's configuration,
`environment.verify_lock_released` (required, no default, no environment
variable). On, any refusal — a 404 included — fails the test. Off, no LOCK is
sent and the run logs a line naming the key. On a multi-node system the second
session could land on another application server, where an object created
seconds ago was not visible yet and its LOCK answered 404 (measured on ABAP
Cloud); it is now routed (`saplb`) to the server that answered the UNLOCK
(`helpers/appServerRouting.ts`), and on cloud the check ran green with it. The
cloud form of the overlay still states `false`.

## Reading the traffic

```bash
WIRE_LOG=wire.log WIRE_LOG_BODY=full npm test
```

Every request and response, headers and bodies, in the shape an Eclipse trace
prints. Credentials are redacted. Over a whole suite it comes to about 22 MB and
971 requests — which is how the four dead cleanup loops, the validation that
answered `ok` for a taken name, and the class that cannot be read before its
first write were all found. None of them failed a test.

Without `WIRE_LOG_BODY=full` the bodies are cut at 1200 characters, which is
right for comparing headers and wrong for reading what SAP answered.

## On-prem

A run on ABAP Cloud skips 19 tests that only apply on-prem, so an on-prem run covers
more, not less. Set in your overlay, `src/__tests__/helpers/test-config.overlay.yaml` (flat keys, `environment.` and `shared_dependencies.` prefixes; see [Test Config Schema](TEST_CONFIG_SCHEMA.md)):

| field | value |
|---|---|
| `system` | `"onprem"` — this picks the connector, and it is stated, never inferred from `SAP_URL` or an RFC address |
| `connection_type` | `"http"` or `"rfc"` — the wire; required, never guessed |
| `default_master_system` | the system ID, e.g. `SID` |
| `transport_layer` | e.g. `ZSID` — on-prem package tests need it |
| `default_package`, `default_transport` | yours; the package must exist already |

Then name the system's session file with `MCP_ENV_PATH=~/.config/mcp-abap-adt/sessions/<system>.env` (on Windows `~/Documents/mcp-abap-adt/sessions/<system>.env`) and run as above. A legacy system (SAP_BASIS 7.40, measured on 7.40 SP04) needs
the RFC transport instead (`connection_type: "rfc"`; its session file states
`SAP_ASHOST` + `SAP_SYSNR` or the message-server keys, `SAP_CLIENT` and
`SAP_LANGUAGE`, and no `SAP_URL`) — see [RFC_TESTING.md](RFC_TESTING.md), and the legacy
package's live checks in
[LIVE_TESTING.md](../../../adt-clients-legacy/docs/LIVE_TESTING.md); note that
`SAPNWRFC_HOME` and `LD_LIBRARY_PATH` must be passed at launch because `dotenv`
does not expand `PATH`.

## Activation answers, live

`integration/shared/activationAnswers.test.ts` (case
`activation_answers/adt_activation_answers`, on premise) holds what an
activation answers to the requests the library sends: discovery lists
`/activation/runs`; a class activates with the default, and a re-activation
with `preauditRequested=false` is nothing to activate after one read of the
inactive list, which the test makes as a caller (49.0.0: the member sends the
POST alone; the recipe is `helpers/activationJudged.ts`); a function group's reference alone answers not activated with
`stillInactive` for `true`, the silent checklist (not activated, the caller's one
read of the list) for `false`, and the group with its main program activates through
`activateObjects`. Each object is created and deleted by the test. The
answers it holds are recorded in `corpus/adt/answers/`
(`activation-*-s4-2025`). The 7.40 counterpart is the legacy utils cycle
([LIVE_TESTING.md](../../../adt-clients-legacy/docs/LIVE_TESTING.md)).

## The parts of an object, live

`integration/shared/objectParts.test.ts` (cases
`object_parts/adt_check_working_area` and
`object_parts/adt_activate_listed_parts`, on premise, in `$TMP`) holds
`checkWorkingArea()` of a program with an include and of a function group — an
error in an inactive part or an inactive main program is reported, and a fully
active object is clean where `check('inactive')` is not — and
`activateObjects` with references as the worklist lists them. Each object is
created and deleted by the test.

## The type tables' conformance check, live

`src/__tests__/integration/shared/typeTablesConformance.test.ts` reads the
configured system's `typestructure`, `discovery` and per-sample answers and
holds the variant's ADT type table (`environment.system`) to them; it only
reads. How to run it, and how to refresh a release's recorded answers from it,
is in the package README:
[The type tables' conformance check](../../README.md#the-type-tables-conformance-check).

## The one case the full run deliberately leaves out

**Publishing a service binding.** `create_service_binding.params.
desired_publication_state` ships as `unchanged`, and the full run needs it to
stay that way — not because publishing is untested by choice of convenience, but
because of what it costs on the server:

- publishing takes ~135s;
- ADT refuses to delete a binding whose endpoints are published, so a flow that
  publishes cannot clean up after itself;
- one unpublish was measured still not settled after eleven minutes, and another
  completed only after the client had given up.

So the flow covers create, write, activate and delete, and does not touch
publication. To exercise publication, run it as **two deliberate runs**:

```bash
# 1. set desired_publication_state: "published"
npm test -- integration/core/serviceBinding 2>&1 | tee publish.log

# 2. set desired_publication_state: "unpublished"
npm test -- integration/core/serviceBinding 2>&1 | tee unpublish.log
```

Between them, check the binding's state on the system and unpublish by hand if
the first run did not settle — the second run asks for a transition, and ADT
refuses one that does not apply.
