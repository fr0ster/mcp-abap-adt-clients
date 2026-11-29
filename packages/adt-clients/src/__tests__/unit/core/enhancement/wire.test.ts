import assert from 'node:assert/strict';
import { it } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import type {
  EnhancementType,
  IEnhancementConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { XMLParser } from 'fast-xml-parser';
import { AdtEnhancement } from '../../../../core/enhancement/AdtEnhancement';
import { enhancementDocuments } from '../../../../core/enhancement/types';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertCalledTimes,
  assertCalledWith,
  assertContains,
  assertEqual,
  assertHasProperty,
  assertMatchObject,
  objectContaining,
} from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { callsOf, mockFn, rejects, resolves } from '../../../helpers/mockFn';

const parser = new XMLParser({ ignoreAttributes: false });
const enhancedObject = {
  uri: '/host?a="&',
  type: 'PROG/P',
  name: 'HOST<&',
  program: 'PROGRAM<&',
};
function setup() {
  const request = resolves(mockFn(), { status: 201, data: '', headers: {} });
  const client = new AdtEnhancement(
    {
      makeAdtRequest: request,
    } as unknown as IAbapConnection,
    { results: enhancementDocuments },
  );
  return { client, request };
}
function config<T extends EnhancementType>(
  enhancementType: T,
): Omit<IEnhancementConfig, 'source' | 'enhancementType'> & {
  enhancementType: T;
  packageName: string;
} {
  return {
    enhancementType,
    enhancementName: 'ZENH',
    packageName: '$TMP',
    description: 'Description<&"',
    enhancementSpot: 'SPOT<&"',
    enhancedObject,
    enhancementOption: '\\PR:HOST<&"',
    enhancementMode: 'D',
  };
}
const rows = [
  [
    'enhsxsb',
    'application/vnd.sap.adt.enh.enhs.v2+xml',
    'enhs:objectData',
    'ENHS/XSB',
  ],
  [
    'enhoxhb',
    'application/vnd.sap.adt.enh.enhoxhb.v4+xml',
    'enho:objectData',
    'ENHO/XHB',
  ],
  [
    'enhoxhh',
    'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
    'enho:enhancement',
    'ENHO/XHH',
  ],
] as const;
each(it, rows)(
  'creates %s using its measured document',
  async (type, media, root, code) => {
    const { client, request } = setup();
    await client.create(config(type), {
      headers: { accept: media, contentType: media },
    });
    assertCalledTimes(request, 1);
    const sent = callsOf(request)[0][0];
    assert.equal(sent.url, `/sap/bc/adt/enhancements/${type}`);
    assert.equal(sent.method, 'POST');
    assertEqual(sent.headers, { Accept: media, 'Content-Type': media });
    const doc = parser.parse(sent.data)[root];
    assert.equal(doc['@_adtcore:type'], code);
    assert.equal(doc['@_adtcore:description'], 'Description<&"');
    assert.equal(doc['adtcore:packageRef']['@_adtcore:name'], '$TMP');
    const prefix = type === 'enhsxsb' ? 'enhs' : 'enho';
    assert.equal(
      doc[`@_xmlns:${prefix}`],
      `http://www.sap.com/adt/enhancements/${prefix}`,
    );
    if (type === 'enhsxsb') {
      assert.equal(doc['enhs:contentCommon']['@_enhs:toolType'], 'BADI_DEF');
      assertHasProperty(
        doc['enhs:contentSpecific']['enhs:badiTechnology'],
        'enhs:badiDefinitions',
        '',
      );
    } else if (type === 'enhoxhb') {
      assert.equal(
        doc['@_xmlns:enhcore'],
        'http://www.sap.com/abapsource/enhancementscore',
      );
      const common = doc['enho:contentCommon'];
      assert.equal(common['@_enho:toolType'], 'BADI_IMPL');
      const ref = common['enho:usages']['enhcore:referencedObject'];
      assert.equal(ref['@_enhcore:element_usage'], 'EXTO');
      assert.equal(ref['@_enhcore:program_id'], 'R3TR');
      assertEqual(ref['enhcore:objectReference'], {
        '@_adtcore:name': 'SPOT<&"',
        '@_adtcore:type': 'ENHS/XS',
      });
      assertHasProperty(ref, 'enhcore:mainObjectReference', '');
      assertHasProperty(
        doc['enho:contentSpecific']['enho:badiTechnology'],
        'enho:badiImplementations',
        '',
      );
    } else {
      assertEqual(doc['enho:contentCommon'], {
        '@_enho:toolType': 'HOOK_IMPL',
        '@_enho:adjustmentStatus': '',
        '@_enho:upgradeFlag': 'false',
      });
      const hook = doc['enho:contentSpecific']['enho:hookTechnology'];
      assert.equal(hook['@_enho:nextId'], '2');
      assertEqual(hook['enho:enhancedObject'], {
        '@_adtcore:uri': enhancedObject.uri,
        '@_adtcore:type': enhancedObject.type,
        '@_adtcore:name': enhancedObject.name,
      });
      assertMatchObject(hook['enho:hookImplementation'], {
        '@_enho:id': '1',
        '@_enho:programname': enhancedObject.program,
        '@_enho:enhmode': 'D',
        '@_enho:full_name': config(type).enhancementOption,
      });
    }
  },
);
each(it, rows)('reads %s metadata with its media type', async (type, media) => {
  const { client, request } = setup();
  await client.readMetadata(config(type));
  assert.equal(callsOf(request)[0][0].headers.Accept, media);
});
each(it, ['active', 'inactive'] as const)(
  'reads %s source with plain Accept',
  async (version) => {
    const { client, request } = setup();
    await client.read(config('enhoxhh'), version);
    assert.equal(callsOf(request)[0][0].headers.Accept, 'text/plain');
    // The version as the caller named it (40.0.0); `inactive` is no longer
    // rewritten to `workingArea`.
    assertContains(callsOf(request)[0][0].url, `version=${version}`);
  },
);
each(it, ['enhoxhb', 'enhoxhh'] as const)(
  'creates %s with empty attributes when subtype fields are omitted',
  async (type) => {
    const { client, request } = setup();
    await client.create(
      {
        enhancementType: type,
        enhancementName: 'ZENH',
        packageName: '$TMP',
      },
      { headers: headersOf(client, 'create') },
    );
    assertCalledTimes(request, 1);
    const sent = callsOf(request)[0][0];
    assert.equal(sent.method, 'POST');
    assert.equal(sent.url, `/sap/bc/adt/enhancements/${type}`);
    if (type === 'enhoxhb') {
      const doc = parser.parse(sent.data)['enho:objectData'];
      const ref =
        doc['enho:contentCommon']['enho:usages']['enhcore:referencedObject'];
      assertEqual(ref['enhcore:objectReference'], {
        '@_adtcore:name': '',
        '@_adtcore:type': 'ENHS/XS',
      });
    } else {
      const doc = parser.parse(sent.data)['enho:enhancement'];
      const hook = doc['enho:contentSpecific']['enho:hookTechnology'];
      assertEqual(hook['enho:enhancedObject'], {
        '@_adtcore:uri': '',
        '@_adtcore:type': '',
        '@_adtcore:name': '',
      });
      assertMatchObject(hook['enho:hookImplementation'], {
        '@_enho:programname': '',
        '@_enho:enhmode': '',
        '@_enho:full_name': '',
      });
    }
  },
);

