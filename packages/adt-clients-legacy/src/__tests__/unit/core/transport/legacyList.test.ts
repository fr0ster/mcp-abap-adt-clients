/**
 * The legacy handler must use the legacy path.
 *
 * It inherited list() and therefore called /sap/bc/adt/cts on systems that do
 * not have it, while listTransportsLegacy() — written for exactly this — was
 * never called from anywhere.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type ResultValuesOf,
  transportDocuments,
} from '@mcp-abap-adt/adt-clients';
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  assertEqual,
  assertLength,
  assertMatch,
} from '../../../../../../adt-clients/src/__tests__/helpers/assertions';
import {
  expectFailure,
  expectResult,
} from '../../../../../../adt-clients/src/__tests__/helpers/contract';
import { each } from '../../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { transportParsing } from '../../../../../../adt-clients/src/__tests__/helpers/transportParsing';
import { AdtRequestLegacy } from '../../../../core/transport/AdtRequestLegacy';

const recordingConnection = () => {
  const calls: IAbapRequestOptions[] = [];
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      calls.push(options);
      return {
        // The empty list 7.40 SP04 answered (the 2026-10-23 probe over RFC,
        // 319 bytes): a root naming whose list it is. A bare `<tm:root/>` is
        // refused by transportTree since adt-strategies 0.28.0.
        data: '<?xml version="1.0" encoding="utf-8"?><tm:root adtcore:name="SAPUSER01" adtcore:type="" adtcore:changedAt="2026-10-23T15:31:49Z" adtcore:createdAt="2026-10-23T15:31:49Z" adtcore:changedBy="SAPUSER01" adtcore:createdBy="SAPUSER01" xmlns:tm="http://www.sap.com/cts/adt/tm" xmlns:adtcore="http://www.sap.com/adt/core"/>',
        status: 200,
        statusText: 'OK',
        headers: {},
      } as unknown as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { connection, calls };
};

describe('legacy transport list', () => {
  it('calls the legacy CTS path, not the ADT one', async () => {
    const { connection, calls } = recordingConnection();

    const tree = expectResult(
      await new AdtRequestLegacy(connection, {
        results: transportParsing,
      }).list(),
      'legacy list',
    );

    assertLength(calls, 1);
    assert.equal(calls[0].url, '/sap/bc/cts/transportrequests');
    // An empty list is an answer.
    assertEqual(tree.requests, []);
  });

  it('refuses configUri instead of silently ignoring it', async () => {
    const { connection, calls } = recordingConnection();

    const failure = expectFailure(
      await new AdtRequestLegacy(connection, {
        results: transportDocuments,
      }).list({ configUri: '/x' }),
      'legacy list with configUri',
    );

    assertMatch(
      failure.message,
      /not supported on a legacy system \(7\.40 SP04\)/,
    );
    assertLength(calls, 0);
  });

  /**
   * The root `list` takes the query by user since adt-clients 45.5.3, and
   * the legacy override accepts every argument the root accepts
   * (`typechecks/exact/legacyOverrides.ts`). The legacy endpoint reads no
   * query: the query is refused, not sent and not ignored.
   */
  it('refuses the query by user instead of silently ignoring it', async () => {
    const { connection, calls } = recordingConnection();

    const failure = expectFailure(
      await new AdtRequestLegacy(connection, {
        results: transportDocuments,
      }).list({ user: 'DEVELOPER', requestStatus: ['D'] }),
      'legacy list with a user query',
    );

    assertMatch(
      failure.message,
      /^user is not supported on a legacy system \(7\.40 SP04\)/,
    );
    assertLength(calls, 0);
  });

  it('takes no query field beside a configUri, in the type', () => {
    const { connection } = recordingConnection();
    const request = new AdtRequestLegacy(connection, {
      results: transportDocuments,
    });
    // Not fresh literals, so no excess-property check reaches them.
    const targets = { configUri: '/c', targets: true as const };
    const released = { configUri: '/c', releasedFromDate: '20261101' };
    const queryAlone = { releasedToDate: '20261118' };
    const refused = [
      // @ts-expect-error -- targets beside configUri
      () => request.list(targets),
      // @ts-expect-error -- releasedFromDate beside configUri
      () => request.list(released),
      // @ts-expect-error -- a query field without the query's user
      () => request.list(queryAlone),
    ];
    assertLength(refused, 3);
  });
});

