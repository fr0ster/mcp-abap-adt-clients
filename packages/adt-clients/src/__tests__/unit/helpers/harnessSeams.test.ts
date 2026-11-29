/**
 * The shared harness's two seams (spec §1, "What stays in packages/adt-clients").
 *
 * The harness knows no system of its own: whoever needs another client or
 * another pair says so through a seam.
 * - Header pairs and refusals are registered per handler class; an
 *   unregistered class is not recognised.
 * - A session's client is built by a factory, the modern one by default, and
 *   its connection takes the on-premise HTTP wire the caller names, plain
 *   `http` by default.
 *
 * This file imports no system-specific helper, so what it registers is all
 * the harness knows here.
 */

import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import type {
  ConnectionSpec,
  SapHttpConfig,
  SapRfcConfig,
} from '@mcp-abap-adt/connection';
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { IAuthProvider } from '@mcp-abap-adt/interfaces-auth';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtClient } from '../../../clients/AdtClient';
import {
  headersOf,
  integrationHeadersOf,
  registerHeaderPairs,
  registerRefusedMembers,
  registerRefusingHandler,
  TEST_HEADERS,
} from '../../helpers/adtHeaders';
import {
  any,
  assertCalledWith,
  assertEqual,
  assertNotCalled,
  assertThrows,
} from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';
import {
  connectionSpec,
  createTestAdtClient,
  type TestClientFactory,
} from '../../helpers/sessionConfig';

const logger: ILogger = {
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
};

const PROBE_PAIR: IAdtHeaders = {
  accept: 'application/x-seam-probe-accept',
  contentType: 'application/x-seam-probe-content-type',
};
const LEAF_PAIR: IAdtHeaders = {
  accept: 'application/x-seam-leaf-accept',
  contentType: 'application/x-seam-leaf-content-type',
};

class SeamProbeHandler {
  send(): void {}
}
class SeamInheritedBase {
  send(): void {}
}
class SeamInheritedLeaf extends SeamInheritedBase {}
class SeamUnregistered {
  send(): void {}
}
class SeamRefusing {
  refuse(): void {}
  send(): void {}
}
class SeamRefusingOverride extends SeamRefusing {
  override refuse(): void {}
}

describe('header pairs registered per handler class', () => {
  before(() => {
    registerHeaderPairs(SeamProbeHandler, { send: PROBE_PAIR });
    registerHeaderPairs(SeamInheritedLeaf, { send: LEAF_PAIR });
  });

  it('recognises a registered class: both lookups hand out its pair', () => {
    assert.equal(
      integrationHeadersOf(new SeamProbeHandler(), 'send'),
      PROBE_PAIR,
    );
    assert.equal(headersOf(new SeamProbeHandler(), 'send'), PROBE_PAIR);
  });

  it('gives a registered leaf its own pair for a member it inherits', () => {
    assert.equal(
      integrationHeadersOf(new SeamInheritedLeaf(), 'send'),
      LEAF_PAIR,
    );
  });

  it('does not recognise an unregistered class, its registered subclass notwithstanding', () => {
    assertThrows(
      () => integrationHeadersOf(new SeamInheritedBase(), 'send'),
      'No Accept/Content-Type pair recorded for SeamInheritedBase.send',
    );
    assertThrows(
      () => integrationHeadersOf(new SeamUnregistered(), 'send'),
      'No Accept/Content-Type pair recorded for SeamUnregistered.send',
    );
    assert.equal(headersOf(new SeamUnregistered(), 'send'), TEST_HEADERS);
  });

  it('refuses a registration that would change a recorded pair', () => {
    assertThrows(
      () =>
        registerHeaderPairs(
          { name: 'AdtClass', prototype: {} },
          {
            delete: PROBE_PAIR,
          },
        ),
      'AdtClass.delete',
    );
    assertThrows(
      () => registerHeaderPairs(SeamProbeHandler, { send: LEAF_PAIR }),
      'SeamProbeHandler.send',
    );
    // The same pair again is the same registration.
    assert.doesNotThrow(() =>
      registerHeaderPairs(SeamProbeHandler, { send: PROBE_PAIR }),
    );
  });
});

