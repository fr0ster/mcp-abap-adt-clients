# Spec: the tests run on node:test

The goal is `2026-11-18-node-test-goal.md`. It binds this spec, and nothing below weakens one
of its invariants. This spec decides how the tests of the three packages move from Jest to
node:test and what the repository looks like once Jest is gone. It describes steps and
decisions, not code. Every decision is settled here, and the plan only puts them in order.

Every fact is tagged **Measured** (counted or run on this branch, its code equal to `main`
after the merge), **Code** (read in this repository, the one named, or Node's documentation)
or **Inference**.

## 0. Prior art

- **mcp-abap-adt-auth-providers #88** (merged; goal, spec and plan read at `466fae3^`). It
  has two packages, and each package has its own `tools/run-tests.mjs` and
  `tools/node-test-arguments.mjs`. The tests are compiled by `tsc -p tsconfig.test.json`
  into `.test-build/`, and `node --test` runs over them, one process per file,
  `--test-concurrency=1`, no timeout. A run with no file fails, a named path must exist, and
  `--env NAME=VALUE` replaces a shell prefix. Third-party modules are mocked with
  `mock.module` under `--experimental-test-module-mocks`, through one helper per module that
  works on every Node line (`helpers/axiosModuleMock.ts`: it tries `exports`, checks what
  `require` answers, and falls back to `defaultExport`). The package's own modules are
  mocked with `mock.method`. A pin test in `mocking/` proves that each mock reaches what
  production calls. Paths a test reads go through one helper (`helpers/packagePaths.ts`)
  (Code).
- **mcp-abap-adt #346 / #361** (merged; specs read at `1d0e8fb3^` and `a2ab1bbd`). Global
  setup and teardown run in the runner's process, before and after `node --test`, and
  teardown runs whatever the outcome. Sibling packages are reached by name through a
  preloaded resolve hook built from one table. A fake-timer helper over `mock.timers` gives
  `advanceTimersByTimeAsync` and `getTimerCount`. Rejections and `toMatchObject` are
  converted by helper contracts. No test captures
  `process.stdout` (Code).

This spec follows auth-providers' layout (a runner per package), takes the live machinery's
answers from mcp-abap-adt, and adds what this repository needs beyond both: restricted
runner options, a selection contract for every entry point, and environment propagation
into setup.

## 1. What the code shows

- **Test files** (Measured, `git ls-files '*.test.[tj]s'` under each `src`): 535 files, none
  on node:test.

  | Package | unit | integration | admin | in `src/` beside the code | total |
  |---|---:|---:|---:|---:|---:|
  | `adt-clients` | 302 | 103 | 3 (`admin/shared-deps/{setup,teardown,check}`) | — | 408 |
  | `adt-clients-legacy` | 50 | 15 | 4 (`admin/legacy-env/{setup,status,teardown,uninstall}`) | — | 69 |
  | `adt-strategies` | — | — | — | 58 | 58 |

- **Jest configuration and effective selections** (Code).
  - `adt-clients/jest.config.js`: ts-jest, roots `src`, `globalSetup` / `globalTeardown`,
    `testTimeout: 900000`, `forceExit`, `maxWorkers: 1`, `maxConcurrency: 1`, `.js` dropped
    from relative specifiers, and `/e2e/` and `/admin/` in `testPathIgnorePatterns`.
    `npm test` therefore runs unit and integration. `src/__tests__/e2e/` holds only a
    `README.md` and no test (Measured, `git ls-files`), so there is no e2e suite to run. The
    README describes `testLockRecovery.integration.test.ts` (removed in 4780e062) and session
    files, which the repository's rules no longer allow (Code).
    `shared:*` clears the ignore list (`--testPathIgnorePatterns node_modules`) and selects
    one admin file by the pattern `admin/shared-deps/<name>`.
  - Legacy `jest.unit.config.js` runs `src/**/*.test.ts` without `integration/` and
    `admin/`. Legacy `jest.live.config.js` has `testMatch`
    `integration/legacy/**` and `admin/legacy-env/**`, but `/admin/` is in its
    `testPathIgnorePatterns`, so `test:live` runs `integration/legacy` only. `legacy:*`
    clears the ignore list and selects `admin/legacy-env/<name>`. Both legacy configurations
    load `setupFiles: helpers/legacySetup.ts` (registrations and test configuration) in
    every file and map `@mcp-abap-adt/adt-clients` to `../adt-clients/src/index.ts`. The live
    configuration has `legacyGlobalSetup` / `legacyGlobalTeardown`, which import
    `legacyTestConfig` and re-export adt-clients' setup and teardown.
  - `adt-strategies`: ts-jest over `src/**/*.test.ts`, Jest's defaults, files in parallel.
- **The TypeScript** (Code). `tsconfig.base.json` sets `module: CommonJS`,
  `target: es2022`, `types: ["node", "jest"]`. `adt-clients`' `tsconfig.test.json` has
  rootDir `..` and includes `../adt-strategies/src/**`, so the strategies' tests are
  type-checked there. Legacy's has rootDir `..`, includes adt-clients' test helpers, and maps
  `@mcp-abap-adt/adt-clients` through `paths`. `tsconfig.test.exact.json` (both packages) and
  `tsconfig.test.integration.json` are extra checks. `helpers/test-helper.js` is JavaScript
  that `require`s TypeScript modules.
- **Assertions** (Measured, call forms across the three packages): `toBe` 3015,
  `toEqual` 1511, `toContain` 933, `toHaveLength` 346, `not.toContain` 223,
  `toBeUndefined` 195, `toBeGreaterThan` 195, `rejects.toThrow` 171, `toThrow` 170,
  `toBeDefined` 125, `toMatch` 103, `not.toBe` 79, `toMatchObject` 76,
  `toHaveBeenCalledTimes` 59, `toHaveBeenCalledWith` 57, `not.toHaveBeenCalled` 53,
  `toStrictEqual` 47, `rejects.toBe` 45, `toBeInstanceOf` 43, `toBeNull` 31,
  `resolves.toBe` 28, `not.toMatch` 25, `not.toThrow` 21, `toBeLessThan` 20,
  `toBeTruthy` 18, `toHaveBeenNthCalledWith` 17, `toBeGreaterThanOrEqual` 15,
  `not.toHaveProperty` 13, `toMatchSnapshot` 15 (in 7 files), `rejects.toMatchObject` 10,
  `not.toBeNull` 10, `resolves.toEqual` 9, `toContainEqual` 8, `rejects.toBeInstanceOf` 7,
  `resolves.toBeUndefined` 6, `toHaveProperty` 4, `toBeFalsy` 3, `rejects.not.toThrow` 3,
  `toHaveBeenCalled` 2, `toBeLessThanOrEqual` 2, `resolves.toMatchObject` 2,
  `not.toEqual` 2, `toBeCloseTo` 1, `resolves.toMatch` 1, `resolves.toBeDefined` 1.
  Asymmetric: `expect.objectContaining` 101, `expect.any` 22, `expect.stringMatching` 10,
  `expect.arrayContaining` 9, `expect.stringContaining` 8, `expect.anything` 1. There are no
  `expect.extend`, `expect.assertions`, inline snapshots, `.only` or `done` callbacks. 7
  committed `.snap` files hold 20 450 lines.
- **Mock functions** (Measured): `jest.fn` 456; `mockResolvedValue` 55, `mock.calls` 55,
  `mockImplementation` 17, `mockRejectedValue` 12, `mockClear` 11, `mockResolvedValueOnce`
  10, `mockReset` 8, `mockImplementationOnce` 5, `mockRestore` 5, `mockReturnValue` 4,
  `mockRejectedValueOnce` (chained after `mockResolvedValueOnce` in `batchConnection`).
  `jest.clearAllMocks` is in `chainScope` (2× `beforeEach`), and `jest.restoreAllMocks` in
  `abapGitRemote` and `caseGate`. The types are `jest.Mock` 48, `jest.SpyInstance` 3 and
  `jest.It` (`helpers/caseGate.ts`). Two helpers outside `*.test.ts` use the Jest object:
  `helpers/caseGate.ts` and `unit/runtime/supportReadsHarness.ts`.
- **Spies** (Measured): `jest.spyOn` on `globalThis.fetch`, `process.stderr.write`,
  `process.exit`, `console.warn`, and on `process.stdout.write` (`baseTesterSteps`,
  `runIntegrityLogger`).
- **Module mocks** (Measured): 17 files make 24 `jest.mock` calls. The targets are
  `helpers/adtHeaders` (10 files, 2 legacy), `helpers/test-helper` (6),
  `helpers/sharedSession` (3), `lockReleased`, `sessionConfig` and `testLogger` (1 each), and
  one production module, `core/shared/AdtUtils` (`unit/helpers/sharedActivation`). 12 spread
  `jest.requireActual`.
- **`jest.isolateModules`** (Measured), in 6 files:
  - `adt-clients`: `unit/helpers/caseGate` (6 cases: `caseGate` reloaded to re-read the
    environment and `.env`), `unit/helpers/emptyStatements` (`test-helper` reloaded per
    case for a fresh configuration cache), `unit/helpers/testConfigOverlay` (one case:
    `test-helper` reloaded, then an extension registered), `unit/scripts/errorCorpus`
    (2 cases: `tools/header-probe/members` reloaded so a registered client set does not
    leak).
  - `adt-clients-legacy`: `unit/helpers/legacyRegistrations` (adt-clients' `adtHeaders`
    and `AdtClientLegacy` loaded with and without `legacyRegistrations`),
    `unit/tools/legacyHeaderProbe` (3 cases: the modern `header-probe/record` and the root
    `test-helper` loaded without the legacy registrations that `legacySetup` made in the
    file's main registry).

  None of the 6 files mocks a module.
- **Fake timers** (Measured): `unit/clients/AdtClientsWS` (`useFakeTimers`,
  `advanceTimersByTimeAsync`, `getTimerCount`, `useRealTimers` in `finally`) and
  `unit/helpers/lockReleased` (`useFakeTimers` in `beforeEach` and `useRealTimers` in
  `afterEach`, with no advance).
- **The live machinery** (Code). `globalSetup` reads `SAP_PREFLIGHT_TIMEOUT_MS` when its
  module is evaluated, and `SKIP_SAP_PREFLIGHT` and the SAP configuration when it runs. It
  skips when no system is configured, under `SKIP_SAP_PREFLIGHT=1`, or when Jest's
  `testPathPatterns` are all under `unit/`. Otherwise it opens the run's one session
  (retrying while none is free) and publishes its material to `.jest-shared-session.json`
  (`helpers/sharedSession.ts`, `SHARED_SESSION_FILE`). Every file joins through
  `createTestConnection`. `refuseWhileRunOwnsSession` refuses a standalone script while the
  file exists. Six scripts call it (`scripts/print-trace-entry.ts`, `probe-atc.ts`,
  `probe-atc-checkvariant.ts`, `probe-abapunit.ts`, `probe-profiler-contract.ts`,
  `probe-validation-params.ts`). `globalTeardown` logs the session off and forgets the
  file.
- **Scripts** (Code). Root `test` runs adt-clients' `test:unit`, then legacy's `test`, then
  strategies' `test`. `adt-clients`: `test` (`jest --runInBand`; `pretest` runs
  `test:check:integration` and `check:config`), `test:unit`, `test:detached`
  (`bash scripts/run-detached.sh`: `nohup` jest, prints the PID, exits), `test:sequential`
  (groups `class`, `domain`, … `view`, `e2e` passed as Jest patterns, where `view` matches
  no directory and `e2e` holds no test), `test:module` (a name mapped to a pattern), and `shared:*`.
  `scripts/run-chunked.sh` and `run-with-memory.sh` call the Jest binary and are named by no
  script. Legacy: `test`, `test:live` (`pretest:live` → `check:config`), `legacy:*`.
  Strategies: `test`.
- **CI and release** (Code). `ci.yml` has one job, `lint-and-build` (no `name:`), on Node 24
  only: `npm ci --ignore-scripts`, `npm audit --omit=dev --audit-level=moderate`, build,
  `test:check`, `lint:check`, `check:rules`, `npm test`, `check:packed`, `check:publish`,
  `check:publish:root`. The ruleset on the default branch requires the check
  `lint-and-build` (Measured, `gh api …/rulesets`). `release.yml` has three jobs on Node 24,
  each with that audit, a build and a pack, and no test run. The pre-commit hook runs Biome
  only.
- **The audit** (Measured, `npm audit --package-lock-only`, dev included): 0 vulnerabilities.
- **engines** (Code): `adt-clients`, legacy and the root `>=18.0.0`; `adt-strategies` none.
- **Node** (Code, Node's documentation): `mock.module` was added in 22.3.0 and needs
  `--experimental-test-module-mocks`. Node 24 adds its `exports` option and deprecates
  `defaultExport` / `namedExports`. `mock.timers` and `--test-concurrency` predate 22.0.
  `--test-global-setup` is not on 22 (Inference from the documentation; not relied on).
- **Paths** (Measured): 207 uses of `__dirname` in 191 files under `src/__tests__`. No
  production module reads a file by its own location.

## 2. The build

- **One test build per package**, compiled by the package's own `tsc` into `.test-build/`
  (gitignored), which is removed before each build. A new `tsconfig.node-test.json` per
  package extends its `tsconfig.test.json` and sets: emit on, `outDir: .test-build`,
  `noEmitOnError`, `types: ["node"]`, `allowJs: true` (so `helpers/test-helper.js` is built
  beside the modules it `require`s), `checkJs: false` (as today), and no `declaration`.
  All three packages build with rootDir `..`, so a compiled file lies at
  `.test-build/<package>/src/…`. adt-strategies needs it too: its tests import
  adt-clients' test code (`unit/typeCodeScan.ts`) and its assertion helpers (Code).
- **`adt-strategies` gets a test configuration.** Its `tsconfig.json` excludes the tests, and
  it has no `tsconfig.test.json` today (Code). A new `tsconfig.test.json` extends its
  `tsconfig.json` and sets `noEmit`, rootDir `..`, `include: ["src/**/*"]`, and an
  `exclude` that keeps only `node_modules` and `dist`, so the tests are in. Its
  `tsconfig.node-test.json` extends that one as above. Its own `test:check`
  (`tsc -p tsconfig.test.json`) is added beside the check through `adt-clients`, and the
  root `test:check` runs it.
- **While both runners live (steps 1 to 4 of §7.1)**, the two compilations are kept apart:
  - The **test build** (`tsconfig.node-test.json`, `types: ["node"]`) compiles the files on
    the node:test list of §7.1 and the fixed roots in `tools/node-test-roots.json`, plus what
    they import. The test helpers load about 20 modules by a plain `require()`
    (`test-helper.js` and others), which tsc does not follow (Code), so the roots name the
    modules by glob, independently of who owns which test:
    - `include`: every non-test module under the package's `src` (legacy: also adt-clients'
      `src` and `scripts/lib`), the preloads and global setup and teardown among them;
    - `exclude`: the helpers that still use Jest's API or globals (13 in adt-clients, 6 in
      legacy at the start), a list that only shrinks as they move and is empty at step 5;
    - `fixtures`: every standalone fixture a test runs as a separate process (the
      `runIntegrityLogger` fixture, §6.3), and the runner's fixture tree.
    The tsconfig the build runs is generated from the two lists by the test-build script
    (`tools/node-test/build.mjs`), never written by hand. A moved file, a root or a helper
    they import that names a Jest global fails the build.
  - A test reaches a standalone fixture only through `fixturePath(name)`
    (`helpers/packagePaths.ts`). It answers only names in `fixtures` of
    `node-test-roots.json` and fails
    when the compiled file is missing, so a fixture left out of the build fails the test
    that runs it, by name, and never runs a stale or absent file.
  - **Jest** (ts-jest) and **`test:check`** keep `tsconfig.test.json` with
    `types: ["node", "jest"]` over the whole tree, so every file not yet moved stays
    type-checked and runnable, and a moved file is checked by both.
  - A helper imported by files on both runners is runner-neutral, importing neither runner's
    API, before the first file that needs it moves. `node:assert` throws an error that Jest
    reports as a failure (Inference, as in mcp-abap-adt).
