/**
 * What a member answers with, once the envelope stops being the answer.
 *
 * `IAdtResponse` used to be the transport frame — status, headers, body — handed
 * to a caller as though it were a result. Decisions 13 to 19 are all consequences
 * of that one thing, and this is the shape they arrive at: **a response says
 * whether there is a result and whether there is an error, and both are
 * contracts.**
 *
 * ```typescript
 * const answer = await utils.search({ query: 'ZCL_*' });
 *
 * if (answer.ok) {
 *   answer.getResult().value;    // whatever this implementation reads
 * } else {
 *   answer.getError().origin;    // connection, refusal
 *   answer.getError().message;   // what SAP said, when SAP said anything
 * }
 * ```
 *
 * **Why two methods and not one.** A result can be a normal answer or a failure,
 * and a contract that names only the first pushes the second somewhere the
 * compiler cannot see — which is the family of defects this line of decisions
 * came from, restated as a type. Here a caller cannot reach a result without the
 * contract having told them an error is a thing that exists.
 *
 * **Why the error is a contract and not a class.** A consumer swapping in their
 * own implementation must be able to produce a failure this package describes,
 * and `instanceof` against a class shipped from here would make "swap in your
 * own" untrue. The classes that *are* these shapes live in
 * `@mcp-abap-adt/adt-clients`, where a consumer takes them from if they want
 * `instanceof` as a convenience.
 */

import type {
  AdtSessionErrorCode,
  AdtSessionLoss,
  IAdtWireResponse,
  IRfcErrorInfo,
} from '@mcp-abap-adt/interfaces-adt-connection';

/**
 * What an error strategy answers when the answer is **not** a failure.
 *
 * A token, not `undefined`. Until 31.0.0 `analyse` answered
 * `IAdtError | undefined`, where `undefined` had to mean two different things —
 * "there is no strategy here" for the optional field, and "this is not a
 * failure" for its result. A reader could not tell which, and neither could a
 * type: absence is not a verdict, and a verdict of "fine" is a thing a strategy
 * says, so it is named.
 *
 * ```typescript
 * analyse: (verdict) => isMissingObject ? ADT_NO_FAILURE : verdict
 * ```
 */
export const ADT_NO_FAILURE = 'adt:no-failure' as const;

/** The type of {@link ADT_NO_FAILURE}, for a strategy's signature. */
export type AdtNoFailure = typeof ADT_NO_FAILURE;

/**
 * Where a failure came from — **on the server's side of the wire**.
 *
 * A caller cannot act on "something went wrong". Reauthenticating and asking the
 * server something else are different days of work, and flattening them into one
 * message makes the caller guess which.
 *
 * **Two, not three.** `'parse'` was here until 31.0.0, for an answer that
 * arrived and could not be read. That is a failure *inside an implementation*,
 * and this contract describes what came from the server: a strategy is free to
 * read an answer any way it likes — or not to parse at all — so a category
 * naming a step it may never take is one it cannot honour. What an
 * implementation does when its own reading fails is its business, and it may
 * throw.
 */
export type AdtFailureOrigin =
  /** No usable answer exists — unreachable host, expired session, no authority. */
  | 'connection'
  /** SAP answered, about this object, and said no. */
  | 'refusal';

/**
 * The network codes a request may fail with when no connection carried it to
 * an answer: the system refused or reset the connection, its name did not
 * resolve (`ENOTFOUND`, or `EAI_AGAIN` while the resolver could not answer),
 * the connection timed out, no route reached the host, or a write went to a
 * socket the server had already reset (`EPIPE` — measured on an established
 * connection, where the request's write met the reset before any answer).
 *
 * A closed list: an `origin: 'connection'` failure names its cause only when
 * the code it was thrown with is one of these ({@link IAdtError.connectionCause}),
 * so a consumer can say "no connection" from a code rather than from words.
 * Node's own codes, as a socket or the resolver raises them.
 *
 * **No TLS codes.** A TLS failure is a handshake that took place and was
 * refused, with its own remedy, and the codes for it are listed in
 * `@mcp-abap-adt/interfaces-auth` (`TLS_FAILURE_CODES`), which this package
 * does not depend on.
 */
export const ADT_CONNECTION_CAUSES = [
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EPIPE',
] as const;

/** One of {@link ADT_CONNECTION_CAUSES}. */
export type AdtConnectionCause = (typeof ADT_CONNECTION_CAUSES)[number];

