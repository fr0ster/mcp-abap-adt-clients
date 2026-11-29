/**
 * The test runner's registration API for a helper both runners load while
 * the move is under way (spec §2, "a helper imported by files on both runners
 * is runner-neutral"): under Jest, Jest's globals; under node:test, node:test's
 * own, with Jest's hook names. A helper that registers suites, tests or hooks
 * (BaseTester, testTemplate, caseGate) takes them from here, so the same helper
 * serves a Jest file and a moved one.
 *
 * Transitional: once Jest has left (plan Task 10) every helper imports
 * node:test directly and this module goes.
 */
import * as nodeTest from 'node:test';

type Hook = (fn: () => unknown) => void;

interface RunnerApi {
  describe: typeof nodeTest.describe;
  it: typeof nodeTest.it;
  test: typeof nodeTest.test;
  beforeAll: Hook;
  afterAll: Hook;
  beforeEach: Hook;
  afterEach: Hook;
}

/** Jest's globals, when this module loads inside a Jest test file. */
function jestGlobals(): RunnerApi | undefined {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.describe !== 'function' || typeof g.beforeAll !== 'function')
    return undefined;
  return {
    describe: g.describe as RunnerApi['describe'],
    it: g.it as RunnerApi['it'],
    test: g.test as RunnerApi['test'],
    beforeAll: g.beforeAll as Hook,
    afterAll: g.afterAll as Hook,
    beforeEach: g.beforeEach as Hook,
    afterEach: g.afterEach as Hook,
  };
}

const api: RunnerApi = jestGlobals() ?? {
  describe: nodeTest.describe,
  it: nodeTest.it,
  test: nodeTest.test,
  beforeAll: (fn) => nodeTest.before(fn),
  afterAll: (fn) => nodeTest.after(fn),
  beforeEach: (fn) => nodeTest.beforeEach(fn),
  afterEach: (fn) => nodeTest.afterEach(fn),
};

export const {
  describe,
  it,
  test,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} = api;
