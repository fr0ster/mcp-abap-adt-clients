/**
 * `buildObjectUri` takes each code's address from one typed table keyed by
 * the type codes of interfaces-adt (`OWN_ADDRESS`, `PARENTED_ADDRESS` in
 * `endpoints/codes.ts`), whose builders are the records of
 * `endpoints/objects.ts` — never from a branch on a code's text.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
} from '@mcp-abap-adt/interfaces-adt';
import {
  NO_OWN_ADDRESS,
  OWN_ADDRESS,
  PARENTED_ADDRESS,
} from '../../../endpoints/codes';
import { FUNCTION_MODULE, TYPE_GROUP } from '../../../endpoints/objects';
import { buildObjectUri } from '../../../utils/activationUtils';
import {
  assertEqual,
  assertNotContains,
  assertNotMatch,
} from '../../helpers/assertions';
import { sourceDirOf } from '../../helpers/packagePaths';

/** Every code of every table. */
const CODES = [
  ...new Set(
    [ADT_TYPES_ONPREM, ADT_TYPES_CLOUD, ADT_TYPES_BASIS_740].flatMap((table) =>
      Object.values(table).flatMap((entry) => Object.keys(entry.codes)),
    ),
  ),
].sort();

describe('the address of every code comes from one typed table', () => {
  it('every code has exactly one way to its address', () => {
    for (const code of CODES) {
      const ways = [
        Object.hasOwn(OWN_ADDRESS, code),
        Object.hasOwn(PARENTED_ADDRESS, code),
        Object.hasOwn(NO_OWN_ADDRESS, code),
      ].filter(Boolean);
      assertEqual([code, ways.length], [code, 1]);
    }
  });

  it("a type group's address is its record's, the name as given", () => {
    assert.equal(buildObjectUri('ZTg/1', 'TYPE/DG'), TYPE_GROUP.uri('ZTg/1'));
    assert.equal(
      buildObjectUri('ZTg/1', 'TYPE/DG'),
      '/sap/bc/adt/ddic/typegroups/ZTg%2F1',
    );
  });

  it("a parented code's address is its record's, under the parent", () => {
    assert.equal(
      buildObjectUri('Z_FM', 'FUGR/FF', 'ZFG'),
      FUNCTION_MODULE.uri('ZFG', 'Z_FM'),
    );
  });

  it('a definition keeps its name as given: APLO/TYP, SAJC, SAJT', () => {
    assert.equal(
      buildObjectUri('/ABC/MyLog', 'APLO/TYP'),
      '/sap/bc/adt/applicationlog/objects/%2FABC%2FMyLog',
    );
    assert.equal(
      buildObjectUri('Z_Cat', 'SAJC'),
      '/sap/bc/adt/applicationjob/catalogs/Z_Cat',
    );
    assert.equal(
      buildObjectUri('Z_Tmpl', 'SAJT'),
      '/sap/bc/adt/applicationjob/templates/Z_Tmpl',
    );
  });

  it('buildObjectUri branches on no code literal', () => {
    const source = readFileSync(
      join(sourceDirOf(__dirname), '../../../utils/activationUtils.ts'),
      'utf-8',
    );
    const body = source.slice(source.indexOf('export function buildObjectUri'));
    const end = body.indexOf('\n}\n');
    assertNotMatch(body.slice(0, end), /type\s*===\s*'/);
    assertNotContains(body.slice(0, end), 'seg(');
  });
});
