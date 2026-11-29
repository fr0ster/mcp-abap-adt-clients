/**
 * A committed expected value in place of a Jest snapshot (spec §6.7).
 *
 * The values a file's snapshots held live in `__expected__/<file>.ts`, keyed
 * as Jest keyed them: the test's full name (describe titles and its own,
 * joined by spaces) and the snapshot's number within the test. Nothing writes
 * them: an expected value changes only by an edit in a commit.
 */

/** The expected value of the `n`th snapshot of the test named `testName`. */
export function expectedSnapshot(
  expected: Readonly<Record<string, unknown>>,
  testName: string,
  n = 1,
): unknown {
  const key = `${testName} ${n}`;
  if (!Object.hasOwn(expected, key)) {
    throw new Error(`expectedSnapshot: no expected value for "${key}"`);
  }
  return expected[key];
}
