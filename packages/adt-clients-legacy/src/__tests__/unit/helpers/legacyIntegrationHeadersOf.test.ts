/**
 * `integrationHeadersOf` on the legacy handlers: every header member of a
 * legacy client's handler resolves a recorded pair, or is a registered
 * refusal that sends nothing; and the legacy tests that reach SAP take the
 * strict resolver alone, as the root package's
 * `integrationHeadersOf.test.ts` holds for its own. The handler walk is that
 * file's.
 */

import assert from 'node:assert/strict';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  AdtClass,
  AdtClient,
  AdtContentTypesBase,
} from '@mcp-abap-adt/adt-clients';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  integrationHeadersOf,
  TEST_HEADERS,
} from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertCompare,
  assertEqual,
  assertInstanceOf,
  assertThrows,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import {
  mockFn,
  returns,
} from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { sourceDirOf } from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';
import { resolverOffenders } from '../../../../../adt-clients/src/__tests__/unit/helpers/resolverScan';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';
import { AdtExecutorLegacy } from '../../../clients/AdtExecutorLegacy';
import { AdtFunctionIncludeLegacy } from '../../../core/functionInclude/AdtFunctionIncludeLegacy';
import { AdtIncludeLegacy } from '../../../core/include/AdtIncludeLegacy';
import { LEGACY_REFUSED } from '../../helpers/legacyMembers';
import { REFUSED_WITHOUT_REQUEST } from '../../helpers/legacyRegistrations';

/**
 * The members that take `options.headers` since 36.0.0 (MIGRATION-36.md):
 * the object handlers' and the utilities', looked up on every handler a
 * client factory hands out, and the standalone classes' own.
 */
const HANDLER_MEMBERS = [
  'create',
  'update',
  'updateMetadata',
  'delete',
  'checkDeletion',
  'check',
  'activate',
  'checkState',
  'removeObject',
  'addObject',
  'createTask',
  'changeTaskType',
  'moveObjects',
  'getWhereUsed',
  'getWhereUsedScope',
  'getVirtualFoldersContents',
  'fetchNodeStructure',
  'activateObjectsGroup',
  'activateObjects',
  'checkDeletionGroup',
  'deleteObjectsGroup',
  'getSqlQuery',
  'getTableContents',
];
/** A mock connection; `sent` counts the requests that reached it. */
function connection(): IAbapConnection & { sent: number } {
  const conn = {
    sent: 0,
    makeAdtRequest: async () => {
      conn.sent++;
      return { status: 200, data: '' };
    },
    setSessionType: mockFn(),
    getSessionId: returns(mockFn(), 'session'),
  };
  return conn as unknown as IAbapConnection & { sent: number };
}

const logger = { debug() {}, info() {}, warn() {}, error() {} };

type Handler = Record<string, (...args: unknown[]) => Promise<unknown>>;

/** Every handler a client's `get…()` factories hand out, by factory name. */
function handlersOf(
  client: AdtClient,
): { factory: string; handler: Handler }[] {
  const names = new Set<string>();
  let proto: object | null = Object.getPrototypeOf(client);
  while (proto && proto !== Object.prototype) {
    for (const name of Object.getOwnPropertyNames(proto))
      if (/^get[A-Z]/.test(name)) names.add(name);
    proto = Object.getPrototypeOf(proto);
  }
  const found: { factory: string; handler: Handler }[] = [];
  for (const factory of [...names].sort()) {
    const handler = (client as unknown as Record<string, () => unknown>)[
      factory
    ]?.call(client);
    if (handler && typeof handler === 'object')
      found.push({ factory, handler: handler as Handler });
  }
  return found;
}

/** `[label, handler, member]` for every header member a handler has. */
function headerMembers(
  label: string,
  handler: Handler,
  members: readonly string[] = HANDLER_MEMBERS,
): [string, Handler, string][] {
  return members
    .filter((member) => typeof handler[member] === 'function')
    .map((member) => [`${label}.${member}`, handler, member]);
}

