/**
 * The shared-dependency setup in test-helper.js fails on every refused or
 * throwing step, and nothing after a failure forgives it: a read that could
 * not find out is never "absent", a refused create is never redeemed by a
 * later read, and a group that could not be made active is never ready.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
// The headers each member sends are recorded per real handler class; the
// fakes below are none of them, and what they are sent is not under test.
import { beforeEach, describe, it } from 'node:test';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertMatch,
  assertMatchObject,
  assertNotContains,
  assertRejects,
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

const {
  activateSharedFunctionGroup,
  ensureSharedPackage,
  ensureSharedDependency,
  resetSharedDependencyCache,
} = require('../../helpers/test-helper');

type Answer = { ok: boolean };
const ok = (value: unknown = ''): Answer =>
  ({ ok: true, getResult: () => ({ value }) }) as Answer;
const refused = (message: string, status?: number, data = ''): Answer =>
  ({
    ok: false,
    getError: () => ({
      origin: 'refusal',
      message,
      response: { status, data },
    }),
  }) as Answer;
const absent = () => refused('Request failed with status code 404', 404);

const logger = { debug() {}, info() {}, warn() {}, error() {} };

/** A client whose members answer what each test says, recording calls. */
function fakeClient(
  members: Record<string, Record<string, Mock<(...args: any[]) => any>>>,
) {
  const calls: string[] = [];
  const client: Record<string, unknown> = {};
  for (const [factory, handler] of Object.entries(members)) {
    const recorded: Record<string, Mock<(...args: any[]) => any>> = {};
    for (const [name, fn] of Object.entries(handler)) {
      recorded[name] = mockFn(async (...args: unknown[]) => {
        calls.push(`${factory}.${name}`);
        return fn(...args);
      });
    }
    client[factory] = () => recorded;
  }
  return { client, calls };
}

const GROUP = 'ZAC_SHR_FUGR'; // shared_dependencies.function_groups of the template
const CLASS = 'ZAC_SHR_RUN01'; // shared_dependencies.classes of the template

const inactiveList = (objects: { type: string; name: string }[]) =>
  mockFn(async () => ok({ objects }));

beforeEach(() => resetSharedDependencyCache());

describe('activateSharedFunctionGroup', () => {
  const group = (
    activate: Mock<(...args: any[]) => any>,
    list: Mock<(...args: any[]) => any>,
  ) =>
    fakeClient({
      getFunctionGroup: { activate },
      getUtils: { getInactiveObjects: list },
    }).client;

  it('resolves when the group is off the inactive list', async () => {
    assert.equal(
      await activateSharedFunctionGroup(
        group(
          mockFn(async () => ok()),
          inactiveList([]),
        ),
        GROUP,
        undefined,
        logger,
      ),
      true,
    );
  });

  it('throws on a refused activation', async () => {
    await assertRejects(
      activateSharedFunctionGroup(
        group(
          mockFn(async () => refused('activation refused')),
          inactiveList([]),
        ),
        GROUP,
        undefined,
        logger,
      ),
      /could not be activated: activation refused/,
    );
  });

  it('throws when the inactive list cannot be read', async () => {
    await assertRejects(
      activateSharedFunctionGroup(
        group(
          mockFn(async () => ok()),
          mockFn(async () => refused('list refused')),
        ),
        GROUP,
        undefined,
        logger,
      ),
      /inactive list could not be read.*list refused/,
    );
  });

  it('throws when the group is still inactive', async () => {
    await assertRejects(
      activateSharedFunctionGroup(
        group(
          mockFn(async () => ok()),
          inactiveList([{ type: 'FUGR/I', name: `SAPL${GROUP}` }]),
        ),
        GROUP,
        undefined,
        logger,
      ),
      /still inactive/,
    );
  });

  it('lets a thrown activation through', async () => {
    await assertRejects(
      activateSharedFunctionGroup(
        group(
          mockFn(async () => {
            throw new Error('socket hang up');
          }),
          inactiveList([]),
        ),
        GROUP,
        undefined,
        logger,
      ),
      'socket hang up',
    );
  });
});

describe('ensureSharedPackage', () => {
  it('creates an absent package', async () => {
    const { client, calls } = fakeClient({
      getPackage: {
        readMetadata: mockFn(async () => absent()),
        create: mockFn(async () => ok()),
      },
    });
    await ensureSharedPackage(client, logger);
    assertEqual(calls, ['getPackage.readMetadata', 'getPackage.create']);
  });

  it('fails on a refused read that does not say absent, and creates nothing', async () => {
    const { client, calls } = fakeClient({
      getPackage: {
        readMetadata: mockFn(async () => refused('not authorized', 403)),
        create: mockFn(async () => ok()),
      },
    });
    await assertRejects(
      ensureSharedPackage(client, logger),
      /Could not determine whether shared package .* exists: not authorized/,
    );
    assertEqual(calls, ['getPackage.readMetadata']);
  });

  it('fails on a read that throws, and creates nothing', async () => {
    const { client, calls } = fakeClient({
      getPackage: {
        readMetadata: mockFn(async () => {
          throw new Error('ECONNRESET');
        }),
        create: mockFn(async () => ok()),
      },
    });
    await assertRejects(ensureSharedPackage(client, logger), 'ECONNRESET');
    assertEqual(calls, ['getPackage.readMetadata']);
  });

  it('fails on a refused create — a 409 "already exists" included', async () => {
    const { client, calls } = fakeClient({
      getPackage: {
        readMetadata: mockFn(async () => absent()),
        create: mockFn(async () =>
          refused('Resource Package does already exist', 409),
        ),
      },
      getUtils: { search: mockFn(async () => ok('ZAC_SHR_PKG')) },
    });
    await assertRejects(
      ensureSharedPackage(client, logger),
      /shared package create .* failed .*already exist.*HTTP 409/,
    );
    assertEqual(calls, ['getPackage.readMetadata', 'getPackage.create']);
  });
});

