/**
 * Transports on SAP_BASIS 7.40 SP04 over RFC (spec §7, §11.2).
 *
 * Measured: `GET /sap/bc/cts/transportrequests` answers `200` with the user's
 * list (a `tm:root` document). The legacy `list` and `readMetadata` send that
 * GET and nothing else; each is asserted on the recorder and on its answer.
 * How a populated list reads is not measured (spec §12), so the content is not
 * judged here.
 *
 * Nothing is created. Runs on a legacy configuration over RFC with case
 * `legacy_740/legacy_transports` enabled:
 * npm run test:detached -- integration/legacy/LegacyTransports
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import { assertEqual } from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectResult } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import {
  after,
  before,
} from '../../../../../adt-clients/src/__tests__/helpers/liveHooks';
import { analyseException } from '../../../../../adt-clients/src/__tests__/helpers/readings';
import {
  closeLegacySession,
  type LegacySession,
  lineOf,
  openLegacySession,
  sentSince,
  withLegacyCase,
} from '../../helpers/legacyLive';
import { describeLegacyRfc } from '../../helpers/legacyRfc';

const LIST = 'GET /sap/bc/cts/transportrequests';

describeLegacyRfc('Legacy 7.40 SP04 over RFC — transports', () => {
  withLegacyCase('legacy_transports', () => {
    let session: LegacySession | undefined;
    const current = () => session as LegacySession;

    before(async () => {
      session = await openLegacySession();
    });

    after(async () => {
      await closeLegacySession(session);
    });

    const members: [
      string,
      (s: LegacySession) => Promise<IAdtResponse<unknown>>,
    ][] = [
      [
        'list',
        (s) => s.client.getRequest().list({ analyse: analyseException }),
      ],
      [
        'readMetadata',
        (s) =>
          // @ts-expect-error -- no number: what 7.40 answers is what is measured here
          s.client.getRequest().readMetadata({}, { analyse: analyseException }),
      ],
    ];

    for (const [member, call] of members) {
      it(`${member} sends the one GET and answers the user's list`, async () => {
        const { recorder } = current();
        const mark = recorder.requests.length;

        const value = expectResult(await call(current()), member);

        const sent = sentSince(recorder, mark);
        assertEqual(sent.map(lineOf), [LIST]);
        assert.equal(sent[0]?.status, 200);
        assert.notEqual(String(value ?? ''), '');
      });
    }
  });
});
