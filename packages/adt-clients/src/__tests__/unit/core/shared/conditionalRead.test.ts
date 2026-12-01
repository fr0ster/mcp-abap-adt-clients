/**
 * The conditional read at its seam: `sendRead` marks a conditional read's
 * answer, and `answering` answers its `304` as `notModified` — once. The
 * cases every reader answers are in `conditionalReadHarness.ts`, run per
 * family by `conditionalRead.<family>.test.ts`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { sendRead } from '../../../../core/shared/conditionalRead';
import { answering } from '../../../../utils/adtResponse';
import { noopLogger } from '../../../../utils/noopLogger';
import { wireItself } from '../../../../utils/resultStrategy';
import { RecordingConnection } from '../../../helpers/recordingConnection';
import { PROGRAMS_READERS } from './conditionalReaders.programs';
import {
  assertNotModified,
  ETAG,
  refusal,
  SOURCE,
  ThrowingConnection,
} from './conditionalReadHarness';

/** A recording connection that answers every request with one object. */
class SharedAnswerConnection extends RecordingConnection {
  readonly answer: IAdtWireResponse = {
    status: 304,
    statusText: 'Not Modified',
    headers: { etag: ETAG },
    data: '',
  };

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest<T, D>(options);
    // `T` and `D` are the caller's; the one shared object is the point.
    return this.answer as IAdtWireResponse<T, D>;
  }
}

describe('a conditional mark serves exactly one answer', () => {
  // A client copies every answer where the connection enters it
  // (`withRequestTrace`), so the shared object is sent at the seam itself:
  // `sendRead` and `answering`, as every conditional member composes them.
  it('the same answer object to a later read without ifNoneMatch stays a failure', async () => {
    const connection = new SharedAnswerConnection();
    const request: IAbapRequestOptions = {
      url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
      method: 'GET',
      timeout: 0,
      headers: { Accept: SOURCE },
    };

    const conditional = await answering(
      () => sendRead(connection, request, { ifNoneMatch: ETAG }),
      wireItself,
    );
    assertNotModified(conditional);

    const unconditional = await answering(
      () => sendRead(connection, request, {}),
      wireItself,
    );
    assert.equal(unconditional.ok, false);
  });
});

describe('a conditional mark on a thrown answer serves exactly one answer', () => {
  it('the same thrown 304 to a later read without ifNoneMatch stays a failure', async () => {
    // One error object, its answer attached, thrown to both reads.
    const thrown = refusal(304)();
    const connection = new ThrowingConnection(() => thrown);
    const request: IAbapRequestOptions = {
      url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
      method: 'GET',
      timeout: 0,
      headers: { Accept: SOURCE },
    };

    const conditional = await answering(
      () => sendRead(connection, request, { ifNoneMatch: ETAG }),
      wireItself,
    );
    assertNotModified(conditional);

    const unconditional = await answering(
      () => sendRead(connection, request, {}),
      wireItself,
    );
    assert.equal(unconditional.ok, false);
  });
});

describe('a cleared verdict on a 304 without ifNoneMatch', () => {
  it('is read from that answer and carries no notModified', async () => {
    const [reader] = PROGRAMS_READERS;
    assert.ok(reader);
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
      undefined,
      { analyse: () => ADT_NO_FAILURE },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
  });
});
