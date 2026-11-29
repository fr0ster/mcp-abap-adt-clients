/**
 * The type-to-address tables answer from the registry, and the four defects the
 * duplication produced are gone (spec, "What the duplication has already
 * produced", 1–3 and 5).
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getObjectMetadataUri,
  getObjectSourceUri,
} from '../../../core/shared/objectWire';
import { buildAtcObjectUri } from '../../../runtime/atc/run';
import { buildObjectUri } from '../../../utils/activationUtils';
import { getObjectUri } from '../../../utils/checkRun';
import { assertNotContains, assertThrows } from '../../helpers/assertions';

describe('defect 1: ENHO/ENH is not a transformation', () => {
  it('XSLT/VT is', () => {
    assert.equal(
      buildObjectUri('ZX', 'XSLT/VT'),
      '/sap/bc/adt/xslt/transformations/zx',
    );
  });
  it('ENHO/ENH no longer reaches the XSLT collection', () => {
    let built: string | undefined;
    try {
      // @ts-expect-error -- ENHO/ENH is no code of the tables
      built = buildObjectUri('ZENH', 'ENHO/ENH');
    } catch {
      built = undefined;
    }
    assertNotContains(built ?? '', '/xslt/');
  });
});

describe("defect 2: an interface by ADT's own code", () => {
  it('INTF/OI reads', () => {
    assert.equal(
      getObjectMetadataUri('INTF/OI', 'ZIF_X'),
      '/sap/bc/adt/oo/interfaces/zif_x',
    );
    assert.equal(
      getObjectSourceUri('INTF/OI', 'ZIF_X'),
      '/sap/bc/adt/oo/interfaces/zif_x/source/main',
    );
  });
});

describe('defect 3: a data element by DTEL/DE', () => {
  it('DTEL/DE reads', () => {
    assert.equal(
      getObjectMetadataUri('DTEL/DE', 'ZDE'),
      '/sap/bc/adt/ddic/dataelements/zde',
    );
  });
});

describe('defect 5: a function module needs its group', () => {
  it('with the group', () => {
    assert.equal(
      buildObjectUri('Z_FM', 'FUGR/FF', 'ZFG'),
      '/sap/bc/adt/functions/groups/zfg/fmodules/z_fm',
    );
  });
  it('without it, does not compile — and throws before any request', () => {
    // @ts-expect-error -- FUGR/FF is addressed under its group
    assertThrows(() => buildObjectUri('Z_FM', 'FUGR/FF'), /functionGroup/);
  });
});

describe('the include kinds are told apart', () => {
  it('program include, function include', () => {
    assert.equal(
      buildObjectUri('ZREP_TOP', 'PROG/I'),
      '/sap/bc/adt/programs/includes/zrep_top',
    );
    assert.equal(
      buildObjectUri('LZFGTOP', 'FUGR/I', 'ZFG'),
      '/sap/bc/adt/functions/groups/zfg/includes/lzfgtop',
    );
  });
});

describe('every table agrees on a class', () => {
  it('one address', () => {
    const expected = '/sap/bc/adt/oo/classes/zcl_x';
    assert.equal(buildObjectUri('ZCL_X', 'CLAS/OC'), expected);
    assert.equal(getObjectUri('CLAS/OC', 'ZCL_X'), expected);
    assert.equal(getObjectMetadataUri('CLAS/OC', 'ZCL_X'), expected);
    assert.equal(
      buildAtcObjectUri({ objectType: 'class', objectName: 'ZCL_X' }),
      expected,
    );
  });
});

describe('an enhancement name is encoded once', () => {
  it('a namespace is not double-encoded', () => {
    assert.equal(
      buildObjectUri('/NSP/ZENH', 'ENHO/XHB'),
      '/sap/bc/adt/enhancements/enhoxhb/%2Fnsp%2Fzenh',
    );
  });
});

describe('no invented address', () => {
  it('an unknown type does not compile, and throws', () => {
    // @ts-expect-error -- ABCD/XY is no code of the tables
    assertThrows(() => buildObjectUri('ZX', 'ABCD/XY'), /ABCD\/XY/);
  });
  it('ENHO/ENH, which names no subtype, does not compile, and throws', () => {
    // @ts-expect-error -- ENHO/ENH is no code of the tables
    assertThrows(() => buildObjectUri('ZENH', 'ENHO/ENH'));
  });
  it('a missing type does not compile, and throws rather than guessing from the name', () => {
    // @ts-expect-error -- the type is required
    assertThrows(() => buildObjectUri('ZCL_X'), /type/i);
  });
  it('a message of a message class has no address of its own: it does not compile, and throws', () => {
    // @ts-expect-error -- MSAG/NN has no address of its own
    assertThrows(() => buildObjectUri('001', 'MSAG/NN'), /row in its class/);
  });
});
