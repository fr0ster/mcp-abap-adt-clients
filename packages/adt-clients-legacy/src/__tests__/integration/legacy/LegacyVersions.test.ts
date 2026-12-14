/**
 * The version history of an include and of a function group on SAP_BASIS
 * 7.40 SP04 over RFC.
 *
 * Measured (interfaces-adt 34.7.0 lists `versions` for `PROG/I` and `FUGR/F`
 * on 7.40): `GET …/programs/includes/<name>/source/main/versions` and
 * `GET …/functions/groups/<name>/source/main/versions` answer `200` with the
 * Atom feed, and an entry's content answers `200 text/plain`. A group's own
 * `…/<name>/versions` answers `404`; nothing here asks it. The legacy classes
 * inherit both members from adt-clients: one `GET` each, asserted on the
 * recorder and on the answer.
 *
 * Nothing is created or changed: the include and the function group are the
 * system's own, read only (their names are the case's params). Runs on a
 * legacy configuration over RFC with case `legacy_740/legacy_versions`
 * enabled:
 * npm run test:live -- integration/legacy/LegacyVersions
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import {
  FUNCTION_GROUP,
  functionGroupDocuments,
  includeDocuments,
  PROGRAM_INCLUDE,
  versionsUri,
} from '@mcp-abap-adt/adt-clients';
import { analyseException, objectVersions } from '@mcp-abap-adt/adt-strategies';
import {
  assertCompare,
  assertContains,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { expectResult } from '../../../../../adt-clients/src/__tests__/helpers/contract';
import {
  after,
  before,
} from '../../../../../adt-clients/src/__tests__/helpers/liveHooks';
import { expectSent, headerOf } from '../../helpers/legacyCycle';
import {
  closeLegacySession,
  type LegacySession,
  openLegacySession,
  param,
  withLegacyCase,
} from '../../helpers/legacyLive';
import { describeLegacyRfc } from '../../helpers/legacyRfc';

/** The feed read into entries; the content stays the shipped text. */
const versionStrategies = { versions: objectVersions };

describeLegacyRfc('Legacy 7.40 SP04 over RFC — version history', () => {
  withLegacyCase('legacy_versions', (params) => {
    let session: LegacySession | undefined;
    const current = () => session as LegacySession;

    before(async () => {
      session = await openLegacySession();
    });

    after(async () => {
      await closeLegacySession(session);
    });

    const subjects = [
      {
        what: 'include',
        source: () =>
          `${PROGRAM_INCLUDE.uri(param(params, 'include_name'))}/source/main`,
        list: (s: LegacySession) =>
          s.client
            .getInclude({ ...includeDocuments, ...versionStrategies })
            .getVersions(
              { includeName: param(params, 'include_name') },
              { analyse: analyseException },
            ),
        content: (s: LegacySession, contentUri: string) =>
          s.client
            .getInclude({ ...includeDocuments, ...versionStrategies })
            .getVersionSource(contentUri, { analyse: analyseException }),
      },
      {
        what: 'function group',
        source: () =>
          `${FUNCTION_GROUP.uri(param(params, 'function_group_name'))}/source/main`,
        list: (s: LegacySession) =>
          s.client
            .getFunctionGroup({
              ...functionGroupDocuments,
              ...versionStrategies,
            })
            .getVersions(
              { functionGroupName: param(params, 'function_group_name') },
              { analyse: analyseException },
            ),
        content: (s: LegacySession, contentUri: string) =>
          s.client
            .getFunctionGroup({
              ...functionGroupDocuments,
              ...versionStrategies,
            })
            .getVersionSource(contentUri, { analyse: analyseException }),
      },
    ] as const;

    for (const subject of subjects) {
      it(`${subject.what}: getVersions sends the one GET of source/main/versions, then getVersionSource reads one entry's text`, async () => {
        const { recorder } = current();
        const source = subject.source();

        let mark = recorder.requests.length;
        const versions = expectResult(
          await subject.list(current()),
          `getVersions ${subject.what}`,
        );
        const [feed] = expectSent(recorder, mark, [
          [`GET ${versionsUri(source)}`, 200],
        ]);
        assertContains(headerOf(feed, 'Accept') ?? '', 'application/atom+xml');
        assertCompare(versions.length, '>', 0);
        const contentUri = versions[0]?.contentUri ?? '';
        assertContains(contentUri.toLowerCase(), `${versionsUri(source)}/`);

        mark = recorder.requests.length;
        const text = expectResult(
          await subject.content(current(), contentUri),
          `getVersionSource ${subject.what}`,
        );
        const [read] = expectSent(recorder, mark, [
          [`GET ${contentUri.split('?')[0]}`, 200],
        ]);
        assert.equal(headerOf(read, 'Accept'), 'text/plain');
        assert.notEqual(String(text ?? '').trim(), '');
      });
    }
  });
});