describe('refusals registered per handler class', () => {
  before(() => {
    registerRefusedMembers(SeamRefusing, ['refuse']);
  });

  it('lets a registered refusal through without a pair', () => {
    assert.equal(
      integrationHeadersOf(new SeamRefusing(), 'refuse'),
      TEST_HEADERS,
    );
  });

  it('does not let through another member, nor an override of the refusal', () => {
    assertThrows(
      () => integrationHeadersOf(new SeamRefusing(), 'send'),
      'SeamRefusing.send',
    );
    assertThrows(
      () => integrationHeadersOf(new SeamRefusingOverride(), 'refuse'),
      'SeamRefusingOverride.refuse',
    );
  });

  it('recognises a plain-object handler only once a check is registered for it', () => {
    const handler = { objectType: 'SeamPlain', refuse: () => undefined };
    const other = { objectType: 'SeamPlain', refuse: () => undefined };
    assertThrows(
      () => integrationHeadersOf(handler, 'refuse'),
      'No Accept/Content-Type pair recorded for Object.refuse',
    );
    registerRefusingHandler(
      (candidate, member) => candidate === handler && member === 'refuse',
    );
    assert.equal(integrationHeadersOf(handler, 'refuse'), TEST_HEADERS);
    assertThrows(() => integrationHeadersOf(other, 'refuse'), 'Object.refuse');
  });
});

/** A connection that records what it is asked, answering a modern discovery. */
function modernConnection() {
  const makeAdtRequest = mockFn(async () => ({
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/atomsvc+xml' },
    data: '<app:service/>',
  }));
  return {
    connection: { makeAdtRequest } as unknown as IAbapConnection,
    makeAdtRequest,
  };
}

describe('the client factory', () => {
  it('builds the modern client by default, and asks the system nothing', async () => {
    const { connection, makeAdtRequest } = modernConnection();
    const { client } = await createTestAdtClient(connection, logger);
    assert.equal(Object.getPrototypeOf(client), AdtClient.prototype);
    assertNotCalled(makeAdtRequest);
  });

  it('builds what an injected factory builds, with the same arguments, and sends nothing itself', async () => {
    const { connection, makeAdtRequest } = modernConnection();
    const options = { masterSystem: 'SEAM' };
    const built = { client: new AdtClient(connection, logger) };
    const factory: TestClientFactory = mockFn(async () => built);
    const result = await createTestAdtClient(
      connection,
      logger,
      options,
      factory,
    );
    assert.equal(result, built);
    assertCalledWith(factory, connection, logger, options);
    assertNotCalled(makeAdtRequest);
  });
});

describe('the connection spec', () => {
  const config: SapHttpConfig = {
    url: 'https://seam.example',
    authType: 'basic',
  };
  const rfcConfig: SapRfcConfig = {
    connectionType: 'rfc',
    authType: 'basic',
    ashost: 'seam-host',
    sysnr: '00',
    client: '100',
    language: 'EN',
  };
  const credential = {} as IAuthProvider;
  const base = { config, credential, logger, wireLogger: logger };

  it('keeps the modern on-premise HTTP session: plain http, agent options', () => {
    const spec = connectionSpec(config, 'onprem', credential, logger, {});
    assertEqual(spec, {
      ...base,
      system: 'onprem',
      transport: 'http',
      agentOptions: any(Function),
    });
    assertEqual((spec as { agentOptions: () => unknown }).agentOptions(), {});
  });

  it('keeps the cloud session: http, agent options', () => {
    const spec = connectionSpec(config, 'cloud', credential, logger, {});
    assertEqual(spec, {
      ...base,
      system: 'cloud',
      transport: 'http',
      agentOptions: any(Function),
    });
  });

  it('takes the wire from the config: an RFC config is the RFC session, no agent options', () => {
    const spec: ConnectionSpec = connectionSpec(
      rfcConfig,
      'onprem',
      credential,
      logger,
      {},
    );
    assertEqual(spec, {
      ...base,
      config: rfcConfig,
      system: 'onprem',
      transport: 'rfc',
    });
  });

  it('refuses ABAP Cloud over RFC, in its own words', () => {
    assertThrows(
      () => connectionSpec(rfcConfig, 'cloud', credential, logger, {}),
      'The test configuration is ABAP Cloud over RFC, which ABAP Cloud does not offer',
    );
  });
});
