/**
 * `search` is one member over one endpoint, and the reading is the caller's.
 *
 * The old shape had two members over `/repository/informationsystem/search` —
 * `searchObjects` handing back the envelope and `search` handing back the hits
 * — and then `search` itself took a `parse` argument. "How far the answer was
 * parsed" was therefore a property of which method you called and what you
 * passed it, rather than of the implementation you were handed.
 *
 * 31.0.0 removed both. The reading is injected once, when the implementation is
 * built, and these cases assert the two things a consumer moving off the old
 * shape depends on:
 *
 * - an injected reading is handed the **raw body**, untouched, not a
 *   re-serialised parse;
 * - the same request goes out either way, so the reading changes what comes
 *   back and nothing else.
 *
 * The second is the one worth a test. A reading that quietly issued a different
 * request would still return the caller's type and still compile.
 */

import assert from 'node:assert/strict';
// The source path, not the package: the reading is new (the tests' readings) and
// the package's built entry point does not carry it until it is released.
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import {
  assertEqual,
  assertLength,
  objectContaining,
} from '../../helpers/assertions';
import { expectResult } from '../../helpers/contract';
import { mockFn } from '../../helpers/mockFn';
import { utilSearchHits } from '../../helpers/readings';

const SEARCH_XML =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">' +
  '<adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_a" ' +
  'adtcore:type="CLAS/OC" adtcore:name="ZCL_A"/>' +
  '</adtcore:objectReferences>';

interface Sent {
  url: string;
  method: string;
}

function createConnection() {
  const sent: Sent[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: { url: string; method: string }) => {
      sent.push({ url: String(request.url), method: String(request.method) });
      return { status: 200, statusText: 'OK', data: SEARCH_XML, headers: {} };
    }),
  } as unknown as IAbapConnection;
  return { connection, sent };
}

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

describe('AdtUtils.search — one endpoint, the reading injected once', () => {
  it('hands an injected reading the raw body, and answers what it returned', async () => {
    const { connection } = createConnection();

    const seen: unknown[] = [];
    const utils = new AdtUtils(connection, {
      logger,
      results: {
        ...utilDocuments,
        search: (answer) => {
          seen.push(answer.data);
          return { length: String(answer.data).length };
        },
      },
    });

    const value = expectResult(
      await utils.search({ query: 'ZCL_*' }),
      'search',
    );

    // Untouched: the document the server sent, not a parse of it re-emitted.
    assertEqual(seen, [SEARCH_XML]);
    assertEqual(value, { length: SEARCH_XML.length });
  });

  it('issues the same request whichever reading it was built with', async () => {
    const injected = createConnection();
    await new AdtUtils(injected.connection, {
      logger,
      results: {
        ...utilDocuments,
        search: (answer) => String(answer.data),
      },
    }).search({ query: 'ZCL_*' });

    const shipped = createConnection();
    await new AdtUtils(shipped.connection, {
      logger,
      results: utilDocuments,
    }).search({
      query: 'ZCL_*',
    });

    assertLength(injected.sent, 1);
    // The reading is about the answer. If these ever diverge, it has become a
    // second capability wearing one name.
    assertEqual(injected.sent, shipped.sent);
  });

  it('the shipped reading answers the document as it came', async () => {
    const { connection } = createConnection();

    const value = expectResult(
      await new AdtUtils(connection, { logger, results: utilDocuments }).search(
        {
          query: 'ZCL_*',
        },
      ),
      'search',
    );

    // The hits used to be the default. They are a strategy (the tests' readings)
    // now, asked for by name — the case below.
    assert.equal(value, SEARCH_XML);
  });

  it('answers the hits when utilSearchHits is the reading', async () => {
    const { connection } = createConnection();

    const hits = expectResult(
      await new AdtUtils(connection, {
        logger,
        results: {
          ...utilDocuments,
          search: utilSearchHits,
        },
      }).search({ query: 'ZCL_*' }),
      'search',
    );

    assertEqual(hits, [objectContaining({ name: 'ZCL_A', type: 'CLAS/OC' })]);
  });
});
