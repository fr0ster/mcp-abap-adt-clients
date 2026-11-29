/**
 * `getUtils()` sends no request it did not send before 38.0.0 (review fix 3):
 * its generic reads serve the codes they served then (and `FUGR/F`, whose
 * Accept was measured), a group activation activates only what the tables
 * activate, and every other code is refused — by its type, and, from a
 * caller outside the type system, before any request. Also: a parented code
 * names its parent in the generic reads and where-used (fix 6), the generic
 * source address spells an enhancement's version as its own builder does
 * (fix 7), and `VIEW/DV` keeps its group-operation address (fix 10).
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { getEnhancementSource } from '../../../core/enhancement/read';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { whereUsedObjectUri } from '../../../core/shared/whereUsed';
import { DDIC_VIEW } from '../../../endpoints/objects';
import { buildObjectUri } from '../../../utils/activationUtils';
import { noopLogger } from '../../../utils/noopLogger';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertRejects,
  assertThrows,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

interface Sent {
  url: string;
  method: string;
  data?: unknown;
  headers?: Record<string, string>;
}

function recording() {
  const sent: Sent[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: Sent) => {
      sent.push(request);
      return { status: 200, statusText: 'OK', data: '<x/>', headers: {} };
    }),
  } as unknown as IAbapConnection;
  return {
    utils: new AdtUtils(connection, {
      logger: noopLogger,
      results: utilDocuments,
    }),
    sent,
  };
}

describe('readObjectMetadata serves the codes it served, and only those', () => {
  each(it, [
    'BDEF/BDO',
    'SRVD/SRV',
    'DDLX/EX',
    'DCLS/DL',
    'ENHO/XHH',
    'PROG/I',
  ] as const)('refuses %s without a request', async (code) => {
    const { utils, sent } = recording();
    await assertRejects(
      // @ts-expect-error -- readObjectMetadata reads no such code
      utils.readObjectMetadata(code, 'ZGUARD'),
      `readObjectMetadata reads no ${code}`,
    );
    assertEqual(sent, []);
  });

  it('sends for a code it reads, with its Accept', async () => {
    const { utils, sent } = recording();
    await utils.readObjectMetadata('DOMA/DD', 'ZGUARD');
    assertEqual(
      sent.map((r) => [r.method, r.url, r.headers?.Accept]),
      [
        [
          'GET',
          '/sap/bc/adt/ddic/domains/zguard',
          'application/vnd.sap.adt.domains.v2+xml, application/vnd.sap.adt.domains.v1+xml',
        ],
      ],
    );
  });

  it('a function module names its group: without it, it does not compile', async () => {
    const { utils, sent } = recording();
    // @ts-expect-error -- FUGR/FF is read under its function group
    await assertRejects(utils.readObjectMetadata('FUGR/FF', 'Z_FM'), /parent/);
    assertEqual(sent, []);
    await utils.readObjectMetadata('FUGR/FF', 'Z_FM', 'ZFG');
    assertEqual(
      sent.map((r) => r.url),
      ['/sap/bc/adt/functions/groups/zfg/fmodules/z_fm'],
    );
  });
});

describe('readObjectSource serves the codes it served, and only those', () => {
  each(it, [
    'PROG/I',
    'FUGR/I',
    'DCLS/DL',
    'BDEF/BDO',
    'ENHO/XHH',
    'FTG2/FT',
  ] as const)('refuses %s without a request', async (code) => {
    const { utils, sent } = recording();
    await assertRejects(
      // @ts-expect-error -- readObjectSource reads no such code
      utils.readObjectSource(code, 'ZGUARD'),
      `Object type ${code} does not support source code reading`,
    );
    assertEqual(sent, []);
    assert.equal(utils.supportsSourceCode(code), false);
  });

  it('a function module names its group: without it, it does not compile', async () => {
    const { utils, sent } = recording();
    // @ts-expect-error -- FUGR/FF is read under its function group
    await assertRejects(utils.readObjectSource('FUGR/FF', 'Z_FM'), /parent/);
    assertEqual(sent, []);
  });
});

describe('a group activation activates what the tables activate', () => {
  each(it, ['MSAG/N'] as const)(
    'refuses %s, whose API lists no activate, without a request',
    async (code) => {
      const { utils, sent } = recording();
      await assertRejects(
        utils.activateObjectsGroup(
          // @ts-expect-error -- the tables list no activate for this code
          [{ name: 'ZGUARD', type: code }],
          false,
          { headers: headersOf(utils, 'activateObjectsGroup') },
        ),
        /list no activate/,
      );
      assertEqual(sent, []);
    },
  );
});

describe('a package is activated in a group, as before 38.0.0', () => {
  it('DEVC/K is sent, though its table lists no activate', async () => {
    const { utils, sent } = recording();
    await utils.activateObjectsGroup(
      [{ name: 'ZPKG_GUARD', type: 'DEVC/K' }],
      false,
      { headers: headersOf(utils, 'activateObjectsGroup') },
    );
    assertLength(sent, 1);
    assertContains(String(sent[0]?.data), '/sap/bc/adt/packages/zpkg_guard');
  });
});

describe('where-used names a parent it can address', () => {
  it('a function include, whose group it has no field for, does not compile, and throws', () => {
    // @ts-expect-error -- where-used cannot address FUGR/I
    assertThrows(() => whereUsedObjectUri('LZFGTOP', 'FUGR/I'), /parent/);
  });
});

describe('the generic source address carries an enhancement version as its builder does', () => {
  it("inactive is inactive, through both — the caller's word, not rewritten", async () => {
    const { utils } = recording();
    const sent: Sent[] = [];
    const connection = {
      makeAdtRequest: mockFn(async (request: Sent) => {
        sent.push(request);
        return { status: 200, statusText: 'OK', data: '', headers: {} };
      }),
    } as unknown as IAbapConnection;
    await getEnhancementSource(connection, 'enhoxhh', 'ZENH', 'inactive');
    const generic = utils.getObjectSourceUri(
      'ENHO/XHH',
      'ZENH',
      undefined,
      'inactive',
    );
    assert.equal(generic, sent[0]?.url);
    assertContains(generic, 'version=inactive');
    assertContains(
      utils.getObjectSourceUri('ENHO/XHH', 'ZENH', undefined, 'active'),
      'version=active',
    );
    // Every code keeps the word.
    assertContains(
      utils.getObjectSourceUri('CLAS/OC', 'ZCL_X', undefined, 'inactive'),
      'version=inactive',
    );
  });
});

describe('VIEW/DV keeps its group-operation address', () => {
  it('is addressed under /ddic/views, as before 38.0.0', () => {
    assert.equal(
      buildObjectUri('ZV_GUARD', 'VIEW/DV'),
      DDIC_VIEW.uri('ZV_GUARD'),
    );
    assert.equal(
      whereUsedObjectUri('ZV_GUARD', 'VIEW/DV'),
      DDIC_VIEW.uri('ZV_GUARD'),
    );
  });

  it('is activated and deleted by a group operation', async () => {
    const { utils, sent } = recording();
    // VIEW/DV is no code of interfaces-adt 21.0.0's tables, so the members,
    // which implement its atoms, cannot type it: a caller outside the type
    // system still gets its request.
    const viewDv = JSON.parse('"VIEW/DV"');
    await utils.activateObjectsGroup(
      [{ name: 'ZV_GUARD', type: viewDv }],
      false,
      { headers: headersOf(utils, 'activateObjectsGroup') },
    );
    await utils.deleteObjectsGroup(
      [{ name: 'ZV_GUARD', type: viewDv }],
      undefined,
      { headers: headersOf(utils, 'deleteObjectsGroup') },
    );
    assertLength(sent, 2);
    for (const request of sent) {
      assertContains(String(request.data), DDIC_VIEW.uri('ZV_GUARD'));
    }
  });
});
