// No globalSetup: nothing here talks to SAP. Every test reads the recorded
// answers in adt-clients' `corpus/adt/` (`answers/`, `debugger/`), which is the whole point — a strategy is judged
// against what the server actually sent, not against a live system's mood.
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
  testMatch: ['<rootDir>/src/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', ...nodeOwned],
  testTimeout: 15000,
};
