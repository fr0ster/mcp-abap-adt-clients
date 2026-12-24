/**
 * `getAdobeForm()` (`SFPF/5F`): each member sends exactly one request, the
 * shape measured on S/4HANA 2025 (2026-12-24, one `$TMP` form created and
 * deleted), with the name as the caller gave it, and answers what its result
 * slot and the caller's `analyse` make of SAP's answer. The answers below are
 * the measured ones, cut to what the assertions read.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { layoutActionBody } from '../../../../core/adobeForm/layout';
import { TEST_HEADERS } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertNotContains,
} from '../../../helpers/assertions';

const FORM = '/sap/bc/adt/formobjects/sfpf5f';
const OBJ = `${FORM}/zmcp_form_a`;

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

function answered(data: string, status = 200): IAdtWireResponse {
  return {
    status,
    statusText: '',
    headers: {},
    data,
  } as IAdtWireResponse;
}

function onPrem(answer: IAdtWireResponse = answered('')) {
  const r = recording(answer);
  return { ...r, form: new AdtClientOnPrem(r.connection).getAdobeForm() };
}

const SOURCE =
  '{"formatVersion":"1","header":{"description":"probe","originalLanguage":"en"},"generalInformation":{}}';
const XDP =
  '<?xml version="1.0"?><xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/">ü</xdp:xdp>';
/** A body the client sent, as text: the source write sends bytes. */
const sentText = (data: unknown): string =>
  Buffer.isBuffer(data) ? data.toString('utf8') : String(data);
const b64 = (text: string) => Buffer.from(text, 'utf8').toString('base64');
const unb64 = (text: string) => Buffer.from(text, 'base64').toString('utf8');

/** The base64 text of the first `adtcore:content` after `marker`. */
function contentAfter(body: string, marker: string): string {
  const at = body.indexOf(marker);
  assert.notEqual(at, -1, `${marker} not in the body`);
  const open = body.indexOf('>', body.indexOf('<adtcore:content', at)) + 1;
  return body.slice(open, body.indexOf('</adtcore:content>', open));
}

describe('validate', () => {
  it('POSTs the name, package and description as given, Accept vnd.sap.as+xml, no body', async () => {
    const { form, requests } = onPrem(
      answered(
        '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><CHECK_RESULT>X</CHECK_RESULT></DATA></asx:values></asx:abap>',
      ),
    );
    const answer = await form.validate({
      adobeFormName: 'ZMcp_Form',
      packageName: '$TMP',
      description: 'a probe',
    });
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(
      requests[0]?.url,
      `${FORM}/validation?objname=ZMcp_Form&packagename=%24TMP&description=a+probe`,
    );
    assertEqual(requests[0]?.headers, { Accept: 'application/vnd.sap.as+xml' });
    assert.equal(requests[0]?.data, undefined);
    assert.equal(answer.ok, true);
    assertContains(
      answer.ok ? String(answer.getResult().value) : '',
      'CHECK_RESULT',
    );
  });
});

describe('create', () => {
  it('POSTs a blue:blueSource of type SFPF/5F with the package, the caller headers', async () => {
    const { form, requests } = onPrem(answered('', 201));
    const answer = await form.create(
      {
        adobeFormName: 'ZMCP_FORM_A',
        packageName: '$TMP',
        description: 'a <probe>',
      },
      { headers: TEST_HEADERS },
    );
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(requests[0]?.url, FORM);
    const body = String(requests[0]?.data);
    assertContains(
      body,
      '<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue"',
    );
    assertContains(body, 'adtcore:name="ZMCP_FORM_A"');
    assertContains(body, 'adtcore:type="SFPF/5F"');
    assertContains(body, 'adtcore:description="a &lt;probe&gt;"');
    assertContains(body, '<adtcore:packageRef adtcore:name="$TMP"/>');
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
  });

  it('sends adtcore:abapLanguageVersion only when given, on the root element', async () => {
    const bodyOf = async (
      abapLanguageVersion?: 'standard' | 'cloudDevelopment',
    ): Promise<string> => {
      const { form, requests } = onPrem(answered('', 201));
      await form.create(
        {
          adobeFormName: 'ZMCP_FORM_A',
          packageName: '$TMP',
          description: 'd',
          ...(abapLanguageVersion ? { abapLanguageVersion } : {}),
        },
        { headers: TEST_HEADERS },
      );
      return String(requests[0]?.data);
    };
    const rootTag = (body: string): string => {
      const start = body.indexOf('<blue:blueSource');
      return body.slice(start, body.indexOf('>', start) + 1);
    };
    const plain = await bodyOf();
    assert.equal(plain.includes('abapLanguageVersion'), false);
    for (const value of ['standard', 'cloudDevelopment'] as const) {
      const body = await bodyOf(value);
      const attribute = ` adtcore:abapLanguageVersion="${value}"`;
      assertContains(rootTag(body), attribute);
      assert.equal(body.split('abapLanguageVersion').length - 1, 1);
      assert.equal(body.replace(attribute, ''), plain);
    }
  });

  it('carries the transport request as corrNr', async () => {
    const { form, requests } = onPrem(answered('', 201));
    await form.create(
      {
        adobeFormName: 'ZMCP_FORM_A',
        packageName: 'ZPKG',
        transportRequest: 'DEVK900001',
      },
      { headers: TEST_HEADERS },
    );
    assert.equal(requests[0]?.url, `${FORM}?corrNr=DEVK900001`);
  });

  it('refuses an empty package before any request', async () => {
    const { form, requests } = onPrem();
    await assert.rejects(
      form.create(
        { adobeFormName: 'ZMCP_FORM_A', packageName: '' },
        { headers: TEST_HEADERS },
      ),
      /packageName is required/,
    );
    assertLength(requests, 0);
  });
});