each(it, rows)(
  'writes %s metadata verbatim with its own media type',
  async (type, media) => {
    const { client, request } = setup();
    const source =
      ' \r\n<?xml version="1.0"?><document attr="&amp;">é</document>\n';
    resolves(request, { status: 200, data: source, headers: {} });
    const answer = await client.updateMetadata(
      { ...config(type), transportRequest: 'DEVK900001' },
      {
        headers: { accept: media, contentType: media },
        source,
        lockHandle: 'handle &/+',
      },
    );
    assertCalledTimes(request, 1);
    assertMatchObject(callsOf(request)[0][0], {
      url: `/sap/bc/adt/enhancements/${type}/zenh?lockHandle=handle+%26%2F%2B&corrNr=DEVK900001`,
      method: 'PUT',
      headers: { Accept: media, 'Content-Type': media },
      data: source,
    });
    assert.equal(answer.ok, true);
    if (answer.ok) assert.equal(answer.getResult().value, source);
  },
);

each(it, rows)(
  'passes a %s metadata refusal response to analyse without throwing',
  async (type) => {
    const { client, request } = setup();
    const response = {
      status: 400,
      data: '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace>SEEF</namespace><type>ExceptionParameterNotFound</type><message lang="EN">Parameter lockHandle could not be found.</message></exc:exception>',
      headers: {},
    };
    rejects(request, { response });
    const analyse = mockFn(analyseException);
    const answer = await client.updateMetadata(config(type), {
      headers: headersOf(client, 'updateMetadata'),
      lockHandle: 'H',
      source: '<document/>',
      analyse,
    });
    assert.equal(answer.ok, false);
    assertCalledWith(analyse, objectContaining({ response }), response);
  },
);

