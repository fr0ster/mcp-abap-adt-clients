import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  compareRecordedAt,
  profilerHitList,
  profilerTraceEntries,
} from '@mcp-abap-adt/adt-strategies';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  Profiler,
  profilerDocuments,
} from '../../../runtime/traces/ProfilerDomain';
import {
  assertCalledWith,
  assertContains,
  assertEqual,
  assertMatchObject,
  assertRejects,
  assertThrows,
  objectContaining,
  stringContaining,
} from '../../helpers/assertions';
import { expectResult } from '../../helpers/contract';
import { mockFn, resolves } from '../../helpers/mockFn';

/** A profiler that reads its feed into entries — the reading a caller passes. */
const parsing = { ...profilerDocuments, list: profilerTraceEntries };

describe('Profiler', () => {
  // Real documents rather than empty bodies, so these cases test the
  // delegation — which URL, which options — and not what the mapping makes of
  // nothing. The parsers do not refuse an empty body; an earlier version of
  // this comment said they did, and stopped being true when that validation was
  // removed.
  const FEED = `<?xml version="1.0"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom"><atom:title>Traces</atom:title></atom:feed>`;
  const HITLIST = `<?xml version="1.0"?><trc:hitlist xmlns:trc="x"/>`;
  const STATEMENTS = `<?xml version="1.0"?><trc:statements xmlns:trc="x"/>`;
  const DB_ACCESSES = `<?xml version="1.0"?><trc:dbAccesses xmlns:trc="x"/>`;

  function createConnectionMock() {
    return {
      makeAdtRequest: mockFn(async (request: any) => {
        const url = String(request?.url ?? '');
        if (url.includes('/hitlist')) {
          return { status: 200, data: HITLIST, headers: {} };
        }
        if (url.includes('/statements')) {
          return { status: 200, data: STATEMENTS, headers: {} };
        }
        if (url.includes('/dbAccesses')) {
          return { status: 200, data: DB_ACCESSES, headers: {} };
        }
        return { status: 200, data: FEED, headers: {} };
      }),
    } as unknown as IAbapConnection;
  }

  function createLogger() {
    return {
      log: mockFn(),
      error: mockFn(),
      warn: mockFn(),
      debug: mockFn(),
    } as any;
  }

  it('list() gives a caller what latestTraceId() used to, and no less', async () => {
    // `latestTraceId()` is gone: it sat on this class where nobody holding
    // `IProfiler` could reach it. A consumer picks the newest from `list()`
    // with `compareRecordedAt` — the offsets are the point, since 09:00Z is
    // later than 10:00+02:00 and sorts lower as text.
    // Complete entries: since adt-strategies 0.29.0 the reading throws on one
    // that lacks a field its type requires.
    const extended =
      '<trc:extendedData><trc:host>h</trc:host><trc:size>1</trc:size>' +
      '<trc:runtime>1</trc:runtime><trc:runtimeABAP>1</trc:runtimeABAP>' +
      '<trc:runtimeSystem>0</trc:runtimeSystem><trc:runtimeDatabase>0</trc:runtimeDatabase>' +
      '<trc:expiration>2026-09-24T06:09:50Z</trc:expiration><trc:system>ABC</trc:system>' +
      '<trc:client>100</trc:client><trc:user>SOMEONE</trc:user>' +
      '<trc:isAggregated>false</trc:isAggregated><trc:objectName>ZX</trc:objectName>' +
      '<trc:state value="R" text="Finished"/><trc:amdpFileSize>0</trc:amdpFileSize>' +
      '</trc:extendedData>';
    const feed = `<?xml version="1.0"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom" xmlns:trc="x">
      <atom:entry><atom:id>/sap/bc/adt/runtime/traces/abaptraces/AAAAAAAAAAAAAAAAAAAA</atom:id><atom:published>2026-08-28T10:00:00+02:00</atom:published>${extended}</atom:entry>
      <atom:entry><atom:id>/sap/bc/adt/runtime/traces/abaptraces/BBBBBBBBBBBBBBBBBBBB</atom:id><atom:published>2026-08-28T09:00:00Z</atom:published>${extended}</atom:entry>
    </atom:feed>`;
    const connection = {
      makeAdtRequest: resolves(mockFn(), {
        status: 200,
        data: feed,
        headers: {},
      }),
    } as unknown as IAbapConnection;

    const entries = expectResult(
      await new Profiler(connection, {
        logger: createLogger(),
        results: parsing,
      }).list(),
      'entries',
    );
    // Exactly the snippet the CHANGELOG and the reference publish, guard and
    // all — so the documented migration is what is under test here.
    const newest = entries.length
      ? entries.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b))
      : undefined;
    assert.equal(newest?.id, 'BBBBBBBBBBBBBBBBBBBB');
  });

  it('the migration answers undefined on an empty feed, as latestTraceId() did', async () => {
    // The reason the snippet carries a guard. `latestTraceId()` returned
    // `undefined` when nothing had been profiled yet, and an empty feed is a
    // normal state, not an error — while `reduce` with no initial value throws
    // `TypeError` on `[]`. A migration that turns "nothing yet" into a crash is
    // not the same method by another name.
    const connection = {
      makeAdtRequest: resolves(mockFn(), {
        status: 200,
        data: '<?xml version="1.0"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom"/>',
        headers: {},
      }),
    } as unknown as IAbapConnection;

    const entries = expectResult(
      await new Profiler(connection, {
        logger: createLogger(),
        results: parsing,
      }).list(),
      'entries',
    );
    assertEqual(entries, []);

    const newest = entries.length
      ? entries.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b))
      : undefined;
    assert.equal(newest, undefined);

    // And the unguarded form is why the guard is published: this is what a
    // reader who copies `reduce` alone would get.
    assertThrows(
      () => entries.reduce((a, b) => (compareRecordedAt(a, b) > 0 ? a : b)),
      TypeError,
    );
  });

  it('answers the feed as it came unless a reading is given', async () => {
    const connection = createConnectionMock();
    const answer = await new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    }).list();
    assert.equal(expectResult(answer, 'list'), FEED);
  });

  it('read() answers each view through its own strategy', async () => {
    const connection = createConnectionMock();
    const raw = await new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    }).read('T1', 'hitlist', {});
    assert.equal(expectResult(raw, 'hitlist'), HITLIST);

    const parsed = await new Profiler(connection, {
      logger: createLogger(),
      results: {
        ...profilerDocuments,
        hitlist: profilerHitList,
      },
    }).read('T1', 'hitlist', {});
    assertEqual(expectResult(parsed, 'hitlist'), { entries: [] });
  });

  it("passes the caller's analyse through, so the verdict is theirs", async () => {
    const connection = createConnectionMock();
    const answer = await new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    }).delete('T1', {
      analyse: () => ({ origin: 'refusal', message: 'not wanted' }),
    });
    assert.equal(answer.ok, false);
    if (!answer.ok) assert.equal(answer.getError().message, 'not wanted');
  });

  it('delete() sends DELETE to the trace itself', async () => {
    const connection = createConnectionMock();
    const profiler = new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    });

    await profiler.delete('T1');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/T1',
        method: 'DELETE',
      }),
    );
  });

  it('delete() takes a full URI as well as an id', async () => {
    // `list()` hands back a `uri`, so a caller should be able to pass it
    // straight back without unpicking it first.
    const connection = createConnectionMock();
    await new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    }).delete('/sap/bc/adt/runtime/traces/abaptraces/ABCDEF0123456789ABCD');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces/ABCDEF0123456789ABCD',
        method: 'DELETE',
      }),
    );
  });

  it('list() delegates to /sap/bc/adt/runtime/traces/abaptraces', async () => {
    const connection = createConnectionMock();
    const profiler = new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    });

    await profiler.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/traces/abaptraces',
        method: 'GET',
      }),
    );
  });

  it('read() sends the view the caller asked for, not a fixed one', async () => {
    const connection = createConnectionMock();
    const profiler = new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    });

    await profiler.read('T1', 'statements', { withDetails: true });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: stringContaining(
          '/sap/bc/adt/runtime/traces/abaptraces/T1/statements',
        ),
        method: 'GET',
      }),
    );
  });

  it('read() refuses a view this family does not have', async () => {
    const connection = createConnectionMock();
    const profiler = new Profiler(connection, {
      logger: createLogger(),
      results: profilerDocuments,
    });

    // The compiler rejects this; JavaScript callers reach it, so it throws
    // rather than silently requesting a URL that cannot answer.
    await assertRejects(
      // @ts-expect-error 'callGraph' is not a view of this family
      profiler.read('T1', 'callGraph'),
      /Unknown trace view/,
    );
  });

  it('buildParametersXml() returns XML string with default parameters', () => {
    const profiler = new Profiler({} as unknown as IAbapConnection, {
      logger: {
        log: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as any,
      results: profilerDocuments,
    });

    const xml = profiler.buildParametersXml();

    assert.equal(typeof xml, 'string');
    assertContains(xml, '<?xml version="1.0"');
    assertContains(xml, 'trc:parameters');
  });

  it('getDefaultParameters() returns a copy of default profiler parameters', () => {
    const profiler = new Profiler({} as unknown as IAbapConnection, {
      logger: {
        log: mockFn(),
        error: mockFn(),
        warn: mockFn(),
        debug: mockFn(),
      } as any,
      results: profilerDocuments,
    });

    const defaults = profiler.getDefaultParameters();

    assertMatchObject(defaults, {
      allProceduralUnits: true,
      sqlTrace: true,
      allDbEvents: true,
      amdpTrace: true,
    });
    // Must be a copy, not the same reference
    assert.notEqual(defaults, profiler.getDefaultParameters());
  });
});
