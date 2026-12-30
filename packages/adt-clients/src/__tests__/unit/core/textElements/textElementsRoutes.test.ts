/**
 * Where the text elements go beside their own members: the where-used
 * address a `PROG/PX` container decides, and the one activation that names
 * the object and its text elements — both as measured on premise
 * (2026-11-19): a function group's text elements are `PROG/PX` under
 * `/textelements/functiongroups/{group}`, and the reference's URI decides.
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import type {
  AdtGroupActivationCode,
  IAdtGroupActivationReference,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtUtils } from '../../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../../core/shared/utilResultSet';
import { whereUsedObjectUri } from '../../../../core/shared/whereUsed';
import { textElementsActivationReferences } from '../../../../core/textElements/activation';
import type { ResultValuesOf } from '../../../../utils/resultStrategy';
import { assertContains, assertEqual } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { createLibraryLogger } from '../../../helpers/testLogger';

const ANSWERS = path.resolve(
  sourceDirOf(__dirname),
  '../../../../../corpus/adt/answers',
);

function recording() {
  const requests: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: () => undefined,
    isConnected: () => true,
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      requests.push(options);
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '<?xml version="1.0" encoding="utf-8"?><chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="true" activationExecuted="true" generationExecuted="true"/></chkl:messages>',
      } as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { connection, requests };
}

const headers = { accept: 'application/xml', contentType: 'application/xml' };

describe('where-used: PROG/PX names its container', () => {
  each(it, [
    ['program', '/sap/bc/adt/textelements/programs/rsparam'],
    ['functionGroup', '/sap/bc/adt/textelements/functiongroups/rsparam'],
  ] as const)('%s → %s', (container, uri) => {
    assert.equal(whereUsedObjectUri('RSPARAM', 'PROG/PX', container), uri);
  });

  it('other codes keep their own address', () => {
    assert.equal(
      whereUsedObjectUri('ZCL_X', 'CLAS/OC'),
      '/sap/bc/adt/oo/classes/zcl_x',
    );
  });

  it('getWhereUsed asks about the function group text elements address', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtils<ResultValuesOf<typeof utilDocuments>, 'onprem'>(
      connection,
      {
        logger: createLibraryLogger(),
        results: utilDocuments,
      },
    );
    await utils.getWhereUsed(
      {
        object_name: 'SEUF',
        object_type: 'PROG/PX',
        container: 'functionGroup',
      },
      { headers },
    );
    assert.equal(
      requests[0]?.url,
      `/sap/bc/adt/repository/informationsystem/usageReferences?uri=${encodeURIComponent('/sap/bc/adt/textelements/functiongroups/seuf')}`,
    );
  });
});

describe('activation: the object with its text elements', () => {
  it('a program: PROG/P and PROG/PX', () => {
    assertEqual(
      textElementsActivationReferences({
        objectKind: 'program',
        objectName: 'ZPROG',
      }),
      [
        {
          name: 'ZPROG',
          type: 'PROG/P',
          uri: '/sap/bc/adt/programs/programs/zprog',
        },
        {
          name: 'ZPROG',
          type: 'PROG/PX',
          uri: '/sap/bc/adt/textelements/programs/zprog',
        },
      ],
    );
  });

  it('a class: CLAS/OC and CLAS/OCX, on either newer release', () => {
    const refs: IAdtGroupActivationReference<'cloud'>[] =
      textElementsActivationReferences({
        objectKind: 'class',
        objectName: 'ZCL_X',
      });
    assertEqual(
      refs.map((r) => r.type),
      ['CLAS/OC', 'CLAS/OCX'],
    );
  });

  it('a function group: FUGR/F and PROG/PX under functiongroups, sent as recorded', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtils<ResultValuesOf<typeof utilDocuments>, 'onprem'>(
      connection,
      {
        logger: createLibraryLogger(),
        results: utilDocuments,
      },
    );
    await utils.activateObjects(
      textElementsActivationReferences({
        objectKind: 'functionGroup',
        objectName: 'ZMCP_TXG4480',
      }),
      true,
      { headers },
    );
    const sent = String(requests[0]?.data);
    assertContains(
      sent,
      'adtcore:uri="/sap/bc/adt/functions/groups/zmcp_txg4480" adtcore:type="FUGR/F" adtcore:name="ZMCP_TXG4480"',
    );
    assertContains(
      sent,
      'adtcore:uri="/sap/bc/adt/textelements/functiongroups/zmcp_txg4480" adtcore:type="PROG/PX" adtcore:name="ZMCP_TXG4480"',
    );
    // The recorded activation that ran: the same two references.
    const recordedBody = JSON.parse(
      fs.readFileSync(
        path.join(
          ANSWERS,
          'activate-group-text-elements-function-group-s4-2025--01-activate.json',
        ),
        'utf8',
      ),
    ).request.body;
    assertContains(
      recordedBody,
      'adtcore:uri="/sap/bc/adt/textelements/functiongroups/zmcp_txg4480" adtcore:type="PROG/PX" adtcore:name="ZMCP_TXG4480"',
    );
  });
});

describe('activation on the cloud: a function group with its text elements', () => {
  it('the cloud client sends exactly the body of the recorded cloud activation', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtils<ResultValuesOf<typeof utilDocuments>, 'cloud'>(
      connection,
      {
        logger: createLibraryLogger(),
        results: utilDocuments,
      },
    );
    await utils.activateObjects(
      textElementsActivationReferences({
        objectKind: 'functionGroup',
        objectName: 'ZMCP_TXC5563',
      }),
      true,
      { headers },
    );
    const recordedRequest = JSON.parse(
      fs.readFileSync(
        path.join(
          ANSWERS,
          'text-elements-function-group-abap-cloud--03-activate.json',
        ),
        'utf8',
      ),
    ).request;
    assert.equal(requests[0]?.url, recordedRequest.url);
    // The same references in the same order; the library indents its body.
    const flat = String(requests[0]?.data)
      .split('\n')
      .map((line) => line.trim())
      .join('');
    assert.equal(flat, recordedRequest.body);
  });
});

/**
 * The whole bodies, `adtcore:parentUri` absent from each: measured on premise
 * (2026-12-30), with it on a program's `PROG/PX` beside its `PROG/P` SAP
 * activated the text elements alone, left the source inactive and still
 * answered `activationExecuted="true"`; without it both were activated.
 */
