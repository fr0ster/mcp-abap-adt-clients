// The node:test runner of adt-clients (spec §3): the shared runner
// (`tools/node-test/runner.mjs` at the root) with this package's build layout.
// The test build's rootDir is `..` (the packages directory), so a source file
// `src/x.ts` is compiled to `.test-build/adt-clients/src/x.js`.
//
//   node tools/run-tests.mjs --entry <entry> [--env NAME=VALUE]… [option]… [path]…
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../../../tools/node-test/runner.mjs';

const packageDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

await main({
  packageDir,
  repoRoot: path.resolve(packageDir, '..', '..'),
  compiled: (source) =>
    path.join(
      packageDir,
      '.test-build',
      'adt-clients',
      source.replace(/\.[tj]s$/, '.js'),
    ),
  preloads: [],
  jestArgs: { default: [] },
});
