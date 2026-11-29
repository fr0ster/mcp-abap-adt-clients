/**
 * The wire comes from the configuration. One that cannot be read throws:
 * read as "http", a test would run on a wire nobody configured.
 */

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { assertNotThrows, assertThrows } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockTestHelper } from '../../helpers/moduleMocks/testHelper';

// The modules the code under test must see replaced, before it loads.
mockTestHelper(
  {
    getEnvironmentConfig: () => mockEnvironment(),
  },
  { keepReal: true },
);

let mockEnvironment: () => unknown;

import {
  getConfig,
  getConnectionType,
  requiredEnvironmentFlag,
} from '../../helpers/sessionConfig';

describe('getConnectionType', () => {
  it('answers the stated wire', () => {
    mockEnvironment = () => ({ connection_type: 'rfc' });
    assert.equal(getConnectionType(), 'rfc');
    mockEnvironment = () => ({ connection_type: 'http' });
    assert.equal(getConnectionType(), 'http');
  });

  each(it, [
    ['absent', {}],
    ['unknown', { connection_type: 'Sentinel-wire' }],
  ])(
    'refuses an %s connection_type by its key, never guessing HTTP',
    (_case, environment) => {
      mockEnvironment = () => environment;
      assertThrows(
        () => getConnectionType(),
        'environment.connection_type is not "http" or "rfc"',
      );
      assertNotThrows(() => getConnectionType(), 'Sentinel');
    },
  );

  it('throws when the configuration cannot be read', () => {
    mockEnvironment = () => {
      throw new Error(
        'test-config.overlay.yaml: environment.system is required',
      );
    };
    assertThrows(() => getConnectionType(), /environment.system is required/);
  });
});

describe('getConfig: the authentication type', () => {
  const KEYS = [
    'SAP_URL',
    'SAP_AUTH_TYPE',
    'SAP_USERNAME',
    'SAP_PASSWORD',
    'SAP_JWT_TOKEN',
  ];
  const saved: Record<string, string | undefined> = {};
  beforeEach(() => {
    for (const key of KEYS) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
    process.env.SAP_URL = 'https://example';
    mockEnvironment = () => ({ connection_type: 'http' });
  });
  afterEach(() => {
    for (const key of KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it('refuses a stated value outside basic, jwt, xsuaa, naming the key', () => {
    process.env.SAP_AUTH_TYPE = 'Sentinel-jwtt';
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    assertThrows(
      () => getConfig(),
      'SAP_AUTH_TYPE is not one of basic, jwt, xsuaa',
    );
    assertNotThrows(() => getConfig(), 'Sentinel');
  });

  it('refuses it on the RFC wire too', () => {
    mockEnvironment = () => ({ connection_type: 'rfc' });
    process.env.SAP_AUTH_TYPE = 'Sentinel-basik';
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    assertThrows(
      () => getConfig(),
      'SAP_AUTH_TYPE is not one of basic, jwt, xsuaa',
    );
    assertNotThrows(() => getConfig(), 'Sentinel');
  });

  it('takes a stated type as stated', () => {
    process.env.SAP_AUTH_TYPE = 'xsuaa';
    process.env.SAP_JWT_TOKEN = 'T';
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    assert.equal(getConfig().authType, 'jwt');
  });

  it('refuses a missing type, whatever the credentials, naming the key', () => {
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    assertThrows(() => getConfig(), /SAP_AUTH_TYPE is not set/);
    delete process.env.SAP_USERNAME;
    delete process.env.SAP_PASSWORD;
    process.env.SAP_JWT_TOKEN = 'T';
    assertThrows(() => getConfig(), /SAP_AUTH_TYPE is not set/);
  });

  it('refuses a missing type on the RFC wire too', () => {
    mockEnvironment = () => ({ connection_type: 'rfc' });
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    assertThrows(() => getConfig(), /SAP_AUTH_TYPE is not set/);
  });

  it('takes basic as stated', () => {
    process.env.SAP_AUTH_TYPE = 'basic';
    process.env.SAP_USERNAME = 'U';
    process.env.SAP_PASSWORD = 'P';
    process.env.SAP_JWT_TOKEN = 'T';
    assert.equal(getConfig().authType, 'basic');
  });
});

describe('requiredEnvironmentFlag', () => {
  it('answers a stated boolean', () => {
    mockEnvironment = () => ({ read_message_class_after_create: false });
    assert.equal(
      requiredEnvironmentFlag('read_message_class_after_create'),
      false,
    );
  });

  it('refuses a missing or non-boolean value, naming the key', () => {
    mockEnvironment = () => ({});
    assertThrows(
      () => requiredEnvironmentFlag('read_message_class_after_create'),
      /environment\.read_message_class_after_create is not set/,
    );
    mockEnvironment = () => ({ read_message_class_after_create: 'true' });
    assertThrows(
      () => requiredEnvironmentFlag('read_message_class_after_create'),
      /is not set \(found "true"\)/,
    );
  });
});
