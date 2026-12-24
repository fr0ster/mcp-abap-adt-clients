// check-sibling-ranges' rules, against packages and registries of its own.
//   node tools/test-check-sibling-ranges.js
const assert = require('node:assert/strict');
const { findings, checkedVersions } = require('./check-sibling-ranges');

const pkg = (name, version, manifest = {}) => ({
  name,
  version,
  manifest: { name, version, ...manifest },
});
const registry = (table) => (name) => table[name] ?? [];

// A range that admits the local version, which is published: nothing.
assert.deepEqual(
  findings(
    [pkg('a', '1.2.0'), pkg('b', '2.0.0', { dependencies: { a: '^1.0.0' } })],
    registry({ a: ['1.0.0', '1.1.0', '1.2.0'] }),
  ),
  [],
);

// A range that does not admit the local version.
assert.deepEqual(
  findings(
    [
      pkg('a', '2.0.0'),
      pkg('b', '1.0.0', { peerDependencies: { a: '^1.0.0' } }),
    ],
    registry({ a: ['1.0.0'] }),
  ),
  ['b peerDependencies a "^1.0.0": does not admit the local 2.0.0'],
);

// The local version is not published, and the range admits older ones.
assert.deepEqual(
  findings(
    [
      pkg('a', '1.3.0'),
      pkg('b', '1.0.0', { devDependencies: { a: '^1.1.0' } }),
    ],
    registry({ a: ['1.0.0', '1.1.0', '1.2.0'] }),
  ),
  [
    'b devDependencies a "^1.1.0": the local 1.3.0 is not published, and the range admits 1.1.0, 1.2.0 from the registry',
  ],
);

// The local version is not published, and the range starts at it: nothing.
assert.deepEqual(
  findings(
    [pkg('a', '1.3.0'), pkg('b', '1.0.0', { dependencies: { a: '^1.3.0' } })],
    registry({ a: ['1.0.0', '1.2.0'] }),
  ),
  [],
);

// A sibling never published: nothing older to admit.
assert.deepEqual(
  findings(
    [pkg('a', '0.1.0'), pkg('b', '1.0.0', { dependencies: { a: '^0.1.0' } })],
    registry({}),
  ),
  [],
);

// A third-party dependency is not looked at, nor is the registry asked.
assert.deepEqual(
  findings([pkg('b', '1.0.0', { dependencies: { semver: '^7.0.0' } })], () => {
    throw new Error('asked the registry');
  }),
  [],
);

// A specifier that is not a range (a link) is a finding.
assert.deepEqual(
  findings(
    [
      pkg('a', '1.0.0'),
      pkg('b', '1.0.0', { dependencies: { a: 'file:../a' } }),
    ],
    registry({ a: ['1.0.0'] }),
  ),
  ['b dependencies a "file:../a": not a semver range'],
);

// The registry's answer: one version, a list, and an answer that is not one.
assert.deepEqual(checkedVersions('a', '1.0.0'), ['1.0.0']);
assert.deepEqual(checkedVersions('a', ['1.0.0', '1.1.0']), ['1.0.0', '1.1.0']);
assert.throws(() => checkedVersions('a', ['1.0.0', 'latest']), /"latest"/);
assert.throws(() => checkedVersions('a', [{}]), /\{\}/);

console.log(
  'ok - check-sibling-ranges: local version admitted, no older published one when unpublished, registry answer checked',
);
