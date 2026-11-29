/**
 * The cases each assertion helper claims Jest's meaning for (spec §6.2,
 * §6.3, §6.1), with Jest's own answer to each: `pass` is whether Jest's
 * matcher passed. `jestCharacterisation.test.ts` (on Jest) proves Jest gives
 * these answers; the helpers' tests (on node:test) prove the helpers give the
 * same. Runner-neutral data: no runner's API here.
 */

class Point {
  constructor(
    public x: number,
    public y: number,
  ) {}
}

const circularA: Record<string, unknown> = { v: 1 };
circularA.self = circularA;
const circularB: Record<string, unknown> = { v: 1 };
circularB.self = circularB;

/** `expect(actual).toEqual(expected)` */
export const EQUAL_CASES: ReadonlyArray<{
  name: string;
  actual: unknown;
  expected: unknown;
  pass: boolean;
}> = [
  {
    name: 'undefined property ignored, actual side',
    actual: { a: 1, b: undefined },
    expected: { a: 1 },
    pass: true,
  },
  {
    name: 'undefined property ignored, expected side',
    actual: { a: 1 },
    expected: { a: 1, b: undefined },
    pass: true,
  },
  {
    name: 'class instance equals its plain fields',
    actual: new Point(1, 2),
    expected: { x: 1, y: 2 },
    pass: true,
  },
  { name: '0 and -0 differ', actual: 0, expected: -0, pass: false },
  {
    name: 'NaN equals NaN',
    actual: Number.NaN,
    expected: Number.NaN,
    pass: true,
  },
  {
    name: 'dates by time',
    actual: new Date(5),
    expected: new Date(5),
    pass: true,
  },
  {
    name: 'dates differing',
    actual: new Date(5),
    expected: new Date(6),
    pass: false,
  },
  {
    name: 'regexps by source and flags',
    actual: /a/g,
    expected: /a/g,
    pass: true,
  },
  {
    name: 'regexps differing in flags',
    actual: /a/g,
    expected: /a/i,
    pass: false,
  },
  {
    name: 'errors by message',
    actual: new Error('x'),
    expected: new Error('x'),
    pass: true,
  },
  {
    name: 'errors differing in message',
    actual: new Error('x'),
    expected: new Error('y'),
    pass: false,
  },
  {
    name: 'arrays of different length',
    actual: [1],
    expected: [1, 2],
    pass: false,
  },
  {
    name: 'nested arrays',
    actual: [1, [2, { a: 3 }]],
    expected: [1, [2, { a: 3 }]],
    pass: true,
  },
  { name: 'array is not an object', actual: [], expected: {}, pass: false },
  {
    name: 'sets in any order',
    actual: new Set([1, { a: 1 }]),
    expected: new Set([{ a: 1 }, 1]),
    pass: true,
  },
  {
    name: 'maps differing in a value',
    actual: new Map([[1, 'a']]),
    expected: new Map([[1, 'b']]),
    pass: false,
  },
  {
    name: 'boxed string and primitive differ',
    actual: Object('a'),
    expected: 'a',
    pass: false,
  },
  {
    name: 'circular values',
    actual: circularA,
    expected: circularB,
    pass: true,
  },
  {
    name: 'extra defined property',
    actual: { a: 1, b: 2 },
    expected: { a: 1 },
    pass: false,
  },
];

/** `expect(actual).toMatchObject(expected)` */
export const MATCH_OBJECT_CASES: ReadonlyArray<{
  name: string;
  actual: unknown;
  expected: object;
  pass: boolean;
}> = [
  {
    name: 'extra keys ignored',
    actual: { a: 1, b: 2 },
    expected: { a: 1 },
    pass: true,
  },
  {
    name: 'expected undefined key must be present',
    actual: { a: 1 },
    expected: { b: undefined },
    pass: false,
  },
  {
    name: 'present undefined key matches',
    actual: { b: undefined },
    expected: { b: undefined },
    pass: true,
  },
  {
    name: 'inherited key counts',
    actual: Object.create({ a: 1 }),
    expected: { a: 1 },
    pass: true,
  },
  {
    name: 'arrays by length, subsets inside',
    actual: [{ a: 1, b: 2 }],
    expected: [{ a: 1 }],
    pass: true,
  },
  {
    name: 'arrays of different length',
    actual: [{ a: 1 }, { a: 2 }],
    expected: [{ a: 1 }],
    pass: false,
  },
  {
    name: 'nested subset',
    actual: { a: { b: 1, c: 2 } },
    expected: { a: { b: 1 } },
    pass: true,
  },
  {
    name: 'nested mismatch',
    actual: { a: { b: 1 } },
    expected: { a: { b: 2 } },
    pass: false,
  },
];

/** `expect(fn).toThrow(expected)` */
export const THROW_CASES: ReadonlyArray<{
  name: string;
  thrown: unknown;
  expected: string | RegExp | Error | (new (...a: never[]) => unknown);
  pass: boolean;
}> = [
  {
    name: 'string included in the message',
    thrown: new TypeError('bad thing'),
    expected: 'bad',
    pass: true,
  },
  {
    name: 'string not in the message',
    thrown: new TypeError('bad thing'),
    expected: 'good',
    pass: false,
  },
  {
    name: 'regexp on the message',
    thrown: new TypeError('bad thing'),
    expected: /^bad/,
    pass: true,
  },
  {
    name: 'regexp not on the name',
    thrown: new TypeError('bad thing'),
    expected: /^TypeError/,
    pass: false,
  },
  {
    name: 'class by instanceof',
    thrown: new TypeError('x'),
    expected: TypeError,
    pass: true,
  },
  {
    name: 'other class',
    thrown: new TypeError('x'),
    expected: RangeError,
    pass: false,
  },
  {
    name: 'error object, same message',
    thrown: new Error('m'),
    expected: new Error('m'),
    pass: true,
  },
  {
    name: 'error object, other message',
    thrown: new Error('m'),
    expected: new Error('n'),
    pass: false,
  },
  {
    name: 'error object, different causes',
    thrown: new Error('m', { cause: 1 }),
    expected: new Error('m', { cause: 2 }),
    pass: false,
  },
];

