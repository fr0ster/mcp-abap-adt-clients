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
  moduleState,
  plantedProgram,
  productionFiles,
  productionProgram,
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
  it('holds no request, ADT path, regex, timer or abaplint', () => {
    const findings = productionFiles(srcRoot).flatMap((file) =>
      scanSource(fs.readFileSync(file, 'utf8'), path.relative(srcRoot, file)),
    );
    assert.deepEqual(findings, []);
  });

  it('holds no module-level state', () => {
    const { program, files } = productionProgram(
      path.join(packageRoot, 'tsconfig.json'),
    );
    assert.deepEqual(
      moduleState(program, files).map(
        (finding) =>
          `${path.relative(srcRoot, finding.file)}:${finding.line} ${finding.text.slice(0, 80)}`,
      ),
      [],
    );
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
  it('module-level state, by the type checker', () => {
    const states = (text: string) => {
      const { program, files } = plantedProgram([text]);
      return moduleState(program, files).map((finding) => finding.rule);
    };
    for (const mutable of [
      'let last: string | undefined;',
      'var count = 0;',
      'const cache = new Map<string, string>();',
      'const links = new WeakMap<object, string>();',
      'const seen = new WeakSet<object>();',
      "const names = new Set(['A']);",
      'const cache = { entries: new Map<string, string>() };',
      'const pending: string[] = [];',
      'const table: Record<string, number> = {};',
      'const holder = { count: 0 };',
      'const nested: { readonly list: string[] } = { list: [] };',
      'const cache: Readonly<Map<string, string>> = new Map();',
      'const deeper: Readonly<{ entries: Map<string, string> }> = { entries: new Map() };',
    ])
      assert.deepEqual(states(mutable), ['module-state'], mutable);
    for (const constant of [
      'const kept = 1;',
      "const name = 'x';",
      'const run = (a: number) => a + 1;',
      "const TABLE: ReadonlySet<string> = new Set(['A']);",
      "const LIST: readonly string[] = ['a'];",
      "const SECTIONS = { public: 'PUBLIC', private: 'PRIVATE' } as const;",
      'const ROWS: Readonly<Record<string, readonly number[]>> = { a: [1] };',
      'const tools = { go(): number { return 1; } } as const;',
      "const PAIR: readonly [string, number] = ['a', 1];",
    ])
      assert.deepEqual(states(constant), [], constant);
  });
  it('a var anywhere, a block at module scope included', () => {
    assert.deepEqual(
      rulesOf('if (true) {\n  var cache = new Map<string, string>();\n}'),
      ['var'],
    );
    assert.deepEqual(rulesOf('function f() { var x = 1; return x; }'), ['var']);
    assert.deepEqual(rulesOf('function f() { let x = 1; return x; }'), []);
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