describe('legacy transport update/delete', () => {
  it('refuses update() instead of inheriting the modern endpoint (zero requests)', async () => {
    const { connection, calls } = recordingConnection();

    const request = new AdtRequestLegacy(connection, {
      results: transportDocuments,
    });
    const failure = expectFailure(
      // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
      await request.updateMetadata(),
      'legacy update',
    );

    assertMatch(
      failure.message,
      /not supported on a legacy system \(7\.40 SP04\)/,
    );
    assertLength(calls, 0);
  });

  it('refuses delete() instead of inheriting the modern endpoint (zero requests)', async () => {
    const { connection, calls } = recordingConnection();

    const request = new AdtRequestLegacy(connection, {
      results: transportDocuments,
    });
    const failure = expectFailure(
      // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
      await request.delete(),
      'legacy delete',
    );

    assertMatch(
      failure.message,
      /not supported on a legacy system \(7\.40 SP04\)/,
    );
    assertLength(calls, 0);
  });
});

describe('legacy transport members', () => {
  const cfg = { transportNumber: 'GUARD_REQUEST' };
  const entry = { type: 'PROG', name: 'ZGUARD', position: '1' };
  const headers = { headers: {} as IAdtHeaders };
  type Handler = AdtRequestLegacy;
  const refused: [string, (h: Handler) => Promise<unknown>][] = [
    // @ts-expect-error -- 7.40 does not serve request.searchConfigurations; the refusal is for a caller outside the type system
    ['searchConfigurations', (h) => h.searchConfigurations()],
    // @ts-expect-error -- 7.40 does not serve request.deletionCheck; the refusal is for a caller outside the type system
    ['checkDeletion', (h) => h.checkDeletion(cfg, headers)],
    // @ts-expect-error -- 7.40 does not serve request.readObjects; the refusal is for a caller outside the type system
    ['readObjects', (h) => h.readObjects('GUARD_REQUEST')],
    // @ts-expect-error -- 7.40 does not serve request.readActionLog; the refusal is for a caller outside the type system
    ['readActionLog', (h) => h.readActionLog('GUARD_REQUEST')],
    // @ts-expect-error -- 7.40 does not serve request.addObject; the refusal is for a caller outside the type system
    ['addObject', (h) => h.addObject('GUARD_REQUEST', entry, headers)],
    // @ts-expect-error -- 7.40 does not serve request.removeObject; the refusal is for a caller outside the type system
    ['removeObject', (h) => h.removeObject('GUARD_REQUEST', entry, headers)],
    [
      'moveObjects',
      // @ts-expect-error -- 7.40 does not serve request.moveObjects; the refusal is for a caller outside the type system
      (h) => h.moveObjects('GUARD_TASK', 'GUARD_REQUEST', [entry], headers),
    ],
    // @ts-expect-error -- 7.40 does not serve request.sortAndCompress; the refusal is for a caller outside the type system
    ['sortAndCompress', (h) => h.sortAndCompress('GUARD_TASK')],
    [
      'createTask',
      // @ts-expect-error -- 7.40 does not serve request.createTask; the refusal is for a caller outside the type system
      (h) => h.createTask('GUARD_REQUEST', { ...headers, targetUser: 'GUARD' }),
    ],
    [
      'changeTaskType',
      // @ts-expect-error -- 7.40 does not serve request.changeTaskType; the refusal is for a caller outside the type system
      (h) => h.changeTaskType('GUARD_TASK', 'Unclassified' as never, headers),
    ],
    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    ['create', (h) => h.create()],
    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    ['updateMetadata', (h) => h.updateMetadata()],
    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    ['delete', (h) => h.delete()],
  ];

  each(it, refused)('%s refuses without a request', async (_member, call) => {
    const { connection, calls } = recordingConnection();

    const failure = expectFailure(
      (await call(
        new AdtRequestLegacy(connection, { results: transportDocuments }),
      )) as Parameters<typeof expectFailure>[0],
      'legacy transport member',
    );

    assertMatch(
      failure.message,
      /not supported on a legacy system \(7\.40 SP04\)/,
    );
    assertLength(calls, 0);
  });

  it('list and readMetadata send one GET to the legacy collection', async () => {
    for (const call of [
      (h: AdtRequestLegacy<ResultValuesOf<typeof transportParsing>>) =>
        h.list(),
      (h: AdtRequestLegacy<ResultValuesOf<typeof transportParsing>>) =>
        h.readMetadata(cfg),
    ]) {
      const { connection, calls } = recordingConnection();
      await call(
        new AdtRequestLegacy(connection, { results: transportParsing }),
      );
      assertLength(calls, 1);
      assert.equal(calls[0].method, 'GET');
      assert.equal(calls[0].url, '/sap/bc/cts/transportrequests');
    }
  });
});
