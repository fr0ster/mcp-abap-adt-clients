// The docs check (tools/noJestInDocs.js, spec §12): a current document with
// an executable Jest command fails, one without passes.
//   node tools/test-noJestInDocs.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { commandFindings, treeFindings } = require('./noJestInDocs');

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`not ok - ${name}\n${error.stack}`);
  }
}

for (const [name, line] of [
  ['npx jest', 'npx jest src/__tests__/unit'],
  ['a bare jest command', '$ jest --runInBand'],
  ['jest in inline code', 'run `jest -c jest.live.config.js` first'],
  ['--testPathPattern', 'npm test -- --testPathPattern unit'],
  ['--testPathPatterns', 'npm test -- --testPathPatterns=unit'],
  ['node_modules/.bin/jest', 'node node_modules/.bin/jest x'],
]) {
  check(`refuses ${name}`, () => {
    assert.equal(commandFindings(line).length, 1, line);
  });
}

for (const [name, line] of [
  ['the word Jest in prose', 'The suite ran on Jest until 49.0.0.'],
  ['a Jest config file named', 'the `jest.config.js` is gone'],
  ['a node:test command', 'npm test -- integration/core/class'],
  ['ts-jest named', 'it was compiled by ts-jest'],
]) {
  check(`passes ${name}`, () => {
    assert.deepEqual(commandFindings(line), []);
  });
}

check(
  'finds a Jest command in a current document, not in a changelog, a released migration note or the work documents',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nojest-docs-'));
    try {
      const write = (f, t) => {
        fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
        fs.writeFileSync(path.join(dir, f), t);
      };
      write('README.md', '# x\n\n    npx jest src\n');
      write('docs/a.md', 'npm test -- unit\n');
      write('packages/p/CHANGELOG.md', 'npx jest was the way\n');
      write('packages/p/docs/usage/MIGRATION-48.md', 'npx jest\n');
      write('docs/superpowers/plans/x.md', 'npx jest\n');
      assert.deepEqual(
        treeFindings(dir).map((f) => f.split(':').slice(0, 2).join(':')),
        ['README.md:3'],
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);

if (failures > 0) process.exit(1);
