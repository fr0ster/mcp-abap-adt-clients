import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  MemorySnapshots,
  memorySnapshotsDocuments,
} from '../../../runtime/memory/MemorySnapshots';
import {
  assertCalledWith,
  assertContains,
  objectContaining,
  stringContaining,
} from '../../helpers/assertions';
import { mockFn, rejects, resolves } from '../../helpers/mockFn';

describe('MemorySnapshots', () => {
  function createConnectionMock() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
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

  it('list() delegates to /sap/bc/adt/runtime/memory/snapshots without params', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.list();

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/memory/snapshots',
        method: 'GET',
      }),
    );
  });

  it('list() includes user and originalUser as query params when provided', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.list({ user: 'DEVELOPER', originalUser: 'ORIG_USER' });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: stringContaining('user=DEVELOPER'),
        method: 'GET',
      }),
    );
  });

  it('getById() delegates to /sap/bc/adt/runtime/memory/snapshots/snap123', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.getById('snap123');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/memory/snapshots/snap123',
        method: 'GET',
      }),
    );
  });

  it('getOverview() delegates to /sap/bc/adt/runtime/memory/snapshots/{id}/overview', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.getOverview('snap123');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/memory/snapshots/snap123/overview',
        method: 'GET',
      }),
    );
  });

  it('getRankingList() delegates to /sap/bc/adt/runtime/memory/snapshots/{id}/rankinglist', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.getRankingList('snap123', { maxNumberOfObjects: 5 });

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: '/sap/bc/adt/runtime/memory/snapshots/snap123/rankinglist?maxNumberOfObjects=5',
        method: 'GET',
      }),
    );
  });

  it('getDeltaOverview() delegates to /sap/bc/adt/runtime/memory/snapdelta/overview', async () => {
    const connection = createConnectionMock();
    const snapshots = new MemorySnapshots(connection, {
      logger: createLogger(),
      results: memorySnapshotsDocuments,
    });

    await snapshots.getDeltaOverview('SNAP1', 'SNAP2');

    assertCalledWith(
      connection.makeAdtRequest,
      objectContaining({
        url: stringContaining('/sap/bc/adt/runtime/memory/snapdelta/overview'),
        method: 'GET',
      }),
    );
  });

  it('a snapshot that does not exist comes back as a failure carrying the answer', async () => {
    const connection = {
      makeAdtRequest: rejects(
        mockFn(),
        Object.assign(new Error('Request failed with status code 404'), {
          response: {
            status: 404,
            headers: {},
            data: '<exc:exception><type id="ExceptionMemoryAnalysisNotFound"/></exc:exception>',
          },
        }),
      ),
    } as unknown as IAbapConnection;
    const answer = await new MemorySnapshots(connection, {
      results: memorySnapshotsDocuments,
    }).getById('MISSING');
    assert.equal(answer.ok, false);
    if (!answer.ok) {
      assertContains(
        String(answer.getError().response?.data),
        'ExceptionMemoryAnalysisNotFound',
      );
    }
  });

  it('answers the document as it arrived by default', async () => {
    const connection = {
      makeAdtRequest: resolves(mockFn(), {
        status: 200,
        headers: {},
        data: '<mi:overview/>',
      }),
    } as unknown as IAbapConnection;
    const answer = await new MemorySnapshots(connection, {
      results: memorySnapshotsDocuments,
    }).getOverview('S');
    assert.equal(answer.ok && answer.getResult().value, '<mi:overview/>');
  });
});