/**
 * A failure, whichever strategy produced it.
 *
 * Every error strategy returns this — the shipped ones and a consumer's own. What
 * a strategy chooses is **how much of it to fill in**, not whether to be it: a
 * `brief` strategy answers `origin` and `message`, a `full` one adds the response,
 * the request and the server's own classification. A caller writes against this
 * once and reads whatever their strategy chose to provide.
 *
 * Two fields are required because they are the least a failure can say and still
 * be actionable: what kind of failure it was, and what was said about it.
 *
 * **The point is that the methods do not change.** An implementation may fill
 * this in however it likes — parse the document differently, classify `origin`
 * by its own rules, decide what "brief" means for the systems it talks to — and
 * a consumer's code is untouched, because what they call and what they read is
 * the same either way. That is the difference between a contract and a shape
 * agreed by luck.
 *
 * Everything here is what the library was given rather than what it concluded.
 * The one judgement in it is `origin`, and that judgement is the strategy's —
 * replace the strategy and it goes with it.
 */
export interface IAdtError {
  /** Which of the two this is. */
  readonly origin: AdtFailureOrigin;

  /**
   * What SAP said, verbatim where SAP said anything.
   *
   * Not a summary and not a translation. A refusal that names the user holding a
   * lock is only useful if that name survives. The document it was read out of
   * is `response.data`.
   */
  readonly message: string;

  /**
   * `<type id="…">` — the server's own classification, when it gave one.
   *
   * Derived from the document and kept anyway: it is the one part every consumer
   * would otherwise parse out for themselves, and it is the server's word rather
   * than ours. The document itself is not repeated — it is `response.data`, and
   * two fields for one thing is the fault this design has been removing.
   */
  readonly adtType?: string | undefined;

  /** `<namespace id="…">`, when the document names one. */
  readonly namespace?: string | undefined;

  /** The response it arrived on, when an answer arrived at all. */
  readonly response?: IAdtWireResponse | undefined;

  /**
   * The call that produced it.
   *
   * A chain issues several: `delete()` sends two, `create()` six. "Object is
   * locked" means a different thing depending on which asked, and a caller
   * cannot analyse what they cannot locate.
   */
  readonly request?:
    | {
        readonly method?: string | undefined;
        readonly url?: string | undefined;
      }
    | undefined;

  /**
   * The failure's own code, when the strategy names one.
   *
   * {@link AdtObjectErrorCodes} holds the constants. It is here because the
   * contract promises specific failures in specific places — a version resource
   * a system does not expose is `UNSUPPORTED_OPERATION`, and a lock another user
   * holds is `LOCK_FAILED` — and until 30.0.0 those promises were made by
   * members that threw, so a consumer read the code off whatever was caught.
   * With nothing throwing, a promise the failure contract cannot carry is a
   * promise no consumer can keep without a cast.
   *
   * Optional, like `adtType` and `namespace` beside it: what a strategy chooses
   * is how much of this to fill in, not whether to be it. A `brief` strategy may
   * answer `origin` and `message` alone.
   *
   * ```typescript
   * const answer = await versionable.getVersions({ className: 'ZCL_X' });
   * if (!answer.ok && answer.getError().code === AdtObjectErrorCodes.UNSUPPORTED_OPERATION) {
   *   // this type has no version resource — ask something else
   * }
   * ```
   */
  readonly code?: string | undefined;

  /**
   * The network code an `origin: 'connection'` failure was thrown with, when it
   * is one of {@link ADT_CONNECTION_CAUSES}; absent for any other code, for no
   * code, and for a refusal.
   *
   * The cause by its code alone — no address, no message — so a consumer can
   * answer "no connection" without reading text:
   *
   * ```typescript
   * const answer = await utils.search({ query: 'ZCL_*' });
   * if (!answer.ok && answer.getError().connectionCause !== undefined) {
   *   // the request reached no answer: the system is not reachable
   * }
   * ```
   *
   * Optional, like the fields above it: a strategy that does not name the
   * cause still conforms. `| undefined` so an object holding the key with no
   * value — which conformed before the field existed — still conforms under
   * `exactOptionalPropertyTypes`.
   */
  readonly connectionCause?: AdtConnectionCause | undefined;
  /**
   * What the RFC SDK said, when an `origin: 'connection'` failure was thrown
   * by an RFC call that carried it ({@link IRfcErrorInfo}, the connection's
   * `rfc`); absent for an HTTP failure, for a refusal, and when the thrown
   * value carried no such fields.
   *
   * Read the outcome from its fields, never from `message`:
   *
   * ```typescript
   * const answer = await debuggerApi.terminateDebugger();
   * if (!answer.ok && answer.getError().rfc?.codeString === 'RFC_CLOSED') {
   *   // the system closed the RFC conversation
   * }
   * ```
   *
   * Optional, like `connectionCause`: a strategy that does not carry it still
   * conforms; `| undefined` for `exactOptionalPropertyTypes`.
   */
  readonly rfc?: IRfcErrorInfo | undefined;
  /**
   * The connection's session error code an `origin: 'connection'` failure was
   * thrown with, when it is one of `ADT_SESSION_ERROR`
   * (`@mcp-abap-adt/interfaces-adt-connection`); absent for any other code,
   * for no code, and for a refusal.
   *
   * Read which session failure it was from the field, never from `message`:
   *
   * ```typescript
   * const answer = await debuggerApi.terminateDebugger();
   * if (
   *   !answer.ok &&
   *   answer.getError().sessionError === ADT_SESSION_ERROR.NOT_CONNECTED
   * ) {
   *   // the connection has no usable session: the instance is spent
   * }
   * ```
   *
   * Separate from {@link code}, which is the strategy's failure code. Optional,
   * like `connectionCause`; `| undefined` for `exactOptionalPropertyTypes`.
   */
  readonly sessionError?: AdtSessionErrorCode | undefined;
  /**
   * Present when the request this failure answers was answered with the SAP
   * session replaced — the connection's `sessionLost` on its refusal or on the
   * answer the refusal was read from: the answer is SAP's, and the
   * connection's session is gone with it. Absent otherwise.
   *
   * ```typescript
   * if (!answer.ok && answer.getError().sessionLost !== undefined) {
   *   // SAP's answer stands; this connection cannot be used again
   * }
   * ```
   *
   * Optional; `| undefined` for `exactOptionalPropertyTypes`.
   */
  readonly sessionLost?: AdtSessionLoss | undefined;
}

