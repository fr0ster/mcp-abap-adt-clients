/**
 * Integration test for Profiler Traces
 * Tests profiler trace APIs using AdtRuntimeClient:
 * - List trace files, requests, object types, process types
 * - Create trace parameters (POST only — GET returns 405)
 * - Run a pre-existing shared class with profiling
 * - Discover traces from trace files feed
 * - Read individual trace (hitlist, statements, dbAccesses)
 * - Delete the trace this run produced
 *
 * The runnable class (e.g. ZAC_SHR_RUN01) must already exist on the SAP system.
 * The test does NOT create or modify the class.
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - Runtime client library logs
 *  DEBUG_CONNECTORS=true  - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- src/__tests__/integration/runtime/traces/ProfilerTraces.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  analyseException,
  compareRecordedAt,
} from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import { AdtExecutor } from '../../../../clients/AdtExecutor';
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import {
  assertCompare,
  assertContains,
  assertNoProperty,
} from '../../../helpers/assertions';
import {
  configuredCase,
  gate,
  gateAll,
  gateOn,
  missingCaseMessage,
  type Registrar,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { resolveRunnableClassName } from '../../../helpers/runnableClassHelper';
import {
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createLibraryLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';
import {
  logTestEnd,
  logTestError,
  logTestSkip,
  logTestStart,
  logTestStep,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';
import {
  type ReadingProfiler,
  readingClassExecutor,
  readingProfiler,
  traceIdsNow,
  waitForNewTrace,
} from '../../../helpers/traceHelpers';

const {
  getTimeout,
  isHttpStatusAllowed,
} = require('../../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

function extractTraceId(payload: unknown): string | undefined {
  const text =
    typeof payload === 'string'
      ? payload
      : payload == null
        ? ''
        : JSON.stringify(payload);
  const match = text.match(
    /\/sap\/bc\/adt\/runtime\/traces\/abaptraces\/([A-Za-z0-9]{16,})(?=\/|[?&#"'\s]|$)/,
  );
  return match?.[1];
}

/** The case is on and does not switch this test off with `flag`. */
function notSwitchedOff(flag: string): Registrar {
  return gateAll(
    gate('profiler_traces', 'adt_profiler_traces'),
    gateOn(
      () =>
        configuredCase('profiler_traces', 'adt_profiler_traces')?.params?.[
          flag
        ] !== true,
    ),
  );
}

