/**
 * The legacy side of the harness's seams (spec §1): `legacyRegistrations.ts`
 * brings the legacy pairs, refusals and session to a harness that knows none
 * of them, and a legacy session built through the seams is the one the harness
 * built before.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtContentTypesBase } from '@mcp-abap-adt/adt-clients';
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { IAuthProvider } from '@mcp-abap-adt/interfaces-auth';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { integrationHeadersOf as preloadedHeadersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  any,
  assertEqual,
  assertNotCalled,
  assertThrows,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { isolatedRegistry } from '../../../../../adt-clients/src/__tests__/helpers/isolatedRegistry';
import { mockFn } from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import {
  connectionSpec,
  createTestAdtClient,
} from '../../../../../adt-clients/src/__tests__/helpers/sessionConfig';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';
import {
  legacyClientFactory,
  legacyConnectionOptions,
} from '../../helpers/legacyRegistrations';

const logger: ILogger = {
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
};

/** A connection that fails any request: nothing here may send one. */
function silentConnection() {
  const makeAdtRequest = mockFn(async () => {
    throw new Error('no request expected');
  });
  return {
    connection: { makeAdtRequest } as unknown as IAbapConnection,
    makeAdtRequest,
  };
}

type Harness = {
  integrationHeadersOf: (
    handler: object,
    member: string,
    config?: object,
  ) => IAdtHeaders;
  TEST_HEADERS: IAdtHeaders;
};
type Legacy = { AdtClientLegacy: typeof AdtClientLegacy };

/**
 * The harness and the legacy client in a module registry of their own, with
 * or without the registrations loaded.
 */
function isolated(withRegistrations: boolean): Harness & Legacy {
  let loaded: (Harness & Legacy) | undefined;
  isolatedRegistry(() => {
    if (withRegistrations) require('../../helpers/legacyRegistrations');
    loaded = {
      ...(require('../../../../../adt-clients/src/__tests__/helpers/adtHeaders') as Harness),
      ...(require('../../../clients/AdtClientLegacy') as Legacy),
    };
  });
  if (!loaded) throw new Error('isolateModules did not run');
  return loaded;
}

describe('the legacy registrations', () => {
  const XML = { accept: 'application/xml', contentType: 'application/xml' };

  each(it, [false, true])(
    'the harness knows the legacy pairs and refusals only once they are registered (registered: %s)',
    (withRegistrations) => {
      const {
        integrationHeadersOf,
        TEST_HEADERS,
        AdtClientLegacy: Client,
      } = isolated(withRegistrations);
      const client = new Client(silentConnection().connection, logger);
      const pair = () => integrationHeadersOf(client.getClass(), 'delete');
      // @ts-expect-error -- 7.40 does not serve package; the refusal is for a caller outside the type system
      const refusal = () => integrationHeadersOf(client.getPackage(), 'create');
      // @ts-expect-error -- 7.40 does not serve domain; the refusal is for a caller outside the type system
      const absent = () => integrationHeadersOf(client.getDomain(), 'create');
      if (withRegistrations) {
        assertEqual(pair(), XML);
        assert.equal(refusal(), TEST_HEADERS);
        assert.equal(absent(), TEST_HEADERS);
      } else {
        assertThrows(pair, 'AdtClassLegacy.delete');
        assertThrows(refusal, 'AdtPackageLegacy.create');
        assertThrows(absent, 'AdtDomainAbsentLegacy.create');
      }
    },
  );
});

describe('the module registry of isolatedRegistry', () => {
  // The runner's preload (legacySetup) registers the legacy pairs in this
  // process's registry; a registry of isolatedRegistry starts without them,
  // as Jest's isolateModules did.
  it("holds none of the preload's registrations", () => {
    const XML = { accept: 'application/xml', contentType: 'application/xml' };
    const outside = new AdtClientLegacy(silentConnection().connection, logger);
    assertEqual(preloadedHeadersOf(outside.getClass(), 'delete'), XML);
    const { integrationHeadersOf, AdtClientLegacy: Client } = isolated(false);
    const inside = new Client(silentConnection().connection, logger);
    assertThrows(
      () => integrationHeadersOf(inside.getClass(), 'delete'),
      'AdtClassLegacy.delete',
    );
  });
});

describe('a legacy session through the seams', () => {
  it('builds the legacy client the harness built before, with the options given, and sends nothing', async () => {
    const { connection, makeAdtRequest } = silentConnection();
    const options = { contentTypes: new AdtContentTypesBase(false) };
    const { client } = await createTestAdtClient(
      connection,
      logger,
      options,
      legacyClientFactory,
    );
    assert.equal(Object.getPrototypeOf(client), AdtClientLegacy.prototype);
    assert.equal(
      (client as unknown as { contentTypes?: unknown }).contentTypes,
      options.contentTypes,
    );
    assertNotCalled(makeAdtRequest);
  });

  it('names the legacy HTTP wire for a legacy configuration, plain http otherwise', () => {
    assertEqual(
      legacyConnectionOptions(() => true),
      {
        onPremHttpTransport: 'legacy-http',
      },
    );
    assertEqual(
      legacyConnectionOptions(() => false),
      {
        onPremHttpTransport: 'http',
      },
    );
  });

  it('gives a legacy configuration the wire it had: legacy-http on premise over HTTP, rfc and cloud as they were', () => {
    // The harness's own config type: connection is adt-clients' devDependency.
    type TestConfig = Parameters<typeof connectionSpec>[0];
    const config: TestConfig = {
      url: 'https://seam.example',
      authType: 'basic',
    };
    const rfcConfig: TestConfig = {
      connectionType: 'rfc',
      authType: 'basic',
      ashost: 'seam-host',
      sysnr: '00',
      client: '100',
      language: 'EN',
    };
    const credential = {} as IAuthProvider;
    const { onPremHttpTransport } = legacyConnectionOptions(() => true);
    const base = { config, credential, logger, wireLogger: logger };
    assertEqual(
      connectionSpec(config, 'onprem', credential, logger, {
        onPremHttpTransport,
      }),
      {
        ...base,
        system: 'onprem',
        transport: 'legacy-http',
        agentOptions: any(Function),
      },
    );
    assertEqual(
      connectionSpec(rfcConfig, 'onprem', credential, logger, {
        onPremHttpTransport,
      }),
      {
        ...base,
        config: rfcConfig,
        system: 'onprem',
        transport: 'rfc',
      },
    );
    assertEqual(
      connectionSpec(config, 'cloud', credential, logger, {
        onPremHttpTransport,
      }),
      {
        ...base,
        system: 'cloud',
        transport: 'http',
        agentOptions: any(Function),
      },
    );
  });
});
