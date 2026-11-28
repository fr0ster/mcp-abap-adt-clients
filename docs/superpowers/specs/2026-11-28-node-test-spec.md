# Spec: the tests run on node:test

The goal is `2026-11-18-node-test-goal.md`. It binds this spec, and nothing below weakens one
of its invariants. This spec decides how the tests of the three packages move from Jest to
node:test and what the repository looks like once Jest is gone. It describes steps and
decisions, not code; the plan breaks it into commits.

Every fact is tagged **Measured** (counted or run on this branch, its code equal to `main`
after the merge), **Code** (read in this repository or the one named) or **Inference**. The
owner's decisions are collected in §12.

## 0. Prior art

- **mcp-abap-adt-auth-providers #88** (merged; goal, spec and plan read at `466fae3^`). It
  has two packages, and each package has its own `tools/run-tests.mjs` and
  `tools/node-test-arguments.mjs`. The tests are compiled by `tsc -p tsconfig.test.json`
  into `.test-build/`, and `node --test` runs over them, one process per file,
  `--test-concurrency=1`, no timeout. A run with no file fails, a named path must exist, and
  `--env NAME=VALUE` replaces a shell prefix. Third-party modules are mocked with
  `mock.module` under `--experimental-test-module-mocks`, through one helper per module that
  works on every Node line (`helpers/axiosModuleMock.ts`). The package's own modules are
  mocked with `mock.method` on the module object. A pin test in `mocking/` proves that each
  mock reaches what production calls. Jest's fake timers became `mock.timers`. Paths a test
  reads go through one helper (`helpers/packagePaths.ts`), never through the depth of
  `__dirname` (Code).
- **mcp-abap-adt #346 / #361** (merged; specs read at `1d0e8fb3^` and `a2ab1bbd`). Global
  setup and teardown run in the runner's process, before and after `node --test`, and
  teardown runs whatever the outcome. Sibling packages are reached by name through a
  preloaded resolve hook, built from one table. A fake-timer helper over `mock.timers` gives
  `advanceTimersByTimeAsync` and `getTimerCount`. Rejections and `toMatchObject` are
  converted by helper contracts that keep Jest's meaning. No test captures
  `process.stdout`, because under process isolation it carries a file's report to the
  runner (Code).

This spec follows auth-providers' layout (a runner per package) and takes the live
machinery's answers from mcp-abap-adt.

## 1. What the code shows

- **Test files** (Measured, `git ls-files '*.test.[tj]s'` under each `src`): 535 files, none
  on node:test.

  | Package | unit | integration | admin | in `src/` beside the code | total |
  |---|---:|---:|---:|---:|---:|
  | `adt-clients` | 302 | 103 | 3 | — | 408 |
  | `adt-clients-legacy` | 50 | 15 | 4 | — | 69 |
  | `adt-strategies` | — | — | — | 58 | 58 |

