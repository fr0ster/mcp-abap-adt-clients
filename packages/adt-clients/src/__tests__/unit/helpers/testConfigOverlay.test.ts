import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import * as yaml from 'yaml';
import {
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertNotContains,
  assertThrows,
  stringContaining,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { isolatedRegistry } from '../../helpers/isolatedRegistry';
import { sourceDirOf } from '../../helpers/packagePaths';

const overlayLib = require(
  `${sourceDirOf(__dirname)}/../../../../scripts/lib/testConfigOverlay`,
);
const { init } = require(
  `${sourceDirOf(__dirname)}/../../../../scripts/test-config`,
);
const { check, checkNamed } = require(
  `${sourceDirOf(__dirname)}/../../../../scripts/check-config-drift`,
);

const {
  ALLOWED_OVERLAY_KEYS,
  BASE_FILE,
  OLD_FULL_FILE,
  OVERLAY_FILE,
  TestConfigError,
  loadTestConfigFrom,
  migrateFullConfig,
} = overlayLib;

const HELPERS = path.resolve(sourceDirOf(__dirname), '..', '..', 'helpers');
const MARKER = '← CHANGE';

/** A base small enough to read, shaped like the real one. */
const BASE = [
  'environment:',
  '  system: "onprem"   # ← CHANGE',
  '  default_package: "<DEV_PACKAGE>"   # ← CHANGE',
  '  default_transport: ""   # ← CHANGE',
  '  default_master_system: ""   # ← CHANGE',
  '  skip_cleanup: false',
  '  verify_lock_released: true   # ← CHANGE',
  '  read_message_class_after_create: true   # ← CHANGE',
  '  validate_transformation_names: true   # ← CHANGE',
  '  transport_search_configured: true   # ← CHANGE',
  'shared_dependencies:',
  '  package: "ZAC_SHR_PKG"   # ← CHANGE',
  '  super_package: "<DEV_PACKAGE>"   # ← CHANGE',
  '  software_component: ""   # ← CHANGE',
  '  transport_layer: ""   # ← CHANGE',
  '  record_changes: false   # ← CHANGE',
  'create_package:',
  '  test_cases:',
  '    - name: "adt_package"',
  '      params:',
  '        package_name: "<DEV_PACKAGE>"   # ← CHANGE',
  '        software_component: "HOME"   # ← CHANGE',
  '        transport_layer: ""   # ← CHANGE',
  '        test_package: "ZAC_INNER_PKG02"',
  'create_transport:',
  '  test_cases:',
  '    - name: "builder_transport"',
  '      params:',
  '        target_system: ""   # ← CHANGE',
  'atc_run:',
  '  test_cases:',
  '    - name: "adt_atc_run"',
  '      enabled: false',
  '      params:',
  '        class_name: "ZAC_SHR_ATC_DIRTY"',
  '        check_variant: "<CHECK_VARIANT>"   # ← CHANGE',
  'other:',
  '  test_cases:',
  '    - name: "always_on"',
  '      enabled: true',
  '      params:',
  '        thing: "fine"',
  '',
].join('\n');

/** Every required key, with a value of its own. */
const FULL_OVERLAY: Record<string, string | boolean> = {
  'environment.system': 'cloud',
  'environment.connection_type': 'http',
  'environment.default_package': 'ZPKG',
  'environment.default_transport': 'TRK900001',
  'environment.default_master_system': 'SID',
  'environment.verify_lock_released': false,
  'environment.read_message_class_after_create': false,
  'environment.validate_transformation_names': false,
  'environment.transport_search_configured': false,
  'shared_dependencies.package': 'ZSHR',
  'shared_dependencies.super_package': 'ZPKG',
  'shared_dependencies.software_component': 'SWC',
  'shared_dependencies.transport_layer': 'ZL',
  'shared_dependencies.record_changes': true,
  'create_package.test_cases[adt_package].params.package_name': 'ZPARENT',
  'create_package.test_cases[adt_package].params.software_component': 'SWC2',
  'create_package.test_cases[adt_package].params.transport_layer': 'ZL2',
  'create_transport.test_cases[builder_transport].params.target_system': 'TGT',
};

let directory: string;

function put(name: string, text: string): string {
  const file = path.join(directory, name);
  fs.writeFileSync(file, text);
  return file;
}

function overlayText(entries: Record<string, unknown>): string {
  return yaml.stringify(entries);
}

function refusal(action: () => unknown): string {
  try {
    action();
  } catch (error) {
    assertInstanceOf(error, TestConfigError);
    return (error as Error).message;
  }
  throw new Error('expected a TestConfigError');
}

beforeEach(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'test-config-overlay-'));
  put(BASE_FILE, BASE);
});