describe('integrationHeadersOf', () => {
  it('throws for a handler shaped like a legacy refusal that is not one', () => {
    const sent: unknown[] = [];
    const send = async (_config: unknown, options: { headers: unknown }) => {
      sent.push(options.headers);
    };
    // An objectType the legacy client does not refuse.
    assertThrows(
      () =>
        integrationHeadersOf({ objectType: 'Class', create: send }, 'create'),
      'Object.create',
    );
    // A refused type's name and keys, but a member that sends.
    // @ts-expect-error -- 7.40 does not serve domain; the refusal is for a caller outside the type system
    const real = new AdtClientLegacy(connection(), logger).getDomain();
    const forged: Record<string, unknown> = { ...real, create: send };
    assertThrows(() => integrationHeadersOf(forged, 'create'), 'Object.create');
    // A class that only borrows a legacy refusal's name.
    class AdtPackageLegacy {
      async create(_config: unknown, options: { headers: unknown }) {
        sent.push(options.headers);
      }
    }
    assertThrows(
      () => integrationHeadersOf(new AdtPackageLegacy(), 'create'),
      'AdtPackageLegacy.create',
    );
    // The real ones still pass.
    assert.equal(integrationHeadersOf(real, 'create'), TEST_HEADERS);
    assert.equal(
      integrationHeadersOf(
        // @ts-expect-error -- 7.40 does not serve package; the refusal is for a caller outside the type system
        new AdtClientLegacy(connection(), logger).getPackage(),
        'create',
      ),
      TEST_HEADERS,
    );
    assertEqual(sent, []);
  });

  it('resolves every header member of every legacy handler, or proves it sends nothing', async () => {
    const conn = connection();
    // @ts-expect-error -- the modern harness drives a 7.40 client as a caller outside the type system would: its gates refuse what 7.40 does not serve, and the run proves the runtime refusals
    const legacy = handlersOf(new AdtClientLegacy(conn, logger)).flatMap(
      ({ factory, handler }) => headerMembers(`${factory}()`, handler),
    );
    assertCompare(legacy.length, '>', 150);
    const sentWithTestHeaders: string[] = [];
    let refusals = 0;
    for (const [label, handler, member] of legacy) {
      // Throws, and fails the test, for a member with no pair at all.
      const pair = integrationHeadersOf(handler, member);
      if (pair !== TEST_HEADERS) continue;
      refusals++;
      const before = conn.sent;
      const answer = (await handler[member]?.call(handler, {}, undefined, {
        headers: pair,
      })) as { ok?: boolean };
      if (answer?.ok !== false || conn.sent !== before)
        sentWithTestHeaders.push(label);
    }
    // The absent types and the legacy package, request and data-preview
    // refusals: each was called, and none sent a request.
    assertCompare(refusals, '>', 50);
    assertEqual(sentWithTestHeaders, []);
  });

  /**
   * `REFUSED_WITHOUT_REQUEST` and the inventory's refused rows are one list
   * (spec §11.1 "Refusals"): every member a legacy class handler refuses is
   * one `integrationHeadersOf` lets through without a pair, and no other. The
   * inventory (`legacyMemberInventory.test.ts`) calls each of those rows and
   * proves it sends nothing, so this agreement is what carries that proof
   * here. Left out, each for its reason:
   * - an absent type's handler's rows — `isAbsentOnLegacy` recognises those
   *   by their refusal, not by a list;
   * - a row by case (`member[case]`) — that member sends for its other cases,
   *   so a per-member entry would let a sending call go without a pair.
   */
  it('lets through exactly the members the inventory refuses on a legacy class handler', () => {
    const conn = connection();
    const owners: Record<string, object> = {};
    for (const client of [
      new AdtClientLegacy(conn, logger),
      new AdtExecutorLegacy(conn, logger),
    ]) {
      for (const getter of Object.keys(LEGACY_REFUSED)) {
        const make = (client as unknown as Record<string, unknown>)[getter];
        if (typeof make === 'function') owners[getter] = make.call(client);
      }
    }
    const fromInventory = new Set<string>();
    for (const [getter, rows] of Object.entries(LEGACY_REFUSED)) {
      const handler = owners[getter];
      if (!handler) throw new Error(`No legacy getter ${getter}`);
      // An absent handler (C5) refuses every operation and sends nothing.
      if (
        (
          Object.getPrototypeOf(handler) as {
            constructor?: { name?: string };
          }
        ).constructor?.name?.endsWith('AbsentLegacy')
      )
        continue;
      for (const member of Object.keys(rows)) {
        if (member.endsWith(']')) continue;
        let proto: object | null = handler;
        while (proto && !Object.hasOwn(proto, member))
          proto = Object.getPrototypeOf(proto);
        const owner = (proto as { constructor?: { name?: string } } | null)
          ?.constructor?.name;
        fromInventory.add(`${owner}.${member}`);
      }
    }
    const fromHelper = REFUSED_WITHOUT_REQUEST.flatMap(
      ([implementation, members]) =>
        members.map(
          (member) => `${(implementation as { name?: string }).name}.${member}`,
        ),
    );
    assertCompare(fromHelper.length, '>', 30);
    assertEqual([...fromHelper].sort(), [...fromInventory].sort());
  });

  /**
   * `LegacyRefusals.test.ts` calls every row of `LEGACY_REFUSED` with the
   * strict resolver, on a real system. The inventory calls the same rows with
   * the unit resolver, whose `TEST_HEADERS` fallback hides a member with no
   * pair and no refusal registration; here each row goes through the strict
   * one, so a refused member the registrations miss fails without a system.
   */
  it('resolves the strict pair for every refused row, and the row sends nothing', async () => {
    const conn = connection();
    const owners = [
      new AdtClientLegacy(conn, logger),
      new AdtExecutorLegacy(conn, logger),
    ];
    const unresolved: string[] = [];
    let rows = 0;
    for (const [getter, members] of Object.entries(LEGACY_REFUSED)) {
      const owner = owners.find(
        (client) =>
          typeof (client as unknown as Record<string, unknown>)[getter] ===
          'function',
      );
      if (!owner) throw new Error(`No legacy getter ${getter}`);
      const make = (owner as unknown as Record<string, () => unknown>)[
        getter
      ] as () => unknown;
      for (const [member, row] of Object.entries(members)) {
        rows++;
        try {
          await row.call(
            make.call(owner) as Record<string, unknown>,
            integrationHeadersOf,
          );
        } catch (error) {
          unresolved.push(`${getter}.${member}: ${(error as Error).message}`);
        }
      }
    }
    assertCompare(rows, '>', 150);
    assertEqual(unresolved, []);
    assert.equal(conn.sent, 0);
  });

  it('hands out the inherited stateless class update on a legacy client', () => {
    const cls = new AdtClientLegacy(connection(), logger, {
      contentTypes: new AdtContentTypesBase(false),
    }).getClass();
    assert.equal(cls.update, AdtClass.prototype.update);
    assertEqual(integrationHeadersOf(cls, 'update'), {
      accept: 'text/plain',
      contentType: 'text/plain',
    });
  });

  it('records the measured v1 pair for the function include create on a legacy client', () => {
    const include = new AdtClientLegacy(
      connection(),
      logger,
    ).getFunctionInclude();
    assertInstanceOf(include, AdtFunctionIncludeLegacy);
    const v1 = 'application/vnd.sap.adt.functions.fincludes+xml';
    assertEqual(integrationHeadersOf(include, 'create'), {
      accept: v1,
      contentType: v1,
    });
    // The modern client keeps v2.
    assert.equal(
      integrationHeadersOf(
        new AdtClient(connection(), logger).getFunctionInclude(),
        'create',
      ).contentType,
      'application/vnd.sap.adt.functions.fincludes.v2+xml',
    );
  });

  it('records the measured unversioned pair for the include create on a legacy client', () => {
    const include = new AdtClientLegacy(connection(), logger).getInclude();
    assertInstanceOf(include, AdtIncludeLegacy);
    const unversioned = 'application/vnd.sap.adt.programs.includes+xml';
    assertEqual(integrationHeadersOf(include, 'create'), {
      accept: unversioned,
      contentType: unversioned,
    });
    // The modern client keeps v2.
    assert.equal(
      integrationHeadersOf(
        new AdtClient(connection(), logger).getInclude(),
        'create',
      ).contentType,
      'application/vnd.sap.adt.programs.includes.v2+xml',
    );
  });

  it('is the only resolver in the legacy tests that reach SAP', () => {
    assertEqual(
      resolverOffenders(
        join(sourceDirOf(__dirname), '..', '..'),
        join(
          sourceDirOf(__dirname),
          '../../../../../adt-clients/src/__tests__/helpers',
          'adtHeaders',
        ),
      ),
      [],
    );
  });
});
