/**
 * The empty e2e directory is gone, and nothing refers to it (spec §8): no
 * tracked file outside the changelogs, the working documents and the
 * recorded inventories names the directory, its debug flag or its logger.
 * The names are assembled here, so this file does not name them itself.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { it } from 'node:test';
import { PACKAGE_ROOT, REPO_ROOT } from '../helpers/packagePaths';

const NAMES = [
  ['src', '__tests__', 'e2e'].join('/'),
  ['DEBUG', 'ADT', 'E2E', 'TESTS'].join('_'),
  ['create', 'E2E', 'TestsLogger'].join(''),
];

it('has no e2e directory among its tests', () => {
  assert.equal(
    existsSync(path.join(PACKAGE_ROOT, 'src', '__tests__', 'e2e')),
    false,
  );
});

it('names the directory, its debug flag and its logger nowhere', () => {
  const files = execFileSync('git', ['ls-files'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .filter(
      (f) =>
        f !== '' &&
        !f.endsWith('CHANGELOG.md') &&
        !f.startsWith('docs/superpowers/') &&
        !f.startsWith('tools/node-test-inventory/baseline/') &&
        existsSync(path.join(REPO_ROOT, f)),
    );
  const found: string[] = [];
  for (const f of files) {
    const text = readFileSync(path.join(REPO_ROOT, f), 'utf8');
    for (const name of NAMES)
      if (text.includes(name)) found.push(`${f}: ${name}`);
  }
  assert.deepEqual(found, []);
});
