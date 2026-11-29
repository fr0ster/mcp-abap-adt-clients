/**
 * Unit tests for the session-scoped LockRegistry (final unlock safety net).
 *
 * The registry is object-type agnostic, so the tests drive it with keys built
 * from real object names resolved from test-config.yaml via TestConfigResolver —
 * no hardcoded object names.
 */

import { describe, it } from 'node:test';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { LockRegistry } from '../../../core/shared/LockRegistry';
import { assertEqual } from '../../helpers/assertions';
import { TestConfigResolver } from '../../helpers/TestConfigResolver';
import { createTestsLogger } from '../../helpers/testLogger';
import {
  logTestEnd,
  logTestStart,
  logTestSuccess,
} from '../../helpers/testProgressLogger';

const testsLogger: ILogger = createTestsLogger();

describe('LockRegistry', () => {
  const domainResolver = new TestConfigResolver({
    handlerName: 'create_domain',
    testCaseName: 'adt_domain',
    logger: testsLogger,
  });
  const dataElementResolver = new TestConfigResolver({
    handlerName: 'create_data_element',
    testCaseName: 'adt_data_element',
    logger: testsLogger,
  });
  const keyA = `Domain/${String(domainResolver.getParams().domain_name).toUpperCase()}`;
  const keyB = `DataElement/${String(dataElementResolver.getParams().data_element_name).toUpperCase()}`;

  it('unlockAll invokes the unlock thunk for every tracked object and clears them', async () => {
    logTestStart(testsLogger, 'LockRegistry - unlockAll clears all', {
      name: 'unlockall_clears',
      params: { keyA, keyB },
    });
    const registry = new LockRegistry();
    const unlocked: string[] = [];

    registry.track(keyA, async () => {
      unlocked.push(keyA);
    });
    registry.track(keyB, async () => {
      unlocked.push(keyB);
    });

    const failures = await registry.unlockAll();

    assertEqual(unlocked.sort(), [keyA, keyB].sort());
    assertEqual(failures, []);
    assertEqual(registry.pending, []);
    logTestSuccess(testsLogger, 'LockRegistry - unlockAll clears all');
    logTestEnd(testsLogger, 'LockRegistry - unlockAll clears all');
  });

  it('does not unlock an object that was already untracked (clean unlock)', async () => {
    logTestStart(testsLogger, 'LockRegistry - untrack skips unlock', {
      name: 'untrack_skips',
      params: { keyA },
    });
    const registry = new LockRegistry();
    const unlocked: string[] = [];

    registry.track(keyA, async () => {
      unlocked.push(keyA);
    });
    // Handler released it normally and told the registry.
    registry.untrack(keyA);

    const failures = await registry.unlockAll();

    assertEqual(unlocked, []);
    assertEqual(failures, []);
    assertEqual(registry.pending, []);
    logTestSuccess(testsLogger, 'LockRegistry - untrack skips unlock');
    logTestEnd(testsLogger, 'LockRegistry - untrack skips unlock');
  });

  it('keeps locks whose unlock throws and reports them, still releasing the others', async () => {
    logTestStart(testsLogger, 'LockRegistry - retains failed unlock', {
      name: 'retains_failed',
      params: { keyA, keyB },
    });
    const registry = new LockRegistry();
    const unlocked: string[] = [];
    const boom = new Error('context busy');

    registry.track(keyA, async () => {
      throw boom;
    });
    registry.track(keyB, async () => {
      unlocked.push(keyB);
    });

    const failures = await registry.unlockAll();

    assertEqual(unlocked, [keyB]);
    assertEqual(failures, [{ key: keyA, error: boom }]);
    // The failed lock is retained so a later retry / session-drop can handle it.
    assertEqual(registry.pending, [keyA]);
    logTestSuccess(testsLogger, 'LockRegistry - retains failed unlock');
    logTestEnd(testsLogger, 'LockRegistry - retains failed unlock');
  });

  it('keeps the session stateful for the whole batch (one stateful, one stateless — no mid-batch toggle)', async () => {
    logTestStart(testsLogger, 'LockRegistry - batch session', {
      name: 'batch_session',
      params: { keyA, keyB },
    });
    // Some connections (RFC) clear the stateful cookie when switched to
    // stateless; toggling per-unlock would invalidate the remaining handles.
    const events: string[] = [];
    const session = {
      setSessionType: (t: 'stateful' | 'stateless') => events.push(t),
    };
    const registry = new LockRegistry(session);

    registry.track(keyA, async () => {
      events.push('unlockA');
    });
    registry.track(keyB, async () => {
      events.push('unlockB');
    });

    await registry.unlockAll();

    // Exactly one stateful at the start, both unlocks, then one stateless.
    assertEqual(events, ['stateful', 'unlockA', 'unlockB', 'stateless']);
    logTestSuccess(testsLogger, 'LockRegistry - batch session');
    logTestEnd(testsLogger, 'LockRegistry - batch session');
  });

  it('does not touch the session when there is nothing to unlock', async () => {
    logTestStart(testsLogger, 'LockRegistry - empty batch', {
      name: 'empty_batch',
      params: {},
    });
    const events: string[] = [];
    const session = {
      setSessionType: (t: 'stateful' | 'stateless') => events.push(t),
    };
    const registry = new LockRegistry(session);

    const failures = await registry.unlockAll();

    assertEqual(failures, []);
    assertEqual(events, []);
    logTestSuccess(testsLogger, 'LockRegistry - empty batch');
    logTestEnd(testsLogger, 'LockRegistry - empty batch');
  });
});
