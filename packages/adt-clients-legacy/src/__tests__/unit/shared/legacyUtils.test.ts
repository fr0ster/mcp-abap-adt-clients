/**
 * `getUtils()` on the legacy client (spec §10.2). Measured over RFC on
 * SAP_BASIS 7.40 SP04: `usageReferences`, `virtualfolders/contents`,
 * `objecttypes`, a table's source and domain and data element metadata
 * answered `404`; a legacy group activation is synchronous and yields no run
 * id. Each of those answers the library's refusal without a request, naming
 * the operation and the endpoint 7.40 lacks. `readObjectMetadata` and
 * `readObjectSource` refuse the DDIC types 7.40 does not serve, by their codes
 * of the ADT type tables, and send for the types it does; an unknown type is
 * still the caller's mistake and is thrown, as on the modern client.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AdtObjectErrorCodes,
  type AdtSourceTypeCode,
  type AdtTypeCode,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { headersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertNotContains,
  assertRejects,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import { AdtClientLegacy } from '../../../clients/AdtClientLegacy';
import type { AdtUtilsLegacy } from '../../../core/shared/AdtUtilsLegacy';

interface Sent {
  method: string;
  url: string;
}

function recordingConnection() {
  const sent: Sent[] = [];
  const connection = {
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (request: { url: string; method: string }) => {
      sent.push({ method: request.method, url: request.url });
      return { status: 200, statusText: 'OK', headers: {}, data: '<x/>' };
    },
  } as unknown as IAbapConnection;
  return { connection, sent };
}

function legacyUtils() {
  const { connection, sent } = recordingConnection();
  const utils = new AdtClientLegacy(connection).getUtils() as AdtUtilsLegacy;
  return { utils, sent };
}

interface Answer {
  ok: boolean;
  getError?: () => { origin: string; code: string; message: string };
}

function expectRefusal(
  response: unknown,
  sent: Sent[],
  operation: string,
  endpoint: string,
) {
  const answer = response as Answer;
  assertEqual(sent, []);
  assert.equal(answer.ok, false);
  const error = answer.getError?.();
  assert.equal(error?.origin, 'refusal');
  assert.equal(error?.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
  assertContains(error?.message, operation);
  assertContains(error?.message, endpoint);
}

const RIS = '/sap/bc/adt/repository/informationsystem';

describe('legacy utilities', () => {
  describe('members 7.40 does not serve answer the refusal without a request', () => {
    const MEMBERS: [
      member: string,
      endpoint: string,
      call: (utils: AdtUtilsLegacy) => Promise<unknown>,
    ][] = [
      [
        'getWhereUsed',
        `${RIS}/usageReferences`,
        (utils) =>
          utils.getWhereUsed(
            { object_name: 'ZCL_GUARD', object_type: 'CLAS/OC' },
            { headers: headersOf(utils, 'getWhereUsed') },
          ),
      ],
      [
        'getWhereUsedScope',
        `${RIS}/usageReferences/scope`,
        (utils) =>
          utils.getWhereUsedScope(
            { object_name: 'ZCL_GUARD', object_type: 'CLAS/OC' },
            { headers: headersOf(utils, 'getWhereUsedScope') },
          ),
      ],
      [
        'getVirtualFoldersContents',
        `${RIS}/virtualfolders/contents`,
        (utils) =>
          utils.getVirtualFoldersContents(
            { objectSearchPattern: 'ZGUARD*' },
            { headers: headersOf(utils, 'getVirtualFoldersContents') },
          ),
      ],
      ['getAllTypes', `${RIS}/objecttypes`, (utils) => utils.getAllTypes()],
      [
        'getActivationRun',
        '/sap/bc/adt/activation/runs',
        (utils) => utils.getActivationRun('GUARD'),
      ],
      [
        'getActivationResults',
        '/sap/bc/adt/activation/results',
        (utils) => utils.getActivationResults('GUARD'),
      ],
      [
        'activateObjectsGroup',
        '/sap/bc/adt/activation/runs',
        (utils) =>
          utils.activateObjectsGroup(
            [{ name: 'ZCL_GUARD', type: 'CLAS/OC' }],
            false,
            { headers: headersOf(utils, 'activateObjectsGroup') },
          ),
      ],
    ];

    each(it, MEMBERS)('%s', async (member, endpoint, call) => {
      const { utils, sent } = legacyUtils();
      expectRefusal(await call(utils), sent, member, endpoint);
    });

    it('getWhereUsed refuses before reading the type, an unknown one included', async () => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.getWhereUsed(
        // @ts-expect-error -- 'nosuchtype' is no code of the tables
        { object_name: 'ZGUARD', object_type: 'nosuchtype' },
        { headers: headersOf(utils, 'getWhereUsed') },
      );
      expectRefusal(answer, sent, 'getWhereUsed', `${RIS}/usageReferences`);
    });

    it('getVirtualFoldersContents names fetchNodeStructure with DEVC/K for package contents', async () => {
      const { utils } = legacyUtils();
      const answer = (await utils.getVirtualFoldersContents(
        { objectSearchPattern: 'ZGUARD*' },
        { headers: headersOf(utils, 'getVirtualFoldersContents') },
      )) as Answer;
      const message = answer.getError?.().message;
      assertContains(message, 'fetchNodeStructure');
      assertContains(message, 'DEVC/K');
    });

    each(it, [['getWhereUsed'], ['getWhereUsedScope']] as const)(
      '%s names the RIS sequence 7.40 serves where-used through',
      async (member) => {
        const { utils } = legacyUtils();
        const answer = (await utils[member](
          { object_name: 'ZCL_GUARD', object_type: 'CLAS/OC' },
          { headers: headersOf(utils, member) },
        )) as Answer;
        const message = answer.getError?.().message;
        assertContains(
          message,
          'fullnamemapping → metadata → whereused?RIS_REQUEST_TYPE=WHERE_USED_LAZY',
        );
        assertContains(message, 'which this library does not implement');
      },
    );

    it('getAllTypes names repository/typestructure, which 7.40 serves object types through, and its member', async () => {
      const { utils } = legacyUtils();
      const answer = (await utils.getAllTypes()) as Answer;
      const message = answer.getError?.().message;
      assertContains(message, 'repository/typestructure');
      assertContains(message, 'getTypeStructure');
    });

    it('getTypeStructure sends, as on the modern client', async () => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.getTypeStructure({
        headers: headersOf(utils, 'getTypeStructure'),
      });
      assert.equal(answer.ok, true);
      assertEqual(sent, [
        { method: 'POST', url: '/sap/bc/adt/repository/typestructure' },
      ]);
    });

    each(it, [['getActivationRun'], ['getActivationResults']] as const)(
      '%s says a legacy group activation has no run id',
      async (member) => {
        const { utils } = legacyUtils();
        const answer = (await utils[member]('GUARD')) as Answer;
        assertContains(answer.getError?.().message, 'no run id');
      },
    );
  });

  const METADATA_REFUSED: [code: AdtTypeCode, endpoint: string][] = [
    ['DOMA/DD', '/sap/bc/adt/ddic/domains'],
    ['DTEL/DE', '/sap/bc/adt/ddic/dataelements'],
    ['TABL/DS', '/sap/bc/adt/ddic/structures'],
    ['TABL/DT', '/sap/bc/adt/ddic/tables'],
    ['TTYP/DA', '/sap/bc/adt/ddic/tabletypes'],
    ['DEVC/K', '/sap/bc/adt/packages/{name}'],
  ];
  const SOURCE_REFUSED: [code: AdtSourceTypeCode, endpoint: string][] = [
    ['TABL/DS', '/sap/bc/adt/ddic/structures'],
    ['TABL/DT', '/sap/bc/adt/ddic/tables'],
  ];
  /**
   * The table type is the one family here no run measured (it is only absent
   * from discovery); the others answered `404`, and their refusal says so.
   */
  const expectEvidence = (answer: unknown, endpoint: string) => {
    const message = (answer as Answer).getError?.().message ?? '';
    if (endpoint === '/sap/bc/adt/ddic/tabletypes') {
      assertContains(message, 'does not advertise');
      assertContains(message, 'not measured');
      assertNotContains(message, 'has no');
    } else {
      assertContains(message, 'has no');
      assertNotContains(message, 'not measured');
    }
  };

  describe('readObjectMetadata', () => {
    each(it, METADATA_REFUSED)(
      'refuses %s without a request',
      async (code, endpoint) => {
        const { utils, sent } = legacyUtils();
        // @ts-expect-error -- no code ADT_TYPES_BASIS_740 lists
        const answer = await utils.readObjectMetadata(code, 'ZGUARD');
        expectRefusal(answer, sent, 'readObjectMetadata', endpoint);
        assertContains((answer as Answer).getError?.().message, code);
        expectEvidence(answer, endpoint);
      },
    );

    each(it, [
      ['CLAS/OC', '/sap/bc/adt/oo/classes/zguard'],
      ['PROG/P', '/sap/bc/adt/programs/programs/zguard'],
      ['INTF/OI', '/sap/bc/adt/oo/interfaces/zguard'],
      ['FUGR/FF', '/sap/bc/adt/functions/groups/zfg/fmodules/zguard'],
      ['DDLS/DF', '/sap/bc/adt/ddic/ddl/sources/zguard'],
      ['FUGR/F', '/sap/bc/adt/functions/groups/zguard'],
    ] as const)('sends for %s', async (type, url) => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.readObjectMetadata(type, 'ZGUARD', 'ZFG');
      assert.equal(answer.ok, true);
      assertEqual(sent, [{ method: 'GET', url }]);
    });

    // The codes 7.40's table lacks, the ones its probe sent GETs for among
    // them, and text no table holds: refused, and nothing is sent.
    each(it, [
      'BDEF/BDO',
      'SRVD/SRV',
      'DDLX/EX',
      'DCLS/DL',
      'ENHO/XHH',
      'nosuchtype',
    ])('refuses %s, a code 7.40 lacks, without a request', async (code) => {
      const { utils, sent } = legacyUtils();
      // @ts-expect-error -- no code ADT_TYPES_BASIS_740 lists
      const answer = await utils.readObjectMetadata(code, 'ZGUARD');
      expectRefusal(answer, sent, 'readObjectMetadata', 'ADT_TYPES_BASIS_740');
      assertContains((answer as Answer).getError?.().message, code);
    });
  });

  describe('readObjectSource', () => {
    each(it, SOURCE_REFUSED)(
      'refuses %s without a request',
      async (code, endpoint) => {
        const { utils, sent } = legacyUtils();
        // @ts-expect-error -- no code ADT_TYPES_BASIS_740 lists
        const answer = await utils.readObjectSource(code, 'ZGUARD');
        expectRefusal(answer, sent, 'readObjectSource', endpoint);
        assertContains((answer as Answer).getError?.().message, code);
        expectEvidence(answer, endpoint);
      },
    );

    each(it, [
      ['CLAS/OC', '/sap/bc/adt/oo/classes/zguard/source/main'],
      ['PROG/P', '/sap/bc/adt/programs/programs/zguard/source/main'],
      ['INTF/OI', '/sap/bc/adt/oo/interfaces/zguard/source/main'],
      [
        'FUGR/FF',
        '/sap/bc/adt/functions/groups/zfg/fmodules/zguard/source/main',
      ],
      ['DDLS/DF', '/sap/bc/adt/ddic/ddl/sources/zguard/source/main'],
    ] as const)('sends for %s', async (type, url) => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.readObjectSource(type, 'ZGUARD', 'ZFG');
      assert.equal(answer.ok, true);
      assertEqual(sent, [{ method: 'GET', url }]);
    });

    each(it, [
      'BDEF/BDO',
      'SRVD/SRV',
      'DDLX/EX',
      'DCLS/DL',
      'ENHO/XHH',
      'DOMA/DD',
      'TTYP/DA',
      'nosuchtype',
    ])('refuses %s, a code 7.40 lacks, without a request', async (code) => {
      const { utils, sent } = legacyUtils();
      // @ts-expect-error -- no source code ADT_TYPES_BASIS_740 lists
      const answer = await utils.readObjectSource(code, 'ZGUARD');
      expectRefusal(answer, sent, 'readObjectSource', 'ADT_TYPES_BASIS_740');
    });

    it('still throws for a 7.40 code with no source, from a caller outside the types', async () => {
      const { utils, sent } = legacyUtils();
      await assertRejects(
        // @ts-expect-error -- FUGR/F has no source
        utils.readObjectSource('FUGR/F', 'ZGUARD'),
        'Object type FUGR/F does not support source code reading',
      );
      assertEqual(sent, []);
    });
  });

  describe('the other members taking a code take only 7.40 codes', () => {
    each(it, ['STRU', 'DTAB', 'TABL/DT', 'NOPE'])(
      'search filtered by %s, no name 7.40 is measured to select, is refused without a request',
      async (name) => {
        const { utils, sent } = legacyUtils();
        const answer = await utils.search({
          query: 'Z*',
          // @ts-expect-error -- no name of ADT_SEARCH_TYPES_BASIS_740
          objectType: name,
        });
        expectRefusal(answer, sent, 'search', 'ADT_SEARCH_TYPES_BASIS_740');
      },
    );

    it('an alias the newer releases select does not compile on 7.40', () => {
      const { utils, sent } = legacyUtils();
      // Type-level: never called. `STRU` answers no hits on 7.40.
      const call = () =>
        // @ts-expect-error -- `STRU` is no name of ADT_SEARCH_TYPES_BASIS_740
        utils.search({ query: 'Z*', objectType: 'STRU' });
      assert.equal(typeof call, 'function');
      assertEqual(sent, []);
    });

    each(it, ['DEVC', 'TABL', 'FUNC'] as const)(
      'search filtered by %s, a 7.40 search name, sends it as objectType',
      async (name) => {
        const { utils, sent } = legacyUtils();
        const answer = await utils.search({
          query: 'Z*',
          objectType: name,
          maxResults: 1,
        });
        assert.equal(answer.ok, true);
        assertEqual(sent, [
          {
            method: 'GET',
            url: `${RIS}/search?operation=quickSearch&query=Z*&maxResults=1&objectType=${name}`,
          },
        ]);
      },
    );

    it('activateObjectsGroup points to activateObjects, the 7.40 group activation', async () => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.activateObjectsGroup(
        [{ name: 'ZCL_GUARD', type: 'CLAS/OC' }],
        false,
        { headers: headersOf(utils, 'activateObjectsGroup') },
      );
      assertEqual(sent, []);
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assertContains(answer.getError().message, 'activateObjects(');
    });

    it('a group activation of VIEW/DV, which 7.40 lists for group activation, is sent by activateObjects', async () => {
      const { utils, sent } = legacyUtils();
      const answer = await utils.activateObjects(
        [{ name: 'ZGUARD', type: 'VIEW/DV' }],
        false,
        { headers: headersOf(utils, 'activateObjects') },
      );
      assert.equal(answer.ok, true);
      assertEqual(sent, [
        {
          method: 'POST',
          url: '/sap/bc/adt/activation?method=activate&preauditRequested=false',
        },
      ]);
    });

    it('a reference as the worklist listed it: activateObjects sends it, activateObjectsGroup stays refused', async () => {
      const listed = {
        listed: {
          uri: '/sap/bc/adt/oo/classes/zcl_guard/includes/definitions',
          type: 'CLAS/OCN/definitions',
          name: 'ZCL_GUARD',
        },
      };
      const group = legacyUtils();
      expectRefusal(
        await group.utils.activateObjectsGroup([listed], false, {
          headers: headersOf(group.utils, 'activateObjectsGroup'),
        }),
        group.sent,
        'activateObjectsGroup',
        '/sap/bc/adt/activation/runs',
      );
      const { utils, sent } = legacyUtils();
      const answer = await utils.activateObjects([listed], false, {
        headers: headersOf(utils, 'activateObjects'),
      });
      assert.equal(answer.ok, true);
      assertEqual(sent, [
        {
          method: 'POST',
          url: '/sap/bc/adt/activation?method=activate&preauditRequested=false',
        },
      ]);
    });

    it('the structure reads refuse a code 7.40 lacks, and serve a package', async () => {
      const { utils, sent } = legacyUtils();
      expectRefusal(
        await utils.fetchNodeStructure(
          // @ts-expect-error -- no code ADT_TYPES_BASIS_740 lists
          'TABL/DT',
          'ZGUARD',
          { headers: headersOf(utils, 'fetchNodeStructure') },
        ),
        sent,
        'fetchNodeStructure',
        'ADT_TYPES_BASIS_740',
      );
      expectRefusal(
        // @ts-expect-error -- no code ADT_TYPES_BASIS_740 lists
        await utils.getObjectStructure('TABL/DT', 'ZGUARD'),
        sent,
        'getObjectStructure',
        'ADT_TYPES_BASIS_740',
      );
      await utils.fetchNodeStructure('DEVC/K', '$TMP', {
        headers: headersOf(utils, 'fetchNodeStructure'),
      });
      assertEqual(
        sent.map((r) => r.method),
        ['POST'],
      );
    });

    each(it, ['MSAG/N', 'DEVC/K', 'TABL/DT'])(
      'a group activation of %s, which 7.40 does not activate, does not compile',
      (code) => {
        // Type-level: the references of activateObjects on 7.40 take only
        // the codes ADT_TYPES_BASIS_740 activates. Never called.
        const call = (utils: AdtUtilsLegacy) =>
          utils.activateObjects(
            // @ts-expect-error -- ADT_TYPES_BASIS_740 activates no such code
            [{ name: 'ZGUARD', type: code }],
            false,
            { headers: headersOf(utils, 'activateObjects') },
          );
        assert.equal(typeof call, 'function');
      },
    );
  });

  describe('members that send nothing are unchanged', () => {
    it('modifyWhereUsedScope edits the XML it is given', () => {
      const { utils, sent } = legacyUtils();
      const xml =
        '<usagereferences:objectTypes xmlns:usagereferences="http://www.sap.com/adt/ris/usageReferences">' +
        '<usagereferences:type isSelected="false" name="CLAS/OC"/>' +
        '</usagereferences:objectTypes>';
      assertContains(
        utils.modifyWhereUsedScope(xml, { enableAll: true }),
        'isSelected="true"',
      );
      assertEqual(sent, []);
    });

    it('supportsSourceCode and getObjectSourceUri describe the address', () => {
      const { utils, sent } = legacyUtils();
      assert.equal(utils.supportsSourceCode('TABL/DT'), true);
      assert.equal(utils.supportsSourceCode('DOMA/DD'), false);
      assert.equal(
        utils.getObjectSourceUri('TABL/DT', 'ZGUARD'),
        '/sap/bc/adt/ddic/tables/zguard/source/main',
      );
      assertEqual(sent, []);
    });
  });
});
