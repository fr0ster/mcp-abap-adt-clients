/**
 * Publishing a service binding, and unpublishing it — two deliberate runs.
 *
 * **Deliberately manual, and deliberately out of the full suite** — both cases
 * ship `enabled: false` for one reason: each direction costs ~133 seconds of
 * server time, which is no place for a suite that runs on every change.
 *
 * What runs on every change instead is the *shape*: `capabilities/behaviour`
 * drives `update` against a stub, in milliseconds, and asserts it issues one
 * POST to a job endpoint and nothing else. So a returning hidden read fails the
 * ordinary run; only the live outcome needs a person and two minutes.
 * A
 * publication is the slowest thing this library asks of ADT: ~135s measured on
 * the ABAP Cloud system, and one unpublish still unsettled after eleven minutes. ADT also
 * refuses to delete a binding whose endpoints are published, so a flow that
 * publishes cannot clean up after itself — which is why the workflow test keeps
 * `desired_publication_state: "unchanged"` and these two live here.
 *
 * ## A timeout is not an answer
 *
 * The publication endpoint is a **job**. Measured on an ABAP Cloud system: the client gave
 * up at 120s with `timeout of 120000ms exceeded`, and the binding came back
 * `published="true"` — the job had finished, the connection had not. So a
 * refusal on the write is where this test *starts* asking, not where it stops:
 * it polls the binding's own document until the state flips or the configured
 * budget runs out.
 *
 * That division is the library's rule, not this file's convenience:
 * **adt-clients issues one request and never polls an async job.** Waiting is
 * the consumer's, and a test is a consumer.
 *
 * ## And the write is counted, not asserted
 *
 * `update` used to read the binding before posting the job — to derive the
 * service name, to short-circuit when the state was already right, and to
 * refuse a transition ADT refuses itself. One member, two endpoints. This file
 * said the write was one request and did not count, so it would have passed
 * either way; it counts now.
 *
 * ## Running them
 *
 * ```bash
 * # 1. publish_service_binding.enabled: true
 * npm test -- integration/core/serviceBinding/publication 2>&1 | tee publish.log
 * # 2. check it in Eclipse ADT — the report below says exactly where
 * # 3. unpublish_service_binding.enabled: true (publish back to false)
 * npm test -- integration/core/serviceBinding/publication 2>&1 | tee unpublish.log
 * ```
 */

import assert from 'node:assert/strict';
import { describe } from 'node:test';
import {
  analyseException,
  analysePublication,
  analysePublicationLock,
} from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type { AdtClient } from '../../../../clients/AdtClient';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertLength,
  assertNotContains,
} from '../../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { judged } from '../../../helpers/judged';
import { after, before } from '../../../helpers/liveHooks';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import { createTestsLogger } from '../../../helpers/testLogger';
import { logTestStep } from '../../../helpers/testProgressLogger';

// `require`, like every other integration file here: the helper is JavaScript
// and has no declaration file.
// biome-ignore lint/correctness/noNodejsModules: the helper is CommonJS

const testsLogger: ILogger = createTestsLogger();

/** Everything both cases take from `test-config.yaml`, and nothing hardcoded. */
interface IPublicationCase {
  bindingName: string;
  serviceName: string;
  serviceVersion: string;
  serviceType: 'odatav2' | 'odatav4';
  timeoutMs: number;
  waitMinutes: number;
  pollSeconds: number;
}

function caseFrom(section: string, name: string): IPublicationCase {
  const testCase = configuredCase(section, name);
  if (!testCase) throw new Error(missingCaseMessage(section, name));
  const p = testCase.params ?? {};
  return {
    bindingName: p.binding_name,
    serviceName: p.service_name,
    serviceVersion: String(p.service_version ?? '0001'),
    serviceType: (p.service_type ?? 'odatav4') as 'odatav2' | 'odatav4',
    timeoutMs: Number(p.timeout_ms ?? 300000),
    waitMinutes: Number(p.wait_minutes ?? 5),
    pollSeconds: Number(p.poll_seconds ?? 15),
  };
}

