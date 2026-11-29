/**
 * Where a test finds the package's files (spec §2). A test runs either from
 * its source (`src/__tests__/…`, under Jest) or from a compiled copy in a
 * test build — adt-clients' own (`.test-build/adt-clients/src/__tests__/…`)
 * or legacy's, which compiles these helpers too. So the repository root is
 * found by walking up to the nearest directory whose `package.json` is the
 * workspace root, never by counting `..` from `__dirname`, and the package
 * is `packages/adt-clients` under it. Sources and fixtures are always read
 * from the repository, never from the build.
 */
import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';

const WORKSPACE = 'mcp-abap-adt-clients-workspace';

/** The nearest directory from `start` up whose package.json is `name`'s. */
export function packageRootOf(start: string, name: string): string {
  let dir = start;
  for (;;) {
    const manifest = path.join(dir, 'package.json');
    if (
      existsSync(manifest) &&
      (JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string }).name ===
        name
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(
        `packagePaths: no package.json of ${name} above ${start}`,
      );
    }
    dir = parent;
  }
}

/** The repository root. */
export const REPO_ROOT = packageRootOf(__dirname, WORKSPACE);
/** The package directory: `packages/adt-clients`. */
export const PACKAGE_ROOT = path.join(REPO_ROOT, 'packages', 'adt-clients');
/** The TypeScript sources. */
export const SRC = path.join(PACKAGE_ROOT, 'src');
/** The test sources. */
export const TESTS = path.join(SRC, '__tests__');

/**
 * The compiled file of a standalone fixture a test runs as a process of its
 * own, by its source path (`src/__tests__/…`). Only a name listed in
 * `fixtures` of `tools/node-test-roots.json` is answered, and its compiled file must exist:
 * a fixture left out of the build fails here, by name.
 */
export function fixturePath(source: string): string {
  const { fixtures = [] } = JSON.parse(
    readFileSync(
      path.join(PACKAGE_ROOT, 'tools', 'node-test-roots.json'),
      'utf8',
    ),
  ) as { fixtures?: string[] };
  if (!fixtures.includes(source)) {
    throw new Error(
      `fixturePath: ${source} is not in tools/node-test-roots.json`,
    );
  }
  const compiled = path.join(
    PACKAGE_ROOT,
    '.test-build',
    'adt-clients',
    source.replace(/\.ts$/, '.js'),
  );
  if (!existsSync(compiled)) {
    throw new Error(`fixturePath: ${source} is not built (${compiled})`);
  }
  return compiled;
}

/**
 * The source directory of a compiled one: `__dirname` of a test running from
 * a test build (`<package>/.test-build/<p>/src/…`) answers for its source
 * (`packages/<p>/src/…`), and a source directory (under Jest) answers for
 * itself. A test that reads a file beside its source keeps its own relative
 * path, written from where its source lies: `join(sourceDirOf(__dirname), …)`.
 */
export function sourceDirOf(dir: string): string {
  const parts = dir.split(path.sep);
  const at = parts.lastIndexOf('.test-build');
  if (at < 0) return dir;
  const [pkg, ...rest] = parts.slice(at + 1);
  if (pkg === undefined)
    throw new Error(`sourceDirOf: ${dir} names no package`);
  return path.join(REPO_ROOT, 'packages', pkg, ...rest);
}
