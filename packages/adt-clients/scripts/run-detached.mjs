#!/usr/bin/env node
/**
 * Runs `npm test -- <args>` detached from the shell that started it, so the
 * run finishes on its own (spec §8, `npm run test:detached`). From an agent's
 * session a long run in the foreground dies with the session; detached, it
 * outlives it.
 *
 *   npm run test:detached                                   # the whole test set
 *   npm run test:detached -- src/__tests__/integration/core/class
 *
 * Output goes to `test-run.log` (or `DETACHED_LOG`). When the run ends, the
 * log's last line is `exit: <code>`: the run's exit status, after this
 * launcher is long gone. It prints the PID and returns.
 *
 * The launcher starts itself again as the detached child (`--child <log>`),
 * which runs npm with its output to the log and writes the exit line.
 */
import { spawn } from 'node:child_process';
import { appendFileSync, closeSync, openSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const npm = process.env.npm_execpath;
if (!npm) {
  process.stderr.write(
    'test:detached: run it through npm (npm run test:detached)\n',
  );
  process.exit(1);
}

const args = process.argv.slice(2);
if (args[0] === '--child') {
  const log = args[1];
  const out = openSync(log, 'a');
  const child = spawn(process.execPath, [npm, 'test', '--', ...args.slice(2)], {
    cwd: PACKAGE,
    stdio: ['ignore', out, out],
  });
  child.on('exit', (code, signal) => {
    closeSync(out);
    appendFileSync(log, `\nexit: ${code ?? signal}\n`);
  });
} else {
  const log = path.resolve(PACKAGE, process.env.DETACHED_LOG || 'test-run.log');
  closeSync(openSync(log, 'w'));
  const child = spawn(
    process.execPath,
    [fileURLToPath(import.meta.url), '--child', log, ...args],
    {
      cwd: PACKAGE,
      detached: true,
      stdio: 'ignore',
      env: process.env,
    },
  );
  child.unref();
  process.stdout.write(
    `started, pid ${child.pid} — output in ${log}\n  the last line reads exit: <code> when it ends\n`,
  );
}
