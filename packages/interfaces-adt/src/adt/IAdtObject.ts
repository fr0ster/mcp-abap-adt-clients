/**
 * Operation options, version entries and error codes shared by the capability
 * atoms.
 *
 * The wide `IAdtObject` this file was named for was removed in 29.0.0; what an
 * object can do is now stated by the atoms it declares in `IAdtCapabilities.ts`.
 * Nothing here declares an operation — these are the pieces the atoms refer to:
 * {@link IAdtOperationOptions} carries the strategy a caller injects,
 * a version history's entries are the implementation's since 31.0.0, and
 * {@link AdtObjectErrorCodes} names failures a strategy can put in
 * {@link IAdtError.code}.
 */

import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import type { AdtNoFailure, IAdtError } from './IAdtResponse';

/**
 * The codes a failure can name itself by.
 *
 * **No member of this contract throws** since 30.0.0 — which is about what the
 * server's answer becomes, not about what an implementation does when its own
 * reading fails. Every member answers
 * {@link IAdtResponse}, so a failure comes back rather than flying past, and it
 * is read from the contract:
 *
 * ```typescript
 * const answer = await adtObject.read({ className: 'ZTEST' });
 *
 * if (answer.ok) {
 *   answer.getResult().value;    // what the endpoint produced
 * } else {
 *   const failure = answer.getError();
 *   failure.origin;              // 'connection' | 'refusal'
 *   failure.message;             // what SAP said, in SAP's words
 *   failure.code;                // one of these, when the strategy named one
 *   failure.response;            // the answer it was read from, untouched
 * }
 * ```
 *
 * These are for the failures the contract promises in a specific place, where
 * `origin` alone cannot tell two apart: a version resource a system does not
 * expose is `UNSUPPORTED_OPERATION` rather than merely a refusal, and a lock
 * another user holds is `LOCK_FAILED`. A consumer branches on the code without a
 * cast, which until 30.0.0 they could not — the promise was made by members that
 * threw, and the failure contract had nowhere to carry it.
 *
 * `code` is optional, and deliberately: what a strategy chooses is how much of a
 * failure to fill in, not whether to be one. An implementation is free to name
 * codes of its own beside these; this package ships no error class to narrow
 * with, because a contract says what a thing is and shipping a class from it
 * would make "use your own implementation" untrue for that piece.
 *
 * Note what is *not* among them: "not found". ADT answers a request for a
 * missing object with **200 and an empty body** rather than a 404, so absence is
 * not a failure this library can report on its own authority — a read-modify-write
 * must treat it as one, since writing back what it read erases the object, while
 * a listing must treat it as an empty list. That reading is supplied through
 * {@link IAdtOperationOptions.analyse}.
 */
export const AdtObjectErrorCodes = {
  /** Object not found (404) */
  OBJECT_NOT_FOUND: 'ADT_OBJECT_NOT_FOUND',
  /** Object not ready yet (400) - e.g., just created, not available for reading */
  OBJECT_NOT_READY: 'ADT_OBJECT_NOT_READY',
  /** Object validation failed */
  VALIDATION_FAILED: 'ADT_VALIDATION_FAILED',
  /** Object creation failed */
  CREATE_FAILED: 'ADT_CREATE_FAILED',
  /** Object update failed */
  UPDATE_FAILED: 'ADT_UPDATE_FAILED',
  /** Object deletion failed */
  DELETE_FAILED: 'ADT_DELETE_FAILED',
  /** Object activation failed */
  ACTIVATE_FAILED: 'ADT_ACTIVATE_FAILED',
  /** Object check failed */
  CHECK_FAILED: 'ADT_CHECK_FAILED',
  /** Lock operation failed */
  LOCK_FAILED: 'ADT_LOCK_FAILED',
  /** Unlock operation failed */
  UNLOCK_FAILED: 'ADT_UNLOCK_FAILED',
  /** Operation not supported for this object type (e.g. version history on a type with no version resource) */
  UNSUPPORTED_OPERATION: 'ADT_UNSUPPORTED_OPERATION',
} as const;

