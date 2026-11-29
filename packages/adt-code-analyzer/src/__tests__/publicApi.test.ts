/** The package's value surface: the analyzer and the shipped scanner, nothing else. */
import * as assert from 'node:assert/strict';
import { it } from 'node:test';
import * as api from '../index';

it('exports exactly the analyzer and the shipped scanner', () => {
  assert.deepEqual(Object.keys(api).sort(), [
    'AdtCodeAnalyzer',
    'blockEndScanner',
  ]);
});
