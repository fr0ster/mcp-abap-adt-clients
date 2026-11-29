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
    | 'module-state'
    | 'var';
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
  const visit = (node: ts.Node) => {
    // `var` is never needed, and a `var` in a block at module scope is
    // module-level state.
    if (
      ts.isVariableDeclarationList(node) &&
      (node.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const)) === 0
    )
      add(node, 'var');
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

/**
 * Nothing outlives a call (spec §4.1: no cache), decided by the type
 * checker: every module-level binding is a `const` whose type is deeply
 * readonly. Functions, primitives, `as const` literals and `Readonly*` types
 * pass; a `let`, a `var`, a mutable array, object property, index
 * signature, `Map`, `Set`, `WeakMap` or `WeakSet` anywhere inside is refused.
 */
export function moduleState(
  program: ts.Program,
  files: readonly string[],
): ScanFinding[] {
  const checker = program.getTypeChecker();
  const findings: ScanFinding[] = [];
  const PRIMITIVE =
    ts.TypeFlags.StringLike |
    ts.TypeFlags.NumberLike |
    ts.TypeFlags.BigIntLike |
    ts.TypeFlags.BooleanLike |
    ts.TypeFlags.ESSymbolLike |
    ts.TypeFlags.EnumLike |
    ts.TypeFlags.Undefined |
    ts.TypeFlags.Null |
    ts.TypeFlags.Void |
    ts.TypeFlags.Never;
  const MUTABLE = new Set(['Array', 'Map', 'Set', 'WeakMap', 'WeakSet']);
  const READONLY = new Set(['ReadonlyArray', 'ReadonlySet', 'ReadonlyMap']);
  const readonlyProperty = (symbol: ts.Symbol): boolean => {
    // CheckFlags.Readonly marks the properties of `as const` and mapped `Readonly<…>` types.
    const flags: number = (
      ts as unknown as { getCheckFlags(s: ts.Symbol): number }
    ).getCheckFlags(symbol);
    if ((flags & 8) !== 0) return true;
    return (symbol.declarations ?? []).some(
      (declaration) =>
        (ts.getCombinedModifierFlags(declaration) &
          ts.ModifierFlags.Readonly) !==
        0,
    );
  };
  /**
   * Whether a mutable collection (a Map, Set, WeakMap, WeakSet or mutable
   * array, not its Readonly* form) lies anywhere in a type: a mapped
   * `Readonly<…>` makes its properties readonly, not its methods.
   */
  const holdsCollection = (type: ts.Type, seen: Set<ts.Type>): boolean => {
    if (seen.has(type)) return false;
    seen.add(type);
    if (type.isUnionOrIntersection())
      return type.types.some((each) => holdsCollection(each, seen));
    const named = type.getSymbol()?.getName() ?? '';
    if (
      MUTABLE.has(named) ||
      (checker.isArrayType(type) && named !== 'ReadonlyArray')
    )
      return true;
    const references =
      (type.flags & ts.TypeFlags.Object) !== 0
        ? checker.getTypeArguments(type as ts.TypeReference)
        : [];
    const nested = [
      ...(type.aliasTypeArguments ?? []),
      ...references,
      ...checker.getIndexInfosOfType(type).map((info) => info.type),
      ...((type.flags & ts.TypeFlags.Object) !== 0 && !READONLY.has(named)
        ? checker
            .getPropertiesOfType(type)
            .map((property) => checker.getTypeOfSymbol(property))
        : []),
    ];
    return nested.some((each) => holdsCollection(each, seen));
  };
  const deep = (type: ts.Type, seen: Set<ts.Type>): boolean => {
    if (seen.has(type)) return true;
    seen.add(type);
    if (holdsCollection(type, new Set())) return false;
    if ((type.flags & PRIMITIVE) !== 0) return true;
    if (type.isUnionOrIntersection())
      return type.types.every((each) => deep(each, seen));
    if ((type.flags & ts.TypeFlags.Object) === 0) return false;
    const name = (type.aliasSymbol ?? type.getSymbol())?.getName() ?? '';
    const args =
      checker.isTupleType(type) ||
      checker.isArrayType(type) ||
      READONLY.has(name) ||
      MUTABLE.has(name)
        ? checker.getTypeArguments(type as ts.TypeReference)
        : [];
    if (checker.isTupleType(type))
      return (
        ((type as ts.TypeReference).target as ts.TupleType).readonly &&
        args.every((each) => deep(each, seen))
      );
    if (checker.isArrayType(type))
      return name === 'ReadonlyArray' && args.every((each) => deep(each, seen));
    if (MUTABLE.has(name)) return false;
    if (READONLY.has(name)) return args.every((each) => deep(each, seen));
    for (const info of checker.getIndexInfosOfType(type))
      if (!info.isReadonly || !deep(info.type, seen)) return false;
    for (const property of checker.getPropertiesOfType(type)) {
      if (!readonlyProperty(property)) return false;
      if (!deep(checker.getTypeOfSymbol(property), seen)) return false;
    }
    return true;
  };
  for (const file of files) {
    const source = program.getSourceFile(file);
    if (source === undefined) continue;
    for (const statement of source.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      const constant =
        (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
      const mutable =
        !constant ||
        statement.declarationList.declarations.some(
          (declaration) =>
            !deep(checker.getTypeAtLocation(declaration.name), new Set()),
        );
      if (!mutable) continue;
      const { line } = source.getLineAndCharacterOfPosition(
        statement.getStart(),
      );
      findings.push({
        file,
        line: line + 1,
        rule: 'module-state',
        text: statement.getText(),
      });
    }
  }
  return findings;
}

/** The package's production program, by its tsconfig. */
export function productionProgram(tsconfig: string): {
  program: ts.Program;
  files: string[];
} {
  const read = ts.readConfigFile(tsconfig, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(
    read.config,
    ts.sys,
    path.dirname(tsconfig),
  );
  return {
    program: ts.createProgram(parsed.fileNames, parsed.options),
    files: parsed.fileNames,
  };
}

/** A program over planted source texts, written to a fresh temporary directory. */
export function plantedProgram(texts: readonly string[]): {
  program: ts.Program;
  files: string[];
} {
  const dir = fs.mkdtempSync(
    path.join(require('node:os').tmpdir(), 'analyzer-planted-'),
  );
  const files = texts.map((text, index) => {
    const file = path.join(dir, `planted${index}.ts`);
    fs.writeFileSync(file, `${text}\nexport {};\n`);
    return file;
  });
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts'],
    strict: true,
    noEmit: true,
    types: [],
  };
  return { program: ts.createProgram(files, options), files };
}
