/**
 * The function group a FunctionModule / FunctionInclude flow builds in comes
 * by the route its case states. Each route's failure is the setup's failure:
 * the default-package route is never a recovery from a failed shared setup,
 * a read that could not find out is never "absent", and a refused create is
 * never redeemed by a later read.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import {
  assertCalledTimes,
  assertNotCalled,
  assertRejects,
  assertThrows,
} from '../../helpers/assertions';
import { mockFn, resolves, resolvesOnce } from '../../helpers/mockFn';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';

// The modules the code under test must see replaced, before it loads.
mockAdtHeaders({
  integrationHeadersOf: () => ({
    accept: 'text/plain',
    contentType: 'text/plain',
  }),
});

import {
  ensureFunctionGroupFor,
  functionGroupRouteOf,
  type IFunctionGroupClient,
  type ISharedSetup,
} from '../../helpers/functionGroupRoute';

const ok = (value: unknown = '') =>
  ({ ok: true, getResult: () => ({ value }) }) as never;
const refused = (message: string, status?: number) =>
  ({
    ok: false,
    getError: () => ({
      origin: 'refusal',
      message,
      response: { status, data: '' },
    }),
  }) as never;

function setupWith(overrides: Partial<ISharedSetup> = {}): ISharedSetup {
  return {
    ensureSharedPackage: mockFn(async () => undefined),
    ensureSharedDependency: mockFn(async () => undefined),
    resolvePackageName: () => 'ZPKG',
    resolveTransportRequest: () => undefined,
    ...overrides,
  };
}

function clientWith(
  read: Mock<(...args: any[]) => any>,
  create: Mock<(...args: any[]) => any> = mockFn(),
): IFunctionGroupClient {
  return {
    getFunctionGroup: () => ({ readMetadata: read, create }),
  } as unknown as IFunctionGroupClient;
}

const LABEL = 'create_function_module[adt_function_module]';
const shared = { function_group_name: 'ZFG', function_group_route: 'shared' };
const inPackage = {
  function_group_name: 'ZFG',
  function_group_route: 'default_package',
};

describe('functionGroupRouteOf', () => {
  it('reads the two routes', () => {
    assert.equal(functionGroupRouteOf(shared, LABEL), 'shared');
    assert.equal(functionGroupRouteOf(inPackage, LABEL), 'default_package');
  });

  it('throws a configuration defect for a missing or unknown route', () => {
    assertThrows(
      () => functionGroupRouteOf({}, LABEL),
      /params.function_group_route must be/,
    );
    assertThrows(
      () => functionGroupRouteOf({ function_group_route: 'fallback' }, LABEL),
      /got "fallback"/,
    );
  });
});

describe('ensureFunctionGroupFor — the shared route', () => {
  it('fails when the shared package setup fails, and never falls back', async () => {
    const read = mockFn();
    const setup = setupWith({
      ensureSharedPackage: mockFn(async () => {
        throw new Error('no transport layer');
      }),
    });
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(read),
        shared,
        LABEL,
        'd',
        undefined,
        setup,
      ),
      'no transport layer',
    );
    assertNotCalled(read);
  });

  it('fails when the shared dependency setup fails', async () => {
    const read = mockFn();
    const setup = setupWith({
      ensureSharedDependency: mockFn(async () => {
        throw new Error('group still inactive');
      }),
    });
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(read),
        shared,
        LABEL,
        'd',
        undefined,
        setup,
      ),
      'group still inactive',
    );
    assertNotCalled(read);
  });
});

describe('ensureFunctionGroupFor — the default-package route', () => {
  it('creates an absent group', async () => {
    const create = mockFn(async () => ok());
    await ensureFunctionGroupFor(
      clientWith(
        mockFn(async () => refused('not found', 404)),
        create,
      ),
      inPackage,
      LABEL,
      'd',
      undefined,
      setupWith(),
    );
    assertCalledTimes(create, 1);
  });

  it('fails when the read cannot find out, and creates nothing', async () => {
    const create = mockFn(async () => ok());
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(
          mockFn(async () => refused('not authorized', 403)),
          create,
        ),
        inPackage,
        LABEL,
        'd',
        undefined,
        setupWith(),
      ),
      /Cannot verify function group ZFG/,
    );
    assertNotCalled(create);
  });

  it('fails on a refused create, although a read afterwards finds the group', async () => {
    const read = resolves(
      resolvesOnce(mockFn(), refused('not found', 404)),
      ok('<group/>'),
    );
    const create = mockFn(async () => refused('no suitable component', 409));
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(read, create),
        inPackage,
        LABEL,
        'd',
        undefined,
        setupWith(),
      ),
      /create function group ZFG.*no suitable component/,
    );
    assertCalledTimes(read, 1);
  });

  it('fails on a create that throws', async () => {
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(
          mockFn(async () => refused('not found', 404)),
          mockFn(async () => {
            throw new Error('ECONNRESET');
          }),
        ),
        inPackage,
        LABEL,
        'd',
        undefined,
        setupWith(),
      ),
      'ECONNRESET',
    );
  });

  it('never runs the shared setup', async () => {
    const setup = setupWith();
    await ensureFunctionGroupFor(
      clientWith(mockFn(async () => ok('<group/>'))),
      inPackage,
      LABEL,
      'd',
      undefined,
      setup,
    );
    assertNotCalled(setup.ensureSharedPackage);
  });
});

describe('ensureFunctionGroupFor — an exception document inside a 200', () => {
  const { ADT_NO_FAILURE } = require('@mcp-abap-adt/interfaces-adt');
  const EXCEPTION =
    '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceNoAccess"/><message lang="EN">No authorization</message></exc:exception>';
  /** A member answering the exception document, honouring its analyse. */
  const honouring = () =>
    mockFn(async (...args: unknown[]) => {
      const options = args[1] as
        | { analyse?: (v: unknown, w: unknown) => unknown }
        | undefined;
      const verdict = options?.analyse
        ? options.analyse(ADT_NO_FAILURE, { status: 200, data: EXCEPTION })
        : ADT_NO_FAILURE;
      return verdict === ADT_NO_FAILURE
        ? ok(EXCEPTION)
        : { ok: false, getError: () => verdict };
    });

  it('fails a lookup answered with one, and creates nothing', async () => {
    const create = mockFn(async () => ok());
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(honouring(), create),
        inPackage,
        LABEL,
        'd',
        undefined,
        setupWith(),
      ),
      /Cannot verify function group ZFG.*No authorization/,
    );
    assertNotCalled(create);
  });

  it('fails a create answered with one', async () => {
    await assertRejects(
      ensureFunctionGroupFor(
        clientWith(
          mockFn(async () => refused('not found', 404)),
          honouring(),
        ),
        inPackage,
        LABEL,
        'd',
        undefined,
        setupWith(),
      ),
      /create function group ZFG.*No authorization/,
    );
  });
});
