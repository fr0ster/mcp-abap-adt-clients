/**
 * `getObjectProperties` is one GET to the information system's
 * object-properties endpoint, with the object's uri encoded into the query and
 * the measured result type as `Accept`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { assertContains, assertLength } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

interface ISentRequest {
  url: string;
  method: string;
  headers?: Record<string, string>;
}

const recording = () => {
  const requests: ISentRequest[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: ISentRequest) => {
      requests.push(request);
      return {
        status: 200,
        statusText: 'OK',
        data: '<opr:objectProperties/>',
        headers: {},
      };
    }),
  } as unknown as IAbapConnection;
  return { connection, requests };
};

const SE38 = '/sap/bc/adt/vit/wb/object_type/trant/object_name/SE38';

describe('AdtUtils.getObjectProperties', () => {
  it('sends one GET with the uri encoded and the measured Accept', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });

    const answer = await utils.getObjectProperties(SE38);

    assertLength(requests, 1);
    const [request] = requests;
    assert.equal(request.method, 'GET');
    assert.equal(
      request.url,
      `/sap/bc/adt/repository/informationsystem/objectproperties/values?uri=${encodeURIComponent(SE38)}`,
    );
    assertContains(
      request.url,
      '?uri=%2Fsap%2Fbc%2Fadt%2Fvit%2Fwb%2Fobject_type%2Ftrant%2Fobject_name%2FSE38',
    );
    assert.equal(
      request.headers?.Accept,
      'application/vnd.sap.adt.repository.objproperties.result.v1+xml',
    );
    assert.equal(answer.ok, true);
    if (answer.ok) {
      assert.equal(answer.getResult().value, '<opr:objectProperties/>');
    }
  });

  it('encodes characters a uri query would otherwise split on', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtils(connection, { logger, results: utilDocuments });

    await utils.getObjectProperties('/sap/bc/adt/x?a=1&b=/c d');

    assert.equal(
      requests[0].url,
      '/sap/bc/adt/repository/informationsystem/objectproperties/values?uri=%2Fsap%2Fbc%2Fadt%2Fx%3Fa%3D1%26b%3D%2Fc%20d',
    );
  });
});
