import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isMetadataReadCode,
  isSourceReadCode,
} from '../../../core/shared/codeSets';
import { supportsSourceCode } from '../../../core/shared/objectWire';
import { isGroupOnlyCode } from '../../../endpoints/codes';
import { buildObjectUri } from '../../../utils/activationUtils';
import { assertThrows } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';

/**
 * C6 of #304: the three code predicates over typed strings answer booleans,
 * and the group-only address is found by a typed lookup. Their callers get the
 * same results on the same inputs: own codes only, inherited names never.
 */
describe('the code lookups answer as the predicates did', () => {
  const junk = [
    '',
    'toString',
    '__proto__',
    'constructor',
    'hasOwnProperty',
    'view/dv',
  ];
  each(it, junk)('reads %j as no code', (text) => {
    assert.equal(isGroupOnlyCode(text), false);
    assert.equal(isMetadataReadCode(text), false);
    assert.equal(isSourceReadCode(text), false);
    assert.equal(supportsSourceCode(text), false);
  });
  it('reads the listed codes as theirs', () => {
    assert.equal(isGroupOnlyCode('VIEW/DV'), true);
    assert.equal(isSourceReadCode('CLAS/OC'), true);
    assert.equal(supportsSourceCode('TABL/DS'), true);
    assert.equal(isMetadataReadCode('DEVC/K'), true);
  });
  it('addresses a group-only code by its own builder', () => {
    assert.equal(
      buildObjectUri('ZV', 'VIEW/DV', undefined as never),
      '/sap/bc/adt/ddic/views/zv',
    );
  });
  // Before and after alike: the no-own-address table answers an inherited
  // name with its value (a function's text), so the refusal reads as that.
  it('refuses an inherited name before any address, as before', () => {
    assertThrows(
      () => buildObjectUri('ZV', 'toString' as never, undefined as never),
      'toString ZV: function toString()',
    );
  });
});
