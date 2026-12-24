// Every symbol is declared in the package the split assigns it to. Run after
// `npm run build`.
//   node tools/interfaces-adt/check-surface.js                      nothing to check
//   node tools/interfaces-adt/check-surface.js --placement <dir>    one package
//   node tools/interfaces-adt/check-surface.js --placement all      every symbol
//
// Ported from the interfaces repository with `interfaces-adt` (34.9.0): the
// one package of that split developed here, so the one it checks. Its map,
// `package-map.json` beside this file, holds that package's names.
//
// **What this used to check, twice over.** Until 52.0.0 it proved the built
// `@mcp-abap-adt/interfaces` facade exported exactly the 44.0.0 contract —
// names, kinds, declarations and constant values — against
// `tools/baseline-44.0.0.json`, with every addition, removal and change since
// the split written down one by one. When the facade stopped forwarding, it
// proved the opposite: that it forwarded nothing.
//
// The facade is deleted, so neither question exists. What survives is the half
// that never depended on it: is each symbol declared where
// `tools/package-map.json` says it belongs. That is the question the split was
// made to keep answerable, and it is the one that stays worth asking.
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, TOOLS, exportsOf } = require('./lib/exports');

/**
 * The placement problems of `exported` (the entries `exportsOf` answers) of
 * the package `pkg`, against `map`. The map names only packages of this
 * repository, so it cannot say a symbol comes from outside: a mapped export
 * whose declaration belongs to no package of this repository — one under a
 * `node_modules` segment, a registry dependency's — is a problem.
 */
function placementProblems(pkg, exported, map) {
  const problems = [];
  let placed = 0;
  for (const e of exported) {
    const want = map[e.name];
    if (want === undefined) continue;
    placed += 1;
    if (e.packageDir === null)
      problems.push(
        `${e.name} is exported by ${pkg} but declared in no package of this repository (${e.file ?? 'no declaration'}); the map says ${want}`,
      );
    else if (e.packageDir !== want)
      problems.push(
        `${e.name} is exported by ${pkg} but declared in ${e.packageDir}; the map says ${want}`,
      );
    if (want === 'interfaces')
      problems.push(
        `${e.name} is mapped to the deleted facade; give it a package`,
      );
  }
  return { problems, placed };
}

if (require.main === module) {
  const placementArg = process.argv.indexOf('--placement');
  const only = placementArg === -1 ? null : process.argv[placementArg + 1];

  const problems = [];
  const map = JSON.parse(
    fs.readFileSync(path.join(TOOLS, 'package-map.json'), 'utf8'),
  );
  const packages = ['interfaces-adt'];
  let placed = 0;
  if (only) {
    for (const pkg of packages) {
      if (only !== 'all' && only !== pkg) continue;
      const entry = path.join(ROOT, 'packages', pkg, 'dist', 'index.d.ts');
      if (!fs.existsSync(entry)) {
        problems.push(`${pkg} is not built`);
        continue;
      }
      const found = placementProblems(pkg, exportsOf(entry), map);
      problems.push(...found.problems);
      placed += found.placed;
    }
  }

  if (problems.length) {
    for (const p of problems) console.error(p);
    console.error(`${problems.length} problem(s)`);
    process.exit(1);
  }

  console.log(
    only
      ? `surface: placement ok (${only}, ${placed} symbol(s) checked)`
      : 'surface: nothing to check without --placement',
  );
}

module.exports = { placementProblems };
