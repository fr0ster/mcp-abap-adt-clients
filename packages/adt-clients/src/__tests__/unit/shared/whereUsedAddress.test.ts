/**
 * Where-used asks about the same address every other group operation does.
 *
 * It kept a vocabulary of its own until now — `intf/if`, `stru/dt`, no
 * behavior definition — beside `buildObjectUri`, which is verified against
 * every family's activate address. These cases pin that the two agree, and
 * that a code outside the ADT type tables does not compile — and, from a
 * caller outside the type system, is thrown before any request.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { whereUsedObjectUri } from '../../../core/shared/whereUsed';
import { buildObjectUri } from '../../../utils/activationUtils';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertEqual,
  assertRejects,
  assertThrows,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const recording = () => {
  const urls: string[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: { url: string }) => {
      urls.push(request.url);
      return { status: 200, statusText: 'OK', data: '<r/>', headers: {} };
    }),
  } as unknown as IAbapConnection;
  return { connection, urls };
};

describe('whereUsedObjectUri', () => {
  each(it, [
    ['ZCL_X', 'CLAS/OC'],
    ['ZIF_X', 'INTF/OI'],
    ['ZSTRUCT', 'TABL/DS'],
    ['ZI_TRAVEL', 'BDEF/BDO'],
  ] as const)(
    'builds the same address as buildObjectUri for %s (%s)',
    (name, type) => {
      assert.equal(whereUsedObjectUri(name, type), buildObjectUri(name, type));
    },
  );

  it('reads a function module as GROUP|FM', () => {
    assert.equal(
      whereUsedObjectUri('ZFG|Z_FM', 'FUGR/FF'),
      '/sap/bc/adt/functions/groups/zfg/fmodules/z_fm',
    );
    assertThrows(() => whereUsedObjectUri('Z_FM', 'FUGR/FF'), /GROUP\|FM_NAME/);
  });

  it('reads a message of a message class as CLASS|NNN, addressed under its class', () => {
    // ADT's own spelling in the class's document: the class lower-cased, the
    // number in three digits (measured on premise, 2026-12-22).
    assert.equal(
      whereUsedObjectUri('FE|752', 'MSAG/NN'),
      '/sap/bc/adt/messageclass/fe/messages/752',
    );
    assert.equal(
      whereUsedObjectUri('ZMC|1', 'MSAG/NN'),
      '/sap/bc/adt/messageclass/zmc/messages/001',
    );
    assert.equal(
      whereUsedObjectUri('/NS/MC|010', 'MSAG/NN'),
      `/sap/bc/adt/messageclass/${encodeURIComponent('/ns/mc')}/messages/010`,
    );
    assertThrows(() => whereUsedObjectUri('FE', 'MSAG/NN'), /CLASS\|NUMBER/);
    assertThrows(() => whereUsedObjectUri('|752', 'MSAG/NN'), /CLASS\|NUMBER/);
    assertThrows(() => whereUsedObjectUri('FE|', 'MSAG/NN'), /CLASS\|NUMBER/);
  });

  it('sends the number as given, padding only a shorter number of digits', () => {
    const at = (number: string) =>
      `/sap/bc/adt/messageclass/fe/messages/${encodeURIComponent(number)}`;
    // ADT's spelling: a shorter number of digits padded to three.
    assert.equal(whereUsedObjectUri('FE|1', 'MSAG/NN'), at('001'));
    assert.equal(whereUsedObjectUri('FE|75', 'MSAG/NN'), at('075'));
    // Anything else goes to SAP as given; SAP answers for it.
    assert.equal(whereUsedObjectUri('FE|1000', 'MSAG/NN'), at('1000'));
    assert.equal(whereUsedObjectUri('FE|A', 'MSAG/NN'), at('A'));
    assert.equal(whereUsedObjectUri('FE|0752', 'MSAG/NN'), at('0752'));
    assert.equal(whereUsedObjectUri('FE|7A', 'MSAG/NN'), at('7A'));
    // Split at the first `|` only: the rest is the number, nothing dropped.
    assert.equal(
      whereUsedObjectUri('FE|752|001', 'MSAG/NN'),
      '/sap/bc/adt/messageclass/fe/messages/752%7C001',
    );
    // A namespaced class keeps its encoding.
    assert.equal(
      whereUsedObjectUri('/XYZ/MC|1', 'MSAG/NN'),
      '/sap/bc/adt/messageclass/%2Fxyz%2Fmc/messages/001',
    );
  });

  it('keeps a message out of every other address', () => {
    // Where-used alone addresses a message; activation and deletion still
    // refuse it, as a row of its class.
    assertThrows(
      // @ts-expect-error -- MSAG/NN has no address of its own
      () => buildObjectUri('FE|752', 'MSAG/NN'),
      /row in its class/,
    );
  });

  it('a code outside the tables does not compile, and is thrown at run time', () => {
    // `intf/if` and `stru/dt` were where-used's own spellings; ADT uses
    // neither. A caller outside the type system still gets no request.
    assertThrows(
      // @ts-expect-error -- INTF/IF is no code of the tables
      () => whereUsedObjectUri('ZIF_X', 'INTF/IF'),
      /No ADT address is known for object type/,
    );
    assertThrows(
      // @ts-expect-error -- a friendly name is no code of the tables
      () => whereUsedObjectUri('ZCL_X', 'class'),
      /No ADT address is known for object type/,
    );
    // @ts-expect-error -- an empty code is no code of the tables
    assertThrows(() => whereUsedObjectUri('ZX', ''), /object type/);
  });
});

describe('AdtUtils where-used members', () => {
  it('ask about the shared address', async () => {
    const { connection, urls } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });

    await utils.getWhereUsed(
      {
        object_name: 'ZI_TRAVEL',
        object_type: 'BDEF/BDO',
      },
      { headers: headersOf(utils, 'getWhereUsed') },
    );
    await utils.getWhereUsedScope(
      {
        object_name: 'ZCL_X',
        object_type: 'CLAS/OC',
      },
      { headers: headersOf(utils, 'getWhereUsedScope') },
    );

    assertEqual(urls, [
      `/sap/bc/adt/repository/informationsystem/usageReferences?uri=${encodeURIComponent('/sap/bc/adt/bo/behaviordefinitions/zi_travel')}`,
      `/sap/bc/adt/repository/informationsystem/usageReferences/scope?uri=${encodeURIComponent('/sap/bc/adt/oo/classes/zcl_x')}`,
    ]);
  });

  it('send a message of a message class as Eclipse does', async () => {
    const sent: { url: string; method: string; data: unknown }[] = [];
    const connection = {
      setSessionType: mockFn(),
      makeAdtRequest: mockFn(
        async (request: { url: string; method: string; data: unknown }) => {
          sent.push({
            url: request.url,
            method: request.method,
            data: request.data,
          });
          return { status: 200, statusText: 'OK', data: '<r/>', headers: {} };
        },
      ),
    } as unknown as IAbapConnection;
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });

    await utils.getWhereUsed(
      { object_name: 'FE|752', object_type: 'MSAG/NN' },
      { headers: headersOf(utils, 'getWhereUsed') },
    );
    await utils.getWhereUsedScope(
      { object_name: 'FE|752', object_type: 'MSAG/NN' },
      { headers: headersOf(utils, 'getWhereUsedScope') },
    );

    const address = encodeURIComponent(
      '/sap/bc/adt/messageclass/fe/messages/752',
    );
    assertEqual(sent, [
      {
        url: `/sap/bc/adt/repository/informationsystem/usageReferences?uri=${address}`,
        method: 'POST',
        data: '<?xml version="1.0" encoding="UTF-8"?><usagereferences:usageReferenceRequest xmlns:usagereferences="http://www.sap.com/adt/ris/usageReferences"><usagereferences:affectedObjects/></usagereferences:usageReferenceRequest>',
      },
      {
        url: `/sap/bc/adt/repository/informationsystem/usageReferences/scope?uri=${address}`,
        method: 'POST',
        data: '<?xml version="1.0" encoding="UTF-8"?><usagereferences:usageScopeRequest xmlns:usagereferences="http://www.sap.com/adt/ris/usageReferences"><usagereferences:affectedObjects/></usagereferences:usageScopeRequest>',
      },
    ]);
  });

  it('throw a message name without its class or number before any request is made', async () => {
    const { connection, urls } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });
    for (const name of ['FE', '|752', 'FE|']) {
      await assertRejects(
        utils.getWhereUsed(
          { object_name: name, object_type: 'MSAG/NN' },
          { headers: headersOf(utils, 'getWhereUsed') },
        ),
        /CLASS\|NUMBER/,
      );
      await assertRejects(
        utils.getWhereUsedScope(
          { object_name: name, object_type: 'MSAG/NN' },
          { headers: headersOf(utils, 'getWhereUsedScope') },
        ),
        /CLASS\|NUMBER/,
      );
    }
    assertEqual(urls, []);
  });

  it('send a message number as given through both members, padding only a short number of digits', async () => {
    const { connection, urls } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });
    // The name, and the message's address each member must ask about,
    // spelled out: a short number of digits padded, anything else encoded
    // as given.
    const cases: readonly (readonly [string, string])[] = [
      ['FE|1', '/sap/bc/adt/messageclass/fe/messages/001'],
      ['FE|752', '/sap/bc/adt/messageclass/fe/messages/752'],
      ['FE|1000', '/sap/bc/adt/messageclass/fe/messages/1000'],
      ['FE|A', '/sap/bc/adt/messageclass/fe/messages/A'],
      ['FE|0752', '/sap/bc/adt/messageclass/fe/messages/0752'],
      ['FE|752|001', '/sap/bc/adt/messageclass/fe/messages/752%7C001'],
      ['FE|7%2', '/sap/bc/adt/messageclass/fe/messages/7%252'],
      ['FE|7 5', '/sap/bc/adt/messageclass/fe/messages/7%205'],
      ['FE|7#5', '/sap/bc/adt/messageclass/fe/messages/7%235'],
      ['FE|7?5', '/sap/bc/adt/messageclass/fe/messages/7%3F5'],
      ['/XYZ/MC|1', '/sap/bc/adt/messageclass/%2Fxyz%2Fmc/messages/001'],
    ];
    const expected: string[] = [];
    for (const [name, address] of cases) {
      await utils.getWhereUsed(
        { object_name: name, object_type: 'MSAG/NN' },
        { headers: headersOf(utils, 'getWhereUsed') },
      );
      await utils.getWhereUsedScope(
        { object_name: name, object_type: 'MSAG/NN' },
        { headers: headersOf(utils, 'getWhereUsedScope') },
      );
      const uri = encodeURIComponent(address);
      expected.push(
        `/sap/bc/adt/repository/informationsystem/usageReferences?uri=${uri}`,
        `/sap/bc/adt/repository/informationsystem/usageReferences/scope?uri=${uri}`,
      );
    }
    assertEqual(urls, expected);
  });

  it('throw an unknown type before any request is made', async () => {
    const { connection, urls } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });

    await assertRejects(
      utils.getWhereUsed(
        // @ts-expect-error -- NOPE/XX is no code of the tables
        { object_name: 'ZX', object_type: 'NOPE/XX' },
        { headers: headersOf(utils, 'getWhereUsed') },
      ),
      /No ADT address is known for object type/,
    );
    await assertRejects(
      utils.getWhereUsedScope(
        // @ts-expect-error -- an empty code is no code of the tables
        { object_name: 'ZX', object_type: '' },
        { headers: headersOf(utils, 'getWhereUsedScope') },
      ),
      /object type/,
    );
    assertEqual(urls, []);
  });
});
