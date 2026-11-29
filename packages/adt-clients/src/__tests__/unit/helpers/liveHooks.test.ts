/**
 * `liveHooks` (plan Task 8 ruling): a suite's `before` and `after` keep
 * Jest's skip — neither runs when every test of the suite is skipped;
 * `before` runs once, on the first test that runs, and its error fails every
 * test that runs after it; `after` runs only when a test of its suite ran.
 *
 * Each case runs a fixture file with node:test in a process of its own and
 * reads what the hooks and tests wrote to stderr.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { after, describe, it } from 'node:test';

const HOOKS = require.resolve('../../helpers/liveHooks');

const dirs: string[] = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

/** Runs `body` (the suites) as a test file; answers the events said and the counts. */
function run(body: string): {
  said: string[];
  pass: number;
  fail: number;
  out: string;
} {
  const dir = mkdtempSync(path.join(tmpdir(), 'live-hooks-'));
  dirs.push(dir);
  const file = path.join(dir, 'fixture.test.js');
  writeFileSync(
    file,
    [
      "const { describe, it } = require('node:test');",
      `const { before, after } = require(${JSON.stringify(HOOKS)});`,
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the fixture's own template
      'const say = (w) => process.stderr.write(`EVENT ${w}\\n`);',
      body,
      '',
    ].join('\n'),
  );
  // A test runner of its own: not this file's child context.
  const { NODE_TEST_CONTEXT: _, NODE_OPTIONS: __, ...env } = process.env;
  const r = spawnSync(
    process.execPath,
    ['--test', '--test-reporter', 'tap', file],
    { encoding: 'utf8', env },
  );
  const out = `${r.stdout}${r.stderr}`;
  const said = [...out.matchAll(/EVENT (\S+)/g)].map((m) => m[1] ?? '');
  const count = (k: string) =>
    Number(out.match(new RegExp(`# ${k} (\\d+)`))?.[1] ?? NaN);
  return { said, pass: count('pass'), fail: count('fail'), out };
}

describe('liveHooks', () => {
  it('runs neither hook when every test of the suite is skipped', () => {
    const r = run(`
      describe('s', () => {
        before(() => say('before'));
        after(() => say('after'));
        it.skip('a', () => say('a'));
        it.skip('b', () => say('b'));
      });`);
    assert.deepEqual(r.said, []);
    assert.equal(r.fail, 0);
  });

  it('runs before once, ahead of the first test that runs, and after once at the end', () => {
    const r = run(`
      describe('s', () => {
        before(() => say('before'));
        after(() => say('after'));
        it.skip('a', () => say('a'));
        it('b', () => say('b'));
        it('c', () => say('c'));
      });`);
    assert.deepEqual(r.said, ['before', 'b', 'c', 'after']);
    assert.equal(r.pass, 2);
  });

  it("fails every test that runs with before's error, and still runs after", () => {
    const r = run(`
      describe('s', () => {
        before(() => { say('before'); throw new Error('no session'); });
        after(() => say('after'));
        it('a', () => say('a'));
        it('b', () => say('b'));
      });`);
    assert.deepEqual(r.said, ['before', 'after']);
    assert.equal(r.fail, 2);
    assert.equal(r.pass, 0);
  });

  it('runs a suite’s after with no before only when a test of the suite ran', () => {
    const skipped = run(`
      describe('s', () => {
        after(() => say('after'));
        it.skip('a', () => {});
      });`);
    assert.deepEqual(skipped.said, []);
    const ran = run(`
      describe('s', () => {
        after(() => say('after'));
        it('a', () => say('a'));
      });`);
    assert.deepEqual(ran.said, ['a', 'after']);
  });

  it('passes a skip reason given at registration to the report, the hooks staying off', () => {
    const r = run(`
      describe('s', () => {
        before(() => say('before'));
        after(() => say('after'));
        it('a', { skip: 'case x is not enabled' }, () => say('a'));
      });`);
    assert.deepEqual(r.said, []);
    assert.match(r.out, /ok 1 - a # SKIP case x is not enabled/);
  });

  it('passes a reason a test gives with t.skip to the report', () => {
    const r = run(`
      describe('s', () => {
        before(() => say('before'));
        it('a', (t) => { t.skip('no master language configured'); });
      });`);
    assert.deepEqual(r.said, ['before']);
    assert.match(r.out, /ok 1 - a # SKIP no master language configured/);
  });

  it('keeps the hooks of two suites apart, nested ones included', () => {
    const r = run(`
      describe('one', () => {
        before(() => say('before-one'));
        after(() => say('after-one'));
        it.skip('a', () => {});
      });
      describe('two', () => {
        before(() => say('before-two'));
        after(() => say('after-two'));
        describe('inner', () => {
          before(() => say('before-inner'));
          it('b', () => say('b'));
        });
      });`);
    assert.deepEqual(r.said, ['before-two', 'before-inner', 'b', 'after-two']);
  });
});
