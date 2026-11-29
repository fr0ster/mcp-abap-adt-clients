import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { each } from '../../helpers/eachTitle';

/**
 * A walk is several requests, and `IResultStrategy` takes one answer. A member
 * that cannot be given a reading has already chosen one for the consumer, so
 * the walk belongs to the consumer — assembled over `fetchNodeStructure`, which
 * is a single request and keeps its slot.
 */
describe('AdtUtils', () => {
  const surface = AdtUtils.prototype as unknown as Record<string, unknown>;

  each(it, [
    'getPackageContents',
    'getPackageContentsList',
    'getPackageHierarchy',
  ])('no longer offers %s', (name) => {
    assert.equal(surface[name], undefined);
  });

  it('still offers the single-request step the walk was built from', () => {
    assert.equal(typeof surface.fetchNodeStructure, 'function');
  });
});
