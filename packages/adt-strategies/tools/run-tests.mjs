// The node:test runner of adt-strategies (spec §3): the shared runner
// (`tools/node-test/runner.mjs` at the root) with this package's layout. The
// test build's rootDir is `..` (its tests import adt-clients' test code), so
// `src/x.ts` is compiled to `.test-build/adt-strategies/src/x.js`.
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
      'adt-strategies',
      source.replace(/\.[tj]s$/, '.js'),
    ),
  preloads: [],
  jestArgs: { default: ['-c', 'jest.config.js'] },
});
