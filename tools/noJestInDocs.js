// No executable Jest command in a current document (spec §12):
//   node tools/noJestInDocs.js [root]     # the repository root by default
//
// A current document is every tracked-or-not Markdown file under the root,
// except the changelogs and the released migration notes (they say what was
// true then), the work documents (docs/superpowers/, .superpowers/) and
// CLAUDE.md, whose text is the owner's to change. A command is `npx jest`,
// `jest` run with an argument, `node_modules/.bin/jest` or a
// `--testPathPattern(s)` flag; the word Jest in prose is not one.
const fs = require('node:fs');
const path = require('node:path');

const SKIPPED_DIRS = new Set([
  'node_modules',
  '.git',
  '.test-build',
  'dist',
  '.worktrees',
]);

function excluded(relative) {
  const parts = relative.split('/');
  const base = parts.at(-1) ?? '';
  if (base === 'CHANGELOG.md' || base === 'CLAUDE.md') return true;
  if (base.startsWith('MIGRATION-') && base.endsWith('.md')) return true;
  if (relative.startsWith('docs/superpowers/')) return true;
  if (parts[0] === '.superpowers') return true;
  return false;
}

/** Whether `text` at `i` starts a word (`jest`, not `ts-jest` or `noJest`). */
function wordAt(text, i, word) {
  if (!text.startsWith(word, i)) return false;
  const before = i === 0 ? ' ' : text[i - 1];
  const after = text[i + word.length] ?? ' ';
  const boundary = (c) => !/[A-Za-z0-9_.\-/]/.test(c);
  return boundary(before) && (after === ' ' || after === '\t');
}

/** The Jest commands of one line, as the fragments found. */
function commandFindings(line) {
  const found = [];
  if (line.includes('npx jest')) found.push('npx jest');
  else if (line.includes('node_modules/.bin/jest'))
    found.push('node_modules/.bin/jest');
  else if (line.includes('--testPathPattern')) found.push('--testPathPattern');
  else {
    for (
      let i = line.indexOf('jest');
      i !== -1;
      i = line.indexOf('jest', i + 1)
    ) {
      if (wordAt(line, i, 'jest')) {
        const rest = line.slice(i + 4).trimStart();
        if (
          rest.startsWith('-') ||
          rest.startsWith('src') ||
          rest.startsWith('.')
        ) {
          found.push('jest');
          break;
        }
      }
    }
  }
  return found;
}

/** `file:line: fragment` for every Jest command in a current document under `root`. */
function treeFindings(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!SKIPPED_DIRS.has(e.name)) walk(path.join(dir, e.name));
        continue;
      }
      if (!e.name.endsWith('.md')) continue;
      const file = path.join(dir, e.name);
      const relative = path.relative(root, file).split(path.sep).join('/');
      if (excluded(relative)) continue;
      fs.readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, n) => {
          for (const f of commandFindings(line))
            out.push(`${relative}:${n + 1}: ${f}`);
        });
    }
  };
  walk(root);
  return out.sort();
}

module.exports = { commandFindings, treeFindings };

if (require.main === module) {
  const root = path.resolve(process.argv[2] ?? path.join(__dirname, '..'));
  const findings = treeFindings(root);
  if (findings.length > 0) {
    console.error(
      `a Jest command in a current document:\n${findings.map((f) => `  ${f}`).join('\n')}`,
    );
    process.exit(1);
  }
  console.log('  ok  no Jest command in a current document');
}
