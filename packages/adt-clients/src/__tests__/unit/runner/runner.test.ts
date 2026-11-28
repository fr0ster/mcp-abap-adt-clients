/**
 * The node:test runner (spec §3.6), run for real over a package of its own:
 * a temporary directory with an entry table, an ownership list, source files
 * and their "compiled" twins (plain JavaScript written by the test), and a
 * stand-in Jest that records what it was asked to run.
 *
 * Every case starts the runner as a child process, as an npm script does,
 * and reads its exit code, its output and what the fixture files wrote.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { after, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { REPO_ROOT } from '../../helpers/packagePaths';

const RUNNER = path.join(REPO_ROOT, 'tools', 'node-test', 'runner.mjs');

/** A real dynamic `import()`, which tsc's CommonJS output would turn into `require`. */
const importModule = new Function('url', 'return import(url)') as (
  url: string,
) => Promise<Record<string, unknown>>;

const dirs: string[] = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

interface Fixture {
  /** The package directory. */
  dir: string;
  /** Where the fixture files write what they saw. */
  out: string;
}

/** A fixture test file: records its pid, NODE_OPTIONS, execArgv and env, then runs `body`. */
function testFile(name: string, body = ''): string {
  return [
    "const { it } = require('node:test');",
    "const fs = require('node:fs');",
    'fs.appendFileSync(process.env.FIXTURE_OUT, JSON.stringify({',
    `  file: ${JSON.stringify(name)},`,
    '  pid: process.pid,',
    '  nodeOptions: process.env.NODE_OPTIONS,',
    '  context: process.env.NODE_TEST_CONTEXT,',
    '  execArgv: process.execArgv,',
    '  marker: process.env.MARKER,',
    '  sawGlobal: globalThis.__fixtureGlobal,',
    '  start: Date.now(),',
    "}) + '\\n');",
    'globalThis.__fixtureGlobal = true;',
    `it(${JSON.stringify(name)}, async () => { ${body} });`,
    '',
  ].join('\n');
}

/**
 * Writes a fixture package: `files` maps a source path under
 * `src/__tests__/` to [owner, compiled JavaScript]; `entries` is the entry
 * table; `jestExit` the stand-in Jest's exit code.
 */
function fixture(
  files: Record<string, ['jest' | 'node', string]>,
  entries: object,
  extra: { jestExit?: number; setup?: string; teardown?: string } = {},
): Fixture {
  const dir = mkdtempSync(path.join(tmpdir(), 'runner-'));
  dirs.push(dir);
  const out = path.join(dir, 'out.jsonl');
  const owners: Record<string, string> = {};
  for (const [file, [owner, js]] of Object.entries(files)) {
    const source = path.join(dir, 'src', '__tests__', file);
    mkdirSync(path.dirname(source), { recursive: true });
    writeFileSync(source, '// source\n');
    const compiled = path.join(
      dir,
      '.test-build',
      'src',
      '__tests__',
      file.replace(/\.ts$/, '.js'),
    );
    mkdirSync(path.dirname(compiled), { recursive: true });
    writeFileSync(compiled, js);
    owners[`src/__tests__/${file}`] = owner;
  }
  for (const [name, js] of [
    ['setup', extra.setup],
    ['teardown', extra.teardown],
  ] as const) {
    if (js === undefined) continue;
    const compiled = path.join(
      dir,
      '.test-build',
      'src',
      '__tests__',
      `${name}.js`,
    );
    mkdirSync(path.dirname(compiled), { recursive: true });
    writeFileSync(compiled, js);
  }
  mkdirSync(path.join(dir, 'tools'), { recursive: true });
  writeFileSync(
    path.join(dir, 'tools', 'test-entries.json'),
    JSON.stringify(entries),
  );
  writeFileSync(
    path.join(dir, 'tools', 'test-owners.json'),
    JSON.stringify(owners),
  );
  // The stand-in Jest: records its arguments, exits as told.
  const bin = path.join(dir, 'node_modules', '.bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(
    path.join(bin, 'jest'),
    [
      `#!${process.execPath}`,
      "require('node:fs').appendFileSync(process.env.FIXTURE_OUT, JSON.stringify({ jest: process.argv.slice(2) }) + '\\n');",
      `process.exit(${extra.jestExit ?? 0});`,
      '',
    ].join('\n'),
  );
  chmodSync(path.join(bin, 'jest'), 0o755);
  writeFileSync(
    path.join(dir, 'tools', 'run-tests.mjs'),
    [
      "import path from 'node:path';",
      `import { main } from ${JSON.stringify(pathToFileURL(RUNNER).href)};`,
      `const dir = ${JSON.stringify(dir)};`,
      'await main({',
      '  packageDir: dir,',
      '  repoRoot: dir,',
      "  compiled: (s) => path.join(dir, '.test-build', s.replace(/\\.[tj]s$/, '.js')),",
      '  preloads: [],',
      '  jestArgs: { default: [] },',
      '});',
      '',
    ].join('\n'),
  );
  return { dir, out };
}

