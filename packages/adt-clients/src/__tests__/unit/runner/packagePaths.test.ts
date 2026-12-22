/**
 * `packagePaths` (spec §2): the package root is found by its manifest, from
 * the source tree and from the test build alike, and a fixture is answered
 * only when it is a listed root that was built.
 */
import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import {
  fixturePath,
  PACKAGE_ROOT,
  packageRootOf,
  REPO_ROOT,
  sourceDirOf,
} from '../../helpers/packagePaths';

describe('packagePaths', () => {
  it('finds this package from the compiled test', () => {
    assert.equal(path.basename(PACKAGE_ROOT), 'adt-clients');
    assert.equal(
      JSON.parse(readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'))
        .name,
      '@mcp-abap-adt/adt-clients',
    );
  });

  it('fails when no manifest of the package is above the start', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'paths-'));
    try {
      mkdirSync(path.join(dir, 'a', 'b'), { recursive: true });
      writeFileSync(path.join(dir, 'package.json'), '{"name":"other"}');
      assert.throws(
        () =>
          packageRootOf(path.join(dir, 'a', 'b'), '@mcp-abap-adt/adt-clients'),
        /no package.json of @mcp-abap-adt\/adt-clients above/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('maps a compiled directory to its source directory, a source one to itself', () => {
    const compiled = path.join(
      PACKAGE_ROOT,
      '.test-build',
      'adt-code-analyzer',
      'src',
      '__tests__',
      'unit',
    );
    assert.equal(
      sourceDirOf(compiled),
      path.join(
        REPO_ROOT,
        'packages',
        'adt-code-analyzer',
        'src',
        '__tests__',
        'unit',
      ),
    );
    const source = path.join(PACKAGE_ROOT, 'src', '__tests__', 'unit');
    assert.equal(sourceDirOf(source), source);
    assert.equal(
      sourceDirOf(__dirname),
      path.join(PACKAGE_ROOT, 'src', '__tests__', 'unit', 'runner'),
    );
    assert.throws(
      () => sourceDirOf(path.join(PACKAGE_ROOT, '.test-build')),
      /names no package/,
    );
  });

  it('refuses a fixture that is not a listed root', () => {
    assert.throws(
      () => fixturePath('src/__tests__/unit/runner/none.fixture.ts'),
      /is not in tools\/node-test-roots\.json/,
    );
  });
});
