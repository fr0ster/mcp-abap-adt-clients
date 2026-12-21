/**
 * The shipped default strategies, and the composition that runs them.
 *
 * Decision 19 in `@mcp-abap-adt/interfaces` describes two strategies over one
 * answer — one deciding whether it is a failure at all, one deciding what a
 * non-failure becomes — and a fixed order for asking them. This is that rule,
 * with the defaults this library ships behind each half.
 *
 * **The order is fixed.** The failure question is answered first, because a
 * result strategy must not be asked to make a value out of a refusal.
 *
 * **The error strategy describes the server.** Since `interfaces@31.0.0` an
 * origin is `'connection'` or `'refusal'`: what SAP said, or the absence of an
 * answer. A document *this library* cannot read is not a server failure and is
 * not described by that contract — it throws, and the caller sees an exception
 * from a library that could not do its job rather than a verdict about SAP.
 *
 * **A verdict of "fine" is named.** `analyse` answers `ADT_NO_FAILURE`, not
 * `undefined`: the option is optional, so `undefined` already means "there is no
 * strategy here", and one value cannot also mean "this answer is fine".
 *
 * **Failures come back, they do not fly past.** A member answers `IAdtFailure`
 * where it used to throw, because `getError()` on the contract is what makes
 * handling visible to the compiler. The connection layer still throws for a
 * status the transport refuses; that is caught here and turned into the answer.
 */

