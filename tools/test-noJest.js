// The Jest-return guard's rules (tools/noJest.js), each refused alone.
//   node tools/test-noJest.js
//
// The source fixtures are texts given to the parser; the tree fixtures are
// small trees written to a temporary directory, so no fixture of a refused
// form lies in the repository for the guard to find.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { sourceFindings, treeFindings } = require('./noJest');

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

const SOURCE = {
  'the jest object': ['jest.fn();', 'the jest object (jest.fn)'],
  'a member read on jest': [
    'const t: typeof jest.useFakeTimers = x;',
    'the jest object (jest.useFakeTimers)',
  ],
  'an import of @jest/globals': [
    "import { it } from '@jest/globals';",
    'an import of @jest/globals',
  ],
  'a require of @jest/globals': [
    "const g = require('@jest/globals');",
    'a require of @jest/globals',
  ],
  'the global expect': ['expect(1).toBe(1);', 'the global expect'],
  toMatchSnapshot: ['x.toMatchSnapshot();', 'toMatchSnapshot'],
  'mock.restoreAll()': [
    "import { mock } from 'node:test'; mock.restoreAll();",
    'the global mock.restoreAll()',
  ],
  'mock.reset()': [
    "import { mock } from 'node:test'; mock.reset();",
    'the global mock.reset()',
  ],
  'process.stdout replaced by a mock': [
    "t.mock.method(process.stdout, 'write');",
    'process.stdout replaced by a mock',
  ],
  'an assignment to process.stdout.write': [
    'process.stdout.write = () => true;',
    'an assignment to process.stdout.write',
  ],
};
for (const [name, [text, what]] of Object.entries(SOURCE)) {
  check(`refuses ${name}`, () => {
    const found = sourceFindings(text, 'f.ts');
    assert.equal(found.length, 1, found.join('\n'));
    assert.match(
      found[0],
      new RegExp(`: ${what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
    );
  });
}

check('passes node:test code, and Jest named in comments and strings', () => {
  const text = [
    "import assert from 'node:assert/strict';",
    "import { it, mock } from 'node:test';",
    '// jest.fn() used to be here; expect(x) too',
    "const words = 'jest.mock and toMatchSnapshot';",
    "it('t', (t) => { t.mock.method(console, 'log'); const f = mock.fn(); assert.ok(f); });",
  ].join('\n');
  assert.deepEqual(sourceFindings(text, 'f.ts'), []);
});

function tree(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nojest-'));
  for (const [f, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), text);
  }
  try {
    return treeFindings(dir, Object.keys(files));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const TREE = {
  'a jest dependency': [
    { 'package.json': '{"devDependencies":{"jest":"^30"}}' },
    'package.json: devDependencies names jest',
  ],
  'ts-jest': [
    { 'package.json': '{"devDependencies":{"ts-jest":"^29"}}' },
    'package.json: devDependencies names ts-jest',
  ],
  '@types/jest': [
    { 'package.json': '{"devDependencies":{"@types/jest":"^30"}}' },
    'package.json: devDependencies names @types/jest',
  ],
  'an @jest package': [
    { 'package.json': '{"dependencies":{"@jest/globals":"^30"}}' },
    'package.json: dependencies names @jest/globals',
  ],
  'lint-staged': [
    { 'package.json': '{"devDependencies":{"lint-staged":"^15"}}' },
    'package.json: devDependencies names lint-staged',
  ],
  'a jest key': [{ 'package.json': '{"jest":{}}' }, 'package.json: a jest key'],
  'jest in the lockfile': [
    { 'package-lock.json': '{"packages":{"node_modules/jest-util":{}}}' },
    'package-lock.json: node_modules/jest-util',
  ],
  'a jest.config.js': [
    { 'jest.config.js': '' },
    'jest.config.js: a jest configuration',
  ],
  'a jest.unit.config.js': [
    { 'p/jest.unit.config.js': '' },
    'p/jest.unit.config.js: a jest configuration',
  ],
  'the hook naming lint-staged': [
    { '.husky/pre-commit': 'npx lint-staged' },
    '.husky/pre-commit: names jest or lint-staged',
  ],
  'jest in tsconfig types': [
    {
      'tsconfig.json':
        '{ // c\n "compilerOptions": { "types": ["node", "jest"] } }',
    },
    'tsconfig.json: jest in types',
  ],
  'a .snap file': [
    { 'a/__snapshots__/x.test.ts.snap': '' },
    'a/__snapshots__/x.test.ts.snap: a snapshot',
  ],
};
for (const [name, [files, what]] of Object.entries(TREE)) {
  check(`refuses ${name}`, () => assert.deepEqual(tree(files), [what]));
}

check('passes a tree with none of them', () => {
  assert.deepEqual(
    tree({
      'package.json': '{"devDependencies":{"@biomejs/biome":"^2"}}',
      '.husky/pre-commit': 'biome check --staged',
      'tsconfig.json': '{"compilerOptions":{"types":["node"]}}',
    }),
    [],
  );
});

if (failures > 0) {
  console.log(`${failures} failed`);
  process.exit(1);
}
