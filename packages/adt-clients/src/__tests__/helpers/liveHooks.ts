/**
 * A suite's `before` and `after` with Jest's skip (plan Task 8 ruling).
 *
 * node:test runs a suite's `before` and `after` even when every test in it is
 * skipped (measured on Node 22 and 26), where Jest runs neither — and a live
 * suite's `before` opens a session or reads a case the configuration lacks,
 * so it would fail a suite whose every test said why it skipped. Here:
 * - `before(fn)` runs `fn` once, ahead of the first test of its suite that
 *   actually runs (node:test runs `beforeEach` for those alone), and throws
 *   its error again for every later one, as a failed `beforeAll` failed them;
 * - `after(fn)` runs `fn` only when a test of its suite ran — so only after
 *   that suite's `before` ran, when it has one.
 *
 * A suite is told apart by its full name, which node:test's own `before` sees
 * on the suite's context.
 */
import * as nodeTest from 'node:test';

type Hook = () => unknown;

/** The suites (by full name) one of whose tests ran in this process. */
const ran = new Set<string>();

/**
 * Records the suite's full name when it starts, and marks the suite as run
 * once a test of it runs. Answers the name.
 */
function trackSuite(): () => string | undefined {
  let name: string | undefined;
  nodeTest.before((t) => {
    name = t.fullName;
  });
  nodeTest.beforeEach(() => {
    if (name !== undefined) ran.add(name);
  });
  return () => name;
}

export function before(fn: Hook): void {
  trackSuite();
  let outcome: { error?: unknown } | undefined;
  nodeTest.beforeEach(async () => {
    if (outcome === undefined) {
      outcome = {};
      try {
        await fn();
      } catch (error) {
        outcome.error = error;
      }
    }
    if ('error' in outcome) throw outcome.error;
  });
}

export function after(fn: Hook): void {
  const suite = trackSuite();
  nodeTest.after(async () => {
    const name = suite();
    if (name !== undefined && ran.has(name)) await fn();
  });
}