describe('the reads', () => {
  it('readMetadata GETs the form with the blues Accept by default', async () => {
    const { form, requests } = onPrem(answered('<blue:blueSource/>'));
    const answer = await form.readMetadata({ adobeFormName: 'ZMCP_FORM_A' });
    assert.equal(requests[0]?.method, 'GET');
    assert.equal(requests[0]?.url, OBJ);
    assertEqual(requests[0]?.headers, {
      Accept: 'application/vnd.sap.adt.blues.v1+xml',
    });
    assert.equal(
      answer.ok ? answer.getResult().value : '',
      '<blue:blueSource/>',
    );
  });

  it('read GETs source/main with Accept application/json, and answers the JSON as text', async () => {
    const { form, requests } = onPrem({
      ...answered(''),
      data: JSON.parse(SOURCE),
    } as IAdtWireResponse);
    const answer = await form.read(
      { adobeFormName: 'ZMCP_FORM_A' },
      'inactive',
    );
    assert.equal(requests[0]?.url, `${OBJ}/source/main?version=inactive`);
    assertEqual(requests[0]?.headers, { Accept: 'application/json' });
    assert.equal(answer.ok ? answer.getResult().value : '', SOURCE);
  });
});

describe('the layout', () => {
  it('readLayout POSTs the download action with the source as its model instance', async () => {
    const result = `<actions:actionResult status="OK" xmlns:actions="http://www.sap.com/adt/actions"><genericui:uiInfo xmlns:genericui="http://www.sap.com/adt/genericui"><genericui:content><adtcore:content adtcore:encoding="base64" xmlns:adtcore="http://www.sap.com/adt/core">${b64('{}')}</adtcore:content></genericui:content></genericui:uiInfo></actions:actionResult>`;
    const { form, requests } = onPrem(answered(result));
    const answer = await form.readLayout(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, modelSource: SOURCE },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(
      requests[0]?.url,
      `${OBJ}/actions/download?objectUri=%2Fsap%2Fbc%2Fadt%2Fformobjects%2Fsfpf5f%2Fzmcp_form_a&OBJECT_NAME=ZMCP_FORM_A&model_version=inactive`,
    );
    const body = String(requests[0]?.data);
    assertNotContains(body, '<actions:parameter>');
    assert.equal(unb64(contentAfter(body, '<genericui:source>')), SOURCE);
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
    // The action's answer, whole: the XDP is the caller's to read out of it.
    assert.equal(answer.ok ? answer.getResult().value : '', result);
  });

  it('readLayout sends the version it is given as model_version: active and inactive', async () => {
    for (const version of ['active', 'inactive'] as const) {
      const { form, requests } = onPrem(answered(''));
      await form.readLayout(
        { adobeFormName: 'ZMCP_FORM_A' },
        { headers: TEST_HEADERS, modelSource: SOURCE, version },
      );
      assertLength(requests, 1);
      assert.equal(
        requests[0]?.url,
        `${OBJ}/actions/download?objectUri=%2Fsap%2Fbc%2Fadt%2Fformobjects%2Fsfpf5f%2Fzmcp_form_a&OBJECT_NAME=ZMCP_FORM_A&model_version=${version}`,
      );
    }
  });

  it("answers SAP's 422 for an inactive read of an active form as the failure SAP sent", async () => {
    const { form } = onPrem(answered('<exc:exception/>', 422));
    const answer = await form.readLayout(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, modelSource: SOURCE, version: 'inactive' },
    );
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 422);
  });

  it('updateLayout POSTs the upload action with the XDP as {file: base64}, base64, and sends no lock handle', async () => {
    const { form, requests } = onPrem(
      answered(
        '<actions:actionResult status="OK" xmlns:actions="http://www.sap.com/adt/actions"/>',
      ),
    );
    const answer = await form.updateLayout(
      { adobeFormName: 'ZMCP_FORM_A' },
      {
        headers: TEST_HEADERS,
        modelSource: SOURCE,
        layout: XDP,
        lockHandle: 'HANDLE1',
      },
    );
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(
      requests[0]?.url,
      `${OBJ}/actions/upload?objectUri=%2Fsap%2Fbc%2Fadt%2Fformobjects%2Fsfpf5f%2Fzmcp_form_a&OBJECT_NAME=ZMCP_FORM_A&model_version=inactive`,
    );
    assertNotContains(String(requests[0]?.url), 'HANDLE1');
    const body = String(requests[0]?.data);
    assertContains(
      body,
      'adtcore:type="application/vnd.sap.adt.serverdriven.actions.parameters.content.v1+json"',
    );
    const file = JSON.parse(unb64(contentAfter(body, '<actions:parameter>')));
    assertEqual(Object.keys(file), ['file']);
    assert.equal(unb64(file.file), XDP);
    assert.equal(unb64(contentAfter(body, '<genericui:source>')), SOURCE);
  });

  it('readSchema POSTs the downloadxsd action on the active model with the source as its model instance', async () => {
    const xsd =
      '<?xml version="1.0" encoding="utf-8"?><schema version="1"><element name="Form"/></schema>';
    const result = `<actions:actionResult status="OK" xmlns:actions="http://www.sap.com/adt/actions"><genericui:uiInfo xmlns:genericui="http://www.sap.com/adt/genericui"><genericui:content><adtcore:content adtcore:encoding="base64" xmlns:adtcore="http://www.sap.com/adt/core">${b64(JSON.stringify({ file: b64(xsd) }))}</adtcore:content></genericui:content></genericui:uiInfo></actions:actionResult>`;
    const { form, requests } = onPrem(answered(result));
    const answer = await form.readSchema(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, modelSource: SOURCE },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(
      requests[0]?.url,
      `${OBJ}/actions/downloadxsd?objectUri=%2Fsap%2Fbc%2Fadt%2Fformobjects%2Fsfpf5f%2Fzmcp_form_a&OBJECT_NAME=ZMCP_FORM_A&model_version=active`,
    );
    const body = String(requests[0]?.data);
    assertNotContains(body, '<actions:parameter>');
    assert.equal(unb64(contentAfter(body, '<genericui:source>')), SOURCE);
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
    // The action's answer, whole: the XSD is the caller's to read out of it.
    assert.equal(answer.ok ? answer.getResult().value : '', result);
  });

  it('readSchema sends the version it is given as model_version: active and inactive', async () => {
    for (const version of ['active', 'inactive'] as const) {
      const { form, requests } = onPrem(answered(''));
      await form.readSchema(
        { adobeFormName: 'ZMCP_FORM_A' },
        { headers: TEST_HEADERS, modelSource: SOURCE, version },
      );
      assert.equal(
        requests[0]?.url,
        `${OBJ}/actions/downloadxsd?objectUri=%2Fsap%2Fbc%2Fadt%2Fformobjects%2Fsfpf5f%2Fzmcp_form_a&OBJECT_NAME=ZMCP_FORM_A&model_version=${version}`,
      );
    }
  });

  it('answers a refused schema read as the failure SAP sent', async () => {
    const { form } = onPrem(answered('<exc:exception/>', 400));
    const answer = await form.readSchema(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, modelSource: SOURCE },
    );
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 400);
  });

  it('the action body escapes nothing it carries: every value is base64', () => {
    const body = layoutActionBody('{"a":"<&>"}', '<x/>');
    assertNotContains(body, '<&>');
    assertNotContains(body, '<x/>');
  });
});

