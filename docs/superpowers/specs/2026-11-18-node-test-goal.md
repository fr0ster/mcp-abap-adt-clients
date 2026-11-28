# Goal: the tests run on node:test

## Goal

The tests of every package, `packages/adt-clients`, `packages/adt-clients-legacy` and
`packages/adt-strategies`, run on Node's own test runner, `node:test`, with
`node:assert/strict`. Jest is gone: no `jest`, `ts-jest`, `jest-util`, `@jest/globals` or
`@types/jest` in any manifest or the lockfile, no Jest configuration, no Jest API in a test
or a test helper, and a check in the release gate keeps Jest from coming back through a
dependency, a configuration or a test. `lint-staged` stays out of every manifest, the lockfile
and the commit hook. The audit that gates CI and every release job covers the whole tree again,
development dependencies included, fails on any advisory of moderate severity or above, and is
green with no exception. A failure in a run is a failure of the library or of the test, never
of the runner holding them. `adt-clients`' `src/__tests__/e2e/` directory, which holds only a
README describing tests and session files that no longer exist, is removed, and nothing
refers to it. Every package declares `engines.node` `>=22`, CI runs on Node 22
and 24, and the tests pass on both; the release's migration note tells a consumer on an older
Node what to do. Every document that tells how to run the tests describes the runs
as they are after the move.

## Invariants

- **A file is its own process.** Every test file runs in a process of its own; no heap,
  module registry, global or open handle is shared between files.
- **A test ends on its result.** No runner-chosen timeout cuts a test or a hook. A test
  ends when its work settles, or when an `AbortSignal` it was given aborts and its work ends
  on that. A missed timer fails a test; it does not hang it.
- **A fake clock is deterministic.** A test on a fake clock advances it itself; the work its
  timers start, promise continuations included, settles before the test reads the result, and
  the real clock is back once that test ends.
- **A replacement reaches exactly what it means to.** A module a test replaces is replaced for
  every import of it by the code under test, made before that code binds it, and a test that
  needs a fresh module registry gets one. Nothing a test replaces, spies on or stubs outlives
  the test or file that set it up, and nothing leaks into another test.
- **The runner's channel is the runner's.** No test replaces, captures or swallows the
  process's standard output, which carries the runner's report; what a test proves about
  output it proves without it.
- **Every test runs, and a broken run fails.** Every test file that runs today runs after the
  move, in the run that runs it today. A run that selects no test, names a path that does not
  exist or does not compile fails; a failed test fails its npm script and CI. Each run compiles
  the tests afresh, and no compiled test reaches a published package.
- **Cleanup runs to its end.** A cleanup starts only after the body it cleans up after has
  settled, and nothing ends a file's process while a cleanup runs.
- **The live guarantees stay whole.** The integration and legacy live suites and the
  administration runs (the shared dependencies, the legacy environment) keep stating where
  they run and skipping with the reason elsewhere, and keep deleting only what they created.
  A live run runs one file at a time and, within a file, one case at a time. A live run keeps
  owning its one SAP session: opened once, joined by every file without opening another,
  released by the run alone at its end, also when it fails; a standalone script stays refused
  while a run owns it. The administration suites stay out of the default run. None
  of these is weaker while any test still runs on Jest.
- **The release gates stay whole.** Every check `npm run check` runs today keeps running and
  keeps failing on what it fails on today.
- **Every script keeps its meaning.** Every npm script runs what it runs today: at the root
  `npm test` runs the unit suites of every package; a package's live scripts run its live
  suites.
- **A unit test needs no outside service.** The unit run (the root's `npm test`) reaches no
  SAP system, no network service and no local daemon. A test that needs one runs in a run of its own,
  which states where it runs.
- **npm scripts only.** Every run is an npm script that works the same on every supported
  platform and on every Node version CI runs. No shell prefix, no global tool.
- **Dependencies from the registry, nothing new at run time.** No new runtime dependency.
  Nothing in the test tooling is linked or installed from anywhere but the npm registry.
- **Static first.** The tests of all three packages are type-checked by the repository's own
  `tsc`, at least as strictly as today, every check that runs today (the exact-optional and the
  integration checks among them) kept. A test is compiled by `tsc`, not by Node's type
  stripping.

## Out of scope

- Changing what any test proves. A moved test asserts what it asserted before, unless the move
  exposes a test that proves nothing, which is then fixed and named.
- Changing the packages' behaviour, published contracts (but `engines.node`) or runtime
  dependencies. An injection
  point a test needs in production code goes to the owner before it is added.
- Code coverage measurement.
- The other repositories' moves.
