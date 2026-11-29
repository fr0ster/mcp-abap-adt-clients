/**
 * The resolve hook of legacy's node:test build (spec §4): answers exactly the
 * names of `tools/sibling-sources.json` (today `@mcp-abap-adt/adt-clients`)
 * with their compiled files in the test build, and leaves every other
 * request to Node. Legacy's tests also reach adt-clients' sources through its
 * test helpers, by relative path; answering the name with the same compiled
 * files keeps one copy of every class.
 *
 * Preloaded (`--require`) in every legacy test file's process, and in the
 * runner's own process before legacy's global setup loads. Written over
 * `Module._resolveFilename`, which every Node line CI runs has.
 */
import Module = require('node:module');

import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { sourceDirOf } from '../../../../adt-clients/src/__tests__/helpers/packagePaths';

/** The package directory: this file is compiled into `.test-build/adt-clients-legacy/src/__tests__/helpers`. */
function packageDir(start: string): string {
  let dir = start;
  for (;;) {
    try {
      const manifest = JSON.parse(
        readFileSync(path.join(dir, 'package.json'), 'utf8'),
      ) as {
        name?: string;
      };
      if (manifest.name === '@mcp-abap-adt/adt-clients-legacy') return dir;
    } catch {
      // no manifest here
    }
    const parent = path.dirname(dir);
    if (parent === dir)
      throw new Error(`resolveHook: no legacy package above ${start}`);
    dir = parent;
  }
}

/** `../adt-clients/src/index.ts` → `<build>/adt-clients/src/index.js`. */
export function compiledFile(buildDir: string, target: string): string {
  if (!target.startsWith('../') || !target.endsWith('.ts')) {
    throw new Error(`resolveHook: not a ../….ts source entry: ${target}`);
  }
  return path.join(buildDir, `${target.slice('../'.length, -'.ts'.length)}.js`);
}

/** The table's names and their compiled files. */
export function compiledTable(dir: string): Map<string, string> {
  const table = JSON.parse(
    readFileSync(path.join(dir, 'tools', 'sibling-sources.json'), 'utf8'),
  ) as Record<string, string>;
  const buildDir = path.join(dir, '.test-build');
  return new Map(
    Object.entries(table).map(([name, t]) => [name, compiledFile(buildDir, t)]),
  );
}

const HOOKED = Symbol.for('adt-clients-legacy: resolve hook');

/** Installs the hook once in this process. */
export function install(): void {
  const host = Module as unknown as Record<string | symbol, unknown>;
  if (host[HOOKED] === true) return;
  const files = compiledTable(packageDir(sourceDirOf(__dirname)));
  const original = host._resolveFilename as (
    request: string,
    ...rest: unknown[]
  ) => string;
  // adt-clients' sources compiled into this build resolve their own
  // dependencies (adt-clients' devDependencies, not hoisted) from where their
  // sources lie, as their own build resolves them.
  const dir = packageDir(__dirname);
  const clientBuild = `${path.sep}.test-build${path.sep}adt-clients${path.sep}`;
  const clientDir = path.join(dir, '..', 'adt-clients');
  host._resolveFilename = function (
    this: unknown,
    request: string,
    ...rest: unknown[]
  ): string {
    const file = files.get(request);
    try {
      return Reflect.apply(original, this, [file ?? request, ...rest]);
    } catch (error) {
      const parent = rest[0] as { filename?: unknown } | undefined;
      const from = typeof parent?.filename === 'string' ? parent.filename : '';
      if (
        file === undefined &&
        from.includes(clientBuild) &&
        !request.startsWith('.')
      ) {
        return require.resolve(request, { paths: [clientDir] });
      }
      throw error;
    }
  };
  host[HOOKED] = true;
}

install();
