/**
 * `getUtils().getTypeStructure()` is one request: `POST
 * /sap/bc/adt/repository/typestructure`, no body, with the type list's own
 * Accept — the exchange recorded on S/4HANA 2025, ABAP cloud and SAP_BASIS
 * 7.40 SP04. It answers the document as it came, and sends the caller's
 * headers, like its siblings.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { noopLogger } from '../../../utils/noopLogger';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertEqual,
  assertLength,
  assertNotCalled,
} from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';

interface Sent {
  url: string;
  method: string;
  data?: unknown;
  headers?: Record<string, string>;
  params?: unknown;
}

function recording(body = '<asx:abap/>') {
  const sent: Sent[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: Sent) => {
      sent.push(request);
      return { status: 200, statusText: 'OK', data: body, headers: {} };
    }),
  } as unknown as IAbapConnection;
  return { connection, sent };
}

describe('getUtils().getTypeStructure()', () => {
  it('POSTs typestructure with no body and the type list Accept', async () => {
    const { connection, sent } = recording();
    const utils = new AdtUtils(connection, {
      logger: noopLogger,
      results: utilDocuments,
    });
    const answer = await utils.getTypeStructure({
      headers: headersOf(utils, 'getTypeStructure'),
    });

    assertLength(sent, 1);
    const [request] = sent;
    assert.equal(request?.method, 'POST');
    assert.equal(request?.url, '/sap/bc/adt/repository/typestructure');
    assert.equal(request?.data, undefined);
    assert.equal(request?.params, undefined);
    assertEqual(request?.headers, {
      Accept:
        'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.RepositoryTypeList',
      'Content-Type': 'application/xml',
    });
    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected the document');
    assert.equal(answer.getResult().value, '<asx:abap/>');
  });

  it("sends the caller's headers as given", async () => {
    const { connection, sent } = recording();
    await new AdtUtils(connection, {
      logger: noopLogger,
      results: utilDocuments,
    }).getTypeStructure({
      headers: { accept: 'application/xml', contentType: 'text/plain' },
    });
    assertEqual(sent[0]?.headers, {
      Accept: 'application/xml',
      'Content-Type': 'text/plain',
    });
  });

  it('touches no session type', async () => {
    const { connection } = recording();
    const utils = new AdtUtils(connection, {
      logger: noopLogger,
      results: utilDocuments,
    });
    await utils.getTypeStructure({
      headers: headersOf(utils, 'getTypeStructure'),
    });
    assertNotCalled(connection.setSessionType);
  });
});
