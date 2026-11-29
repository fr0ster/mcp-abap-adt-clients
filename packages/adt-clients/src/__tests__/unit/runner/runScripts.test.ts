/**
 * The run scripts that follow `npm test` (spec §8): `test:detached`,
 * `test:sequential` and `test:module`, each run for real with a stand-in npm
 * (`npm_execpath` pointing at a script that records what it was asked and
 * exits as told), so no test runs.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { after, describe, it } from 'node:test';
import { PACKAGE_ROOT } from '../../helpers/packagePaths';

const dir = mkdtempSync(path.join(tmpdir(), 'run-scripts-'));
after(() => rmSync(dir, { recursive: true, force: true }));

const calls = path.join(dir, 'calls.jsonl');
const fakeNpm = path.join(dir, 'npm-cli.js');
writeFileSync(
  fakeNpm,
  [
    "const fs = require('node:fs');",
    'fs.appendFileSync(process.env.FAKE_NPM_CALLS, JSON.stringify(process.argv.slice(2)) + "\\n");',
    'const fail = (process.env.FAKE_NPM_FAIL || "").split(",").filter(Boolean);',
    'process.exit(fail.some((f) => process.argv.slice(2).includes(f)) ? 3 : 0);',
    '',
  ].join('\n'),
);

function script(
  name: string,
  args: string[],
  env: Record<string, string> = {},
) {
  rmSync(calls, { force: true });
  const r = spawnSync(
    process.execPath,
    [path.join(PACKAGE_ROOT, 'scripts', name), ...args],
    {
      cwd: PACKAGE_ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        npm_execpath: fakeNpm,
        FAKE_NPM_CALLS: calls,
        ...env,
      },
    },
  );
  const seen = existsSync(calls)
    ? readFileSync(calls, 'utf8')
        .split('\n')
        .filter((l) => l !== '')
        .map((l) => JSON.parse(l) as string[])
    : [];
  return { status: r.status, output: `${r.stdout}${r.stderr}`, seen };
}

describe('test:module', () => {
  it('runs npm test over the exact directory of the object type', () => {
    const r = script('test-module.js', ['class']);
    assert.equal(r.status, 0, r.output);
    assert.deepEqual(r.seen, [
      ['test', '--', 'src/__tests__/integration/core/class'],
    ]);
  });

  it('takes shared for the shared directory', () => {
    const r = script('test-module.js', ['shared']);
    assert.deepEqual(r.seen, [
      ['test', '--', 'src/__tests__/integration/shared'],
    ]);
  });

  it('refuses a name with no directory, view among them', () => {
    for (const name of ['view', 'nonsense', '../unit']) {
      const r = script('test-module.js', [name]);
      assert.equal(r.status, 1);
      assert.match(r.output, /Unknown module/);
      assert.deepEqual(r.seen, []);
    }
  });

  it("exits with npm test's code", () => {
    const r = script('test-module.js', ['class'], {
      FAKE_NPM_FAIL: 'src/__tests__/integration/core/class',
    });
    assert.equal(r.status, 3);
  });
});

describe('test:sequential', () => {
  it('runs npm test once per group, exact paths, no view and no e2e', () => {
    const r = script('run-tests-sequential.js', []);
    assert.equal(r.status, 0, r.output);
    const paths = r.seen.map((c) => c[2]);
    assert.ok(paths.length > 0);
    for (const p of paths)
      assert.ok(existsSync(path.join(PACKAGE_ROOT, String(p))), String(p));
    assert.equal(
      paths.some(
        (p) => String(p).includes('view') || String(p).includes('e2e'),
      ),
      false,
    );
  });

  it('runs every group after a failure and exits non-zero', () => {
    const r = script('run-tests-sequential.js', [], {
      FAKE_NPM_FAIL: 'src/__tests__/integration/core/class',
    });
    assert.equal(r.status, 1);
    assert.equal(r.seen.length > 1, true);
    assert.match(r.output, /failed: src\/__tests__\/integration\/core\/class/);
  });
});

describe('test:detached', () => {
  it("runs npm test detached and writes its exit code as the log's last line", async () => {
    const log = path.join(dir, 'detached.log');
    const r = script('run-detached.mjs', ['src/__tests__/unit/runner'], {
      DETACHED_LOG: log,
      FAKE_NPM_FAIL: 'src/__tests__/unit/runner',
    });
    assert.equal(r.status, 0, r.output);
    assert.match(r.output, /started, pid \d+/);
    // The child is detached: wait for its exit line, bounded by its own end.
    for (
      let i = 0;
      i < 200 && !readFileSync(log, 'utf8').includes('exit:');
      i += 1
    ) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const lines = readFileSync(log, 'utf8').trim().split('\n');
    assert.equal(lines.at(-1), 'exit: 3');
    const seen = readFileSync(calls, 'utf8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l) as string[]);
    assert.deepEqual(seen, [['test', '--', 'src/__tests__/unit/runner']]);
  });
});
