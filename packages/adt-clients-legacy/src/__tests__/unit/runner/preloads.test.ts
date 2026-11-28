/**
 * Every legacy test file's process loads the legacy preloads before any test
 * module (spec §3.1): this file's own process has the resolve hook and the
 * legacy registrations and test configuration in its module cache before
 * this file's first line ran.
 */
import assert from 'node:assert/strict';
import { it } from 'node:test';

const loadedFirst = Object.keys(require.cache).map((f) =>
  f.split('\\').join('/'),
);

it('has the resolve hook, the registrations and the legacy test configuration loaded first', () => {
  for (const name of [
    '/helpers/resolveHook.js',
    '/helpers/legacySetup.js',
    '/helpers/legacyRegistrations.js',
    '/helpers/legacyTestConfig.js',
  ]) {
    assert.ok(
      loadedFirst.some((f) => f.endsWith(name)),
      `${name} was not loaded before the test file`,
    );
  }
});
