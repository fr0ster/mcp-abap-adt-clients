// The test inventories of the node:test move (spec §7.2): which test files and
// which test titles each entry point runs, recorded under Jest and compared
// with what node:test runs, so no test is lost, duplicated or moved to another
// entry point by the move.
//
//   node tools/node-test-inventory/inventory.js compare <entry>... # from a package directory
//
// An inventory is `{ "<file>": ["<full title>", …] }`: the file relative to
// its package, the titles as Jest prints them (ancestor titles and the test's
// own, joined by one space), sorted. The recorded Jest inventories are the
// `baseline/<package>.<entry>.json` files next to this one.
const fs = require('node:fs');
const path = require('node:path');

/** `{ file: [titles…] }` with the files and the titles sorted. */
function normalised(inventory) {
  const out = {};
  for (const file of Object.keys(inventory).sort()) {
    out[file] = [...inventory[file]].sort();
  }
  return out;
}

/**
 * The inventory of a Jest `--json` report: every test of every file, its full
 * name, whatever its status (a skipped test is still a test the entry point
 * holds).
 */
function fromJestReport(report, packageDir) {
  const out = {};
  for (const result of report.testResults) {
    const file = path
      .relative(packageDir, result.name)
      .split(path.sep)
      .join('/');
    out[file] = (result.assertionResults ?? []).map((a) =>
      [...a.ancestorTitles, a.title].join(' '),
    );
  }
  return normalised(out);
}

/**
 * The inventory from the node:test reporter's lines (`reporter.mjs`): one JSON
 * object per test, `{ file, title }`, the file absolute.
 */
function fromNodeLines(text, packageDir) {
  const out = {};
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue;
    const { file, title } = JSON.parse(line);
    const relative = path.relative(packageDir, file).split(path.sep).join('/');
    if (!(relative in out)) out[relative] = [];
    out[relative].push(title);
  }
  return normalised(out);
}

/**
 * The problems between the recorded inventory of each entry point and what
 * runs now. `expected` and `actual` map an entry point to its inventory.
 * `renames` is `node-test-renames.json`: `{ file, from, to, reason }` entries,
 * each a test fixed because it proved nothing, whose title changed.
 * A problem is a line of text; none means the inventories agree.
 */
function compare(expected, actual, renames) {
  const problems = [];
  const renamed = new Map();
  for (const r of renames) {
    if (!r.reason || r.reason.trim() === '') {
      problems.push(`rename without a reason: ${r.file}: ${r.from}`);
    }
    renamed.set(`${r.file}\n${r.from}`, r.to);
  }
  const usedRenames = new Set();
  const home = new Map();
  for (const [entry, inventory] of Object.entries(expected)) {
    for (const file of Object.keys(inventory)) home.set(file, entry);
  }
  for (const [entry, inventory] of Object.entries(expected)) {
    const now = actual[entry] ?? {};
    for (const [file, titles] of Object.entries(inventory)) {
      const running = new Set(now[file] ?? []);
      if (!(file in now)) {
        problems.push(`${entry}: missing file ${file}`);
        continue;
      }
      for (const title of titles) {
        const to = renamed.get(`${file}\n${title}`);
        if (to !== undefined) {
          usedRenames.add(`${file}\n${title}`);
          if (!running.has(to)) {
            problems.push(
              `${entry}: ${file}: renamed title does not run: ${to}`,
            );
          }
          continue;
        }
        if (!running.has(title)) {
          problems.push(`${entry}: ${file}: missing title: ${title}`);
        }
      }
    }
    for (const [file, titles] of Object.entries(now)) {
      const own = home.get(file);
      if (own !== undefined && own !== entry) {
        problems.push(`${entry}: ${file} belongs to ${own}`);
        continue;
      }
      if (own === undefined) {
        problems.push(`${entry}: ${file} is in no recorded entry point`);
        continue;
      }
      const recorded = new Set(inventory_titles(expected[entry], file));
      const targets = new Set(
        renames.filter((r) => r.file === file).map((r) => r.to),
      );
      for (const title of titles) {
        if (!recorded.has(title) && !targets.has(title)) {
          problems.push(`${entry}: ${file}: title not recorded: ${title}`);
        }
      }
    }
  }
  for (const r of renames) {
    if (!usedRenames.has(`${r.file}\n${r.from}`)) {
      const inAnyRun = Object.values(actual).some((inv) =>
        (inv[r.file] ?? []).includes(r.to),
      );
      if (!inAnyRun) {
        problems.push(`stale rename: ${r.file}: ${r.from} -> ${r.to}`);
      }
    }
  }
  return problems;
}

function inventory_titles(inventory, file) {
  return inventory?.[file] ?? [];
}

/** The recorded baseline of `entry` in `pkg`, or undefined. */
function baseline(pkg, entry) {
  const file = path.join(__dirname, 'baseline', `${pkg}.${entry}.json`);
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : undefined;
}

module.exports = {
  normalised,
  fromJestReport,
  fromNodeLines,
  compare,
  baseline,
};
