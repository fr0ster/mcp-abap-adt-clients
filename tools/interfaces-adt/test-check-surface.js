// check-surface's placement rule, against exports of its own.
//   node tools/interfaces-adt/test-check-surface.js
const assert = require('node:assert/strict');
const { placementProblems } = require('./check-surface');

const map = { IOwn: 'interfaces-adt', IMoved: 'interfaces-adt' };
const own = {
  name: 'IOwn',
  file: '/repo/packages/interfaces-adt/dist/IOwn.d.ts',
  packageDir: 'interfaces-adt',
};

// Declared where the map says: nothing.
assert.deepEqual(placementProblems('interfaces-adt', [own], map), {
  problems: [],
  placed: 1,
});

// Redirected to a registry dependency installed under the package: the
// declaration belongs to no package of this repository.
assert.deepEqual(
  placementProblems(
    'interfaces-adt',
    [
      own,
      {
        name: 'IMoved',
        file: '/repo/packages/interfaces-adt/node_modules/dep/dist/index.d.ts',
        packageDir: null,
      },
    ],
    map,
  ).problems,
  [
    'IMoved is exported by interfaces-adt but declared in no package of this repository (/repo/packages/interfaces-adt/node_modules/dep/dist/index.d.ts); the map says interfaces-adt',
  ],
);

// Declared in another package of this repository.
assert.deepEqual(
  placementProblems(
    'interfaces-adt',
    [{ ...own, packageDir: 'adt-clients' }],
    map,
  ).problems,
  [
    'IOwn is exported by interfaces-adt but declared in adt-clients; the map says interfaces-adt',
  ],
);

// An export the map does not name is not placed.
assert.deepEqual(
  placementProblems(
    'interfaces-adt',
    [{ name: 'IUnmapped', file: null, packageDir: null }],
    map,
  ),
  { problems: [], placed: 0 },
);

console.log(
  "ok - check-surface: a mapped export declared outside this repository's packages is a problem",
);
