// The package's test run until clients #317 lands its shared runner
// (`tools/node-test/runner.mjs`): every compiled `*.test.js` under
// `.test-build/` on `node --test`, or the compiled files and directories
// given. Temporary; replaced by #317's thin `run-tests.mjs` at the rebase.
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '.test-build');

function collect(entry, files) {
  if (statSync(entry).isDirectory()) {
    for (const name of readdirSync(entry).sort())
      collect(path.join(entry, name), files);
  } else if (entry.endsWith('.test.js')) files.push(entry);
}

const given = process.argv.slice(2);
const files = [];
for (const entry of given.length ? given : [root])
  collect(path.resolve(entry), files);
if (!files.length) {
  process.stderr.write('No compiled test file found\n');
  process.exit(1);
}
const run = spawnSync(process.execPath, ['--test', ...files], {
  stdio: 'inherit',
});
process.exit(run.status ?? 1);
