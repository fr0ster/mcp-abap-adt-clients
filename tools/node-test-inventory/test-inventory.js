// The inventory tools of the node:test move, each part on its own.
//   node tools/node-test-inventory/test-inventory.js
//
// - the Jest collector reads a Jest `--json` report into files and titles;
// - the node:test reporter, run for real over a fixture file, gives the same
//   shape, skipped tests and nested suites included;
// - the comparison fails on a missing file, a missing title, a file found in
//   another entry point, and a title nobody recorded;
// - the renames guard fails on a rename without a reason, on one whose new
//   title does not run, and on a stale one.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fromJestReport, fromNodeLines, compare } = require('./inventory');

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

check(
  'the Jest collector reads files and full titles, whatever the status',
  () => {
    const pkg = '/repo/packages/p';
    const report = {
      testResults: [
        {
          name: `${pkg}/src/__tests__/unit/b.test.ts`,
          assertionResults: [
            {
              ancestorTitles: ['outer', 'inner'],
              title: 'two',
              status: 'passed',
            },
            { ancestorTitles: [], title: 'one', status: 'pending' },
          ],
        },
        {
          name: `${pkg}/src/__tests__/unit/a.test.ts`,
          assertionResults: [
            { ancestorTitles: ['s'], title: 't', status: 'failed' },
          ],
        },
      ],
    };
    assert.deepEqual(fromJestReport(report, pkg), {
      'src/__tests__/unit/a.test.ts': ['s t'],
      'src/__tests__/unit/b.test.ts': ['one', 'outer inner two'],
    });
  },
);

