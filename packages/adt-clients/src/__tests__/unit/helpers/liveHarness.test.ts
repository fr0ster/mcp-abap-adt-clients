/**
 * The live harness on node:test (spec §5, plan Task 8): global setup takes the
 * runner's selection and skips a unit-only one; the session marker is one
 * constant; and teardown, the only thing that ends the session, runs whatever
 * the outcome once setup ran.
 *
 * The teardown cases run the runner for real over a package of their own (a
 * temporary directory), with this build's real `globalTeardown` and
 * `sharedSession`, and the marker in a directory of the case's own
 * (`TEST_SHARED_SESSION_DIR`), so a live run in flight keeps its own. No
 * system is configured: setup publishes material by hand, and the real
 * teardown, unable to log off a session nobody opened, still forgets it.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { after, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { each } from '../../helpers/eachTitle';
import { unitOnlyRun } from '../../helpers/globalSetup';
import { PACKAGE_ROOT, REPO_ROOT } from '../../helpers/packagePaths';
import { SHARED_SESSION_FILE } from '../../helpers/sharedSession';

const RUNNER = path.join(REPO_ROOT, 'tools', 'node-test', 'runner.mjs');
const TEARDOWN = require.resolve('../../helpers/globalTeardown');
const SHARED = require.resolve('../../helpers/sharedSession');
const SETUP = require.resolve('../../helpers/globalSetup');

const dirs: string[] = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});
const tempDir = (prefix: string): string => {
  const d = mkdtempSync(path.join(tmpdir(), prefix));
  dirs.push(d);
  return d;
};

/** The environment of a child: no system, no .env, no marker of a real run. */
function noSystem(markerDir: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('SAP_') || k === 'NODE_TEST_CONTEXT') continue;
    if (k === 'NODE_OPTIONS' || k === 'SKIP_SAP_PREFLIGHT') continue;
    env[k] = v;
  }
  return {
    ...env,
    MCP_ENV_PATH: path.join(markerDir, 'no.env'),
    TEST_SHARED_SESSION_DIR: markerDir,
  };
}

describe('global setup skips a unit-only selection', () => {
  each(it, [
    [['src/__tests__/unit/a.test.ts'], true],
    [['src/__tests__/unit/a.test.ts', 'src/__tests__/unit/x/b.test.ts'], true],
    [
      ['src/__tests__/unit/a.test.ts', 'src/__tests__/integration/b.test.ts'],
      false,
    ],
    [['src/__tests__/integration/x/a.test.ts'], false],
    [['src/__tests__/admin/shared-deps/check.test.ts'], false],
    [['src/__tests__/unitless/a.test.ts'], false],
    [[], false],
  ] as const)('%j: unit-only %s', (selection, expected) => {
    assert.equal(unitOnlyRun(selection), expected);
  });

  it('opens no session for a unit-only selection, a system configured or not', () => {
    const markerDir = tempDir('harness-setup-');
    // A system nobody answers for: a setup that tried would wait, then fail.
    const r = spawnSync(
      process.execPath,
      [
        '-e',
        `require(${JSON.stringify(SETUP)}).default(['src/__tests__/unit/a.test.ts']).then(() => process.exit(0), (e) => { console.error(e.message); process.exit(1); });`,
      ],
      {
        encoding: 'utf8',
        env: {
          ...noSystem(markerDir),
          SAP_URL: 'https://127.0.0.1:9',
          SAP_PREFLIGHT_TIMEOUT_MS: '1',
        },
      },
    );
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /unit-only run — skipping SAP preflight/);
    assert.equal(
      existsSync(path.join(markerDir, '.test-shared-session.json')),
      false,
    );
  });
});

describe('the session marker', () => {
  it('is .test-shared-session.json in the package root', () => {
    // This process has no TEST_SHARED_SESSION_DIR: the constant a run uses.
    assert.equal(process.env.TEST_SHARED_SESSION_DIR, undefined);
    assert.equal(
      SHARED_SESSION_FILE,
      path.join(PACKAGE_ROOT, '.test-shared-session.json'),
    );
  });

  /** Every source file of the package's src and scripts, as [path, text]. */
  function sources(dir: string): Array<[string, string]> {
    const out: Array<[string, string]> = [];
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'node_modules' && e.name !== '__expected__')
          out.push(...sources(p));
      } else if (/\.(ts|js|mjs)$/.test(e.name)) {
        out.push([path.relative(PACKAGE_ROOT, p), readFileSync(p, 'utf8')]);
      }
    }
    return out;
  }
  const all = [
    ...sources(path.join(PACKAGE_ROOT, 'src')),
    ...sources(path.join(PACKAGE_ROOT, 'scripts')),
  ];
  // This file names the marker to pin it; it is the one exception.
  const others = all.filter(
    ([f]) => !f.endsWith('unit/helpers/liveHarness.test.ts'),
  );

  it('is named by sharedSession.ts alone, and no other marker file is named', () => {
    assert.deepEqual(
      others.filter(([, t]) => /shared-session\.json/.test(t)).map(([f]) => f),
      ['src/__tests__/helpers/sharedSession.ts'],
    );
  });

  it('is reached by setup, teardown, joining and the refusal through sharedSession alone', () => {
    const uses = (file: string, names: string[]) => {
      const text = others.find(([f]) => f === file)?.[1] ?? '';
      for (const name of names) {
        assert.ok(
          new RegExp(
            `import \\{[^}]*\\b${name}\\b[^}]*\\} from '\\./sharedSession'`,
          ).test(text),
          `${file} does not take ${name} from sharedSession`,
        );
      }
    };
    uses('src/__tests__/helpers/globalSetup.ts', [
      'publishSessionMaterial',
      'forgetSessionMaterial',
    ]);
    uses('src/__tests__/helpers/globalTeardown.ts', [
      'readSessionMaterial',
      'forgetSessionMaterial',
    ]);
    uses('src/__tests__/helpers/sessionConfig.ts', ['readSessionMaterial']);
    const scripts = others.filter(([f]) => f.startsWith('scripts/'));
    for (const [f, t] of scripts.filter(([, t]) =>
      t.includes('sharedSession'),
    )) {
      assert.match(
        t,
        /refuseWhileRunOwnsSession\(\)/,
        `${f} reaches the marker otherwise`,
      );
      assert.doesNotMatch(
        t,
        /SHARED_SESSION_FILE|readSessionMaterial|publishSessionMaterial/,
        f,
      );
    }
  });
});

