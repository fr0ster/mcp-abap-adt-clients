/**
 * The test configuration's boundary (connection 20): the wire first, then
 * each wire's keys. HTTP requires its URL and takes no RFC address key; RFC
 * takes no URL and states one complete address, its client and its logon
 * language. Every refusal names keys, never a value.
 */

import assert from 'node:assert/strict';
import { after, afterEach, beforeEach, describe, it } from 'node:test';
import {
  assertContains,
  assertMatchObject,
  assertNotContains,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockTestHelper } from '../../helpers/moduleMocks/testHelper';

// The modules the code under test must see replaced, before it loads.
mockTestHelper({
  getEnvironmentConfig: () => mockEnvironment(),
});

let mockEnvironment: () => unknown;

// Only the configuration is replaced, and the real helper is never loaded:
// loading it reads the session file `MCP_ENV_PATH` names into process.env
// (`loadTestEnv` at import), after `beforeEach` cleared the keys.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sapIsConfigured, statedTarget } from '../../helpers/sapConfigured';
import { getConfig, targetOf } from '../../helpers/sessionConfig';

/**
 * The environment this file runs in is its own. A live run names a session
 * file (`MCP_ENV_PATH`) whose `SAP_URL` would reach these cases if anything
 * they load read it; this file names one of its own holding a `SAP_URL`, so a
 * read of the session file is red on every machine, CI included.
 */
const sessionDirectory = mkdtempSync(join(tmpdir(), 'config-boundary-'));
const sessionFile = join(sessionDirectory, 'session.env');
writeFileSync(sessionFile, 'SAP_URL=https://session-file.example\n');
process.env.MCP_ENV_PATH = sessionFile;
after(() => rmSync(sessionDirectory, { recursive: true, force: true }));

const KEYS = [
  'SAP_URL',
  'SAP_AUTH_TYPE',
  'SAP_USERNAME',
  'SAP_PASSWORD',
  'SAP_JWT_TOKEN',
  'SAP_CLIENT',
  'SAP_LANGUAGE',
  'SAP_ASHOST',
  'SAP_SYSNR',
  'SAP_MSHOST',
  'SAP_MSSERV',
  'SAP_SYSID',
  'SAP_GROUP',
  'SAP_SAPROUTER',
];

/** A value no refusal may quote. */
const SENTINEL = 'Sentinel-7f3a';

