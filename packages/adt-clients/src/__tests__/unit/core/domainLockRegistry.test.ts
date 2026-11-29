/**
 * Unit tests for AdtDomain ↔ LockRegistry wiring.
 *
 * A fake IAbapConnection is used only to inject the lock handle and to force
 * failure paths deterministically (a busy-context unlock cannot be reproduced
 * on a live system on demand). All object parameters (domain name, package)
 * come from test-config.yaml via TestConfigResolver — never hardcoded.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtDomain } from '../../../core/domain/AdtDomain';
import { domainDocuments } from '../../../core/domain/types';
import { LockRegistry } from '../../../core/shared/LockRegistry';
import { assertContains, assertEqual } from '../../helpers/assertions';
import { expectFailure, expectResult } from '../../helpers/contract';
import { mockFn } from '../../helpers/mockFn';
import { TestConfigResolver } from '../../helpers/TestConfigResolver';
import { createTestsLogger } from '../../helpers/testLogger';
import {
  logTestEnd,
  logTestStart,
  logTestSuccess,
} from '../../helpers/testProgressLogger';

const testsLogger: ILogger = createTestsLogger();

const LOCK_XML =
  '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>HANDLE123</LOCK_HANDLE></DATA></asx:values></asx:abap>';

/** Fake connection: answers LOCK with a handle, everything else with 200/empty. */
function fakeConnection(): { conn: IAbapConnection; calls: any[] } {
  const calls: any[] = [];
  const makeAdtRequest = mockFn(async (req: any) => {
    calls.push(req);
    if (String(req.url).includes('_action=LOCK')) {
      return { status: 200, data: LOCK_XML };
    }
    return { status: 200, data: '' };
  });
  const setSessionType = mockFn();
  return {
    conn: { makeAdtRequest, setSessionType } as unknown as IAbapConnection,
    calls,
  };
}

describe('AdtDomain lock registry wiring', () => {
  const resolver = new TestConfigResolver({
    handlerName: 'create_domain',
    testCaseName: 'adt_domain',
    logger: testsLogger,
  });
  const params = resolver.getParams();
  const domainName: string = params.domain_name;
  const packageName = resolver.getPackageName();
  const lockKey = `Domain/${String(domainName).toUpperCase()}`;

  it('lock() records the held lock in the injected registry', async () => {
    logTestStart(testsLogger, 'Domain lock registry - lock() tracks', {
      name: 'lock_tracks',
      params: { domain_name: domainName },
    });
    const { conn } = fakeConnection();
    const registry = new LockRegistry();
    const domain = new AdtDomain(conn, {
      lockRegistry: registry,
      results: domainDocuments,
    });

    await domain.lock({ domainName });

    assertEqual(registry.pending, [lockKey]);
    logTestSuccess(testsLogger, 'Domain lock registry - lock() tracks');
    logTestEnd(testsLogger, 'Domain lock registry - lock() tracks');
  });

  it('unlock() removes the lock from the registry', async () => {
    logTestStart(testsLogger, 'Domain lock registry - unlock() untracks', {
      name: 'unlock_untracks',
      params: { domain_name: domainName },
    });
    const { conn } = fakeConnection();
    const registry = new LockRegistry();
    const domain = new AdtDomain(conn, {
      lockRegistry: registry,
      results: domainDocuments,
    });

    const handle = expectResult(await domain.lock({ domainName }), 'lock');
    await domain.unlock({ domainName }, handle);

    assertEqual(registry.pending, []);
    logTestSuccess(testsLogger, 'Domain lock registry - unlock() untracks');
    logTestEnd(testsLogger, 'Domain lock registry - unlock() untracks');
  });

  it('registry.unlockAll() releases a lock the caller never unlocked', async () => {
    logTestStart(testsLogger, 'Domain lock registry - unlockAll() releases', {
      name: 'unlockall_releases',
      params: { domain_name: domainName },
    });
    const { conn, calls } = fakeConnection();
    const registry = new LockRegistry();
    const domain = new AdtDomain(conn, {
      lockRegistry: registry,
      results: domainDocuments,
    });

    await domain.lock({ domainName });
    const failures = await registry.unlockAll();

    assertEqual(failures, []);
    assertEqual(registry.pending, []);
    const unlockCall = calls.find((c) =>
      String(c.url).includes('_action=UNLOCK'),
    );
    assert.notEqual(unlockCall, undefined);
    assertContains(String(unlockCall.url), 'lockHandle=HANDLE123');
    logTestSuccess(testsLogger, 'Domain lock registry - unlockAll() releases');
    logTestEnd(testsLogger, 'Domain lock registry - unlockAll() releases');
  });
});
