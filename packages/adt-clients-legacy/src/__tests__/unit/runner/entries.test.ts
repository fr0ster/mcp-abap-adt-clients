/**
 * adt-clients-legacy's entry points (spec §8): what each runs without a path,
 * which paths it accepts and refuses, and whether the live harness's setup
 * and teardown run, read from `tools/test-entries.json` through the runner's
 * own selection over this package's real tree.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import {
  REPO_ROOT,
  sourceDirOf,
} from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';

interface Rules {
  setup?: string;
  teardown?: string;
}
type Select = (dir: string, rules: Rules, paths: string[]) => string[];

/** A real dynamic `import()`, which tsc's CommonJS output would turn into `require`. */
const importModule = new Function('url', 'return import(url)') as (
  url: string,
) => Promise<{ select: Select }>;

const PACKAGE = path.resolve(sourceDirOf(__dirname), '../../../..');
const entries = JSON.parse(
  readFileSync(path.join(PACKAGE, 'tools', 'test-entries.json'), 'utf8'),
) as Record<string, Rules>;
const SETUP = {
  setup: 'src/__tests__/helpers/legacyGlobalSetup.ts',
  teardown: 'src/__tests__/helpers/legacyGlobalTeardown.ts',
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
  return select(PACKAGE, rules, paths);
};
const under = (files: string[], root: string) =>
  files.filter((f) => f.startsWith(`${root}/`));

describe('test (the unit entry)', () => {
  it('runs src/__tests__ without integration/ and admin/, and no harness', () => {
    const files = run('unit');
    assert.deepEqual(under(files, 'src/__tests__/integration'), []);
    assert.deepEqual(under(files, 'src/__tests__/admin'), []);
    assert.ok(files.length > 0);
    assert.equal(entries.unit?.setup, undefined);
  });

  it('refuses a path under integration/ or admin/', () => {
    assert.throws(() => run('unit', ['integration/legacy']), /refused here/);
    assert.throws(() => run('unit', ['admin/legacy-env']), /refused here/);
  });
});

describe('test:live', () => {
  it('runs src/__tests__/integration/legacy by default, with the harness', () => {
    const files = run('live');
    assert.ok(files.length > 0);
    assert.deepEqual(files, under(files, 'src/__tests__/integration/legacy'));
    assert.equal(entries.live?.setup, SETUP.setup);
    assert.equal(entries.live?.teardown, SETUP.teardown);
  });

  it('accepts a path under integration/legacy alone; admin/ and unit/ are refused', () => {
    const [one] = run('live');
    assert.ok(one);
    assert.deepEqual(run('live', [one]), [one]);
    assert.throws(
      () => run('live', ['admin/legacy-env/status.test.ts']),
      /not accepted here/,
    );
    assert.throws(() => run('live', ['unit']), /not accepted here/);
  });
});

describe('the legacy-env admin runs', () => {
  each(it, ['setup', 'status', 'teardown', 'uninstall'])(
    'legacy-%s runs exactly its admin file, takes no path, with the harness',
    (name) => {
      const entry = `legacy-${name}`;
      assert.deepEqual(run(entry), [
        `src/__tests__/admin/legacy-env/${name}.test.ts`,
      ]);
      assert.throws(
        () => run(entry, [`admin/legacy-env/${name}.test.ts`]),
        /takes no path/,
      );
      assert.equal(entries[entry]?.setup, SETUP.setup);
      assert.equal(entries[entry]?.teardown, SETUP.teardown);
    },
  );
});

describe('the npm scripts', () => {
  const scripts = (
    JSON.parse(readFileSync(path.join(PACKAGE, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    }
  ).scripts;
  each(it, [
    ['test', 'unit'],
    ['test:live', 'live'],
    ['legacy:setup', 'legacy-setup'],
    ['legacy:status', 'legacy-status'],
    ['legacy:teardown', 'legacy-teardown'],
    ['legacy:uninstall', 'legacy-uninstall'],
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