- **At step 5 `jest` leaves `types`.** `tsconfig.base.json` and every `tsconfig.test.json`
  name `["node"]`, and the test build's `include` becomes the whole test tree. A test or
  helper that still names a Jest global then fails both the build and `test:check`.
- **Nothing compiled is published.** `.test-build/` is outside every package's `files`, and
  `check:packed` gains a case: a tarball holding a `.test-build/` path fails.
- **Type checking.** `test:check` stays in `adt-clients` and legacy, with the exact and
  integration checks, and `adt-strategies` gains its own (above). The test build is
  a second `tsc` over the same files, with emit on.
- **Paths a test reads.** One helper per package, `helpers/packagePaths.ts`, gives the
  package root, `src` and the test tree. It computes them from the compiled file's position
  in the build and fails at load when the computed root lacks the package's `package.json`.
  Every `__dirname` walk in a test or helper goes through it. Sources and fixtures are read
  from the repository and never copied into the build.

## 3. The runner

### 3.1 Files and fixed arguments

One shared runner, `tools/node-test/runner.mjs` at the root, and in each package a thin
`tools/run-tests.mjs` that hands it the package's layout (where a source file's compiled
twin lies, the preloads, the Jest configuration). The package's npm script names its entry
point (`--entry <name>`, the runner's own argument); the entry points and their rules are
the package's `tools/test-entries.json` (§8). The runner splits the selection by the
ownership list and runs both partitions itself: Jest over its files
(`--runTestsByPath`), node:test over the rest. `nodeTestArguments` in the runner is the one
place the arguments to node are built, in this order:

1. `--experimental-test-module-mocks`, on every Node line;
2. legacy only: `--require <.test-build/…/resolveHook.js>`, then
   `--require <.test-build/…/legacySetup.js>`, so every legacy file's process (unit, live
   and admin alike) resolves `@mcp-abap-adt/adt-clients` and has the legacy registrations
   and test configuration before any test module loads, as Jest's `setupFiles` did;
