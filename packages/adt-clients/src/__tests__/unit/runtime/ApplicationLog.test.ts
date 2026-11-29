import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import {
  ApplicationLog,
  applicationLogDocuments,
} from '../../../runtime/applicationLog/ApplicationLog';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import {
  connectionAnswering,
  NAME_CASES,
  quietLogger,
  REFUSALS,
} from './supportReadsHarness';

const OBJECTS = '/sap/bc/adt/applicationlog/objects';
const PROPERTIES =
  'http://www.sap.com/wbobj/applicationlogobjects/aplotyp/properties';
const SOURCE = 'http://www.sap.com/wbobj/applicationlogobjects/aplotyp/source';

function applicationLog(answer?: { status: number; data: string }) {
  const { connection, requests } = connectionAnswering(answer);
  const log = new ApplicationLog(connection, {
    logger: quietLogger,
    results: applicationLogDocuments,
  });
  return { log, requests };
}

describe('ApplicationLog.getObject', () => {
  each(it, NAME_CASES)(
    '%j is addressed as one segment, %s',
    async (name, segment) => {
      const { log, requests } = applicationLog();
      await log.getObject(name);
      assertLength(requests, 1);
      assert.equal(requests[0]?.url, `${OBJECTS}/${segment}`);
      assert.equal(requests[0]?.method, 'GET');
    },
  );

  // Until 36.0.1 both reads sent `application/xml`, refused `406` (SADT_RESOURCE
  // 037). Measured on an on-premise system (2026-10-19): the properties answer
  // `200` to blues.v1+xml, the source `200` to application/json and `406` to
  // blues.v1+xml.
  it('sends blues.v1+xml and the properties relation by default, timeout 0, no parameter', async () => {
    const { log, requests } = applicationLog();
    await log.getObject('Z_LOG');
    assertEqual(requests[0]?.headers, {
      Accept: 'application/vnd.sap.adt.blues.v1+xml',
      'X-sap-adt-relation': PROPERTIES,
    });
    assert.equal(requests[0]?.timeout, 0);
    assertEqual(requests[0]?.params, {});
  });

  it("sends the caller's Accept as given", async () => {
    const { log, requests } = applicationLog();
    await log.getObject('Z_LOG', { accept: 'text/html' });
    assertEqual(requests[0]?.headers, {
      Accept: 'text/html',
      'X-sap-adt-relation': PROPERTIES,
    });
  });

  it('sends each option as its parameter, and no other', async () => {
    const { log, requests } = applicationLog();
    await log.getObject('Z_LOG', {
      corrNr: 'REQ',
      lockHandle: 'LH',
      version: 'inactive',
      accessMode: 'MODIFY',
      action: 'LOCK',
    });
    assertEqual(requests[0]?.params, {
      corrNr: 'REQ',
      lockHandle: 'LH',
      version: 'inactive',
      accessMode: 'MODIFY',
      _action: 'LOCK',
    });
  });

  each(it, [
    ['404', REFUSALS.notFound],
    ['406', REFUSALS.notAcceptable],
    ['the HTML 500 of a 21-character name', REFUSALS.overlongName],
  ])(
    'a %s comes back through analyse with its status and body',
    async (_label, refusal) => {
      const { log, requests } = applicationLog(refusal);
      const answer = await log.getObject('Z_LOG', {
        analyse: analyseException,
      });
      assertLength(requests, 1);
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      const error = answer.getError();
      assert.equal(error.response?.status, refusal.status);
      assert.equal(error.response?.data, refusal.data);
    },
  );
});

describe('ApplicationLog.getSource', () => {
  each(it, NAME_CASES)(
    '%j is addressed as one segment, %s',
    async (name, segment) => {
      const { log, requests } = applicationLog();
      await log.getSource(name);
      assertLength(requests, 1);
      assert.equal(requests[0]?.url, `${OBJECTS}/${segment}/source/main`);
    },
  );

  it('sends application/json and the source relation by default, timeout 0, no parameter', async () => {
    const { log, requests } = applicationLog();
    await log.getSource('Z_LOG');
    assertEqual(requests[0]?.headers, {
      Accept: 'application/json',
      'X-sap-adt-relation': SOURCE,
    });
    assert.equal(requests[0]?.timeout, 0);
    assertEqual(requests[0]?.params, {});
  });

  it("sends the caller's Accept and each option, and no other parameter", async () => {
    const { log, requests } = applicationLog();
    await log.getSource('Z_LOG', {
      accept: 'text/html',
      corrNr: 'REQ',
      lockHandle: 'LH',
      version: 'active',
    });
    assertEqual(requests[0]?.headers, {
      Accept: 'text/html',
      'X-sap-adt-relation': SOURCE,
    });
    assertEqual(requests[0]?.params, {
      corrNr: 'REQ',
      lockHandle: 'LH',
      version: 'active',
    });
  });

  each(it, [
    ['404', REFUSALS.notFound],
    ['406', REFUSALS.notAcceptable],
    ['the HTML 500 of a 21-character name', REFUSALS.overlongName],
  ])(
    'a %s comes back through analyse with its status and body',
    async (_label, refusal) => {
      const { log, requests } = applicationLog(refusal);
      const answer = await log.getSource('Z_LOG', {
        analyse: analyseException,
      });
      assertLength(requests, 1);
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assert.equal(answer.getError().response?.status, refusal.status);
      assert.equal(answer.getError().response?.data, refusal.data);
    },
  );
});

describe('ApplicationLog.validateName', () => {
  it('reads the validation address with the name as a parameter', async () => {
    const { log, requests } = applicationLog();
    await log.validateName('Z_LOG');
    assertLength(requests, 1);
    assert.equal(requests[0]?.url, `${OBJECTS}/validation`);
    assertEqual(requests[0]?.params, { objectName: 'Z_LOG' });
  });
});
