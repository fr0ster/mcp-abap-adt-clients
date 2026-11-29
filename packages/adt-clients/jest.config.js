// The files tools/test-owners.json gives to node:test are never Jest's
// (spec §7.1): their patterns are generated from the list, here, so no flag
// can bring them back.
const owners = require('./tools/test-owners.json');
const nodeOwned = Object.entries(owners)
  .filter(([, owner]) => owner === 'node')
  .map(([file]) => `<rootDir>/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // No globalSetup or globalTeardown: the live harness runs in the node:test
  // runner's process (tools/run-tests.mjs, spec §5); Jest keeps only
  // jestCharacterisation until it leaves (plan Task 10).
  testMatch: [
    '**/__tests__/**/*.test.[tj]s',
    '**/*.test.[tj]s',
    '**/__tests__/**/*.integration.test.[tj]s',
    '!**/**/index.test.[tj]s', // No tests for index.ts files
  ],
  testTimeout: 900000, // 15 minutes - allows for long-running integration tests when running all tests sequentially (CDS unit tests can take 2+ minutes, and sequential execution means all tests run one by one)
  forceExit: true,
  silent: false, // Show test output
  verbose: false, // Don't show individual test names unless failed
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  roots: ['<rootDir>/src'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/index.ts', // Exclude index.ts files that only re-export
    '!src/index.ts',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/admin/', // Admin scripts (setup/teardown shared deps) — run via npm run shared:*
    ...nodeOwned,
  ],
  // Force sequential execution for all tests (single worker, no parallelism)
  // Integration tests MUST run sequentially to avoid conflicts with shared SAP objects
  maxWorkers: 1, // Only 1 worker process
  maxConcurrency: 1, // Only run 1 test at a time (even within same file)
  // This ensures tests run one by one, preventing log interleaving
};