/**
 * The answer to a call: a result **or** a failure, never both and never neither.
 *
 * A union rather than one shape with two optional halves, and that is not a
 * detail. Two independently-optional methods let an implementation answer both
 * or answer nothing, and — worse — checking one does not narrow the other, so
 * the claim "a caller cannot reach a result without being told an error exists"
 * was a sentence in a comment rather than a thing the compiler did.
 *
 * ```typescript
 * const answer = await utils.search({ query: 'ZCL_*' });
 *
 * if (answer.ok) {
 *   answer.getResult().value;    // the value — not `| undefined`
 * } else {
 *   answer.getError().origin;    // IAdtError — not `| undefined`
 * }
 * ```
 *
 * `ok` exists because TypeScript cannot narrow an object from what a method
 * returns. It is the smallest thing that makes the guarantee real: one field,
 * and both methods stop being maybes.
 *
 * **A strategy chooses how much, never what it is.** `brief`, `medium` and
 * `full` are three amounts of one contract, so a caller writes against
 * `IAdtError` once and reads whatever their strategy provided.
 *
 * **The type parameter has no default.** A member answering `IAdtResponse` and
 * promising nothing is the free type this design refuses, reached by omission.
 */
export interface IAdtSuccess<TValue> {
  readonly ok: true;
  getResult(): IAdtResult<TValue>;
}

/*
 * Each half declares only its own method, and that is the point.
 *
 * Until 31.0.0 a success also declared `getError(): undefined` and a failure
 * `getResult(): undefined`, so both were callable on the union and answered a
 * sentinel. A caller who forgot to check `ok` got `undefined` back and compiled.
 * Now they do not: reaching either method requires narrowing first, which is the
 * guarantee this shape exists for — a forgotten check is a type error, not a
 * value that looks like an empty answer.
 */

/** The other half of {@link IAdtResponse}: a failure, and no result. */
export interface IAdtFailure<TError extends IAdtError = IAdtError> {
  readonly ok: false;
  getError(): TError;
}

/**
 * A result, as the contract it is — the other half of the pair with
 * {@link IAdtError}.
 *
 * **The two halves are not symmetric in how they vary, and saying otherwise was
 * wrong.** An error strategy varies the *fullness of one contract*: `IAdtError`
 * has two required fields and the rest optional, so `brief` and `full` are
 * genuinely two amounts of it. A result cannot work that way: a hit shape with
 * a required `description` cannot be returned with fewer fields without the
 * compiler refusing.
 *
 * A result strategy varies **`T` itself**, and `T` follows the strategy the
 * implementation was constructed with (decision 22):
 * `IAdtInformationSystem<MyHits, …>` answers `IAdtResponse<MyHits>` from the
 * same `search(criteria)` call, and another implementation answers its own. A shipped `brief` is a shipped reading with a
 * narrower result contract, not the same contract half-filled.
 *
 * Until 30.0.0 this said "the strategy overload", and four members took a parser
 * at the call. They do not any more — a per-call parser is a second signature
 * every implementer owes whether or not their callers use it.
 *
 * So what does this interface buy beyond `value`? It is the **named half of an
 * answer**, the counterpart to `IAdtError`, and it is where anything a result
 * needs to say *about itself* goes — since 27.3.0 `sessionLost`, the
 * connection's word about the request the value was read from — stated as a
 * contract, which is decision 19's rule for what a result may carry. What it must never hold is the
 * transport frame: a `response` field was in the first draft and put `status`,
 * `headers` and `data` back inside every result under one more layer of nesting.
 *
 * A caller who wants the document asks for it the way decision 19 says: a result
 * strategy of their own that answers the document, in a member whose contract
 * says that is what it gives.
 *
 * A bare `T` was tried here and is wrong for the reason a bare `TError` was
 * wrong: a member that hands back an unwrapped value has no room to say anything
 * about it, so "how much" becomes a question only the error side can ask. Both
 * sides of an answer are contracts, or neither is.
 */
