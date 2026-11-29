/**
 * The assertion helpers (spec §6.2): each clause of each contract, one case
 * each, every case failing when its clause is broken.
 */
import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import {
  any,
  anything,
  arrayContaining,
  assertCalled,
  assertCalledTimes,
  assertCalledWith,
  assertCloseTo,
  assertCompare,
  assertContains,
  assertContainsEqual,
  assertEqual,
  assertHasProperty,
  assertInstanceOf,
  assertLength,
  assertMatch,
  assertMatchObject,
  assertNoProperty,
  assertNotCalled,
  assertNotCalledWith,
  assertNotContains,
  assertNotContainsEqual,
  assertNotEqual,
  assertNotMatch,
  assertNotMatchObject,
  assertNotThrows,
  assertNthCalledWith,
  assertRejects,
  assertRejectsNotThrow,
  assertThrows,
  equals,
  messageOf,
  objectContaining,
  rejectionOf,
  stringContaining,
  stringMatching,
} from '../../helpers/assertions';

const fails = (fn: () => unknown) => assert.throws(fn, assert.AssertionError);
const failsAsync = (p: Promise<unknown>) =>
  assert.rejects(p, assert.AssertionError);

class Point {
  constructor(
    public x: number,
    public y: number,
  ) {}
}

describe('equals, as toEqual', () => {
  it('ignores a property whose value is undefined, on either side', () => {
    assert.equal(equals({ a: 1, b: undefined }, { a: 1 }), true);
    assert.equal(equals({ a: 1 }, { a: 1, b: undefined }), true);
  });
  it('ignores prototypes: a class instance equals a plain object of its fields', () => {
    assert.equal(equals(new Point(1, 2), { x: 1, y: 2 }), true);
  });
  it('compares primitives by Object.is: 0 and -0 differ, NaN equals NaN', () => {
    assert.equal(equals(0, -0), false);
    assert.equal(equals(Number.NaN, Number.NaN), true);
  });
  it('compares Date and RegExp by value', () => {
    assert.equal(equals(new Date(5), new Date(5)), true);
    assert.equal(equals(new Date(5), new Date(6)), false);
    assert.equal(equals(/a/g, /a/g), true);
    assert.equal(equals(/a/g, /a/i), false);
  });
  it('compares an Error by its message', () => {
    assert.equal(equals(new Error('x'), new Error('x')), true);
    assert.equal(equals(new Error('x'), new Error('y')), false);
  });
  it('compares arrays by length and element', () => {
    assert.equal(equals([1, [2]], [1, [2]]), true);
    assert.equal(equals([1], [1, 2]), false);
  });
  it('compares a Set and a Map by members, in any order', () => {
    assert.equal(equals(new Set([1, { a: 1 }]), new Set([{ a: 1 }, 1])), true);
    assert.equal(equals(new Map([[1, 'a']]), new Map([[1, 'b']])), false);
  });
  it('does not take an array for an object', () => {
    assert.equal(equals([], {}), false);
  });
  it('honours asymmetric matchers anywhere in the expected value', () => {
    assert.equal(
      equals({ a: 'xyz', b: 2 }, { a: stringContaining('y'), b: any(Number) }),
      true,
    );
  });
  it('survives a circular value', () => {
    const a: Record<string, unknown> = {};
    a.self = a;
    const b: Record<string, unknown> = {};
    b.self = b;
    assert.equal(equals(a, b), true);
  });
});

describe('assertEqual / assertNotEqual', () => {
  it('passes and fails as equals answers', () => {
    assertEqual({ a: [1] }, { a: [1] });
    fails(() => assertEqual({ a: 1 }, { a: 2 }));
    assertNotEqual({ a: 1 }, { a: 2 });
    fails(() => assertNotEqual({ a: 1, b: undefined }, { a: 1 }));
  });
});

