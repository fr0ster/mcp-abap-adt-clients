/**
 * A module replaced for the rest of a test file (spec §6.4): node:test's
 * `mock.module`, under the runner's `--experimental-test-module-mocks`, as in
 * auth-providers and mcp-abap-adt. What was `jest.mock(path, factory)`.
 *
 * Call it before the code under test is loaded: a module that bound the
 * replaced one before keeps the real one (the pin tests in `unit/mocking/`
 * prove both). The replacement is, as the Jest factory was:
 * - `{ keepReal: true }` — the real module's exports with `replacements` over
 *   them (`{ ...jest.requireActual(path), ...replacements }`);
 * - otherwise — `replacements` alone (a factory without `requireActual`).
 *
 * Node 24 takes the exports as `exports`; Node 22 has no `exports` option
 * (it gives an empty module) and takes `namedExports`. Which one applies is
 * read from what `require` answers, not from a version: `exports` first, and
 * when the module required does not carry every replacement, that mock is
 * restored and `namedExports` is used.
 */
import * as path from 'node:path';
import { mock } from 'node:test';
import { pathToFileURL } from 'node:url';

/** `mock.module`'s options with Node 24's `exports`, absent from Node 22's types. */
interface ModuleMockOptions {
  exports?: object;
  namedExports?: object;
}

/** What a module mock answers: its restore. */
export interface ModuleMockContext {
  restore(): void;
}

type Mocker = (
  specifier: string,
  options: ModuleMockOptions,
) => ModuleMockContext;

/** node:test's `mock.module`, given an absolute path as its file URL. */
const nodeMocker: Mocker = (specifier, options) =>
  (mock.module as unknown as Mocker)(
    path.isAbsolute(specifier) ? pathToFileURL(specifier).href : specifier,
    options,
  );

function carries(loaded: unknown, replacements: object): boolean {
  if (typeof loaded !== 'object' || loaded === null) return false;
  return Object.entries(replacements).every(
    ([name, value]) => Reflect.get(loaded, name) === value,
  );
}

/**
 * Replaces the module at `resolved` (an absolute path, `require.resolve`'s
 * answer) for every later `require` of it in this file. Throws when neither
 * form replaces it.
 */
export function mockModule(
  resolved: string,
  replacements: object,
  options: { keepReal?: boolean } = {},
  mocker: Mocker = nodeMocker,
): ModuleMockContext {
  if (Object.keys(replacements).length === 0)
    throw new Error('moduleMock: nothing to replace');
  const real: unknown = options.keepReal ? require(resolved) : {};
  if (typeof real !== 'object' || real === null) {
    throw new Error(`moduleMock: ${resolved} has no exports object`);
  }
  const replaced = { ...real, ...replacements };
  const viaExports = mocker(resolved, { exports: replaced });
  if (carries(require(resolved), replacements)) return viaExports;
  viaExports.restore();
  const viaNamed = mocker(resolved, { namedExports: replaced });
  if (carries(require(resolved), replacements)) return viaNamed;
  viaNamed.restore();
  throw new Error(`moduleMock: mock.module did not replace ${resolved}`);
}