afterEach(() => {
  fs.rmSync(directory, { recursive: true, force: true });
});

describe('merging the base and the overlay', () => {
  it('lets an allowed overlay key win and leaves the rest of the base alone', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    const { config, source } = loadTestConfigFrom(directory);
    assert.equal(source, 'base-and-overlay');
    assert.equal(config.environment.default_package, 'ZPKG');
    assert.equal(config.environment.skip_cleanup, false);
    assert.equal(config.shared_dependencies.record_changes, true);
    const params = config.create_package.test_cases[0].params;
    assert.equal(params.package_name, 'ZPARENT');
    assert.equal(params.software_component, 'SWC2');
    assert.equal(params.test_package, 'ZAC_INNER_PKG02');
  });

  it('takes an empty string as a stated value, not as an omission', () => {
    put(
      OVERLAY_FILE,
      overlayText({ ...FULL_OVERLAY, 'environment.default_transport': '' }),
    );
    assert.equal(
      loadTestConfigFrom(directory).config.environment.default_transport,
      '',
    );
  });

  it('uses the base alone, and says so, when there is no overlay', () => {
    const { config, source } = loadTestConfigFrom(directory);
    assert.equal(source, 'base-only');
    assert.equal(config.environment.default_package, '<DEV_PACKAGE>');
  });

  it('refuses an overlay key that is not allowed, naming it', () => {
    put(
      OVERLAY_FILE,
      overlayText({ ...FULL_OVERLAY, 'environment.skip_cleanup': true }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'unknown key "environment.skip_cleanup"',
    );
  });

  it('refuses a required key the overlay omits, naming it', () => {
    const { 'shared_dependencies.package': _omitted, ...rest } = FULL_OVERLAY;
    put(OVERLAY_FILE, overlayText(rest));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'missing key "shared_dependencies.package"',
    );
  });

  it('refuses an overlay that does not state whether the account has a saved transport search', () => {
    const { 'environment.transport_search_configured': _omitted, ...rest } =
      FULL_OVERLAY;
    put(OVERLAY_FILE, overlayText(rest));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'missing key "environment.transport_search_configured"',
    );
  });

  it('refuses a saved-transport-search statement that is not a boolean', () => {
    put(
      OVERLAY_FILE,
      overlayText({
        ...FULL_OVERLAY,
        'environment.transport_search_configured': 'yes',
      }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'environment.transport_search_configured',
    );
  });

  it('refuses an empty overlay by listing every required key', () => {
    put(OVERLAY_FILE, '');
    const message = refusal(() => loadTestConfigFrom(directory));
    for (const key of ALLOWED_OVERLAY_KEYS.filter(
      (k: { required: boolean }) => k.required,
    )) {
      assertContains(message, `missing key "${key.path}"`);
    }
  });

  it('refuses a value that is still a placeholder, naming the key', () => {
    put(
      OVERLAY_FILE,
      overlayText({
        ...FULL_OVERLAY,
        'environment.default_package': '<DEV_PACKAGE>',
      }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      '"environment.default_package" is still the placeholder',
    );
  });

  it('refuses a nested value: keys are flat', () => {
    put(
      OVERLAY_FILE,
      overlayText({ ...FULL_OVERLAY, environment: { system: 'cloud' } }),
    );
    const message = refusal(() => loadTestConfigFrom(directory));
    assertContains(message, 'unknown key "environment"');
    const nested = { ...FULL_OVERLAY, 'environment.system': { a: 1 } };
    put(OVERLAY_FILE, overlayText(nested));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      '"environment.system" must be a single value',
    );
  });

  it('names the case when the base has no such test case', () => {
    const base = BASE.replace('"builder_transport"', '"renamed"');
    put(BASE_FILE, base);
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'names the case "builder_transport"',
    );
  });

  it('refuses an overlay that is not YAML', () => {
    put(OVERLAY_FILE, 'a: [unclosed\n');
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'is not valid YAML',
    );
  });
});