describe('ensureSharedDependency', () => {
  it('fails on a refused function group create, with no read to forgive it', async () => {
    const { client, calls } = fakeClient({
      getFunctionGroup: {
        readMetadata: resolves(
          resolvesOnce(mockFn(), absent()),
          ok('<group/>'),
        ),
        create: mockFn(async () => refused('no suitable component', 409)),
        activate: mockFn(async () => ok()),
      },
      getUtils: { getInactiveObjects: inactiveList([]) },
    });
    await assertRejects(
      ensureSharedDependency(client, 'function_groups', GROUP, logger),
      /shared functiongroup create .* no suitable component/,
    );
    assertEqual(calls, [
      'getFunctionGroup.readMetadata',
      'getFunctionGroup.create',
    ]);
  });

  it('fails when an existing group cannot be made active, and is not cached', async () => {
    const { client, calls } = fakeClient({
      getFunctionGroup: {
        readMetadata: mockFn(async () => ok('<group/>')),
        activate: mockFn(async () => refused('activation refused')),
      },
    });
    await assertRejects(
      ensureSharedDependency(client, 'function_groups', GROUP, logger),
      /could not be activated/,
    );
    await assertRejects(
      ensureSharedDependency(client, 'function_groups', GROUP, logger),
      /could not be activated/,
    );
    assertLength(
      calls.filter((c) => c.endsWith('.activate')),
      2,
    );
  });

  it('fails when a created group cannot be made active', async () => {
    const { client } = fakeClient({
      getFunctionGroup: {
        readMetadata: mockFn(async () => absent()),
        create: mockFn(async () => ok()),
        activate: mockFn(async () => ok()),
      },
      getUtils: {
        getInactiveObjects: inactiveList([{ type: 'FUGR/F', name: GROUP }]),
      },
    });
    await assertRejects(
      ensureSharedDependency(client, 'function_groups', GROUP, logger),
      /still inactive/,
    );
  });

  it('fails on a refused read of the active source, and writes nothing', async () => {
    const { client, calls } = fakeClient({
      getClass: {
        readMetadata: mockFn(async () => ok('<class/>')),
        read: mockFn(async () => refused('not authorized', 403)),
        lock: mockFn(async () => ok('HANDLE')),
        update: mockFn(async () => ok()),
        unlock: mockFn(async () => ok()),
        activate: mockFn(async () => ok()),
      },
    });
    await assertRejects(
      ensureSharedDependency(client, 'classes', CLASS, logger),
      /Could not read the active source .*not authorized/,
    );
    assertEqual(calls, ['getClass.readMetadata', 'getClass.read']);
  });

  it('fails on a thrown read of the active source, and writes nothing', async () => {
    const { client, calls } = fakeClient({
      getClass: {
        readMetadata: mockFn(async () => ok('<class/>')),
        read: mockFn(async () => {
          throw new Error('ETIMEDOUT');
        }),
        lock: mockFn(async () => ok('HANDLE')),
      },
    });
    await assertRejects(
      ensureSharedDependency(client, 'classes', CLASS, logger),
      'ETIMEDOUT',
    );
    assertNotContains(calls, 'getClass.lock');
  });

  it('writes an object whose active source is absent', async () => {
    const { client, calls } = fakeClient({
      getClass: {
        readMetadata: mockFn(async () => ok('<class/>')),
        read: mockFn(async () => absent()),
        lock: mockFn(async () => ok('HANDLE')),
        update: mockFn(async () => ok()),
        unlock: mockFn(async () => ok()),
        activate: mockFn(async () => ok()),
      },
    });
    await ensureSharedDependency(client, 'classes', CLASS, logger);
    assertContains(calls, 'getClass.update');
  });
});

describe('createDependencyDomain', () => {
  const { createDependencyDomain } = require('../../helpers/test-helper');
  const domain = {
    domainName: 'ZAC_DOM',
    packageName: 'ZPKG',
    dataType: 'CHAR',
    length: 10,
  };
  const delays = { params: { operation_delays: { default: 0 } } };

  it('fails on a refused create, and names a cleanup that failed too', async () => {
    const client = {
      validateDomain: mockFn(async () => ({ status: 200, data: '' })),
      createDomain: mockFn(async () => ok()),
      lockDomain: mockFn(async () => refused('locked by ZOTHER')),
      deleteDomain: mockFn(async () => refused('delete refused')),
    };
    const result = await createDependencyDomain(client, domain, delays);
    assert.equal(result.success, false);
    assertMatch(result.reason, /lockDomain failed .*locked by ZOTHER/);
    assertMatch(result.reason, /cleanup after it failed too: .*delete refused/);
  });

  it('fails on a refused create step', async () => {
    const client = {
      validateDomain: mockFn(async () => ({ status: 200, data: '' })),
      createDomain: mockFn(async () => refused('no authorization')),
    };
    const result = await createDependencyDomain(client, domain, delays);
    assertMatchObject(result, { success: false, created: false });
    assertMatch(result.reason, /createDomain failed .*no authorization/);
  });
});