// The recorded pair is every other check's; 35.0.0's
// application/vnd.sap.adt.checkrun.v1+xml is refused 415, and the
// chkrun:checkRunRequest it sent is refused 400 under the checkobjects type
// (measured on an on-premise system, 2026-10-19).
it('records the check pair every other handler sends', () => {
  const { client } = setup();
  assertEqual(headersOf(client, 'check'), {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  });
});

each(it, [
  ['inactive', 'workingArea'],
  ['active', 'active'],
] as const)(
  'checks %s through a checkObjectList with the caller pair',
  async (status, version) => {
    const { client, request } = setup();
    await client.check(
      { enhancementType: 'enhoxhb', enhancementName: 'ZENH' },
      status,
      { headers: headersOf(client, 'check') },
    );
    assertCalledTimes(request, 1);
    const sent = callsOf(request)[0][0];
    assert.equal(sent.method, 'POST');
    assert.equal(sent.url, '/sap/bc/adt/checkruns?reporters=abapCheckRun');
    assertEqual(sent.headers, {
      Accept: 'application/vnd.sap.adt.checkmessages+xml',
      'Content-Type': 'application/vnd.sap.adt.checkobjects+xml',
    });
    const list = parser.parse(sent.data)['chkrun:checkObjectList'];
    assertEqual(list['chkrun:checkObject'], {
      '@_adtcore:uri': '/sap/bc/adt/enhancements/enhoxhb/zenh',
      '@_chkrun:version': version,
    });
  },
);

it('sends a source-code plugin source as a base64 artifact of its checkObject', async () => {
  const { client, request } = setup();
  const source = 'ENHANCEMENT 1 ZENH.\nENDENHANCEMENT.';
  await client.check(
    { enhancementType: 'enhoxhh', enhancementName: 'ZENH', source },
    undefined,
    { headers: headersOf(client, 'check') },
  );
  const sent = callsOf(request)[0][0];
  const object = parser.parse(sent.data)['chkrun:checkObjectList'][
    'chkrun:checkObject'
  ];
  assert.equal(
    object['@_adtcore:uri'],
    '/sap/bc/adt/enhancements/enhoxhh/zenh',
  );
  assert.equal(object['@_chkrun:version'], 'workingArea');
  const artifact = object['chkrun:artifacts']['chkrun:artifact'];
  assert.equal(artifact['@_chkrun:contentType'], 'text/plain; charset=utf-8');
  assert.equal(
    artifact['@_chkrun:uri'],
    '/sap/bc/adt/enhancements/enhoxhh/zenh/source/main',
  );
  assert.equal(
    Buffer.from(artifact['chkrun:content'], 'base64').toString('utf-8'),
    source,
  );
});
