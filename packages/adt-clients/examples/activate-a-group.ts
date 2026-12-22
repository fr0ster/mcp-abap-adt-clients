/**
 * Activate several objects — **this is what `activateAndWait` used to do.**
 *
 * Three members over three endpoints, and the waiting is yours. The removed
 * member chose a deadline, a poll interval and what counts as finished, for
 * every caller.
 *
 * The server puts the run id in `Location` and the body carries nothing, so the
 * shipped reading — the document — is empty here. `utilActivationRunId` (a caller's
 * strategy) reads the id, given once when the utils are built. Which status ends your wait is a question about your system's answers,
 * so it is read here rather than decided for you.
 */

import type {
  IAdtGroupActivationReference,
  IAdtHeaders,
} from '@mcp-abap-adt/interfaces-adt';
// The caller's own reading of the run id; this repository's tests hold one.
import { utilActivationRunId } from '../src/__tests__/helpers/readings';
import type { AdtClient } from '../src/clients/AdtClient';
import type { AdtModernVariant } from '../src/clients/variant';
import { utilDocuments } from '../src/core/shared/utilResultSet';

// Since 36.0.0 a request's Accept and Content-Type are the caller's
// (`options.headers`): the member sends exactly this pair. These are the ones
// 35.0.0 chose for itself on a modern system.
const GROUP_ACTIVATION: IAdtHeaders = {
  accept: 'application/xml',
  contentType: 'application/xml',
};

const statusIn = (document: string): string =>
  /runs:status="([^"]*)"/.exec(document)?.[1] ?? '';

export async function activateAGroup(
  client: AdtClient,
  // The codes a group activation activates: a message class message is no
  // activatable object, and does not compile here; a function module names
  // its group (`parentName`).
  objects: IAdtGroupActivationReference<AdtModernVariant>[],
  deadlineMs = 60_000,
): Promise<string> {
  const utils = client.getUtils({
    ...utilDocuments,
    activation: utilActivationRunId,
  });

  const started = await utils.activateObjectsGroup(objects, undefined, {
    headers: GROUP_ACTIVATION,
  });
  if (!started.ok) throw new Error(started.getError().message);
  const runId = started.getResult().value;
  if (!runId) throw new Error('the start carried no run id');

  // The wait, four lines, written by whoever wants it. `withLongPolling` asks
  // the server to hold the request open rather than answering at once, so this
  // is not a tight loop even without a delay.
  const until = Date.now() + deadlineMs;
  let status = '';
  while (Date.now() < until) {
    const run = await utils.getActivationRun(runId, { withLongPolling: true });
    if (!run.ok) throw new Error(run.getError().message);
    status = statusIn(String(run.getResult().value ?? ''));
    if (status === 'finished') break;
  }
  if (status !== 'finished') {
    throw new Error(
      `activation run ${runId} was ${status || 'silent'} at the deadline`,
    );
  }

  const results = await utils.getActivationResults(runId);
  if (!results.ok) throw new Error(results.getError().message);
  return String(results.getResult().value ?? '');
}