describe('values are validated by type, not only by presence', () => {
  const ATC = 'atc_run.test_cases[adt_atc_run]';
  const refuses = (entries: Record<string, unknown>, fragment: string) => {
    put(OVERLAY_FILE, overlayText({ ...FULL_OVERLAY, ...entries }));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      fragment,
    );
  };

  it('refuses an empty entry (null) for a required key, naming it', () => {
    put(
      OVERLAY_FILE,
      overlayText(FULL_OVERLAY).replace(
        'shared_dependencies.package: ZSHR',
        'shared_dependencies.package:',
      ),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      '"shared_dependencies.package" has no value',
    );
  });

  it('refuses null for a key where "" is allowed', () => {
    refuses(
      { 'environment.default_transport': null },
      '"environment.default_transport" has no value',
    );
  });

  it('refuses a quoted boolean', () => {
    refuses(
      { 'shared_dependencies.record_changes': 'true' },
      '"shared_dependencies.record_changes" must be true or false',
    );
  });

  it('refuses an empty string where it is not a statement', () => {
    refuses(
      { 'environment.default_package': '' },
      '"environment.default_package" must not be empty',
    );
  });

  it('accepts "" where it means something', () => {
    put(
      OVERLAY_FILE,
      overlayText({
        ...FULL_OVERLAY,
        'environment.default_transport': '',
        'shared_dependencies.transport_layer': '',
      }),
    );
    assert.doesNotThrow(() => loadTestConfigFrom(directory));
  });

  it('refuses a system outside onprem and cloud and a non-integer priority', () => {
    refuses(
      { 'environment.system': 'prod' },
      '"environment.system" must be one of onprem, cloud',
    );
    refuses({ [`${ATC}.params.expected_priority`]: '2' }, 'must be an integer');
  });

  it('reports every invalid key together', () => {
    put(
      OVERLAY_FILE,
      overlayText({
        ...FULL_OVERLAY,
        'environment.default_package': '',
        'shared_dependencies.record_changes': 'yes',
      }),
    );
    const message = refusal(() => loadTestConfigFrom(directory));
    assertContains(message, '"environment.default_package"');
    assertContains(message, '"shared_dependencies.record_changes"');
  });
});

describe('the merged configuration keeps no placeholder where it is read', () => {
  const ATC = 'atc_run.test_cases[adt_atc_run]';

  it('refuses enabling the ATC case without overriding its variant', () => {
    put(
      OVERLAY_FILE,
      overlayText({ ...FULL_OVERLAY, [`${ATC}.enabled`]: true }),
    );
    const message = refusal(() => loadTestConfigFrom(directory));
    assertContains(
      message,
      'atc_run.test_cases[adt_atc_run].params.check_variant',
    );
    assertContains(message, '<CHECK_VARIANT>');
  });

  it('accepts the enabled case with a variant, or "" for the system\'s own', () => {
    for (const variant of ['DEFAULT', '']) {
      put(
        OVERLAY_FILE,
        overlayText({
          ...FULL_OVERLAY,
          [`${ATC}.enabled`]: true,
          [`${ATC}.params.check_variant`]: variant,
        }),
      );
      assert.doesNotThrow(() => loadTestConfigFrom(directory));
    }
  });

  it('leaves the disabled case alone', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assert.doesNotThrow(() => loadTestConfigFrom(directory));
  });

  it('refuses a placeholder left in any enabled case of the base', () => {
    put(BASE_FILE, BASE.replace('thing: "fine"', 'thing: "<SOMETHING>"'));
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'other.test_cases[always_on].params.thing',
    );
  });

  it('loads the real template with a complete, valid overlay', () => {
    fs.copyFileSync(
      path.join(HELPERS, BASE_FILE),
      path.join(directory, BASE_FILE),
    );
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assert.doesNotThrow(() => loadTestConfigFrom(directory));
  });
});

describe('the old full test-config.yaml', () => {
  it('is refused, with or without an overlay, and the words say how to migrate', () => {
    put(OLD_FULL_FILE, BASE);
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'npm run test-config:migrate',
    );
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assertContains(
      refusal(() => loadTestConfigFrom(directory)),
      'npm run test-config:migrate',
    );
  });
});

