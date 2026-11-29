/**
 * What the run-integrity logger says is said whatever `AUTH_LOG_LEVEL` is,
 * and no test logger writes to stdout.
 *
 * The run-integrity logger's lines are facts about the run — a check that was
 * not made, say — so a run with logging turned down to `warn` or `error` must
 * still carry them.
 *
 * Every logger a test uses writes to stderr: a test file's stdout carries
 * node:test's report to the runner, and on Node 22 a line written there
 * breaks that report (measured: "Unable to deserialize cloned data"). So the
 * loggers run in a child process of their own (a fixture), and the test reads
 * the child's two streams.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { fixturePath } from '../../helpers/packagePaths';

const FIXTURE =
  'src/__tests__/unit/helpers/__fixtures__/runIntegrityLogger.fixture.ts';

/** What the logger named wrote, with the environment given. */
function said(
  which: string,
  kind: 'info' | 'debug',
  line: string,
  env: Record<string, string> = {},
): { stdout: string; stderr: string } {
  const {
    AUTH_LOG_LEVEL: _level,
    DEBUG_ADT_LIBS: _libs,
    DEBUG_CONNECTORS: _connectors,
    DEBUG_ADT_TESTS: _tests,
    ...base
  } = process.env;
  const r = spawnSync(
    process.execPath,
    [fixturePath(FIXTURE), which, kind, line],
    {
      encoding: 'utf8',
      env: { ...base, ...env },
    },
  );
  assert.equal(r.status, 0, r.stderr);
  return { stdout: r.stdout, stderr: r.stderr };
}

describe('createRunIntegrityLogger', () => {
  each(it, ['error', 'warn', 'info'])(
    'says an info line with AUTH_LOG_LEVEL=%s',
    (level) => {
      const out = said(
        'integrity',
        'info',
        'validate not sent — check is off',
        {
          AUTH_LOG_LEVEL: level,
        },
      );
      assertContains(out.stderr, 'validate not sent — check is off');
    },
  );

  it('keeps debug lines off', () => {
    const out = said('integrity', 'debug', 'trace only', {
      AUTH_LOG_LEVEL: 'debug',
    });
    assertNotContains(`${out.stdout}${out.stderr}`, 'trace only');
  });
});

describe('a test logger writes nothing to stdout', () => {
  const cases: ReadonlyArray<[string, Record<string, string>]> = [
    ['integrity', {}],
    ['library', { DEBUG_ADT_LIBS: 'true', AUTH_LOG_LEVEL: 'debug' }],
    ['connection', { DEBUG_CONNECTORS: 'true', AUTH_LOG_LEVEL: 'debug' }],
    ['tests', { DEBUG_ADT_TESTS: 'true', AUTH_LOG_LEVEL: 'debug' }],
    ['progress', {}],
  ];
  each(it, cases)('%s: its lines go to stderr', (which, env) => {
    for (const kind of ['info', 'debug'] as const) {
      const out = said(which, kind, `a ${kind} line`, env);
      assert.equal(out.stdout, '', `${which} ${kind} wrote to stdout`);
    }
    assertContains(
      said(which, 'info', 'an info line', env).stderr,
      'an info line',
    );
  });
});
