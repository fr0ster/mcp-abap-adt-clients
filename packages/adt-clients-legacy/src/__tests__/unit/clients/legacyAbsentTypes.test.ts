/**
 * An object type a legacy system does not have is still handed out, and says
 * so through the contract.
 *
 * Decision 11, "The exception: legacy endpoints": every member answers a
 * refusal and sends no request. Until this, the factory threw before any
 * request, so a caller holding `AdtClient` crashed where the modern client
 * returned a handler.
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { AdtClient } from '@mcp-abap-adt/adt-clients';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import {
  assertCompare,
  assertContains,
  assertEqual,
  assertNotCalled,
  assertNotContains,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import {
  clearMock,
  mockFn,
} from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';
import { PRIVATE_HELPERS } from '../../helpers/absentHandlers';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const makeAdtRequest = mockFn();
const connection = {
  setSessionType: mockFn(),
  isConnected: () => true,
  makeAdtRequest,
} as unknown as IAbapConnection;

const absent = [
  'getDomain',
  'getDataElement',
  'getStructure',
  'getTable',
  'getTableType',
  'getAccessControl',
  'getServiceDefinition',
  'getServiceBinding',
  'getBehaviorDefinition',
  'getBehaviorImplementation',
  'getMetadataExtension',
  'getEnhancement',
  'getAuthorizationField',
  'getFeatureToggle',
  'getTransformation',
  'getScalarFunction',
  'getScalarFunctionImplementation',
  'getAppendStructure',
  'getTableSettings',
  'getTextElements',
  'getTypeGroup',
  'getAdobeForm',
  'getCheckVariant',
] as const;

/** The endpoint each type's refusal names (its collection). */
const endpointOf: Record<string, string> = {
  getTransformation: '/sap/bc/adt/xslt/transformations',
  getScalarFunction: '/sap/bc/adt/ddic/dsfd/sources',
  getScalarFunctionImplementation: '/sap/bc/adt/ddic/dsfi',
  getAppendStructure: '/sap/bc/adt/ddic/structures',
  getTableSettings: '/sap/bc/adt/ddic/db/settings',
  getTextElements: '/sap/bc/adt/textelements/programs',
  getTypeGroup: '/sap/bc/adt/ddic/typegroups',
  getAdobeForm: '/sap/bc/adt/formobjects/sfpf5f',
  getCheckVariant: '/sap/bc/adt/atc/checkvariants',
};

/**
 * The types whose family 7.40 SP04 was measured not to serve (`404` over RFC,
 * `B2-reads-20261023-1749` s11-*). The others are only absent from its
 * discovery: not advertised, not measured, refused until measured.
 */
const measuredNotServed = new Set<string>([
  'getTransformation',
  'getScalarFunction',
  'getAppendStructure',
  'getStructure',
  'getEnhancement',
  'getTable',
  'getDomain',
  'getDataElement',
]);

type Handler = Record<string, (...args: unknown[]) => Promise<unknown>>;

function handlerOf(client: object, getter: string): Handler {
  return (client as unknown as Record<string, () => Handler>)[getter]();
}

/** Every callable member, own or inherited — fields included. */
function membersOf(handler: object): string[] {
  const names = new Set<string>();
  for (const [name, value] of Object.entries(handler)) {
    if (typeof value === 'function') names.add(name);
  }
  let proto: object | null = Object.getPrototypeOf(handler);
  while (proto && proto !== Object.prototype) {
    for (const name of Object.getOwnPropertyNames(proto)) {
      const value = Object.getOwnPropertyDescriptor(proto, name)?.value;
      if (name !== 'constructor' && typeof value === 'function') {
        names.add(name);
      }
    }
    proto = Object.getPrototypeOf(proto);
  }
  return [...names].sort();
}

describe('AdtClientLegacy: object types absent on legacy', () => {
  const legacy = new AdtClientLegacy(connection, logger);
  const modern = new AdtClient(connection, logger);

  beforeEach(() => clearMock(makeAdtRequest));

  each(it, absent)('%s is handed out rather than thrown', (getter) => {
    assert.doesNotThrow(() => handlerOf(legacy, getter));
  });

  each(it, absent)("%s carries the modern handler's objectType", (getter) => {
    const legacyType = (handlerOf(legacy, getter) as { objectType?: unknown })
      .objectType;
    assert.equal(typeof legacyType, 'string');
    assert.equal(
      legacyType,
      (handlerOf(modern, getter) as { objectType?: unknown }).objectType,
    );
  });

  each(it, absent)(
    '%s offers every member the modern handler has',
    (getter) => {
      assertEqual(
        membersOf(handlerOf(legacy, getter)),
        membersOf(handlerOf(modern, getter)),
      );
    },
  );

  each(it, absent)(
    '%s answers a refusal from every member, without a request',
    async (getter) => {
      const handler = handlerOf(legacy, getter);
      // The public operations: the private helpers stay the modern ones (C5).
      const members = membersOf(handler).filter((m) => !PRIVATE_HELPERS.has(m));
      assertCompare(members.length, '>', 0);

      for (const member of members) {
        const answer = (await handler[member]({})) as {
          ok: boolean;
          getError: () => { origin: string; code: string; message: string };
        };
        assert.equal(answer.ok, false);
        const error = answer.getError();
        assert.equal(error.origin, 'refusal');
        assert.equal(error.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
        assertContains(error.message, '/sap/bc/adt/');
        assertContains(error.message, '7.40 SP04');
        assertNotContains(error.message, 'SAP_BASIS 7.40)');
        // The message says which kind of evidence the refusal rests on: a
        // measurement, or only the family's absence from discovery.
        if (measuredNotServed.has(getter)) {
          assertContains(error.message, 'measured not to serve');
          assertNotContains(error.message, 'discovery');
        } else {
          assertContains(error.message, 'absent from the discovery');
          assertContains(error.message, 'not measured');
          assertNotContains(error.message, 'measured not to serve');
        }
        const endpoint = endpointOf[getter];
        if (endpoint) assertContains(error.message, endpoint);
      }
      assertNotCalled(makeAdtRequest);
    },
  );
});