/** What the binding's own document says about publication, right now. */
async function stateOf(
  client: AdtClient,
  bindingName: string,
): Promise<{ published?: string; allowedAction?: string; bytes: number }> {
  // A refused read fails with what SAP said: read as "no document" it was a
  // state nobody asked for, and the wait below took it for "not yet".
  const doc = String(
    expectResult(
      await client
        .getServiceBinding()
        .read({ bindingName }, 'active', { analyse: analyseException }),
      `read binding ${bindingName}`,
    ),
  );
  return {
    published: /srvb:published="([^"]*)"/.exec(doc)?.[1],
    allowedAction: /srvb:allowedAction="([^"]*)"/.exec(doc)?.[1],
    bytes: doc.length,
  };
}

/**
 * Everything a person needs to check this by hand in Eclipse ADT.
 *
 * Printed whatever the outcome — a run that failed is the one where somebody
 * most needs to know what to open.
 */
function reportFor(
  c: IPublicationCase,
  state: { published?: string; allowedAction?: string },
  baseUrl: string | undefined,
): void {
  // An RFC connection has no HTTP origin: the path alone is what it read.
  const origin = baseUrl ?? '';
  const path = `/sap/bc/adt/businessservices/bindings/${c.bindingName.toLowerCase()}`;
  const lines = [
    '',
    '─── check it in Eclipse ADT ───────────────────────────────────────────',
    `  system            ${baseUrl ?? '(RFC: no URL)'}`,
    `  service binding   ${c.bindingName}      (Ctrl+Shift+A → ${c.bindingName})`,
    `  service           ${c.serviceName}, version ${c.serviceVersion}, ${c.serviceType}`,
    '',
    `  published         ${state.published ?? '—'}`,
    `  allowedAction     ${state.allowedAction ?? '—'}`,
    '',
    '  In the binding editor the Local Service Endpoint is listed when it is',
    '  published, and the button reads Unpublish; when it is not, the button',
    '  reads Publish and no endpoint is shown.',
    '',
    `  the document this test read:  ${origin}${path}`,
    '─────────────────────────────────────────────────────────────────────',
  ];
  for (const line of lines) testsLogger.info?.(line);
}

