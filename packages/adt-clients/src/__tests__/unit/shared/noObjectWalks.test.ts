import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { each } from '../../helpers/eachTitle';

/**
 * Three members read an object's node structure, found the child type's node
 * id, and read that node. Two requests each, so no reading could be given for
 * one — `IResultStrategy` takes a single answer — and the list shape was fixed
 * at `string[]` for every caller.
 *
 * `fetchNodeStructure` is the step they were built from, and it stays.
 */
describe('AdtUtils', () => {
  const surface = AdtUtils.prototype as unknown as Record<string, unknown>;

  each(it, [
    'getIncludesList',
    'listFunctionModules',
    'listFunctionGroupIncludes',
  ])('no longer offers %s', (name) => {
    assert.equal(surface[name], undefined);
  });

  it('keeps the single-request step and the members beside it', () => {
    assert.equal(typeof surface.fetchNodeStructure, 'function');
    assert.equal(typeof surface.getInclude, 'function');
    assert.equal(typeof surface.readObjectSource, 'function');
  });
});
