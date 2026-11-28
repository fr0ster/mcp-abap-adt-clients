/**
 * Session-scoped registry of held object locks.
 *
 * One registry per stateful session (owned by AdtClient). Handlers record a lock
 * when they acquire it and remove it on a clean unlock. `unlockAll()` is the
 * last-resort cleanup: it releases any lock still held (e.g. the consumer forgot
 * to unlock, or a managed flow threw before its unlock), so a session is never
 * abandoned with dangling enqueue locks.
 *
 * This is a safety net, NOT the primary defense. Preventing a timeout from
 * interrupting the lock→unlock critical section is the caller's responsibility.
 */

import {
  ADT_NO_FAILURE,
  type IAdtError,
  type IAnalyse,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { isUnansweredCredentialRefusal } from '../../utils/adtResponse';
import { lockHandleOf } from '../../utils/lockHandle';

/**
 * Releases a single held lock. Provided by the handler that acquired it.
 *
 * The thunk MUST NOT toggle the connection session type — `unlockAll()` keeps
 * the session stateful for the whole batch and restores stateless once at the
 * end (see {@link LockRegistry.unlockAll}).
 */
export type UnlockThunk = () => Promise<unknown>;

/** A lock that `unlockAll()` failed to release, kept for reporting / retry. */
export interface LockFailure {
  key: string;
  error: unknown;
}

/** Minimal session control the registry needs to run an unlock batch. */
export interface ISessionController {
  setSessionType(type: 'stateful' | 'stateless'): void;
}

/**
 * Whether a release's answer is one SAP refused: a response whose status is
 * outside 2xx. An answer with no status (a thunk that resolves nothing) is
 * not a refusal.
 */
export function failedStatus(answer: unknown): boolean {
  if (typeof answer !== 'object' || answer === null || !('status' in answer)) {
    return false;
  }
  const { status } = answer;
  return typeof status === 'number' && (status < 200 || status >= 300);
}

/**
 * {@link failedStatus} for an answer the contract types: a status outside 2xx.
 */
export function failedWireStatus(answer: IAdtWireResponse): boolean {
  return answer.status < 200 || answer.status >= 300;
}

/**
 * Whether SAP granted the LOCK: a 2xx answer carrying a handle. SAP builds the
 * handle only from an enqueue entry it holds (`CL_ADT_LOCK_HANDLE`
 * `IF_ADT_LOCK_HANDLE~create` reads it with `CL_ADT_ENQUEUE=>read`, which
 * raises `cx_seu_lock_handle_failure` when there is none; on premise, read in
 * SAP's source), so such an answer means the lock is held.
 */
export function grantedLock(answer: IAdtWireResponse): boolean {
  return !failedWireStatus(answer) && lockHandleOf(answer) !== '';
}

/**
 * A lock member's verdict: a LOCK SAP granted ({@link grantedLock}) is
 * success, and the caller's `analyse` is not asked about it — a held lock is
 * never a failure. Any other answer goes to the caller's `analyse`, or keeps
 * the default verdict without one.
 */
export function grantedLockIsSuccess<E extends IAdtError>(
  analyse: IAnalyse<E> | undefined,
): IAnalyse<E | IAdtError> {
  return (verdict, answer, context) => {
    if (answer && grantedLock(answer)) return ADT_NO_FAILURE;
    if (!analyse) return verdict;
    return context === undefined
      ? analyse(verdict, answer)
      : analyse(verdict, answer, context);
  };
}

export class LockRegistry {
  private readonly locks = new Map<string, UnlockThunk>();

  /**
   * @param session Controls the shared connection's session type. `unlockAll()`
   *   uses it to keep the session stateful for the whole batch — some
   *   connections (RFC) clear the stateful cookie when switched to stateless,
   *   which would invalidate the remaining lock handles mid-batch.
   */
  constructor(private readonly session?: ISessionController) {}

  /** Record a held lock under a stable object key (e.g. `DOMA/ZFOO`). */
  track(key: string, unlock: UnlockThunk): void {
    this.locks.set(key, unlock);
  }

  /** Drop a lock after it has been released cleanly. */
  untrack(key: string): void {
    this.locks.delete(key);
  }

  /** Keys of locks still held. */
  get pending(): string[] {
    return [...this.locks.keys()];
  }

  /**
   * Release every lock still held. Successfully released locks are dropped;
   * locks whose unlock throws, or resolves a status outside 2xx, are kept and
   * returned as failures.
   *
   * **A credential refusal SAP was never asked about ends the batch.** Every
   * further unlock would only ask the credential provider again, so the loop
   * stops there: that lock and every lock not yet tried stay held (see
   * {@link pending}), the session is restored as on every path, and the refusal
   * rejects as the same object rather than being returned as one failure among
   * many.
   *
   * The whole batch runs under a single stateful→stateless transition so that a
   * per-unlock switch to stateless can't clear the session mid-batch and break
   * the remaining lock handles.
   */
  async unlockAll(): Promise<LockFailure[]> {
    const failures: LockFailure[] = [];
    if (this.locks.size === 0) return failures;

    this.session?.setSessionType('stateful');
    try {
      for (const [key, unlock] of [...this.locks]) {
        try {
          const answer = await unlock();
          // The registry follows the wire: a release a connection resolved
          // with a status outside 2xx released nothing, so the lock stays.
          if (failedStatus(answer)) {
            failures.push({ key, error: answer });
          } else {
            this.locks.delete(key);
          }
        } catch (error) {
          if (isUnansweredCredentialRefusal(error)) throw error;
          failures.push({ key, error });
        }
      }
    } finally {
      this.session?.setSessionType('stateless');
    }
    return failures;
  }
}

/**
 * Per-handler view over a {@link LockRegistry}: records/removes locks under a
 * stable, type-prefixed key. A no-op when no registry is present, so handlers
 * work unchanged whether or not a registry was injected.
 *
 * `D` is what a release needs beyond the name and the handle, carried with
 * the lock (the enhancement's type); `void` — nothing to pass — for every
 * other handler.
 */
export interface LockTracker<D = void> {
  /** Record a held lock for `objectName`, with the release's datum. */
  track(objectName: string, lockHandle: string, datum: D): void;
  /** Drop the lock for `objectName` after a clean unlock. */
  untrack(objectName: string): void;
}

/**
 * Build a {@link LockTracker} for one object type.
 *
 * @param registry   Session registry to record into (undefined → no-op tracker).
 * @param objectType Stable type prefix for the key (e.g. `Domain`).
 * @param unlock     Raw release of a held lock, invoked by `unlockAll()` for
 *                   abandoned locks, with the datum the lock was tracked with.
 *                   MUST NOT toggle the session type — `unlockAll()` manages
 *                   the session for the whole batch.
 */
export function createLockTracker<D = void>(
  registry: LockRegistry | undefined,
  objectType: string,
  unlock: (
    objectName: string,
    lockHandle: string,
    datum: D,
  ) => Promise<unknown>,
): LockTracker<D> {
  const keyOf = (objectName: string): string =>
    `${objectType}/${objectName.toUpperCase()}`;
  return {
    track(objectName, lockHandle, datum) {
      registry?.track(keyOf(objectName), () =>
        unlock(objectName, lockHandle, datum),
      );
    },
    untrack(objectName) {
      registry?.untrack(keyOf(objectName));
    },
  };
}
