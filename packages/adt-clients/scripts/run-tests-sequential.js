#!/usr/bin/env node
/**
 * Runs the integration groups one after the other (spec §8,
 * `npm run test:sequential`): `npm test -- <group path>` per group, an exact
 * path as the runner takes it. A failed group does not stop the next; the
 * exit is non-zero when any group failed.
 *
 *   npm run test:sequential
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE = path.resolve(__dirname, '..');

const GROUPS = [
  'class',
  'domain',
  'dataElement',
  'interface',
  'program',
  'table',
  'structure',
  'package',
  'functionGroup',
  'functionModule',
  'transport',
].map((g) => `src/__tests__/integration/core/${g}`);
GROUPS.push('src/__tests__/integration/shared');

const missing = GROUPS.filter((g) => !fs.existsSync(path.join(PACKAGE, g)));
if (missing.length > 0) {
  process.stderr.write(
    `test:sequential: no such group: ${missing.join(', ')}\n`,
  );
  process.exit(1);
}
const npm = process.env.npm_execpath;
if (!npm) {
  process.stderr.write(
    'test:sequential: run it through npm (npm run test:sequential)\n',
  );
  process.exit(1);
}

const failed = [];
for (const group of GROUPS) {
  process.stdout.write(`\n=== ${group}\n`);
  const run = spawnSync(process.execPath, [npm, 'test', '--', group], {
    cwd: PACKAGE,
    stdio: 'inherit',
  });
  if (run.status !== 0) failed.push(group);
}
process.stdout.write(
  `\n${GROUPS.length - failed.length} of ${GROUPS.length} groups passed${failed.length ? `; failed: ${failed.join(', ')}` : ''}\n`,
);
process.exit(failed.length > 0 ? 1 : 0);