- **Jest configuration** (Code). `adt-clients/jest.config.js` uses ts-jest with roots
  `src`, `globalSetup`/`globalTeardown` (`helpers/globalSetup.ts`, `globalTeardown.ts`),
  `testTimeout: 900000`, `forceExit: true`, `maxWorkers: 1`, `maxConcurrency: 1`, a mapper
  that drops `.js` from relative specifiers, and `e2e/` and `admin/` ignored. Legacy has two
  configurations. `jest.unit.config.js` ignores `integration/` and `admin/`.
  `jest.live.config.js` runs `integration/legacy/**` and `admin/legacy-env/**` and has the
  legacy global setup and teardown (which re-export adt-clients'). Both have `setupFiles`
  `helpers/legacySetup.ts` (legacy registrations and test configuration) and map
  `@mcp-abap-adt/adt-clients` to `../adt-clients/src/index.ts`. `adt-strategies` uses
  ts-jest over `src/**/*.test.ts` with Jest's defaults, so its files run in parallel.
- **The TypeScript** (Code). `tsconfig.base.json` sets `module: CommonJS`,
  `target: es2022`, `types: ["node", "jest"]`. `adt-clients`' `tsconfig.test.json` has
  rootDir `..` and includes `../adt-strategies/src/**`, so the strategies' tests are
  type-checked there today. Legacy's has rootDir `..`, includes adt-clients' test helpers,
  and maps `@mcp-abap-adt/adt-clients` to its sources through `paths`. `tsconfig.test.exact.json`
  (both packages) and `tsconfig.test.integration.json` are extra checks.
  `helpers/test-helper.js` is a JavaScript module in the test tree that `require`s
  TypeScript modules, which today works only under ts-jest.
- **Module mocks** (Measured). 17 files make 24 `jest.mock` calls. Every target but one is
  a test helper: `helpers/adtHeaders` (10 files, 2 of them legacy), `helpers/test-helper`
  (6), `helpers/sharedSession` (3), `lockReleased`, `sessionConfig` and `testLogger` (1
  each). The one production module is `core/shared/AdtUtils`, in
  `unit/helpers/sharedActivation`. 12 of the mocks spread `jest.requireActual`.
  `jest.isolateModules` is used in 6 files (adt-clients: `caseGate`, `emptyStatements`,
  `testConfigOverlay`, `errorCorpus`; legacy: `legacyRegistrations`, `legacyHeaderProbe`).
  No file uses `doMock` or `resetModules`.
- **Spies and mock functions** (Measured). `jest.fn` appears 456 times. `jest.spyOn`
  targets `globalThis.fetch`, `process.stderr.write`, `process.exit` and `console.warn`.
  `baseTesterSteps` and `runIntegrityLogger` also spy on `process.stdout.write`. The
  members used are `mockResolvedValue` 55, `mock.calls` 55, `mockImplementation` 17,
  `mockRejectedValue` 12, `mockClear` 11, `mockResolvedValueOnce` 10, `mockReset` 8,
  `mockImplementationOnce` 5, `mockRestore` 5 and `mockReturnValue` 4, plus
  `toHaveBeenCalled…` 171. The types are `jest.Mock` 48, `jest.SpyInstance` 3 and `jest.It`
  (in `helpers/caseGate.ts`). Two helpers outside `*.test.ts` use the Jest object:
  `helpers/caseGate.ts` and `unit/runtime/supportReadsHarness.ts`.
- **Fake timers** (Measured). There are two files. `unit/clients/AdtClientsWS` uses
  `useFakeTimers`, `advanceTimersByTimeAsync` and `getTimerCount`. `unit/helpers/lockReleased`
  calls `useFakeTimers` in `beforeEach` and advances nothing.
- **Other Jest forms** (Measured). `it.each` 324, `describe.each` 44, `test.each` 10,
  asymmetric matchers 141, `jest.setTimeout` 5, about 7.7 k `expect(` calls. There are 15
  `toMatchSnapshot` calls in 7 files, with 7 committed `.snap` files. There are no
  `expect.extend`, inline snapshots, `.only` or `done` callbacks.
- **The live machinery** (Code). `globalSetup` opens the run's one SAP session, retries
  while the system has none free, and publishes the session's material to
  `.jest-shared-session.json`. It skips when no system is configured, under
  `SKIP_SAP_PREFLIGHT=1`, or when Jest's `testPathPatterns` are all under `unit/`.
  `globalTeardown` logs that session off and forgets the file. Every file joins the session
  through `createTestConnection`, and `refuseWhileRunOwnsSession` refuses a standalone
  script while the file exists (`helpers/sharedSession.ts`).
- **Scripts** (Code). Root: `npm test` runs `adt-clients`' `test:unit`, then legacy's
  `test`, then strategies' `test`. `adt-clients`: `test` (`jest --runInBand`, with a
  `pretest` that runs `test:check:integration` and `check:config`), `test:unit`,
  `test:detached` (`bash scripts/run-detached.sh`), `test:sequential` and `test:module`
  (node scripts that call `npm test -- <pattern>`), and `shared:setup|teardown|check` (Jest
  over `admin/shared-deps/*`). `scripts/run-chunked.sh` and `run-with-memory.sh` call the
  Jest binary and are named by no script. Legacy: `test`, `test:live` (with
  `pretest:live` → `check:config`), and `legacy:setup|status|teardown|uninstall` (Jest over
  `admin/legacy-env/*`). Strategies: `test`.
