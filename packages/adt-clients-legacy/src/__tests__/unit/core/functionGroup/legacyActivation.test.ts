/**
 * On 7.40 the function group's activation still names the group alone: the
 * main program as a second reference is measured on S/4HANA 2025 and ABAP
 * cloud, not on 7.40.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildObjectUri,
  functionGroupDocuments,
} from '@mcp-abap-adt/adt-clients';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../../../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../../../../adt-clients/src/__tests__/helpers/eachTitle';
import {
  CriticalSectionConnection,
  RecordingConnection,
} from '../../../../../../adt-clients/src/__tests__/helpers/recordingConnection';
import { createLibraryLogger } from '../../../../../../adt-clients/src/__tests__/helpers/testLogger';
import { AdtFunctionGroupLegacy } from '../../../../core/functionGroup/AdtFunctionGroupLegacy';

describe('AdtFunctionGroupLegacy.activate', () => {
  it('sends the group alone, in one request', async () => {
    const conn = new RecordingConnection();
    const sent = conn.sent;

    await new AdtFunctionGroupLegacy(conn, {
      logger: createLibraryLogger(),
      results: functionGroupDocuments,
    }).activate(
      { functionGroupName: 'ZFG_ACT' },
      {
        headers: { accept: 'application/xml', contentType: 'application/xml' },
      },
    );

    assertLength(sent, 1);
    assert.equal(sent[0]?.method, 'POST');
    assert.equal(
      sent[0]?.url,
      '/sap/bc/adt/activation?method=activate&preauditRequested=true',
    );
    assert.equal(
      sent[0]?.data,
      `<?xml version="1.0" encoding="UTF-8"?>
<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference adtcore:uri="/sap/bc/adt/functions/groups/zfg_act" adtcore:name="ZFG_ACT"/>
</adtcore:objectReferences>`,
    );
  });

  each(it, [
    [false, 'false'],
    [true, 'true'],
  ])(
    'sends preauditRequested=%s when asked',
    async (preauditRequested, sent) => {
      const conn = new RecordingConnection();
      await new AdtFunctionGroupLegacy(conn, {
        logger: createLibraryLogger(),
        results: functionGroupDocuments,
      }).activate(
        { functionGroupName: 'ZFG_ACT' },
        {
          headers: {
            accept: 'application/xml',
            contentType: 'application/xml',
          },
          preauditRequested,
        },
      );
      assertEqual(
        conn.sent.map((r) => r.url),
        [`/sap/bc/adt/activation?method=activate&preauditRequested=${sent}`],
      );
    },
  );

  it('after a silent checklist sends the activation alone, and hands analyse no context (C7)', async () => {
    const silent =
      '<?xml version="1.0" encoding="utf-8"?><chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="false" activationExecuted="false" generationExecuted="false"/></chkl:messages>';
    const conn = new CriticalSectionConnection(() => silent);
    const contexts: unknown[] = [];
    await new AdtFunctionGroupLegacy(conn, {
      logger: createLibraryLogger(),
      results: functionGroupDocuments,
    }).activate(
      { functionGroupName: 'ZFG_ACT' },
      {
        headers: { accept: 'application/xml', contentType: 'application/xml' },
        analyse: (verdict, _answer, context) => {
          contexts.push(context);
          return verdict;
        },
      },
    );
    assertEqual(conn.events, [
      'POST /sap/bc/adt/activation?method=activate&preauditRequested=true',
    ]);
    assertEqual(contexts, [undefined]);
  });

  it('names the uri buildObjectUri builds for the group, which a caller reading the inactive list uses (C7)', async () => {
    const conn = new RecordingConnection();
    await new AdtFunctionGroupLegacy(conn, {
      logger: createLibraryLogger(),
      results: functionGroupDocuments,
    }).activate(
      { functionGroupName: 'ZFG_ACT' },
      {
        headers: { accept: 'application/xml', contentType: 'application/xml' },
      },
    );
    assertContains(
      String(conn.sent[0]?.data),
      `adtcore:uri="${buildObjectUri('ZFG_ACT', 'FUGR/F')}"`,
    );
  });
});
