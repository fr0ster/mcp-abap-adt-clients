/**
 * `getCheckVariant()` (`CHKV/TYP`) and `getAtcCheckCatalogue()`: each member
 * sends exactly one request, the shape measured on SAP_BASIS 816
 * (2026-12-29, one `$TMP` variant created, written, activated and deleted;
 * one version's content read on an existing variant), with the name as the
 * caller gave it, and answers what its result slot and the caller's
 * `analyse` make of SAP's answer — SAP's refusal included, never thrown. The
 * answers below are the recorded ones, cut to what the assertions read, the
 * system's and the user's names replaced.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';
import { TEST_HEADERS } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
} from '../../../helpers/assertions';
import { createLibraryLogger } from '../../../helpers/testLogger';

const COLLECTION = '/sap/bc/adt/atc/checkvariants';
const OBJ = `${COLLECTION}/zadt_chkv_probe`;
const NAME = 'ZADT_CHKV_PROBE';
const CHKV = 'application/vnd.sap.adt.chkvv4+xml';
const LOCK_ACCEPT =
  'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result;q=0.8, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result2;q=0.9';

/** A connection answering `answer`, recording requests and session switches. */
function recording(answer: IAdtWireResponse) {
  const requests: IAbapRequestOptions[] = [];
  const sessions: string[] = [];
  const connection = {
    setSessionType: (type: string) => sessions.push(type),
    isConnected: () => true,
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      requests.push(options);
      if (answer.status >= 400) {
        // The connector rejects a failed status with the answer attached.
        throw {
          message: `Request failed with status code ${answer.status}`,
          response: answer,
        };
      }
      return answer;
    },
  } as unknown as IAbapConnection;
  return { connection, requests, sessions };
}

function answered(
  data: unknown,
  status = 200,
  headers: Record<string, string> = {},
): IAdtWireResponse {
  return { status, statusText: '', headers, data } as IAdtWireResponse;
}

function onPrem(answer: IAdtWireResponse = answered('')) {
  const r = recording(answer);
  return { ...r, chkv: new AdtClientOnPrem(r.connection).getCheckVariant() };
}

function catalogue(answer: IAdtWireResponse) {
  const r = recording(answer);
  return {
    ...r,
    atc: new AdtRuntimeClient(
      r.connection,
      createLibraryLogger(),
    ).getAtcCheckCatalogue(),
  };
}

/** A body the client sent, as text: the document write sends bytes. */
const sentText = (data: unknown): string =>
  Buffer.isBuffer(data) ? data.toString('utf8') : String(data);

const textOf = (answer: {
  ok: boolean;
  getResult?: () => { value: unknown };
}) => (answer.ok && answer.getResult ? String(answer.getResult().value) : '');

// ── Recorded answers (2026-12-29), cut ──────────────────────────────────────

const VALIDATION_FREE =
  '<?xml version="1.0" encoding="utf-8"?><asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><CHECK_RESULT>X</CHECK_RESULT></DATA></asx:values></asx:abap>';

const VALIDATION_TAKEN =
  '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="InvalidObjName"/><message lang="EN">ATC Check Variant with the name ZCHKV_TAKEN already exists</message><localizedMessage lang="EN">ATC Check Variant with the name ZCHKV_TAKEN already exists</localizedMessage><properties><entry key="LONGTEXT"/><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">016</entry></properties></exc:exception>';

const HEAD =
  '<?xml version="1.0" encoding="utf-8"?><chkv:checkvariant adtcore:responsible="DEVELOPER" adtcore:masterLanguage="EN" adtcore:masterSystem="SID" adtcore:abapLanguageVersion="standard" adtcore:name="ZADT_CHKV_PROBE" adtcore:type="CHKV/TYP" adtcore:version="inactive" adtcore:description="ADT check variant probe" adtcore:language="EN" xmlns:chkv="http://www.sap.com/wbobj/atc/chkv" xmlns:adtcore="http://www.sap.com/adt/core"><adtcore:packageRef adtcore:uri="/sap/bc/adt/packages/%24tmp" adtcore:type="DEVC/K" adtcore:name="$TMP"/>';

/** The document a new variant reads: no check. */
const READ_NEW = `${HEAD}<chkv:content><chkv:name>ZADT_CHKV_PROBE</chkv:name><chkv:remoteEnabled>false</chkv:remoteEnabled><chkv:referencedVariant/></chkv:content></chkv:checkvariant>`;

