// Every range a package being released declares on another package of this
// repository requires what this tree builds against.
//
// The workspace links every sibling to its local tree, so the build and the
// tests pass against code the declared range may not require: a package that
// starts using a contract the sibling gained after its last release still
// names the old range, and a consumer installing from the registry gets a
// sibling without it. Nothing else looks at the ranges: the publish script
// compares versions with the registry, the installed-tarball check installs
// one package alone.
//
// What was not changed is not released (the owner's rule). A package is being
// released when its local version is not on the registry; only its ranges are
// checked. A package whose version is already published is not released, and
// its ranges, published as they are, are not looked at.
//
// For each dependency, peer dependency, optional or development dependency of
// a package being released on a sibling:
//
//   1. the range admits the sibling's local version;
//   2. the range admits no published version of the sibling older than its
//      local one, whether the sibling is released now or was already: the
//      package was built and tested against the local sibling, and an older
//      one may lack what it uses. After a partial release (the sibling
//      published, this package not yet), a range still naming the sibling's
//      previous versions is refused just the same.
//
// The registry's answer is outside data: it is read as JSON and every
// version in it must be a valid semver, or the check fails naming it.
//
//   node tools/check-sibling-ranges.js
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const semver = require('semver');

const ROOT = path.resolve(__dirname, '..');

const FIELDS = [
  'dependencies',
  'peerDependencies',
  'optionalDependencies',
  'devDependencies',
];

/**
 * The findings for `packages` (each `{ name, version, manifest }`), with
 * `published(name)` the versions the registry holds for a package.
 */
function findings(packages, published) {
  const local = new Map(packages.map((p) => [p.name, p.version]));
  const registry = new Map();
  const versionsOf = (name) => {
    if (!registry.has(name)) registry.set(name, published(name));
    return registry.get(name);
  };
  const released = (name) => !versionsOf(name).includes(local.get(name));
  const out = [];
  for (const p of packages) {
    if (!released(p.name)) continue;
    for (const field of FIELDS) {
      for (const [dependency, range] of Object.entries(
        p.manifest[field] ?? {},
      )) {
        const version = local.get(dependency);
        if (version === undefined) continue;
        const where = `${p.name} ${field} ${dependency} "${range}"`;
        if (semver.validRange(range) === null) {
          out.push(`${where}: not a semver range`);
          continue;
        }
        if (!semver.satisfies(version, range)) {
          out.push(`${where}: does not admit the local ${version}`);
          continue;
        }
        const older = versionsOf(dependency).filter(
          (v) => semver.lt(v, version) && semver.satisfies(v, range),
        );
        if (older.length > 0) {
          out.push(
            `${where}: the range admits ${older.join(', ')} from the registry, older than the local ${version}`,
          );
        }
      }
    }
  }
  return out;
}

/** The registry's versions of `name`, checked: [] when it has none. */
function registryVersions(name) {
  let text;
  try {
    text = execFileSync(
      'npm',
      ['view', name, 'versions', '--json', '--prefer-online'],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (error) {
    if (`${error.stdout ?? ''}${error.stderr ?? ''}`.includes('E404')) {
      return [];
    }
    throw error;
  }
  return checkedVersions(name, JSON.parse(text));
}

/** The registry's answer as a list of valid versions, or a throw naming it. */
function checkedVersions(name, answer) {
  const list = Array.isArray(answer) ? answer : [answer];
  for (const v of list) {
    if (typeof v !== 'string' || semver.valid(v) === null) {
      throw new Error(
        `the registry answered ${JSON.stringify(v)} among the versions of ${name}`,
      );
    }
  }
  return list;
}

/** This repository's packages, from the root's workspaces. */
function workspacePackages() {
  const root = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
  );
  const out = [];
  for (const pattern of root.workspaces) {
    if (!pattern.endsWith('/*')) {
      throw new Error(`workspace pattern ${pattern} is not <dir>/*`);
    }
    const dir = path.join(ROOT, pattern.slice(0, -2));
    for (const entry of fs.readdirSync(dir).sort()) {
      const file = path.join(dir, entry, 'package.json');
      if (!fs.existsSync(file)) continue;
      const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      out.push({ name: manifest.name, version: manifest.version, manifest });
    }
  }
  return out;
}

if (require.main === module) {
  const found = findings(workspacePackages(), registryVersions);
  if (found.length > 0) {
    console.error(
      'sibling ranges: a package being released has a range that does not require what this tree builds against:',
    );
    for (const line of found) console.error(`  ${line}`);
    console.error(
      'Raise the range (and the version it names) in the release that ships the change.',
    );
    process.exit(1);
  }
  console.log(
    "sibling ranges: every package being released admits its siblings' local versions, and no older published one",
  );
}

module.exports = {
  findings,
  checkedVersions,
  workspacePackages,
  registryVersions,
};