const UNIT = {
  unit: { default: ['src/__tests__/unit'], accept: ['src/__tests__/unit'] },
  test: {
    default: ['src/__tests__'],
    exclude: ['src/__tests__/admin'],
    accept: ['src/__tests__'],
    refuse: ['src/__tests__/admin'],
  },
  live: {
    default: ['src/__tests__/unit'],
    accept: ['src/__tests__/unit'],
    setup: 'src/__tests__/setup.ts',
    teardown: 'src/__tests__/teardown.ts',
  },
};

function runner(
  f: Fixture,
  args: string[],
  env: Record<string, string> = {},
): {
  status: number | null;
  output: string;
  seen: Array<Record<string, unknown>>;
} {
  const r = spawnSync(
    process.execPath,
    [path.join(f.dir, 'tools', 'run-tests.mjs'), ...args],
    {
      cwd: f.dir,
      encoding: 'utf8',
      env: { ...process.env, NODE_OPTIONS: '', FIXTURE_OUT: f.out, ...env },
    },
  );
  const seen = existsSync(f.out)
    ? readFileSync(f.out, 'utf8')
        .split('\n')
        .filter((l) => l !== '')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
    : [];
  return { status: r.status, output: `${r.stdout}${r.stderr}`, seen };
}

/** Two fixture files ran, one after the other, each in a process of its own. */
function isolated(r: ReturnType<typeof runner>): void {
  assert.equal(r.status, 0, r.output);
  const [a, b] = r.seen;
  assert.ok(a && b, r.output);
  assert.notEqual(a.pid, b.pid);
  assert.equal(a.sawGlobal, undefined);
  assert.equal(b.sawGlobal, undefined);
  assert.ok(
    Number(b.start) >= Number(a.start) + 50,
    'b started before a ended',
  );
}

const twoNodeFiles = (): Fixture =>
  fixture(
    {
      'unit/a.test.ts': [
        'node',
        testFile('a', 'await new Promise((r) => setTimeout(r, 50));'),
      ],
      'unit/b.test.ts': ['node', testFile('b')],
    },
    UNIT,
  );

describe('the fixed arguments', () => {
  it('are, in order: the module-mocks flag, the preloads, --test, one file at a time, the options, the files', async () => {
    const { nodeTestArguments } = (await importModule(
      pathToFileURL(RUNNER).href,
    )) as {
      nodeTestArguments: (a: object) => string[];
    };
    assert.deepEqual(
      nodeTestArguments({
        preloads: ['/p/hook.js'],
        options: ['--test-name-pattern', 'x'],
        files: ['/f.js'],
      }),
      [
        '--experimental-test-module-mocks',
        '--require',
        '/p/hook.js',
        '--test',
        '--test-concurrency=1',
        '--test-name-pattern',
        'x',
        '/f.js',
      ],
    );
  });
});

describe('the caller cannot change isolation, concurrency, a timeout or only', () => {
  for (const arg of [
    '--test-concurrency=2',
    '--test-isolation=none',
    '--experimental-test-isolation=none',
    '--test-timeout=1',
    '--test-force-exit',
    '--test-only',
    '--inspect',
  ]) {
    it(`refuses ${arg}, naming it, exit 2`, () => {
      const r = runner(twoNodeFiles(), ['--entry', 'unit', arg]);
      assert.equal(r.status, 2);
      assert.match(
        r.output,
        new RegExp(`option not permitted: ${arg.split('=')[0]}`),
      );
      assert.deepEqual(r.seen, []);
    });
  }

  it('refuses a permitted option without its value', () => {
    const r = runner(twoNodeFiles(), [
      '--entry',
      'unit',
      '--test-name-pattern',
    ]);
    assert.equal(r.status, 2);
    assert.match(r.output, /--test-name-pattern takes a value/);
  });

  it('passes a permitted option to node', () => {
    const r = runner(twoNodeFiles(), [
      '--entry',
      'unit',
      '--test-name-pattern',
      'a',
    ]);
    assert.equal(r.status, 0, r.output);
  });
});