- **CI and release** (Code). `ci.yml` runs on Node 24 only: `npm ci --ignore-scripts`,
  `npm audit --omit=dev --audit-level=moderate`, build, `test:check`, `lint:check`,
  `check:rules`, `npm test`, `check:packed`, `check:publish`, `check:publish:root`.
  `release.yml` has three jobs on Node 24, each with the same audit, a build and a pack, and
  no test run.
- **The audit** (Measured, `npm audit --package-lock-only`, development dependencies
  included): 0 vulnerabilities today. The `--omit=dev` exception and its comment
  (picomatch GHSA-fc5q-39xc-vjpf through jest) are in `ci.yml`, in `release.yml` ×3 and in
  `CLAUDE.md`.
- **engines** (Code). `adt-clients` and `adt-clients-legacy` declare `>=18.0.0`, the root
  `>=18.0.0`, and `adt-strategies` declares none.
- **Jest in the manifests** (Code): `jest`, `ts-jest` and `@types/jest` in all three
  packages, plus `jest-util` in `adt-clients`. lint-staged appears nowhere (Measured).
- **Paths** (Measured). 207 uses of `__dirname` in 191 files under `src/__tests__`, mostly
  scans reading sources and fixtures by the depth of their own file. No production module
  reads a file by its own location.

## 2. The build

- **One test build per package**, compiled by the package's own `tsc` into `.test-build/`
  (gitignored), which is removed before each build. A new `tsconfig.node-test.json` per
  package extends that package's `tsconfig.test.json`. It emits CommonJS with
  `noEmitOnError`, `types: ["node"]` and no `jest`, and keeps every strict option of
  today's check. `adt-clients` and legacy keep rootDir `..`, so a compiled file lies at
  `.test-build/<package>/src/…`. `allowJs` puts `helpers/test-helper.js` into the build,
  where its `require`s of TypeScript modules find their compiled files. `checkJs` stays off,
  as it is today.
- **`types: ["node"]` finds every Jest global left.** A test or helper that still names
  one fails the build. Before the build, the root `tsconfig.base.json` drops `jest` from
  `types`.
- **Nothing compiled is published.** `.test-build/` is outside every package's `files`, and
  `check:packed` gains the case that a tarball holds no `.test-build/` path.
- **Type checking.** `test:check` stays as it is in both packages, exact and integration
  checks included. The strategies' tests stay checked through `adt-clients`' check. The
  test build is a second, emitting `tsc` run over the same files.
- **Paths a test reads.** One helper per package (`helpers/packagePaths.ts`, auth-providers'
  name) gives the package root, `src` and the test tree, and computes them from the
  compiled file's position in the build. Every `__dirname` walk in a test or helper goes
  through it. Sources and fixtures (`.abap`, `.xml`, `.yaml`, `.json`, `.md`, `.txt`) are
  read from the repository and never copied into the build.

## 3. The runner and its arguments

- **`tools/run-tests.mjs` and `tools/node-test-arguments.mjs` in each package**, copied from
  auth-providers and changed only where this section says so. `node-test-arguments.mjs`
  holds the arguments in one place, and a runner test pins them:
  `--experimental-test-module-mocks`, `--require <compiled resolve hook>` (legacy only,
  §4), `--test`, `--test-concurrency=1`, then the caller's options, then the files. There
  is no `--test-timeout` and nothing equivalent to `forceExit`.
- **Selection.** With no path, the runner runs the package's default set (§8). A path is a
  file or directory under the package's `src/`, given as the source path
  (`src/__tests__/integration/core/class`). The runner maps it to its compiled twin. A path
  that does not exist in the source, or whose compiled twin does not exist, fails the run.
  A directory with no `*.test.js` fails the run, and so does a run with no file.
  `--env NAME=VALUE` sets a variable. Every other argument goes to `node --test` before the
  files.