describe('migrating the old full config', () => {
  const OLD_SECRET = 'S3CRET-VALUE-XYZ';

  function oldConfig(): string {
    const config = yaml.parse(BASE);
    config.environment.system = 'onprem';
    config.environment.connection_type = 'http';
    config.environment.default_package = 'ZMIGRATED';
    config.environment.default_transport = 'TRK1';
    config.environment.default_master_system = 'SID';
    config.environment.skip_cleanup = true;
    config.shared_dependencies.package = 'ZSHR';
    config.shared_dependencies.super_package = 'ZMIGRATED';
    config.shared_dependencies.record_changes = true;
    config.shared_dependencies.leaked = OLD_SECRET;
    config.custom_section = { value: OLD_SECRET };
    const params = config.create_package.test_cases[0].params;
    params.package_name = 'ZPARENT';
    params.test_package = OLD_SECRET;
    config.create_transport.test_cases[0].params.target_system = 'TGT';
    return yaml.stringify(config);
  }

  it('refuses an old config that states no connection_type, naming the key', () => {
    const config = yaml.parse(oldConfig());
    delete config.environment.connection_type;
    put(OLD_FULL_FILE, yaml.stringify(config));
    assertThrows(
      () => migrateFullConfig(directory),
      'has no valid value for environment.connection_type',
    );
  });

  it('writes only the allowed keys, and the overlay then loads', () => {
    put(OLD_FULL_FILE, oldConfig());
    const written: string[] = migrateFullConfig(directory);
    // The required keys, plus the optional one the old file holds with a valid
    // value (its placeholder `check_variant` is not carried).
    assertEqual(
      written.sort(),
      [
        ...ALLOWED_OVERLAY_KEYS.filter(
          (k: { required: boolean }) => k.required,
        ).map((k: { path: string }) => k.path),
        'atc_run.test_cases[adt_atc_run].enabled',
      ].sort(),
    );
    const text = fs.readFileSync(path.join(directory, OVERLAY_FILE), 'utf8');
    assertNotContains(text, OLD_SECRET);
    assertNotContains(text, 'skip_cleanup');
    assertNotContains(text, 'custom_section');
    // The old file is the developer's to delete; the loader refuses while it is there.
    fs.rmSync(path.join(directory, OLD_FULL_FILE));
    const { config } = loadTestConfigFrom(directory);
    assert.equal(config.environment.default_package, 'ZMIGRATED');
    assert.equal(config.environment.skip_cleanup, false);
  });

  it('returns key paths, never values', () => {
    put(OLD_FULL_FILE, oldConfig());
    assertNotContains(
      JSON.stringify(migrateFullConfig(directory)),
      'ZMIGRATED',
    );
  });

  it('writes the overlay MCP_TEST_OVERLAY names, leaving the default absent', () => {
    put(OLD_FULL_FILE, oldConfig());
    const named = path.join(directory, 'test-config.overlay.sys.yaml');
    migrateFullConfig(directory, named);
    assert.equal(fs.existsSync(path.join(directory, OVERLAY_FILE)), false);
    fs.rmSync(path.join(directory, OLD_FULL_FILE));
    assert.equal(
      loadTestConfigFrom(directory, named).config.environment.default_package,
      'ZMIGRATED',
    );
  });

  it('refuses to overwrite an existing overlay and leaves it untouched', () => {
    put(OLD_FULL_FILE, oldConfig());
    put(OVERLAY_FILE, 'mine: 1\n');
    assertContains(
      refusal(() => migrateFullConfig(directory)),
      'not overwriting',
    );
    assert.equal(
      fs.readFileSync(path.join(directory, OVERLAY_FILE), 'utf8'),
      'mine: 1\n',
    );
  });

  it('refuses an old config that lacks a required key, writing nothing', () => {
    const old = yaml.parse(oldConfig());
    delete old.environment.default_master_system;
    put(OLD_FULL_FILE, yaml.stringify(old));
    assertContains(
      refusal(() => migrateFullConfig(directory)),
      'environment.default_master_system',
    );
    assert.equal(fs.existsSync(path.join(directory, OVERLAY_FILE)), false);
  });

  it('has nothing to migrate without the old file', () => {
    assertContains(
      refusal(() => migrateFullConfig(directory)),
      'Nothing to migrate',
    );
  });
});