describe('each file runs in a process of its own, one after the other', () => {
  for (const [name, env] of [
    ['with no NODE_OPTIONS', {}],
    [
      'with NODE_TEST_CONTEXT set in the runner environment',
      { NODE_TEST_CONTEXT: 'child-v8' },
    ],
  ] as const) {
    it(name, () => isolated(runner(twoNodeFiles(), ['--entry', 'unit'], env)));
  }

  // Node 24 takes `--test-isolation` in NODE_OPTIONS, and the runner keeps it
  // from its child. Node 22 refuses every isolation option there, so node
  // itself stops before the runner starts: the environment cannot turn
  // isolation off on either line.
  it('with NODE_OPTIONS turning isolation off in the runner environment', () => {
    const major = Number(process.versions.node.split('.')[0]);
    const option =
      major >= 24
        ? '--test-isolation=none'
        : '--experimental-test-isolation=none';
    const r = runner(twoNodeFiles(), ['--entry', 'unit'], {
      NODE_OPTIONS: option,
    });
    if (major >= 24) isolated(r);
    else {
      assert.notEqual(r.status, 0);
      assert.match(r.output, /is not allowed in NODE_OPTIONS/);
      assert.deepEqual(r.seen, []);
    }
  });

  it('a NODE_OPTIONS given in the environment or by --env reaches no child', () => {
    const r = runner(
      twoNodeFiles(),
      ['--entry', 'unit', '--env', 'NODE_OPTIONS=--no-warnings'],
      {
        NODE_OPTIONS: '--max-old-space-size=300',
      },
    );
    assert.equal(r.status, 0, r.output);
    for (const s of r.seen) {
      assert.equal(s.nodeOptions, undefined);
      const argv = s.execArgv as string[];
      assert.equal(
        argv.some(
          (a) =>
            a.startsWith('--no-warnings') ||
            a.startsWith('--max-old-space-size'),
        ),
        false,
        argv.join(' '),
      );
    }
  });
});

describe('the selection', () => {
  it('fails on a path that does not exist', () => {
    const r = runner(twoNodeFiles(), ['--entry', 'unit', 'unit/none.test.ts']);
    assert.equal(r.status, 1);
    assert.match(
      r.output,
      /src\/__tests__\/unit\/none\.test\.ts does not exist/,
    );
  });

  it('fails on a directory with no test', () => {
    const f = twoNodeFiles();
    mkdirSync(path.join(f.dir, 'src', '__tests__', 'unit', 'empty'));
    const r = runner(f, ['--entry', 'unit', 'unit/empty']);
    assert.equal(r.status, 1);
    assert.match(r.output, /no test under src\/__tests__\/unit\/empty/);
  });

  it('fails on a source file whose compiled twin does not exist', () => {
    const f = twoNodeFiles();
    rmSync(
      path.join(f.dir, '.test-build', 'src', '__tests__', 'unit', 'b.test.js'),
    );
    const r = runner(f, ['--entry', 'unit']);
    assert.equal(r.status, 1);
    assert.match(r.output, /has no compiled twin/);
  });

  it('runs a source path as its compiled twin, alone', () => {
    const r = runner(twoNodeFiles(), [
      '--entry',
      'unit',
      'src/__tests__/unit/b.test.ts',
    ]);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(
      r.seen.map((s) => s.file),
      ['b'],
    );
  });

  it('takes a path relative to src/__tests__ as well', () => {
    const r = runner(twoNodeFiles(), ['--entry', 'unit', 'unit/a.test.ts']);
    assert.deepEqual(
      r.seen.map((s) => s.file),
      ['a'],
    );
  });

  it('refuses a path outside what the entry point accepts', () => {
    const f = fixture(
      {
        'unit/a.test.ts': ['node', testFile('a')],
        'admin/x.test.ts': ['node', testFile('x')],
      },
      UNIT,
    );
    assert.equal(runner(f, ['--entry', 'unit', 'admin/x.test.ts']).status, 1);
    const r = runner(f, ['--entry', 'test', 'admin/x.test.ts']);
    assert.equal(r.status, 1);
    assert.match(r.output, /refused here: src\/__tests__\/admin\/x\.test\.ts/);
  });

  it("leaves an excluded directory out of the entry point's default", () => {
    const f = fixture(
      {
        'unit/a.test.ts': ['node', testFile('a')],
        'admin/x.test.ts': ['node', testFile('x')],
      },
      UNIT,
    );
    const r = runner(f, ['--entry', 'test']);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(
      r.seen.map((s) => s.file),
      ['a'],
    );
  });
});

