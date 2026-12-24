// check-sibling-ranges' rules, against packages and registries of its own.
// A package is being released when its local version is not on the registry.
//   node tools/test-check-sibling-ranges.js
const assert = require('node:assert/strict');
const { findings, checkedVersions } = require('./check-sibling-ranges');

const pkg = (name, version, manifest = {}) => ({
  name,
  version,
  manifest: { name, version, ...manifest },
});
const registry = (table) => (name) => table[name] ?? [];

// An unchanged package (its version published) with an old range on a
// sibling being released: not released, not checked.
assert.deepEqual(
  findings(
    [pkg('a', '1.3.0'), pkg('b', '1.0.0', { dependencies: { a: '^1.0.0' } })],
    registry({ a: ['1.0.0', '1.2.0'], b: ['1.0.0'] }),
  ),
  [],
);

// Not even a range that no longer admits the sibling's local version.
assert.deepEqual(
  findings(
    [pkg('a', '2.0.0'), pkg('b', '1.0.0', { dependencies: { a: '^1.0.0' } })],
    registry({ a: ['1.0.0'], b: ['1.0.0'] }),
  ),
  [],
);

// A released package whose range admits only the old sibling: refused.
assert.deepEqual(
  findings(
    [
      pkg('a', '2.0.0'),
      pkg('b', '1.1.0', { peerDependencies: { a: '^1.0.0' } }),
    ],
    registry({ a: ['1.0.0'], b: ['1.0.0'] }),
  ),
  ['b peerDependencies a "^1.0.0": does not admit the local 2.0.0'],
);

// A released package, a sibling released with it, and a range that admits
// the sibling's older published versions too: refused.
assert.deepEqual(
  findings(
    [
      pkg('a', '1.3.0'),
      pkg('b', '1.1.0', { devDependencies: { a: '^1.1.0' } }),
    ],
    registry({ a: ['1.0.0', '1.1.0', '1.2.0'], b: ['1.0.0'] }),
  ),
  [
    'b devDependencies a "^1.1.0": the range admits 1.1.0, 1.2.0 from the registry, older than the local 1.3.0',
  ],
);

// The same, with the range starting at the sibling's new version: nothing.
assert.deepEqual(
  findings(
    [pkg('a', '1.3.0'), pkg('b', '1.1.0', { dependencies: { a: '^1.3.0' } })],
    registry({ a: ['1.0.0', '1.2.0'], b: ['1.0.0'] }),
  ),
  [],
);

// A partial release: the sibling's new version is published already, this
// package not yet, and its range still admits the sibling's older versions —
// refused as if the two were released together.
assert.deepEqual(
  findings(
    [pkg('a', '1.2.0'), pkg('b', '1.1.0', { dependencies: { a: '^1.0.0' } })],
    registry({ a: ['1.0.0', '1.1.0', '1.2.0'], b: ['1.0.0'] }),
  ),
  [
    'b dependencies a "^1.0.0": the range admits 1.0.0, 1.1.0 from the registry, older than the local 1.2.0',
  ],
);

// The same partial release, the range raised to the published sibling: nothing.
assert.deepEqual(
  findings(
    [pkg('a', '1.2.0'), pkg('b', '1.1.0', { dependencies: { a: '^1.2.0' } })],
    registry({ a: ['1.0.0', '1.1.0', '1.2.0'], b: ['1.0.0'] }),
  ),
  [],
);

// A sibling never published, released with a package never published.
assert.deepEqual(
  findings(
    [pkg('a', '0.1.0'), pkg('b', '0.1.0', { dependencies: { a: '^0.1.0' } })],
    registry({}),
  ),
  [],
);

// A third-party dependency is not looked at.
assert.deepEqual(
  findings(
    [pkg('b', '1.1.0', { dependencies: { semver: '^7.0.0' } })],
    registry({ b: ['1.0.0'] }),
  ),
  [],
);

// A released package's specifier that is not a range (a link) is a finding.
assert.deepEqual(
  findings(
    [
      pkg('a', '1.0.0'),
      pkg('b', '1.1.0', { dependencies: { a: 'file:../a' } }),
    ],
    registry({ a: ['1.0.0'], b: ['1.0.0'] }),
  ),
  ['b dependencies a "file:../a": not a semver range'],
);

// The registry's answer: one version, a list, and an answer that is not one.
assert.deepEqual(checkedVersions('a', '1.0.0'), ['1.0.0']);
assert.deepEqual(checkedVersions('a', ['1.0.0', '1.1.0']), ['1.0.0', '1.1.0']);
assert.throws(() => checkedVersions('a', ['1.0.0', 'latest']), /"latest"/);
assert.throws(() => checkedVersions('a', [{}]), /\{\}/);

console.log(
  'ok - check-sibling-ranges: only packages being released; local sibling admitted, no older published one; registry answer checked',
);
