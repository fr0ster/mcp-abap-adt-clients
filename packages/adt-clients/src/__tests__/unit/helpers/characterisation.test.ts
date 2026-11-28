/**
 * The helpers give Jest's answers (spec §6.1–§6.3): every case of
 * `__expected__/characterisation.ts`, whose answers `jestCharacterisation.test.ts`
 * proves are Jest's, put to the helper that replaces the matcher.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertCloseTo,
  assertHasProperty,
  assertMatchObject,
  assertThrows,
  equals,
} from '../../helpers/assertions';
import { eachArgs, eachTitle } from '../../helpers/eachTitle';
import {
  clearMock,
  implement,
  mockFn,
  once,
  resetMock,
} from '../../helpers/mockFn';
import {
  CLOSE_CASES,
  EACH_CASES,
  EQUAL_CASES,
  MATCH_OBJECT_CASES,
  MOCK_CASES,
  PROPERTY_CASES,
  THROW_CASES,
} from './__expected__/characterisation';

const passes = (assertion: () => void): boolean => {
  try {
    assertion();
    return true;
  } catch (error) {
    if (error instanceof assert.AssertionError) return false;
    throw error;
  }
};

describe("the helpers give Jest's answers", () => {
  for (const c of EQUAL_CASES) {
    it(`toEqual: ${c.name}`, () =>
      assert.equal(equals(c.actual, c.expected), c.pass));
  }
  for (const c of MATCH_OBJECT_CASES) {
    it(`toMatchObject: ${c.name}`, () =>
      assert.equal(
        passes(() => assertMatchObject(c.actual, c.expected)),
        c.pass,
      ));
  }
  for (const c of THROW_CASES) {
    it(`toThrow: ${c.name}`, () =>
      assert.equal(
        passes(() =>
          assertThrows(() => {
            throw c.thrown;
          }, c.expected),
        ),
        c.pass,
      ));
  }
  for (const c of PROPERTY_CASES) {
    it(`toHaveProperty: ${c.name}`, () =>
      assert.equal(
        passes(() =>
          c.value
            ? assertHasProperty(c.actual, c.path, c.value[0])
            : assertHasProperty(c.actual, c.path),
        ),
        c.pass,
      ));
  }
  for (const c of CLOSE_CASES) {
    it(`toBeCloseTo: ${c.name}`, () =>
      assert.equal(
        passes(() => assertCloseTo(c.actual, c.expected, c.digits)),
        c.pass,
      ));
  }
  for (const c of EACH_CASES) {
    it(`each titles: ${c.name}`, () =>
      assert.deepEqual(
        eachArgs(c.table).map((args, index) => eachTitle(c.title, args, index)),
        c.titles,
      ));
  }
  for (const c of MOCK_CASES) {
    it(`mock functions: ${c.name}`, () => {
      const initial = c.initial;
      const m = initial === undefined ? mockFn() : mockFn(() => initial);
      const results: unknown[] = [];
      for (const step of c.steps) {
        if (step.do === 'call') results.push(m());
        else if (step.do === 'implement') implement(m, () => step.value);
        else if (step.do === 'once') once(m, () => step.value);
        else if (step.do === 'clear') clearMock(m);
        else resetMock(m);
      }
      assert.deepEqual(results, c.results);
      assert.equal(m.mock.callCount(), c.calls);
    });
  }
});
