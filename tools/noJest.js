// The Jest-return guard (spec §7.3): Jest does not come back through a
// dependency, a configuration, the commit hook or a test.
//   node tools/noJest.js            # from the repository root; check:rules runs it
//
// Source rules, read with the TypeScript parser (never a regex over the text,
// so a comment or a string that names Jest trips nothing):
//   - a call or member read on the `jest` object, or a type of its namespace;
//   - an import of `@jest/globals`;
//   - a call of the global `expect`;
//   - `toMatchSnapshot`;
//   - a call of the global `mock.restoreAll()` or `mock.reset()`, which would
//     undo a file's module replacements;
//   - `process.stdout` replaced: `.method(process.stdout, …)` or an
//     assignment to `process.stdout.write`.
// Tree rules: a manifest or the lockfile naming jest, ts-jest, jest-util,
// @jest/*, @types/jest or lint-staged; a `jest` key in a package.json; a
// jest config file; `.husky/*` naming lint-staged or jest; a tsconfig with
// jest in `types`; a `.snap` file or a `__snapshots__` directory.
//
// Until Jest leaves (plan Task 10) the source rules apply to the files the
// packages' ownership lists give to node:test, and the tree rules are off;
// TREE_RULES switches them on.
const fs = require('node:fs');
const path = require('node:path');

const TREE_RULES = false;

/** TypeScript, resolved from the repository. */
function typescript() {
  return require(
    require.resolve('typescript', { paths: [path.resolve(__dirname, '..')] }),
  );
}

/** The source findings of one file's text. */
function sourceFindings(text, fileName = 'file.ts') {
  const ts = typescript();
  const sf = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.TS,
  );
  const found = [];
  const at = (node, what) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    found.push(`${fileName}:${line + 1}: ${what}`);
  };
  const isId = (n, name) => n && ts.isIdentifier(n) && n.text === name;
  const isProcessStdout = (n) =>
    n &&
    ts.isPropertyAccessExpression(n) &&
    isId(n.expression, 'process') &&
    n.name.text === 'stdout';
  const visit = (node) => {
    if (ts.isPropertyAccessExpression(node) && isId(node.expression, 'jest')) {
      at(node, `the jest object (jest.${node.name.text})`);
    }
    if (ts.isQualifiedName(node) && isId(node.left, 'jest')) {
      at(node, `the jest object (jest.${node.right.text})`);
    }
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === '@jest/globals'
    ) {
      at(node, 'an import of @jest/globals');
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (
        isId(callee, 'require') &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0]) &&
        node.arguments[0].text === '@jest/globals'
      ) {
        at(node, 'a require of @jest/globals');
      }
      if (isId(callee, 'expect')) at(node, 'the global expect');
      if (
        ts.isPropertyAccessExpression(callee) &&
        isId(callee.expression, 'mock') &&
        ['restoreAll', 'reset'].includes(callee.name.text)
      ) {
        at(node, `the global mock.${callee.name.text}()`);
      }
      if (
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === 'method' &&
        isProcessStdout(node.arguments[0])
      ) {
        at(node, 'process.stdout replaced by a mock');
      }
    }
    if (
      ts.isPropertyAccessExpression(node) &&
      node.name.text === 'toMatchSnapshot'
    ) {
      at(node, 'toMatchSnapshot');
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      node.left.name.text === 'write' &&
      isProcessStdout(node.left.expression)
    ) {
      at(node, 'an assignment to process.stdout.write');
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

const JEST_PACKAGES = (name) =>
  name === 'jest' ||
  name === 'ts-jest' ||
  name === 'jest-util' ||
  name === 'lint-staged' ||
  name === '@types/jest' ||
  name.startsWith('@jest/');

/** The tree findings under `root`, given its tracked files (paths relative to it). */
function treeFindings(root, files) {
  const found = [];
  for (const f of files) {
    const base = path.posix.basename(f);
    const parts = f.split('/');
    if (base.endsWith('.snap') || parts.includes('__snapshots__'))
      found.push(`${f}: a snapshot`);
    if (base.startsWith('jest.') && base.includes('config.'))
      found.push(`${f}: a jest configuration`);
    if (parts[0] === '.husky') {
      const text = fs.readFileSync(path.join(root, f), 'utf8');
      if (text.includes('lint-staged') || text.includes('jest'))
        found.push(`${f}: names jest or lint-staged`);
    }
    if (base === 'package.json') {
      const m = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
      if ('jest' in m) found.push(`${f}: a jest key`);
      for (const field of [
        'dependencies',
        'devDependencies',
        'peerDependencies',
        'optionalDependencies',
      ]) {
        for (const name of Object.keys(m[field] ?? {}))
          if (JEST_PACKAGES(name)) found.push(`${f}: ${field} names ${name}`);
      }
    }
    if (base === 'package-lock.json') {
      const lock = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
      for (const p of Object.keys(lock.packages ?? {})) {
        const name = p.split('node_modules/').pop();
        if (name && JEST_PACKAGES(name)) found.push(`${f}: ${p}`);
      }
    }
    if (base.startsWith('tsconfig') && base.endsWith('.json')) {
      const ts = typescript();
      const config =
        ts.readConfigFile(path.join(root, f), ts.sys.readFile).config ?? {};
      if ((config.compilerOptions?.types ?? []).includes('jest'))
        found.push(`${f}: jest in types`);
    }
  }
  return found;
}

/** The files the packages' ownership lists give to node:test, relative to `root`. */
function nodeOwnedFiles(root) {
  const out = [];
  const packages = path.join(root, 'packages');
  for (const p of fs.readdirSync(packages)) {
    const list = path.join(packages, p, 'tools', 'test-owners.json');
    if (!fs.existsSync(list)) continue;
    for (const [file, owner] of Object.entries(
      JSON.parse(fs.readFileSync(list, 'utf8')),
    )) {
      if (owner === 'node') out.push(`packages/${p}/${file}`);
    }
  }
  return out;
}

function main() {
  const root = path.resolve(__dirname, '..');
  const { execFileSync } = require('node:child_process');
  const tracked = execFileSync('git', ['ls-files'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((f) => f !== '' && fs.existsSync(path.join(root, f)));
  const sources = TREE_RULES
    ? tracked.filter((f) => {
        const parts = f.split('/');
        return (
          parts[0] === 'packages' &&
          ['src', 'scripts', 'tools'].includes(parts[2] ?? '') &&
          ['.ts', '.js', '.mjs'].some((e) => f.endsWith(e))
        );
      })
    : nodeOwnedFiles(root);
  const found = [];
  for (const f of sources)
    found.push(
      ...sourceFindings(fs.readFileSync(path.join(root, f), 'utf8'), f),
    );
  if (TREE_RULES) found.push(...treeFindings(root, tracked));
  if (found.length > 0) {
    console.error(
      `noJest: Jest is back:\n${found.map((f) => `  ${f}`).join('\n')}`,
    );
    process.exit(1);
  }
  console.log(
    `  ok  noJest: ${sources.length} source files${TREE_RULES ? ' and the tree' : ''}`,
  );
}

module.exports = { sourceFindings, treeFindings, nodeOwnedFiles };
if (require.main === module) main();
