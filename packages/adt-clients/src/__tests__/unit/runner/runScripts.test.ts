/**
 * The run scripts that follow `npm test` (spec §8), each run for real with a stand-in npm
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
