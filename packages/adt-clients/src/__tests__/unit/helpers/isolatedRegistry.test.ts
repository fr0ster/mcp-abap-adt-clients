/**
 * `isolatedRegistry` (spec §6.5): a module loaded inside, and what it loads
 * in turn, are fresh instances; the outside ones are the same objects after;
 * a throw inside still restores the cache. Over modules of its own written to
 * a temporary directory.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import { isolatedRegistry } from '../../helpers/isolatedRegistry';

const dir = mkdtempSync(path.join(tmpdir(), 'isolated-'));
const dep = path.join(dir, 'dep.js');
const top = path.join(dir, 'top.js');
writeFileSync(dep, 'exports.state = {};\n');
writeFileSync(top, "exports.dep = require('./dep');\n");

describe('isolatedRegistry', () => {
  it('gives fresh instances inside, transitively, and the same ones outside after', () => {
    const outside = require(top) as { dep: object };
    const inside = isolatedRegistry(() => require(top) as { dep: object });
    assert.notEqual(inside, outside);
    assert.notEqual(inside.dep, outside.dep);
    assert.equal(require(top), outside);
    assert.equal(require(dep), outside.dep);
  });

  it('restores the cache when the work throws', () => {
    const before = require(dep);
    assert.throws(
      () =>
        isolatedRegistry(() => {
          require(dep);
          throw new Error('inside');
        }),
      /inside/,
    );
    assert.equal(require(dep), before);
  });

  it('answers what the work returns', () => {
    assert.equal(
      isolatedRegistry(() => 42),
      42,
    );
  });
});
