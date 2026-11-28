/**
 * `mockModule` (spec §6.4), over modules of its own written to a temporary
 * directory: a consumer loaded after the mock calls the replacement, one
 * loaded before keeps the real module, the replacement lasts for the whole
 * file, and the two forms keep or drop the real exports.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import { mockModule } from '../../helpers/moduleMock';

const dir = mkdtempSync(path.join(tmpdir(), 'module-mock-'));
const target = path.join(dir, 'target.js');
writeFileSync(
  target,
  "exports.greet = () => 'real'; exports.other = () => 'other';\n",
);
for (const name of ['before', 'after']) {
  writeFileSync(
    path.join(dir, `${name}.js`),
    "const { greet } = require('./target'); exports.call = () => greet();\n",
  );
}
const keepTarget = path.join(dir, 'keep.js');
writeFileSync(
  keepTarget,
  "exports.greet = () => 'real'; exports.other = () => 'other';\n",
);

const before = require(path.join(dir, 'before.js')) as { call(): string };
mockModule(target, { greet: () => 'mocked' });
mockModule(keepTarget, { greet: () => 'mocked' }, { keepReal: true });
const after = require(path.join(dir, 'after.js')) as { call(): string };

describe('mockModule', () => {
  it('reaches a consumer loaded after it', () => {
    assert.equal(after.call(), 'mocked');
  });
  it('leaves a consumer loaded before it with the real module', () => {
    assert.equal(before.call(), 'real');
  });
  it('lasts for the whole file', () => {
    assert.equal((require(target) as { greet(): string }).greet(), 'mocked');
  });
  it('replaces the whole module unless the real one is kept', () => {
    assert.equal((require(target) as { other?: unknown }).other, undefined);
    const kept = require(keepTarget) as { greet(): string; other(): string };
    assert.equal(kept.greet(), 'mocked');
    assert.equal(kept.other(), 'other');
  });
  it('refuses an empty replacement', () => {
    assert.throws(() => mockModule(target, {}), /nothing to replace/);
  });
});
