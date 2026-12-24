// check-error-union's reading of `analyse`, against declarations of its own.
//   node tools/interfaces-adt/test-check-error-union.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { check, problems } = require('./check-error-union');

/** The problems of one file holding `declarations`. */
function problemsOf(declarations) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'error-union-'));
  try {
    const file = path.join(dir, 'fixture.ts');
    fs.writeFileSync(file, declarations);
    problems.length = 0;
    check([file]);
    return problems.map((p) => p.slice(p.indexOf(' ') + 1));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The names the fixtures use, declared so the type checker resolves them. */
const BASE = `
interface IAdtError { message: string }
type IAnalyse<E> = (answer: unknown) => E | undefined;
interface IAdtOperationOptions<E> { headers?: string; marker?: E }
interface IAdtResponse<T, E = IAdtError> { value?: T; error?: E }
`;

/** An interface whose generic overload takes `options: <optionsType>`. */
const member = (optionsType, prelude = '') => `${BASE}
${prelude}
interface IReader {
  read<E extends IAdtError>(
    config: string,
    options: ${optionsType},
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  read(config: string, options?: { headers?: string }): Promise<IAdtResponse<string>>;
}
`;

const DOES_NOT_REQUIRE =
  'read: the generic overload does not require `analyse`';

// Required in a type literal, in an intersection, through a local alias.
assert.deepEqual(problemsOf(member('{ analyse: IAnalyse<E> }')), []);
assert.deepEqual(
  problemsOf(member('IAdtOperationOptions<E> & { analyse: IAnalyse<E> }')),
  [],
);
assert.deepEqual(
  problemsOf(
    member(
      'WithAnalyse<E, IAdtOperationOptions<E>>',
      'type WithAnalyse<E, O> = O & { analyse: IAnalyse<E> };',
    ),
  ),
  [],
);
// A union with a member that leaves it out: not required.
assert.deepEqual(problemsOf(member('{} | { analyse: IAnalyse<E> }')), [
  DOES_NOT_REQUIRE,
]);
assert.deepEqual(
  problemsOf(
    member(
      'Either<E>',
      'type Either<E> = { headers: string } | ({ analyse: IAnalyse<E> });',
    ),
  ),
  [DOES_NOT_REQUIRE],
);
// Optional, or only deeper inside another property: not required.
assert.deepEqual(problemsOf(member('{ analyse?: IAnalyse<E> }')), [
  DOES_NOT_REQUIRE,
]);
assert.deepEqual(problemsOf(member('{ inner: { analyse: IAnalyse<E> } }')), [
  DOES_NOT_REQUIRE,
]);
// Resolved by the type checker: `Readonly` keeps it required, `never` drops
// out of a union, an interface declaring it counts.
assert.deepEqual(problemsOf(member('Readonly<{ analyse: IAnalyse<E> }>')), []);
assert.deepEqual(problemsOf(member('never | { analyse: IAnalyse<E> }')), []);
assert.deepEqual(
  problemsOf(
    member(
      'IWithAnalyse<E>',
      'interface IWithAnalyse<E> { analyse: IAnalyse<E> }',
    ),
  ),
  [],
);
assert.deepEqual(problemsOf(member('Partial<{ analyse: IAnalyse<E> }>')), [
  DOES_NOT_REQUIRE,
]);
assert.deepEqual(problemsOf(member('never')), [DOES_NOT_REQUIRE]);

// Compiled with the package's own settings: a Node-only type (its `types`
// are `node`, its `lib` has no DOM) resolves as in the package's build.
assert.deepEqual(
  problemsOf(member('NodeJS.RefCounted & { analyse: IAnalyse<E> }')),
  [],
);

// Every member of a union requiring it: required.
assert.deepEqual(
  problemsOf(
    member('{ analyse: IAnalyse<E>; a: 1 } | { analyse: IAnalyse<E>; b: 2 }'),
  ),
  [],
);

console.log(
  'ok - check-error-union: `analyse` required on every constituent of the resolved type (unions, intersections, aliases, Readonly, never)',
);
