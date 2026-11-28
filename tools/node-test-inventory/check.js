// The inventory check of the move (spec §7.2, plan "Inventory parity on
// every move"): every file node:test owns runs once under the inventory
// reporter, and for each entry point with a recorded Jest inventory the
// titles of the node:test files it selects are compared with the record.
//
//   node tools/node-test-inventory/check.js     # after the packages' test builds
//
// A recorded file or title node:test owns that does not run, or a file that
// runs in an entry point that did not record it, fails the check (exit 1).
// Files still on Jest are not looked for: they have not moved. Recorded
// entry points no runner entry serves yet (the live ones until the live
// harness moves) are skipped.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { compare, fromNodeLines, baseline } = require('./inventory');

const ROOT = path.resolve(__dirname, '..', '..');
/** Recorded entry → the runner entry that serves it, per package. */
const SERVED = {
  'adt-clients': { unit: 'unit', test: 'test' },
  'adt-clients-legacy': { unit: 'unit' },
  'adt-strategies': { unit: 'unit' },
};

async function main() {
  const { select } = await import(
    pathToFileURL(path.join(ROOT, 'tools', 'node-test', 'runner.mjs')).href
  );
  let problems = [];
  for (const [pkg, served] of Object.entries(SERVED)) {
    const dir = path.join(ROOT, 'packages', pkg);
    const owners = JSON.parse(
      fs.readFileSync(path.join(dir, 'tools', 'test-owners.json'), 'utf8'),
    );
    const entries = JSON.parse(
      fs.readFileSync(path.join(dir, 'tools', 'test-entries.json'), 'utf8'),
    );
    const nodeFiles = Object.entries(owners)
      .filter(([, o]) => o === 'node')
      .map(([f]) => f);
    if (nodeFiles.length === 0) continue;
    const out = path.join(os.tmpdir(), `inventory-${pkg}-${process.pid}.jsonl`);
    fs.rmSync(out, { force: true });
    const run = spawnSync(
      process.execPath,
      [
        path.join('tools', 'run-tests.mjs'),
        '--entry',
        Object.values(served).at(-1),
        '--test-reporter',
        path.join(__dirname, 'reporter.mjs'),
        '--test-reporter-destination',
        out,
        ...nodeFiles,
      ],
      { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'ignore', 'inherit'] },
    );
    if (!fs.existsSync(out)) {
      problems.push(
        `${pkg}: the inventory run wrote nothing (exit ${run.status})`,
      );
      continue;
    }
    // Titles per source file: the reporter names the compiled twin.
    const byCompiled = fromNodeLines(fs.readFileSync(out, 'utf8'), dir);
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