describe('the source write', () => {
  const WITH_PROVIDER =
    '{"formatVersion":"1","header":{"description":"probe","originalLanguage":"en"},"generalInformation":{"dataprovider":"ZMCP_SD_A"}}';

  it('PUTs source/main under the lock handle with the JSON exactly as given and the caller headers', async () => {
    const { form, requests, sessions } = onPrem(answered(WITH_PROVIDER));
    const answer = await form.update(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, source: WITH_PROVIDER, lockHandle: 'H/1' },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'PUT');
    assert.equal(requests[0]?.url, `${OBJ}/source/main?lockHandle=H%2F1`);
    // Byte for byte: no member renamed, added or reordered. The body goes as
    // its UTF-8 bytes and the answer is read raw, so no transform of the wire
    // touches either (adobeFormSourceWire.test.ts proves it through axios).
    assert.equal(sentText(requests[0]?.data), WITH_PROVIDER);
    assert.equal(requests[0]?.rawText, true);
    assertEqual(requests[0]?.headers, {
      Accept: TEST_HEADERS.accept,
      'Content-Type': TEST_HEADERS.contentType,
    });
    // The write leaves the session alone: only LOCK and UNLOCK are stateful.
    assertLength(sessions, 0);
    assert.equal(answer.ok ? answer.getResult().value : '', WITH_PROVIDER);
  });

  it('sends a camel-case dataProvider as given: the library corrects nothing', async () => {
    const camel = WITH_PROVIDER.replace('dataprovider', 'dataProvider');
    const { form, requests } = onPrem(answered(''));
    await form.update(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, source: camel, lockHandle: 'H1' },
    );
    assert.equal(sentText(requests[0]?.data), camel);
  });

  it('carries the transport request as corrNr', async () => {
    const { form, requests } = onPrem(answered(''));
    await form.update(
      { adobeFormName: 'ZMCP_FORM_A', transportRequest: 'DEVK900001' },
      { headers: TEST_HEADERS, source: SOURCE, lockHandle: 'H1' },
    );
    assert.equal(
      requests[0]?.url,
      `${OBJ}/source/main?lockHandle=H1&corrNr=DEVK900001`,
    );
  });

  it('a guarded write sends If-Match and the Content-Type without its charset', async () => {
    const { form, requests } = onPrem(answered(''));
    await form.update(
      { adobeFormName: 'ZMCP_FORM_A' },
      {
        headers: {
          accept: 'application/json',
          contentType: 'application/json; charset=utf-8',
        },
        source: SOURCE,
        lockHandle: 'H1',
        ifMatch: 'ETAG1',
      },
    );
    assertEqual(requests[0]?.headers, {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'If-Match': 'ETAG1',
    });
  });

  it('answers a refused write as the failure SAP sent', async () => {
    const { form } = onPrem(answered('<exc:exception/>', 423));
    const answer = await form.update(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, source: SOURCE, lockHandle: 'H1' },
    );
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 423);
  });
});