describe('the allowed keys against the real template', () => {
  const text = fs.readFileSync(path.join(HELPERS, BASE_FILE), 'utf8');
  const lines = new yaml.LineCounter();
  const document = yaml.parseDocument(text, { lineCounter: lines });
  const textLines = text.split('\n');

  /** Path of every key/value pair whose line carries the marker. */
  function markedPaths(): string[] {
    const found: string[] = [];
    const walk = (node: unknown, prefix: string): void => {
      if (yaml.isMap(node)) {
        for (const pair of node.items) {
          const key = String((pair.key as yaml.Scalar).value);
          const here = prefix === '' ? key : `${prefix}.${key}`;
          if (yaml.isScalar(pair.value)) {
            const offset = (pair.key as yaml.Scalar).range?.[0] ?? 0;
            const line = lines.linePos(offset).line;
            if ((textLines[line - 1] ?? '').includes(MARKER)) found.push(here);
          } else {
            walk(pair.value, here);
          }
        }
      } else if (yaml.isSeq(node)) {
        for (const item of node.items) {
          const name = yaml.isMap(item) ? item.get('name') : undefined;
          if (typeof name === 'string') walk(item, `${prefix}[${name}]`);
        }
      }
    };
    walk(document.contents, '');
    return found;
  }

  it('keeps a required key exactly where the template marks a value to change', () => {
    const marked = markedPaths();
    const required = ALLOWED_OVERLAY_KEYS.filter(
      (k: { required: boolean }) => k.required,
    ).map((k: { path: string }) => k.path);
    for (const keyPath of required) assertContains(marked, keyPath);
    const allowed = ALLOWED_OVERLAY_KEYS.map((k: { path: string }) => k.path);
    for (const keyPath of marked) assertContains(allowed, keyPath);
  });

  it('can set every allowed key in the template', () => {
    const base = yaml.parse(text);
    for (const { path: keyPath } of ALLOWED_OVERLAY_KEYS) {
      const clone = structuredClone(base);
      // An overlay of just this key can only fail on the OTHER required keys.
      let message = '';
      try {
        overlayLib.applyOverlay(clone, { [keyPath]: 'x' });
      } catch (error) {
        message = (error as Error).message;
      }
      assertNotContains(message, `"${keyPath}" names`);
      assertNotContains(message, `"${keyPath}" is not a valid`);
      assertNotContains(message, 'unknown key');
    }
  });

  it('marks the shared package, the key the 2026-09-01 run lost unmarked', () => {
    assertContains(markedPaths(), 'shared_dependencies.package');
    assertContains(markedPaths(), 'shared_dependencies.software_component');
  });

  it('tracks forms whose required keys are exactly the required list and name no real value', () => {
    const required = ALLOWED_OVERLAY_KEYS.filter(
      (k: { required: boolean }) => k.required,
    ).map((k: { path: string }) => k.path);
    for (const form of ['onprem', 'cloud']) {
      const formText = fs.readFileSync(
        path.join(HELPERS, 'overlays', `${form}.yaml`),
        'utf8',
      );
      const parsed = yaml.parse(formText);
      assertEqual(Object.keys(parsed).sort(), [...required].sort());
      assert.equal(parsed['environment.system'], form);
      // Unedited, a form is refused for its placeholders, never loaded.
      fs.writeFileSync(path.join(directory, OVERLAY_FILE), formText);
      fs.copyFileSync(
        path.join(HELPERS, BASE_FILE),
        path.join(directory, BASE_FILE),
      );
      assertContains(
        refusal(() => loadTestConfigFrom(directory)),
        'is still the placeholder',
      );
    }
  });
});

describe('npm run test:init', () => {
  beforeEach(() => {
    fs.mkdirSync(path.join(directory, 'overlays'));
    fs.writeFileSync(
      path.join(directory, 'overlays', 'cloud.yaml'),
      'form: 1\n',
    );
  });

  it('copies the named form and will not overwrite the overlay', () => {
    const target = init('cloud', directory);
    assert.equal(fs.readFileSync(target, 'utf8'), 'form: 1\n');
    fs.writeFileSync(target, 'edited: 1\n');
    assertContains(
      refusal(() => init('cloud', directory)),
      'not overwriting',
    );
    assert.equal(fs.readFileSync(target, 'utf8'), 'edited: 1\n');
  });

  it('does not guess the system type', () => {
    assertContains(
      refusal(() => init(undefined, directory)),
      'Say which system type',
    );
  });
});

