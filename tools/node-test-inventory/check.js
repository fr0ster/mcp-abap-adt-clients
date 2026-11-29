// The inventory check of the move (spec §7.2, plan "Inventory parity on
// every move"): every entry point with a recorded Jest inventory runs its
// default selection under the inventory reporter, with no system configured
// (an entry whose files an earlier one covered is not run twice), and the
// titles of the node:test files it selects are compared with the record.
//
//   node tools/node-test-inventory/check.js     # after the packages' test builds
//
// A recorded file or title node:test owns that does not run, or a file that
// runs in an entry point that did not record it, fails the check (exit 1).
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { compare, fromNodeLines, baseline } = require('./inventory');

const ROOT = path.resolve(__dirname, '..', '..');
/** Recorded entry → the runner entry that serves it, per package. */
const SERVED = {
  'adt-clients': {
    unit: 'unit',
    test: 'test',
    'shared-setup': 'shared-setup',
    'shared-teardown': 'shared-teardown',
    'shared-check': 'shared-check',
  },
  'adt-clients-legacy': {
    unit: 'unit',
    live: 'live',
    'legacy-setup': 'legacy-setup',
    'legacy-status': 'legacy-status',
    'legacy-teardown': 'legacy-teardown',
    'legacy-uninstall': 'legacy-uninstall',
  },
  'adt-strategies': { unit: 'unit' },
};

async function main() {
  const { select } = await import(
    pathToFileURL(path.join(ROOT, 'tools', 'node-test', 'runner.mjs')).href
  );
  let problems = [];
  for (const [pkg, served] of Object.entries(SERVED)) {
    const dir = path.join(ROOT, 'packages', pkg);
    const entries = JSON.parse(
      fs.readFileSync(path.join(dir, 'tools', 'test-entries.json'), 'utf8'),
    );
    // Every test file of the package, as the test build compiles them.
    const testFiles = (d) =>
      fs
        .readdirSync(path.join(dir, d), { withFileTypes: true })
        .flatMap((e) =>
          e.isDirectory()
            ? e.name === 'node_modules'
              ? []
              : testFiles(`${d}/${e.name}`)
            : e.name.endsWith('.test.ts')
              ? [`${d}/${e.name}`]
              : [],
        );
    const nodeFiles = testFiles('src');
    // Each entry point runs its own default selection, the way its npm
    // script does (with its setup and teardown, which skip: no system is
    // configured here), except one whose files an entry run before already
    // covered (adt-clients' unit set is inside its test set).
    // One reporter file per entry run (a destination is written afresh).
    const outs = [];
    const ordered = Object.values(served)
      .map((entry) => ({ entry, files: select(dir, entries[entry], []) }))
      .sort((a, b) => b.files.length - a.files.length);
    const covered = new Set();
    let wrote = true;
    for (const { entry, files } of ordered) {
      if (files.every((f) => covered.has(f))) continue;
      for (const f of files) covered.add(f);
      const out = path.join(
        os.tmpdir(),
        `inventory-${pkg}-${entry}-${process.pid}.jsonl`,
      );
      fs.rmSync(out, { force: true });
      outs.push(out);
      const run = spawnSync(
        process.execPath,
        [
          path.join('tools', 'run-tests.mjs'),
          '--entry',
          entry,
          '--test-reporter',
          path.join(__dirname, 'reporter.mjs'),
          '--test-reporter-destination',
          out,
        ],
        {
          cwd: dir,
          encoding: 'utf8',
          stdio: ['ignore', 'ignore', 'inherit'],
          env: {
            ...process.env,
            MCP_ENV_PATH: path.join(os.tmpdir(), 'inventory-no-env'),
            SKIP_SAP_PREFLIGHT: '1',
          },
        },
      );
      if (!fs.existsSync(out)) {
        problems.push(
          `${pkg} ${entry}: the inventory run wrote nothing (exit ${run.status})`,
        );
        wrote = false;
      }
    }
    if (!wrote) continue;
    // Titles per source file: the reporter names the compiled twin.
    const byCompiled = fromNodeLines(
      outs.map((o) => fs.readFileSync(o, 'utf8')).join(''),
      dir,
    );
    const titles = {};
    for (const [compiled, list] of Object.entries(byCompiled)) {
      const source = nodeFiles.find((f) =>
        compiled.endsWith(f.replace(/\.ts$/, '.js')),
      );
      if (source) titles[source] = list;
    }
    const expected = {};
    const actual = {};
    for (const [recorded, entry] of Object.entries(served)) {
      const record = baseline(pkg, recorded);
      if (!record) continue;
      expected[recorded] = record;
      const selected = new Set(select(dir, entries[entry], []));
      actual[recorded] = Object.fromEntries(
        Object.entries(titles).filter(([f]) => selected.has(f)),
      );
    }
    const renames = JSON.parse(
      fs.readFileSync(path.join(__dirname, 'node-test-renames.json'), 'utf8'),
    );
    problems = problems.concat(
      compare(
        expected,
        actual,
        renames.filter((r) => r.package === pkg),
        new Set(nodeFiles),
      ).map((p) => `${pkg} ${p}`),
    );
    console.log(
      `  ${pkg}: ${Object.keys(titles).length} node:test files inventoried`,
    );
  }
  if (problems.length > 0) {
    console.error(
      `inventory check:\n${problems.map((p) => `  ${p}`).join('\n')}`,
    );
    process.exit(1);
  }
  console.log('  ok  the inventories agree');
}

main();
