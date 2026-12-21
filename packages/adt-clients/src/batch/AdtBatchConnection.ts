import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { BATCH } from '../endpoints/objects';
import { isUnansweredCredentialRefusal, markOf } from '../utils/adtResponse';
import { markEnvelopeFailure } from '../utils/requestTrace';
import {
  batchQuery,
  buildBatchPayload,
  innerRequest,
  parseBatchResponse,
} from './wire';

type Session = 'stateful' | 'stateless';

/** The refusal of a request carrying `noLog`, `noResend` or `admitNotModified`. */
export const BATCH_REFUSES_FLAGGED =
  'this request cannot be recorded into a batch';
interface Pending {
  request: IAbapRequestOptions;
  stateful: boolean;
  resolve: (response: IAdtWireResponse) => void;
  reject: (error: unknown) => void;
}

/** Records member requests; execute also drains requests queued during settlement. */
export class AdtBatchConnection implements IAbapConnection {
  private queue: Pending[] = [];
  private session: Session;
  private readonly defaultSession: Session;
  private settlementFailure?: { error: unknown };
  private executing = false;
  constructor(
    private readonly connection: IAbapConnection,
    private readonly options: {
      endpoint: 'communication' | 'debugger';
      logger?: ILogger;
    },
  ) {
    // Debugger requests use the attached stateful session; communication
    // members opt into stateful mode only for their own LOCK or UNLOCK.
    this.defaultSession =
      options.endpoint === 'debugger' ? 'stateful' : 'stateless';
    this.session = this.defaultSession;
  }
  private wrappedSession(): Session {
    const connection = this.connection;
    return (
      connection.getSessionType?.() ??
      connection.getSessionMode?.() ??
      'stateless'
    );
  }
  connect(): Promise<void> {
    return this.connection.connect();
  }
  getBaseUrl(): Promise<string | undefined> {
    return this.connection.getBaseUrl();
  }
  getSessionId(): string | null {
    return this.connection.getSessionId();
  }
  setSessionType(type: Session): void {
    this.session = type;
  }
  getSessionType(): Session {
    return this.session;
  }
  makeAdtRequest(request: IAbapRequestOptions): Promise<IAdtWireResponse> {
    // A request that must not be logged or resent cannot be a part: the
    // envelope is logged and sent as a whole, at another time. Nor can one
    // that admits a `304`: a `304` inside a `$batch` answer is not measured,
    // and the envelope's own admission is not the part's. Refused with
    // a synchronous throw, before anything is queued — not as a rejected
    // promise, since a recorder above this one numbers and keeps an entry
    // before it sees a rejection.
    if (
      request.noLog === true ||
      request.noResend === true ||
      request.admitNotModified === true
    )
      throw new Error(BATCH_REFUSES_FLAGGED);
    // Params of another shape are refused the same way, before anything is
    // queued (the owner's decision D4 of #304).
    batchQuery(request.params);
    if (this.settlementFailure)
      return Promise.reject(this.settlementFailure.error);
    const headers = { ...request.headers };
    const stateful =
      this.session === 'stateful' ||
      Object.entries(headers).some(
        ([key, value]) =>
          key.toLowerCase() === 'x-sap-adt-sessiontype' && value === 'stateful',
      );
    // Members restore their mode only after the deferred answer. Scope an
    // explicit switch to this recording so neighbouring members cannot inherit it.
    this.session = this.defaultSession;
    if (stateful) headers['X-sap-adt-sessiontype'] = 'stateful';
    return new Promise<IAdtWireResponse>((resolve, reject) => {
      this.queue.push({
        request: { ...request, headers },
        stateful,
        resolve,
        reject,
      });
    });
  }
  private envelopeKey(
    part: Pending,
  ): 'lock' | 'unlock' | 'stateless' | 'stateful' {
    if (!part.stateful) return 'stateless';
    if (this.options.endpoint === 'debugger') return 'stateful';
    const action =
      new URL(part.request.url, 'https://batch.invalid').searchParams.get(
        '_action',
      ) ?? batchQuery(part.request.params).get('_action');
    if (action === 'LOCK') return 'lock';
    if (action === 'UNLOCK') return 'unlock';
    // Communication members currently use stateful mode only for LOCK/UNLOCK.
    // Keep any future other stateful requests in their own consecutive group.
    return 'stateful';
  }
  /** Empty queues return a synthetic 204, data '', without network traffic. */
  async execute(): Promise<IAdtWireResponse> {
    if (this.executing)
      throw new Error('An ADT batch execute is already in progress');
    const pending = this.queue;
    this.queue = [];
    if (!pending.length)
      return { status: 204, statusText: 'Empty batch', headers: {}, data: '' };
    this.executing = true;
    // Read inside the `try`: a getter that throws fails the batch like any
    // other failure — every part settles — and leaves no mode to restore.
    let previous: Session | undefined;
    // A flag, not the caught value: `undefined` can be thrown.
    let failed = false;
    let active: Pending[] = [];
    // Whether the current envelope was handed to the connection: until then
    // its parts were not sent, and a failure is not the envelope POST's.
    let dispatched = false;
    try {
      previous = this.wrappedSession();
      let response: IAdtWireResponse;
      for (let envelope = 0; ; envelope++) {
        if (envelope === 100)
          throw new Error('ADT batch exceeded 100 settlement envelopes');
        dispatched = false;
        const key = this.envelopeKey(pending[0]);
        const nextMode = pending.findIndex(
          (part) => this.envelopeKey(part) !== key,
        );
        active = pending.splice(0, nextMode < 0 ? pending.length : nextMode);
        const payload = buildBatchPayload(
          active.map((part) => innerRequest(part.request)),
        );
        this.connection.setSessionType(
          active[0].stateful ? 'stateful' : 'stateless',
        );
        this.options.logger?.debug('Executing ADT batch', {
          endpoint: this.options.endpoint,
          parts: active.length,
        });
        // Sent once. What SAP answers to the envelope — a 406/415 included —
        // is the caller's, as is every part's answer.
        // Looked up before the envelope counts as handed over: a lookup
        // that throws has sent nothing.
        const connection = this.connection;
        const send = connection.makeAdtRequest;
        dispatched = true;
        response = await Reflect.apply(send, connection, [
          {
            url: BATCH[this.options.endpoint],
            method: 'POST',
            timeout: 0,
            data: payload.body,
            headers: {
              'Content-Type': `multipart/mixed; boundary=${payload.boundary}`,
              Accept: 'multipart/mixed',
            },
          },
        ]);
        const parts = parseBatchResponse(response);
        // Each part's request travelled in the envelope, so the envelope's
        // answer is its answer: the connection's mark on it marks every part,
        // a resolved part's answer and a refused part's error alike.
        const mark = markOf(response);
        for (const [index, part] of active.entries()) {
          const answer = parts[index];
          if (!answer)
            part.reject(
              new Error(
                `ADT batch response part count mismatch: expected ${active.length}, received ${parts.length}; missing part ${index + 1}`,
              ),
            );
          else if (answer.status >= 200 && answer.status < 300)
            part.resolve({ ...answer, ...mark });
          else
            part.reject(
              Object.assign(
                new Error(`Request failed with status code ${answer.status}`),
                {
                  response: answer,
                  // The part's own request beside its answer: the envelope is
                  // one POST, but this refusal answers the part, and a caller
                  // deciding by the request's method reads it here — whether
                  // or not a request trace sits above this connection.
                  request: {
                    method: part.request.method,
                    url: part.request.url,
                  },
                  ...mark,
                },
              ),
            );
        }
        if (parts.length !== active.length)
          throw new Error(
            `ADT batch response part count mismatch: expected ${active.length}, received ${parts.length}`,
          );
        active = [];
        // Let member continuations record their follow-up calls.
        await new Promise<void>((resolve) => setImmediate(resolve));
        // One push per part: a spread of a long queue overflows the stack.
        for (const part of this.queue.splice(0)) pending.push(part);
        if (!pending.length) return response;
      }
    } catch (error) {
      failed = true;
      // Parts of an envelope that never left were not sent.
      const unsentRun = dispatched ? [] : active;
      if (!dispatched) active = [];
      // Inspected once: a value read twice may answer differently.
      const unanswered = isUnansweredCredentialRefusal(error);
      // A credential refusal SAP was never asked about is the caller's signal
      // to stop, so every part — sent, queued, or recorded while settling —
      // rejects with that same object, never with the "not sent" wrapper: a
      // member reached through `answering` rethrows it as it came.
      const unsentError = unanswered
        ? error
        : new Error(
            'ADT batch request not sent because an earlier batch envelope failed',
            { cause: error },
          );
      // The envelope failed as a whole: every part it carried rejects with
      // this one object. The request that failed is the envelope's own POST,
      // not any part — and no part's trace may write its own over it.
      // Marked first: the mark cannot fail. The request is written only where
      // the failure takes it — a frozen one does not, and the parts settle
      // with it as it came either way.
      if (active.length && !unanswered) {
        markEnvelopeFailure(error);
        // A trap that throws (a Proxy) writes nothing; the parts still settle.
        if (error !== null && typeof error === 'object')
          try {
            Reflect.defineProperty(error, 'request', {
              value: { method: 'POST', url: BATCH[this.options.endpoint] },
              writable: true,
              enumerable: true,
              configurable: true,
            });
          } catch {}
      }
      // The "not sent" failure is one object shared by every unsent part, too.
      if (unsentError !== error) markEnvelopeFailure(unsentError);
      this.settlementFailure = { error: unsentError };
      for (const part of active) part.reject(error);
      for (const part of unsentRun) part.reject(unsentError);
      for (const part of pending) part.reject(unsentError);
      await new Promise<void>((resolve) => setImmediate(resolve));
      for (const part of this.queue.splice(0)) part.reject(unsentError);
      await new Promise<void>((resolve) => setImmediate(resolve));
      throw error;
    } finally {
      try {
        if (previous !== undefined) this.restore(previous, failed);
      } finally {
        this.executing = false;
        this.settlementFailure = undefined;
      }
    }
  }
  /**
   * Put the wrapped connection back in the mode it had. After a batch that
   * succeeded, a restore that throws is execute()'s failure; after one that
   * failed, the batch's own error stays execute()'s, and the restore's is only
   * logged, in fixed words. Neither is retried.
   */
  private restore(previous: Session, failed: boolean): void {
    try {
      this.connection.setSessionType(previous);
    } catch (restoreError) {
      if (!failed) throw restoreError;
      try {
        this.options.logger?.warn(
          'ADT batch failed, and restoring the session mode failed too',
          { endpoint: this.options.endpoint },
        );
      } catch {}
    }
  }
}