describe('npm run check:config', () => {
  it('passes a good overlay, fails a defective one, stays quiet without one', () => {
    assert.equal(check(directory).ok, true);
    assertContains(check(directory).message, 'no test-config.overlay.yaml yet');
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    assertEqual(check(directory), {
      ok: true,
      message: stringContaining('only allowed keys'),
    });
    put(OVERLAY_FILE, overlayText({ ...FULL_OVERLAY, nonsense: 1 }));
    const bad = check(directory);
    assert.equal(bad.ok, false);
    assertContains(bad.message, 'unknown key "nonsense"');
  });

  it('fails on the old full config even without an overlay', () => {
    put(OLD_FULL_FILE, BASE);
    assert.equal(check(directory).ok, false);
  });
});

/**
 * One checkout, one overlay per system: `MCP_TEST_OVERLAY` names the file a
 * run reads. Editing the one overlay back and forth between systems is how a
 * run ends up on the wrong one.
 */
describe('the overlay MCP_TEST_OVERLAY names', () => {
  const { OVERLAY_VARIABLE, overlayPathFromEnv } = overlayLib;
  const ROOT = path.resolve(sourceDirOf(__dirname), '..', '..', '..', '..');

  it('is MCP_TEST_OVERLAY', () => {
    assert.equal(OVERLAY_VARIABLE, 'MCP_TEST_OVERLAY');
  });

  it('is none when the variable is not set', () => {
    assert.equal(overlayPathFromEnv({}), undefined);
  });

  each(it, ['', '  '])(
    'is refused when the variable is set but blank (%j)',
    (blank) => {
      assertContains(
        refusal(() => overlayPathFromEnv({ MCP_TEST_OVERLAY: blank })),
        'MCP_TEST_OVERLAY is set but names no file',
      );
    },
  );

  it('resolves a relative name against the repository root', () => {
    assert.equal(
      overlayPathFromEnv({
        MCP_TEST_OVERLAY: 'src/__tests__/helpers/test-config.overlay.sys.yaml',
      }),
      path.join(
        ROOT,
        'src',
        '__tests__',
        'helpers',
        'test-config.overlay.sys.yaml',
      ),
    );
  });

  it('keeps an absolute path as it is', () => {
    const absolute = path.join(os.tmpdir(), 'elsewhere.yaml');
    assert.equal(overlayPathFromEnv({ MCP_TEST_OVERLAY: absolute }), absolute);
  });

  it('is read in place of the default overlay', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'environment.default_package': 'ZNAMED' }),
    );
    const { config, source } = loadTestConfigFrom(directory, named);
    assert.equal(source, 'base-and-overlay');
    assert.equal(config.environment.default_package, 'ZNAMED');
  });

  it('is refused when it does not exist, and the default is not read instead', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    const named = path.join(directory, 'test-config.overlay.absent.yaml');
    const message = refusal(() => loadTestConfigFrom(directory, named));
    assertContains(message, 'MCP_TEST_OVERLAY names');
    assertContains(message, named);
  });

  it('is named in its own refusals', () => {
    const named = put('test-config.overlay.sys.yaml', 'unknown.key: 1\n');
    assertContains(
      refusal(() => loadTestConfigFrom(directory, named)),
      'test-config.overlay.sys.yaml is not usable',
    );
  });

  it('is where init writes the form, and the default stays absent', () => {
    fs.mkdirSync(path.join(directory, 'overlays'));
    fs.copyFileSync(
      path.join(HELPERS, 'overlays', 'cloud.yaml'),
      path.join(directory, 'overlays', 'cloud.yaml'),
    );
    const named = path.join(directory, 'test-config.overlay.sys.yaml');
    assert.equal(init('cloud', directory, named), named);
    assert.equal(fs.existsSync(named), true);
    assert.equal(fs.existsSync(path.join(directory, OVERLAY_FILE)), false);
  });

  it('fails check:config when set but blank, without reading the default', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    const result = checkNamed(directory, { MCP_TEST_OVERLAY: ' ' });
    assert.equal(result.ok, false);
    assertContains(result.message, 'MCP_TEST_OVERLAY is set but names no file');
  });

  it('is what check:config checks, and must exist', () => {
    const absent = path.join(directory, 'test-config.overlay.absent.yaml');
    const missing = check(directory, absent);
    assert.equal(missing.ok, false);
    assertContains(missing.message, 'MCP_TEST_OVERLAY names');

    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText(FULL_OVERLAY),
    );
    assertEqual(check(directory, named), {
      ok: true,
      message:
        'check:config — test-config.overlay.sys.yaml carries only allowed keys and every required one.',
    });
  });
});