/**
 * The caller's own reading of what counts as a failure.
 *
 * Handed the default's verdict **and** the answer it was reached from, so it can
 * overrule in either direction: name a failure the default let through, or clear
 * one it raised. Answering {@link ADT_NO_FAILURE} means "not a failure here" — a
 * token rather than `undefined`, so that the absence of a strategy and a
 * strategy's verdict of "fine" are not the same value.
 *
 * Where the answer alone cannot be judged, the member hands the facts it read
 * beside it as the third parameter, {@link IAdtAnalyseContext}. A reading that
 * needs none declares two parameters.
 *
 * **It names its own failure type.** `IAdtFailure<TError extends IAdtError>` has
 * carried the parameter since the failure half existed, and it never arrived
 * anywhere, because the options pinned this return to `IAdtError`. A consumer
 * whose strategy answered something richer got it back narrowed and had to cast
 * at the call site — which is the one thing a parameterised failure exists to
 * prevent.
 *
 * The alternative was a field per case on `IAdtError`: a message id here, a
 * severity there, a job handle next time. A contract that grows a field for
 * every caller's special case is worse than one that lets a caller say what
 * their own failure is, and a consumer knows perfectly well which strategy they
 * injected.
 *
 * ```typescript
 * interface IT100Failure extends IAdtError {
 *   readonly t100: { msgid: string; msgno: string };
 * }
 * const t100: IAnalyse<IT100Failure> = (verdict, answer) => …;
 *
 * const headers: IAdtHeaders = { accept: …, contentType: … };
 *
 * const answer = await client.getClass().activate(config, {
 *   headers,
 *   analyse: t100,
 * });
 * if (!answer.ok) {
 *   const failure = answer.getError(); // IT100Failure | IAdtError
 *   if ('t100' in failure) failure.t100; // narrowed, no cast
 * }
 * ```
 *
 * The generic answer is `E | IAdtError` (32.0.0): where no answer came back
 * and `analyse` cleared the verdict, the library's own verdict stands, so a
 * caller narrows before reading its own fields.
 *
 * The verdict handed in stays `IAdtError`: it is the library's own, built before
 * any strategy is consulted. Only what comes back is the caller's.
 */
export type IAnalyse<E extends IAdtError = IAdtError> = (
  verdict: IAdtError | AdtNoFailure,
  answer?: IAdtWireResponse,
  context?: IAdtAnalyseContext,
) => E | AdtNoFailure;

/**
 * Facts beside the answer, handed to {@link IAnalyse} by whoever read them,
 * when the answer alone cannot be judged. A reading of two parameters ignores
 * them and stays an {@link IAnalyse}.
 */
export interface IAdtAnalyseContext {
  /**
   * **No member fills it** (adt-clients 49.0.0): an activation member sends
   * the activation alone. A caller that reads the list of inactive objects
   * after an activation whose checklist does not state its outcome hands it
   * to its `analyse` itself, with the uris the activation named.
   */
  readonly activation?: {
    /** The uris of the references the activation request sent. */
    readonly named: readonly string[];
    /** The answer to the one `GET /sap/bc/adt/activation/inactiveobjects`. */
    readonly inactiveObjects: IAdtWireResponse;
  };
}

/**
 * The error strategy, given with the call. **Every member that answers an
 * {@link IAdtResponse} takes it** — decision 36.
 *
 * The result strategy is given once, when the implementation is constructed
 * (decision 22); this one travels with each call. Both are the consumer's, and
 * an implementation that has been given neither interprets nothing: it answers
 * what the transport saw, and a refusal SAP wrote inside a 200 stays a
 * document until a strategy reads it.
 *
 * It is its own type, rather than every member taking
 * {@link IAdtOperationOptions}, because that one also carries `source` and
 * `lockHandle`, which only a write can honour. Offering them to a lock, a
 * version listing or a trace would permit a call that cannot work — decision 29.
 */
export interface IAdtAnalyseOptions<E extends IAdtError = IAdtError> {
  /**
   * {@link IAnalyse} — the caller's own reading of what counts as a failure.
   *
   * It exists because no single reading serves every caller. ADT answers a
   * request for a missing object with 200 and an empty body, and those same
   * bytes are a failure to a read-modify-write — writing back what it read
   * erases the object — and an empty list to a listing. Neither reading can be
   * the library's.
   *
   * The status is not the signal: a refusal arrives inside a 200, and what
   * decides is the message severity in the document, which is why the raw answer
   * is passed rather than a summary of it.
   */
  analyse?: IAnalyse<E>;
}

/**
 * Options for ADT operations (create and update)
 * Unified interface for both create and update operations
 */