export interface IAdtResult<T> {
  /** What the member promised — whatever this implementation reads. */
  readonly value: T;
  /**
   * Present when the request whose answer this result was read from was
   * answered with the SAP session replaced — the connection's `sessionLost` on
   * that answer. SAP's answer stands — `value` is what the result strategy read
   * from it — and the connection's session is gone with it, so the next
   * request on it fails. Absent otherwise.
   *
   * The connection's word about the request, not a reading of the document, so
   * it is here and not in `value`: it reaches the caller whatever result
   * strategy made `value`.
   *
   * ```typescript
   * if (answer.ok && answer.getResult().sessionLost !== undefined) {
   *   // use the value; open a new connection for what comes next
   * }
   * ```
   *
   * Optional; `| undefined` for `exactOptionalPropertyTypes`.
   */
  readonly sessionLost?: AdtSessionLoss | undefined;
  /**
   * Present only when the read was sent with `ifNoneMatch` and SAP answered
   * `304`: what the caller holds is still current. `value` is then the member's
   * reading of an empty body, and the caller keeps what it holds. A read sent
   * without `ifNoneMatch` never carries it.
   *
   * Optional; `| undefined` for `exactOptionalPropertyTypes`.
   */
  readonly notModified?: true | undefined;
}

/**
 * How an answer becomes a value.
 *
 * {@link IAdtResult} says a result has a value; this says where that value came
 * from. One endpoint serves callers who want very different amounts of it — an
 * MCP server passing the answer to a language model, where size is a budget; a
 * backup tool that must keep the document byte for byte; a script that wants two
 * fields — and none of those readings is more correct than the others.
 *
 * So the reading is not the library's. It is injected into the implementation
 * once, and the member's result type follows it (decision 22). What is *not*
 * offered is a second member per reading — that is decision 16 — nor a parse
 * argument at the call, which was tried across 23 members and reverted.
 *
 * **It is handed the whole answer, not the body.** A reading may need the status
 * or a header, and {@link IAdtOperationOptions.analyse}, the strategy on the
 * error axis, already takes the answer for the same reason. The two axes are
 * symmetric: one decides whether an answer is a failure at all, the other what a
 * non-failure becomes.
 *
 * **It sees this member's own answer.** Requests an implementation issues on the
 * way — to obtain a node id, a scope document, a token — are its own business and
 * reach the consumer only as failures.
 *
 * ```typescript
 * const raw: IResultStrategy<string> = (answer) => String(answer.data);
 * ```
 */
export type IResultStrategy<T> = (answer: IAdtWireResponse) => T;

/**
 * What a member answers with.
 *
 * The direction for all of them, and reached member by member — decision 19 says
 * nothing forces them to move together. As of 28.0.0 the 22 asynchronous members
 * of `IAdtUtilities` have; 169 elsewhere have not, and still answer their result
 * or a frame directly. Each converges when it is next touched.
 *
 * **Both halves are parameters, and both are constrained to their contract.**
 * That is the difference between a type parameter and a free one: an
 * implementation may hand back `IAdtError & { retryAfter: number }` and say so in
 * the type, and a caller written against `IAdtError` still reads it. Fixing the
 * error half at `IAdtError` — which the first version did — left an
 * implementation with no way to describe what it actually returns, which is the
 * opposite of "swap in your own".
 *
 * `TValue` is what the member promised, typed all the way through: a caller
 * reads `getResult().value` and gets that value typed, never a cast. `IAdtResult`
 * is the contract carrying it, and it is not written at the call site — a member
 * that adds nothing writes `IAdtResponse<TValue>` and no more.
 *
 * `TError` defaults to `IAdtError` and is constrained to it, which is what keeps
 * two implementations of one member interchangeable: a caller may read more than
 * the contract if their implementation offers more, and never less.
 */
export type IAdtResponse<TValue, TError extends IAdtError = IAdtError> =
  | IAdtSuccess<TValue>
  | IAdtFailure<TError>;
