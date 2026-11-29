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