/** `expect(actual).toHaveProperty(path[, value])` */
export const PROPERTY_CASES: ReadonlyArray<{
  name: string;
  actual: unknown;
  path: string | string[];
  value?: [unknown];
  pass: boolean;
}> = [
  { name: 'dotted path', actual: { a: { b: 1 } }, path: 'a.b', pass: true },
  { name: 'array path', actual: { a: { b: 1 } }, path: ['a', 'b'], pass: true },
  { name: 'inherited', actual: Object.create({ a: 1 }), path: 'a', pass: true },
  { name: 'missing', actual: { a: 1 }, path: 'b', pass: false },
  {
    name: 'present with undefined',
    actual: { a: undefined },
    path: 'a',
    pass: true,
  },
  {
    name: 'value equal by toEqual',
    actual: { a: { b: [1] } },
    path: 'a.b',
    value: [[1]],
    pass: true,
  },
  {
    name: 'value differing',
    actual: { a: 1 },
    path: 'a',
    value: [2],
    pass: false,
  },
];

/** `expect(actual).toBeCloseTo(expected, digits?)` */
export const CLOSE_CASES: ReadonlyArray<{
  name: string;
  actual: number;
  expected: number;
  digits?: number;
  pass: boolean;
}> = [
  {
    name: '0.1 + 0.2 close to 0.3',
    actual: 0.1 + 0.2,
    expected: 0.3,
    pass: true,
  },
  { name: '0.3 not close to 0.31', actual: 0.3, expected: 0.31, pass: false },
  { name: 'one digit', actual: 1.23, expected: 1.2, digits: 1, pass: true },
  {
    name: 'infinity close to itself',
    actual: Number.POSITIVE_INFINITY,
    expected: Number.POSITIVE_INFINITY,
    pass: true,
  },
];

/** The titles `it.each(table)(title, …)` prints, row by row. */
export const EACH_CASES: ReadonlyArray<{
  name: string;
  title: string;
  table: ReadonlyArray<unknown>;
  titles: string[];
}> = [
  {
    // A key path that runs past what the row holds stops at the last value
    // found, and the rest of the path goes with it; a name the row lacks
    // stays as written.
    name: '$key.path past the value',
    title: '$label.runSync of $missing, $none.x',
    table: [{ label: 'R', none: null }],
    titles: ['R of $missing, null'],
  },
  {
    name: '%s over array rows',
    title: 'reads %s as %s',
    table: [
      ['a', 1],
      ['b', 2],
    ],
    titles: ['reads a as 1', 'reads b as 2'],
  },
  {
    name: '%s over a 1-d table',
    title: 'value %s',
    table: ['x', 'y'],
    titles: ['value x', 'value y'],
  },
  {
    name: '%p of a string and an object',
    title: '%p then %p',
    table: [['s', { a: 1 }]],
    titles: ['"s" then {"a": 1}'],
  },
  {
    name: '%j',
    title: 'json %j',
    table: [[{ a: [1] }]],
    titles: ['json {"a":[1]}'],
  },
  {
    name: '%d and %i',
    title: '%d / %i',
    table: [[1.5, 2.7]],
    titles: ['1.5 / 2'],
  },
  {
    name: '%# is the index',
    title: 'row %#: %s',
    table: [['a'], ['b']],
    titles: ['row 0: a', 'row 1: b'],
  },
  {
    name: '$key over object rows',
    title: '$name has $kind',
    table: [{ name: 'n1', kind: 'k1' }],
    titles: ['n1 has k1'],
  },
  {
    name: 'a % in a string argument',
    title: 'value %s',
    table: ['50%'],
    titles: ['value 50%'],
  },
];

/**
 * Mock-function semantics: each case is a script of steps over one mock,
 * and `results` what each call returned under Jest.
 */
export type MockStep =
  | { do: 'call' }
  | { do: 'implement'; value: string }
  | { do: 'once'; value: string }
  | { do: 'clear' }
  | { do: 'reset' };

export const MOCK_CASES: ReadonlyArray<{
  name: string;
  initial?: string;
  steps: MockStep[];
  results: unknown[];
  calls: number;
}> = [
  {
    name: 'one-time answers first in, first out, then the implementation',
    initial: 'init',
    steps: [
      { do: 'once', value: 'a' },
      { do: 'once', value: 'b' },
      { do: 'call' },
      { do: 'call' },
      { do: 'call' },
    ],
    results: ['a', 'b', 'init'],
    calls: 3,
  },
  {
    name: 'clear keeps the implementation and the queue, forgets the calls',
    initial: 'init',
    steps: [
      { do: 'call' },
      { do: 'once', value: 'a' },
      { do: 'clear' },
      { do: 'call' },
      { do: 'call' },
    ],
    results: ['init', 'a', 'init'],
    calls: 2,
  },
  {
    name: 'reset empties the queue and leaves an implementation returning undefined',
    initial: 'init',
    steps: [
      { do: 'once', value: 'a' },
      { do: 'implement', value: 'impl' },
      { do: 'reset' },
      { do: 'call' },
    ],
    results: [undefined],
    calls: 1,
  },
];
