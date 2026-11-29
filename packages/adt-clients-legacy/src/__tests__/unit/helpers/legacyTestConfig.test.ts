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
  stringMatching,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { sourceDirOf } from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';
import {
  LEGACY_CASES,
  LEGACY_TEST_CONFIG,
} from '../../helpers/legacyTestConfig';

/**
 * The legacy part of the test configuration, loaded through the root
 * harness's loader as the extension `legacyTestConfig.ts` registers: the
 * legacy cases off in the base, the overlay turning them on, and the env
 * runner's rule. The base is the root package's real template; the
 * overlays are written here.
 */
const overlayLib = require(
  `${sourceDirOf(__dirname)}/../../../../../adt-clients/scripts/lib/testConfigOverlay`,
);
const { BASE_FILE, TestConfigError, loadTestConfigFrom } = overlayLib;
const { check } = require(
  `${sourceDirOf(__dirname)}/../../../../../adt-clients/scripts/check-config-drift`,
);

const ROOT_HELPERS = path.resolve(
  sourceDirOf(__dirname),
  '../../../../../adt-clients/src/__tests__/helpers',
);
const EXTENSIONS = [LEGACY_TEST_CONFIG];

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
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'test-config-legacy-'));
});

afterEach(() => {
  fs.rmSync(directory, { recursive: true, force: true });
});

describe('a legacy system in its overlay', () => {
  beforeEach(() => {
    fs.copyFileSync(
      path.join(ROOT_HELPERS, BASE_FILE),
      path.join(directory, BASE_FILE),
    );
  });

  it('keeps every legacy case off in the base', () => {
    const { config } = loadTestConfigFrom(directory, undefined, EXTENSIONS);
    for (const name of LEGACY_CASES) {
      const testCase = config.legacy_740.test_cases.find(
        (c: { name: string }) => c.name === name,
      );
      assertEqual([name, testCase.enabled], [name, false]);
    }
  });

  it('carries one live cycle per type and the utils readers, off, each naming objects of its own', () => {
    const cycles = [
      'legacy_cycle_class',
      'legacy_cycle_program',
      'legacy_cycle_interface',
      'legacy_cycle_function_group',
      'legacy_cycle_function_include',
      'legacy_cycle_include',
      'legacy_cycle_ddl',
      'legacy_cycle_message_class',
      'legacy_utils_readers',
    ];
    const { config } = loadTestConfigFrom(directory, undefined, EXTENSIONS);
    const names: string[] = [];
    for (const name of cycles) {
      assertContains(LEGACY_CASES, name);
      const testCase = config.legacy_740.test_cases.find(
        (c: { name: string }) => c.name === name,
      );
      assertEqual([name, testCase?.enabled], [name, false]);
      const values = Object.values(testCase.params ?? {}) as string[];
      assertEqual([name, values.length > 0], [name, true]);
      for (const value of values) {
        // The prefixes the test environment cleans (legacyEnv.ts).
        assertEqual(
          [name, value],
          [name, stringMatching(/^(ZLG7|ZCL_LG7_|ZIF_LG7_|Z_LG7_|LZLG7)/)],
        );
        names.push(value);
      }
    }
    // No two cycles share an object.
    assert.equal(new Set(names).size, names.length);
  });

  it('turns the legacy client, its checks and its package on', () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({
        ...FULL_OVERLAY,
        'environment.system': 'onprem',
        'environment.is_legacy': true,
        'environment.connection_type': 'rfc',
        'legacy_env.software_component': 'ZCUST',
        'legacy_env.transport_layer': 'ZL7',
        ...Object.fromEntries(
          LEGACY_CASES.map((name) => [
            `legacy_740.test_cases[${name}].enabled`,
            true,
          ]),
        ),
      }),
    );
    const { config } = loadTestConfigFrom(directory, named, EXTENSIONS);
    assert.equal(config.environment.is_legacy, true);
    assert.equal(config.environment.connection_type, 'rfc');
    assertEqual(config.legacy_env, {
      software_component: 'ZCUST',
      transport_layer: 'ZL7',
      runner: 'abap_unit',
    });
    assertEqual(
      config.legacy_740.test_cases
        .filter((c: { name: string }) =>
          (LEGACY_CASES as readonly string[]).includes(c.name),
        )
        .map((c: { enabled: boolean }) => c.enabled),
      LEGACY_CASES.map(() => true),
    );
  });

  it('states the env runner: abap_unit in the base, manual from an overlay, nothing else', () => {
    assert.equal(
      loadTestConfigFrom(directory, undefined, EXTENSIONS).config.legacy_env
        .runner,
      'abap_unit',
    );
    const manual = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'legacy_env.runner': 'manual' }),
    );
    assert.equal(
      loadTestConfigFrom(directory, manual, EXTENSIONS).config.legacy_env
        .runner,
      'manual',
    );
    const other = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'legacy_env.runner': 'sm37' }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory, other, EXTENSIONS)),
      '"legacy_env.runner" must be one of abap_unit, manual',
    );
  });

  it('refuses is_legacy written as a string', () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({ ...FULL_OVERLAY, 'environment.is_legacy': 'true' }),
    );
    assertContains(
      refusal(() => loadTestConfigFrom(directory, named, EXTENSIONS)),
      '"environment.is_legacy" must be true or false',
    );
  });

  it("is checked before a run by this package's check:config, and refused by the root's", () => {
    const named = put(
      'test-config.overlay.sys.yaml',
      overlayText({
        ...FULL_OVERLAY,
        'environment.system': 'onprem',
        'environment.is_legacy': true,
        'legacy_env.runner': 'manual',
        'legacy_740.test_cases[legacy_deletes].enabled': true,
      }),
    );
    assertEqual(check(directory, named, EXTENSIONS), {
      ok: true,
      message:
        'check:config — test-config.overlay.sys.yaml carries only allowed keys and every required one.',
    });
    const root = check(directory, named);
    assert.equal(root.ok, false);
    assertContains(root.message, 'unknown key "environment.is_legacy"');
  });
});
