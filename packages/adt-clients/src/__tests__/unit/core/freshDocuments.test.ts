/**
 * A freshly created object, read before its first activation: SAP answers a
 * root without `adtcore:description`, and the package reference beside it
 * carries the package's own. Recorded from the domain's, the data element's
 * and the table type's live suites on both releases. The patch adds the
 * description on the root and leaves every other byte as SAP sent it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  patchDataElementDocument,
  patchDomainDocument,
  patchTableTypeDocument,
} from '../../../index';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { documentOf, RELEASES } from './documentFixtures';

/** The root's start tag: from `<root` to the first `>` after it. */
function rootStartTag(document: string, root: string): string {
  const start = document.indexOf(`<${root}`);
  return document.slice(start, document.indexOf('>', start));
}

const FRESH = [
  {
    readCase: 'domain-fresh',
    root: 'doma:domain',
    patch: (document: string) =>
      patchDomainDocument(document, { description: 'Fresh domain' }),
    description: 'Fresh domain',
  },
  {
    readCase: 'data-element-fresh',
    root: 'blue:wbobj',
    patch: (document: string) =>
      patchDataElementDocument(document, {
        description: 'Fresh data element',
      }),
    description: 'Fresh data element',
  },
  {
    readCase: 'table-type-fresh',
    root: 'ttyp:tableType',
    patch: (document: string) =>
      patchTableTypeDocument(document, { description: 'Fresh table type' }),
    description: 'Fresh table type',
  },
] as const;

each(describe, RELEASES)('a fresh read-back (%s)', (release) => {
  each(describe, FRESH)(
    '$readCase',
    ({ readCase, root, patch, description }) => {
      const fresh = documentOf(release, readCase);

      it('carries no description on the root, and one on the package reference', () => {
        assertNotContains(rootStartTag(fresh, root), 'adtcore:description=');
        const reference = fresh.slice(fresh.indexOf('<adtcore:packageRef'));
        assertContains(
          reference.slice(0, reference.indexOf('>')),
          'adtcore:description=',
        );
      });

      it('gets the description added on the root, every other byte as read', () => {
        const answer = patch(fresh);
        if (!answer.ok) throw new Error(`refused: ${JSON.stringify(answer)}`);
        const rootEnd = fresh.indexOf('>', fresh.indexOf(`<${root}`));
        assert.equal(
          answer.document,
          `${fresh.slice(0, rootEnd)} adtcore:description="${description}"${fresh.slice(rootEnd)}`,
        );
      });
    },
  );
});
