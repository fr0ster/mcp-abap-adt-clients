/**
 * The ownership list (spec §7.1): every test file of the package is owned by
 * exactly one runner, a live file (integration, admin) is owned by the runner
 * the live harness is on, and Jest's configuration leaves out exactly the
 * files the list gives to node:test.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import { REPO_ROOT } from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';

const PACKAGE_ROOT = path.join(REPO_ROOT, 'packages', 'adt-clients-legacy');

/** The runner the live harness is on: node:test since it moved (plan Task 8). */
const LIVE_OWNER = 'node';
const LIVE = ['src/__tests__/integration/', 'src/__tests__/admin/'];

function testFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(path.join(PACKAGE_ROOT, dir), {
    withFileTypes: true,
  })) {
    const child = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') out.push(...testFiles(child));
    } else if (e.name.endsWith('.test.ts')) out.push(child);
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

  it(`gives every live file to ${LIVE_OWNER}`, () => {
    assert.deepEqual(
      Object.entries(owners).filter(
        ([f, o]) => LIVE.some((root) => f.startsWith(root)) && o !== LIVE_OWNER,
      ),
      [],
    );
  });

  for (const configFile of ['jest.unit.config.js', 'jest.live.config.js'])
    it(`is what ${configFile} leaves out: exactly the node:test files`, () => {
      const config = require(path.join(PACKAGE_ROOT, configFile)) as {
        testPathIgnorePatterns: string[];
      };
      const patterns = config.testPathIgnorePatterns.map(
        (p) =>
          new RegExp(
            p.replace(
              '<rootDir>',
              PACKAGE_ROOT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
            ),
          ),
      );
      // Every node:test file is left out, and no Jest file is.
      const leftOut = (f: string) =>
        patterns.some((re) => re.test(path.join(PACKAGE_ROOT, f)));
      const of = (owner: string) =>
        Object.entries(owners)
          .filter(([, o]) => o === owner)
          .map(([f]) => f);
      assert.deepEqual(
        of('node').filter((f) => !leftOut(f)),
        [],
      );
      assert.deepEqual(of('jest').filter(leftOut), []);
    });
});