describe('the activation bodies of an object with its text elements', () => {
  const bodyOf = (object: string, texts: string): string =>
    `<?xml version="1.0" encoding="UTF-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">
  <adtcore:objectReference ${object}/>
  <adtcore:objectReference ${texts}/>
</adtcore:objectReferences>`;

  const CASES = [
    [
      'program',
      'ZGUARD',
      bodyOf(
        'adtcore:uri="/sap/bc/adt/programs/programs/zguard" adtcore:type="PROG/P" adtcore:name="ZGUARD"',
        'adtcore:uri="/sap/bc/adt/textelements/programs/zguard" adtcore:type="PROG/PX" adtcore:name="ZGUARD"',
      ),
    ],
    [
      'class',
      'ZCL_GUARD',
      bodyOf(
        'adtcore:uri="/sap/bc/adt/oo/classes/zcl_guard" adtcore:type="CLAS/OC" adtcore:name="ZCL_GUARD"',
        'adtcore:uri="/sap/bc/adt/textelements/classes/zcl_guard" adtcore:type="CLAS/OCX" adtcore:name="ZCL_GUARD"',
      ),
    ],
    [
      'functionGroup',
      'ZFG_GUARD',
      bodyOf(
        'adtcore:uri="/sap/bc/adt/functions/groups/zfg_guard" adtcore:type="FUGR/F" adtcore:name="ZFG_GUARD"',
        'adtcore:uri="/sap/bc/adt/textelements/functiongroups/zfg_guard" adtcore:type="PROG/PX" adtcore:name="ZFG_GUARD"',
      ),
    ],
  ] as const;

  for (const [objectKind, objectName, body] of CASES) {
    it(objectKind, async () => {
      const { connection, requests } = recording();
      const utils = new AdtUtils<
        ResultValuesOf<typeof utilDocuments>,
        'onprem'
      >(connection, {
        logger: createLibraryLogger(),
        results: utilDocuments,
      });
      const references =
        objectKind === 'program'
          ? textElementsActivationReferences({ objectKind, objectName })
          : textElementsActivationReferences({ objectKind, objectName });
      await utils.activateObjects(references, true, { headers });
      assert.equal(requests[0]?.data, body);
    });
  }
});

// Every code the helper sends activates on both newer releases.
type Within<A, B> = [A] extends [B] ? true : false;
const _modern: Within<
  'CLAS/OC' | 'CLAS/OCX' | 'FUGR/F' | 'PROG/PX',
  AdtGroupActivationCode
> = true;
void _modern;
