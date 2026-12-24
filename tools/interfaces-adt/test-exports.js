// lib/exports.js's packageDirOf: which package of this repository declares a
// file — none for a registry dependency installed under a package.
//   node tools/interfaces-adt/test-exports.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { packageDirOf } = require('./lib/exports');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'package-dir-of-'));
try {
  const file = (...segments) => {
    const at = path.join(root, ...segments);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, 'export {};\n');
    return at;
  };
  // The package's own declaration.
  assert.equal(
    packageDirOf(file('packages', 'interfaces-adt', 'src', 'index.ts'), root),
    'interfaces-adt',
  );
  // A registry dependency nested under the package: no package of this
  // repository.
  assert.equal(
    packageDirOf(
      file(
        'packages',
        'interfaces-adt',
        'node_modules',
        '@mcp-abap-adt',
        'interfaces-adt-connection',
        'dist',
        'index.d.ts',
      ),
      root,
    ),
    null,
  );
  // One hoisted to the root's node_modules, and a file of the root itself.
  assert.equal(
    packageDirOf(file('node_modules', 'dep', 'index.d.ts'), root),
    null,
  );
  assert.equal(packageDirOf(file('index.ts'), root), null);
  // A directory named packages inside a dependency is not this repository's.
  assert.equal(
    packageDirOf(
      file('node_modules', 'dep', 'packages', 'x', 'index.d.ts'),
      root,
    ),
    null,
  );
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(
  "ok - packageDirOf: a package's own file, never a registry dependency installed under it",
);