3. `--test`, `--test-concurrency=1`. No isolation flag: process isolation is node:test's
   default on every line CI runs, and the flag's name differs between them
   (`--experimental-test-isolation` from 22.8.0, `--test-isolation` from 23.6.0; Code, Node's
   documentation). A runner test proves the isolation instead (§3.6);
4. the caller's permitted options (§3.2);
5. the files.

There is no `--test-timeout`, no `--test-force-exit` and no `--test-only`.

### 3.2 The caller's arguments

- **Grammar.** `run-tests.mjs [--env NAME=VALUE]… [option]… [path]…`. An argument that starts
  with `--` is an option. Any other argument is a path.
- **Permitted options**, each with exactly one value given as the next argument:
  `--test-name-pattern`, `--test-skip-pattern`, `--test-reporter`,
  `--test-reporter-destination`. `--env NAME=VALUE` is the runner's own option.
- **Everything else is refused** before anything starts: an unknown option, a permitted one
  without its value, and every option that would change isolation, concurrency, timeouts,
  forced exit or `only` (`--test-concurrency`, `--test-isolation`,
  `--experimental-test-isolation`, `--test-timeout`, `--test-force-exit`, `--test-only`, …). The runner exits
  `2`, naming the argument.
- **Paths** are source paths under the package's `src/`, given as `src/__tests__/…` or
  relative to the test tree (`integration/core/class`, `unit/helpers/caseGate.test.ts`).
  Each is an exact file or directory. There is no pattern, no regex and no fragment. A path
  that does not exist in the source fails, a directory with no `*.test.ts` fails, and so does
  a selection that ends with no file. A selected file of the node:test partition whose
  compiled twin does not exist fails too; a Jest-owned file has none (the transitional build
  compiles only node:test's files, §2) and runs from its source. Each failure exits `1`,
  naming the path.
- **The entry point's rules** (§8) decide which paths it accepts and what it runs without
  one.

### 3.3 Environment

`--env` pairs are applied to the runner's own `process.env` before it loads anything else:
the setup and teardown modules are loaded by dynamic `import` after the arguments are read.
The same environment is then handed to the `node --test` child. Setup, every test file and
teardown therefore see one configuration, `SAP_PREFLIGHT_TIMEOUT_MS` (read at module
evaluation) included.

The environment cannot override the fixed arguments either. The runner starts its child
without `NODE_OPTIONS` and without `NODE_TEST_CONTEXT` in the child's environment, whether
they were inherited or given by `--env`. It does not read or parse either one. Every flag
the child needs is an explicit argument of §3.1, `--experimental-test-module-mocks`
included. So nothing outside the runner can change isolation, concurrency, a timeout or a
preload, in any spelling. The runner ignores `NODE_OPTIONS`, and `RUNNING_TESTS.md` says
so.

### 3.4 Exit, open handles, order

- **Exit.** The runner exits non-zero when setup failed (the tests then do not start), when
  the tests failed, or when teardown failed. Teardown runs in every case where setup
  published material (§5).
- **A file that does not end is the test's defect.** Without `forceExit`, a handle left open
  keeps a file's process alive. Each file found so is fixed, and the fix is named in its
  commit.
- **One file at a time, one case at a time**, in every run. node:test runs a file's tests in
  order by default (Code). `adt-strategies` loses Jest's default parallelism.

### 3.5 Node

The runner refuses a Node below 22.3.0 (the first with `mock.module`), with a fixed message
naming the version needed, before it runs anything. The published packages need only
`>=22` at run time (§9). The 22.3.0 floor is for developing and testing this repository, and
`RUNNING_TESTS.md` states it.

### 3.6 Runner tests

The runner tests are per package, under `src/__tests__/unit/runner/`, so every unit entry
point runs them and CI runs them on both Node versions. Their fixture files are
`*.fixture.ts` under `unit/runner/__fixtures__/`, which no selection discovers. They prove each of
the following:

- the fixed arguments are pinned, in order;
- each refused option is refused, with the exit code and the named argument;
- `--test-concurrency=2`, `--test-isolation=none`, `--experimental-test-isolation=none` and
  `--test-timeout=1` cannot reach node;
- a missing path, an empty directory and an empty selection fail;
- a source path maps to its compiled twin;
- `--env` reaches setup, a test file and teardown alike;
- a failing fixture makes the run non-zero;
- a passing run whose teardown fails is non-zero;
- two fixture files run one after the other, never overlapping, each in a process of its
  own (different `process.pid`, a global set by one not seen by the other), on Node 22 and
  24, also with `NODE_OPTIONS=--test-isolation=none` and with `NODE_TEST_CONTEXT` set in the
  runner's environment;
- a `NODE_OPTIONS` set in the runner's environment or through `--env` reaches no child: a
  fixture file sees `process.env.NODE_OPTIONS` absent and `process.execArgv` holding only
  the arguments of §3.1, on Node 22 and 24;
- a fixture missing from `node-test-roots.json`, or from the build, fails through
  `fixturePath`;
- a legacy fixture file sees the legacy registrations at its first line;
- an admin path is refused by `test` and `test:live`;
- a Node below 22.3.0 is refused (the version check run against a stated version, since CI
  has none that old).

## 4. Sibling packages by name

- **`@mcp-abap-adt/adt-strategies`** keeps resolving through the workspace link to its built
  `dist/`, as under Jest, which has no mapper for it. Building `adt-strategies` stays a
  precondition of `adt-clients`' tests, as in CI today.
- **Legacy reaches `@mcp-abap-adt/adt-clients` through the preloaded resolve hook**
  (mcp-abap-adt's design, written over `Module._resolveFilename`: `module.registerHooks`
  needs Node 22.15, which would break the 22.3.0 floor of §3.5). One table (`tools/sibling-sources.json` in legacy) maps that
  name, and only that name, to `.test-build/adt-clients/src/index.js`. The hook answers that
  name from the table and leaves every other request to Node. Legacy's `tsconfig.test.json`
  `paths` matches the table, and a guard test fails when the two differ. The runner registers
  the same hook in its own process before it loads legacy's setup and teardown. Reason:
  legacy's tests import adt-clients' test helpers by relative path, which load adt-clients'
  compiled sources, so taking `dist/` would load a second copy of every class. A test pins
  that a class reached by name and the same class reached through a helper are one object.
  This is a same-repository sibling under the standing exception.

## 5. The live suites and the one shared SAP session

- **Global setup and teardown run in the runner's process**, before and after
  `node --test`: adt-clients' `globalSetup.js` / `globalTeardown.js`, and legacy's
  `legacyGlobalSetup.js` / `legacyGlobalTeardown.js`, which keep importing
  `legacyTestConfig` themselves before they delegate, as today.
- **Setup takes the selection instead of Jest's `globalConfig`.** Its parameter becomes the
  list of selected source paths. It skips when every path is under `unit/`, when no system is
  configured, or under `SKIP_SAP_PREFLIGHT=1`. Which entry points run setup at all is in §8.
- **Teardown runs whatever the outcome** when setup ran: after failed tests, after a file
  that crashed, and after a setup that failed once it had published material. It is the only
  thing that ends the session.
- **The preflight's bound stays.** `SAP_PREFLIGHT_TIMEOUT_MS` and the wait for a free session
  bound the logon in the harness. They are not a runner timeout on a test (Code).
- **The marker.** `SHARED_SESSION_FILE` stays the one constant that setup, teardown, joining
  and `refuseWhileRunOwnsSession` use, and the six scripts reach it only through
  `refuseWhileRunOwnsSession`. The live harness moves in one commit (§7.1): `globalSetup`,
  `globalTeardown`, `sharedSession`, every integration and admin file of adt-clients, and
  legacy's live and admin files. That commit renames the file to `.test-shared-session.json`
  and updates `.gitignore`. No commit ever has a Jest live run and a node:test live run, so
  two harnesses never disagree about the marker. Until that commit the name is unchanged. A
  test pins that setup, teardown, joining and the refusal all name the one constant, and that
  no other file under `src` or `scripts` names a session-marker file.
- **What a live suite states.** `caseGate`, `BaseTester`'s skips and every "where it runs"
  title keep their words. A skip is node:test's `skip` with the reason, so the reason reaches
  the report.

## 6. Moving a test: the mappings

### 6.1 Structure

- `describe` / `it` / `test` / `before` / `after` / `beforeEach` / `afterEach` come from
  `node:test`. Jest's `beforeAll` / `afterAll` become `before` / `after`.
- `it.each(table)(title, fn)` / `describe.each` / `test.each` become
  `each(it, table)(title, fn)` (`helpers/eachTitle.ts`): a `for … of` over the same table
  calling `it` / `describe` / `test` with the title Jest would have printed, typed with
  overloads reproduced locally from @types/jest's `.each` (written in the helper, nothing
  imported from `@types/jest`, which leaves at step 5) so each callback keeps its parameter
  types (a bare loop loses them). `%s`, `%p`, `%i`, `%d`, `%#` and `$key` are interpolated by `eachTitle`, whose test
  pins Jest's formatting for each placeholder used.
