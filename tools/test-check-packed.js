// check-packed's rule against compiled tests in a tarball, on its own.
//   node tools/test-check-packed.js
const assert = require('node:assert/strict');
const { testBuildPaths } = require('./check-packed');

assert.deepEqual(testBuildPaths(['dist/index.js', 'README.md']), []);
assert.deepEqual(
  testBuildPaths([
    'dist/index.js',
    '.test-build/adt-clients/src/x.test.js',
    'src/.test-build.tsconfig.json',
  ]),
  ['.test-build/adt-clients/src/x.test.js', 'src/.test-build.tsconfig.json'],
);
console.log('ok - check-packed refuses a compiled test or the test build list');
