/**
 * The conditional read (`IReadOptions.ifNoneMatch`, interfaces-adt 34.2.1).
 *
 * The `ETag` the caller holds goes as `If-None-Match`, and the request admits
 * a `304` (`admitNotModified`, interfaces-adt-connection 5.3.1), so a
 * connection that honours the flag hands SAP's "not modified" back as an
 * answer instead of throwing it. Without the option nothing is added: a `304`
 * stays a refusal there.
 *
 * **One place decides that a read was conditional.** Every request function
 * that reads `ifNoneMatch` sends through {@link sendRead}, which marks the
 * answer it got — resolved, or attached to what the connection threw — as the
 * answer to a conditional read (`markConditionalAnswer`). `answering` reads
 * that mark, so no member passes a flag of its own, and a member that reaches
 * a conditional request function answers a `304` as `notModified` without
 * knowing it.
 *
 * The mark is on the answer object and serves one answer, so the connection
 * is expected to return a distinct object per request (the shipped one does).
 * A connection that hands one object to two reads in flight at once turns the
 * second `304` into a failure, never into a stale answer.
 */
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { markConditionalAnswer } from '../../utils/adtResponse';
import { isWireResponse, propertyOf } from '../../utils/ownValue';

/** The part of a request a conditional read adds. */
export interface IConditionalRead {
  readonly headers?: Record<string, string>;
  readonly admitNotModified?: true;
}

/**
 * The `If-None-Match` header and the `304` admission for a read sent with
 * `ifNoneMatch`; nothing for one sent without it.
 */
export function conditionalRead(
  options: { ifNoneMatch?: string | undefined } | undefined,
): IConditionalRead {
  const ifNoneMatch = options?.ifNoneMatch;
  if (ifNoneMatch === undefined) return {};
  return {
    headers: { 'If-None-Match': ifNoneMatch },
    admitNotModified: true,
  };
}

/**
 * Send a read, conditional when `options.ifNoneMatch` is given: the request
 * as it is otherwise, with `If-None-Match` beside its own headers (which win,
 * so its `Accept` is never overwritten) and `admitNotModified`. The answer —
 * or the one attached to a throw, a value from outside the type system taken
 * only with a wire answer's shape — is marked as a conditional read's.
 */
export async function sendRead(
  connection: IAbapConnection,
  request: IAbapRequestOptions,
  options: { ifNoneMatch?: string | undefined } | undefined,
): Promise<IAdtWireResponse> {
  const conditional = conditionalRead(options);
  if (conditional.admitNotModified !== true) {
    return connection.makeAdtRequest(request);
  }
  let answer: IAdtWireResponse;
  try {
    answer = await connection.makeAdtRequest({
      ...request,
      // The request's own, stated: the library adds no deadline.
      timeout: request.timeout,
      headers: { ...conditional.headers, ...request.headers },
      admitNotModified: true,
    });
  } catch (error: unknown) {
    const thrown = propertyOf(error, 'response');
    if (isWireResponse(thrown)) markConditionalAnswer(thrown);
    throw error;
  }
  markConditionalAnswer(answer);
  return answer;
}