check(
  'the node:test reporter lists every test with its suites, skipped ones too',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-'));
    try {
      const file = path.join(dir, 'fixture.test.js');
      fs.writeFileSync(
        file,
        [
          "const { describe, it } = require('node:test');",
          "describe('outer', () => {",
          "  describe('inner', () => { it('two', () => {}); });",
          "  it('skipped', { skip: 'no system' }, () => {});",
          '});',
          "it('one', () => {});",
          '',
        ].join('\n'),
      );
      fs.writeFileSync(
        path.join(dir, 'register.js'),
        "const { it } = require('node:test'); exports.register = (n) => it(n, () => {});\n",
      );
      fs.appendFileSync(
        file,
        "describe('helper', () => { require('./register').register('registered'); });\n",
      );
      const out = path.join(dir, 'out.jsonl');
      const run = spawnSync(
        process.execPath,
        [
          '--test',
          `--test-reporter=${path.join(__dirname, 'reporter.mjs')}`,
          `--test-reporter-destination=${out}`,
          file,
        ],
        { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } },
      );
      assert.equal(run.status, 0, run.stderr);
      assert.deepEqual(fromNodeLines(fs.readFileSync(out, 'utf8'), dir), {
        'fixture.test.js': [
          'helper registered',
          'one',
          'outer inner two',
          'outer skipped',
        ],
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);

check(
  'the node:test reporter gives a helper-registered top-level test to the file that ran it, the first file of the run included',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-'));
    try {
      fs.writeFileSync(
        path.join(dir, 'skip.js'),
        "const { it } = require('node:test');\nexports.skipping = (reason) => (name) => it(name, { skip: reason });\n",
      );
      // The helper-only file runs first (node:test runs the files in name
      // order) and enqueues every later file before its own test reports.
      fs.writeFileSync(
        path.join(dir, 'a.test.js'),
        "require('./skip').skipping('case not enabled')('a1');\n",
      );
      for (const name of ['b', 'c']) {
        fs.writeFileSync(
          path.join(dir, `${name}.test.js`),
          `const { it } = require('node:test');\nit('${name}1', () => {});\n`,
        );
      }
      const out = path.join(dir, 'out.jsonl');
      const run = spawnSync(
        process.execPath,
        [
          '--test',
          '--test-concurrency=1',
          `--test-reporter=${path.join(__dirname, 'reporter.mjs')}`,
          `--test-reporter-destination=${out}`,
          path.join(dir, 'a.test.js'),
          path.join(dir, 'b.test.js'),
          path.join(dir, 'c.test.js'),
        ],
        { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } },
      );
      assert.equal(run.status, 0, run.stderr);
      assert.deepEqual(fromNodeLines(fs.readFileSync(out, 'utf8'), dir), {
        'a.test.js': ['a1'],
        'b.test.js': ['b1'],
        'c.test.js': ['c1'],
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);

const RECORDED = {
  unit: { 'a.test.ts': ['x', 'y'], 'b.test.ts': ['z'] },
  live: { 'c.test.ts': ['w'] },
};

check(
  'the comparison passes when every file and title runs where recorded',
  () => {
    assert.deepEqual(compare(RECORDED, structuredClone(RECORDED), []), []);
  },
);

check('the comparison fails on a missing file', () => {
  const now = structuredClone(RECORDED);
  delete now.unit['b.test.ts'];
  assert.deepEqual(compare(RECORDED, now, []), [
    'unit: missing file b.test.ts',
  ]);
});

check('the comparison fails on a missing title', () => {
  const now = structuredClone(RECORDED);
  now.unit['a.test.ts'] = ['x'];
  assert.deepEqual(compare(RECORDED, now, []), [
    'unit: a.test.ts: missing title: y',
  ]);
});

check('the comparison fails on a file found in another entry point', () => {
  const now = structuredClone(RECORDED);
  now.unit['c.test.ts'] = ['w'];
  assert.deepEqual(compare(RECORDED, now, []), [
    'unit: c.test.ts belongs to live',
  ]);
});

check('the comparison allows a title or a file added since the record', () => {
  const now = structuredClone(RECORDED);
  now.unit['b.test.ts'] = ['z', 'new'];
  now.unit['new.test.ts'] = ['n'];
  assert.deepEqual(compare(RECORDED, now, []), []);
});

check('the comparison looks only for the files in its scope', () => {
  const now = { unit: { 'a.test.ts': ['x', 'y'] }, live: {} };
  assert.deepEqual(compare(RECORDED, now, [], new Set(['a.test.ts'])), []);
  assert.deepEqual(
    compare(RECORDED, now, [], new Set(['a.test.ts', 'b.test.ts'])),
    ['unit: missing file b.test.ts'],
  );
});

check('a file recorded in two entry points runs in both', () => {
  const recorded = {
    unit: { 'a.test.ts': ['x'] },
    test: { 'a.test.ts': ['x'] },
  };
  assert.deepEqual(compare(recorded, structuredClone(recorded), []), []);
});

check('a rename with a reason lets the new title stand for the old', () => {
  const now = structuredClone(RECORDED);
  now.unit['a.test.ts'] = ['x', 'y fixed'];
  const renames = [
    { file: 'a.test.ts', from: 'y', to: 'y fixed', reason: 'proved nothing' },
  ];
  assert.deepEqual(compare(RECORDED, now, renames), []);
});

check('a rename without a reason is refused', () => {
  const now = structuredClone(RECORDED);
  now.unit['a.test.ts'] = ['x', 'y fixed'];
  const renames = [{ file: 'a.test.ts', from: 'y', to: 'y fixed', reason: '' }];
  assert.deepEqual(compare(RECORDED, now, renames), [
    'rename without a reason: a.test.ts: y',
  ]);
});

check('a rename whose new title does not run is refused', () => {
  const now = structuredClone(RECORDED);
  now.unit['a.test.ts'] = ['x'];
  const renames = [
    { file: 'a.test.ts', from: 'y', to: 'y fixed', reason: 'proved nothing' },
  ];
  assert.deepEqual(compare(RECORDED, now, renames), [
    'unit: a.test.ts: renamed title does not run: y fixed',
  ]);
});

check('a stale rename, of a title never recorded, is refused', () => {
  const renames = [
    { file: 'a.test.ts', from: 'gone', to: 'also gone', reason: 'r' },
  ];
  assert.deepEqual(compare(RECORDED, structuredClone(RECORDED), renames), [
    'stale rename: a.test.ts: gone -> also gone',
  ]);
});

if (failures > 0) {
  console.log(`${failures} failed`);
  process.exit(1);
}
