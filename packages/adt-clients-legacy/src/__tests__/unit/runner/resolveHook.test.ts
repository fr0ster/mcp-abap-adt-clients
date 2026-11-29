/**
 * The resolve hook (spec §4): its table and the type check's `paths` agree,
 * and a class reached by name is the one reached through adt-clients' test
 * helpers by relative path — one copy of every class.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import * as byName from '@mcp-abap-adt/adt-clients';
import * as ts from 'typescript';
import * as byPath from '../../../../../adt-clients/src';
import { REPO_ROOT } from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';
import { compiledTable } from '../../helpers/resolveHook';

const PACKAGE = path.join(REPO_ROOT, 'packages', 'adt-clients-legacy');

describe('the resolve hook', () => {
  it('names in its table exactly what tsconfig.test.json maps in paths', () => {
    const table = JSON.parse(
      readFileSync(path.join(PACKAGE, 'tools', 'sibling-sources.json'), 'utf8'),
    ) as Record<string, string>;
    const tsconfig = ts.readConfigFile(
      path.join(PACKAGE, 'tsconfig.test.json'),
      ts.sys.readFile,
    ).config as { compilerOptions: { paths: Record<string, string[]> } };
    assert.deepEqual(
      Object.fromEntries(
        Object.entries(tsconfig.compilerOptions.paths).map(([n, [t]]) => [
          n,
          t,
        ]),
      ),
      table,
    );
  });

  it('answers adt-clients by name with its compiled sources', () => {
    const files = compiledTable(PACKAGE);
    assert.equal(
      files.get('@mcp-abap-adt/adt-clients'),
      path.join(PACKAGE, '.test-build', 'adt-clients', 'src', 'index.js'),
    );
  });

  it('gives one class whether reached by name or by relative path', () => {
    assert.equal(byName.AdtClient, byPath.AdtClient);
  });
});
