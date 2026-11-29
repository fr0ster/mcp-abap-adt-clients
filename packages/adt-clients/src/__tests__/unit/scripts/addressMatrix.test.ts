/**
 * What the address matrix reads for a registry record. A record that builds no
 * address by name — a collection alone — is read at its collection, not
 * crashed on.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addressFor } from '../../../../scripts/lib/addressMatrix';
import { PROGRAM } from '../../../endpoints/objects';
import { assertEqual } from '../../helpers/assertions';

describe('addressFor', () => {
  it('builds a named address through the record', () => {
    assertEqual(addressFor(PROGRAM, ['ZREP']), {
      url: '/sap/bc/adt/programs/programs/zrep',
      byName: true,
    });
  });
  it('reads a collection-only record at its collection', () => {
    assertEqual(
      addressFor({ collection: '/sap/bc/adt/x/collection' }, ['ANY']),
      {
        url: '/sap/bc/adt/x/collection',
        byName: false,
      },
    );
  });
  it('answers nothing for a record with neither', () => {
    assert.equal(addressFor({ root: '/x' }, []), undefined);
  });
});
