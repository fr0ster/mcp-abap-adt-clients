import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { assertCompare, assertNotMatch } from '../helpers/assertions';
import { each } from '../helpers/eachTitle';

/**
 * The server is the authority on its own requests.
 *
 * A field typed as required that arrives `undefined` is a defect in the
 * caller's code, which the compiler already told them about. What this package
 * must not do is answer for the server: a string composed here before the
 * request existed is not something a strategy can read, and it never reaches
 * `answering`, so the member breaks its own contract by throwing where it
 * promised an `IAdtResponse`.
 *
 * What replaces a guard is nothing. Where the value reaches
 * `encodeSapObjectName` the URL is built from what was given and SAP answers;
 * where a method is called on it first a `TypeError` is raised locally, and
 * that is accepted — a defect in the caller's code says so in the caller's
 * stack.
 */
describe('production code', () => {
  const files = execSync('git ls-files src', { encoding: 'utf8' })
    .split('\n')
    .filter((f) => f.endsWith('.ts') && !f.includes('__tests__'));

  it('finds the files to check', () => {
    assertCompare(files.length, '>', 100);
  });

  /**
   * The one exception, and it is named rather than pattern-matched.
   *
   * A create without a package: SAP creates nothing — most creates are refused
   * by the transport system (CTS_WBO_API 018), a message class is answered
   * 201 Created with nothing created — and the type cannot rule out an empty
   * string. Every other missing field produces a request the server answers —
   * a reading a strategy can take.
   */
  const PACKAGE_ON_CREATE =
    /packageName is required for create: SAP creates nothing without one/;

  each(it, files)('%s validates no input', (file) => {
    const source = readFileSync(file, 'utf8').replace(PACKAGE_ON_CREATE, '');
    assertNotMatch(source, /throw new \w*Error\([`'"][^`'"]*is required/i);
  });
});