describe('Profiler Traces (using AdtRuntimeClient)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let executor: AdtExecutor;
  let runtime: AdtRuntimeClient;
  // Built with the readings, not taken from the clients' factories: the
  // profiler and the scheduling answer documents by default, and these cases
  // assert entries, rows and the scheduled request id.
  let profiler: ReadingProfiler;
  let classRunner: ReturnType<typeof readingClassExecutor>;

  // Shared state between tests — traceId from profiled run or discovery
  let resolvedTraceId: string | undefined;
  /**
   * Only the trace THIS run produced, and never a discovered one.
   *
   * `resolvedTraceId` may come from the feed, and on a shared system the newest
   * trace in the feed belongs to whoever profiled last — deleting that would
   * take somebody else's measurement away mid-analysis. So deletion is scoped
   * to what this file made.
   */
  let traceIdFromThisRun: string | undefined;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      executor = new AdtExecutor(connection, libraryLogger);
      runtime = new AdtRuntimeClient(connection, libraryLogger);
      profiler = readingProfiler(connection, libraryLogger);
      classRunner = readingClassExecutor(connection, libraryLogger);
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    // The delete test clears this on success, so this only fires when the test
    // failed before removing the trace it made — otherwise a red run leaves the
    // very thing this suite exists to clean up.
    if (traceIdFromThisRun && runtime) {
      // A failed cleanup fails the suite: the leftover trace is what this
      // exists to prevent.
      expectResult(
        await profiler.delete(traceIdFromThisRun, {
          analyse: analyseException,
        }),
        `delete trace ${traceIdFromThisRun}`,
      );
    }

    if (connection) {
      await releaseTestConnection(connection);
    }
  });

  gate('profiler_traces', 'adt_profiler_traces')(
    'should list trace files, requests, object types and process types',
    async () => {
      const testName = 'Profiler Traces - list endpoints';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      try {
        logTestStep('list profiler traces', testsLogger);
        const traces = expectResult(
          await profiler.list({ analyse: analyseException }),
          'traces',
        );
        assert.equal(Array.isArray(traces), true);
        // Every entry the contract promises: an id and when it was recorded.
        // A parsed listing that silently yields shapeless objects is the defect
        // typing it was meant to remove, so this asserts the fields exist.
        for (const trace of traces) {
          assert.equal(typeof trace.id, 'string');
          assertCompare(trace.id.length, '>', 0);
          assert.equal(typeof trace.recordedAt, 'string');
        }

        // Scheduling lives on the executors now, not the profiler.
        const classExecutor = classRunner;

        logTestStep('list trace requests (the schedule)', testsLogger);
        const requests = expectResult(
          await classExecutor.listRequests({ analyse: analyseException }),
          'trace requests',
        );
        // Empty means nothing is scheduled — the runs consume them — NOT that
        // the endpoint is dead. So this asserts a list, not a length.
        assert.equal(Array.isArray(requests), true);

        logTestStep('list profiler object types', testsLogger);
        const objectTypes = expectResult(
          await classExecutor.listObjectTypes({ analyse: analyseException }),
          'objectTypes',
        );
        assertCompare(objectTypes.length, '>', 0);
        // Measured: the name is a URI, not a short code, and it is the same
        // string a stored request echoes back as its objectTypeId.
        assertContains(
          objectTypes[0]?.name,
          '/sap/bc/adt/runtime/traces/abaptraces/objecttypes/',
        );
        assert.equal(typeof objectTypes[0]?.description, 'string');

        logTestStep('list profiler process types', testsLogger);
        const processTypes = expectResult(
          await classExecutor.listProcessTypes({ analyse: analyseException }),
          'processTypes',
        );
        assertCompare(processTypes.length, '>', 0);
        assertContains(
          processTypes[0]?.name,
          '/sap/bc/adt/runtime/traces/abaptraces/processtypes/',
        );

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );

  notSwitchedOff('skip_create')(
    'should create trace parameters',
    async () => {
      const testName = 'Profiler Traces - create parameters';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      try {
        // Note: GET /parameters returns 405 — only POST is supported
        logTestStep(
          'create profiler trace parameters with defaults (POST)',
          testsLogger,
        );
        // Scheduling moved to the executors, and it answers with the request
        // id rather than a response: reading the created resource back gives
        // `200` with an EMPTY body, measured, so the id is only ever in the
        // Location header.
        const requestId = expectResult(
          await classRunner.scheduleTrace({
            analyse: analyseException,
            headers: integrationHeadersOf(classRunner, 'scheduleTrace'),
            description: 'adt-clients integration test',
          }),
          'schedule a trace',
        );

        logTestStep(`trace request id: ${requestId}`, testsLogger);
        assertContains(
          requestId,
          '/sap/bc/adt/runtime/traces/abaptraces/parameters/',
        );

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
    getTimeout('test'),
  );

  notSwitchedOff('skip_run_with_profiling')(
    'should run shared class with profiling',
    async () => {
      const testName = 'Profiler Traces - run with profiling';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      const params = testCase?.params || {};

      try {
        const className = resolveRunnableClassName(params);

        // What the feed holds before the run, so the trace this run writes can
        // be told from the ones already there.
        const tracesBeforeRun = await traceIdsNow(profiler);

        logTestStep(
          `run shared class ${className} with profiling`,
          testsLogger,
        );
        // Two calls since 19.0.0: schedule the measurement, then run under it.
        // `runWithProfiling` did both and fixed the order here.
        const classExecutor = classRunner;
        const profilerId = expectResult(
          await classExecutor.scheduleTrace({
            analyse: analyseException,
            headers: integrationHeadersOf(classExecutor, 'scheduleTrace'),
          }),
          'scheduled trace',
        );
        assertContains(
          profilerId,
          '/sap/bc/adt/runtime/traces/abaptraces/parameters/',
        );

        const result = {
          run: expectResult(
            await classExecutor.runWithProfiler(
              { className },
              { analyse: analyseException, profilerId },
            ),
            'result',
          ),
          profilerId,
        };

        // The run's own answer, read by the shipped strategy. There is no
        // status to check here any more — a run that failed would have come
        // back as the failure half and `expectResult` would have said so.
        assert.notEqual(result.run, undefined);
        logTestStep(
          `run output: ${String(result.run).replace(/\s+/g, ' ').trim().slice(0, 140)}`,
          testsLogger,
        );

        // A run promises no trace — SAP writes it afterwards.
        assertNoProperty(result, 'traceId');

        logTestStep(
          `profilerId=${result.profilerId}; waiting for the trace`,
          testsLogger,
        );

        // So the caller waits for one that was not there before. This is the
        // test's job now, not the library's: only the caller knows how long it
        // is willing to wait.
        resolvedTraceId = await waitForNewTrace(profiler, tracesBeforeRun, {
          logger: testsLogger,
        });
        assert.notEqual(resolvedTraceId, undefined);
        traceIdFromThisRun = resolvedTraceId;

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
    getTimeout('test'),
  );

  gate('profiler_traces', 'adt_profiler_traces')(
    'should discover traces from trace files feed',
    async () => {
      const testName = 'Profiler Traces - discover traces';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      try {
        const params = testCase?.params || {};
        const configuredTraceId =
          typeof params.trace_id === 'string' && params.trace_id.trim()
            ? params.trace_id.trim()
            : undefined;

        if (configuredTraceId) {
          logTestStep(
            `using configured trace id: ${configuredTraceId}`,
            testsLogger,
          );
          resolvedTraceId = configuredTraceId;
        } else if (!resolvedTraceId) {
          logTestStep('discover trace id from the trace feed', testsLogger);
          const traces = expectResult(
            await profiler.list({ analyse: analyseException }),
            'traces',
          );
          assert.equal(Array.isArray(traces), true);

          // Newest by timestamp. Position in the feed is NOT age — measured,
          // the first entries were minutes old and the last eight days older.
          const discoveredId =
            traces.length > 0
              ? traces.reduce((latest, entry) =>
                  compareRecordedAt(entry, latest) > 0 ? entry : latest,
                ).id
              : undefined;
          if (discoveredId) {
            logTestStep(
              `discovered trace id: ${discoveredId} (source=trace_files_feed)`,
              testsLogger,
            );
            resolvedTraceId = discoveredId;
          } else {
            logTestStep('no trace id configured or discovered', testsLogger);
          }
        } else {
          logTestStep(
            `using trace id from profiled run: ${resolvedTraceId}`,
            testsLogger,
          );
        }

        assert.notEqual(resolvedTraceId, undefined);
        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );

  gate('profiler_traces', 'adt_profiler_traces')(
    'should read trace details (hitlist, statements, db accesses)',
    async () => {
      const testName = 'Profiler Traces - read trace details';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      if (!resolvedTraceId) {
        throw new Error(
          'no trace id available: the earlier tests of this file did not resolve one',
        );
      }

      try {
        const traceId = resolvedTraceId;
        logTestStep(`read trace hitlist for ${traceId}`, testsLogger);
        // `Array.isArray` alone is not an assertion here: it was true of the
        // fallback empty result the parser used to invent from an unreadable
        // body. A real trace has rows, and a row has the fields the contract
        // names — that is what proves the document was understood.
        const hitlist = expectResult(
          await profiler.read(traceId, 'hitlist', {
            analyse: analyseException,
            withSystemEvents: false,
          }),
          'hitlist',
        );
        assertCompare(hitlist.entries.length, '>', 0);
        assert.equal(typeof hitlist.entries[0]?.index, 'number');

        logTestStep(
          `read trace hitlist with system events for ${traceId}`,
          testsLogger,
        );
        const hitlistWithEvents = expectResult(
          await profiler.read(traceId, 'hitlist', {
            analyse: analyseException,
            withSystemEvents: true,
          }),
          'hitlistWithEvents',
        );
        assert.equal(Array.isArray(hitlistWithEvents.entries), true);

        logTestStep(`read trace statements for ${traceId}`, testsLogger);
        const statements = expectResult(
          await profiler.read(traceId, 'statements', {
            analyse: analyseException,
            withSystemEvents: false,
          }),
          'statements',
        );
        assertCompare(statements.statements.length, '>', 0);
        assert.equal(typeof statements.statements[0]?.id, 'string');

        logTestStep(`read trace db accesses for ${traceId}`, testsLogger);
        const dbAccesses = expectResult(
          await profiler.read(traceId, 'dbAccesses', {
            analyse: analyseException,
            withSystemEvents: false,
          }),
          'dbAccesses',
        );
        assert.equal(Array.isArray(dbAccesses.accesses), true);

        logTestStep(
          `trace details: hitlist=${hitlist.entries.length} rows (${hitlistWithEvents.entries.length} with system events), statements=${statements.statements.length}, dbAccesses=${dbAccesses.accesses.length}`,
          testsLogger,
        );

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );

  gate('profiler_traces', 'adt_profiler_traces')(
    'should get trace requests filtered by URI',
    async () => {
      const testName = 'Profiler Traces - requests by URI';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      const params = testCase?.params || {};
      // Falls back to the class this suite already runs, rather than skipping.
      //
      // `object_uri` ships empty in the template, so this test skipped on every
      // system it was ever run on — both transports, every time — and
      // `getRequestsByUri` had no coverage against SAP at all. A skip whose
      // reason is an unfilled config value is not the same as one whose reason
      // is the environment, and only the second kind is normal.
      const objectUri =
        typeof params.object_uri === 'string' && params.object_uri.trim()
          ? params.object_uri.trim()
          : `/sap/bc/adt/oo/classes/${resolveRunnableClassName(params).toLowerCase()}`;

      try {
        logTestStep(`get trace requests by URI: ${objectUri}`, testsLogger);
        const requests = expectResult(
          await classRunner.getRequestsByUri(objectUri, {
            analyse: analyseException,
          }),
          'trace requests by URI',
        );
        // A list, possibly empty: nothing scheduled for that URI is a normal
        // answer, not a failure.
        assert.equal(Array.isArray(requests), true);

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        if ((error as any)?.response?.status === 406) {
          if (isHttpStatusAllowed(406, testCase)) {
            logTestSkip(
              testsLogger,
              testName,
              'HTTP 406 Not Acceptable is allowed for this test case',
            );
            return;
          }
        }
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );

  gate('profiler_traces', 'adt_profiler_traces')(
    'should delete the trace this run produced',
    async () => {
      const testName = 'Profiler Traces - delete trace';
      const testCase = configuredCase('profiler_traces', 'adt_profiler_traces');

      logTestStart(testsLogger, testName, {
        name: 'adt_profiler_traces',
        params: testCase?.params || {},
      });

      if (!testCase) {
        throw new Error(
          missingCaseMessage('profiler_traces', 'adt_profiler_traces'),
        );
      }

      if (!traceIdFromThisRun) {
        // Deliberately NOT falling back to `resolvedTraceId`: that one can come
        // from the feed, and deleting a trace this file did not make is not
        // this test's business.
        throw new Error('the profiled run produced no trace to delete');
      }

      try {
        const traceId = traceIdFromThisRun;
        logTestStep(`delete trace ${traceId}`, testsLogger);
        expectResult(
          await profiler.delete(traceId, { analyse: analyseException }),
          `delete trace ${traceId}`,
        );

        // Deleted means gone from the feed. Polled rather than read once,
        // because how quickly the feed reflects a deletion is not measured —
        // but the id must disappear, or the call did nothing.
        //
        // These lines are the ones the log tends not to show, and their absence
        // does NOT mean the loop was skipped: a passing test proves it ran, or
        // `stillListed` would still be `true`. This suite writes progress
        // straight to stdout from a jest worker, and that output reaches the
        // parent through an asynchronous relay which `forceExit: true` does not
        // wait for. Measured on an on-prem run: over RFC the line survived but
        // landed *after* jest's own summary, and over HTTP it did not arrive at
        // all. See decision 5 in `docs/architecture/DECISIONS.md`.
        let stillListed = true;
        for (let attempt = 1; attempt <= 4 && stillListed; attempt++) {
          const ids = await traceIdsNow(profiler);
          stillListed = ids.has(traceId);
          logTestStep(
            `after delete, attempt ${attempt}: trace ${stillListed ? 'still listed' : 'gone from the feed'}`,
            testsLogger,
          );
          if (stillListed && attempt < 4) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        }
        assert.equal(stillListed, false);

        // Nothing left for a later run to trip over.
        traceIdFromThisRun = undefined;
        if (resolvedTraceId === traceId) {
          resolvedTraceId = undefined;
        }

        logTestSuccess(testsLogger, testName);
      } catch (error) {
        logTestError(testsLogger, testName, error);
        throw error;
      } finally {
        logTestEnd(testsLogger, testName);
      }
    },
  );
});
