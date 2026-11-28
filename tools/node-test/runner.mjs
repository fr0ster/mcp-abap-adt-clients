// The node:test runner of every package (spec §3), shared by the packages'
// `tools/run-tests.mjs`, each of which passes its own configuration. The
// package's npm script names the entry point; the person adds the rest.
//
//   node tools/run-tests.mjs --entry <entry> [--env NAME=VALUE]… [option]… [path]…
//
// - An entry point (the package's `tools/test-entries.json`) gives the paths
//   run when none is given, the paths it accepts, and the global setup and
//   teardown it runs (spec §8).
// - A path is an exact source file or directory under the package's `src/`,
//   as `src/__tests__/…` or relative to `src/__tests__/`. No pattern.
// - The selection is split by `tools/test-owners.json`: Jest's files run on
//   Jest (`--runTestsByPath`), node:test's on `node --test` over their compiled
//   twins in `.test-build/`. A partition with no file is skipped; a selection
//   with no file at all fails. Both partitions run even when the first fails.
// - The permitted options: `--test-name-pattern`, `--test-skip-pattern`,
//   `--test-reporter`, `--test-reporter-destination`, each with one value.
//   Anything else that starts with `--` is refused (exit 2), so nothing can
//   change isolation, concurrency, a timeout, forced exit or `only`.
// - The child is started without NODE_OPTIONS and NODE_TEST_CONTEXT: the
//   runner ignores NODE_OPTIONS. Every flag it needs is an argument.
// - `--env` pairs are applied to this process before setup is loaded, and the
//   same environment goes to every child.
// - Node below 22.3.0 (no `mock.module`) is refused.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const PERMITTED = [
  '--test-name-pattern',
  '--test-skip-pattern',
  '--test-reporter',
  '--test-reporter-destination',
];

export const NODE_FLOOR = [22, 3, 0];

/** Whether `version` (`process.versions.node`) is at least the floor. */
export function meetsFloor(version, floor = NODE_FLOOR) {
  const parts = version.split('.').map((n) => Number.parseInt(n, 10));
  for (let i = 0; i < floor.length; i += 1) {
    const have = parts[i] ?? 0;
    if (have > floor[i]) return true;
    if (have < floor[i]) return false;
  }
  return true;
}

/** A refusal: the message and the exit code. */
export class Refusal extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

/**
 * The caller's arguments, read by the grammar of spec §3.2:
 * `[--env NAME=VALUE]… [option value]… [path]…`.
 */
export function parseArguments(argv) {
  const env = {};
  const options = [];
  const paths = [];
  let entry;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--entry') {
      entry = argv[i + 1];
      i += 1;
      if (!entry) throw new Refusal('run-tests: --entry takes a name', 2);
      continue;
    }
    if (arg === '--env') {
      const pair = argv[i + 1] ?? '';
      i += 1;
      const eq = pair.indexOf('=');
      if (eq < 1) {
        throw new Refusal(
          `run-tests: --env takes NAME=VALUE, got "${pair}"`,
          2,
        );
      }
      env[pair.slice(0, eq)] = pair.slice(eq + 1);
      continue;
    }
    if (arg.startsWith('--')) {
      const [name, inline] = arg.split(/=(.*)/s, 2);
      if (!PERMITTED.includes(name)) {
        throw new Refusal(`run-tests: option not permitted: ${name}`, 2);
      }
      let value = inline;
      if (value === undefined) {
        value = argv[i + 1];
        i += 1;
        if (value === undefined || value.startsWith('--')) {
          throw new Refusal(`run-tests: ${name} takes a value`, 2);
        }
      }
      options.push(name, value);
      continue;
    }
    paths.push(arg);
  }
  return { entry, env, options, paths };
}

/** The `*.test.ts` files under `dir`, as paths relative to the package. */
function sourceTests(packageDir, relative) {
  const full = path.join(packageDir, relative);
  if (!statSync(full).isDirectory()) return [relative];
  const out = [];
  for (const entry of readdirSync(full, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '__fixtures__')
      continue;
    const child = path.join(relative, entry.name);
    if (entry.isDirectory()) out.push(...sourceTests(packageDir, child));
    else if (entry.name.endsWith('.test.ts')) out.push(child);
  }
  return out;
}

/** `src/__tests__/x` or `x` (relative to `src/__tests__`) → `src/__tests__/x`. */
export function sourcePath(arg) {
  const p = arg.split(path.sep).join('/').replace(/\/+$/, '');
  if (p.startsWith('src/')) return p;
  return `src/__tests__/${p}`;
}

const under = (p, root) => p === root || p.startsWith(`${root}/`);

/**
 * The source test files an entry point runs for `paths` (spec §8): the
 * defaults when none is given; each path accepted only inside the entry's
 * `accept` roots and outside its `refuse` roots; a missing path, an empty
 * directory and an empty selection refused.
 */
export function select(packageDir, rules, paths) {
  const given = paths.length > 0;
  if (given && rules.paths === false) {
    throw new Refusal('run-tests: this entry point takes no path', 2);
  }
  const chosen = given ? paths.map(sourcePath) : rules.default;
  const files = [];
  for (const p of chosen) {
    if (given) {
      if (!(rules.accept ?? []).some((root) => under(p, root))) {
        throw new Refusal(`run-tests: not accepted here: ${p}`, 1);
      }
      if ((rules.refuse ?? []).some((root) => under(p, root))) {
        throw new Refusal(`run-tests: refused here: ${p}`, 1);
      }
    }
    if (!existsSync(path.join(packageDir, p))) {
      throw new Refusal(`run-tests: ${p} does not exist`, 1);
    }
    const found = sourceTests(packageDir, p)
      .map((f) => f.split(path.sep).join('/'))
      .filter((f) => !(rules.exclude ?? []).some((root) => under(f, root)));
    if (found.length === 0) {
      throw new Refusal(`run-tests: no test under ${p}`, 1);
    }
    files.push(...found);
  }
  const unique = [...new Set(files)].sort();
  if (unique.length === 0) throw new Refusal('run-tests: no test selected', 1);
  return unique;
}

