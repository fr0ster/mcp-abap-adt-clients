/**
 * `activateObjects` (fr0ster/mcp-abap-adt#351): one `POST /sap/bc/adt/activation` with the
 * body `activateObjectsGroup` sends to `/activation/runs`, `preauditRequested`
 * `false` unless asked, read by the `objectActivation` slot. Which of the two
 * endpoints a system offers is in its discovery; the caller picks the member.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IResultStrategy } from '@mcp-abap-adt/interfaces-adt';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { noopLogger } from '../../../utils/noopLogger';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertRejects,
} from '../../helpers/assertions';
import { CriticalSectionConnection } from '../../helpers/recordingConnection';

const OBJECTS = [
  { type: 'CLAS/OC', name: 'ZCL_GUARD' },
  { type: 'FUGR/FF', name: 'Z_FM_GUARD', parentName: 'ZFG_GUARD' },
  { type: 'DDLS/DF', name: 'ZDDL_GUARD' },
] as const;

/** The whole body, its references as given, in order. */
const bodyOf = (...references: string[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
${references.map((reference) => `  ${reference}`).join('\n')}
</adtcore:objectReferences>`;

function recording(
  body = '',
  slots: Partial<
    Record<'objectActivation' | 'activation', IResultStrategy<unknown>>
  > = {},
) {
  const connection = new CriticalSectionConnection(() => body);
  const utils = new AdtUtils(connection, {
    logger: noopLogger,
    results: { ...utilDocuments, ...slots },
  });
  return { connection, utils };
}

describe('activateObjects', () => {
  it('sends one POST to /activation, preauditRequested=false by default', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects([...OBJECTS], undefined, {
      headers: headersOf(utils, 'activateObjects'),
    });
    assertEqual(
      connection.sent.map((r) => [r.method, r.url]),
      [
        [
          'POST',
          '/sap/bc/adt/activation?method=activate&preauditRequested=false',
        ],
      ],
    );
  });

  it('sends preauditRequested=true when asked', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects([...OBJECTS], true, {
      headers: headersOf(utils, 'activateObjects'),
    });
    assert.equal(
      connection.sent[0]?.url,
      '/sap/bc/adt/activation?method=activate&preauditRequested=true',
    );
  });

  it('sends the body activateObjectsGroup sends, references with uri, type and name', async () => {
    const group = recording();
    await group.utils.activateObjectsGroup([...OBJECTS], undefined, {
      headers: headersOf(group.utils, 'activateObjectsGroup'),
    });
    const objects = recording();
    await objects.utils.activateObjects([...OBJECTS], undefined, {
      headers: headersOf(objects.utils, 'activateObjects'),
    });

    assert.equal(
      group.connection.sent[0]?.url,
      '/sap/bc/adt/activation/runs?method=activate&preauditRequested=false',
    );
    assert.equal(
      objects.connection.sent[0]?.data,
      group.connection.sent[0]?.data,
    );
    assertContains(
      String(objects.connection.sent[0]?.data),
      'adtcore:uri="/sap/bc/adt/functions/groups/zfg_guard/fmodules/z_fm_guard" adtcore:type="FUGR/FF" adtcore:name="Z_FM_GUARD"',
    );
  });

  it('sends the caller headers', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects([...OBJECTS], undefined, {
      headers: { accept: 'application/x-a', contentType: 'application/x-c' },
    });
    assertEqual(connection.sent[0]?.headers, {
      Accept: 'application/x-a',
      'Content-Type': 'application/x-c',
    });
  });

  it('is read by the objectActivation slot, not the run slot', async () => {
    const { utils } = recording('<x/>', {
      objectActivation: () => 'objectActivation',
      activation: () => 'activation',
    });
    const answer = await utils.activateObjects([...OBJECTS], undefined, {
      headers: headersOf(utils, 'activateObjects'),
    });
    assert.equal(answer.ok && answer.getResult().value, 'objectActivation');
  });

  it('sends the activation alone after a silent checklist, and hands analyse no context (C7)', async () => {
    const silent =
      '<?xml version="1.0" encoding="utf-8"?><chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="false" activationExecuted="false" generationExecuted="false"/></chkl:messages>';
    const { connection, utils } = recording(silent);
    const contexts: unknown[] = [];
    await utils.activateObjects([...OBJECTS], undefined, {
      headers: headersOf(utils, 'activateObjects'),
      analyse: (verdict, _answer, context) => {
        contexts.push(context);
        return verdict;
      },
    });
    assertEqual(connection.events, [
      'POST /sap/bc/adt/activation?method=activate&preauditRequested=false',
    ]);
    assertEqual(contexts, [undefined]);
  });

  it('sends by-name references byte for byte as before', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects([...OBJECTS], undefined, {
      headers: headersOf(utils, 'activateObjects'),
    });
    assert.equal(
      connection.sent[0]?.data,
      bodyOf(
        '<adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_guard" adtcore:type="CLAS/OC" adtcore:name="ZCL_GUARD"/>',
        '<adtcore:objectReference adtcore:uri="/sap/bc/adt/functions/groups/zfg_guard/fmodules/z_fm_guard" adtcore:type="FUGR/FF" adtcore:name="Z_FM_GUARD"/>',
        '<adtcore:objectReference adtcore:uri="/sap/bc/adt/ddic/ddl/sources/zddl_guard" adtcore:type="DDLS/DF" adtcore:name="ZDDL_GUARD"/>',
      ),
    );
  });

  it('refuses a code the tables do not activate, without a request', async () => {
    const { connection, utils } = recording();
    await assertRejects(
      utils.activateObjects(
        // @ts-expect-error -- the tables list no activate for MSAG/N
        [{ name: 'ZGUARD', type: 'MSAG/N' }],
        false,
        { headers: headersOf(utils, 'activateObjects') },
      ),
      /list no activate/,
    );
    assertEqual(connection.sent, []);
  });
});

describe('a reference as SAP listed it', () => {
  /** A method of a class: no table names its code, no builder its address. */
  const METHOD = {
    listed: {
      uri: '/sap/bc/adt/oo/classes/zcl_guard/source/main#type=CLAS%2FOM;name=DO_IT',
      type: 'CLAS/OM/public',
      name: 'ZCL_GUARD                     DO_IT',
    },
  };

  for (const member of ['activateObjects', 'activateObjectsGroup'] as const) {
    it(`${member} sends it as given, among by-name references, in the order given`, async () => {
      const { connection, utils } = recording();
      await utils[member](
        [
          { type: 'DDLS/DF', name: 'ZDDL_GUARD' },
          METHOD,
          { type: 'CLAS/OC', name: 'ZCL_GUARD' },
        ],
        true,
        { headers: headersOf(utils, member) },
      );
      assertEqual(
        connection.sent.map((r) => [r.method, r.data]),
        [
          [
            'POST',
            bodyOf(
              '<adtcore:objectReference adtcore:uri="/sap/bc/adt/ddic/ddl/sources/zddl_guard" adtcore:type="DDLS/DF" adtcore:name="ZDDL_GUARD"/>',
              '<adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_guard/source/main#type=CLAS%2FOM;name=DO_IT" adtcore:type="CLAS/OM/public" adtcore:name="ZCL_GUARD                     DO_IT"/>',
              '<adtcore:objectReference adtcore:uri="/sap/bc/adt/oo/classes/zcl_guard" adtcore:type="CLAS/OC" adtcore:name="ZCL_GUARD"/>',
            ),
          ],
        ],
      );
    });
  }

  it('is not replaced by the address its code would build', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects(
      [
        {
          listed: {
            uri: '/sap/bc/adt/functions/groups/zfg_guard/source/main',
            type: 'FUGR/I',
            name: 'SAPLZFG_GUARD',
          },
        },
      ],
      undefined,
      { headers: headersOf(utils, 'activateObjects') },
    );
    assert.equal(
      connection.sent[0]?.data,
      bodyOf(
        '<adtcore:objectReference adtcore:uri="/sap/bc/adt/functions/groups/zfg_guard/source/main" adtcore:type="FUGR/I" adtcore:name="SAPLZFG_GUARD"/>',
      ),
    );
  });

  it('is escaped in every attribute', async () => {
    const { connection, utils } = recording();
    await utils.activateObjects(
      [{ listed: { uri: '/a?b&c"', type: 'X<Y', name: "Z'>" } }],
      undefined,
      { headers: headersOf(utils, 'activateObjects') },
    );
    assert.equal(
      connection.sent[0]?.data,
      bodyOf(
        '<adtcore:objectReference adtcore:uri="/a?b&amp;c&quot;" adtcore:type="X&lt;Y" adtcore:name="Z&apos;&gt;"/>',
      ),
    );
  });

  it('takes uri, type and name, all three and no other', () => {
    // Type-level: never called.
    const refused = async (utils: AdtUtils): Promise<void> => {
      const options = { headers: headersOf(utils, 'activateObjects') };
      await utils.activateObjects(
        // @ts-expect-error -- `parentUri` is not sent: with it SAP activated a program's text elements alone
        [{ listed: { ...METHOD.listed, parentUri: '/x' } }],
        false,
        options,
      );
      await utils.activateObjects(
        // @ts-expect-error -- without its uri it is no reference SAP listed
        [{ listed: { type: 'CLAS/OC', name: 'ZCL_GUARD' } }],
        false,
        options,
      );
      await utils.activateObjects(
        // @ts-expect-error -- a by-name reference takes a code of the tables
        [METHOD.listed],
        false,
        options,
      );
    };
    assert.equal(typeof refused, 'function');
  });
});