- `jest.setTimeout` is deleted (goal). `jest.It` becomes `typeof it` from `node:test`.

### 6.2 Assertions

All assertions come from `node:assert/strict` or from `helpers/assertions.ts`. The helpers
are mcp-abap-adt's contracts, copied with their tests and extended below. Each helper has a
test with one case per clause, each case failing when its clause is broken. A helper's test
states what the helper checks; matching Jest's matchers in their quirks is no goal (owner).

**Precision.** Each converted assertion checks the same property as the Jest one it
replaces, and is never looser. A helper may be stricter than Jest was (`deepStrictEqual`
where Jest's `toEqual` ignored `undefined`-valued properties, say); a test that then fails
is fixed, or reported to the owner, and the helper is not loosened. What the move keeps is
coverage: every test, its status and its skip reason, compared per system with the Jest
record (§7.2).

| Jest | node:test |
|---|---|
| `toBe(x)` | `assert.equal` (`Object.is`, as Jest) |
| `not.toBe(x)` | `assert.notEqual` |
| `toEqual(x)` | `assertEqual` (helper): Jest's recursive equality, which ignores `undefined`-valued properties, sparse holes and prototype differences, and compares `Date`, `RegExp`, `Map`, `Set` and typed arrays by value |
| `not.toEqual(x)` | `assertNotEqual` (helper), the negation of `assertEqual` |
| `toStrictEqual(x)` | `assert.deepStrictEqual` |
| `toMatchObject(x)` | `assertMatchObject` (helper, mcp-abap-adt's contract: expected keys present, recursive subset, arrays by length and element) |
| `toContain(x)` | on a string, `assert.ok(s.includes(x))`; on an array or iterable, `assertContains` (helper: an element `Object.is` to `x`) |
| `not.toContain(x)` | the negation of each |
| `toContainEqual(x)` | `assertContainsEqual` (helper: an element `assertEqual` to `x`) |
| `toHaveLength(n)` | `assert.equal(value.length, n)` |
| `toHaveProperty(path)` | `assertHasProperty` (helper: the path, dotted or an array, resolves through own and inherited properties; with a value, it is `assertEqual` to it) |
| `not.toHaveProperty(path)` | the negation: the path does not resolve |
| `toBeUndefined()` / `toBeDefined()` | `assert.equal(v, undefined)` / `assert.notEqual(v, undefined)` |
| `toBeNull()` / `not.toBeNull()` | `assert.equal(v, null)` / `assert.notEqual(v, null)` |
| `toBeTruthy()` / `toBeFalsy()` | `assert.ok(v)` / `assert.ok(!v)` |
| `toBeGreaterThan` / `…OrEqual` / `toBeLessThan` / `…OrEqual` | `assertCompare` (helper: both numbers or both bigints, as Jest requires; the message names both values) |
| `toBeCloseTo(x, d = 2)` | `assertCloseTo` (helper: `Math.abs(x - v) < 10 ** -d / 2`, Jest's rule, `Infinity` equal to itself) |
| `toBeInstanceOf(C)` | `assert.ok(v instanceof C)` |
| `toMatch(re)` / `toMatch(s)` | `assert.match(v, re)` / `assert.ok(v.includes(s))` (Jest's string form is "includes") |
| `not.toMatch(…)` | `assert.doesNotMatch` / `!includes` |
| `toThrow(e?)` | `assertThrows` (helper, mcp-abap-adt's contract) |
| `not.toThrow()` | the call made directly: a throw fails the test |
| `rejects.toThrow(e?)` | `assertRejects` (helper) |
| `rejects.toBe` / `rejects.toMatchObject` / `rejects.toBeInstanceOf` | `rejectionOf(p)` (helper: the reason, a fulfilment fails), then the row above |
| `rejects.not.toThrow()` | `rejectionOf(p)`, then the reason asserted not to be an `Error` (Jest's meaning: it rejected with a non-`Error`) |
| `resolves.X` | `await p`, then the row for `X`. A rejection fails the test |
| `toHaveBeenCalled()` / `not.toHaveBeenCalled()` | `assert.ok(m.mock.callCount() > 0)` / `assert.equal(m.mock.callCount(), 0)` |
| `toHaveBeenCalledTimes(n)` | `assert.equal(m.mock.callCount(), n)` |
| `toHaveBeenCalledWith(...a)` | `assertCalledWith(m, ...a)` (helper: some call's arguments are `assertEqual` to `a`, asymmetric matchers honoured, the same length required) |
| `toHaveBeenNthCalledWith(n, ...a)` | `assertNthCalledWith(m, n, ...a)` (helper: call `n`, counted from 1, has arguments `assertEqual` to `a`) |
| `toMatchSnapshot()` | §6.7 |

**Asymmetric matchers** become helper values, which `assertEqual`, `assertMatchObject`,
`assertCalledWith` and `assertNthCalledWith` recognise anywhere in an expected value:
`objectContaining(o)` (a `assertMatchObject`-style subset of `o`, nested values by
`assertEqual`), `arrayContaining(a)` (every element of `a` has an `assertEqual` element),
`stringContaining(s)`, `stringMatching(re | s)`, `any(C)` (`typeof` for primitive wrappers,
`instanceof` otherwise, as Jest), and `anything()` (not `null` or `undefined`). They are a
branded class of this repository, never Jest's.

**Equality is never loosened.** `toEqual` becomes `assertEqual`, which is at least as
strict. The convention "create the rejection expectation before the trigger" stays.

### 6.3 Mock functions, spies and module replacements: three lifetimes

- **Per case: spies.** `jest.spyOn(o, k)` becomes `t.mock.method(o, k, impl?)` on the case's
  own context (`t`, also handed to `beforeEach` / `afterEach`), which node:test restores when
  the case ends (Code, Node's documentation; the first move measures it on Node 22 and 24).
  This covers today's `mockRestore`, `restoreAllMocks` and `afterEach` restores. A spy made
  at file level (outside any case) uses the module tracker and is restored by its own
  `.mock.restore()` in `after`. The global `mock.restoreAll()` and `mock.reset()` are never
  called, so they cannot undo a module replacement. The Jest-return guard (§7.3) refuses
  both.
- **Per file: mock functions.** `jest.fn(impl?)` becomes `mockFn(impl?)`
  (`helpers/mockFn.ts`): a node:test `mock.fn` whose one dispatcher holds Jest's state, a
  queue of one-time answers and the persistent implementation. node keys a one-time answer
  by call number, which cannot express Jest's `mockClear` (the queue kept, the calls
  forgotten). It lives as long as the scope that made it. One made at file level is reset by
  the helpers below wherever today's file resets it.
- **Per file: module replacements** (§6.4) live for the file's process and are never
  restored.
- **`process.stdout.write` is never replaced or captured** (goal). The two tests that do so
  today change as follows:
  - `unit/helpers/baseTesterSteps` reads what `BaseTester` logged during `flowTest`. That
    output comes from `helpers/testProgressLogger.ts`, whose one write (`logImmediate`)
    goes through a module-level sink: `process.stdout.write` by default, and replaced for
    one call by `withProgressSink(sink, fn)`, which restores the default in a `finally`.
    The test records through that sink and asserts on the same text as today. This is test
    code, not production.
  - `unit/helpers/runIntegrityLogger` proves that `createRunIntegrityLogger()` writes
    whatever `AUTH_LOG_LEVEL` says. The logger is `@mcp-abap-adt/logger`'s `DefaultLogger`,
    which writes to the process's own stdout itself (Code). The test therefore runs the
    helper in a child process (`process.execPath` over a compiled fixture that creates the
    logger and logs one line), with `AUTH_LOG_LEVEL` set per case, and asserts on the
    child's real stdout. Nothing in the test file's own process is intercepted.
  - The Jest-return guard (§7.3) refuses a `mock.method` on `process.stdout` and any
    assignment to `process.stdout.write`.
- **The member mapping**, through `helpers/mockFn.ts` (after auth-providers' `mockOnce.ts`):

  | Jest | node:test |
  |---|---|
  | `mockImplementation(f)` | `implement(m, f)` (on a spy not made by `mockFn`: node's `m.mock.mockImplementation(f)`) |
  | `mockReturnValue(v)` | `returns(m, v)`: an implementation returning `v` |
  | `mockResolvedValue(v)` | `resolves(m, v)`: an implementation returning `Promise.resolve(v)` |
  | `mockRejectedValue(e)` | `rejects(m, e)`: an implementation returning `Promise.reject(e)` |
  | `mockImplementationOnce(f)` | `once(m, f)`: appends `f` to the mock's queue of one-time answers |
  | `mockReturnValueOnce` / `mockResolvedValueOnce` / `mockRejectedValueOnce` | `returnsOnce` / `resolvesOnce` / `rejectsOnce` |
  | chained `…Once(a).…Once(b)` | two calls in that order: the queue is consumed first in, first out, then the persistent implementation answers, as Jest |
  | `mockClear()` / `jest.clearAllMocks()` | `clearMock(m)` (helper: `resetCalls()`; implementations and the once-queue kept), applied to every mock function the file holds, which the file lists in one array |
  | `mockReset()` | `resetMock(m)` (helper: calls cleared, once-queue emptied, implementation replaced by a function returning `undefined`, the one given at `mock.fn(impl)` included, as Jest's documentation states for `mockReset`) |
  | `mockRestore()` | per case: automatic; at file level: `m.mock.restore()` |
  | `m.mock.calls` | `callsOf(m)`: each call's arguments |
  | `jest.Mock<F>` / `jest.SpyInstance` | `Mock<F>` from `node:test` |

  `helpers/mockFn.ts`' own test states `mockClear`, `mockReset` and the once-queue as the
  helper implements them.

### 6.4 Module mocks

- **`jest.mock` → `mock.module`** from node:test, as in auth-providers, under
  `--experimental-test-module-mocks` on Node 22 and 24 (§3.1).
- **One helper per mocked module**, under `helpers/moduleMocks/`: `adtHeaders`,
  `testHelper`, `sharedSession`, `lockReleased`, `sessionConfig`, `testLogger`, `adtUtils`.
  The test file imports the helper first, for its effect, before any module under test. The
  helper registers the mock by the module's resolved path, through auth-providers'
  line-independent call (`exports` where `require` then answers it, else `defaultExport` /
  `namedExports`).
- **`requireActual`.** The helper loads the real module before registering, then registers
  the real exports spread with the replaced members, so only the named members are replaced,
  as with `{ ...jest.requireActual(x), member: … }`.
- **Reach.** A pin test per helper, under `src/__tests__/unit/mocking/` (so the unit entry
  points and CI run it on both Node versions), proves that the code
  under test calls the replacement, that a module loaded before the helper keeps the real
  one, and that the replacement lasts for the whole file.
- **No production change.** `core/shared/AdtUtils` is mocked the same way.

### 6.5 A fresh module registry

`jest.isolateModules(fn)` becomes `isolatedRegistry(fn)` (`helpers/isolatedRegistry.ts`). It
saves every entry of `require.cache`, empties the cache, runs `fn`, and puts back exactly the
saved entries, dropping everything `fn` loaded. Every module `fn` requires, transitively, is
then a fresh instance. Node's built-in modules are shared, as under Jest. Globals are not
fresh, as under Jest. Module replacements made by `mock.module` are not used inside it,
because none of the 6 files mocks a module. The helper's test proves three things: a
transitive dependency loaded inside is a different object from the one outside, the outside
one is the same object after, and a throw inside still restores the cache.

Each of the 6 files is decided:

| File | Boundary |
|---|---|
| `unit/helpers/caseGate` | `isolatedRegistry` per case; the environment the case changes is restored in `afterEach`, as today |
| `unit/helpers/emptyStatements` | `isolatedRegistry` per case |
| `unit/helpers/testConfigOverlay` | `isolatedRegistry` for the one case |
| `unit/scripts/errorCorpus` | `isolatedRegistry` for the two cases |
| `legacy unit/helpers/legacyRegistrations` | `isolatedRegistry`: the emptied cache leaves out what `legacySetup` loaded, so "without registrations" holds as under Jest |
| `legacy unit/tools/legacyHeaderProbe` | `isolatedRegistry` for the 3 cases, for the same reason |

The two legacy files rely on the preload's registrations being absent from the fresh
registry, and each gets one case that asserts the absence first.

### 6.6 Fake timers

- `mock.timers` through `helpers/fakeTime.ts`, mcp-abap-adt's helper as measured there:
  `useFakeTimers()` enables `setTimeout`, `setInterval`, `setImmediate` and `Date` (Jest's
  defaults that node:test can fake); `useRealTimers()` resets.
  `advanceTimersByTimeAsync(ms)` runs a real macrotask turn (the real `setImmediate`, held
  before any `enable`), steps fake time to each due timer with a real turn after each step,
  and runs a final turn, so promise continuations settle as under Jest.
  `getTimerCount()` counts the timers scheduled through the faked globals and not yet fired or
  cleared. `nextTick` and `queueMicrotask` stay real (node:test cannot fake them).
- **Per file.** `AdtClientsWS`: as above, with `useRealTimers` in `finally`, as today.
  `lockReleased`: `useFakeTimers` in `beforeEach` and `useRealTimers` in `afterEach`. Its
  claim, that the check waits on no timer, is proven because each case settles with nothing
  advanced.
- **A missed timer fails.** A promise that waits on a fake timer is tracked
  (`track(p)`) and asserted settled after the advance, never awaited bare, so a missed timer
  fails the assertion instead of hanging the file. The real clock is back after every case.

### 6.7 Snapshots

- **Each of the 15 `toMatchSnapshot()` calls becomes a committed expected value**, written in
  the test, or, when it is too large to read there, in a committed fixture module beside it
  (`__expected__/<file>.ts`). The assertion is `assertEqual(received, expected)`.
- **Nothing updates itself.** No run writes or rewrites an expected value, and no update flag
  exists. An expected value changes only by an edit in a commit.
- **The conversion keeps what the snapshot proved.** Jest compared `pretty-format(received)`
  with the stored text. An expected value is accepted only when, under Jest and before Jest
  leaves, `pretty-format(expected)` with Jest's snapshot options equals the stored snapshot
  text byte for byte and `received` passes `toEqual(expected)`. A characterisation test in
  the commit that adds the value records both checks. The `.snap` files and the
  `__snapshots__` directories are then deleted.

## 7. Proving nothing is weakened

### 7.1 Order

The plan puts the steps in this order:

1. the runner, the build and the helpers with their tests;
2. `adt-strategies`;
3. the unit suites of `adt-clients` and legacy;
4. the live harness in one commit (§5);
5. Jest removed.

Until step 5, the unit entry points (the root `test`, `adt-clients`' `test:unit`, legacy's
`test`, `adt-strategies`' `test`) run both runners over disjoint file sets, and a list in each
package says which runner owns which file. A guard test fails when a file is on neither
runner or on both.

An entry point starts a runner only for a partition that holds files. A package that has
fully moved runs the node:test runner alone, and one that has not started runs Jest alone.
The empty-selection failure of §3.2 applies to the entry point's whole selection, never to
an empty partition, so a partition the list leaves empty is skipped, not failed. A test of
the entry-point script pins all three cases: both partitions, Jest's empty, and node:test's
empty.

The live files (integration, admin) are excluded from that rule. They run on Jest
alone until step 4 and on node:test alone from step 4, which moves the whole live harness
and every live file in one commit (§5). So no live file ever runs on both runners, and no
commit runs live suites on both.

The entry points that run live files follow from that:

- **`adt-clients`' `test`** runs unit and integration files, through the shared runner,
  which owns both partitions. Until step 4, the runner first starts Jest over the files the
  list gives Jest, with Jest's global setup and teardown and the shared session as today,
  then `node --test` over the moved unit files, with no global setup or teardown, since a
  unit file opens no session. The second partition runs even when the first failed, and the
  runner's exit is non-zero when either failed. From step 4 the Jest partition is empty and
  skipped (§8).
- **`test:detached`, `test:sequential` and `test:module`** follow `test`.
- **`shared:*`, legacy's `test:live` and `legacy:*`** run live files only, so they run Jest
  alone until step 4 and the node:test runner alone from step 4.

Steps 2 and 3 move every unit file, so from step 4 no file is left on Jest, and step 5 only
removes it. The ownership list's guard also fails when a live file is given to node:test
before step 4, or left with Jest after it.

### 7.2 Inventory parity

Before step 1, an inventory is recorded per entry point:

- each package's unit default set;
- `adt-clients`' `test` set;
- each `shared:*` file;
- legacy's `test:live` set;
- each `legacy:*` file.

Each inventory holds every file and every test title Jest registers (`--listTests`, and a
`--json` run with no SAP configured, in which the live suites register their titles and
skip). After each step, the same inventory is taken from node:test's reporter for what has
moved.

A file or title that is missing, or that appears in another entry point, fails the step. The
one exception is a test that proved nothing and was fixed. That case is listed in
`tools/node-test-renames.json` with its old title, its new title and the reason, and the
list's guard fails on an entry whose new title does not run.

Titles registered only with a system configured are compared in the authorised live runs:
the last Jest live run and the first node:test live run per system kind (onprem, cloud,
legacy), with the same title-set rule. The owner is told when the tree is ready for them, and
the runs wait for the go.

### 7.3 The Jest-return guard

`tools/noJest.js`, run by `check:rules`, with a fixture for each refusal. It fails on:

- a manifest or the lockfile naming `jest`, `ts-jest`, `jest-util`, `@jest/globals`,
  `@types/jest`, any `@jest/*` or `lint-staged`;
- any file named `jest.*.config.*` or `jest.config.*`, or a `jest` key in a `package.json`;
- `.husky/*` naming `lint-staged` or `jest`;
- a `tsconfig*.json` with `jest` in `types`;
- in any `.ts`, `.js` or `.mjs` file under a package's `src`, `scripts` or `tools`: a call or
  member read on the `jest` object, an import of `@jest/globals`, the global `expect`, or a
  `toMatchSnapshot`;
- a `.snap` file or a `__snapshots__` directory anywhere in the tree;
- a call of the global `mock.restoreAll()` or `mock.reset()` (§6.3).

The guard reads files with the TypeScript parser, not with a regex over the text, so comments
and strings that merely mention Jest do not trip it.

### 7.4 Load-bearing checks

Each of these is broken on purpose once in the commit that adds it, shown red, and reverted:
every mock helper, `isolatedRegistry`, `fakeTime`, every assertion helper, the runner's
refusals, the teardown-on-failure path and the guard.

## 8. Entry points

Each row says what runs without a path, which paths are accepted (§3.2: exact source paths),
and whether global setup and teardown run. A path given replaces the default set; it never
narrows it. Options and `--env` are forwarded as §3.2 says, and failures propagate to the npm
exit code.

| Package | Script | Before the runner | Without a path | Paths accepted | Setup/teardown |
|---|---|---|---|---|---|
| root | `test` | — | each package's unit default set, in today's order | none: refused | no |
| `adt-clients` | `test` | `test:check:integration`, `check:config` (today's `pretest`), the test build | `src/__tests__` without `admin/` | under `src/__tests__`, `admin/` refused | yes (§5 decides the skip) |
| `adt-clients` | `test:unit` | the test build | `src/__tests__/unit` | under `unit/` only | no |
| `adt-clients` | `shared:setup` / `teardown` / `check` | the test build | exactly `admin/shared-deps/<name>.test.ts` | none: refused | yes |
| `adt-clients` | `test:detached` | as `test` | as `test` | as `test` | as `test` |
| `adt-clients` | `test:sequential` | as `test` | runs `test` once per group directory (`integration/core/<group>`, `integration/shared`; no `e2e` group, since `e2e/` holds no test), continuing after a failure and exiting non-zero if any group failed | none | per group run, as `test` |
| `adt-clients` | `test:module <name>` | as `test` | — | a name mapped to `integration/core/<name>` (or `integration/shared`); an unknown name or a missing directory is refused | as `test` |
| legacy | `test` | the test build | `src/__tests__` without `integration/` and `admin/` | under `src/__tests__` outside `integration/` and `admin/`, which are refused | no |
| legacy | `test:live` | `check:config`, the test build | `src/__tests__/integration/legacy` | under `integration/legacy` only; `admin/` refused | yes |
| legacy | `legacy:setup` / `status` / `teardown` / `uninstall` | the test build | exactly `admin/legacy-env/<name>.test.ts` | none: refused | yes |
| `adt-strategies` | `test` | the test build | `src` | under `src` | no |

- **`test:detached`** becomes `scripts/run-detached.mjs`, a node script that replaces the bash
  one. It spawns `npm test -- <args>` detached, with its output to `test-run.log` (or
  `DETACHED_LOG`), prints the PID and returns. When the run ends, the child writes the run's
  exit code as the last line of the log (`exit: <code>`), and `RUNNING_TESTS.md` tells the
  reader to look there.
- **Jest patterns are gone.** `test:sequential`'s list loses `view` (no directory), and the
  commit says so. Callers in the docs change to exact paths (§10).
- **The `e2e/` directory is removed** with its README, and so is every reference to it,
  which the plan lists file by file: `jest.config.js`' `/e2e/` ignore,
  `tsconfig.test.integration.json`'s exclude, `scripts/check-doc-imports.js`' doc root,
  `test:sequential`'s group, `src/__tests__/README.md`'s section, and the E2E debug scope.
  The scope is the `e2e` category of `helpers/testLogger.ts`, `createE2ETestsLogger` (called
  nowhere; Measured), `DEBUG_ADT_E2E_TESTS` in the package README and `docs/usage/DEBUG.md`,
  and the two integration-file comments naming it. `CLAUDE.md`'s two e2e lines are part of
  the text proposed to the owner (§10).
- **`scripts/run-chunked.sh` and `run-with-memory.sh`** are deleted (no script names them),
  and the plan checks that no document points at them.
- **No `test:file`.** `npm test -- <path>` and `npm run test:unit -- <path>` already select.

## 9. CI, engines, the audit, dependencies

- **CI on Node 22 and 24.** The job `lint-and-build` in `ci.yml` keeps its id and has no
  `name:`. It runs a matrix over `node-version: ['22', '24']` with the same steps, so GitHub
  reports two checks: **`lint-and-build (22)`** and **`lint-and-build (24)`**. Both are
  required on the default branch, replacing the single `lint-and-build`. The owner sets the
  ruleset, and the PR description names the two checks.
- **The release jobs** stay on Node 24. They run no tests, and their only change is the
  audit.
- **engines.** `engines.node` is `>=22` in `adt-clients`, `adt-clients-legacy` and the root,
  and `adt-strategies` gains `"engines": { "node": ">=22" }`. The 22.3.0 floor of the test
  tooling is the runner's (§3.5), not the published contract.
- **The audit.** `npm audit --audit-level=moderate`, without `--omit=dev`, in `ci.yml` and in
  each of the three release jobs. The comments that justified the exception are removed. An
  advisory that cannot be fixed goes to the owner, never into an exception.
- **Dependencies.** `jest`, `ts-jest`, `@types/jest` and `jest-util` leave the manifests, and
  the three `jest*.config.js` files go. Nothing is added. The lockfile is regenerated by npm,
  and its only `"link": true` entries are the workspace siblings.

## 10. Docs to change

- `packages/adt-clients/docs/development/RUNNING_TESTS.md` (the entry points of §8, the path
  rule, the Node 22.3.0 floor, the detached log's exit line), `RFC_TESTING.md`,
  `TEST_CONFIG_SCHEMA.md`, `docs/usage/DEBUG.md`.
- `docs/architecture/ARCHITECTURE.md`: its "Jest + ts-jest" line.
- `docs/architecture/DECISIONS.md` §5: a new paragraph saying that `forceExit` is gone, with
  the decision's history kept.
- `src/__tests__/README.md`, `integration/README.md`, `examples/README.md`,
  `tools/header-probe/README.md`, and the package README, wherever they show a test command.
- `packages/adt-clients-legacy/README.md`, `docs/LEGACY.md`, `docs/LIVE_TESTING.md`.
- The root `README.md`.
- Comments that name Jest in code and scripts (`sharedSession.ts`, `BaseTester.ts`,
  `test-helper.js`, `legacyTestConfig.ts`, `scripts/legacyTestConfig.js`, `.npmignore`).
- Each package's `CHANGELOG.md` gets an entry, dated on every edit.
- `CLAUDE.md`'s build, test and supply-chain text: the new text goes to the owner for
  approval before it is applied.
- Released migration notes and released CHANGELOG entries stay as they are.

## 11. The migration note

- **`packages/adt-clients/docs/usage/MIGRATION-49.md`** gains a section, "Node 22 or later":
  - **What changed**: `engines.node` is `>=22`, and Node 18 and 20 are no longer supported,
    following SAP BTP Cloud Foundry, which offers Node 22 and 24.
  - **What to do**: run on Node 22 or 24, and if npm enforces engines, upgrade Node before
    installing 49.0.0.

  Nothing else in the published API changes with the test move.
- **`adt-clients-legacy` 0.13.0 and `adt-strategies` 0.30.0**, released with it, say the same
  in their CHANGELOG entries, as a breaking change for 0.x.

## 12. Done when

- `npm run check` passes at the root with every gate it runs today, the Jest-return guard
  added, in both `lint-and-build (22)` and `lint-and-build (24)`.
- The inventories of §7.2 match, with only `node-test-renames.json` entries differing, and the
  live runs of §7.2 are done.
- `npm audit --audit-level=moderate` over the whole tree passes in CI and in a dry run of
  each release job.
- `grep` finds no executable Jest command (`jest `, `npx jest`, `--testPathPattern`) in any
  current document, and the guard finds nothing.
- `.husky/pre-commit` names no `lint-staged`.
- Every dependency range of the three packages resolves on the registry, apart from the
  workspace siblings, which are published first in `publishOrder`. The lockfile has no
  `"link": true` other than the siblings, and no third-party entry resolved from anywhere but
  the registry.
- After the release is published, a clean install of the three packages from the registry,
  in an empty directory outside the repository, on Node 22 and on Node 24, installs them and
  loads each package's entry.