/** One check's defaults, as `?test=CI_ANALYZE_WHERE` answered them. */
const DEFAULTS = `{
  "checkName": "CI_ANALYZE_WHERE",
  "parameters": [
    {
      "name": "NoWhereCondition",
      "value": "true"
    },
    {
      "name": "ClientSpecifiedWithoutMandt",
      "value": "false"
    }
  ]
}`;

const CHECK = `<chkvcheck:check xmlns:chkvcheck="http://www.sap.com/wbobj/atc/chkvCheck"><chko:checkObject adtcore:name="CI_ANALYZE_WHERE" xmlns:chko="http://www.sap.com/wbobj/atc/chko"><chko:content/></chko:checkObject><chkvcheck:parameterValueXml>${DEFAULTS}</chkvcheck:parameterValueXml></chkvcheck:check>`;

/** The measured write: the read document with one check added. */
const WITH_CHECK = READ_NEW.replace(
  '<chkv:referencedVariant/></chkv:content>',
  `<chkv:referencedVariant/>${CHECK}</chkv:content>`,
);

const LOCKED =
  '<?xml version="1.0" encoding="utf-8"?><asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>AC7993D485E2F3D0AB080FC37E8B6A15F71DA21E</LOCK_HANDLE><CORRNR/><CORRUSER/><CORRTEXT/><IS_LOCAL>X</IS_LOCAL><IS_LINK_UP/><MODIFICATION_SUPPORT/><SCOPE_MESSAGES/></DATA></asx:values></asx:abap>';

const ACTIVATED =
  '<?xml version="1.0" encoding="utf-8"?><chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="true" activationExecuted="true" generationExecuted="true"/></chkl:messages>';

const VERSIONS =
  '<?xml version="1.0" encoding="utf-8"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom" xmlns:adtcore="http://www.sap.com/adt/core"><atom:title>Version List of ZADT_CHKV_PROBE (CHKV)</atom:title><atom:entry><atom:author><atom:name>DEVELOPER</atom:name></atom:author><atom:content type="application/json" src="/sap/bc/adt/atc/checkvariants/zadt_chkv_probe/versions/19700101071123/00000/content"/><atom:id>00000</atom:id></atom:entry></atom:feed>';

const NOT_FOUND =
  '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZADT_CHKV_PROBE from the database</message><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry></properties></exc:exception>';

// ── The variant ─────────────────────────────────────────────────────────────

describe('check variant: validate', () => {
  it('POSTs the name, package and description as given, Accept vnd.sap.as+xml, no body', async () => {
    const { chkv, requests } = onPrem(answered(VALIDATION_FREE));
    const answer = await chkv.validate({
      checkVariantName: 'ZAdt_Chkv',
      packageName: '$TMP',
      description: 'a probe',
    });
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(
      requests[0]?.url,
      `${COLLECTION}/validation?objname=ZAdt_Chkv&packagename=%24TMP&description=a+probe`,
    );
    assertEqual(requests[0]?.headers, { Accept: 'application/vnd.sap.as+xml' });
    assert.equal(requests[0]?.data, undefined);
    assertContains(textOf(answer), '<CHECK_RESULT>X</CHECK_RESULT>');
  });

  it("answers a taken name's 400 through the strategy, never a throw", async () => {
    const { chkv } = onPrem(answered(VALIDATION_TAKEN, 400));
    const answer = await chkv.validate({ checkVariantName: 'ZCHKV_TAKEN' });
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 400);
  });
});