describe("another package's sections and keys (an extension)", () => {
  /** An extension's base: a section of its own, one case off. */
  const SECTIONS = [
    'extra_env:',
    '  mode: "plain"',
    'extra_cases:',
    '  test_cases:',
    '    - name: "extra_case"',
    '      enabled: false',
    '',
  ].join('\n');
  const extension = (keys: [string, object][] = []) => ({
    name: 'extra',
    baseFile: put('extra.yaml', SECTIONS),
    keys: [
      ['environment.is_extra', { type: 'boolean' }],
      ['extra_env.mode', { values: ['plain', 'fancy'] }],
      ['extra_cases.test_cases[extra_case].enabled', { type: 'boolean' }],
      ...keys,
    ],
  });

  it('adds its sections to the base, and its keys set them', () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({
        ...FULL_OVERLAY,
        'environment.is_extra': true,
        'extra_env.mode': 'fancy',
        'extra_cases.test_cases[extra_case].enabled': true,
      }),
    );
    const { config } = loadTestConfigFrom(directory, named, [extension()]);
    assert.equal(config.environment.is_extra, true);
    assertEqual(config.extra_env, { mode: 'fancy' });
    assert.equal(config.extra_cases.test_cases[0].enabled, true);
    // Without an overlay, the sections are the extension's base.
    assertEqual(
      loadTestConfigFrom(directory, undefined, [extension()]).config.extra_env,
      { mode: 'plain' },
    );
  });

  it('checks its keys by their rules, as the base keys are checked', () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'extra_env.mode': 'other' }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory, named, [extension()])),
      '"extra_env.mode" must be one of plain, fancy',
    );
  });

  it('leaves its keys unknown to a load that does not name it', () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'extra_env.mode': 'fancy' }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory, named)),
      'unknown key "extra_env.mode"',
    );
  });

  it('refuses a section the base already has, and a key already known', () => {
    const clash = {
      name: 'clash',
      baseFile: put('clash.yaml', 'environment:\n  system: "x"\n'),
      keys: [],
    };
    assertContains(
      refusal(() => loadTestConfigFrom(directory, undefined, [clash])),
      'names the section "environment", which the base already has',
    );
    assertContains(
      refusal(() =>
        loadTestConfigFrom(directory, undefined, [
          extension([['environment.system', {}]]),
        ]),
      ),
      'names the overlay key "environment.system", which is already known',
    );
  });

  it('refuses a base file that is not there', () => {
    assertContains(
      refusal(() =>
        loadTestConfigFrom(directory, undefined, [
          {
            name: 'gone',
            baseFile: path.join(directory, 'gone.yaml'),
            keys: [],
          },
        ]),
      ),
      'the base of the "gone" test configuration',
    );
  });

  it('is read by every load the harness makes once registered, by name once', () => {
    put(OVERLAY_FILE, overlayText(FULL_OVERLAY));
    isolatedRegistry(() => {
      const helper = require('../../helpers/test-helper');
      assert.equal(helper.loadTestConfig(directory).extra_env, undefined);
      // Registering drops the cached configuration: the next load has it.
      helper.registerTestConfigExtension(extension());
      assertEqual(helper.loadTestConfig(directory).extra_env, {
        mode: 'plain',
      });
      // The same name again changes nothing: added twice, its section would
      // be refused as one the base already has.
      helper.registerTestConfigExtension(extension());
      assertEqual(helper.loadTestConfig(directory).extra_env, {
        mode: 'plain',
      });
    });
  });
});
