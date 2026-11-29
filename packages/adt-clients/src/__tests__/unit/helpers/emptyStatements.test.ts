import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import * as yaml from 'yaml';
import { isolatedRegistry } from '../../helpers/isolatedRegistry';
import { sourceDirOf } from '../../helpers/packagePaths';

const HELPERS = path.resolve(sourceDirOf(__dirname), '..', '..', 'helpers');

/**
 * The overlay lets `""` stand where it means something (a cloud system has no
 * master system, a local package no transport, ...). A consumer that read the
 * value with `||` would replace that statement with an environment variable or
 * another key. These tests put a competing value in place and ask each consumer.
 */
const COMPETING = {
  SAP_SYSTEM_ID: 'STALE_SID',
  SAP_TRANSPORT: 'STALE_TRK',
  SAP_PACKAGE: 'STALE_PKG',
};

const EMPTY_STATEMENTS: Record<string, string | boolean> = {
  'environment.system': 'cloud',
  'environment.connection_type': 'http',
  'environment.default_package': 'ZPKG',
  'environment.default_transport': '',
  'environment.default_master_system': '',
  'environment.verify_lock_released': true,
  'environment.read_message_class_after_create': true,
  'environment.validate_transformation_names': true,
  'environment.transport_search_configured': true,
  'shared_dependencies.package': 'ZSHR',
  'shared_dependencies.super_package': 'ZPKG',
  'shared_dependencies.software_component': '',
  'shared_dependencies.transport_layer': '',
  'shared_dependencies.record_changes': false,
  'create_package.test_cases[adt_package].params.package_name': 'ZPARENT',
  'create_package.test_cases[adt_package].params.software_component': 'ZLOCAL',
  'create_package.test_cases[adt_package].params.transport_layer': '',
  'create_transport.test_cases[builder_transport].params.target_system': '',
  'atc_run.test_cases[adt_atc_run].enabled': true,
  'atc_run.test_cases[adt_atc_run].params.check_variant': '',
};

let directory: string;
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'empty-statements-'));
  fs.copyFileSync(
    path.join(HELPERS, 'test-config.yaml.template'),
    path.join(directory, 'test-config.yaml.template'),
  );
  fs.writeFileSync(
    path.join(directory, 'test-config.overlay.yaml'),
    yaml.stringify(EMPTY_STATEMENTS),
  );
  for (const [name, value] of Object.entries(COMPETING)) {
    saved[name] = process.env[name];
    process.env[name] = value;
  }
});

afterEach(() => {
  fs.rmSync(directory, { recursive: true, force: true });
  for (const name of Object.keys(COMPETING)) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
});

function withHelper(use: (helper: any) => void): void {
  isolatedRegistry(() => {
    const helper = require('../../helpers/test-helper');
    helper.loadTestConfig(directory); // the getters read this one
    use(helper);
  });
}

describe('an explicit "" in the overlay is kept by its consumers', () => {
  it('default_master_system is not replaced by SAP_SYSTEM_ID', () => {
    withHelper((helper) => {
      assert.equal(helper.getDefaultMasterSystem(), '');
      assert.equal(helper.resolveMasterSystem(undefined), '');
    });
  });

  it('default_master_system still falls back to SAP_SYSTEM_ID when the key is absent', () => {
    withHelper((helper) => {
      const config = helper.loadTestConfig();
      delete config.environment.default_master_system;
      assert.equal(helper.getDefaultMasterSystem(), 'STALE_SID');
    });
  });

  it('default_transport is not replaced by SAP_TRANSPORT', () => {
    withHelper((helper) => {
      assert.equal(helper.getDefaultTransport(), '');
      assert.equal(helper.resolveTransportRequest(undefined), '');
    });
  });

  it('the other documented "" values reach the merged config as ""', () => {
    withHelper((helper) => {
      const config = helper.loadTestConfig();
      assert.equal(config.shared_dependencies.software_component, '');
      assert.equal(config.shared_dependencies.transport_layer, '');
      const pkg = config.create_package.test_cases[0].params;
      assert.equal(pkg.transport_layer, '');
      assert.equal(
        config.create_transport.test_cases[0].params.target_system,
        '',
      );
      const atc = config.atc_run.test_cases.find(
        (c: { name: string }) => c.name === 'adt_atc_run',
      );
      assert.equal(atc.params.check_variant, '');
      // The shared package is its own key: the dev package does not stand in.
      assert.equal(helper.getSharedPackage(), 'ZSHR');
    });
  });
});
