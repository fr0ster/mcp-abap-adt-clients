/**
 * A spy on the case's own context is restored when the case ends (spec
 * §6.3), also when it is made in `beforeEach`, on every Node line CI runs —
 * so `jest.spyOn` with a restore maps onto `t.mock.method`.
 */
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

const target = { greet: () => 'real' };

describe('t.mock.method', () => {
  it('is in force within the case', (t) => {
    t.mock.method(target, 'greet', () => 'spied');
    assert.equal(target.greet(), 'spied');
  });

  it('is gone in the next case', () => {
    assert.equal(target.greet(), 'real');
  });

  describe('made in beforeEach', () => {
    beforeEach((t) => {
      // node:test types a hook's context as a suite's or a test's; beforeEach
      // runs for a test, whose context has the per-case tracker.
      assert.ok('mock' in t, 'beforeEach was handed a suite context');
      t.mock.method(target, 'greet', () => 'from beforeEach');
    });
    it('is in force within the case', () => {
      assert.equal(target.greet(), 'from beforeEach');
    });
  });

  it('is gone after a case whose beforeEach made it', () => {
    assert.equal(target.greet(), 'real');
  });
});
