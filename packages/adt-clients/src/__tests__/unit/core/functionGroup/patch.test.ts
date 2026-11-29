/**
 * `patchFunctionGroupDocument`: the description on the root, every other byte
 * as SAP sent it — on both releases' measured documents.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { patchFunctionGroupDocument } from '../../../../index';
import { assertContains, assertEqual } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import {
  documentOf,
  onlyChanged,
  RELEASES,
  replacing,
  without,
} from '../documentFixtures';

function patched(document: string, description: string): string {
  const answer = patchFunctionGroupDocument(document, { description });
  if (!answer.ok) throw new Error(`refused: ${JSON.stringify(answer)}`);
  return answer.document;
}

function rootDescriptionOf(text: string): string {
  const root = text.slice(0, text.indexOf('>', text.indexOf('<group:')));
  return (root.split(' adtcore:description="')[1] ?? '').split('"')[0] ?? '';
}

each(describe, RELEASES)('patchFunctionGroupDocument (%s)', (release) => {
  const read = documentOf(release, 'function-group');
  const description = rootDescriptionOf(read);

  it('writes the description on the root', () => {
    assert.equal(
      onlyChanged(read, patched(read, 'Renamed'), [
        [
          `adtcore:description="${description}"`,
          'adtcore:description="Renamed"',
        ],
      ]),
      true,
    );
  });

  it('adds it to a fresh root, a package reference that carries one untouched', () => {
    // The measured reads' package reference carries no description; a fresh
    // object's read-back of other types does, so this is hand-made from the
    // measured document: no description on the root, one on the reference.
    const fresh = replacing(
      without(read, ` adtcore:description="${description}"`),
      '<adtcore:packageRef ',
      '<adtcore:packageRef adtcore:description="The package" ',
    );
    const out = patched(fresh, 'Fresh');
    const rootEnd = fresh.indexOf(
      '>',
      fresh.indexOf('<group:abapFunctionGroup'),
    );
    assert.equal(
      out,
      `${fresh.slice(0, rootEnd)} adtcore:description="Fresh"${fresh.slice(rootEnd)}`,
    );
  });

  it('passes a description beyond the 40 SAP accepts as given', () => {
    const long = 'F'.repeat(41);
    assertContains(read, 'adtcore:descriptionTextLimit="40"');
    assert.equal(rootDescriptionOf(patched(read, long)), long);
  });

  it('refuses another type’s document', () => {
    assertEqual(
      patchFunctionGroupDocument(documentOf(release, 'message-class'), {
        description: 'x',
      }),
      {
        ok: false,
        refusal: { kind: 'not-this-type', root: 'mc:messageClass' },
      },
    );
  });
});