describe('assertMatchObject', () => {
  it('ignores keys of actual the expected does not name', () => {
    assertMatchObject({ a: 1, b: 2 }, { a: 1 });
  });
  it('requires every expected key present, even one expected undefined', () => {
    fails(() => assertMatchObject({ a: 1 }, { b: undefined }));
    assertMatchObject({ b: undefined }, { b: undefined });
  });
  it('counts an inherited key as present', () => {
    assertMatchObject(Object.create({ a: 1 }), { a: 1 });
  });
  it('matches arrays by length, element by element, subsets inside', () => {
    assertMatchObject([{ a: 1, b: 2 }], [{ a: 1 }]);
    fails(() => assertMatchObject([{ a: 1 }, { a: 2 }], [{ a: 1 }]));
  });
  it('names the path of a mismatch', () => {
    assert.throws(
      () => assertMatchObject({ a: [{ b: 1 }] }, { a: [{ b: 2 }] }),
      /\$\.a\[0\]\.b/,
    );
  });
  it('negates', () => {
    assertNotMatchObject({ a: 1 }, { a: 2 });
    fails(() => assertNotMatchObject({ a: 1, b: 2 }, { a: 1 }));
  });
});

describe('asymmetric matchers', () => {
  it('objectContaining: a subset whose values are equal', () => {
    assert.equal(objectContaining({ a: 1 }).matches({ a: 1, b: 2 }), true);
    assert.equal(
      objectContaining({ a: { b: 1 } }).matches({ a: { b: 1, c: 2 } }),
      false,
    );
  });
  it('arrayContaining: every expected element found', () => {
    assert.equal(arrayContaining([2, 1]).matches([1, 2, 3]), true);
    assert.equal(arrayContaining([4]).matches([1, 2, 3]), false);
  });
  it('stringMatching takes a RegExp or a string', () => {
    assert.equal(stringMatching(/^a/).matches('abc'), true);
    assert.equal(stringMatching('b').matches('abc'), true);
    assert.equal(stringMatching('z').matches('abc'), false);
  });
  it('any: typeof for the wrappers, instanceof for the rest', () => {
    assert.equal(any(String).matches('x'), true);
    assert.equal(any(Number).matches(1), true);
    assert.equal(
      any(Function).matches(() => 1),
      true,
    );
    assert.equal(any(Point).matches(new Point(1, 1)), true);
    assert.equal(any(Point).matches({ x: 1, y: 1 }), false);
  });
  it('anything: neither null nor undefined', () => {
    assert.equal(anything().matches(0), true);
    assert.equal(anything().matches(null), false);
    assert.equal(anything().matches(undefined), false);
  });
});