describe('check variant: create', () => {
  it('POSTs a chkv:checkvariant of type CHKV/TYP with the package, the caller headers', async () => {
    const { chkv, requests } = onPrem(answered(READ_NEW, 201));
    const answer = await chkv.create(
      {
        checkVariantName: NAME,
        packageName: '$TMP',
        description: 'a <probe>',
      },
      { headers: TEST_HEADERS },
    );
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(requests[0]?.url, COLLECTION);
    const body = String(requests[0]?.data);
    assertContains(
      body,
      '<chkv:checkvariant xmlns:chkv="http://www.sap.com/wbobj/atc/chkv" xmlns:adtcore="http://www.sap.com/adt/core"',
    );
    assertContains(body, `adtcore:name="${NAME}"`);
    assertContains(body, 'adtcore:type="CHKV/TYP"');
    assertContains(body, 'adtcore:description="a &lt;probe&gt;"');
    assertContains(body, '<adtcore:packageRef adtcore:name="$TMP"/>');
    assert.equal(body.includes('chkv:content'), false);
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
  });

  it('sends a request as corrNr and a language as sap-language and both attributes', async () => {
    const { chkv, requests } = onPrem(answered('', 201));
    await chkv.create(
      {
        checkVariantName: NAME,
        packageName: 'ZPKG',
        transportRequest: 'SIDK900001',
        masterLanguage: 'EN',
      },
      { headers: TEST_HEADERS },
    );
    assert.equal(requests[0]?.url, `${COLLECTION}?corrNr=SIDK900001`);
    const body = String(requests[0]?.data);
    assertContains(body, 'adtcore:language="EN" adtcore:masterLanguage="EN"');
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
      'sap-language': 'EN',
    });
  });

  it('refuses a create without a package, before any request', async () => {
    const { chkv, requests } = onPrem();
    await assert.rejects(
      chkv.create(
        { checkVariantName: NAME, packageName: '' },
        { headers: TEST_HEADERS },
      ),
      /packageName is required/,
    );
    assertLength(requests, 0);
  });
});

describe('check variant: readMetadata', () => {
  it('GETs the lowercased address, Accept chkvv4+xml, and answers the document as it came', async () => {
    const { chkv, requests, sessions } = onPrem(answered(WITH_CHECK));
    const answer = await chkv.readMetadata({ checkVariantName: NAME });
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, OBJ);
    assertEqual(requests[0]?.headers, { Accept: CHKV });
    assert.equal(textOf(answer), WITH_CHECK);
    assertLength(sessions, 0);
  });

  it('reads a version when asked', async () => {
    const { chkv, requests } = onPrem(answered(WITH_CHECK));
    await chkv.readMetadata(
      { checkVariantName: NAME },
      { version: 'inactive' },
    );
    assert.equal(requests[0]?.url, `${OBJ}?version=inactive`);
  });

  it("answers the 404 of a variant that is not there (SAP's SWB_TOOL 025) through the strategy", async () => {
    const { chkv } = onPrem(answered(NOT_FOUND, 404));
    const answer = await chkv.readMetadata({ checkVariantName: NAME });
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 404);
  });
});

describe('check variant: lock, updateMetadata, unlock', () => {
  it('LOCKs stateful for that request alone and answers the handle', async () => {
    const { chkv, requests, sessions } = onPrem(answered(LOCKED));
    const locked = await chkv.lock({ checkVariantName: NAME });
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(requests[0]?.url, `${OBJ}?_action=LOCK&accessMode=MODIFY`);
    assertEqual(requests[0]?.headers, { Accept: LOCK_ACCEPT });
    assertEqual(sessions, ['stateful', 'stateless']);
    assert.equal(
      locked.ok ? locked.getResult().value : '',
      'AC7993D485E2F3D0AB080FC37E8B6A15F71DA21E',
    );
  });

  it('PUTs the whole document as given, byte for byte, under the lock handle', async () => {
    const { chkv, requests, sessions } = onPrem(answered(WITH_CHECK));
    const answer = await chkv.updateMetadata(
      { checkVariantName: NAME },
      { headers: TEST_HEADERS, source: WITH_CHECK, lockHandle: 'H/1' },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'PUT');
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H%2F1`);
    assert.equal(sentText(requests[0]?.data), WITH_CHECK);
    assert.equal(requests[0]?.rawText, true);
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
    assertContains(textOf(answer), 'CI_ANALYZE_WHERE');
    assertLength(sessions, 0);
  });

  it('sends a request as corrNr, and an ETag as If-Match without the charset', async () => {
    const { chkv, requests } = onPrem(answered(WITH_CHECK));
    await chkv.updateMetadata(
      { checkVariantName: NAME, transportRequest: 'SIDK900001' },
      {
        headers: {
          accept: CHKV,
          contentType: `${CHKV}; charset=utf-8`,
        },
        source: WITH_CHECK,
        lockHandle: 'H1',
        ifMatch: 'ETAG1',
      },
    );
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H1&corrNr=SIDK900001`);
    assertEqual(requests[0]?.headers, {
      Accept: CHKV,
      'Content-Type': CHKV,
      'If-Match': 'ETAG1',
    });
  });

  it('UNLOCKs stateful for that request alone', async () => {
    const { chkv, requests, sessions } = onPrem();
    const answer = await chkv.unlock({ checkVariantName: NAME }, 'H/1');
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(requests[0]?.url, `${OBJ}?_action=UNLOCK&lockHandle=H%2F1`);
    assertEqual(sessions, ['stateful', 'stateless']);
  });
});

