# Plan: the tests run on node:test

Goal: `docs/superpowers/specs/2026-11-18-node-test-goal.md`. Spec:
`docs/superpowers/specs/2026-11-28-node-test-spec.md`. One branch, `refactor/node-test`, one
PR (#317). The plan puts the spec's decisions in order and decides nothing the spec has not
decided. Paths are relative to the package named; a root path is named as such.

## Rules for every task

- **Tests first.** A task writes the tests named under "Tests first", sees them fail for the
  stated reason, and only then makes the change.
- **The gate**, run at the root through npm scripts: `npm run build`, `npm run test:check`,
  `npm run lint:check`, `npm run check:rules`, `npm test`, `npm run check:packed`. Locally on
  the installed Node, then in CI on `lint-and-build (22)` and `lint-and-build (24)` after the
  push. A task is done when both CI jobs are green. A red job stops the plan until it is
  fixed in that task.
- **No file runs on both runners.** Each package's ownership list (Task 3) names the runner
  of every test file, and its guard is part of `npm test` from Task 3 on.
- **Load-bearing.** Every rule a task adds is broken once on purpose, seen red and reverted.
  The commit message reports the mutation as Measured.
- **Commits** are small and focused, one logical change each, in English, ending with the
  attribution lines. Each task lists its commits. A task pushes once its gate passes locally,
  and then watches CI.
- **Live runs** are marked **LIVE**. The owner runs onprem and legacy; cloud may be run by the
  agent. A LIVE step waits for the owner's go, and the agent says when the tree is ready.
- Every new helper and script follows the spec's contract for it. A deviation found while
  implementing stops the task and goes to the owner.

## Tasks

### Task 0. Baseline inventories (spec §7.2)

- **Files:** `tools/node-test-inventory/` at the root (a node script, plus the recorded
  inventories as JSON, one per entry point of spec §7.2).
- **Tests first:** the script's own test. A fixture tree with two Jest files is
  inventoried, and a file or title removed from it shows as missing.
- **Work:** record, under Jest, every file and test title per entry point (`--listTests`,
  and `--json` with no SAP configured), for: the three unit default sets, `adt-clients`'
  `test` set, e2e, each `shared:*` file, legacy's `test:live`, and each `legacy:*` file.
- **Gate:** the gate above. The inventories are committed.
- **Commits:** `test: the inventory script`; `test: the Jest inventories, per entry point`.

### Task 1. CI on Node 22 and 24, engines, the audit (spec §9, §11)

- **Files:** root `.github/workflows/ci.yml`, `.github/workflows/release.yml`;
  `package.json` of the root and of the three packages; `packages/adt-clients/docs/usage/MIGRATION-49.md`;
  the three CHANGELOGs.
- **Tests first:** `supplyChain.test.ts` gains three cases: `engines.node` is `>=22` in
  every manifest; the CI job's matrix is `['22', '24']`; no workflow audit has `--omit=dev`
  and each has `--audit-level=moderate`. Each case fails on today's tree.
- **Work:** the matrix on `lint-and-build` (id kept, no `name:`); the full-tree audit in
  `ci.yml` and the three release jobs, with the exception's comments removed; `engines`;
  the migration note's "Node 22 or later" section; the CHANGELOG entries. The PR
  description names the two required checks for the owner's ruleset.
- **Gate:** the gate above. The new checks report on the PR.
- **Commits:** `ci: lint-and-build on Node 22 and 24`; `ci: the audit gates the whole
  tree`; `build: engines node >=22 in every package`; `docs: MIGRATION-49 — Node 22 or
  later`.

### Task 2. The build and the runner, in every package (spec §2, §3)

- **Files:** in each package: `tsconfig.node-test.json`, `tools/run-tests.mjs`,
  `tools/node-test-arguments.mjs` (+ `.d.mts`), `tools/node-test-roots.json`,
  `src/__tests__/helpers/packagePaths.ts`,
  `src/__tests__/unit/runner/*.test.ts` and `unit/runner/__fixtures__/*.fixture.ts`.
  `adt-strategies`: `tsconfig.test.json`, `test:check`. Root `package.json` `test:check`;
  `.gitignore` (`.test-build/`); `tools/check-packed.js`.
- **Tests first:** the runner tests of spec §3.6, every bullet, plus `packagePaths`'
  failure at load and `check-packed`'s refusal of a `.test-build/` path. They start red
  because there is no runner or build.
- **Work:** the build of spec §2 with the transitional `include` (the ownership list is
  empty, so only the fixed roots and the runner's tests compile). The runner of spec
  §3.1–§3.5: the fixed arguments, the closed option set, exact source paths, `--env`
  applied before setup, the child started without `NODE_OPTIONS` and `NODE_TEST_CONTEXT`,
  the exit rules, and the 22.3.0 floor. The scripts gain a `test:build`. No entry point
  runs the runner yet, except a script that runs the runner tests through it, which
  `npm test` calls in each package.
- **Gate:** the gate above, and the runner tests in CI on both Node versions.
- **Mutations:** drop `--test-concurrency=1`; pass `NODE_OPTIONS` through; accept
  `--test-timeout`; let an empty directory pass. Each is seen red.
- **Commits:** one per package for the build; one per package for the runner and its
  tests; `adt-strategies: a test configuration and test:check`; `check-packed: no
  .test-build in a tarball`.

### Task 3. The ownership list and the two-runner unit entry points (spec §7.1, §8)

- **Files:** in each package: `tools/test-owners.json` (every test file and its runner),
  the guard test `unit/runner/owners.test.ts`, and the `test` / `test:unit` scripts. The
  Jest configurations ignore the files the list gives to node:test, through
  `testPathIgnorePatterns` in the configuration, generated from the list, never by a flag.
- **Tests first:** the guard fails on a file owned by neither runner or by both, on a live
  file (integration, e2e, admin) given to node:test, and on a list that disagrees with the
  Jest ignore patterns. The entry-point script's test covers both partitions, Jest's
  partition empty, and node:test's partition empty (spec §7.1).
- **Work:** every file is owned by Jest. The unit entry points run Jest over its partition
  and the runner over its partition, skipping an empty one. `adt-clients`' `test` runs Jest
  (with its global setup) and then the runner over the moved unit files, with no setup.
- **Gate:** the gate above. The inventories of Task 0 match.
- **Commits:** `test: the ownership list and its guard`; `test: the unit entry points run
  both partitions`.

### Task 4. The shared helpers and their characterisation (spec §6)

- **Files:** in `adt-clients/src/__tests__/helpers/`: `assertions.ts`, `mockFn.ts`,
  `eachTitle.ts`, `isolatedRegistry.ts`, `fakeTime.ts`, `moduleMocks/*.ts` (seven), and
  their tests under `unit/helpers/` and `unit/mocking/`. `testProgressLogger.ts`'s sink,
  `withProgressSink`. Legacy: `tools/sibling-sources.json`, the resolve hook, its guard
  test.
- **Tests first:**
  - every clause of every helper contract in spec §6.2–§6.6, one case each;
  - the characterisation tests run under Jest while Jest is installed: Jest's `toEqual`,
    `toMatchObject`, `toThrow`, `toHaveProperty` and `toBeCloseTo` on the cases each helper
    claims, recorded as data, and the helpers' tests assert the same table under node:test;
    Jest 30's `mockClear` / `mockReset` / once-queue table, likewise; `t.mock.method`
    restored at the end of a case, also when created in `beforeEach` (measured on Node 22 and
    24);
  - the pin tests of each module mock (spec §6.4);
  - the resolve hook's single-instance pin (spec §4).
- **Work:** the helpers, as the spec states them. The two legacy preloads go into
  `node-test-roots.json`.
- **Gate:** the gate above.
- **Mutations:** each helper clause, the hook answering a second name, and a module mock
  registered after the module under test loads.
- **Commits:** one per helper (with its tests); `test: the characterisation tables under
  Jest`; `legacy: the resolve hook for adt-clients`; `test: the progress sink`.

### Task 5. The Jest-return guard, in its transitional form (spec §7.3)

- **Files:** root `tools/noJest.js`, `tools/test-noJest.js`, fixtures under
  `tools/__fixtures__/noJest/`; root `check:rules`.
- **Tests first:** one fixture per refusal of spec §7.3, each refused alone.
- **Work:** the guard applies its source rules (Jest API, `expect`, `toMatchSnapshot`,
  global `mock.restoreAll` / `mock.reset`, `process.stdout` replaced) to every file the
  ownership lists give to node:test. Its manifest, configuration, hook, `types` and `.snap`
  rules are written now and switched on in Task 10.
- **Gate:** the gate above.
- **Commits:** `tools: the Jest-return guard and its fixtures`.

### Task 6. adt-strategies moves whole (spec §7.1 step 2)

- **Files:** the 58 test files of `packages/adt-strategies/src`, their ownership entries,
  `jest.config.js` (deleted), its scripts.
- **Tests first:** none new. The inventory of the strategies' unit set is the test.
- **Work:** each file converted by the spec §6 mappings. The package runs the runner alone,
  with Jest's partition empty. Jest leaves this package's manifest.
- **Gate:** the gate above. The strategies' inventory matches Task 0 exactly.
- **Commits:** a few commits by directory size, each green; `adt-strategies: Jest leaves
  the manifest`.

### Task 7. The unit suites of adt-clients and legacy (spec §7.1 step 3)

The task is split into groups, each moved in its own commits, each green, by the hardest
Jest API a file reaches (spec §6), in the order plain → spies and mock functions → the
`process.stdout` pair → `isolateModules` (the six files of spec §6.5) → module mocks (the
17 files) → fake timers (the two files) → snapshots (the seven files).

- **Files:** the 302 + 50 unit files, the two non-test helpers (`caseGate.ts`,
  `supportReadsHarness.ts`), `__expected__/` modules, ownership entries, `.snap` files
  (deleted with their tests' move).
- **Tests first:** for snapshots, the characterisation test under Jest per spec §6.7 (the
  `pretty-format` byte check and `toEqual`), committed before the value replaces the
  snapshot.
- **Work:** the mappings of spec §6. `jest.setTimeout` is deleted. Every `__dirname` walk
  goes through `packagePaths`. A helper reached by both runners is made runner-neutral
  before its first importer moves. A file whose process does not end is fixed, and the fix
  is named.
- **Gate:** per commit, the gate above, plus the unit inventories: every moved file and
  title present, nothing duplicated, only `node-test-renames.json` entries different.
- **Commits:** per group and directory; `test: <file> — fixed, it proved nothing` wherever
  that applies, each also entered in `node-test-renames.json`.

### Task 8. The live harness in one commit (spec §5, §7.1 step 4) — LIVE

- **Before** (**LIVE**): the last Jest live run per system kind (onprem and legacy by the
  owner, cloud by the agent) records the live titles registered with a system configured.
- **Files:** `helpers/globalSetup.ts` (selection instead of `globalConfig`),
  `globalTeardown.ts`, `sharedSession.ts` (marker `.test-shared-session.json`), legacy's
  `legacyGlobalSetup.ts` / `legacyGlobalTeardown.ts`; every integration, e2e and admin file
  of both packages; the live scripts of spec §8 (`test`, `test:detached` as
  `scripts/run-detached.mjs`, `test:sequential`, `test:module`, `shared:*`, `test:live`,
  `legacy:*`); root `.gitignore`; the ownership lists.
- **Tests first:**
  - the runner's setup/teardown cases: teardown on failed tests, on a crashed file, and on a
    failed setup that published material;
  - the skip rule from the selection;
  - the marker constant pin (spec §5);
  - each entry point's selection rules from spec §8 (default set, accepted and refused
    paths, admin paths refused by `test` and `test:live`);
  - `test:detached` writing `exit: <code>` as the log's last line.
- **Work:** one commit moves all of it, so no live file is on Jest after it. The Jest
  configurations lose `globalSetup`, `globalTeardown` and `setupFiles`. `run-chunked.sh`
  and `run-with-memory.sh` are deleted in a commit of their own, and `test:sequential`
  loses `view`.
- **Gate:** the gate above; the inventories of e2e, `shared:*`, `test:live`, `legacy:*` and
  `adt-clients`' `test` match without SAP.
- **After** (**LIVE**): the first node:test live run per system kind, with the same title
  sets as **Before**. Onprem and legacy are the owner's; cloud is the agent's, with the
  cloud overlay. `shared:check` and `legacy:status` run once on their systems by the owner.
- **Commits:** `test: the live harness moves to node:test` (the one commit);
  `scripts: the detached run in node`; `scripts: the unnamed Jest shell scripts leave`.

### Task 9. Docs (spec §10)

- **Files:** every file named in spec §10, except `CLAUDE.md`.
- **Tests first:** the "no executable Jest command in current docs" check of spec §12,
  added to `check:docs` and failing on today's docs.
- **Work:** the entry points, the path rule, the Node 22.3.0 floor, `NODE_OPTIONS` ignored,
  the detached log's exit line, `DECISIONS.md` §5's new paragraph, and the Jest comments in
  code. `CLAUDE.md`'s new build, test and supply-chain text goes to the owner as a
  proposal; it is applied only after approval.
- **Gate:** the gate above.
- **Commits:** one per document group.

### Task 10. Jest leaves (spec §7.1 step 5, §9)

- **Files:** the manifests of `adt-clients` and legacy (`jest`, `ts-jest`, `@types/jest`,
  `jest-util`), their `jest*.config.js`, the root `package-lock.json` (regenerated by npm),
  `tsconfig.base.json` and every `tsconfig.test.json` (`types: ["node"]`), the test build's
  `include` (the whole tree), the ownership lists and the two-runner scripts (gone), and
  `tools/noJest.js` (every rule on).
- **Tests first:** the guard's manifest, configuration, hook, `types` and `.snap` rules
  switched on, failing until the removal lands in the same commit.
- **Work:** the removal; `npm install` regenerates the lockfile; the lockfile is checked for
  `"link": true` other than the workspace siblings and for any third-party entry not resolved
  from the registry.
- **Gate:** the gate above; `npm audit --audit-level=moderate` over the whole tree; every
  inventory of Task 0 matches.
- **Commits:** `build: Jest leaves the manifests and the configurations`; `build: the
  test types name node alone`; `test: the ownership lists leave`.

### Task 11. Done (spec §12)

- Every bullet of spec §12 is checked and reported in the PR, each Measured.
- **LIVE**: none beyond Task 8, unless a task after it changed a live file. In that case the
  live runs of Task 8 **After** are repeated for the kinds touched.
- The goal, spec and plan are deleted before the 49.0.0 release, and what they still owe goes
  into the PR description.
- The clean install of the three packages from the registry, on Node 22 and 24, is run after
  the owner publishes, and is reported on the PR.
