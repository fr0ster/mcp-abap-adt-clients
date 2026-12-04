/**
 * `getSqlQuery` sends a line longer than 255 wrapped (mcp-abap-adt#350, #363).
 *
 * The freestyle preview keeps 255 characters of each line and drops the rest
 * (measured), so the member sends `wrapSqlLines` of the caller's statement: a
 * line longer than 255 broken at blanks and after commas, never inside a
 * literal. A line of up to 255 is sent as it is, and every line break goes out
 * as CRLF — the inserted ones and the caller's: SAP_BASIS 751 ends a line only
 * at CRLF (#363). What is
 * asserted is the `data` the connection received, as a string — the request
 * boundary. A statement that fits goes out as given; nothing is refused, so a
 * statement SAP refuses is answered with SAP's refusal after one request.
 * `getTableContents` (`/datapreview/ddic`, which reads a long line whole,
 * measured) sends its statement as given.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import type { SqlLineBreak } from '../../../core/shared/types';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { headersOf } from '../../helpers/adtHeaders';
import { any, assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

const logger = {
  debug: mockFn(),
  info: mockFn(),
  warn: mockFn(),
  error: mockFn(),
};

/** SAP's measured answer to a statement with a `"` inside a literal. */
function sapRefusal(): Error {
  return Object.assign(new Error('Request failed with status code 400'), {
    response: {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      data:
        '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">' +
        '<namespace id="com.sap.adt"/><type id="ExceptionDataPreviewGeneral"/>' +
        '<message lang="EN">Literals across more than one line are not allowed.</message>' +
        '</exc:exception>',
    },
    request: { method: 'POST', url: '/sap/bc/adt/datapreview/freestyle' },
  });
}

function recordingConnection(refuse = false) {
  const sent: IAbapRequestOptions[] = [];
  const connection = {
    setSessionType: mockFn(),
    makeAdtRequest: mockFn(async (request: IAbapRequestOptions) => {
      sent.push(request);
      if (refuse) throw sapRefusal();
      return { status: 200, statusText: 'OK', data: '', headers: {} };
    }),
  } as unknown as IAbapConnection;
  const utils = new AdtUtils(connection, { logger, results: utilDocuments });
  return { utils, sent };
}

async function sentFor(
  statement: string,
  lineBreak?: SqlLineBreak,
): Promise<IAbapRequestOptions> {
  const { utils, sent } = recordingConnection();
  await utils.getSqlQuery(
    { sql_query: statement, row_number: 5, lineBreak },
    { headers: headersOf(utils, 'getSqlQuery') },
  );
  assertLength(sent, 1);
  const request = sent[0];
  if (request === undefined) throw new Error('no request was sent');
  return request;
}

const ITEMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => c.repeat(30));

/** The issue's statement: one line of 299 characters, `'GGG…'` at 245–276. */
const ISSUE = `SELECT devclass FROM tdevc WHERE devclass IN (${ITEMS.map((i) => `'${i}'`).join(',')},'Z_FLIGHT_ADDITIONAL')`;

/** `IN (…)` closed at 255, then a condition SAP drops when it is past 255. */
function tailPast255(): string {
  let statement = "SELECT devclass FROM tdevc WHERE devclass IN ('$TMP'";
  while (255 - statement.length - 2 > 34) statement += `,'${'A'.repeat(30)}'`;
  statement += `,'${'Z'.repeat(255 - statement.length - 4)}')`;
  return `${statement} AND devclass = 'NOPE'`;
}

