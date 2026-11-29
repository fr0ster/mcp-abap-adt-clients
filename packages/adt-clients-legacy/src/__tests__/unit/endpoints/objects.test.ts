/**
 * The one address of its own the legacy classes declare, against the exact
 * address it must be, beside the root package's record it replaces on 7.40.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TRANSPORT_REQUEST } from '@mcp-abap-adt/adt-clients';
import { TRANSPORT_REQUEST_LEGACY } from '../../../core/transport/readLegacy';

describe('records', () => {
  it('transport request has a legacy address of its own', () => {
    assert.equal(
      TRANSPORT_REQUEST.collection,
      '/sap/bc/adt/cts/transportrequests',
    );
    assert.equal(
      TRANSPORT_REQUEST_LEGACY.collection,
      '/sap/bc/cts/transportrequests',
    );
  });
});
