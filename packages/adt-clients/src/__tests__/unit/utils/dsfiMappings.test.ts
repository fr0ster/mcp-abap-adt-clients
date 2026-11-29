import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildObjectUri } from '../../../utils/activationUtils';
import { getObjectUri } from '../../../utils/checkRun';

describe('DSFI/DSFD object-uri mappings', () => {
  it('checkRun.getObjectUri maps DSFI/SFI', () => {
    assert.equal(
      getObjectUri('DSFI/SFI', 'ZOK_IMPL'),
      '/sap/bc/adt/ddic/dsfi/zok_impl',
    );
  });

  it('buildObjectUri (group activation) maps DSFI/SFI and DSFD/SCF', () => {
    assert.equal(
      buildObjectUri('ZOK_IMPL', 'DSFI/SFI'),
      '/sap/bc/adt/ddic/dsfi/zok_impl',
    );
    assert.equal(
      buildObjectUri('ZOK_FUNC', 'DSFD/SCF'),
      '/sap/bc/adt/ddic/dsfd/sources/zok_func',
    );
  });
});
