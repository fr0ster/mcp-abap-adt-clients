/**
 * The generic ABAP Unit runner on 7.40: no `/abapunit/runs`, so an object
 * target and a package target are refused without a request, and so are the
 * poll and the result; the URI run goes to `/abapunit/testruns`, as on a
 * modern system.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AbapUnitTestRunner,
  abapUnitTestRunnerDocuments,
} from '@mcp-abap-adt/adt-clients';
import { AdtObjectErrorCodes } from '@mcp-abap-adt/interfaces-adt';
import {
  assertContains,
  assertEqual,
  assertInstanceOf,
  assertLength,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectFailure } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import { RecordingConnection } from '../../../../../adt-clients/src/__tests__/helpers/recordingConnection';
import { AdtExecutorLegacy } from '../../../clients/AdtExecutorLegacy';
import { AbapUnitTestRunnerLegacy } from '../../../executors/abapUnit/AbapUnitTestRunnerLegacy';

const HEADERS = { accept: 'application/xml', contentType: 'application/xml' };

describe('AbapUnitTestRunnerLegacy', () => {
  it('refuses an object target without a request', async () => {
    const connection = new RecordingConnection();
    const runner = new AbapUnitTestRunnerLegacy(connection, {
      results: abapUnitTestRunnerDocuments,
    });

    const refusal = expectFailure(
      // @ts-expect-error -- 7.40 has no /abapunit/runs; the refusal is for a caller outside the type system
      await runner.run({ kind: 'object', name: 'ZCL_TESTED', type: 'CLAS/OC' }),
      'object target',
    );

    assert.equal(refusal.origin, 'refusal');
    assert.equal(refusal.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    assertContains(refusal.message, 'no /sap/bc/adt/abapunit/runs');
    assertEqual(connection.sent, []);
  });

  it('refuses a package target without a request', async () => {
    const connection = new RecordingConnection();
    const runner = new AbapUnitTestRunnerLegacy(connection, {
      results: abapUnitTestRunnerDocuments,
    });

    const refusal = expectFailure(
      // @ts-expect-error -- 7.40 has no /abapunit/runs; the refusal is for a caller outside the type system
      await runner.run({
        kind: 'package',
        name: '$ZAC_PKG',
        includeSubpackages: true,
      }),
      'package target',
    );

    assert.equal(refusal.code, AdtObjectErrorCodes.UNSUPPORTED_OPERATION);
    assertContains(refusal.message, 'no /sap/bc/adt/abapunit/runs');
    assertEqual(connection.sent, []);
  });

  it('refuses to poll or fetch without a request', async () => {
    const connection = new RecordingConnection();
    const runner = new AbapUnitTestRunnerLegacy(connection, {
      results: abapUnitTestRunnerDocuments,
    });

    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    const status = expectFailure(await runner.getStatus(), 'status');
    // @ts-expect-error -- 7.40 does not serve this operation; the refusal is for a caller outside the type system
    const result = expectFailure(await runner.getResult(), 'result');

    assertContains(status.message, 'no run to poll');
    assertContains(result.message, 'no result to fetch');
    assertEqual(connection.sent, []);
  });

  it('keeps the URI run on /testruns: the modern request, byte for byte', async () => {
    const legacy = new RecordingConnection();
    const modern = new RecordingConnection();
    const uris = ['/sap/bc/adt/oo/classes/zcl_tested'] as const;

    await new AbapUnitTestRunnerLegacy(legacy, {
      results: abapUnitTestRunnerDocuments,
    }).runSync(uris, {
      headers: HEADERS,
    });
    await new AbapUnitTestRunner(modern, {
      results: abapUnitTestRunnerDocuments,
    }).runSync(uris, { headers: HEADERS });

    assertLength(legacy.sent, 1);
    assert.equal(legacy.sent[0]?.url, '/sap/bc/adt/abapunit/testruns');
    assertEqual(legacy.sent[0]?.headers, {
      Accept: 'application/xml',
      'Content-Type': 'application/xml',
    });
    assertEqual(legacy.sent, modern.sent);
  });

  it('is what AdtExecutorLegacy hands out', () => {
    assertInstanceOf(
      new AdtExecutorLegacy(new RecordingConnection()).getAbapUnitTestRunner(),
      AbapUnitTestRunnerLegacy,
    );
  });
});
