/**
 * adt-clients' entry points (spec §8): what each runs without a path, which
 * paths it accepts and refuses, and whether the live harness's setup and
 * teardown run, read from `tools/test-entries.json` through the runner's own
 * selection over this package's real tree.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { each } from '../../helpers/eachTitle';
import { PACKAGE_ROOT, REPO_ROOT } from '../../helpers/packagePaths';

interface Rules {
  setup?: string;
  teardown?: string;
}
type Select = (dir: string, rules: Rules, paths: string[]) => string[];

/** A real dynamic `import()`, which tsc's CommonJS output would turn into `require`. */
const importModule = new Function('url', 'return import(url)') as (
  url: string,
) => Promise<{ select: Select }>;

const entries = JSON.parse(
  readFileSync(path.join(PACKAGE_ROOT, 'tools', 'test-entries.json'), 'utf8'),
) as Record<string, Rules>;
const SETUP = {
  setup: 'src/__tests__/helpers/globalSetup.ts',
  teardown: 'src/__tests__/helpers/globalTeardown.ts',
};

let select: Select;
before(async () => {
  ({ select } = await importModule(
    pathToFileURL(path.join(REPO_ROOT, 'tools', 'node-test', 'runner.mjs'))
      .href,
  ));
});
const run = (entry: string, paths: string[] = []) => {
  const rules = entries[entry];
  assert.ok(rules, `no entry ${entry}`);
  return select(PACKAGE_ROOT, rules, paths);
};
const under = (files: string[], root: string) =>
  files.filter((f) => f.startsWith(`${root}/`));

describe('test', () => {
  it('runs src/__tests__ without admin/ by default, unit and integration alike', () => {
    const files = run('test');
    assert.deepEqual(under(files, 'src/__tests__/admin'), []);
    assert.ok(under(files, 'src/__tests__/unit').length > 0);
    assert.ok(under(files, 'src/__tests__/integration').length > 0);
  });

  it('accepts a path under src/__tests__ and refuses one under admin/', () => {
    assert.deepEqual(
      run('test', ['integration/shared']),
      under(run('test'), 'src/__tests__/integration/shared'),
    );
    assert.throws(() => run('test', ['admin/shared-deps']), /refused here/);
    assert.throws(() => run('test', ['src/clients']), /not accepted here/);
  });

  it('runs the live harness’s setup and teardown', () => {
    assert.equal(entries.test?.setup, SETUP.setup);
    assert.equal(entries.test?.teardown, SETUP.teardown);
  });
});

describe('unit', () => {
  it('runs src/__tests__/unit alone, takes no path outside it, and no harness', () => {
    assert.deepEqual(run('unit'), under(run('test'), 'src/__tests__/unit'));
    assert.throws(
      () => run('unit', ['integration/shared']),
      /not accepted here/,
    );
    assert.equal(entries.unit?.setup, undefined);
  });
});

describe('the shared-dependency admin runs', () => {
  each(it, ['setup', 'teardown', 'check'])(
    'shared-%s runs exactly its admin file, takes no path, with the harness',
    (name) => {
      const entry = `shared-${name}`;
      assert.deepEqual(run(entry), [
        `src/__tests__/admin/shared-deps/${name}.test.ts`,
      ]);
      assert.throws(
        () => run(entry, [`admin/shared-deps/${name}.test.ts`]),
        /takes no path/,
      );
      assert.equal(entries[entry]?.setup, SETUP.setup);
      assert.equal(entries[entry]?.teardown, SETUP.teardown);
    },
  );
});

describe('the npm scripts', () => {
  const scripts = (
    JSON.parse(
      readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'),
    ) as {
      scripts: Record<string, string>;
    }
  ).scripts;
  each(it, [
    ['test', 'test'],
    ['test:unit', 'unit'],
    ['shared:setup', 'shared-setup'],
    ['shared:teardown', 'shared-teardown'],
    ['shared:check', 'shared-check'],
  ])(
    '%s runs the runner alone, entry %s, after the test build',
    (script, entry) => {
      assert.equal(
        scripts[script],
        `npm run --silent test:build && node tools/run-tests.mjs --entry ${entry}`,
      );
    },
  );
});