describe('the object metadata write', () => {
  const BLUES = 'application/vnd.sap.adt.blues.v1+xml';
  const METADATA =
    '<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMCP_FORM_A" adtcore:type="SFPF/5F" adtcore:description="ä probe" adtcore:language="EN" adtcore:masterLanguage="EN"><adtcore:packageRef adtcore:name="$TMP"/></blue:blueSource>';
  const blues = { accept: BLUES, contentType: BLUES };

  it("PUTs the form's own address under the lock handle with the document exactly as given and the caller headers", async () => {
    const kept = `<?xml version="1.0" encoding="utf-8"?>\n${METADATA}\n`;
    const { form, requests, sessions } = onPrem(answered(kept));
    const answer = await form.updateMetadata(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: blues, source: METADATA, lockHandle: 'H/1' },
    );
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'PUT');
    // The object's address, not source/main.
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H%2F1`);
    // Its UTF-8 bytes, the answer read raw, as the source write.
    assert.ok(Buffer.isBuffer(requests[0]?.data));
    assert.equal(sentText(requests[0]?.data), METADATA);
    assert.equal(requests[0]?.rawText, true);
    assertEqual(requests[0]?.headers, {
      Accept: BLUES,
      'Content-Type': BLUES,
    });
    // It does not lock: the session is left alone.
    assertLength(sessions, 0);
    assert.equal(answer.ok ? answer.getResult().value : '', kept);
  });

  it('carries the transport request as corrNr', async () => {
    const { form, requests } = onPrem(answered(''));
    await form.updateMetadata(
      { adobeFormName: 'ZMCP_FORM_A', transportRequest: 'DEVK900001' },
      { headers: blues, source: METADATA, lockHandle: 'H1' },
    );
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H1&corrNr=DEVK900001`);
  });

  it('a guarded write sends If-Match and the Content-Type without its charset', async () => {
    const { form, requests } = onPrem(answered(''));
    await form.updateMetadata(
      { adobeFormName: 'ZMCP_FORM_A' },
      {
        headers: { accept: BLUES, contentType: `${BLUES}; charset=utf-8` },
        source: METADATA,
        lockHandle: 'H1',
        ifMatch: 'ETAG1',
      },
    );
    assertEqual(requests[0]?.headers, {
      Accept: BLUES,
      'Content-Type': BLUES,
      'If-Match': 'ETAG1',
    });
  });

  it('answers a refused write as the failure SAP sent', async () => {
    const { form } = onPrem(answered('<exc:exception/>', 423));
    const answer = await form.updateMetadata(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: blues, source: METADATA, lockHandle: 'H1' },
    );
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 423);
  });
});

