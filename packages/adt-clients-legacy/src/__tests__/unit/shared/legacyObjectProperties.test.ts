/**
 * `getObjectProperties` on 7.40: the legacy class refuses it without a
 * request — legacy discovery does not list the endpoint. The recording
 * connection is the root package's `objectProperties.test.ts`'s.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { utilDocuments } from '@mcp-abap-adt/adt-clients';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import {
  assertContains,
  assertEqual,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { mockFn } from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { AdtUtilsLegacy } from '../../../core/shared/AdtUtilsLegacy';

interface ISentRequest {
  url: string;
  method: string;
  headers?: Record<string, string>;
}

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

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

describe('AdtUtilsLegacy.getObjectProperties', () => {
  it('answers an unsupported operation and asks nothing', async () => {
    const { connection, requests } = recording();
    const utils = new AdtUtilsLegacy(connection, {
      logger,
      results: utilDocuments,
    });

    const answer = await utils.getObjectProperties(SE38);

    assert.equal(answer.ok, false);
    if (!answer.ok) {
      assert.equal(answer.getError().origin, 'refusal');
      assert.equal(
        answer.getError().code,
        AdtObjectErrorCodes.UNSUPPORTED_OPERATION,
      );
      assertContains(
        answer.getError().message,
        '/sap/bc/adt/repository/informationsystem/objectproperties/values',
      );
    }
    assertEqual(requests, []);
  });
});
