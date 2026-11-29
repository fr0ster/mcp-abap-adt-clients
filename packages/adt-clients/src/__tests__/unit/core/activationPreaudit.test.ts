/**
 * `preauditRequested` on every single-object activation (fr0ster/mcp-abap-adt#351): absent, a
 * member sends `true`, the value it sent before the option existed; given, it
 * sends what it was given.
 *
 * The members are taken from the ADT type tables of
 * `@mcp-abap-adt/interfaces-adt`: every API that a table serves `activate` on,
 * on premise or on the cloud (`activatingApis.ts`). A new API with `activate`
 * is a row here at once, and fails until the manifest can drive it.
 */
import { describe, it } from 'node:test';
import { headersOf } from '../../helpers/adtHeaders';
import { assertCompare, assertEqual } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { recordingClient } from '../capabilities/behaviourGuard';
import {
  ACTIVATING_APIS,
  type ActivatingApi,
  activatingHandler,
  TABLE_ACTIVATING_APIS,
} from './activatingApis';

const ACTIVATION = '/sap/bc/adt/activation?method=activate&preauditRequested=';

async function sentBy(
  api: ActivatingApi,
  preauditRequested: boolean | undefined,
): Promise<string[]> {
  const { handler, config, calls } = activatingHandler(api);
  const headers = headersOf(handler, 'activate', config);
  await handler.activate(
    config,
    preauditRequested === undefined
      ? { headers }
      : { headers, preauditRequested },
  );
  return calls
    .filter((c) => c.method === 'POST' && c.url.startsWith(ACTIVATION))
    .map((c) => c.url);
}

describe('preauditRequested on every single-object activation', () => {
  it('finds the activating APIs of the type tables', () => {
    assertCompare(TABLE_ACTIVATING_APIS.length, '>=', 30);
    assertEqual(ACTIVATING_APIS, TABLE_ACTIVATING_APIS);
  });

  each(it, ACTIVATING_APIS)('%s sends true when not asked', async (api) => {
    assertEqual(await sentBy(api, undefined), [`${ACTIVATION}true`]);
  });

  each(it, ACTIVATING_APIS)('%s sends false when asked', async (api) => {
    assertEqual(await sentBy(api, false), [`${ACTIVATION}false`]);
  });

  each(it, ACTIVATING_APIS)('%s sends true when asked', async (api) => {
    assertEqual(await sentBy(api, true), [`${ACTIVATION}true`]);
  });

  each(it, [
    [undefined, 'true'],
    [false, 'false'],
  ])(
    'class.activateTestClasses with preauditRequested %s sends %s',
    async (preauditRequested, sent) => {
      const { client, calls } = recordingClient();
      await client
        .getClass()
        .activateTestClasses(
          { className: 'ZCL_GUARD', testClassName: 'LTCL_GUARD' },
          preauditRequested === undefined ? {} : { preauditRequested },
        );
      assertEqual(
        calls.map((c) => c.url),
        [`${ACTIVATION}${sent}`],
      );
    },
  );
});