/** The environment a child gets: ours with `--env`, never NODE_OPTIONS or NODE_TEST_CONTEXT. */
export function childEnvironment(base, env) {
  const out = { ...base, ...env };
  delete out.NODE_OPTIONS;
  delete out.NODE_TEST_CONTEXT;
  return out;
}

/** The arguments given to node for the node:test partition, in order (spec §3.1). */
export function nodeTestArguments({ preloads, options, files }) {
  return [
    '--experimental-test-module-mocks',
    ...preloads.flatMap((p) => ['--require', p]),
    '--test',
    '--test-concurrency=1',
    ...options,
    ...files,
  ];
}

/** Jest's equivalents of the permitted options it understands. */
function jestOptions(options) {
  const out = [];
  for (let i = 0; i < options.length; i += 2) {
    if (options[i] === '--test-name-pattern')
      out.push('--testNamePattern', options[i + 1]);
  }
  return out;
}

/**
 * Runs an entry point. `config`: `{ packageDir, buildRoot, compiled(src) →
 * build path, preloads: [build paths], jest: { args } }`.
 */
export async function run(
  config,
  argv,
  io = { log: console.log, error: console.error },
) {
  if (!meetsFloor(process.versions.node)) {
    throw new Refusal(
      `run-tests: Node ${NODE_FLOOR.join('.')} or later is needed to run the tests (this is ${process.versions.node})`,
      2,
    );
  }
  const { entry, env, options, paths } = parseArguments(argv);
  const entries = JSON.parse(
    readFileSync(
      path.join(config.packageDir, 'tools', 'test-entries.json'),
      'utf8',
    ),
  );
  const rules = entry === undefined ? undefined : entries[entry];
  if (rules === undefined)
    throw new Refusal(`run-tests: unknown entry point ${entry}`, 2);
  Object.assign(process.env, env);
  const owners = JSON.parse(
    readFileSync(
      path.join(config.packageDir, 'tools', 'test-owners.json'),
      'utf8',
    ),
  );
  const files = select(config.packageDir, rules, paths);
  const jestFiles = [];
  const nodeFiles = [];
  for (const f of files) {
    const owner = owners[f];
    if (owner === 'node') nodeFiles.push(f);
    else if (owner === 'jest') jestFiles.push(f);
    else
      throw new Refusal(
        `run-tests: ${f} has no owner in tools/test-owners.json`,
        1,
      );
  }
  const childEnv = childEnvironment(process.env, {});
  let failed = false;
  if (jestFiles.length > 0) {
    const jest = path.join(config.repoRoot, 'node_modules', '.bin', 'jest');
    const r = spawnSync(
      jest,
      [
        ...(config.jestArgs?.[rules.jest ?? 'default'] ?? []),
        ...jestOptions(options),
        '--runTestsByPath',
        ...jestFiles,
      ],
      { cwd: config.packageDir, stdio: 'inherit', env: childEnv },
    );
    if (r.status !== 0) failed = true;
  }
  if (nodeFiles.length > 0) {
    const compiled = nodeFiles.map((f) => config.compiled(f));
    for (const [i, c] of compiled.entries()) {
      if (!existsSync(c))
        throw new Refusal(
          `run-tests: ${nodeFiles[i]} has no compiled twin ${c} — run the test build`,
          1,
        );
    }
    for (const p of config.preloads) {
      if (!existsSync(p))
        throw new Refusal(
          `run-tests: the preload ${p} does not exist — run the test build`,
          1,
        );
    }
    let setupRan = false;
    let teardownModule;
    try {
      if (rules.setup) {
        // What the setup needs in this process before it loads (legacy: the
        // resolve hook), as every test file's process gets it by --require.
        const load = createRequire(import.meta.url);
        for (const p of config.hostPreloads ?? []) load(p);
        const setup = await import(
          pathToFileURL(config.compiled(rules.setup)).href
        );
        teardownModule = rules.teardown;
        setupRan = true;
        await (setup.default?.default ?? setup.default)(files);
      }
      const r = spawnSync(
        process.execPath,
        nodeTestArguments({
          preloads: config.preloads,
          options,
          files: compiled,
        }),
        { cwd: config.packageDir, stdio: 'inherit', env: childEnv },
      );
      if (r.status !== 0) failed = true;
    } catch (error) {
      failed = true;
      io.error(
        `run-tests: global setup failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      if (setupRan && teardownModule) {
        try {
          const teardown = await import(
            pathToFileURL(config.compiled(teardownModule)).href
          );
          await (teardown.default?.default ?? teardown.default)();
        } catch (error) {
          failed = true;
          io.error(
            `run-tests: global teardown failed: ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }
    }
  }
  return failed ? 1 : 0;
}

/** The CLI around `run`, for the packages' `tools/run-tests.mjs`. */
export async function main(config) {
  try {
    process.exitCode = await run(config, process.argv.slice(2));
  } catch (error) {
    if (error instanceof Refusal) {
      console.error(error.message);
      process.exitCode = error.code;
      return;
    }
    throw error;
  }
}
