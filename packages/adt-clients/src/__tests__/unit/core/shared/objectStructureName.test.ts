/**
 * `getObjectStructure` encodes the object's name once. Encoded twice, the
 * slash of a namespaced name reached SAP as `%2F`, a name no object has, and
 * SAP answered 200 with an empty structure (measured on premise, 2026-12-30:
 * a function group of four sources read as having none).
 */

import { describe, it } from 'node:test';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { assertEqual } from '../../../helpers/assertions';
import { RecordingConnection } from '../../../helpers/recordingConnection';
import { createLibraryLogger } from '../../../helpers/testLogger';

describe('getObjectStructure: the name in the request', () => {
  for (const [name, sent] of [
    ['/ABC/GROUP', '%2FABC%2FGROUP'],
    ['ZGROUP', 'ZGROUP'],
  ] as const) {
    it(`${name} is sent as ${sent}`, async () => {
      const connection = new RecordingConnection();
      const client = new AdtClientOnPrem(connection, createLibraryLogger());
      await client.getUtils().getObjectStructure('FUGR/F', name);
      assertEqual(
        connection.sent.map(({ url }) => url),
        [
          `/sap/bc/adt/repository/objectstructure?objecttype=FUGR%2FF&objectname=${sent}`,
        ],
      );
    });
  }
});