export interface IAdtOperationOptions<E extends IAdtError = IAdtError>
  extends IAdtAnalyseOptions<E> {
  /*
   * `activateOnCreate`, `activateOnUpdate` and `deleteOnFailure` were here.
   *
   * All three asked the caller what a member should do **after** its request:
   * activate as well, or undo what it made when a later step failed. That is a
   * dependency on steps, and steps are the implementation's — a contract names
   * the endpoint a member answers and the shape it answers with, and how many
   * requests an implementation makes to get there is nobody else's question.
   *
   * They existed because members had grown into chains: an `update` that locked,
   * checked, wrote, unlocked, checked again and could activate. Every one of
   * those is a member of its own — `lock`, `check`, `unlock`, `activate` are all
   * declared here — so a caller composes them in the order they want, and a
   * member that is one request has nothing to activate afterwards and nothing to
   * roll back.
   */

  /**
   * The source this member writes. **An update's, and only an update's.**
   *
   * **This is where a write's body goes, and the only place it is read from.**
   * That used to be stated here and contradicted in each of the 26 configs
   * that carried a `source` of their own, every one of which said a caller
   * "reads the document … and passes it here" — the config. An implementation honouring one made the other a lie, and
   * `adt-clients` repaired it by reading both, because the contract gave it no
   * way to choose. It does now: `source` on a config is what that type's
   * `check` or `validate` compiles — a source the server does not hold yet —
   * and the six types whose config had no such reader no longer declare it.
   *
   * This used to name an exception — "a DDL source, a table and a program are
   * created *from* their source, so it is the POST body" — and the exception is
   * not real. Measured across all 27 create implementations in
   * `@mcp-abap-adt/adt-clients`: every one of them posts a metadata document
   * and none carries source. A DDL posts `ddl:ddlSource`, a table posts
   * `blue:blueSource`, a program posts its program metadata; the text appears
   * in none of the three bodies.
   *
   * The cost of the wrong exception was silence. Five classes created with full
   * bodies on premise answered ok at every step, activated, and came back as ADT's
   * empty skeleton — the only symptom arriving later, when the entry point
   * refused to run because it did not implement the interface its source
   * declared. `create` no longer accepts this field, so that call now fails to
   * compile instead (see {@link IAdtCreateOptions}).
   *
   * It used to say "used in create operations for update after create" — that
   * described a create that wrote the source itself in a second request. A
   * member is one request now, so where the endpoint does not carry source,
   * writing it is a separate call the caller makes.
   *
   * **One field, whatever the payload is.** There were two — `sourceCode` and
   * `xmlContent` — split by what the body happened to contain: ABAP text for a
   * class, an XML document for a domain. That split asked the caller to
   * classify their own payload for a library that does not read it. This
   * package does not demand a particular ABAP body either; what a given type's
   * XML looks like is documented, and what to put here is the caller's to
   * know.
   */
  source?: string | undefined;

  /**
   * The lock handle to put on the write request.
   *
   * Nothing more. It used to say the update "will skip lock, check and unlock
   * operations" when provided, which implied that without one those still
   * happen — they did, and they no longer do: a member is one request and the
   * lock is the caller’s, taken with `lock` and released with `unlock`.
   *
   * **Leaving it out is not refused here.** Whether a write without a lock is
   * allowed is ADT’s judgement, and ADT answers it; a library that refused
   * first would be standing in front of the server with an opinion of its own.
   */
  lockHandle?: string | undefined;

  /**
   * HTTP request timeout for operations in milliseconds
   * @default 1000 (1 second)
   *
   * Note: This timeout is for HTTP request completion, not for waiting object readiness.
   * For waiting object readiness after create/update/activate operations, use `withLongPolling: true`
   * in read operations instead of fixed timeouts.
   *
   * The `timeout` parameter controls how long to wait for HTTP responses from the server.
   * Increase timeout for complex operations or slow systems.
   *
   * Example: timeout: 5000 for 5 seconds
   *
   * @see withLongPolling - Use long polling for waiting object readiness
   */
  timeout?: number | undefined;
}

/**
 * What `create` accepts: {@link IAdtOperationOptions} without the source.
 *
 * A create is the POST that brings the object into existence, and no create
 * endpoint carries source — checked against all 27 implementations in
 * `@mcp-abap-adt/adt-clients`, including the three this contract used to name
 * as exceptions. Writing source is a PUT to `source/main` under a lock, which
 * `create` neither holds nor can obtain.
 *
 * So the field is gone from the member rather than documented as ignored.
 * Accepting a value that cannot be honoured is worse than refusing it: the call
 * compiles, runs, answers ok, and leaves an empty object behind, and the
 * failure surfaces somewhere else entirely.
 *
 * **`Omit` alone does not refuse it.** Excess-property checking applies to
 * object literals and nothing else, so `create(config, opts)` where `opts` is a
 * variable of type {@link IAdtOperationOptions} carrying `source` is
 * structurally assignable and compiles — which is the shape real consumer code
 * takes. `source?: never` is what makes the refusal hold for a variable as
 * well as a literal.
 */
export type IAdtCreateOptions<E extends IAdtError = IAdtError> = Omit<
  IAdtOperationOptions<E>,
  'source'
> & { source?: never };

/**
 * Options of a write that replaces a document: an update of its source or of its
 * metadata.
 *
 * Everything {@link IAdtOperationOptions} carries, and the ETag that guards the
 * write.
 */
export interface IAdtUpdateOptions<E extends IAdtError = IAdtError>
  extends IAdtOperationOptions<E> {
  /**
   * The ETag a read answered for the document this write replaces, sent as
   * `If-Match`. The system refuses the write (`412`, `ExceptionPreconditionFailed`)
   * when the document changed since that read. It compares with the newest
   * version: the inactive one when it exists, else the active one. Its ETag has a
   * resolution of one second, so a change within the same second as the read is
   * not detected. Absent: the write is sent without `If-Match`, as before.
   *
   * Measured on premise and on the cloud (2026-11-03), on a program's and a
   * class's source and on a domain's metadata.
   */
  ifMatch?: string;
}

/**
 * Options of an activation of one object.
 *
 * Everything {@link IAdtOperationOptions} carries, and whether the activation
 * asks for the preaudit.
 */
export interface IAdtActivationOptions<E extends IAdtError = IAdtError>
  extends IAdtOperationOptions<E> {
  /**
   * Sent as `preauditRequested`. Absent: the member's default.
   *
   * With `true`, a system may answer the objects still inactive
   * (`ioc:inactiveObjects`) and activate nothing; sending the activation again
   * with `false` is the caller's next call.
   */
  preauditRequested?: boolean;
}
