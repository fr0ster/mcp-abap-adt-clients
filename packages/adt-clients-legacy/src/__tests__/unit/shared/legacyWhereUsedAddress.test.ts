/**
 * The utils members 7.40 does not serve answer a refusal, not a connection
 * failure, and ask nothing. The recording connection is the root package's
 * `whereUsedAddress.test.ts`'s.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { utilDocuments } from '@mcp-abap-adt/adt-clients';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { headersOf } from '../../../../../adt-clients/src/__tests__/helpers/adtHeaders';
import { assertEqual } from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { mockFn } from '../../../../../adt-clients/src/__tests__/helpers/mockFn';
import { AdtUtilsLegacy } from '../../../core/shared/AdtUtilsLegacy';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const recording = () => {
  const urls: string[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: { url: string }) => {
      urls.push(request.url);
      return { status: 200, statusText: 'OK', data: '<r/>', headers: {} };
    }),
  } as unknown as IAbapConnection;
  return { connection, urls };
};

describe('AdtUtilsLegacy refusals', () => {
  it('answer an unsupported operation, not a connection failure, and ask nothing', async () => {
    const { connection, urls } = recording();
    const utils = new AdtUtilsLegacy(connection, {
      logger,
      results: utilDocuments,
    });

    for (const answer of [
      await utils.getSqlQuery(
        { sql_query: 'SELECT * FROM T000' },
        { headers: headersOf(utils, 'getSqlQuery') },
      ),
      await utils.getTableColumns('T000'),
      await utils.getTableContents({ table_name: 'T000' } as never, {
        headers: headersOf(utils, 'getTableContents'),
      }),
    ]) {
      assert.equal(answer.ok, false);
      if (answer.ok) continue;
      assert.equal(answer.getError().origin, 'refusal');
      assert.equal(
        answer.getError().code,
        AdtObjectErrorCodes.UNSUPPORTED_OPERATION,
      );
    }
    assertEqual(urls, []);
  });
});
