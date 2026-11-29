#!/usr/bin/env node
/**
 * Runs the integration tests of one object type (spec §8, `npm run test:module`).
 *
 *   npm run test:module -- class
 *   npm run test:module -- shared
 *
 * A name is a directory under `src/__tests__/integration/core/`, or `shared`
 * for `src/__tests__/integration/shared`. It runs `npm test -- <that path>`,
 * an exact path as the runner takes it, and exits with its code. An unknown
 * name is refused, naming the ones there are.
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE = path.resolve(__dirname, '..');
const CORE = 'src/__tests__/integration/core';

/** The path a name stands for, or undefined. */
function pathOf(name) {
  if (name === 'shared') return 'src/__tests__/integration/shared';
  if (!/^[A-Za-z]+$/.test(name)) return undefined;
  const dir = `${CORE}/${name}`;
  return fs.existsSync(path.join(PACKAGE, dir)) ? dir : undefined;
}

const name = process.argv[2];
const target = name === undefined ? undefined : pathOf(name);
if (target === undefined) {
  const names = fs
    .readdirSync(path.join(PACKAGE, CORE), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  process.stderr.write(
    `${name === undefined ? 'Usage: npm run test:module -- <name>' : `Unknown module: ${name}`}\n` +
      `Modules: ${[...names, 'shared'].join(', ')}\n`,
  );
  process.exit(1);
}

const npm = process.env.npm_execpath;
if (!npm) {
  process.stderr.write(
    'test:module: run it through npm (npm run test:module -- <name>)\n',
  );
  process.exit(1);
}
const run = spawnSync(process.execPath, [npm, 'test', '--', target], {
  cwd: PACKAGE,
  stdio: 'inherit',
});
process.exit(run.status ?? 1);
