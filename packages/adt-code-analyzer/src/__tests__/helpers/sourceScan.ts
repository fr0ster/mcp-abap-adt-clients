/**
 * The package's own source rules (spec §4.2, "Sources"), read with the
 * TypeScript parser: no `makeAdtRequest`, no ADT path literal outside the
 * shape constants (`src/includes.ts`), no regular expression, no timer, no
 * abaplint. The test runs it over `src/` and over planted violations.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as ts from 'typescript';

export interface ScanFinding {
  file: string;
  line: number;
  rule:
    | 'request'
    | 'adt-path'
    | 'regex'
    | 'timer'
    | 'abaplint'
    | 'module-state';
  text: string;
}

/** The one module whose literals may name ADT addresses: spec §2.2's shapes. */
export const SHAPE_MODULE = 'includes.ts';

const TIMERS = new Set([
  'setTimeout',
  'setInterval',
  'setImmediate',
  'clearTimeout',
  'clearInterval',
  'clearImmediate',
]);

function isAbaplint(specifier: string): boolean {
  return specifier === 'abaplint' || specifier.startsWith('@abaplint/');
}

/** Every finding in one source text; `file` is its name under `src/`. */
export function scanSource(text: string, file: string): ScanFinding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.ES2022, true);
  const findings: ScanFinding[] = [];
  const shapes = path.basename(file) === SHAPE_MODULE;
  const add = (node: ts.Node, rule: ScanFinding['rule']) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    findings.push({ file, line: line + 1, rule, text: node.getText() });
  };
  // Nothing outlives a call (spec §4.1: no cache): no mutable module-level
  // binding.
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    if ((statement.declarationList.flags & ts.NodeFlags.Const) === 0) {
      add(statement, 'module-state');
      continue;
    }
    // A module-level collection holds what it is given: a Map, a WeakMap, a
    // WeakSet, or a Set not typed ReadonlySet (a constant table).
    for (const declaration of statement.declarationList.declarations) {
      const init = declaration.initializer;
      if (init === undefined || !ts.isNewExpression(init)) continue;
      const made = init.expression.getText();
      const readonly =
        declaration.type?.getText().startsWith('ReadonlySet') === true;
      if (
        ['Map', 'WeakMap', 'WeakSet'].includes(made) ||
        (made === 'Set' && !readonly)
      )
        add(statement, 'module-state');
    }
  }
  const visit = (node: ts.Node) => {
    if (node.kind === ts.SyntaxKind.RegularExpressionLiteral)
      add(node, 'regex');
    if (ts.isIdentifier(node)) {
      if (node.text === 'RegExp') add(node, 'regex');
      if (node.text === 'makeAdtRequest') add(node, 'request');
      if (TIMERS.has(node.text)) add(node, 'timer');
    }
    if (
      (ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node)) &&
      !shapes &&
      node.text.includes('/sap/bc/adt')
    )
      add(node, 'adt-path');
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const specifier = node.moduleSpecifier.text;
      if (isAbaplint(specifier)) add(node, 'abaplint');
      if (specifier === 'node:timers' || specifier === 'timers')
        add(node, 'timer');
    }
    if (
      ts.isCallExpression(node) &&
      node.arguments.length > 0 &&
      (node.expression.getText() === 'require' ||
        node.expression.kind === ts.SyntaxKind.ImportKeyword)
    ) {
      const first = node.arguments[0];
      if (first !== undefined && ts.isStringLiteral(first)) {
        if (isAbaplint(first.text)) add(node, 'abaplint');
        if (first.text === 'node:timers' || first.text === 'timers')
          add(node, 'timer');
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings;
}

/** Every production file under `src/`, tests left out. */
export function productionFiles(srcRoot: string): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) {
        if (name !== '__tests__') walk(full);
      } else if (name.endsWith('.ts')) files.push(full);
    }
  };
  walk(srcRoot);
  return files;
}

/** The dependency sections of a manifest that name abaplint. */
export function abaplintDependencies(
  manifest: Record<string, unknown>,
): string[] {
  const named: string[] = [];
  for (const section of [
    'dependencies',
    'devDependencies',
    'peerDependencies',
    'optionalDependencies',
    'bundleDependencies',
    'bundledDependencies',
  ]) {
    const entries: unknown = manifest[section];
    if (entries === null || typeof entries !== 'object') continue;
    const names = Array.isArray(entries) ? entries : Object.keys(entries);
    for (const name of names)
      if (typeof name === 'string' && isAbaplint(name))
        named.push(`${section}: ${name}`);
  }
  return named;
}