describe('getSqlQuery sends a line longer than 255 wrapped', () => {
  it("sends #363's statement of 77 as given", async () => {
    const statement =
      "SELECT TABNAME, TABCLASS FROM DD02L WHERE TABNAME = 'MARA' AND AS4LOCAL = 'A'";
    assertLength(statement, 77);
    const request = await sentFor(statement);
    assert.equal(request.data, statement);
  });

  it("sends #350's statement wrapped, each item whole", async () => {
    assertLength(ISSUE, 299);
    assert.equal(ISSUE.indexOf(`'${ITEMS[6]}'`), 244);
    const request = await sentFor(ISSUE);
    assert.equal(
      request.data,
      [
        `SELECT devclass FROM tdevc WHERE devclass IN (${ITEMS.slice(0, 6)
          .map((item) => `'${item}'`)
          .join(',')},`,
        `'${ITEMS[6]}','Z_FLIGHT_ADDITIONAL')`,
      ].join('\r\n'),
    );
  });

  it('sends the condition past 255 on a line of its own', async () => {
    const statement = tailPast255();
    assert.equal(statement.indexOf(' AND '), 255);
    const request = await sentFor(statement);
    assert.equal(
      request.data,
      [statement.slice(0, 255), "AND devclass = 'NOPE'"].join('\r\n'),
    );
  });

  each(it, [
    ["'", 30],
    ['`', 30],
  ])(
    'sends a %s literal of %i0 characters byte-identical, alone on its line',
    async (delimiter, count) => {
      const literal = `${delimiter}${'LLLLLLLL, '.repeat(count)}${delimiter}`;
      const request = await sentFor(
        `SELECT devclass FROM tdevc WHERE devclass IN ('$TMP', ${literal}, 'X')`,
      );
      assert.equal(
        request.data,
        [
          "SELECT devclass FROM tdevc WHERE devclass IN ('$TMP',",
          `${literal},`,
          "'X')",
        ].join('\r\n'),
      );
    },
  );

  it('sends a statement with a " inside a literal, and answers SAP\'s refusal after one request', async () => {
    const statement = `SELECT devclass FROM tdevc WHERE devclass = 'A"B, ${'word, '.repeat(45)}' OR devclass = '$TMP'`;
    const { utils, sent } = recordingConnection(true);
    const answer = await utils.getSqlQuery(
      { sql_query: statement, row_number: 5 },
      { headers: headersOf(utils, 'getSqlQuery') },
    );
    assertLength(sent, 1);
    assert.equal(
      sent[0]?.data,
      [
        'SELECT devclass FROM tdevc WHERE devclass =',
        `'A"B, ${'word, '.repeat(45)}'`,
        "OR devclass = '$TMP'",
      ].join('\r\n'),
    );
    assert.equal(answer.ok, false);
    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().response?.status, 400);
  });

  it("sends the caller's LF lines as CRLF", async () => {
    const request = await sentFor(
      "SELECT devclass\nFROM tdevc\nWHERE devclass = '$TMP'",
    );
    assert.equal(
      request.data,
      "SELECT devclass\r\nFROM tdevc\r\nWHERE devclass = '$TMP'",
    );
  });

  it("sends every line break as LF with lineBreak 'lf'", async () => {
    const request = await sentFor(
      `SELECT devclass\r\nFROM tdevc\r\n${tailPast255()}`,
      'lf',
    );
    assert.equal(
      request.data,
      [
        'SELECT devclass',
        'FROM tdevc',
        tailPast255().slice(0, 255),
        "AND devclass = 'NOPE'",
      ].join('\n'),
    );
  });

  it("sends with lineBreak 'crlf' what it sends without one", async () => {
    const statement = `SELECT devclass\nFROM tdevc\n${tailPast255()}`;
    const given = await sentFor(statement, 'crlf');
    const notGiven = await sentFor(statement);
    assert.equal(given.data, notGiven.data);
    assert.equal(
      notGiven.data,
      [
        'SELECT devclass',
        'FROM tdevc',
        tailPast255().slice(0, 255),
        "AND devclass = 'NOPE'",
      ].join('\r\n'),
    );
  });

  it('sends a statement that fits as given', async () => {
    const statement = 'SELECT * FROM T000';
    const request = await sentFor(statement);
    assert.equal(request.data, statement);
  });

  it('keeps the request otherwise as it was', async () => {
    const request = await sentFor(ISSUE);
    assert.equal(request.url, '/sap/bc/adt/datapreview/freestyle?rowNumber=5');
    assert.equal(request.method, 'POST');
    assert.equal(request.timeout, 0);
    assertEqual(request.headers, {
      Accept: any(String),
      'Content-Type': any(String),
    });
  });

  it('getTableContents sends a long statement as given', async () => {
    const { utils, sent } = recordingConnection();
    const statement = tailPast255().split('devclass').join('TDEVC~DEVCLASS');
    await utils.getTableContents(
      { table_name: 'TDEVC', sql_query: statement },
      { headers: headersOf(utils, 'getTableContents') },
    );
    assertLength(sent, 1);
    assert.equal(sent[0]?.data, statement);
  });
});
