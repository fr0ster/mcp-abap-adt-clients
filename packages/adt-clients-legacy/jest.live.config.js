// Live suites against a 7.40 system: src/__tests__/integration/legacy/** and
// the test-environment admin scripts in src/__tests__/admin/legacy-env/**.
// Every one of them runs on node:test now (test:live and legacy:* run
// tools/run-tests.mjs, with the harness's setup and teardown in the runner's
// process), so this configuration selects nothing and carries no harness. It
// leaves with Jest (plan Task 10).
// The files tools/test-owners.json gives to node:test are never Jest's
// (spec §7.1): their patterns are generated from the list, here.
const owners = require('./tools/test-owners.json');
const nodeOwned = Object.entries(owners)
  .filter(([, owner]) => owner === 'node')
  .map(([file]) => `<rootDir>/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  roots: ['<rootDir>/src'],
  testMatch: [
    '<rootDir>/src/__tests__/integration/legacy/**/*.test.ts',
    '<rootDir>/src/__tests__/admin/legacy-env/**/*.test.ts',
  ],
  testTimeout: 900000,
  forceExit: true,
  silent: false,
  verbose: false,
  // As jest.unit.config.js: the type check's tsconfig, and the root
  // package's source for its entry point.
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }],
  },
  moduleNameMapper: {
    '^@mcp-abap-adt/adt-clients$': '<rootDir>/../adt-clients/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/admin/', ...nodeOwned],
  maxWorkers: 1,
  maxConcurrency: 1,
};
