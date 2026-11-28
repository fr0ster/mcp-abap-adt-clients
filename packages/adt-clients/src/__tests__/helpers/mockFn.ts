/**
 * Jest's mock functions on node:test's `mock.fn` (spec §6.3).
 *
 * A mock made by `mockFn(impl?)` answers through one dispatcher that holds
 * its state as Jest does: a queue of one-time answers, taken first in, first
 * out, then the persistent implementation. Every member a moved test used is
 * a function here over that state:
 *
 * - `implement(m, f)`, `returns(m, v)`, `resolves(m, v)`, `rejects(m, e)` —
 *   Jest's `mockImplementation`, `mockReturnValue`, `mockResolvedValue`,
 *   `mockRejectedValue`: the persistent implementation;
 * - `once(m, f)` (and `returnsOnce`, `resolvesOnce`, `rejectsOnce`) — Jest's
 *   `mock…Once`: appended to the queue;
 * - `clearMock(m)` — Jest's `mockClear` / `clearAllMocks`: the calls are
 *   forgotten; the implementation and the queue stay;
 * - `resetMock(m)` — Jest's `mockReset`: the calls are forgotten, the queue
 *   emptied, and the implementation becomes one that returns `undefined`
 *   (Jest's documentation), the one given at creation included;
 * - `callsOf(m)` — Jest's `m.mock.calls`: each call's arguments.
 *
 * On a node:test mock not made here (a `t.mock.method` spy) the persistent
 * members fall back to node's own `mockImplementation`. A value a mock is
 * told to answer is not checked against the function's type, as Jest's
 * `mockResolvedValue` on a loosely typed mock was not: a test answers a
 * stand-in shaped for what it asserts. A value a mock is
 * told to answer is not checked against the function's type, as Jest's
 * `mockResolvedValue` on a loosely typed mock was not: a test answers a
 * stand-in shaped for what it asserts.
 */

import type { Mock, MockFunctionContext } from 'node:test';
import { mock } from 'node:test';

// biome-ignore lint/suspicious/noExplicitAny: Jest's untyped jest.fn() took any
type AnyFn = (...args: any[]) => any;

/**
 * A node:test mock, read for its context: TypeScript infers `F` from
 * `MockFunctionContext<F>`, where `Mock<F>` (`F & { mock }`) would give it
 * nothing to infer from.
 */
type MockLike<F extends AnyFn> = { mock: MockFunctionContext<F> };

interface State {
  persistent: AnyFn | undefined;
  queue: AnyFn[];
}

const states = new WeakMap<object, State>();

/** Jest's `jest.fn(impl?)`. */
export function mockFn<F extends AnyFn = AnyFn>(impl?: F): Mock<F> {
  const state: State = { persistent: impl, queue: [] };
  const dispatch = function (this: unknown, ...args: unknown[]): unknown {
    const next = state.queue.shift() ?? state.persistent;
    return next === undefined ? undefined : Reflect.apply(next, this, args);
  } as unknown as F;
  const m = mock.fn(dispatch);
  states.set(m, state);
  return m;
}

/** `m` as the node:test mock it is at run time (typed as its interface, or as a mock). */
function asMock<F extends AnyFn>(m: MockLike<F> | NoInfer<F>): Mock<F> {
  if (typeof (m as { mock?: unknown }).mock !== 'object')
    throw new Error('mockFn: not a mock function');
  return m as Mock<F>;
}

/** Jest's `mockImplementation(f)`. */
export function implement<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  f: F,
): Mock<F> {
  const mm = asMock(m);
  const s = states.get(mm);
  if (s) s.persistent = f;
  else mm.mock.mockImplementation(f);
  return mm;
}

/** Jest's `mockReturnValue(v)`. */
export function returns<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  value: unknown,
): Mock<F> {
  return implement(m, (() => value) as F);
}

/** Jest's `mockResolvedValue(v)`. */
export function resolves<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  value?: unknown,
): Mock<F> {
  return implement(m, (() => Promise.resolve(value)) as F);
}

/** Jest's `mockRejectedValue(e)`. */
export function rejects<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  reason: unknown,
): Mock<F> {
  return implement(m, (() => Promise.reject(reason)) as F);
}

function queued(m: object): State {
  const s = states.get(m);
  if (!s)
    throw new Error('mockFn: a one-time answer needs a mock made by mockFn');
  return s;
}

/** Jest's `mockImplementationOnce(f)`. */
export function once<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  f: F,
): Mock<F> {
  const mm = asMock(m);
  queued(mm).queue.push(f);
  return mm;
}

/** Jest's `mockReturnValueOnce(v)`. */
export function returnsOnce<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  value: unknown,
): Mock<F> {
  return once(m, (() => value) as F);
}

/** Jest's `mockResolvedValueOnce(v)`. */
export function resolvesOnce<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  value?: unknown,
): Mock<F> {
  return once(m, (() => Promise.resolve(value)) as F);
}

/** Jest's `mockRejectedValueOnce(e)`. */
export function rejectsOnce<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
  reason: unknown,
): Mock<F> {
  return once(m, (() => Promise.reject(reason)) as F);
}

/** Jest's `mockClear()`: calls forgotten; implementation and queue kept. */
export function clearMock<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
): Mock<F> {
  const mm = asMock(m);
  mm.mock.resetCalls();
  return mm;
}

/** Jest's `mockReset()`: calls forgotten, queue emptied, implementation returns undefined. */
export function resetMock<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
): Mock<F> {
  const mm = asMock(m);
  mm.mock.resetCalls();
  const s = states.get(mm);
  if (s) {
    s.queue.length = 0;
    s.persistent = undefined;
  } else {
    mm.mock.mockImplementation((() => undefined) as F);
  }
  return mm;
}

/**
 * Jest's `m.mock.calls`: each call's arguments, in order. `m` may be typed
 * by the interface it stands in for (a mock only at run time), as Jest's
 * `m.mock.calls` was read through a cast or `jest.mocked`.
 */
export function callsOf<F extends AnyFn>(
  m: MockLike<F> | NoInfer<F>,
): Array<Parameters<F>> {
  const ctx = (m as { mock?: { calls?: Array<{ arguments: unknown[] }> } })
    .mock;
  if (!ctx || !Array.isArray(ctx.calls))
    throw new Error('callsOf: not a mock function');
  return ctx.calls.map((c) => [...c.arguments] as Parameters<F>);
}
