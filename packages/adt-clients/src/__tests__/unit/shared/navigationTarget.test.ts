/**
 * Where a reference leads: one `POST /sap/bc/adt/navigation/target` with the
 * reference as the `uri` query value, no body. Measured on premise and on the
 * ABAP cloud (2026-11-28): an outline's name fragment
 * (`…/source/main#type=PROG%2FPU;name=…`) answers `200` with an
 * `adtcore:objectReference` whose `uri` ends `#start=line,column`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAdtNavigationTargetReadable,
  IAdtObjectOutlineReadable,
} from '@mcp-abap-adt/interfaces-adt';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { noopLogger } from '../../../utils/noopLogger';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { RecordingConnection } from '../../helpers/recordingConnection';

const FRAGMENT =
  '/sap/bc/adt/programs/programs/zprog/source/main#type=PROG%2FPU;name=SOME%20FORM';

function utils(connection: RecordingConnection): AdtUtils {
  return new AdtUtils(connection, {
    logger: noopLogger,
    results: utilDocuments,
  });
}

describe('getNavigationTarget', () => {
  it('sends one POST with the reference as the uri value, encoded once, and no body', async () => {
    const connection = new RecordingConnection();
    await utils(connection).getNavigationTarget(FRAGMENT);
    assertLength(connection.sent, 1);
    const [request] = connection.sent;
    assert.equal(request?.method, 'POST');
    const url = new URL(request?.url ?? '', 'http://adt.invalid');
    assert.equal(url.pathname, '/sap/bc/adt/navigation/target');
    // Decoded once, the query gives back the reference exactly as it came.
    assertEqual([...url.searchParams.entries()], [['uri', FRAGMENT]]);
    assert.equal(request?.data, undefined);
    assert.equal(request?.timeout, 0);
  });

  each(it, [
    [
      { filter: 'f' },
      [
        ['uri', FRAGMENT],
        ['filter', 'f'],
      ],
    ],
    [
      { fullname: 'n' },
      [
        ['uri', FRAGMENT],
        ['fullname', 'n'],
      ],
    ],
    [
      { filter: 'f', fullname: 'n' },
      [
        ['uri', FRAGMENT],
        ['filter', 'f'],
        ['fullname', 'n'],
      ],
    ],
  ])(
    'adds the template parameter %o and nothing else',
    async (options, query) => {
      const connection = new RecordingConnection();
      await utils(connection).getNavigationTarget(FRAGMENT, options);
      const url = new URL(connection.sent[0]?.url ?? '', 'http://adt.invalid');
      assertEqual([...url.searchParams.entries()], query);
    },
  );

  it('sends application/xml by default, the caller’s Accept when given', async () => {
    const byDefault = new RecordingConnection();
    await utils(byDefault).getNavigationTarget(FRAGMENT);
    assert.equal(byDefault.sent[0]?.headers?.Accept, 'application/xml');

    const given = new RecordingConnection();
    await utils(given).getNavigationTarget(FRAGMENT, {
      accept: 'application/vnd.sap.adt.objectreferences+xml',
    });
    assert.equal(
      given.sent[0]?.headers?.Accept,
      'application/vnd.sap.adt.objectreferences+xml',
    );
  });

  it('answers the document as it came, through the caller’s analyse', async () => {
    const connection = new RecordingConnection();
    const seen: number[] = [];
    const answer = await utils(connection).getNavigationTarget(FRAGMENT, {
      analyse: (verdict, wire) => {
        seen.push(wire?.status ?? 0);
        return verdict;
      },
    });
    assertEqual(seen, [200]);
    assert.equal(answer.ok, true);
    assert.equal(answer.ok && answer.getResult().value, '');
  });
});

describe('getNavigationTarget with the source as its body', () => {
  /** A recording connection that also keeps every session switch. */
  class SwitchRecorder extends RecordingConnection {
    readonly switches: string[] = [];
    override setSessionType(type?: 'stateful' | 'stateless'): void {
      this.switches.push(type ?? '');
    }
  }

  it('sends no body and no Content-Type without source', async () => {
    const connection = new SwitchRecorder();
    await utils(connection).getNavigationTarget(FRAGMENT, { filter: 'f' });
    const [request] = connection.sent;
    expect(request?.data).toBeUndefined();
    expect(Object.keys(request?.headers ?? {})).toEqual(['Accept']);
  });

  it.each([
    ['an empty text', ''],
    ['CRLF lines', 'REPORT z.\r\nWRITE 1.\r\n'],
    ['non-ASCII text', "WRITE 'Größe – ÄÖÜ'.\n"],
  ])(
    'sends %s exactly as the text/plain body, one stateless request',
    async (_name, source) => {
      const connection = new SwitchRecorder();
      await utils(connection).getNavigationTarget(FRAGMENT, { source });
      expect(connection.sent).toHaveLength(1);
      const [request] = connection.sent;
      expect(request?.method).toBe('POST');
      expect(request?.data).toBe(source);
      expect(request?.headers).toEqual({
        Accept: 'application/xml',
        'Content-Type': 'text/plain; charset=utf-8',
      });
      const url = new URL(request?.url ?? '', 'http://adt.invalid');
      expect([...url.searchParams.entries()]).toEqual([['uri', FRAGMENT]]);
      expect(connection.switches).toEqual([]);
    },
  );
});

describe('the outline and navigation atoms', () => {
  it('AdtUtils is each atom of interfaces-adt, typed by its slot', () => {
    const connection = new RecordingConnection();
    const shipped = utils(connection);
    // Compile-time conformance: a consumer composing its contract from the
    // atoms alone takes the class as it is.
    const outline: IAdtObjectOutlineReadable<string> = shipped;
    const navigation: IAdtNavigationTargetReadable<string> = shipped;
    assert.equal(outline, navigation);
  });

  it('reads the answer through the navigationTarget slot it was given', async () => {
    const connection = new RecordingConnection();
    const read = new AdtUtils(connection, {
      logger: noopLogger,
      results: { ...utilDocuments, navigationTarget: () => 'read' as const },
    });
    const answer = await read.getNavigationTarget(FRAGMENT);
    assert.equal(answer.ok && answer.getResult().value, 'read');
  });

  it('reads the answer through the objectOutline slot it was given', async () => {
    const connection = new RecordingConnection();
    const read = new AdtUtils(connection, {
      logger: noopLogger,
      results: { ...utilDocuments, objectOutline: () => 'outline' as const },
    });
    const answer = await read.getObjectOutline('CLAS/OC', 'ZCL_X');
    assert.equal(answer.ok && answer.getResult().value, 'outline');
  });
});
