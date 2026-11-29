// The node:test runner of adt-code-analyzer: the shared runner
// (`tools/node-test/runner.mjs` at the root) with this package's layout. The
// test build's rootDir is `src`, so `src/x.ts` is compiled to
// `.test-build/x.js`.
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
  // `src/x.ts` → `.test-build/x.js`, by plain string code.
  compiled: (source) =>
    path.join(
      packageDir,
      '.test-build',
      `${source.slice('src/'.length, -3)}.js`,
    ),
  preloads: [],
});