describe('containment, length, order, closeness, type, text', () => {
  it('assertContains: a substring of a string, an element by identity of an iterable', () => {
    assertContains('abc', 'b');
    assertContains([1, 2], 2);
    fails(() => assertContains([{ a: 1 }], { a: 1 }));
    assertNotContains('abc', 'z');
    fails(() => assertNotContains([1], 1));
  });
  it('assertContainsEqual: an element equal to the item', () => {
    assertContainsEqual([{ a: 1 }], { a: 1 });
    fails(() => assertContainsEqual([{ a: 1 }], { a: 2 }));
    assertNotContainsEqual([{ a: 1 }], { a: 2 });
    fails(() => assertNotContainsEqual([{ a: 1 }], { a: 1 }));
  });
  it('assertLength reads length, and fails on a value with none', () => {
    assertLength([1, 2], 2);
    assertLength('ab', 2);
    fails(() => assertLength([1], 2));
    fails(() => assertLength(undefined, 0));
  });
  it('assertCompare: numbers or bigints only', () => {
    assertCompare(2, '>', 1);
    assertCompare(2, '>=', 2);
    assertCompare(1, '<', 2);
    assertCompare(2, '<=', 2);
    fails(() => assertCompare(1, '>', 1));
    fails(() => assertCompare('2', '>', 1));
  });
  it('assertCloseTo: |x - v| < 10^-d / 2, two digits by default', () => {
    assertCloseTo(0.1 + 0.2, 0.3);
    fails(() => assertCloseTo(0.3, 0.31));
    assertCloseTo(1.23, 1.2, 1);
    assertCloseTo(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
  });
  it('assertInstanceOf', () => {
    assertInstanceOf(new Point(1, 1), Point);
    fails(() => assertInstanceOf({}, Point));
  });
  it('assertMatch: a RegExp tested, a string included; a non-string fails', () => {
    assertMatch('abc', /b/);
    assertMatch('abc', 'bc');
    fails(() => assertMatch('abc', 'x'));
    fails(() => assertMatch(1, /1/));
    assertNotMatch('abc', /x/);
    fails(() => assertNotMatch('abc', 'a'));
  });
});

describe('properties', () => {
  it('assertHasProperty: a dotted or an array path, own or inherited', () => {
    assertHasProperty({ a: { b: 1 } }, 'a.b');
    assertHasProperty({ a: { b: 1 } }, ['a', 'b']);
    assertHasProperty(Object.create({ a: 1 }), 'a');
    fails(() => assertHasProperty({ a: 1 }, 'b'));
  });
  it('assertHasProperty with a value compares it by equals', () => {
    assertHasProperty({ a: { b: [1] } }, 'a.b', [1]);
    fails(() => assertHasProperty({ a: 1 }, 'a', 2));
  });
  it('counts a key present with the value undefined', () => {
    assertHasProperty({ a: undefined }, 'a');
  });
  it('assertNoProperty: the path does not resolve, and an absent value is refused', () => {
    assertNoProperty({ a: 1 }, 'b');
    fails(() => assertNoProperty({ a: 1 }, 'a'));
    fails(() => assertNoProperty(undefined, 'a'));
  });
});

describe('throws and rejections', () => {
  it('messageOf: the message when a string, else String(value)', () => {
    assert.equal(messageOf(new Error('m')), 'm');
    assert.equal(messageOf(42), '42');
  });
  it('assertThrows: no throw fails; returns what was thrown', () => {
    fails(() => assertThrows(() => 1));
    const e = new Error('x');
    assert.equal(
      assertThrows(() => {
        throw e;
      }),
      e,
    );
  });
  it('assertThrows: a string included, a RegExp tested on the message, a class by instanceof', () => {
    const t = () => {
      throw new TypeError('bad thing');
    };
    assertThrows(t, 'bad');
    assertThrows(t, /^bad/);
    assertThrows(t, TypeError);
    fails(() => assertThrows(t, 'good'));
    fails(() => assertThrows(t, /^TypeError/));
    fails(() => assertThrows(t, RangeError));
  });
  it('assertThrows: an Error expected compares messages, causes and a custom class', () => {
    assertThrows(() => {
      throw new Error('m');
    }, new Error('m'));
    fails(() =>
      assertThrows(
        () => {
          throw new Error('m', { cause: 1 });
        },
        new Error('m', { cause: 2 }),
      ),
    );
    fails(() =>
      assertThrows(() => {
        throw new Error('m');
      }, new TypeError('m')),
    );
  });
  it('assertNotThrows: a throw that does not satisfy passes, one that does fails', () => {
    assertNotThrows(() => 1, 'x');
    assertNotThrows(() => {
      throw new Error('a');
    }, 'b');
    fails(() =>
      assertNotThrows(() => {
        throw new Error('a');
      }, 'a'),
    );
  });
  it('rejectionOf: the reason, whatever it is; a fulfilment fails', async () => {
    assert.equal(await rejectionOf(Promise.reject(7)), 7);
    await failsAsync(rejectionOf(Promise.resolve(1)));
  });
  it('assertRejects: a reason that is not an Error fails', async () => {
    await assertRejects(Promise.reject(new Error('x')), 'x');
    await failsAsync(assertRejects(Promise.reject('x')));
    await failsAsync(assertRejects(Promise.resolve()));
  });
  it('assertRejectsNotThrow: rejected, with a reason that does not satisfy', async () => {
    await assertRejectsNotThrow(Promise.reject('plain'));
    await assertRejectsNotThrow(Promise.reject(new Error('a')), 'b');
    await failsAsync(assertRejectsNotThrow(Promise.reject(new Error('a'))));
    await failsAsync(
      assertRejectsNotThrow(Promise.reject(new Error('a')), 'a'),
    );
  });
});

describe('calls of a mock function', () => {
  it('counts calls and finds their arguments by equals', () => {
    const f = mock.fn((..._a: unknown[]) => undefined);
    assertNotCalled(f);
    fails(() => assertCalled(f));
    f(1, { a: 1 });
    f(2);
    assertCalled(f);
    fails(() => assertNotCalled(f));
    assertCalledTimes(f, 2);
    assertCalledWith(f, 1, { a: 1 });
    assertCalledWith(f, 1, objectContaining({ a: 1 }));
    fails(() => assertCalledWith(f, 1));
    assertNotCalledWith(f, 3);
    fails(() => assertNotCalledWith(f, 2));
    assertNthCalledWith(f, 2, 2);
    fails(() => assertNthCalledWith(f, 1, 2));
    fails(() => assertNthCalledWith(f, 3, 2));
  });
});

// Review of #317 (Codex): where a helper was looser than the matcher it
// replaces. Each case is the reviewer's example.
describe('never looser than the Jest matcher', () => {
  it('toEqual compares own keys: an inherited x and an own y is not {x: 1}', () => {
    const inherited = Object.assign(Object.create({ x: 1 }), { y: 2 });
    assert.equal(equals(inherited, { x: 1 }), false);
    assert.equal(equals({ x: 1 }, inherited), false);
    fails(() => assertEqual(inherited, { x: 1 }));
  });

  it('toContain uses ===: [NaN] does not contain NaN', () => {
    fails(() => assertContains([Number.NaN], Number.NaN));
    assertNotContains([Number.NaN], Number.NaN);
  });

  it('not.toEqual negates the lenient equality: [1] and [1, undefined] are equal', () => {
    fails(() => assertNotEqual([1], [1, undefined]));
    fails(() => assertNotContainsEqual([[1]], [1, undefined]));
  });

  it('not.toHaveProperty reads a bracket path: {a: [1]} has a[0]', () => {
    fails(() => assertNoProperty({ a: [1] }, 'a[0]'));
    assertHasProperty({ a: [1] }, 'a[0]', 1);
    assertHasProperty({ a: [{ b: 2 }] }, 'a[0].b', 2);
  });

  it('toMatchObject takes no property of Object.prototype', () => {
    fails(() => assertMatchObject({}, { toString: Object.prototype.toString }));
    assertNotMatchObject({}, { toString: Object.prototype.toString });
  });
});

// Second review of #317 (Codex): the cases its five fixes still left looser.
describe('never looser, the second review', () => {
  it('objectContaining reads properties of Object.prototype, as before', () => {
    fails(() =>
      assertNotEqual(
        {},
        objectContaining({ toString: Object.prototype.toString }),
      ),
    );
    assertEqual({}, objectContaining({ toString: Object.prototype.toString }));
  });

  it('a negation passes its lenient equality into arrayContaining and objectContaining', () => {
    fails(() => assertNotEqual([[1]], arrayContaining([[1, undefined]])));
    fails(() =>
      assertNotEqual({ a: [1] }, objectContaining({ a: [1, undefined] })),
    );
  });

  // A path with an empty segment (a leading or trailing dot, `..`, an empty
  // string, an empty `[]`) is refused: no reading of it can be looser.
  for (const path of ['.a', '', 'a.', 'a..b', 'a[]']) {
    it(`refuses the property path ${JSON.stringify(path)}`, () => {
      const subject = { a: { '': 1, b: 1 }, '': { a: 1 } };
      assert.throws(
        () => assertHasProperty(subject, path),
        /unsupported property path/,
      );
      assert.throws(
        () => assertNoProperty(subject, path),
        /unsupported property path/,
      );
    });
  }
});
