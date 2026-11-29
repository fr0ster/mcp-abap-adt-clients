/**
 * No production source imports `timers` or `node:timers` (or their
 * `/promises` forms): `mock.timers` fakes what such an import returns, but
 * the fake-time helper counts only the globals it wraps
 * (`helpers/fakeTime.ts`, `getTimerCount`), so a timer made through an import
 * would be faked and not counted. Every production source of the three
 * packages is read with the TypeScript parser, so a comment or a string
 * naming the module does not count, and an `import`, `export … from`,
 * `import … = require`, `require(…)` and `import(…)` all do.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { it } from 'node:test';
import * as ts from 'typescript';
import { REPO_ROOT } from '../../helpers/packagePaths';

const TIMERS = new Set([
  'timers',
  'node:timers',
  'timers/promises',
  'node:timers/promises',
]);

function timersImports(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const note = (node: ts.Node, specifier: ts.Node | undefined) => {
    if (
      specifier !== undefined &&
      ts.isStringLiteralLike(specifier) &&
      TIMERS.has(specifier.text)
    ) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      found.push(`${file}:${line + 1} ${specifier.text}`);
    }
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      note(node, node.moduleSpecifier);
    else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      note(node, node.moduleReference.expression);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === 'require'))
    ) {
      note(node, node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

it('no production source imports a timers module', () => {
  const files = execFileSync('git', ['ls-files', 'packages'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((f) => {
      const parts = f.split('/');
      return (
        parts[2] === 'src' &&
        !parts.includes('__tests__') &&
        f.endsWith('.ts') &&
        fs.existsSync(path.join(REPO_ROOT, f))
      );
    });
  assert.ok(
    files.length > 100,
    `only ${files.length} production sources found`,
  );
  const found = files.flatMap((f) =>
    timersImports(f, fs.readFileSync(path.join(REPO_ROOT, f), 'utf8')),
  );
  assert.deepEqual(found, []);
});