const saved: Record<string, string | undefined> = {};
beforeEach(() => {
  for (const key of KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
});
afterEach(() => {
  for (const key of KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

function state(values: Record<string, string>): void {
  for (const [key, value] of Object.entries(values)) process.env[key] = value;
}

/** The refusal `getConfig` throws, its words checked to quote no value. */
function refusal(): string {
  let message: string | undefined;
  try {
    getConfig();
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  if (message === undefined) throw new Error('getConfig did not refuse');
  assertNotContains(message, SENTINEL);
  return message;
}

/** The refusal's words end with `suffix`: the keys it names, and no more. */
function expectEnds(message: string, suffix: string): void {
  assert.equal(message.slice(-suffix.length), suffix);
}

describe('getConfig over RFC', () => {
  const logon = {
    SAP_AUTH_TYPE: 'basic',
    SAP_USERNAME: 'U',
    SAP_PASSWORD: 'P',
    SAP_CLIENT: '100',
    SAP_LANGUAGE: 'EN',
  };
  beforeEach(() => {
    mockEnvironment = () => ({ connection_type: 'rfc' });
  });

  it('reads the wire first: an application server without SAP_URL is an RFC config', () => {
    state({ ...logon, SAP_ASHOST: 'host', SAP_SYSNR: '00' });
    assert.deepStrictEqual(getConfig(), {
      connectionType: 'rfc',
      authType: 'basic',
      client: '100',
      language: 'EN',
      username: 'U',
      password: 'P',
      ashost: 'host',
      sysnr: '00',
    });
  });

  it('reads a message server with msserv, with sysid, and with both, as stated', () => {
    const common = {
      connectionType: 'rfc',
      authType: 'basic',
      client: '100',
      language: 'EN',
      username: 'U',
      password: 'P',
      mshost: 'ms',
      group: 'G',
    };
    state({ ...logon, SAP_MSHOST: 'ms', SAP_GROUP: 'G', SAP_MSSERV: '3600' });
    assert.deepStrictEqual(getConfig(), { ...common, msserv: '3600' });
    delete process.env.SAP_MSSERV;
    state({ SAP_SYSID: 'SID' });
    assert.deepStrictEqual(getConfig(), { ...common, sysid: 'SID' });
    state({ SAP_MSSERV: '3600' });
    assert.deepStrictEqual(getConfig(), {
      ...common,
      msserv: '3600',
      sysid: 'SID',
    });
  });

  it('carries SAP_SAPROUTER when stated', () => {
    state({
      ...logon,
      SAP_ASHOST: 'host',
      SAP_SYSNR: '00',
      SAP_SAPROUTER: '/H/router/S/3299',
    });
    assertMatchObject(getConfig(), { saprouter: '/H/router/S/3299' });
  });

  it('refuses SAP_URL, naming it', () => {
    state({
      ...logon,
      SAP_ASHOST: 'host',
      SAP_SYSNR: '00',
      SAP_URL: `https://${SENTINEL}`,
    });
    assertContains(
      refusal(),
      'is RFC (environment.connection_type "rfc") and states SAP_URL, which an RFC destination does not take',
    );
  });

  each(it, [['SAP_MSHOST'], ['SAP_MSSERV'], ['SAP_SYSID'], ['SAP_GROUP']])(
    'refuses two addresses: SAP_ASHOST beside %s, naming both',
    (key) => {
      state({ ...logon, SAP_ASHOST: SENTINEL, [key]: SENTINEL });
      assertContains(
        refusal(),
        `states two addresses — an application server and a message server: SAP_ASHOST, ${key}`,
      );
    },
  );

  it('refuses two addresses: SAP_SYSNR beside SAP_MSHOST', () => {
    state({ ...logon, SAP_SYSNR: SENTINEL, SAP_MSHOST: SENTINEL });
    assertContains(
      refusal(),
      'states two addresses — an application server and a message server: SAP_SYSNR, SAP_MSHOST',
    );
  });

  it('refuses no address, naming both alternatives', () => {
    state(logon);
    assertContains(
      refusal(),
      'states no address: set SAP_ASHOST and SAP_SYSNR, or SAP_MSHOST with SAP_MSSERV or SAP_SYSID and SAP_GROUP',
    );
  });

  each(it, [
    [{ SAP_ASHOST: SENTINEL }, 'SAP_SYSNR'],
    [{ SAP_SYSNR: SENTINEL }, 'SAP_ASHOST'],
    [{ SAP_MSHOST: SENTINEL, SAP_MSSERV: SENTINEL }, 'SAP_GROUP'],
    [{ SAP_MSHOST: SENTINEL, SAP_GROUP: SENTINEL }, 'SAP_MSSERV or SAP_SYSID'],
    [{ SAP_MSSERV: SENTINEL, SAP_GROUP: SENTINEL }, 'SAP_MSHOST'],
    [{ SAP_SYSID: SENTINEL }, 'SAP_MSHOST, SAP_GROUP'],
  ])('refuses an incomplete address %j: it lacks %s', (stated, missing) => {
    state({ ...logon, ...stated });
    expectEnds(refusal(), `and its address lacks: ${missing}`);
  });

  each(it, [
    ['SAP_CLIENT', 'SAP_CLIENT'],
    ['SAP_LANGUAGE', 'SAP_LANGUAGE'],
  ])('refuses an RFC config without %s', (left, missing) => {
    state({ ...logon, SAP_ASHOST: SENTINEL, SAP_SYSNR: SENTINEL });
    delete process.env[left];
    expectEnds(refusal(), `connection_type "rfc") and lacks: ${missing}`);
  });
});

describe('getConfig over HTTP', () => {
  beforeEach(() => {
    mockEnvironment = () => ({ connection_type: 'http' });
    state({ SAP_AUTH_TYPE: 'basic', SAP_USERNAME: 'U', SAP_PASSWORD: 'P' });
  });

  it('requires SAP_URL', () => {
    assertContains(refusal(), 'Missing or invalid SAP_URL');
  });

  it('refuses a SAP_URL that is not http(s), naming the key and never the value', () => {
    state({ SAP_URL: `ftp://${SENTINEL}` });
    assert.equal(
      refusal(),
      'Missing or invalid SAP_URL: state the http(s) URL of the system in .env',
    );
  });

  it('refuses an unknown SAP_AUTH_TYPE, naming the key and never the value', () => {
    state({ SAP_URL: 'https://system.example', SAP_AUTH_TYPE: SENTINEL });
    assert.equal(
      refusal(),
      'SAP_AUTH_TYPE is not one of basic, jwt, xsuaa — fix it in .env',
    );
  });

  it('builds the HTTP config from SAP_URL, with no RFC key', () => {
    state({ SAP_URL: 'https://system.example', SAP_CLIENT: '100' });
    assert.deepStrictEqual(getConfig(), {
      url: 'https://system.example',
      authType: 'basic',
      client: '100',
      username: 'U',
      password: 'P',
    });
  });

  each(it, [
    'SAP_ASHOST',
    'SAP_SYSNR',
    'SAP_MSHOST',
    'SAP_MSSERV',
    'SAP_SYSID',
    'SAP_GROUP',
    'SAP_SAPROUTER',
  ])('refuses %s, which HTTP does not take', (key) => {
    state({ SAP_URL: 'https://system.example', [key]: SENTINEL });
    expectEnds(
      refusal(),
      `is HTTP (environment.connection_type "http") and states RFC address keys, which HTTP does not take: ${key}`,
    );
  });
});

describe('whether a system is configured, and which', () => {
  it('nothing stated is no system', () => {
    assert.equal(sapIsConfigured(), false);
    assert.equal(statedTarget(), 'no system');
  });

  it('an http(s) SAP_URL is a system', () => {
    state({ SAP_URL: 'https://system.example # comment' });
    assert.equal(sapIsConfigured(), true);
    assert.equal(statedTarget(), 'https://system.example');
  });

  each(it, [
    'SAP_ASHOST',
    'SAP_SYSNR',
    'SAP_MSHOST',
    'SAP_MSSERV',
    'SAP_SYSID',
    'SAP_GROUP',
  ])('an RFC address key (%s) without a URL is a system', (key) => {
    state({ [key]: 'value' });
    assert.equal(sapIsConfigured(), true);
    assert.equal(statedTarget(), `RFC ${key}=value`);
  });

  it('names the target of a typed config: the URL over HTTP, the address over RFC, never a credential', () => {
    assert.equal(
      targetOf({
        url: 'https://system.example',
        authType: 'basic',
        password: SENTINEL,
      }),
      'https://system.example',
    );
    assert.equal(
      targetOf({
        connectionType: 'rfc',
        authType: 'basic',
        client: '100',
        language: 'EN',
        ashost: 'host',
        sysnr: '00',
        password: SENTINEL,
      }),
      'rfc ashost=host sysnr=00',
    );
    assert.equal(
      targetOf({
        connectionType: 'rfc',
        authType: 'basic',
        client: '100',
        language: 'EN',
        mshost: 'ms',
        sysid: 'SID',
        group: 'G',
        saprouter: '/H/r',
      }),
      'rfc mshost=ms sysid=SID group=G saprouter=/H/r',
    );
  });
});
