/**
 * Spec §4.2, "Sources": the package builds no request, writes no ADT address
 * beyond spec §2.2's shapes, runs no regular expression and no timer, and
 * neither imports nor declares abaplint (the goal). Each rule is proven
 * load-bearing by a planted violation the scan must find. Beside them, the
 * repository's forbidden forms of #304 (`tools/sourceRules.js`).
 */
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import {
  abaplintDependencies,
  productionFiles,
  scanSource,
} from './helpers/sourceScan';

const packageRoot = path.resolve(__dirname, '..', '..');
const srcRoot = path.join(packageRoot, 'src');

interface IFinding {
  file: string;
  line: number;
  rule: string;
  kind: string;
  text: string;
}
const rules: { findForbidden(tsconfigPath: string): IFinding[] } = require(
  path.resolve(packageRoot, '..', '..', 'tools', 'sourceRules.js'),
);

describe('the package source', () => {
  it('holds no request, ADT path, regex, timer, abaplint or module state', () => {
    const findings = productionFiles(srcRoot).flatMap((file) =>
      scanSource(fs.readFileSync(file, 'utf8'), path.relative(srcRoot, file)),
    );
    assert.deepEqual(findings, []);
  });

  it('declares no abaplint in any dependency section', () => {
    const manifest: Record<string, unknown> = JSON.parse(
      fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
    );
    assert.deepEqual(abaplintDependencies(manifest), []);
  });

  it('finds no forbidden form of #304', () => {
    const findings = rules.findForbidden(
      path.join(packageRoot, 'tsconfig.json'),
    );
    assert.deepEqual(
      findings.map((f) => `${f.file}:${f.line} ${f.rule}/${f.kind} ${f.text}`),
      [],
    );
  });
});

describe('the scan finds each planted violation', () => {
  const rulesOf = (text: string, file = 'planted.ts') =>
    scanSource(text, file).map((finding) => finding.rule);

  it('a makeAdtRequest call', () => {
    assert.deepEqual(rulesOf('connection.makeAdtRequest({ url: "x" });'), [
      'request',
    ]);
  });
  it('an ADT path literal outside the shapes, and none inside them', () => {
    assert.deepEqual(rulesOf("const u = '/sap/bc/adt/oo/classes';"), [
      'adt-path',
    ]);
    assert.deepEqual(
      rulesOf(['const u = `/sap/bc/adt/', '$', '{x}`;'].join('')),
      ['adt-path'],
    );
    assert.deepEqual(rulesOf("const u = '/sap/bc/adt/x';", 'includes.ts'), []);
  });
  it('a regular expression literal and RegExp', () => {
    assert.deepEqual(rulesOf('const r = /a+/;'), ['regex']);
    assert.deepEqual(rulesOf("const r = new RegExp('a');"), ['regex']);
  });
  it('a timer', () => {
    assert.deepEqual(rulesOf('setTimeout(() => 0, 1);'), ['timer']);
    assert.deepEqual(rulesOf('setImmediate(() => 0);'), ['timer']);
    assert.deepEqual(
      rulesOf("import { setTimeout as s } from 'node:timers';"),
      ['timer', 'timer'],
    );
  });
  it('a mutable module-level binding', () => {
    assert.deepEqual(rulesOf('let last: string | undefined;'), [
      'module-state',
    ]);
    assert.deepEqual(rulesOf('const kept = 1;'), []);
    assert.deepEqual(rulesOf('const cache = new Map<string, string>();'), [
      'module-state',
    ]);
    assert.deepEqual(rulesOf('const links = new WeakMap<object, string>();'), [
      'module-state',
    ]);
    assert.deepEqual(rulesOf('const seen = new WeakSet<object>();'), [
      'module-state',
    ]);
    assert.deepEqual(rulesOf("const names = new Set(['A']);"), [
      'module-state',
    ]);
    assert.deepEqual(
      rulesOf("const TABLE: ReadonlySet<string> = new Set(['A']);"),
      [],
    );
  });
  it('an abaplint import or require, and a declared dependency', () => {
    assert.deepEqual(rulesOf("import { Registry } from '@abaplint/core';"), [
      'abaplint',
    ]);
    assert.deepEqual(rulesOf("const a = require('abaplint');"), ['abaplint']);
    assert.deepEqual(
      abaplintDependencies({ devDependencies: { '@abaplint/core': '1' } }),
      ['devDependencies: @abaplint/core'],
    );
  });
});
