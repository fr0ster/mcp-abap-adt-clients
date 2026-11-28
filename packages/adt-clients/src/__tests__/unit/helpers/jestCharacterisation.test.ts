/**
 * Jest's own answers to the cases the assertion helpers claim its meaning
 * for (spec §6.2, §6.3, §6.1; plan Task 4). Runs on Jest while Jest is
 * installed: each case of `__expected__/characterisation.ts` is put to the
 * Jest matcher, and its recorded answer must be Jest's. The helpers' tests
 * put the same cases to the helpers. Removed with Jest (plan Task 10); the
 * table stays as the helpers' tests' data.
 */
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
  } catch {
    return false;
  }
};

describe("Jest's answers", () => {
  it.each(EQUAL_CASES.map((c) => [c.name, c] as const))(
    'toEqual: %s',
    (_n, c) => {
      expect(passes(() => expect(c.actual).toEqual(c.expected))).toBe(c.pass);
    },
  );
  it.each(MATCH_OBJECT_CASES.map((c) => [c.name, c] as const))(
    'toMatchObject: %s',
    (_n, c) => {
      expect(passes(() => expect(c.actual).toMatchObject(c.expected))).toBe(
        c.pass,
      );
    },
  );
  it.each(THROW_CASES.map((c) => [c.name, c] as const))(
    'toThrow: %s',
    (_n, c) => {
      expect(
        passes(() =>
          expect(() => {
            throw c.thrown;
          }).toThrow(c.expected as never),
        ),
      ).toBe(c.pass);
    },
  );
  it.each(PROPERTY_CASES.map((c) => [c.name, c] as const))(
    'toHaveProperty: %s',
    (_n, c) => {
      expect(
        passes(() =>
          c.value
            ? expect(c.actual).toHaveProperty(c.path, c.value[0])
            : expect(c.actual).toHaveProperty(c.path),
        ),
      ).toBe(c.pass);
    },
  );
  it.each(CLOSE_CASES.map((c) => [c.name, c] as const))(
    'toBeCloseTo: %s',
    (_n, c) => {
      expect(
        passes(() => expect(c.actual).toBeCloseTo(c.expected, c.digits)),
      ).toBe(c.pass);
    },
  );

  // The titles: each table registers its rows under a describe of its own,
  // and the case below reads the names Jest gave them.
  const seen = new Map<string, string[]>();
  for (const c of EACH_CASES) {
    describe(`each titles: ${c.name}`, () => {
      it.each(c.table as any[])(c.title, () => {
        const name = expect.getState().currentTestName ?? '';
        const titles = seen.get(c.name) ?? [];
        titles.push(
          name.slice(`Jest's answers each titles: ${c.name} `.length),
        );
        seen.set(c.name, titles);
      });
    });
  }
  afterAll(() => {
    for (const c of EACH_CASES)
      expect([c.name, seen.get(c.name)]).toEqual([c.name, c.titles]);
  });

  it.each(MOCK_CASES.map((c) => [c.name, c] as const))(
    'mock functions: %s',
    (_n, c) => {
      const m = c.initial === undefined ? jest.fn() : jest.fn(() => c.initial);
      const results: unknown[] = [];
      for (const step of c.steps) {
        if (step.do === 'call') results.push(m());
        else if (step.do === 'implement')
          m.mockImplementation(() => step.value);
        else if (step.do === 'once') m.mockImplementationOnce(() => step.value);
        else if (step.do === 'clear') m.mockClear();
        else m.mockReset();
      }
      expect(results).toEqual(c.results);
      expect(m.mock.calls).toHaveLength(c.calls);
    },
  );
});
