import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import { feedEntries } from '@mcp-abap-adt/adt-strategies';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  FeedRepository,
  feedDocuments,
} from '../../../runtime/feeds/FeedRepository';
import {
  assertCalledTimes,
  assertCalledWith,
  assertEqual,
  assertLength,
  assertMatch,
  assertNotCalled,
  assertRejects,
  objectContaining,
} from '../../helpers/assertions';
import { expectResult } from '../../helpers/contract';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

/**
 * A repository that reads its feeds into entries. The Atom readings moved to
 * `@mcp-abap-adt/adt-strategies` (`feedReadings.test.ts` holds their cases);
 * imported from its source until the package index exports them.
 */
const reading = { ...feedDocuments, entries: feedEntries };

const MOCK_ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>entry1</id>
    <title>Test Entry</title>
    <updated>2026-04-10T10:00:00Z</updated>
    <link href="/sap/bc/adt/runtime/dumps/DUMP1"/>
    <content>Some content</content>
    <author><name>TESTUSER</name></author>
    <category term="dump"/>
  </entry>
</feed>`;

describe('FeedRepository', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;
  }

  function createLogger() {
    return {
      debug: mockFn(),
      info: mockFn(),
      warn: mockFn(),
      error: mockFn(),
    } as any;
  }

  it('list() delegates to /sap/bc/adt/feeds', async () => {
    const connection = createConnectionMock();
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    await repo.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/feeds',
        method: 'GET',
      }),
    );
  });

  it('variants() delegates to /sap/bc/adt/feeds/variants with the category', async () => {
    const connection = createConnectionMock();
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    await repo.variants('dumps');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/feeds/variants?category=dumps',
        method: 'GET',
      }),
    );
  });

  it('variants() refuses without a category rather than sending a request the server rejects', async () => {
    const connection = createConnectionMock();
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    // The endpoint answers 400 ExceptionParameterNotFound without one, so there
    // is nothing to gain by asking.
    // The compiler rejects this since interfaces 26.0.0; JavaScript callers
    // reach it, so it throws rather than sending a request the server refuses.
    await assertRejects(
      // @ts-expect-error variants() requires a category — the endpoint does
      repo.variants(),
      /requires a category/i,
    );
    assertNotCalled(connection.makeAdtRequest);
  });

  it('answers every feed as the document it arrived as by default', async () => {
    const connection = createConnectionMock();
    resolves(connection.makeAdtRequest as Mock<(...args: any[]) => any>, {
      status: 200,
      data: MOCK_ATOM,
    });
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    assert.equal(expectResult(await repo.list(), 'feeds'), MOCK_ATOM);
    assert.equal(
      expectResult(await repo.variants('dumps'), 'variants'),
      MOCK_ATOM,
    );
    assert.equal(expectResult(await repo.dumps(), 'dumps'), MOCK_ATOM);
    assert.equal(
      expectResult(await repo.systemMessages(), 'messages'),
      MOCK_ATOM,
    );
    assert.equal(expectResult(await repo.gatewayErrors(), 'errors'), MOCK_ATOM);
    assert.equal(
      expectResult(await repo.gatewayErrorDetail('/x'), 'detail'),
      MOCK_ATOM,
    );
    assert.equal(expectResult(await repo.byUrl('/x'), 'byUrl'), MOCK_ATOM);
  });

  it("passes the caller's analyse through on every member", async () => {
    const connection = createConnectionMock();
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });
    const refuse = {
      analyse: () => ({ origin: 'refusal' as const, message: 'no' }),
    };

    const answers = [
      await repo.list(refuse),
      await repo.variants('dumps', refuse),
      await repo.dumps(refuse),
      await repo.systemMessages(refuse),
      await repo.gatewayErrors(refuse),
      await repo.gatewayErrorDetail('/x', refuse),
      await repo.byUrl('/x', refuse),
    ];
    assert.equal(
      answers.every((a) => !a.ok),
      true,
    );
    assertCalledTimes(connection.makeAdtRequest, 7);
  });

  it('byUrl() answers entries when constructed with feedEntries', async () => {
    const connection = createConnectionMock();
    resolves(connection.makeAdtRequest as Mock<(...args: any[]) => any>, {
      status: 200,
      data: MOCK_ATOM,
    });
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: reading,
    });

    const entries = expectResult(
      await repo.byUrl('/sap/bc/adt/runtime/dumps'),
      'feed entries',
    );

    assertLength(entries, 1);
    assertEqual(entries[0], {
      id: 'entry1',
      title: 'Test Entry',
      updated: '2026-04-10T10:00:00Z',
      link: '/sap/bc/adt/runtime/dumps/DUMP1',
      content: 'Some content',
      author: 'TESTUSER',
      category: 'dump',
    });
  });

  it('byUrl() returns empty array when feed has no entries', async () => {
    const connection = createConnectionMock();
    resolves(connection.makeAdtRequest as Mock<(...args: any[]) => any>, {
      status: 200,
      data: '<feed xmlns="http://www.w3.org/2005/Atom"></feed>',
    });
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: reading,
    });

    const entries = expectResult(
      await repo.byUrl('/sap/bc/adt/runtime/dumps'),
      'an empty feed',
    );

    // An empty feed is an answer, not a failure.
    assertEqual(entries, []);
  });

  it('dumps() fetches from /sap/bc/adt/runtime/dumps', async () => {
    const connection = createConnectionMock();
    resolves(connection.makeAdtRequest as Mock<(...args: any[]) => any>, {
      status: 200,
      data: MOCK_ATOM,
    });
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    await repo.dumps();

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assert.equal(call.url, '/sap/bc/adt/runtime/dumps');
  });

  it('byUrl() passes query options to fetchFeed', async () => {
    const connection = createConnectionMock();
    resolves(connection.makeAdtRequest as Mock<(...args: any[]) => any>, {
      status: 200,
      data: MOCK_ATOM,
    });
    const repo = new FeedRepository(connection, {
      logger: createLogger(),
      results: feedDocuments,
    });

    await repo.byUrl('/sap/bc/adt/runtime/dumps', {
      maxResults: 5,
      user: 'ADMIN',
    });

    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    assertMatch(call.url, /%24top=5|\$top=5/);
    assertMatch(call.url, /%24query|\$query/);
  });
});
