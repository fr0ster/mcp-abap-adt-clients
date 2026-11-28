# Goal: the tests run on node:test

## Goal

The tests of every package, `packages/adt-clients`, `packages/adt-clients-legacy` and
`packages/adt-strategies`, run on Node's own test runner, `node:test`, with
`node:assert/strict`. Jest is gone: no `jest`, `ts-jest`, `jest-util`, `@jest/globals` or
`@types/jest` in any manifest or the lockfile, no Jest configuration, no Jest API in a test
or a test helper. `lint-staged` stays out of every manifest, the lockfile and the commit hook.
The audit that gates CI and the release covers the whole tree again, development dependencies
included, and is green with no exception. A failure in a run is a failure of the library or
of the test, never of the runner holding them.

## Invariants

- **A file is its own process.** Every test file runs in a process of its own; no heap,
  module registry, global or open handle is shared between files.
- **A test ends on its result.** No runner-chosen timeout cuts a test or a hook. A test
  ends when its work settles, or when an `AbortSignal` it was given aborts and its work ends
  on that. A missed timer fails a test; it does not hang it.
- **Cleanup runs to its end.** A cleanup starts only after the body it cleans up after has
  settled, and nothing ends a file's process while a cleanup runs.
- **The live guarantees stay whole.** The integration, e2e, shared-dependency and legacy
  live suites keep stating where they run and skipping with the reason elsewhere, and keep
  deleting only what they created. A live run keeps working on the one SAP session it opens
  once and releases at its end, also when it fails. The e2e and the shared-dependency suites
  stay out of the default run. None of these is weaker while any test still runs on Jest.
- **The release gates stay whole.** Every check `npm run check` runs today keeps running and
  keeps failing on what it fails on today.
- **A unit test needs no outside service.** The unit run (`npm test`) reaches no SAP system,
  no network service and no local daemon. A test that needs one runs in a run of its own,
  which states where it runs.
- **npm scripts only.** Every run is an npm script that works the same on every supported
  platform and Node version. No shell prefix, no global tool.
- **Dependencies from the registry, nothing new at run time.** No new runtime dependency.
  Nothing in the test tooling is linked or installed from anywhere but the npm registry.
- **Static first.** A moved test is type-checked as strictly as today, by the repository's
  own `tsc`. It is compiled by `tsc`, not by Node's type stripping.

## Out of scope

- Changing what any test proves. A moved test asserts what it asserted before, unless the move
  exposes a test that proves nothing, which is then fixed and named.
- Changing the packages' behaviour, published contracts or runtime dependencies. An injection
  point a test needs in production code goes to the owner before it is added.
- Code coverage measurement.
- The other repositories' moves.
