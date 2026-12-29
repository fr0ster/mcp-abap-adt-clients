/**
 * The runtime client's factories: what each accessor builds, and that it
 * builds it once.
 *
 * `getDebugger()` and `getMemorySnapshots()` were asserted here until
 * interfaces@31.0.0. `IDebugger` and `IMemorySnapshots` left the contracts
 * package for a research branch — how a debug session is meant to work over
 * ADT is not measured yet — and the accessors left with them.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtRuntimeClient } from '../../../clients/AdtRuntimeClient';
import { ApplicationLog } from '../../../runtime/applicationLog/ApplicationLog';
import { AdtAtc } from '../../../runtime/atc/AdtAtc';
import { AtcLog } from '../../../runtime/atc/AtcLog';
import { DdicActivation } from '../../../runtime/ddic/DdicActivation';
import { RuntimeDumps } from '../../../runtime/dumps/RuntimeDumps';
import { FeedRepository } from '../../../runtime/feeds/FeedRepository';
import { GatewayErrorLog } from '../../../runtime/gatewayErrorLog/GatewayErrorLog';
import { KeywordDocumentation } from '../../../runtime/keywordDocumentation/KeywordDocumentation';
import { SystemMessages } from '../../../runtime/systemMessages/SystemMessages';
import { CrossTrace } from '../../../runtime/traces/CrossTraceDomain';
import {
  Profiler,
  profilerDocuments,
} from '../../../runtime/traces/ProfilerDomain';
import { St05Trace } from '../../../runtime/traces/St05Trace';
import { assertInstanceOf } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

describe('AdtRuntimeClient factory pattern', () => {
  function createRuntimeClient() {
    const connection = {
      makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
    } as unknown as IAbapConnection;

    const logger: ILogger = {
      debug: mockFn(),
      info: mockFn(),
      warn: mockFn(),
      error: mockFn(),
    };

    const client = new AdtRuntimeClient(connection, logger);
    return { client, connection };
  }

  it('getProfiler() returns a Profiler instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getProfiler(), Profiler);
  });

  it('getCrossTrace() returns a CrossTrace instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getCrossTrace(), CrossTrace);
  });

  it('getSt05Trace() returns an St05Trace instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getSt05Trace(), St05Trace);
  });

  it('getApplicationLog() returns an ApplicationLog instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getApplicationLog(), ApplicationLog);
  });

  it('getKeywordDocumentation() returns a KeywordDocumentation instance, fresh per call', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getKeywordDocumentation(), KeywordDocumentation);
    assert.notEqual(
      client.getKeywordDocumentation(),
      client.getKeywordDocumentation(),
    );
  });

  it('getAtcLog() returns an AtcLog instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getAtcLog(), AtcLog);
  });

  // Two neighbours with almost the same name reading the same subject from
  // different resources: getAtc() runs checks, getAtcLog() reads execution logs.
  // Asserting they are different objects is the cheap way to catch a factory
  // wired to the wrong cached field.
  it('getAtc() returns an AdtAtc instance, distinct from getAtcLog()', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getAtc(), AdtAtc);
    assert.notEqual(client.getAtc(), client.getAtcLog());
  });

  it('getDdicActivation() returns a DdicActivation instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getDdicActivation(), DdicActivation);
  });

  it('getDumps() returns a RuntimeDumps instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getDumps(), RuntimeDumps);
  });

  it('getFeeds() returns a FeedRepository instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getFeeds(), FeedRepository);
  });

  it('getSystemMessages() returns a SystemMessages instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getSystemMessages(), SystemMessages);
  });

  it('getGatewayErrorLog() returns a GatewayErrorLog instance', () => {
    const { client } = createRuntimeClient();
    assertInstanceOf(client.getGatewayErrorLog(), GatewayErrorLog);
  });

  /**
   * No caching since 23.0.0: each call builds an implementation with the result
   * set it is given. A cached instance was fixed to whatever set the first call
   * brought, which is memory between calls; the implementations hold no state,
   * so a new one costs nothing.
   */
  describe('each call builds its own implementation, with its own readings', () => {
    it('getProfiler() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getProfiler(), client.getProfiler());
    });

    it('getCrossTrace() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getCrossTrace(), client.getCrossTrace());
    });

    it('getSt05Trace() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getSt05Trace(), client.getSt05Trace());
    });

    it('getApplicationLog() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getApplicationLog(), client.getApplicationLog());
    });

    it('getAtcLog() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getAtcLog(), client.getAtcLog());
    });

    it('getAtc() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getAtc(), client.getAtc());
    });

    it('getDdicActivation() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getDdicActivation(), client.getDdicActivation());
    });

    it('getDumps() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getDumps(), client.getDumps());
    });

    it('getFeeds() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getFeeds(), client.getFeeds());
    });

    it('getSystemMessages() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getSystemMessages(), client.getSystemMessages());
    });

    it('getGatewayErrorLog() is a fresh implementation per call', () => {
      const { client } = createRuntimeClient();
      assert.notEqual(client.getGatewayErrorLog(), client.getGatewayErrorLog());
    });

    it('the result set passed is the one the implementation reads with', () => {
      const { client } = createRuntimeClient();
      const readings = { ...profilerDocuments, list: () => ['read'] };
      assert.equal(
        (client.getProfiler(readings) as unknown as { results: unknown })
          .results,
        readings,
      );
    });
  });

  describe('domain object methods', () => {
    it('profiler has expected methods', () => {
      const { client } = createRuntimeClient();
      const p = client.getProfiler();
      assert.equal(typeof p.list, 'function');
      assert.equal(typeof p.read, 'function');
    });

    // The capabilities the narrowed return type promises, and nothing else: no
    // create, no lock, no activate.
    //
    // `run` is gone since 19.0.0 — it made three requests, so the check
    // variant, the worklist and the run are three members and the caller joins
    // them.
    it('atc has the run steps and the readers', () => {
      const { client } = createRuntimeClient();
      const atc = client.getAtc();
      assert.equal(typeof atc.resolveCheckVariant, 'function');
      assert.equal(typeof atc.createWorklist, 'function');
      assert.equal(typeof atc.startRun, 'function');
      assert.equal(typeof atc.getRunStatus, 'function');
      assert.equal(typeof atc.getFindings, 'function');
      assert.equal(typeof atc.loadResult, 'function');
      assert.equal(typeof atc.getObjectSet, 'function');
      assert.equal((atc as unknown as Record<string, unknown>).run, undefined);
    });

    it('dumps has expected methods', () => {
      const { client } = createRuntimeClient();
      const d = client.getDumps();
      assert.equal(typeof d.list, 'function');
      assert.equal(typeof d.getById, 'function');
    });
  });
});
