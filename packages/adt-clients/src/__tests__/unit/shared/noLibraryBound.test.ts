/**
 * The library picks no bound of its own (fr0ster/mcp-abap-adt#391): a bound
 * the caller gives goes out as given, `0` included; none given, none is sent,
 * and SAP's own applies. Measured on the BTP ABAP environment (2026-11-27):
 *
 * - `/datapreview/freestyle` without `rowNumber` answered 100 records of
 *   selections of 163, 249, 1716 and 8466; `rowNumber=0` was refused `400`
 *   ("If UP TO or OFFSET is used, "0" cannot be specified …");
 * - quickSearch without `maxResults` answered 200 hits of 8886, and
 *   `maxResults=0` answered 200 as well;
 * - the object types list without `maxItemCount` answered 100 of 375, and
 *   `maxItemCount=0` 100 as well; 999 and 100000 answered all 375.
 *
 * What is asserted is the URL the connection received — the request boundary.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { headersOf } from '../../helpers/adtHeaders';
import { assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

const logger = {
  debug: mockFn(),
  info: mockFn(),
  warn: mockFn(),
  error: mockFn(),
};

function recording() {
  const sent: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: IAbapRequestOptions) => {
      sent.push(request);
      return { status: 200, statusText: 'OK', data: '', headers: {} };
    }),
  } as unknown as IAbapConnection;
  const utils = new AdtUtils(connection, { logger, results: utilDocuments });
  return { utils, sent };
}

function onlyUrl(sent: IAbapRequestOptions[]): string {
  assertLength(sent, 1);
  const request = sent[0];
  if (request === undefined) throw new Error('no request was sent');
  return String(request.url);
}

describe('getSqlQuery sends the row bound as given, and none when none is given', () => {
  it('without row_number the URL carries no rowNumber', async () => {
    const { utils, sent } = recording();
    await utils.getSqlQuery(
      { sql_query: 'SELECT * FROM T' },
      { headers: headersOf(utils, 'getSqlQuery') },
    );
    assert.equal(onlyUrl(sent), '/sap/bc/adt/datapreview/freestyle');
  });

  each(it, [0, 5, 2147483646])(
    'row_number %p goes out as given',
    async (given) => {
      const { utils, sent } = recording();
      await utils.getSqlQuery(
        { sql_query: 'SELECT * FROM T', row_number: given },
        { headers: headersOf(utils, 'getSqlQuery') },
      );
      assert.equal(
        onlyUrl(sent),
        `/sap/bc/adt/datapreview/freestyle?rowNumber=${given}`,
      );
    },
  );
});

describe('search sends maxResults as given, and none when none is given', () => {
  it('without maxResults the URL carries none', async () => {
    const { utils, sent } = recording();
    await utils.search({ query: 'Z*' });
    const url = onlyUrl(sent);
    assert.equal(
      url,
      '/sap/bc/adt/repository/informationsystem/search?operation=quickSearch&query=Z*',
    );
  });

  each(it, [0, 7])('maxResults %p goes out as given', async (given) => {
    const { utils, sent } = recording();
    await utils.search({ query: 'Z*', maxResults: given });
    assert.equal(
      onlyUrl(sent),
      `/sap/bc/adt/repository/informationsystem/search?operation=quickSearch&query=Z*&maxResults=${given}`,
    );
  });
});

describe('getAllTypes sends maxItemCount as given, and none when none is given', () => {
  it('without maxItemCount the URL carries none', async () => {
    const { utils, sent } = recording();
    await utils.getAllTypes();
    assert.equal(
      onlyUrl(sent),
      '/sap/bc/adt/repository/informationsystem/objecttypes?name=*&data=usedByProvider',
    );
  });

  each(it, [0, 7])('maxItemCount %p goes out as given', async (given) => {
    const { utils, sent } = recording();
    await utils.getAllTypes(given);
    assert.equal(
      onlyUrl(sent),
      `/sap/bc/adt/repository/informationsystem/objecttypes?maxItemCount=${given}&name=*&data=usedByProvider`,
    );
  });
});

// `/datapreview/ddic` without `rowNumber` answered 101 records (SAP's 100 and
// one more), and ignored `0` (BTP ABAP environment, 2026-11-27).
describe('getTableContents sends max_rows as given, and none when none is given', () => {
  it('without max_rows the URL carries no rowNumber', async () => {
    const { utils, sent } = recording();
    await utils.getTableContents(
      { table_name: 't', sql_query: 'SELECT * FROM T' },
      { headers: headersOf(utils, 'getTableContents') },
    );
    assert.equal(
      onlyUrl(sent),
      '/sap/bc/adt/datapreview/ddic?ddicEntityName=T',
    );
  });

  each(it, [0, 5])('max_rows %p goes out as given', async (given) => {
    const { utils, sent } = recording();
    await utils.getTableContents(
      { table_name: 't', sql_query: 'SELECT * FROM T', max_rows: given },
      { headers: headersOf(utils, 'getTableContents') },
    );
    assert.equal(
      onlyUrl(sent),
      `/sap/bc/adt/datapreview/ddic?rowNumber=${given}&ddicEntityName=T`,
    );
  });
});
