/**
 * What the run-integrity logger says is said whatever `AUTH_LOG_LEVEL` is.
 *
 * Its lines are facts about the run — a check that was not made, say — so a
 * run with logging turned down to `warn` or `error` must still carry them.
 *
 * The logger writes to its process's own stdout, which under node:test
 * carries the file's report to the runner, so this test does not capture
 * its own: it runs the logger in a child process of its own (a fixture) and
 * reads the child's stdout.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { fixturePath } from '../../helpers/packagePaths';

const FIXTURE =
  'src/__tests__/unit/helpers/__fixtures__/runIntegrityLogger.fixture.ts';

/** What the logger wrote to stdout, with AUTH_LOG_LEVEL set to `level`. */
function said(
  authLogLevel: string,
  kind: 'info' | 'debug',
  line: string,
): string {
  const { AUTH_LOG_LEVEL: _, ...env } = process.env;
  return execFileSync(process.execPath, [fixturePath(FIXTURE), kind, line], {
    encoding: 'utf8',
    env: { ...env, AUTH_LOG_LEVEL: authLogLevel },
  });
}

describe('createRunIntegrityLogger', () => {
  each(it, ['error', 'warn', 'info'])(
    'says an info line with AUTH_LOG_LEVEL=%s',
    (level) => {
      assertContains(
        said(level, 'info', 'validate not sent — check is off'),
        'validate not sent — check is off',
      );
    },
  );

  it('keeps debug lines off', () => {
    const out = said('debug', 'debug', 'trace only');
    assertNotContains(out, 'trace only');
    assert.equal(typeof out, 'string');
  });
});