describe('check variant: activate', () => {
  it('POSTs one object reference, the address lowercased and the name as given', async () => {
    const { chkv, requests } = onPrem(answered(ACTIVATED));
    const answer = await chkv.activate(
      { checkVariantName: NAME },
      { headers: TEST_HEADERS },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(
      requests[0]?.url,
      '/sap/bc/adt/activation?method=activate&preauditRequested=true',
    );
    const body = String(requests[0]?.data);
    assertContains(
      body,
      `<adtcore:objectReference adtcore:uri="${OBJ}" adtcore:name="${NAME}"/>`,
    );
    assertContains(textOf(answer), 'activationExecuted="true"');
  });
});

describe('check variant: versions', () => {
  it("GETs the feed of the variant's own address", async () => {
    const { chkv, requests } = onPrem(answered(VERSIONS));
    const answer = await chkv.getVersions({ checkVariantName: NAME });
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, `${OBJ}/versions`);
    assertEqual(requests[0]?.headers, {
      Accept: 'application/atom+xml;type=feed',
    });
    assertContains(textOf(answer), '/versions/19700101071123/00000/content');
  });

  it('GETs one version by the content URI its entry carried, Accept JSON', async () => {
    const content = `${OBJ}/versions/19700101071123/00000/content`;
    const { chkv, requests } = onPrem(
      answered({ formatVersion: '1', selectedChecks: [] }),
    );
    const answer = await chkv.getVersionSource(content);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, content);
    assertEqual(requests[0]?.headers, { Accept: 'application/json' });
    assert.equal(answer.ok, true);
  });
});

describe('check variant: delete', () => {
  it('DELETEs its own address under the lock handle, with no deletion check', async () => {
    const { chkv, requests } = onPrem(answered(''));
    const answer = await chkv.delete(
      { checkVariantName: NAME },
      { headers: TEST_HEADERS, lockHandle: 'H1' },
    );
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'DELETE');
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H1`);
  });
});

// ── The check catalogue ─────────────────────────────────────────────────────

describe('ATC check catalogue', () => {
  it('readFormTemplate GETs the form template, Accept application/xml, no query', async () => {
    const template =
      '<?xml version="1.0" encoding="utf-8"?><chkvFormTemplate:formTemplate xmlns:chkvFormTemplate="http://www.sap.com/wbobj/atc/chkvFormTemplate"><chkvFormTemplate:availableCheckCategories/></chkvFormTemplate:formTemplate>';
    const { atc, requests, sessions } = catalogue(answered(template));
    assert.equal(atc.kind, 'atcCheckCatalogue');
    const answer = await atc.readFormTemplate();
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, `${COLLECTION}/formtemplate`);
    assertEqual(requests[0]?.headers, { Accept: 'application/xml' });
    assert.equal(textOf(answer), template);
    assertLength(sessions, 0);
  });

  it("readCheckDefaults GETs ?test=<check>, the name encoded, and answers SAP's JSON as it came", async () => {
    const { atc, requests } = catalogue(
      answered(DEFAULTS, 200, { 'content-type': 'text/plain; charset=utf-8' }),
    );
    const answer = await atc.readCheckDefaults('CI_ANALYZE_WHERE');
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(
      requests[0]?.url,
      `${COLLECTION}/formtemplate?test=CI_ANALYZE_WHERE`,
    );
    assertEqual(requests[0]?.headers, { Accept: 'application/json' });
    assert.equal(textOf(answer), DEFAULTS);

    await atc.readCheckDefaults('A&B C');
    assert.equal(requests[1]?.url, `${COLLECTION}/formtemplate?test=A%26B%20C`);
  });

  it("answers SAP's 406 through the strategy, never a throw", async () => {
    const { atc } = catalogue(answered('not acceptable', 406));
    const answer = await atc.readFormTemplate();
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 406);
  });
});
