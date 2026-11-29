/**
 * The saved searches, as a member a caller can reach.
 *
 * `list()` resolves one of these itself when it is given no `configUri`, and
 * that resolution is opinionated in two ways a caller could not previously do
 * anything about: its answer never reaches their `analyse`, and on a system
 * holding several it throws with advice ("pass configUri explicitly") they had
 * no supported way to follow. This member is the way.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAdtError,
  ITransportSearchConfiguration,
} from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../../clients/AdtClient';
import { AdtRequest } from '../../../../core/transport/AdtRequest';
import { transportDocuments } from '../../../../core/transport/types';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../../helpers/assertions';
import { transportParsing } from '../../../helpers/transportParsing';

const CONFIGURATIONS =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<configurations:configurations xmlns:configurations="http://www.sap.com/adt/configurations">' +
  '<configuration:configuration createdBy="DEVELOPER" client="100" ' +
  'xmlns:configuration="http://www.sap.com/adt/configuration">' +
  '<atom:link href="/sap/bc/adt/cts/transportrequests/searchconfiguration/configurations/7E5B" ' +
  'etag="20260807095048" xmlns:atom="http://www.w3.org/2005/Atom"/>' +
  '</configuration:configuration>' +
  '</configurations:configurations>';

const connectionOver = (
  answer: (options: IAbapRequestOptions) => IAdtWireResponse | never,
) => {
  const calls: IAbapRequestOptions[] = [];
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      calls.push(options);
      return answer(options);
    },
  } as unknown as IAbapConnection;
  return { connection, calls };
};

const answering = (body: string, status = 200) =>
  ({
    data: body,
    status,
    statusText: 'OK',
    headers: {},
  }) as unknown as IAdtWireResponse;

/**
 * Through `client.getRequest()`, which is the only way a consumer has one.
 *
 * The member existed on `AdtRequest` before this test did, and was invisible
 * from outside: `getRequest()` answers `IRequestContract`, an intersection of
 * capability types, and the new member was in none of them. The call below
 * ran at runtime and failed to compile — `TS2339: Property
 * 'searchConfigurations' does not exist on type 'IRequestContract<…>'` — which
 * is what the documented example would have done in a consumer's editor.
 *
 * This test is therefore two checks in one: the call works, and this file
 * compiles. Drop `IAdtTransportSearchable` from the contract and `ts-jest`
 * fails the suite before a single assertion runs.
 */
describe('the contract a consumer actually holds', () => {
  it('reaches searchConfigurations through client.getRequest()', async () => {
    const { connection, calls } = connectionOver(() =>
      answering(CONFIGURATIONS),
    );

    const answer = await new AdtClient(connection)
      .getRequest(transportParsing)
      .searchConfigurations();

    if (!answer.ok) throw new Error('expected the configurations');
    const configurations = answer.getResult()
      .value as ITransportSearchConfiguration[];
    assertLength(configurations, 1);
    assert.equal(
      calls[0].url,
      '/sap/bc/adt/cts/transportrequests/searchconfiguration/configurations',
    );
  });
});

describe('AdtRequest.searchConfigurations', () => {
  it('asks the configurations endpoint once, with the type it answers', async () => {
    const { connection, calls } = connectionOver(() =>
      answering(CONFIGURATIONS),
    );

    const answer = await new AdtRequest(connection, {
      results: transportDocuments,
    }).searchConfigurations();

    assertLength(calls, 1);
    assert.equal(
      calls[0].url,
      '/sap/bc/adt/cts/transportrequests/searchconfiguration/configurations',
    );
    // Any other Accept answers 406, measured.
    assert.equal(
      calls[0].headers?.Accept,
      'application/vnd.sap.adt.configurations.v1+xml',
    );
    assert.equal(answer.ok, true);
  });

  it('answers the configurations, addressable as configUri', async () => {
    const { connection } = connectionOver(() => answering(CONFIGURATIONS));

    const answer = await new AdtRequest(connection, {
      results: transportParsing,
    }).searchConfigurations();
    if (!answer.ok) throw new Error('expected the configurations');
    const configurations = answer.getResult()
      .value as ITransportSearchConfiguration[];

    assertLength(configurations, 1);
    assert.equal(
      configurations[0].uri,
      '/sap/bc/adt/cts/transportrequests/searchconfiguration/configurations/7E5B',
    );
    assert.equal(configurations[0].etag, '20260807095048');
    assert.equal(configurations[0].attributes.client, '100');
  });

  it('the uri it answers is one list() takes, and costs one request there', async () => {
    // Matched on the path, not on a substring: the LIST url carries the
    // configuration's own uri in its query, percent-encoded, so
    // `includes('searchconfiguration')` answers true for both requests and
    // hands the tree parser a configurations document.
    const { connection, calls } = connectionOver((options) =>
      answering(
        options.url.startsWith(
          '/sap/bc/adt/cts/transportrequests/searchconfiguration',
        )
          ? CONFIGURATIONS
          : // A list naming the search it ran, as the recorded empty list
            // does; a bare `<tm:root/>` is refused by transportTree since
            // adt-strategies 0.28.0.
            '<tm:root xmlns:tm="http://www.sap.com/cts/adt/tm" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="SAPUSER01"/>',
      ),
    );
    const request = new AdtRequest(connection, { results: transportParsing });

    const answer = await request.searchConfigurations();
    if (!answer.ok) throw new Error('expected the configurations');
    const configurations = answer.getResult()
      .value as ITransportSearchConfiguration[];
    await request.list({ configUri: configurations[0].uri });

    // Two in total — the same two `list()` alone would have made, with the
    // first one now the caller's.
    assertLength(calls, 2);
    assertContains(calls[1].url, 'configUri=');
    assertContains(calls[1].url, '7E5B');
  });

  it("reads a refusal through the caller's analyse", async () => {
    const { connection } = connectionOver(() => {
      throw Object.assign(new Error('Request failed with status code 406'), {
        response: answering('<exc:exception/>', 406),
      });
    });

    const seen: unknown[] = [];
    const answer = await new AdtRequest(connection, {
      results: transportDocuments,
    }).searchConfigurations({
      analyse: (verdict, wire) => {
        seen.push(wire?.status);
        return verdict === ADT_NO_FAILURE
          ? ADT_NO_FAILURE
          : ({
              ...(verdict as IAdtError),
              message: 'the configurations endpoint refused',
            } as IAdtError);
      },
    });

    // The strategy saw the real answer, not a synthesised one.
    assertEqual(seen, [406]);
    if (answer.ok) throw new Error('expected a refusal');
    assert.equal(
      answer.getError().message,
      'the configurations endpoint refused',
    );
  });

  it('answers the configurations document as it arrived by default', async () => {
    const { connection } = connectionOver(() => answering(CONFIGURATIONS));

    const answer = await new AdtRequest(connection, {
      results: transportDocuments,
    }).searchConfigurations();

    if (!answer.ok) throw new Error('expected the document');
    assert.equal(answer.getResult().value, CONFIGURATIONS);
  });

  it('reads the answer the caller injected, where one was injected', async () => {
    const { connection } = connectionOver(() => answering(CONFIGURATIONS));

    const answer = await new AdtRequest(connection, {
      results: {
        ...transportDocuments,
        searchConfigurations: (wire) =>
          `document of ${String(wire.data).length} bytes`,
      },
    }).searchConfigurations();

    if (!answer.ok) throw new Error('expected the injected reading');
    assert.equal(
      answer.getResult().value,
      `document of ${CONFIGURATIONS.length} bytes`,
    );
  });
});
