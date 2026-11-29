import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import {
  assertCompare,
  assertNotMatch,
} from '../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { sourceDirOf } from '../../../../adt-clients/src/__tests__/helpers/packagePaths';

/**
 * The server is the authority on its own requests — the root package's rule
 * (`noInputValidation.test.ts` there), held on this package's production code:
 * no legacy override answers for the server by throwing on a missing field
 * before a request exists.
 */
describe('production code', () => {
  const PACKAGE = path.resolve(sourceDirOf(__dirname), '../../..');
  const files = execSync('git ls-files src', {
    cwd: PACKAGE,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((f) => f.endsWith('.ts') && !f.includes('__tests__'));

  it('finds the files to check', () => {
    assertCompare(files.length, '>', 20);
  });

  each(it, files)('%s validates no input', (file) => {
    const source = readFileSync(path.join(PACKAGE, file), 'utf8');
    assertNotMatch(source, /throw new \w*Error\([`'"][^`'"]*is required/i);
  });
});