describe('teardown runs whatever the outcome, once setup ran', () => {
  interface Package {
    dir: string;
    markerDir: string;
    marker: string;
  }

  /**
   * A package with one node:test file (`body` its test's body, or `crash`
   * for a file that dies while loading), a setup that publishes material
   * through the real sharedSession (then throws, when `setupThrows`), and the
   * real globalTeardown.
   */
  function pkg(
    body: string,
    options: { crash?: boolean; setupThrows?: boolean } = {},
  ): Package {
    const dir = tempDir('harness-run-');
    const markerDir = tempDir('harness-marker-');
    const write = (file: string, text: string) => {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      writeFileSync(path.join(dir, file), text);
    };
    write('src/__tests__/integration/a.test.ts', '// source\n');
    write(
      '.test-build/src/__tests__/integration/a.test.js',
      options.crash
        ? 'process.exit(7);\n'
        : `const { it } = require('node:test');\nit('a', async () => { ${body} });\n`,
    );
    write(
      '.test-build/src/__tests__/setup.js',
      [
        `const { publishSessionMaterial } = require(${JSON.stringify(SHARED)});`,
        'exports.default = async () => {',
        "  publishSessionMaterial({ cookies: 'c', csrf: 't', id: 'i' });",
        options.setupThrows
          ? "  throw new Error('setup broke after publishing');"
          : '',
        '};',
        '',
      ].join('\n'),
    );
    write(
      '.test-build/src/__tests__/teardown.js',
      `exports.default = require(${JSON.stringify(TEARDOWN)}).default;\n`,
    );
    write(
      'tools/test-entries.json',
      JSON.stringify({
        live: {
          default: ['src/__tests__/integration'],
          accept: ['src/__tests__/integration'],
          setup: 'src/__tests__/setup.ts',
          teardown: 'src/__tests__/teardown.ts',
        },
      }),
    );
    write(
      'tools/test-owners.json',
      JSON.stringify({ 'src/__tests__/integration/a.test.ts': 'node' }),
    );
    write(
      'tools/run-tests.mjs',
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
    return {
      dir,
      markerDir,
      marker: path.join(markerDir, '.test-shared-session.json'),
    };
  }

  function run(p: Package): { status: number | null; output: string } {
    const r = spawnSync(
      process.execPath,
      [path.join(p.dir, 'tools', 'run-tests.mjs'), '--entry', 'live'],
      { cwd: p.dir, encoding: 'utf8', env: noSystem(p.markerDir) },
    );
    return { status: r.status, output: `${r.stdout}${r.stderr}` };
  }

  /** Setup published the marker: the published material, not left from before. */
  function published(p: Package): void {
    // The fixture setup writes through the real module; prove it can.
    const probe = spawnSync(
      process.execPath,
      [
        '-e',
        `require(${JSON.stringify(SHARED)}).publishSessionMaterial({cookies:null,csrf:null,id:null})`,
      ],
      { encoding: 'utf8', env: noSystem(p.markerDir) },
    );
    assert.equal(probe.status, 0, probe.stderr);
    assert.equal(
      existsSync(p.marker),
      true,
      'the real sharedSession does not write the marker here',
    );
    rmSync(p.marker);
  }

  it('after failed tests: the marker is gone and the run is non-zero', () => {
    const p = pkg("throw new Error('red');");
    published(p);
    const r = run(p);
    assert.equal(r.status, 1, r.output);
    assert.equal(existsSync(p.marker), false, r.output);
  });

  it('after a file that crashed: the marker is gone and the run is non-zero', () => {
    const p = pkg('', { crash: true });
    published(p);
    const r = run(p);
    assert.equal(r.status, 1, r.output);
    assert.equal(existsSync(p.marker), false, r.output);
  });

  it('after a setup that failed once it had published material: the marker is gone', () => {
    const p = pkg('');
    published(p);
    const r = run(p);
    assert.equal(r.status, 0, r.output);
    const failing = pkg('', { setupThrows: true });
    const f = run(failing);
    assert.equal(f.status, 1, f.output);
    assert.match(f.output, /global setup failed: setup broke after publishing/);
    assert.equal(existsSync(failing.marker), false, f.output);
  });
});
