import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getObjectUri } from '../../../utils/checkRun';

// The addresses the friendly names and lower-case codes built before
// interfaces-adt 21.0.0, unchanged under the codes of the tables.
describe('getObjectUri — DDIC source types', () => {
  it('DSFD/SCF is the dsfd sources path', () => {
    assert.equal(
      getObjectUri('DSFD/SCF', 'ZOK_TEST_FUNC'),
      '/sap/bc/adt/ddic/dsfd/sources/zok_test_func',
    );
  });

  it('TABL/DS (an append structure) is the structures path', () => {
    assert.equal(
      getObjectUri('TABL/DS', 'ZOK_S_APPEND'),
      '/sap/bc/adt/ddic/structures/zok_s_append',
    );
  });

  it('FUGR/FF names its group as the parent', () => {
    assert.equal(
      getObjectUri('FUGR/FF', 'Z_FM', 'ZFG'),
      '/sap/bc/adt/functions/groups/zfg/fmodules/z_fm',
    );
  });
});