describe('Service binding publication (deliberate runs)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;
  let baseUrl: string | undefined;
  /**
   * Every request this test's client makes, in order.
   *
   * Recorded by wrapping `makeAdtRequest` on the connection: the claim being
   * checked is *how many* requests a member issues, and only the wire can
   * settle that.
   */
  const requests: { method: string; url: string }[] = [];

  before(async () => {
    try {
      connection = await createTestConnection(testsLogger);
      const { client: resolved } = await createTestAdtClient(
        connection,
        testsLogger,
      );
      client = resolved;
      baseUrl = await connection.getBaseUrl();
      const original = connection.makeAdtRequest.bind(connection);
      connection.makeAdtRequest = (async (config: {
        url: string;
        method?: string;
      }) => {
        requests.push({ method: config.method ?? 'GET', url: config.url });
        return original(config as never);
      }) as typeof connection.makeAdtRequest;
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  /**
   * One state change, and the waiting that belongs to the caller.
   *
   * The write is one request. What follows is this test asking the server what
   * happened, because a job that outlives its connection is a thing only the
   * object's own document can settle.
   */
  async function change(
    c: IPublicationCase,
    desired: 'published' | 'unpublished',
  ): Promise<void> {
    const target = desired === 'published' ? 'true' : 'false';

    const before = await stateOf(client, c.bindingName);
    logTestStep(
      `before: published=${before.published ?? '—'} allowedAction=${before.allowedAction ?? '—'}`,
      testsLogger,
    );
    if (before.published === target) {
      testsLogger.info?.(
        `already ${desired}; nothing to do — the run still reports the state below`,
      );
      reportFor(c, before, baseUrl);
      return;
    }

    logTestStep(
      `${desired}: one request, up to ${Math.round(c.timeoutMs / 1000)}s`,
      testsLogger,
    );
    // The sequence ERRATA.md describes: the binding's lock read by
    // `analysePublicationLock` — a 403 (an editor holds it) is no failure and
    // leaves no handle — then the job, then an unlock only of a handle we got.
    const bindings = client.getServiceBinding();
    const locked = await bindings.lock(
      { bindingName: c.bindingName },
      { analyse: analysePublicationLock },
    );
    if (!locked.ok) {
      throw new Error(`lock: ${locked.getError().message}`);
    }
    const handle = locked.getResult().value;
    logTestStep(
      handle
        ? 'locked'
        : 'the binding is held by an editing session (403); publishing without our lock',
      testsLogger,
    );

    // Counted on the wire, because "one request" is the claim under test.
    const before_count = requests.length;
    const started = Date.now();
    const answer = await bindings.update(
      {
        bindingName: c.bindingName,
        desiredPublicationState: desired,
        // The binding and the protocol — and for V2 the service too, because its
        // job resolves the service by name and version in the query string and
        // refuses without them (measured 2026-09-29: "Local un-publish of service
        // ␠ with version 0000 failed"). V4's body settles it alone, and the type
        // accepts neither field there, so the branch is the type's, not a guess.
        ...(c.serviceType === 'odatav2'
          ? {
              serviceType: 'odatav2' as const,
              serviceName: c.serviceName,
              serviceVersion: c.serviceVersion,
            }
          : { serviceType: 'odatav4' as const }),
      },
      {
        headers: integrationHeadersOf(bindings, 'update'),
        timeout: c.timeoutMs,
        analyse: judged(analysePublication),
      },
    );
    const spent = Math.round((Date.now() - started) / 1000);

    const issued = requests.slice(before_count);
    if (handle) {
      const released = await bindings.unlock(
        { bindingName: c.bindingName },
        handle,
        { analyse: analyseException },
      );
      if (!released.ok) {
        throw new Error(`unlock: ${released.getError().message}`);
      }
    }
    logTestStep(
      `the write issued ${issued.length} request(s): ${issued.map((r) => `${r.method} ${r.url}`).join(', ')}`,
      testsLogger,
    );
    assertLength(issued, 1);
    assert.equal(issued[0].method, 'POST');
    assertContains(
      issued[0].url,
      `/${desired === 'published' ? 'publish' : 'unpublish'}jobs`,
    );
    // No query string: Eclipse sends none, and the job answers `OK` without one.
    assertNotContains(issued[0].url, '?');

    if (answer.ok) {
      logTestStep(`the job answered OK after ${spent}s`, testsLogger);
    } else if (spent < 30) {
      // A refusal inside the job's own 200, answered at once: not a timeout,
      // and no amount of waiting turns it into the other state.
      throw new Error(`${desired} refused: ${answer.getError().message}`);
    } else {
      // Not a verdict about the job. Measured: the client gave up at 120s and
      // the binding was published anyway.
      logTestStep(
        `the request did not answer after ${spent}s (${answer.getError().message}) — now asking the server`,
        testsLogger,
      );
    }

    const deadline = Date.now() + c.waitMinutes * 60_000;
    let state = await stateOf(client, c.bindingName);
    while (state.published !== target && Date.now() < deadline) {
      const left = Math.round((deadline - Date.now()) / 1000);
      logTestStep(
        `still published=${state.published ?? '—'}; ${left}s of the ${c.waitMinutes}-minute budget left`,
        testsLogger,
      );
      await new Promise((r) => setTimeout(r, c.pollSeconds * 1000));
      state = await stateOf(client, c.bindingName);
    }

    const took = Math.round((Date.now() - started) / 1000);
    logTestStep(
      `settled at published=${state.published ?? '—'} after ${took}s`,
      testsLogger,
    );
    reportFor(c, state, baseUrl);

    assert.equal(state.published, target);
  }

  // Disabled by default: a deliberate run changes the state of the system.
  gate('publish_service_binding', 'publish_binding')(
    'publishes, and leaves it published for inspection',
    async () => {
      await change(
        caseFrom('publish_service_binding', 'publish_binding'),
        'published',
      );
    },
  );

  gate('unpublish_service_binding', 'unpublish_binding')(
    'unpublishes, once the published state has been checked',
    async () => {
      await change(
        caseFrom('unpublish_service_binding', 'unpublish_binding'),
        'unpublished',
      );
    },
  );
});