describe('lock, unlock, delete', () => {
  it('lock POSTs LOCK stateful for that request and answers the handle', async () => {
    const { form, requests, sessions } = onPrem(
      answered(
        '<asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE><CORRNR/><IS_LOCAL>X</IS_LOCAL></DATA></asx:values></asx:abap>',
      ),
    );
    const answer = await form.lock({ adobeFormName: 'ZMCP_FORM_A' });
    assert.equal(requests[0]?.method, 'POST');
    assert.equal(requests[0]?.url, `${OBJ}?_action=LOCK&accessMode=MODIFY`);
    assertEqual(sessions, ['stateful', 'stateless']);
    assert.equal(answer.ok ? answer.getResult().value : '', 'H1');
  });

  it('unlock POSTs UNLOCK with the handle, stateful', async () => {
    const { form, requests, sessions } = onPrem();
    const answer = await form.unlock({ adobeFormName: 'ZMCP_FORM_A' }, 'H/1');
    assert.equal(answer.ok, true);
    assert.equal(requests[0]?.url, `${OBJ}?_action=UNLOCK&lockHandle=H%2F1`);
    assertEqual(sessions, ['stateful', 'stateless']);
  });

  it('delete sends one DELETE on the form under the lock handle; 200 with an empty body is the answer', async () => {
    const { form, requests } = onPrem(answered(''));
    const answer = await form.delete(
      { adobeFormName: 'ZMCP_FORM_A', transportRequest: 'DEVK900001' },
      { headers: TEST_HEADERS, lockHandle: 'H1' },
    );
    assert.equal(answer.ok, true);
    assertLength(requests, 1);
    assert.equal(requests[0]?.method, 'DELETE');
    assert.equal(requests[0]?.url, `${OBJ}?lockHandle=H1&corrNr=DEVK900001`);
  });

  it('answers a refused delete as the failure SAP sent', async () => {
    const { form } = onPrem(answered('<exc:exception/>', 403));
    const answer = await form.delete(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS, lockHandle: 'H1' },
    );
    assert.equal(answer.ok, false);
    assert.equal(answer.ok ? 0 : answer.getError().response?.status, 403);
  });
});

describe('activate', () => {
  it('POSTs one object reference to the activation, and answers the checklist as it came', async () => {
    const checklist =
      '<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/><msg type="E" code="SWB_TOOL(004)"><shortText><txt>Data Provider is empty</txt></shortText></msg></chkl:messages>';
    const { form, requests } = onPrem(answered(checklist));
    const answer = await form.activate(
      { adobeFormName: 'ZMCP_FORM_A' },
      { headers: TEST_HEADERS },
    );
    assert.equal(
      requests[0]?.url,
      '/sap/bc/adt/activation?method=activate&preauditRequested=true',
    );
    const body = String(requests[0]?.data);
    assertContains(body, `adtcore:uri="${OBJ}"`);
    assertContains(body, 'adtcore:name="ZMCP_FORM_A"');
    // Activation not executed is SAP's answer, handed over: the verdict is the
    // caller's `analyse`.
    assert.equal(answer.ok ? answer.getResult().value : '', checklist);
  });
});