import type {
  AdtConnectionCause,
  AdtNoFailure,
  IAdtAnalyseContext,
  IAdtError,
  IAdtResponse,
  IAnalyse,
  IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import {
  ADT_CONNECTION_CAUSES,
  ADT_NO_FAILURE,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  AdtSessionErrorCode,
  AdtSessionLoss,
  IAdtWireResponse,
  IRfcErrorInfo,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  ADT_SESSION_ERROR,
  RFC_RCS,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtSAPError } from './adtErrors';
import {
  asString,
  isWireResponse,
  ownValue,
  propertyOf,
  requestOf,
  requestTraceOf,
} from './ownValue';

/**
 * An answer that succeeded, carrying the value a result strategy made.
 *
 * One method, not two. Since `interfaces@31.0.0` a success declares no
 * `getError` and a failure no `getResult`, so reaching either requires narrowing
 * on `ok` first — a forgotten check is a type error rather than an `undefined`
 * that reads like an empty answer.
 */
export function succeeded<T, E extends IAdtError = IAdtError>(
  value: T,
  sessionLost?: AdtSessionLoss,
  notModified?: true,
): IAdtResponse<T, E> {
  // The connection's mark of the answer the value was read from, beside the
  // value: it reaches the caller whatever reading made `value`. No key when
  // there is no mark, so a result reads as it did before the mark existed.
  // `notModified` likewise: only on a conditional read SAP answered `304`.
  const result = {
    value,
    ...(sessionLost === undefined ? {} : { sessionLost }),
    ...(notModified === undefined ? {} : { notModified }),
  };
  return {
    ok: true,
    getResult: () => result,
  };
}

/**
 * The answers to conditional reads: what `sendRead` got for a request it sent
 * with `If-None-Match`, resolved or attached to a throw. Held weakly, so an
 * answer is forgotten with the answer itself; read only by
 * {@link answeringExchange}, which answers such a `304` as `notModified` and
 * drops the mark as it reads it.
 */
const conditionalAnswers = new WeakSet<IAdtWireResponse>();

/**
 * Mark `answer` as the answer to a conditional read. Module-internal (not in
 * the package's index): called by `sendRead` alone.
 */
export function markConditionalAnswer(answer: IAdtWireResponse): void {
  conditionalAnswers.add(answer);
}

/**
 * Whether `answer` was marked as a conditional read's — and the mark gone with
 * the reading: a mark serves exactly one answer, so a connection that hands
 * the same object to a later request without `If-None-Match` gets no
 * `notModified` from it.
 */
function takeConditionalMark(answer: IAdtWireResponse): boolean {
  return conditionalAnswers.delete(answer);
}

/** An answer that failed, carrying what the error strategy made of it. */
export function failed<T, E extends IAdtError = IAdtError>(
  error: E,
): IAdtResponse<T, E> {
  return {
    ok: false,
    getError: () => error,
  };
}

/** What the transport attaches to a status it refused. */
interface IWithResponse {
  response?: IAdtWireResponse;
  message?: string;
  request?: { method?: string; url?: string };
}

/**
 * A refusal of the credential, as `@mcp-abap-adt/connection` raises it
 * (`AuthRefusedError`): an own `refusal` object naming its `kind` and `reason`,
 * an own `at` naming the moment, the wire's error — or the provider's throw — as
 * `cause`.
 *
 * Recognised by shape, not by `instanceof`: this package does not depend on the
 * connection, and a consumer may carry another copy of it. The shape is a
 * passthrough convention, not proof that the refusal was minted: anything that
 * carries it is passed on as it came, which is all this library does with it.
 * Only own data properties are read, so a getter is never run. A value with a
 * `response` of its own is a transport failure first and is not one of these.
 */
interface ICredentialRefusal {
  /** The response SAP refused the credential with, when SAP was asked. */
  readonly answered?: IWithResponse;
}

function credentialRefusal(error: unknown): ICredentialRefusal | undefined {
  // An inspection that throws (a Proxy's `getOwnPropertyDescriptor` trap) is
  // no refusal: no question asked of a thrown value throws on it.
  try {
    return readCredentialRefusal(error);
  } catch {
    return undefined;
  }
}

function readCredentialRefusal(error: unknown): ICredentialRefusal | undefined {
  if (ownValue(error, 'response') !== undefined) return undefined;
  const refusal = ownValue(error, 'refusal');
  if (
    typeof ownValue(refusal, 'kind') !== 'string' ||
    typeof ownValue(refusal, 'reason') !== 'string' ||
    typeof ownValue(error, 'at') !== 'string'
  ) {
    return undefined;
  }
  // One level down, and only there: the connection puts the wire's error as
  // the cause when SAP refused the credential, and the provider's own throw
  // when it never got that far. Only a 401 is SAP refusing the credential: a
  // provider's throw may carry a response of its own — an identity provider's
  // 400 invalid_grant — and that is not SAP answering.
  const cause = ownValue(error, 'cause');
  const response = ownValue(cause, 'response');
  if (ownValue(response, 'status') !== 401) return {};
  // The status was read as 401, so the shape is a wire answer's.
  if (!isWireResponse(response)) return {};
  return {
    answered: {
      response,
      request: requestTraceOf(ownValue(cause, 'request')),
    },
  };
}

/**
 * Whether `error` is the connection's credential refusal at all, whatever its
 * cause carries. connection 25.1.0 names no field that tells SAP's answer
 * apart from a provider's (its cause is a fact copy of either), so a caller
 * that must keep no provider text treats every one alike.
 *
 * Module-internal (not in the package's index).
 */
export function isCredentialRefusal(error: unknown): boolean {
  return credentialRefusal(error) !== undefined;
}

/**
 * Whether `error` is a credential refusal SAP was never asked about: the
 * connection's refusal with no `401` from SAP as its cause.
 *
 * Module-internal (not in the package's index). Every place in this library
 * that catches what a request threw asks this first, after its own cleanup, and
 * rethrows such a refusal as the same object — never converted, wrapped or
 * swallowed — so a caller walking many objects sees it and stops.
 */
export function isUnansweredCredentialRefusal(error: unknown): boolean {
  const refused = credentialRefusal(error);
  return refused !== undefined && refused.answered === undefined;
}

/**
 * The network code `error` was thrown with, when it is one of
 * `ADT_CONNECTION_CAUSES`; any other code, none, or a code that is not an own
 * data property is `undefined`.
 *
 * The thrown value comes from below the ADT conversation, outside the type
 * system, so `code` is read by {@link ownValue} — a getter is never run — and
 * compared with each listed code as it is. The message is never read: a code
 * is named only by a code.
 *
 * An inspection that throws (a Proxy's `getOwnPropertyDescriptor` trap) is no
 * cause: the classifier never throws on what was thrown at it, and without the
 * code the failure is the one it was before the cause existed.
 */
function connectionCauseOf(error: unknown): AdtConnectionCause | undefined {
  let code: unknown;
  try {
    code = ownValue(error, 'code');
  } catch {
    return undefined;
  }
  return ADT_CONNECTION_CAUSES.find((listed) => listed === code);
}

/**
 * What the RFC SDK said about the call `error` was thrown from, when it carries
 * a well-formed `rfc` (`IRfcErrorInfo`, the connection's field); anything else
 * is `undefined`.
 *
 * The thrown value is outside the type system, so every field is read by
 * {@link ownValue} — a getter is never run, an inherited field is not one —
 * and checked: `key` a string, `group` and `code` integers, `codeString` one of
 * `RFC_RCS`, found by comparison. One field that fails makes the whole `rfc`
 * absent: a partial one would claim facts the SDK did not report.
 *
 * The copy is a fresh plain object of exactly the four fields, so nothing else
 * the thrown value's `rfc` held, and no later change to it, reaches the
 * failure. An inspection that throws (a Proxy's trap) is no `rfc`: the
 * classifier never throws on what was thrown at it.
 */
function rfcOf(error: unknown): IRfcErrorInfo | undefined {
  try {
    const rfc = ownValue(error, 'rfc');
    const key = ownValue(rfc, 'key');
    const group = ownValue(rfc, 'group');
    const code = ownValue(rfc, 'code');
    const named = ownValue(rfc, 'codeString');
    const codeString = RFC_RCS.find((listed) => listed === named);
    if (
      typeof key !== 'string' ||
      typeof group !== 'number' ||
      !Number.isInteger(group) ||
      typeof code !== 'number' ||
      !Number.isInteger(code) ||
      codeString === undefined
    ) {
      return undefined;
    }
    return { key, group, code, codeString };
  } catch {
    return undefined;
  }
}

/** The connection's session error codes, as a list to compare with. */
const SESSION_ERROR_CODES: ReadonlyArray<AdtSessionErrorCode> =
  Object.values(ADT_SESSION_ERROR);

/**
 * The connection's session error code `error` was thrown with, when it is one
 * of `ADT_SESSION_ERROR`; any other code, none, or a code that is not an own
 * data property is `undefined`.
 *
 * Read like {@link connectionCauseOf}: by {@link ownValue} — a getter never
 * runs — and found by comparison, so the answer is typed by the list itself.
 * An inspection that throws (a Proxy's trap) is no code.
 */
function sessionErrorOf(error: unknown): AdtSessionErrorCode | undefined {
  let code: unknown;
  try {
    code = ownValue(error, 'code');
  } catch {
    return undefined;
  }
  return SESSION_ERROR_CODES.find((listed) => listed === code);
}

/**
 * The connection's `sessionLost` mark on what was thrown: SAP's refusal of a
 * request whose answer showed the session replaced. Connection 23.0.0 sets it
 * as an own data property — on the refusal itself, or on an object layered
 * over a frozen refusal — so it is read by {@link ownValue} and kept only when
 * it is `ADT_SESSION_REPLACED`. An inspection that throws is no mark.
 */
export function sessionLostOf(error: unknown): AdtSessionLoss | undefined {
  let mark: unknown;
  try {
    mark = ownValue(error, 'sessionLost');
  } catch {
    return undefined;
  }
  return mark === ADT_SESSION_ERROR.SESSION_REPLACED ? mark : undefined;
}

/**
 * The connection's `sessionLost` on an answer, as a field to spread — none when
 * the answer carries no mark. The answer is the connection's
 * `IAdtWireResponse`, typed by its contract, so the field is read as typed.
 */
export function markOf(
  answer: IAdtWireResponse | undefined,
): Pick<IAdtError, 'sessionLost'> {
  const sessionLost = answer?.sessionLost;
  return sessionLost === undefined ? {} : { sessionLost };
}

/**
 * The verdict on a refusal a connection resolved instead of rejecting: what
 * {@link recogniseFailure} made of `{ message, response }`, read from the typed
 * answer instead of through `unknown` — a connection failure naming the
 * status, with the answer when its status is an integer.
 *
 * The request is the one the answer carries: `withRequestTrace`, which wraps
 * every connection the clients are given, puts what was sent (`method`,
 * `url`) on every answer it resolves — the same request it writes onto a
 * refusal that was thrown, so a resolved refusal names its request exactly
 * where a thrown one does. Read by `requestOf`: `IAdtWireResponse.request` is
 * typed `unknown`, so only its string `method` and `url`, and an answer
 * carrying neither names no request.
 */
function resolvedRefusal(wire: IAdtWireResponse): IAdtError {
  return {
    origin: 'connection',
    message: `Request failed with status code ${wire.status}`,
    response: Number.isInteger(wire.status) ? wire : undefined,
    request: requestOf(wire),
  };
}

/**
 * The default error strategy: what this library recognises as a failure.
 *
 * Origin is not decoration — the two have different remedies, and a caller
 * cannot act on "something went wrong". A refusal is answered by asking the
 * server something else; a connection failure by authenticating or restoring
 * reachability.
 *
 * **An `AdtParseError` is not recognised here, and that is deliberate.** A
 * document this library could not read is its own failure, not the server's, and
 * `interfaces@31.0.0` removed `'parse'` from `AdtFailureOrigin` for that reason:
 * a strategy is free to read an answer any way it likes, or not to parse at all.
 * Thrown by a reading, it is not caught by {@link answering} and surfaces as
 * itself; thrown inside the request, it falls through to `'connection'` like
 * anything else from below.
 */
export function recogniseFailure(error: unknown): IAdtError {
  if (error instanceof AdtSAPError) {
    // A refusal read from a 2xx document: the answer it was read from is the
    // connection's `IAdtWireResponse`, typed, so its mark is read as typed.
    return {
      origin: 'refusal',
      message: error.message,
      adtType: error.adtType,
      namespace: error.namespace,
      response: error.response,
      request: error.request,
      ...markOf(error.response),
    };
  }

  // SAP refused the credential and the provider could not renew it: SAP's
  // answer, carried by the connection as the refusal's cause, is the failure,
  // in the refusal's own words.
  const answered = credentialRefusal(error)?.answered;
  if (answered) {
    return {
      origin: 'connection',
      message:
        asString(propertyOf(error, 'message')) ?? 'The credential was refused',
      response: answered.response,
      request: answered.request,
    };
  }

  // Everything else reached us from below the ADT conversation: a status the
  // transport refused, a socket that would not open, a session that is gone.
  // Each field of the thrown value only with the shape its field has (the
  // owner's decision D4 of #304).
  const carriedMessage = asString(propertyOf(error, 'message'));
  const carriedResponse = propertyOf(error, 'response');
  const carried = {
    message: carriedMessage,
    response: isWireResponse(carriedResponse) ? carriedResponse : undefined,
    request: requestTraceOf(propertyOf(error, 'request')),
  };
  // The network code, by code alone, so a caller can say "no connection"
  // without reading the message. Absent unless it is a listed one.
  const connectionCause = connectionCauseOf(error);
  // What the RFC SDK said, by its fields, so a caller can tell "the system
  // closed the conversation" (`RFC_CLOSED`) without reading the message.
  // Present whenever the thrown value carries a well-formed one, whatever else
  // it carries; absent otherwise (an HTTP wire's errors carry none).
  const rfc = rfcOf(error);
  // What the connection said about the SAP session, by its fields, so a
  // caller tells a spent connection without reading the message: the session
  // code it was thrown with, and the mark of a refusal whose answer showed
  // the session replaced. On a layered refusal only the mark is the object's
  // own; its code is SAP's HTTP code, never a session code.
  const sessionError = sessionErrorOf(error);
  const sessionLost = sessionLostOf(error);
  return {
    origin: 'connection',
    message:
      carried?.message ??
      (typeof error === 'string' ? error : 'The request did not complete'),
    response: carried?.response,
    // The request, when whatever threw attached one. Omitting it here left the
    // most common failure — a status the transport refused — as the one a
    // caller could not locate in a chain of six.
    request: carried?.request,
    ...(connectionCause === undefined ? {} : { connectionCause }),
    ...(rfc === undefined ? {} : { rfc }),
    ...(sessionError === undefined ? {} : { sessionError }),
    ...(sessionLost === undefined ? {} : { sessionLost }),
  };
}

/**
 * The failure strategy that never finds one.
 *
 * Every exchange that produced an answer comes back as a success carrying that
 * answer, refusals included, so a caller can read the body themselves — a 403
 * with an exception document is the document, not an `IAdtError` with the
 * document buried a field down.
 *
 * This package ships no reading that turns such a body into a verdict. Which
 * documents count as a refusal depends on the system and on what the caller is
 * about to do, so the decision is theirs and this is how they take all of it.
 *
 * `answering` still fails a request that returned nothing at all. There is no
 * answer to read, and a success built from none would be a lie the type cannot
 * catch.
 */
export const nothingIsARefusal: IAnalyse<IAdtError> = () => ADT_NO_FAILURE;

/**
 * Run one request and compose the two strategies over its answer.
 *
 * The three arguments are the three things involved and nothing else: the
 * request, the reading, and the caller's own verdict.
 *
 * | what happened | wire in hand | default verdict | `analyse` may clear it | result |
 * |---|---|---|---|---|
 * | returned, 2xx | yes | none | — | the value, or a failure if `analyse` names one |
 * | returned, status outside 2xx | yes | `recogniseFailure` | **yes** | cleared → the value read from that same wire |
 * | threw, response attached | yes | `recogniseFailure` | **yes** | cleared → the value read from that same wire |
 * | threw, no response | **no** | `recogniseFailure` | **no** | always a failure |
 * | credential refused, SAP answered `401` | **no** | `recogniseFailure`, SAP's response | **no** | always a failure |
 * | credential refused, SAP not asked | — | — | — | **rejects** with the refusal as it came |
 *
 * **A conditional read's `304` is an answer.** A `304` whose answer
 * `sendRead` marked as a conditional read's (the request carried
 * `If-None-Match`) — resolved by a connection that admitted it, or thrown with
 * the answer attached by one that does not honour `admitNotModified` — is a
 * success carrying `notModified: true`, read from that answer; `analyse` is
 * not asked to judge its empty body. Any other `304`, and every other status
 * of a conditional read, keeps the rows above.
 *
 * SAP answered only when the refusal's cause carries a response of status
 * `401` (`cause.response.status`, one level down). Any other status there — an
 * identity provider's `400 invalid_grant` a provider threw — is the provider's,
 * not SAP's, and the refusal rejects.
 *
 * **A credential refusal SAP never saw is not an answer.** The connection
 * raises one when the credential provider says no before the request reaches
 * SAP — a login that ended, a token the identity provider will not renew.
 * There is nothing to read and nothing to analyse, and every further request
 * would ask the provider again, so it rejects with the same object instead of
 * coming back as a failure. A credential SAP refused (a `401` the provider
 * could not renew) is SAP's answer: it comes back as a failure carrying that
 * response, and, the response being SAP's verdict on the credential and not a
 * document, `analyse` cannot clear it.
 *
 * **A verdict can only be cleared when there is an answer to read.** A socket
 * that would not open, a session that is gone, an authentication that failed —
 * none carries an answer, so there is nothing for the result strategy to read
 * and no honest success to build. `analyse` is still consulted, for the record,
 * but its `ADT_NO_FAILURE` cannot turn "nothing came back" into a value.
 *
 * **The reading runs outside the classification.** An exception from `read` is
 * not caught: `recogniseFailure` would call it a connection failure, which tells
 * a caller to reauthenticate over a defect in a parser — advice pointing at the
 * wrong system entirely. A document this library cannot read is its own failure
 * and surfaces as itself.
 */
export function answering<T, E extends IAdtError>(
  run: () => Promise<IAdtWireResponse>,
  read: IResultStrategy<T>,
  analyse: IAnalyse<E>,
): Promise<IAdtResponse<T, E | IAdtError>>;
export function answering<T>(
  run: () => Promise<IAdtWireResponse>,
  read: IResultStrategy<T>,
  analyse?: IAnalyse,
): Promise<IAdtResponse<T>>;
export async function answering<T, E extends IAdtError = IAdtError>(
  run: () => Promise<IAdtWireResponse>,
  read: IResultStrategy<T>,
  analyse?: IAnalyse<E>,
): Promise<IAdtResponse<T, E | IAdtError>> {
  return answeringExchange(
    async () => ({ answer: await run() }),
    read,
    analyse,
  );
}

/**
 * What a member hands {@link answeringExchange}: the answer its request got,
 * and — only where the answer alone cannot be judged — the facts it read
 * beside it, or the failure of that read.
 */
export interface IAdtExchange {
  /** The answer to the member's request; the result is read from it. */
  readonly answer: IAdtWireResponse;
  /** Facts read after the answer, handed to `analyse` as its third parameter. */
  readonly context?: IAdtAnalyseContext;
  /**
   * A read after the answer that failed: the default verdict, which only
   * `analyse` may clear. The answer stays the one the result is read from.
   */
  readonly failure?: IAdtError;
}

/**
 * {@link answering} for a member whose answer is judged with facts read
 * after it: `analyse` gets the exchange's `context` as its third parameter,
 * and a failed read (`failure`) is the verdict it starts from. Every other
 * row of {@link answering}'s table holds as it is, the conditional read's included.
 */
export function answeringExchange<T, E extends IAdtError>(
  run: () => Promise<IAdtExchange>,
  read: IResultStrategy<T>,
  analyse: IAnalyse<E>,
): Promise<IAdtResponse<T, E | IAdtError>>;
export function answeringExchange<T>(
  run: () => Promise<IAdtExchange>,
  read: IResultStrategy<T>,
  analyse?: IAnalyse,
): Promise<IAdtResponse<T>>;
export async function answeringExchange<T, E extends IAdtError = IAdtError>(
  run: () => Promise<IAdtExchange>,
  read: IResultStrategy<T>,
  analyse?: IAnalyse<E>,
): Promise<IAdtResponse<T, E | IAdtError>> {
  let wire: IAdtWireResponse | undefined;
  let verdict: IAdtError | AdtNoFailure = ADT_NO_FAILURE;
  let context: IAdtAnalyseContext | undefined;
  // The connection's mark of the member's own request: on the refusal it
  // threw (connection 23.0.0 marks the error, not its response), else on the
  // answer it resolved. A success read from that answer carries it.
  let lost: AdtSessionLoss | undefined;
  // SAP's "not modified" to a read sent with `ifNoneMatch`: an answer, not a
  // refusal, and not a body for `analyse` to judge.
  let notModified = false;

  try {
    const exchange = await run();
    wire = exchange.answer;
    lost = wire.sessionLost;
    context = exchange.context;
    const conditional = takeConditionalMark(wire);
    if (exchange.failure) {
      verdict = exchange.failure;
    } else if (wire.status === 304 && conditional) {
      notModified = true;
    } else if (wire.status < 200 || wire.status >= 300) {
      // A refusal a connection resolved instead of rejecting — outside the
      // connection contract, which rejects on SAP's refusal — is still SAP's
      // refusal: the default verdict is the one it would have had thrown.
      verdict = resolvedRefusal(wire);
    }
  } catch (error: unknown) {
    // The provider refused before SAP said anything: no answer exists to come
    // back, and every further request would only ask the provider again. It is
    // thrown as it came — the same object, before any strategy sees it.
    if (isUnansweredCredentialRefusal(error)) throw error;
    // The thrown value is outside the type system: its answer is taken only
    // with a wire answer's shape, its status an integer.
    const thrown = propertyOf(error, 'response');
    wire = isWireResponse(thrown) ? thrown : undefined;
    lost = sessionLostOf(error) ?? wire?.sessionLost;
    const conditional = wire !== undefined && takeConditionalMark(wire);
    // A connection that does not honour `admitNotModified` throws the `304`
    // with the answer attached: under `ifNoneMatch` it is the same answer.
    if (wire !== undefined && wire.status === 304 && conditional) {
      notModified = true;
    } else {
      verdict = recogniseFailure(error);
    }
  }

  if (notModified && wire !== undefined) {
    // Outside any catch, like the reading below.
    return succeeded<T, E | IAdtError>(read(wire), lost, true);
  }

  // The failure is `analyse`'s own `E`, or the library's `IAdtError` where it
  // falls back to its own verdict — no strategy was supplied, or nothing came
  // back for one to read (C3 of #304): the answer is typed `E | IAdtError`.
  if (analyse) {
    // The facts only where a member read some: every other member calls
    // `analyse` with the two arguments it always had.
    const overruled =
      context === undefined
        ? analyse(verdict, wire)
        : analyse(verdict, wire, context);
    if (overruled !== ADT_NO_FAILURE) {
      return failed<T, E | IAdtError>(overruled);
    }
  } else if (verdict !== ADT_NO_FAILURE) {
    return failed<T, E | IAdtError>(verdict);
  }

  if (!wire) {
    // Cleared, but nothing came back. Enforced here rather than left to the
    // caller: a success built from no answer would be a lie the type cannot
    // catch, so the original verdict stands. A strategy that adds fields has
    // none to add about a request that never arrived.
    return failed<T, E | IAdtError>(
      verdict === ADT_NO_FAILURE
        ? {
            origin: 'connection',
            message: 'The request did not complete, and carried no answer',
          }
        : verdict,
    );
  }

  // Outside any catch, on purpose. The reading's own exception is the reading's.
  return succeeded<T, E | IAdtError>(read(wire), lost);
}

/**
 * The value, or the failure raised — the boundary with code not yet on the
 * contract.
 *
 * Every use is a place that has not migrated, which makes the remaining work
 * countable instead of invisible. When a caller does migrate, the fix is to
 * delete the call and read the answer.
 */
export async function orThrow<T>(
  answer: IAdtResponse<T> | Promise<IAdtResponse<T>>,
): Promise<T> {
  const response = await answer;
  if (response.ok) {
    return response.getResult().value;
  }
  // The failure carries no `cause` since interfaces@31.0.0 — what a library
  // threw inside itself is not part of what a consumer reads — so the message
  // is what crosses this seam.
  throw new Error(response.getError().message);
}