describe('the two partitions', () => {
  it('runs Jest over its files and node:test over its own', () => {
    const f = fixture(
      {
        'unit/a.test.ts': ['jest', ''],
        'unit/b.test.ts': ['node', testFile('b')],
      },
      UNIT,
    );
    const r = runner(f, ['--entry', 'unit']);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(r.seen[0], {
      jest: ['--runTestsByPath', 'src/__tests__/unit/a.test.ts'],
    });
    assert.equal(r.seen[1]?.file, 'b');
  });

  it('skips Jest when its partition is empty', () => {
    const r = runner(twoNodeFiles(), ['--entry', 'unit']);
    assert.equal(r.status, 0, r.output);
    assert.equal(
      r.seen.some((s) => 'jest' in s),
      false,
    );
  });

  it('skips node:test when its partition is empty', () => {
    const f = fixture({ 'unit/a.test.ts': ['jest', ''] }, UNIT);
    const r = runner(f, ['--entry', 'unit']);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(r.seen, [
      { jest: ['--runTestsByPath', 'src/__tests__/unit/a.test.ts'] },
    ]);
  });

  it('runs the second partition when the first fails, and fails', () => {
    const f = fixture(
      {
        'unit/a.test.ts': ['jest', ''],
        'unit/b.test.ts': ['node', testFile('b')],
      },
      UNIT,
      { jestExit: 1 },
    );
    const r = runner(f, ['--entry', 'unit']);
    assert.equal(r.status, 1);
    assert.equal(r.seen[1]?.file, 'b');
  });

  it('fails on a file with no owner', () => {
    const f = twoNodeFiles();
    writeFileSync(
      path.join(f.dir, 'tools', 'test-owners.json'),
      JSON.stringify({ 'src/__tests__/unit/a.test.ts': 'node' }),
    );
    const r = runner(f, ['--entry', 'unit']);
    assert.equal(r.status, 1);
    assert.match(r.output, /src\/__tests__\/unit\/b\.test\.ts has no owner/);
  });
});

describe('exit, environment, setup and teardown', () => {
  it('a failing file makes the run non-zero', () => {
    const f = fixture(
      { 'unit/a.test.ts': ['node', testFile('a', "throw new Error('red');")] },
      UNIT,
    );
    assert.equal(runner(f, ['--entry', 'unit']).status, 1);
  });

  const SETUP = (name: string) =>
    [
      "const fs = require('node:fs');",
      `exports.default = async (paths) => { fs.appendFileSync(process.env.FIXTURE_OUT, JSON.stringify({ ${name}: process.env.MARKER, paths }) + '\\n'); };`,
      '',
    ].join('\n');

  it('--env reaches setup, every test file and teardown alike', () => {
    const f = fixture({ 'unit/a.test.ts': ['node', testFile('a')] }, UNIT, {
      setup: SETUP('setup'),
      teardown: SETUP('teardown'),
    });
    const r = runner(f, ['--entry', 'live', '--env', 'MARKER=m1']);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(
      r.seen.map((s) => s.setup ?? s.marker ?? s.teardown),
      ['m1', 'm1', 'm1'],
    );
    assert.deepEqual(r.seen[0]?.paths, ['src/__tests__/unit/a.test.ts']);
  });

  it('a passing run whose teardown fails is non-zero', () => {
    const f = fixture({ 'unit/a.test.ts': ['node', testFile('a')] }, UNIT, {
      setup: SETUP('setup'),
      teardown:
        "exports.default = async () => { throw new Error('teardown broke'); };\n",
    });
    const r = runner(f, ['--entry', 'live']);
    assert.equal(r.status, 1);
    assert.match(r.output, /global teardown failed: teardown broke/);
  });

  it('teardown runs after failed tests', () => {
    const f = fixture(
      { 'unit/a.test.ts': ['node', testFile('a', "throw new Error('red');")] },
      UNIT,
      {
        setup: SETUP('setup'),
        teardown: SETUP('teardown'),
      },
    );
    const r = runner(f, ['--entry', 'live', '--env', 'MARKER=m']);
    assert.equal(r.status, 1);
    assert.ok(
      r.seen.some((s) => 'teardown' in s),
      'teardown did not run',
    );
  });

  it('refuses an unknown entry point', () => {
    const r = runner(twoNodeFiles(), ['--entry', 'nope']);
    assert.equal(r.status, 2);
    assert.match(r.output, /unknown entry point nope/);
  });
});

describe('the Node floor', () => {
  it('is 22.3.0, the first line with mock.module', async () => {
    const { meetsFloor } = (await importModule(pathToFileURL(RUNNER).href)) as {
      meetsFloor: (v: string) => boolean;
    };
    assert.equal(meetsFloor('22.2.9'), false);
    assert.equal(meetsFloor('20.18.0'), false);
    assert.equal(meetsFloor('22.3.0'), true);
    assert.equal(meetsFloor('24.0.0'), true);
    assert.equal(meetsFloor(process.versions.node), true);
  });
});
