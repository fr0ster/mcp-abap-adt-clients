// The node:test runner of adt-clients-legacy (spec §3): the shared runner
// (`tools/node-test/runner.mjs` at the root) with this package's layout and
// its two preloads, loaded by --require in every test file's process before
// any test module: the resolve hook for `@mcp-abap-adt/adt-clients`, then
// `legacySetup` (the legacy registrations and test configuration), as Jest's
// `setupFiles` did until the live move. The runner's own process gets the
// hook alone, before
// legacy's global setup loads.
//
//   node tools/run-tests.mjs --entry <entry> [--env NAME=VALUE]… [option]… [path]…
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../../../tools/node-test/runner.mjs';

const packageDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const compiled = (source) =>
  path.join(
    packageDir,
    '.test-build',
    'adt-clients-legacy',
    source.replace(/\.[tj]s$/, '.js'),
  );
const hook = compiled('src/__tests__/helpers/resolveHook.ts');

await main({
  packageDir,
  repoRoot: path.resolve(packageDir, '..', '..'),
  compiled,
  preloads: [hook, compiled('src/__tests__/helpers/legacySetup.ts')],
  hostPreloads: [hook],
  jestArgs: { default: ['-c', 'jest.unit.config.js'] },
});