- **The exit status** is `node --test`'s. When the runner also runs global setup or
  teardown (§5), the exit is non-zero when the tests, the setup or the teardown failed.
- **A file that does not end is the test's defect.** Without `forceExit`, a handle left
  open keeps a file's process alive. The move finds such files, and each fix is named in
  its commit. This also settles DECISIONS.md §5's "What would change it", and §10 updates
  it.
- **One file at a time, one case at a time.** `--test-concurrency=1` across files, and
  node:test runs a file's tests in order by default (Code, Node's documentation). This
  holds for every run, live and unit, as Jest's `maxWorkers: 1` and `maxConcurrency: 1` do
  today. `adt-strategies` loses Jest's default parallelism, which no test there needs
  (Inference).
- **Runner tests** (per package, auth-providers' `runner/` tests): the arguments are pinned,
  a missing path fails, an empty directory fails, a failing fixture file makes the run
  non-zero, a source path maps to its compiled file, and `--env` reaches the child.

## 4. Sibling packages by name

- **Inside the repository, `@mcp-abap-adt/adt-strategies`** keeps resolving through the
  workspace link to its built `dist/`, as it does under Jest today, which has no mapper for
  it. The build of `adt-strategies` stays a precondition of `adt-clients`' tests, as in CI
  today.
- **Legacy reaches `@mcp-abap-adt/adt-clients` through a preloaded resolve hook**, following
  mcp-abap-adt. One table maps that one name to its compiled entry in legacy's test build
  (`.test-build/adt-clients/src/index.js`). The runner preloads the hook in every file's
  process, and it answers that name and nothing else. Legacy's `tsconfig.test.json` `paths`
  is derived from the same table, and a guard test fails when the two differ. Reason:
  legacy's tests also import adt-clients' test helpers by relative path. Those load the
  compiled sources, and the `dist/` copy would be a second instance of every class (Inference
  from the imports; the plan measures it). This is a same-repository sibling under the
  standing exception and nothing is linked from outside.

## 5. The live suites and the one shared SAP session

- **Global setup and teardown run in the runner's process**, before and after
  `node --test`, as in mcp-abap-adt, from the compiled `globalSetup.js` / `globalTeardown.js`.
  node:test's `--test-global-setup` is not used, because it is absent on Node 22
  (Inference from Node's documentation; the plan checks on 22).
- **The decision to skip moves from Jest's `testPathPatterns` to the runner's selection.**
  `globalSetup` takes the selected source paths as a parameter instead of Jest's
  `globalConfig`. It skips when every one is under `unit/`, and also when no system is
  configured or under `SKIP_SAP_PREFLIGHT=1`, as today. A run of the unit default set (§8)
  never opens a session.
- **Teardown runs whatever the outcome**: after a failed run, after a failed file, and after
  a failed setup that published material. It is the only thing that ends the session.
  `refuseWhileRunOwnsSession` and joining by material stay as they are. The material file is
  renamed `.test-shared-session.json`, and `.gitignore` and the helper follow.
- **The preflight's bound stays.** `SAP_PREFLIGHT_TIMEOUT_MS` and the wait for a free session
  belong to the harness, not to the runner. The goal's "no runner-chosen timeout" is not
  about them (Code: they bound the logon, not a test).
- **Legacy live and admin runs** (`test:live`, `legacy:*`) run the runner with legacy's
  setup and teardown and its preload of `legacySetup` (registrations and test
  configuration), which every file's process loads by `--require`, as Jest's `setupFiles`
  did. `adt-clients`' `shared:*` and the e2e suites run by their own paths and stay out of
  the default run.
- **What a live suite states.** `caseGate`, `BaseTester`'s skips and every "where it runs"
  description keep their words. A skip is `t.skip(reason)` / `describe(…, { skip: reason })`,
  so the reason reaches the report.

## 6. Moving a test: the mappings

- **Structure.** `describe` / `it` / `test` / hooks come from `node:test`. `.each` tables
  become loops calling `it` with the same titles, and tagged-template tables (if any) become
  arrays. `jest.setTimeout` is deleted (goal). `jest.It` in `caseGate.ts` becomes
  `typeof it` from `node:test`.
- **Assertions.** `expect` becomes `node:assert/strict`, through mcp-abap-adt's helper
  contracts, which are copied into `helpers/assertions.ts` with their own tests:
  `assertMatchObject`, `assertThrows`, `assertRejects`, `rejectionOf` and `messageOf`, each
  meaning what Jest's `toMatchObject`, `toThrow`, `.rejects.toThrow` and `.rejects` meant.
  Equality is never loosened: `toEqual` → `deepStrictEqual` over the same value, after
  measuring that `undefined` keys and class instances compare the same way, and a case where
  they do not is named and fixed. Asymmetric matchers become assertions over the fields
  named. The convention "create the rejection expectation before the trigger" stays.
- **`jest.fn`** → `mock.fn` from `node:test`. Its members map as follows:
  `mockImplementation` → `mock.mockImplementation`; `mockResolvedValue(v)` /
  `mockRejectedValue(e)` / `mockReturnValue(v)` → an implementation that returns that value;
  the `…Once` forms → `mock.mockImplementationOnce`; `mockClear` → `mock.resetCalls()`;
  `mockReset` → `resetCalls` plus a restored default implementation; `mock.calls[i]` →
  `mock.calls[i].arguments`; `toHaveBeenCalled…` → assertions over `mock.callCount()` /
  `mock.calls`. Auth-providers' `helpers/mockOnce.ts` is taken for the `…Once` and reset
  forms. `jest.Mock` types become `Mock<F>` from `node:test`.
- **`jest.spyOn`** → `mock.method(object, name, impl?)`, restored in the file's `afterEach`
  (`mock.restoreAll()`), which covers today's `restoreAllMocks` / `mockRestore`. Targets:
  `globalThis.fetch`, `process.stderr.write`, `process.exit` and `console.warn`.
- **`process.stdout.write` is never replaced.** `testProgressLogger`, `baseTesterSteps`'
  helper and `runIntegrityLogger` take the stream they write to as an injectable sink, with
  `process.stdout` as the default. The two tests give them a recording sink and assert on
  what it recorded. These are test helpers, not production code. Integration files that
  write to stdout keep writing, and the runner relays the lines.
- **Module mocks: `jest.mock` → `mock.module`** under `--experimental-test-module-mocks`, as
  auth-providers does for axios.
  - One helper per mocked module, under `helpers/moduleMocks/` (`adtHeaders`,
    `testHelper`, `sharedSession`, `lockReleased`, `sessionConfig`, `testLogger`,
    `adtUtils`). The test file imports it first for its effect, before any module under
    test. It registers the mock by the module's resolved path, and the call is the same on
    every Node line CI runs (auth-providers' `exports` / `defaultExport` switch, read from
    what `require` answers, not from a version).
  - `...jest.requireActual(x)` becomes the helper loading the real module before the mock is
    registered and spreading it into the mock's exports, so that only the named members are
    replaced, as today.
  - A pin test per helper (`mocking/`, auth-providers' layout) proves that the mock replaces
    what the code under test calls, and that a module loaded before the helper keeps the real
    one.
  - The one production target, `core/shared/AdtUtils`, is mocked the same way. No injection
    point is added to production code.
  - The mock lasts for its file (one process), and each case resets the mock functions it
    holds in `beforeEach`.
- **`jest.isolateModules`** → a fresh module instance. Within a file, the helper
  `helpers/isolated.ts` deletes the module's entries from `require.cache`, loads it, and
  restores the cache afterwards. A file whose cases need a fresh global is split, or runs its
  case in a child node process. The plan decides per file among the 6.
- **Fake timers** → `mock.timers` through mcp-abap-adt's fake-timer helper
  (`helpers/fakeTime.ts`): `useFakeTimers({ apis })` / `useRealTimers()`;
  `advanceTimersByTimeAsync(ms)` steps time with a real macrotask turn before, between and
  after the steps, so promise continuations settle; `getTimerCount()` counts the timers
  scheduled through the faked globals. Jest's defaults fake `setTimeout`, `setInterval`,
  `setImmediate` and `Date`, so the helper fakes the same four. `nextTick` and
  `queueMicrotask` run for real (node:test cannot fake them), and a case where that changes
  what is observed is named. The real clock is back in `afterEach`. A promise that waits on
  a fake timer is tracked and asserted settled, never awaited bare, so a missed timer fails
  instead of hanging. `lockReleased` keeps fake timers enabled for each case, as today. Its
  claim (no real wait) is proven by the case settling with nothing advanced.
- **Snapshots**: §12 decision 2.

## 7. Proving nothing is weakened

- **Inventory parity.** Before the first move, a list of every test file and every test
  title Jest runs per package is recorded (`--listTests` and a JSON run without SAP). After
  the move, the same list comes from node:test's reporter, and every file and title is
  there, or its removal is named in a commit.
- **Load-bearing checks.** For each mock helper, the fake-time helper, the assertion
  helpers, the runner's failure cases and the session teardown, the commit that adds it
  breaks it on purpose once, shows the test going red, and reverts.
- **A guard against Jest's return** (root `tools/`, run by `check:rules`). It fails when a
  manifest or the lockfile names `jest`, `ts-jest`, `jest-util`, `@jest/globals`,
  `@types/jest` or `lint-staged`; when a `jest.config.*` exists; when a `*.ts` / `*.js` file
  under any `src` calls the Jest object or imports `@jest/globals`; or when a `tsconfig`
  lists `jest` in `types`. It has its own test with a fixture for each case.
- **The live runs.** One full live run per system kind (onprem, cloud, legacy) on the moved
  tree before the PR leaves draft. The owner is notified when the tree is ready for it, and
  the run waits for the go.

## 8. Scripts

| Package | Script | After the move |
|---|---|---|
| root | `test` | unchanged: each package's unit default set |
| root | `test:check` | unchanged |
| `adt-clients` | `test` | `test:check:integration`, `check:config`, test build, runner over `src/__tests__` without `e2e/` and `admin/` (today's set) |
| `adt-clients` | `test:unit` | test build, runner over `src/__tests__/unit` |
| `adt-clients` | `test:file` | test build, runner over the paths given (new; auth-providers') |
| `adt-clients` | `shared:setup|teardown|check` | test build, runner over `admin/shared-deps/<name>` |
| `adt-clients` | `test:detached` | a node script (`scripts/run-detached.mjs`) that starts the runner detached and logs to `test-run.log`, replacing the bash script |
| `adt-clients` | `test:sequential`, `test:module` | keep their meaning, calling `npm test -- <source path>` with paths instead of Jest patterns |
| `adt-clients-legacy` | `test` | test build, runner over `src/__tests__` without `integration/` and `admin/` |
| `adt-clients-legacy` | `test:live` | `check:config`, test build, runner over `integration/legacy` and `admin/legacy-env` (today's set), with setup and teardown |
| `adt-clients-legacy` | `legacy:setup|status|teardown|uninstall` | test build, runner over `admin/legacy-env/<name>` |
| `adt-strategies` | `test` | test build, runner over `src` |

`scripts/run-chunked.sh` and `run-with-memory.sh`, which no script names, are deleted, and
the plan checks that no document points at them. The memory reason behind `test:detached`
(Jest's one heap) is gone once each file runs in its own process. The script stays because
agents still need a run that outlives their session (Inference; owner's existing rule).

## 9. CI, engines and the audit

- **CI runs on Node 22 and 24**: a matrix over `node-version: ['22', '24']` in `ci.yml`, the
  same steps on both. The branch ruleset's required checks are renamed to the matrix job
  names, which the owner does on GitHub. The plan names the new names.
- **The release jobs** stay on Node 24. They run no tests (Code) and gain nothing but the
  audit change.
- **engines.** `engines.node` becomes `>=22` in `adt-clients`, `adt-clients-legacy` and the
  root, and `adt-strategies` gains `"engines": { "node": ">=22" }`. The node:test features
  the move uses (`mock.module` under the flag, `mock.timers`, `--test-concurrency`) exist on
  the lowest 22 that CI runs, which CI proves.
- **The audit.** `npm audit --audit-level=moderate`, without `--omit=dev`, in `ci.yml` and in
  each of the three release jobs. The comment that justified the exception goes. If an
  advisory turns up that comes from neither Jest nor a fixable dependency, it goes to the
  owner, never into an exception.
- **Dependencies.** `jest`, `ts-jest`, `@types/jest` and `jest-util` leave the manifests,
  and the `jest.config.js` files go. Nothing is added. The lockfile is regenerated by npm,
  and the only `"link": true` entries are the workspace siblings.

## 10. Docs to change

- `packages/adt-clients/docs/development/RUNNING_TESTS.md`, `RFC_TESTING.md`,
  `TEST_CONFIG_SCHEMA.md`; `docs/architecture/ARCHITECTURE.md` (its "Jest + ts-jest" line)
  and `DECISIONS.md` §5 (its `forceExit` reasoning, updated in a new paragraph: the decision's
  history stays); `docs/usage/DEBUG.md`; `src/__tests__/README.md`, `integration/README.md`,
  `e2e/README.md`; `examples/README.md` and `tools/header-probe/README.md`, where they name a
  test command; the package README.
- `packages/adt-clients-legacy/README.md`, `docs/LEGACY.md`, `docs/LIVE_TESTING.md`.
- The root `README.md`.
- Comments in code and scripts that name Jest (`sharedSession.ts`, `BaseTester.ts`,
  `test-helper.js`, `legacyTestConfig.ts`, `legacyTestConfig.js`, `.npmignore`).
- Each package's `CHANGELOG.md` gets an entry, dated on every edit.
- `CLAUDE.md`'s build, test and supply-chain text: the new text goes to the owner for
  approval before it is applied.
- Released migration notes (`MIGRATION-44.md`) and released CHANGELOG entries stay as they
  are.

## 11. The migration note

- **`packages/adt-clients/docs/usage/MIGRATION-49.md`** gains a section, "Node 22 or later",
  with these subsections. **What changed**: `engines.node` is `>=22`, and Node 18 and 20 are
  no longer supported, following SAP BTP Cloud Foundry, which offers Node 22 and 24.
  **What to do**: run on Node 22 or 24, and if npm enforces engines, upgrade Node before
  installing 49.0.0. Nothing else in the published API changes with the test move.
- **`adt-clients-legacy` 0.13.0 and `adt-strategies` 0.30.0**, released with it, say the same
  in their CHANGELOG entries, as a breaking change for 0.x.

## 12. Decisions for the owner

1. **Module mocks by `mock.module`.** The coordinator's direction and auth-providers'
   precedent, against mcp-abap-adt's rule of typed injection points. Since all but one
   target is a test helper, the injection-point route would touch only test code plus
   `AdtUtils`. *Recommendation:* `mock.module`, as §6 says. It changes no production code,
   and the pin tests prove each mock.
2. **Snapshots** (15 calls, 7 `.snap` files). The options are node:test's `t.assert.snapshot`
   (on Node 22 behind `--experimental-test-snapshots`; Inference, the plan checks) or
   expected values committed beside the test and compared with `deepStrictEqual`.
   *Recommendation:* committed expected values, taken once from today's `.snap` contents and
   checked equal under Jest before Jest leaves. They are runner-neutral, read in the diff,
   and need no experimental flag.
3. **The required checks' names** after the CI matrix (§9) are the owner's to set on GitHub.
   *Recommendation:* require both Node 22 and Node 24 jobs.
