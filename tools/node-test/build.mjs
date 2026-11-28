// The test build of a package (spec §2): removes `.test-build/`, then compiles
// with the package's own `tsc`, by `tsconfig.node-test.json`, the test files
// `tools/test-owners.json` gives to node:test and the fixed roots of
// `tools/node-test-roots.json`, plus what they import:
//   - `include` / `exclude`: globs of the non-test modules the tests load by
//     `require` (which tsc does not follow), minus the helpers that still use
//     Jest's API until they move;
//   - `fixtures`: the standalone fixtures a test runs as a process of its own.
// The file list is generated here, into `.test-build.tsconfig.json`
// (gitignored), never written by hand.
//
//   node ../../tools/node-test/build.mjs          # from a package directory
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const packageDir = process.cwd();
const read = (f) => JSON.parse(readFileSync(path.join(packageDir, f), 'utf8'));

const owners = read('tools/test-owners.json');
const roots = read('tools/node-test-roots.json');
const files = [
  ...Object.entries(owners)
    .filter(([, owner]) => owner === 'node')
    .map(([file]) => file),
  ...(roots.fixtures ?? []),
].sort();

for (const f of files) {
  if (!existsSync(path.join(packageDir, f))) {
    console.error(`test-build: ${f} does not exist`);
    process.exit(1);
  }
}

rmSync(path.join(packageDir, '.test-build'), { recursive: true, force: true });
const generated = '.test-build.tsconfig.json';
writeFileSync(
  path.join(packageDir, generated),
  `${JSON.stringify(
    {
      extends: './tsconfig.node-test.json',
      files,
      include: roots.include ?? [],
      exclude: [
        'node_modules',
        'dist',
        '.test-build',
        '**/*.test.ts',
        ...(roots.exclude ?? []),
      ],
    },
    null,
    2,
  )}\n`,
);
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc', {
  paths: [packageDir],
});
const r = spawnSync(process.execPath, [tsc, '-p', generated], {
  cwd: packageDir,
  stdio: 'inherit',
});
process.exit(r.status ?? 1);
