# Plan: the tests run on node:test

Goal: `docs/superpowers/specs/2026-11-18-node-test-goal.md`. Spec:
`docs/superpowers/specs/2026-11-28-node-test-spec.md`. One branch, `refactor/node-test`, one
PR (#317). The plan puts the spec's decisions in order and decides nothing the spec has not
decided. Paths are relative to the package named; a root path is named as such.

## Rules for every task

- **Tests first.** A task writes the tests named under "Tests first", sees them fail for the
  stated reason, and only then makes the change.
- **The gate**, run at the root through npm scripts: `npm run build`, `npm run test:check`,
  `npm run lint:check`, `npm run check:rules`, `npm test`, `npm run check:packed`.
- **Every commit is green on Node 22 and 24.** Before a commit is made, the gate runs on it
  in Docker, in the `node:22` and `node:24` images, over a copy of the git-tracked files
  (`npm ci --ignore-scripts` inside). The commit is made only when both pass. After the push,
  CI's `lint-and-build (22)` and `lint-and-build (24)` must be green too. The one commit
  before the matrix exists is Task 0's first, which adds it. It is gated by Docker on both
  images, and by its own CI run, which is already the matrix. A red job stops the
  plan until it is fixed in that task.
- **No file runs on both runners.** From Task 2 on, each package's ownership list names the
  runner of every test file, and its guard runs in `npm test`.
- **Inventory parity on every move** (spec §7.2). From Task 2 on, every commit that adds,
  moves or changes the ownership of a test file runs the Task 1 comparison for every entry
  point the file belongs to. A missing file or title, one found in another entry point, or a
  stale rename fails the commit. The node:test side is collected with the Task 1 reporter,
  and the Jest side from what Jest still owns.
- **A file that does not end is the test's defect** (spec §3.4). Every task that moves files
  (Tasks 2, 6, 7, 8) finds such files, fixes each, and names the fix in its commit.
- **Load-bearing.** Every rule a task adds is broken once on purpose, seen red and reverted.
  The commit message reports the mutation as Measured.
- **Commits** are small and focused, one logical change each, in English, ending with the
  attribution lines. Each task lists its commits in order. Every one of them passes the
  gate.
- **Live runs** are marked **LIVE**. The owner runs onprem and legacy; cloud may be run by the
  agent. A LIVE step waits for the owner's go, and the agent says when the tree is ready.
- Every new helper and script follows the spec's contract for it. A deviation found while
  implementing stops the task and goes to the owner.

## Tasks

### Task 0. CI on Node 22 and 24, engines, the audit (spec §9, §11)

- **Files:** root `.github/workflows/ci.yml`, `.github/workflows/release.yml`;
  `package.json` of the root and of the three packages;
  `packages/adt-clients/docs/usage/MIGRATION-49.md`; the three CHANGELOGs.
- **Tests first:** `supplyChain.test.ts` gains three cases, each failing on today's tree:
  `engines.node` is `>=22` in every manifest; the CI job's matrix is `['22', '24']`; no
  workflow audit has `--omit=dev`, and each has `--audit-level=moderate`.
- **Work:** the matrix on `lint-and-build` (id kept, no `name:`); the full-tree audit in
  `ci.yml` and the three release jobs, with the exception's comments removed; `engines`;
  the migration note's "Node 22 or later" section; the CHANGELOG entries. The PR description
  names the two required checks for the owner's ruleset.
- **Commits:** `ci: lint-and-build on Node 22 and 24` (first, so every later commit is
  checked by both jobs); `ci: the audit gates the whole tree`; `build: engines node >=22 in every package`; `docs: MIGRATION-49 — Node 22 or
  later`.

### Task 1. Inventories (spec §7.2)

- **Files:** root `tools/node-test-inventory/`: the Jest collector, the node:test collector
  (a reporter module passed through the permitted `--test-reporter` /
  `--test-reporter-destination`), the comparison script, the recorded Jest inventories (one
  JSON per entry point of spec §7.2), `node-test-renames.json` (empty), and their tests in
  `tools/node-test-inventory/test/`, run by `check:rules`.
- **Tests first**, each failing before its part exists:
  - the Jest collector over a fixture tree of two Jest files gives their files and titles;
  - the node:test reporter over a fixture node:test file gives its file and titles,
    including skipped ones and their reasons;
  - the comparison fails on a missing file, on a missing title, and on a file or title found
    in an entry point other than its own;
  - the renames guard fails on an entry whose new title does not run, and on one without a
    reason.
- **Work:** record, under Jest, every file and test title per entry point (`--listTests`, and
  `--json` with no SAP configured): the three unit default sets, `adt-clients`' `test` set,
  each `shared:*` file, legacy's `test:live`, and each `legacy:*` file.
- **Commits:** `test: the inventory collectors and comparison`; `test: the Jest inventories,
  per entry point`.

### Task 2. The build, the runner and the ownership list, together (spec §2, §3, §7.1)

The runner's own tests are the first node:test files. They are owned by node:test, and Jest
excludes them, from the commit that adds them on.

- **Files:** at the root, the shared `tools/node-test/runner.mjs` and
  `tools/node-test/build.mjs`; in each package:
  - `tsconfig.node-test.json` (rootDir `..` in all three), a thin `tools/run-tests.mjs`
    (the package's layout for the shared runner), `tools/test-entries.json` (the entry
    points of spec §8 that use the runner so far) and `tools/node-test-roots.json`
    (`include` globs of every non-test module, `exclude` of the helpers still on Jest,
    `fixtures`);
  - `tools/test-owners.json`: every test file, owned by Jest except the runner's tests;
  - `src/__tests__/helpers/packagePaths.ts` (with `fixturePath`);
  - `src/__tests__/unit/runner/*.test.ts`, which write their fixture packages (test files,
    their compiled twins, setup and teardown modules, a stand-in Jest) into a temporary
    directory, outside every selection;
  - the Jest configurations' `testPathIgnorePatterns`, generated from the list;
  - the unit entry points (`test` / `test:unit` / legacy `test` / strategies `test`) and
    `adt-clients`' `test`, each the shared runner with its entry point. The runner owns both
    partitions: Jest first (for `test`, with its global setup, unchanged), then `node --test`
    over the node:test partition with no setup; an empty partition is skipped, the second runs
    even when the first failed, and the exit is non-zero when either failed.
  - In legacy, also `tools/sibling-sources.json`, the resolve hook (over
    `Module._resolveFilename`), and `legacySetup` as a preload.
  - In `adt-strategies`, also `tsconfig.test.json` (rootDir `..`) and `test:check`.
  - At the root: `test:check`, `.gitignore` (`.test-build/`) and `tools/check-packed.js`.
- **Tests first:**
  - every runner test of spec §3.6. The setup and teardown cases run against the fixture
    setup and teardown modules, so the real `globalSetup` stays as it is until Task 8. The
    legacy case, that a fixture sees the registrations at its first line, runs against the
    real `legacySetup` preload added here;
  - the ownership guard, which fails on a file owned by neither runner or by both, on a live
    file (integration, admin) given to node:test, and on a list that disagrees with the
    Jest ignore patterns;
  - the entry-point script's three partition cases;
  - `packagePaths`' failure at load;
  - `check-packed`'s refusal of a `.test-build/` path;
  - the resolve hook's guard (the table and `paths` agree) and its single-instance pin.
- **Work:** the build of spec §2 with the transitional file list (the list's node:test
  files, the roots' globs and fixtures, and their imports), generated by
  `tools/node-test/build.mjs`. The runner of spec §3.1–§3.5, with setup and teardown
  module paths given per entry point. The scripts gain `test:build`.
- **Mutations:** drop `--test-concurrency=1`; pass `NODE_OPTIONS` through; accept
  `--test-timeout`; let an empty directory pass; give a runner test to Jest as well.
- **Commits**, each green:
  1. `adt-strategies: a test configuration and test:check`;
  2. `check-packed: no .test-build in a tarball`;
  3. per package: `<package>: the test build, the runner, its tests and the ownership list`,
     which adds the runner tests, their ownership and the Jest exclusion in the same commit;
  4. `legacy: the resolve hook and the legacySetup preload`.

### Task 3. The run scripts that follow `test` (spec §7.1, §8)

- **Files:** `adt-clients`' `scripts/run-detached.mjs` (replacing `run-detached.sh`),
  `scripts/run-tests-sequential.js`, `scripts/test-module.js`, and their scripts in
  `package.json`.
- **Tests first:**
  - `test:detached` runs `npm test -- <args>` detached and writes `exit: <code>` as the log's
    last line, shown with a fixture `npm` stand-in;
  - `test:sequential` and `test:module` pass exact paths: an unknown name or a missing
    directory is refused, and `view` is gone;
  - `test:sequential` has no `e2e` group.
- **Work:** all three call `npm test` with exact source paths, which Jest accepts as patterns
  and the runner as paths, so they follow `test` on either runner from now on. The `e2e`
  group leaves for good: `src/__tests__/e2e/` holds only a `README.md` and no test (Measured,
  `git ls-files`), and Jest's `/e2e/` ignore made the group run nothing anyway. Under the
  runner, a directory with no test would fail the selection.
- **Commits:** `scripts: the detached run in node, following npm test`; `scripts: sequential
  and module runs pass exact paths`.

### Task 3a. The empty e2e directory leaves (spec §8)

- **Files**, all in `packages/adt-clients`:
  - `src/__tests__/e2e/README.md`, deleted, and with it the directory;
  - `jest.config.js` (the `/e2e/` ignore) and `tsconfig.test.integration.json` (the
    `src/__tests__/e2e/**/*` exclude);
  - `scripts/check-doc-imports.js` (the e2e README among `DOC_ROOTS`);
  - `scripts/run-tests-sequential.js` (the `e2e` group and its path branch, if Task 3 left
    any);
  - `src/__tests__/README.md` (the `e2e/` section);
  - `src/__tests__/helpers/testLogger.ts` (the `e2e` category and `createE2ETestsLogger`,
    called nowhere);
  - `README.md` and `docs/usage/DEBUG.md` (`DEBUG_ADT_E2E_TESTS`);
  - the comments in `integration/core/dataElement/DataElement.test.ts` and
    `integration/core/serviceDefinition/ServiceDefinition.test.ts` that name it.
- **Tests first:** a case in `supplyChain.test.ts` or the docs check fails while any tracked
  file outside the CHANGELOGs and `docs/superpowers/` names `src/__tests__/e2e`,
  `DEBUG_ADT_E2E_TESTS` or `createE2ETestsLogger`.
- **Work:** the deletions and edits above. `CLAUDE.md` line 43 (`npm test -- e2e`) and line
  158 (the E2E bullet) go into the `CLAUDE.md` proposal of Task 9, to be removed once the
  owner approves the text.
- **Commits:** `test: the empty e2e directory and its references leave`; `test: the unused
  E2E debug scope leaves`.

### Task 4. The shared helpers (spec §6)

- **Files:** in `adt-clients/src/__tests__/helpers/`: `assertions.ts`, `mockFn.ts`
  (`mockFn()` and the member helpers), `eachTitle.ts` (`each(it, table)`, its overloads
  reproduced locally from @types/jest, nothing imported from it), `isolatedRegistry.ts`, `fakeTime.ts`, `moduleMocks/*.ts` (seven), and
  their tests under `unit/helpers/` and `unit/mocking/`, owned by node:test. Also the sink in
  `testProgressLogger.ts` (`withProgressSink`).
- **Tests first:**
  - every clause of every helper contract in spec §6.1–§6.6, one case each, `eachTitle`'s
    Jest formatting of `%s`, `%p`, `%i`, `%d` and `$key` included;
  - that `t.mock.method` is restored at the end of a case, also when it is created in
    `beforeEach`, on Node 22 and 24;
  - the pin tests of each module mock (spec §6.4);
  - the progress sink restoring the default in its `finally`.
- **Mutations:** each helper clause, and a module mock registered after the module under test
  loads.
- **Commits:** one per helper, with its tests and ownership; `test: the progress sink`.
- **Ruling (owner, during Task 8): no characterisation.** Matching Jest's matchers in their
  quirks is no goal: the characterisation tables under Jest and their node:test twin leave,
  and their tables are no expectation. Each converted assertion checks the same property and
  is never looser; a stricter helper stays, and a test it fails is fixed or reported (spec
  §6.2). Coverage is the per-system comparison with the Jest record.

### Task 5. The Jest-return guard, in its transitional form (spec §7.3)

- **Files:** root `tools/noJest.js`, `tools/test-noJest.js`, fixtures under
  `tools/__fixtures__/noJest/`; root `check:rules`.
- **Tests first:** one fixture per refusal of spec §7.3, each refused alone.
- **Work:** the guard applies its source rules (Jest API, `expect`, `toMatchSnapshot`,
  global `mock.restoreAll` / `mock.reset`, `process.stdout` replaced) to every file the
  ownership lists give to node:test. Its manifest, configuration, hook, `types` and `.snap`
  rules are written and tested against fixtures now, and switched on for the tree in
  Task 10.
- **Commits:** `tools: the Jest-return guard and its fixtures`.

### Task 6. adt-strategies moves whole (spec §7.1 step 2)

- **Files:** the 58 test files of `packages/adt-strategies/src` and their ownership entries.
- **Tests first:** none new. The strategies' inventory is the test.
- **Work:** each file is converted by the spec §6 mappings, and ownership is moved to
  node:test in the same commit. Jest's partition of this package is then empty and skipped
  (Task 2). `jest.config.js` and the Jest dependencies stay until Task 10, because
  `tsconfig.test.json` keeps Jest's types until then (spec §2).
- **Gate:** the strategies' node:test inventory matches Task 1 exactly.
- **Commits:** a few, by directory size, each green.

### Task 7. The unit suites of adt-clients and legacy (spec §7.1 step 3)

The work is split into groups, each moved in its own commits and each green. A group is set
by the hardest Jest API a file reaches (spec §6), in this order: plain, spies and mock
functions, the `process.stdout` pair, `isolateModules` (the six files of spec §6.5), module
mocks (the 17 files), fake timers (the two files), snapshots (the seven files).

- **Files:** the 302 + 50 unit files, the two non-test helpers (`caseGate.ts`,
  `supportReadsHarness.ts`), the `__expected__/` modules, the ownership entries, and the
  `.snap` files (deleted with their tests' move).
- **Tests first:**
  - in the `isolateModules` group, before `legacyRegistrations` and `legacyHeaderProbe` move:
    one case in each that asserts that the preload's registrations are absent inside
    `isolatedRegistry` (spec §6.5). It is red until `isolatedRegistry` is used there;
  - in the `process.stdout` group: the child-process fixture for `runIntegrityLogger`, entered
    in `node-test-roots.json`;
  - in the snapshot group: per file, the characterisation test under Jest of spec §6.7 (the
    `pretty-format` byte check and `toEqual`), committed before the value replaces the
    snapshot.
- **Work:**
  - the mappings of spec §6, with ownership moved in the same commit as the file;
  - `jest.setTimeout` is deleted;
  - every `__dirname` walk goes through `packagePaths`;
  - a helper reached by both runners is made runner-neutral before its first importer
    moves.
- **Gate:** per commit, the unit inventories: every moved file and title present, nothing
  duplicated, and only `node-test-renames.json` entries different.
- **Commits:** per group and directory; `test: <file> — fixed, it proved nothing` wherever
  that applies, each also entered in `node-test-renames.json`.

### Task 8. The live harness in one commit (spec §5, §7.1 step 4) — LIVE

- **Before** (**LIVE**): the last Jest live run per system kind (onprem and legacy by the
  owner, cloud by the agent) records the live titles registered with a system configured.
- **Files**, all in one commit:
  - `helpers/globalSetup.ts` (the selection instead of `globalConfig`), `globalTeardown.ts`,
    and `sharedSession.ts` (marker `.test-shared-session.json`);
  - legacy's `legacyGlobalSetup.ts` and `legacyGlobalTeardown.ts`;
  - every integration and admin file of both packages, and their ownership;
  - the guard's phase: live files now must be owned by node:test, and one left with Jest
    fails;
  - the live entry points of spec §8 (`test`, `shared:*`, `test:live`, `legacy:*`), each
    running the runner alone with the real setup and teardown;
  - the Jest configurations without `globalSetup`, `globalTeardown` and `setupFiles`;
  - root `.gitignore`.
- **Tests first**, owned by node:test and red before the commit:
  - setup and teardown against the real modules: teardown after failed tests, after a
    crashed file, and after a failed setup that published material;
  - the skip rule from the selection;
  - the marker constant pin (spec §5);
  - each entry point's selection rules from spec §8 (default set, accepted and refused paths,
    admin paths refused by `test` and `test:live`);
  - the guard's live-phase case.
- **Gate:** the inventories of `shared:*`, `test:live`, `legacy:*` and `adt-clients`'
  `test` match without SAP.
- **Ruling (owner, during Task 8): suite hooks keep Jest's skip.** node:test runs a suite's
  `before` and `after` even when every test in it is skipped (measured on Node 22 and 26;
  `beforeEach` is not run for a skipped test), where Jest runs neither. The live files take
  `before` and `after` from `helpers/liveHooks.ts`: `before` runs on the first test of its
  suite that actually runs, and its error is thrown again for every later one; `after` runs
  only when a test of its suite ran, so only after its `before` ran. Its tests come first,
  red without the helper. Without SAP, `npm test` exits 0.
- **After** (**LIVE**): the first node:test live run per system kind, with the same title
  sets as **Before**. Onprem and legacy are the owner's; cloud is the agent's, with the cloud
  overlay. The owner runs `shared:check` and `legacy:status` once on their systems.
- **Commits:**
  1. `test: the live harness moves to node:test` (the one commit above);
  2. `scripts: the unnamed Jest shell scripts leave` (`run-chunked.sh` and
     `run-with-memory.sh`, which no script names).

### Task 9. Docs (spec §10)

- **Files:** every file named in spec §10, except `CLAUDE.md`.
- **Tests first:** the "no executable Jest command in current docs" check of spec §12, with
  its own fixture test (a document with a Jest command fails, one without passes), added to
  `check:docs` in the task's last commit, together with the last document group. The earlier
  commits fix their groups, and the check is run by hand on them as they go.
- **Work:** document the entry points, the path rule, the Node 22.3.0 floor, that the runner
  ignores `NODE_OPTIONS`, and the detached log's exit line. Add `DECISIONS.md` §5's new
  paragraph, and update the Jest comments in code. `CLAUDE.md`'s new build, test and
  supply-chain text, without its two e2e lines (Task 3a), goes to the owner as a proposal and
  is applied only after approval.
- **Commits:** one per document group; the last also adds the check to `check:docs`.

### Task 10. Jest leaves, in one commit (spec §7.1 step 5, §9)

- **Files**, all in one commit, because each depends on the others:
  - the manifests of the three packages (`jest`, `ts-jest`, `@types/jest`, `jest-util`) and
    their `jest*.config.js`;
  - the root `package-lock.json`, regenerated by `npm install`;
  - `tsconfig.base.json` and every `tsconfig.test.json` (`types: ["node"]`);
  - the test build's `include`, now the whole test tree, generated without the ownership
    list;
  - the ownership lists, their guard and the two-partition scripts, removed, so every entry
    point runs the runner alone;
  - `tools/noJest.js` with every rule switched on for the tree.
- **Tests first:** the guard's manifest, configuration, hook, `types` and `.snap` rules,
  switched on for the tree in a working copy. They fail on the tree before the removal and
  pass after it, in the same commit.
- **Work:** check the lockfile for `"link": true` other than the workspace siblings, and for
  any third-party entry not resolved from the registry.
- **Gate:** the gate above; `npm audit --audit-level=moderate` over the whole tree; every
  inventory of Task 1 matches.
- **Commits:** `build: Jest leaves` (the one commit).

### Task 11. Done (spec §12)

- Every bullet of spec §12 is checked and reported in the PR, each Measured.
- **LIVE**: none beyond Task 8, unless a task after it changed a live file. In that case the
  live runs of Task 8's **After** step are repeated for the kinds touched.
- The goal, spec and plan are deleted before the 49.0.0 release, and what they still owe goes
  into the PR description.
- The clean install of the three packages from the registry, on Node 22 and 24, is run after
  the owner publishes, and is reported on the PR.
