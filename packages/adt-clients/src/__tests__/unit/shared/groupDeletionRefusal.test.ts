/**
 * A deletion that did not delete is a failure — when the caller's `analyse`
 * says so; a check that says "no" is an answer.
 *
 * Both endpoints answer **200** with the same document shape, and the difference
 * is what was asked. `deleteObjectsGroup` used to read `del:isDeleted` itself and
 * throw; it answers the document as it came now, and `analyseDeletion` from
 * `@mcp-abap-adt/adt-strategies` — which reads every object and every message —
 * is what turns it into a failure. `checkDeletionGroup` asked a question and got
 * its answer — `isDeletable="false"` with a reason is what a caller runs the
 * check *for*.
 *
 * The document below is verbatim from the ABAP Cloud system, 2026-09-03, for a package
 * with two objects in it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseDeletion } from '@mcp-abap-adt/adt-strategies';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import type { IAdtGroupReference } from '../../../core/shared/codeSets';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { headersOf } from '../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';

/** What ADT answers when the objects were not deleted. */
const NOT_DELETED =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">' +
  '<del:object del:isDeleted="false" adtcore:name="ZADT_BLD_PKG03" ' +
  'xmlns:adtcore="http://www.sap.com/adt/core">' +
  '<del:message del:type="E"><del:text>Package contains 2 objects</del:text></del:message>' +
  '</del:object></del:deletionResult>';

const DELETED =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">' +
  '<del:object del:isDeleted="true" adtcore:name="ZGONE" ' +
  'xmlns:adtcore="http://www.sap.com/adt/core"/>' +
  '</del:deletionResult>';

/** The check endpoint's own shape, answering the question it was asked. */
const NOT_DELETABLE =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">' +
  '<del:object del:isDeletable="false" adtcore:name="ZADT_BLD_PKG03" ' +
  'xmlns:adtcore="http://www.sap.com/adt/core">' +
  '<del:message del:type="E"><del:text>Package contains 2 objects</del:text></del:message>' +
  '</del:object></del:checkResponse>';

const logger = {
  log: mockFn(),
  info: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const answering = (data: string): IAbapConnection =>
  ({
    setSessionType: mockFn(),
    isConnected: () => true,
    makeAdtRequest: mockFn(async () => ({
      status: 200,
      statusText: 'OK',
      data,
      headers: {},
    })),
  }) as unknown as IAbapConnection;

const ONE_PACKAGE: IAdtGroupReference<'DEVC/K'>[] = [
  { name: 'ZADT_BLD_PKG03', type: 'DEVC/K' },
];

describe('deleteObjectsGroup', () => {
  it('answers the document as it came when no analyse is given', async () => {
    const utils = new AdtUtils(answering(NOT_DELETED), {
      logger,
      results: utilDocuments,
    });

    const response = await utils.deleteObjectsGroup(ONE_PACKAGE, undefined, {
      headers: headersOf(utils, 'deleteObjectsGroup'),
    });

    // The library reads no verdict into a 200: the document is the answer, and
    // `isDeleted="false"` is in it for whoever reads it.
    assert.equal(response.ok, true);
    if (!response.ok) throw new Error('expected the document');
    assertContains(response.getResult().value, 'isDeleted="false"');
  });

  it('answers a failure through analyseDeletion when the objects were not deleted', async () => {
    const utils = new AdtUtils(answering(NOT_DELETED), {
      logger,
      results: utilDocuments,
    });

    const response = await utils.deleteObjectsGroup(ONE_PACKAGE, undefined, {
      headers: headersOf(utils, 'deleteObjectsGroup'),
      analyse: analyseDeletion,
    });

    assert.equal(response.ok, false);
    if (response.ok) throw new Error('expected a failure');

    const failure = response.getError();
    if (!('messages' in failure))
      throw new Error('expected the deletion failure');
    assert.equal(failure.origin, 'refusal');
    // The name of what refused, and the server's own sentence in the messages.
    assertContains(failure.message, 'ZADT_BLD_PKG03');
    assertContains(
      failure.messages.map((m) => m.text).join(' '),
      'Package contains 2 objects',
    );
    // The answer it came on stays attached.
    assert.equal(failure.response?.data, NOT_DELETED);
  });

  it('answers a result when they were', async () => {
    const utils = new AdtUtils(answering(DELETED), {
      logger,
      results: utilDocuments,
    });

    const response = await utils.deleteObjectsGroup(
      [{ name: 'ZGONE', type: 'CLAS/OC' }],
      undefined,
      {
        headers: headersOf(utils, 'deleteObjectsGroup'),
        analyse: analyseDeletion,
      },
    );

    assert.equal(response.ok, true);
  });
});

describe('checkDeletionGroup', () => {
  it('answers a result when the objects cannot be deleted', async () => {
    const utils = new AdtUtils(answering(NOT_DELETABLE), {
      logger,
      results: utilDocuments,
    });

    const response = await utils.checkDeletionGroup(ONE_PACKAGE, {
      headers: headersOf(utils, 'checkDeletionGroup'),
    });

    // The distinction this file exists for. "No, because it contains 2 objects"
    // is what a caller runs the check to find out; making it a failure would put
    // the answer they wanted on the error path.
    assert.equal(response.ok, true, 'expected a result');
    assertContains(response.getResult().value, 'isDeletable="false"');
  });
});

describe('the package URI the group operations ask about', () => {
  it('is /packages/, not the type code', async () => {
    const sent: string[] = [];
    const connection = {
      setSessionType: mockFn(),
      isConnected: () => true,
      makeAdtRequest: mockFn(async (request: { data?: unknown }) => {
        sent.push(String(request.data ?? ''));
        return { status: 200, statusText: 'OK', data: DELETED, headers: {} };
      }),
    } as unknown as IAbapConnection;

    await new AdtUtils(connection, {
      logger,
      results: utilDocuments,
    }).checkDeletionGroup(ONE_PACKAGE, {
      headers: headersOf(
        new AdtUtils(connection, { logger, results: utilDocuments }),
        'checkDeletionGroup',
      ),
    });

    // `DEVC/K` fell through 40 mapped types to a fallback that lowercases the
    // type code, producing `/sap/bc/adt/devc/k/…`. ADT answers that address with
    // "No URI-Mapping defined for URI" — inside a 200, where nothing was reading
    // it.
    assertContains(sent[0], '/sap/bc/adt/packages/zadt_bld_pkg03');
    assertNotContains(sent[0], '/devc/k/');
  });
});
