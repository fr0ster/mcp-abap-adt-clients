/**
 * The ownership list (spec §7.1): every test file of the package is owned by
 * exactly one runner, and Jest's configuration leaves out exactly the files
 * the list gives to node:test.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';

/** The package directory: the nearest one up whose package.json is this package's. */
function packageRoot(start: string): string {
  let dir = start;
  for (;;) {
    const manifest = path.join(dir, 'package.json');
    if (
      existsSync(manifest) &&
      (JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string }).name ===
        '@mcp-abap-adt/adt-strategies'
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir)
      throw new Error(`no adt-strategies package above ${start}`);
    dir = parent;
  }
}

const PACKAGE_ROOT = packageRoot(__dirname);

function testFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(path.join(PACKAGE_ROOT, dir), {
    withFileTypes: true,
  })) {
    const child = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...testFiles(child));
    else if (e.name.endsWith('.test.ts')) out.push(child);
  }
  return out;
}

const owners = JSON.parse(
  readFileSync(path.join(PACKAGE_ROOT, 'tools', 'test-owners.json'), 'utf8'),
) as Record<string, string>;

describe('the ownership list', () => {
  it('names every test file of the package, and nothing else', () => {
    assert.deepEqual(Object.keys(owners).sort(), testFiles('src').sort());
  });

  it('gives each file to exactly one runner, jest or node', () => {
    assert.deepEqual(
      Object.entries(owners).filter(([, o]) => o !== 'jest' && o !== 'node'),
      [],
    );
  });

  it("is what Jest's configuration leaves out: exactly the node:test files", () => {
    const config = require(path.join(PACKAGE_ROOT, 'jest.config.js')) as {
      testPathIgnorePatterns?: string[];
    };
    const root = PACKAGE_ROOT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = (config.testPathIgnorePatterns ?? []).map(
      (p) => new RegExp(p.replace('<rootDir>', root)),
    );
    const ignored = Object.keys(owners).filter((f) =>
      patterns.some((re) => re.test(path.join(PACKAGE_ROOT, f))),
    );
    const nodeOwned = Object.entries(owners)
      .filter(([, o]) => o === 'node')
      .map(([f]) => f);
    assert.deepEqual(ignored.sort(), nodeOwned.sort());
  });
});
