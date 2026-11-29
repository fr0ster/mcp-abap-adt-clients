/**
 * `getUtils().readObjectMetadata('TTYP/DA', …)` asks for the media type the
 * table type's own read asks for. Measured on premise (2026-11-01, read
 * only): `GET /sap/bc/adt/ddic/tabletypes/STRING_TABLE` answers `406` with
 * `tabletypes.v2+xml, tabletypes.v1+xml, blues.v1+xml` — what this read sent
 * before — and `200` with `tabletype.v1+xml`, the Accept of
 * `getTableType().readMetadata()`.
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { AdtClientOnPrem } from '../../../clients/AdtClientVariants';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { noopLogger } from '../../../utils/noopLogger';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { RecordingConnection } from '../../helpers/recordingConnection';

const MEASURED_ACCEPT = 'application/vnd.sap.adt.tabletype.v1+xml';

it('a table type metadata read sends the measured Accept', async () => {
  const connection = new RecordingConnection();

  await new AdtUtils(connection, {
    logger: noopLogger,
    results: utilDocuments,
  }).readObjectMetadata('TTYP/DA', 'STRING_TABLE');

  assertLength(connection.sent, 1);
  assert.equal(
    connection.sent[0]?.url,
    '/sap/bc/adt/ddic/tabletypes/string_table',
  );
  assertEqual(connection.sent[0]?.headers, { Accept: MEASURED_ACCEPT });
});

it("the table type's own read sends the same Accept", async () => {
  const connection = new RecordingConnection();

  await new AdtClientOnPrem(connection, noopLogger)
    .getTableType()
    .readMetadata({ tableTypeName: 'STRING_TABLE' });

  assertEqual(connection.sent[0]?.headers, { Accept: MEASURED_ACCEPT });
});
