/**
 * The rules every shipped document patch shares, shown through the domain's.
 *
 * A patch returns its answer, never throws for what SAP sent; refuses a
 * document it cannot place whole; changes nothing the caller did not name;
 * writes a description on the object's own root, adding it when the root
 * carries none — never on the package reference beside it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { patchDomainDocument } from '../../../../core/domain/patch';
import { assertContains, assertEqual } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { conformingRead, readAt } from '../conformingRead';
import {
  documentOf,
  onlyChanged,
  RELEASES,
  replacing,
  without,
} from '../documentFixtures';

const ROOT_DESCRIPTION =
  ' adtcore:description="Shared domain — base of the group-activation chain"';
const PACKAGE_DESCRIPTION =
  'adtcore:description="Shared test dependencies package"';

each(describe, RELEASES)('the shared rules (%s)', (release) => {
  const read = documentOf(release, 'domain-shared');

  each(it, [
    ['empty', ''],
    ['blank', '  \n'],
    ['not XML', 'Request failed with status code 500'],
    ['cut short', read.slice(0, read.indexOf('<doma:content>') + 20)],
    ['another element before the root', '<other/><doma:domain/>'],
    ['another element after the root', `${read}<other/>`],
    ['a DOCTYPE before the root', '<!DOCTYPE doma:domain><doma:domain/>'],
    [
      'a DOCTYPE with an internal subset before the root',
      '<!DOCTYPE doma:domain [<!ELEMENT doma:domain ANY>]><doma:domain/>',
    ],
    ['a DOCTYPE after the root', '<doma:domain/><!DOCTYPE doma:domain>'],
    [
      'a DOCTYPE in the document SAP sent',
      read.replace('<doma:domain', '<!DOCTYPE doma:domain>\n<doma:domain'),
    ],
    ['-- in a comment', '<doma:domain><!-- a--b --></doma:domain>'],
    ['a comment ending in --->', '<doma:domain><!-- a ---></doma:domain>'],
    ['a literal NUL in text', '<doma:domain>a\u0000b</doma:domain>'],
    [
      'a literal NUL in CDATA',
      '<doma:domain><![CDATA[a\u0000b]]></doma:domain>',
    ],
    ['U+0001 in an attribute', '<doma:domain a="\u0001"/>'],
    ['a lone surrogate in text', '<doma:domain>\ud800</doma:domain>'],
    [
      'a literal NUL in the document SAP sent',
      read.replace('</doma:domain>', '\u0000</doma:domain>'),
    ],
  ])('answers not-a-document for %s, without throwing', (_what, text) => {
    assertEqual(patchDomainDocument(text, { description: 'x' }), {
      ok: false,
      refusal: { kind: 'not-a-document' },
    });
  });

  it('accepts a leading BOM before a bare root and keeps it', () => {
    assertEqual(
      patchDomainDocument('\ufeff<doma:domain/>', { description: 'x' }),
      {
        ok: true,
        document: '\ufeff<doma:domain adtcore:description="x"/>',
      },
    );
  });

  it('accepts a leading BOM before the namespaced root and keeps it', () => {
    const plain = patchDomainDocument(read, { description: 'x', length: 4 });
    const withBom = patchDomainDocument(`\ufeff${read}`, {
      description: 'x',
      length: 4,
    });
    if (!plain.ok || !withBom.ok) throw new Error('refused');
    assert.equal(withBom.document, `\ufeff${plain.document}`);
  });

  it('answers not-this-type for another type’s document, naming its root', () => {
    const tableType = documentOf(release, 'table-type');
    assertEqual(patchDomainDocument(tableType, { description: 'x' }), {
      ok: false,
      refusal: { kind: 'not-this-type', root: 'ttyp:tableType' },
    });
  });

  it('names the first missing field in declaration order and returns no document', () => {
    const shell = without(
      read,
      read.slice(
        read.indexOf('<doma:content>'),
        read.indexOf('</doma:content>') + '</doma:content>'.length,
      ),
    );
    const answer = patchDomainDocument(shell, {
      length: 4,
      description: 'kept out',
      dataType: 'CHAR',
    });
    assertEqual(answer, {
      ok: false,
      refusal: {
        kind: 'element-missing',
        field: 'dataType',
        path: 'doma:domain/doma:content/doma:typeInformation/doma:datatype',
      },
    });
    assert.equal('document' in answer, false);
  });

  it('gives the input back when no field is named', () => {
    assertEqual(patchDomainDocument(read, {}), { ok: true, document: read });
  });

  it('leaves a field left undefined byte-equal', () => {
    const answer = patchDomainDocument(read, {
      dataType: undefined,
      conversionExit: undefined,
      description: 'New',
    });
    if (!answer.ok) throw new Error('refused');
    assert.equal(
      onlyChanged(read, answer.document, [
        [
          'adtcore:description="Shared domain — base of the group-activation chain"',
          'adtcore:description="New"',
        ],
      ]),
      true,
    );
  });

  it("writes '' as the empty element SAP answers for an empty value", () => {
    const answer = patchDomainDocument(read, { dataType: '' });
    if (!answer.ok) throw new Error('refused');
    assert.equal(
      onlyChanged(read, answer.document, [
        ['<doma:datatype>CHAR</doma:datatype>', '<doma:datatype/>'],
      ]),
      true,
    );
  });

  it('sets the description on the root, the package reference byte-equal', () => {
    const answer = patchDomainDocument(read, { description: 'Renamed' });
    if (!answer.ok) throw new Error('refused');
    assert.equal(
      onlyChanged(read, answer.document, [
        [ROOT_DESCRIPTION, ' adtcore:description="Renamed"'],
      ]),
      true,
    );
    assertContains(answer.document, PACKAGE_DESCRIPTION);
  });

  it('adds the description to a root that carries none, the package reference byte-equal', () => {
    const fresh = without(read, ROOT_DESCRIPTION);
    const answer = patchDomainDocument(fresh, { description: 'Fresh' });
    if (!answer.ok) throw new Error('refused');
    const rootEnd = fresh.indexOf('>', fresh.indexOf('<doma:domain'));
    assert.equal(
      answer.document,
      `${fresh.slice(0, rootEnd)} adtcore:description="Fresh"${fresh.slice(rootEnd)}`,
    );
    assertContains(answer.document, PACKAGE_DESCRIPTION);
  });
});

each(describe, RELEASES)('values reach the reader as given (%s)', (release) => {
  const read = documentOf(release, 'domain-shared');
  const DESCRIPTION = ['doma:domain', '@_adtcore:description'];
  const CONVERSION_EXIT = [
    'doma:domain',
    'doma:content',
    'doma:outputInformation',
    'doma:conversionExit',
  ];

  each(it, [
    ['a line feed', 'a\nb'],
    ['a tab', 'a\tb'],
    ['a carriage return', 'a\rb'],
    ['CR LF', 'a\r\nb'],
    ['all of them', 'a\nb\tc\rd\r\ne'],
    ['the escaped characters', `a&b<c>d"e'f`],
  ])('keeps %s in a double-quoted attribute and in text', (_what, value) => {
    const answer = patchDomainDocument(read, {
      description: value,
      conversionExit: value,
    });
    if (!answer.ok) throw new Error('refused');
    const parsed = conformingRead(answer.document);
    assert.equal(readAt(parsed, DESCRIPTION), value);
    assert.equal(readAt(parsed, CONVERSION_EXIT), value);
  });

  each(it, [
    ['all the white space', 'a\nb\tc\rd\r\ne'],
    ['the escaped characters', `a&b<c>d"e'f`],
  ])('keeps %s in a single-quoted attribute', (_what, value) => {
    const quoted = replacing(
      read,
      ' adtcore:description="Shared domain — base of the group-activation chain"',
      " adtcore:description='Shared domain'",
    );
    const answer = patchDomainDocument(quoted, { description: value });
    if (!answer.ok) throw new Error('refused');
    assert.equal(readAt(conformingRead(answer.document), DESCRIPTION), value);
  });

  it('keeps the white space in an attribute the patch adds', () => {
    const value = 'a\nb\tc\rd';
    const answer = patchDomainDocument(without(read, ROOT_DESCRIPTION), {
      description: value,
    });
    if (!answer.ok) throw new Error('refused');
    assert.equal(readAt(conformingRead(answer.document), DESCRIPTION), value);
  });

  each(it, [
    ['a bare &', 'a & b'],
    ['an undefined entity', '&foo;'],
    ['a malformed character reference', '&#xZZ;'],
  ])(
    'answers not-a-document for %s in a description SAP sent',
    (_what, raw) => {
      const broken = replacing(
        read,
        ' adtcore:description="Shared domain — base of the group-activation chain"',
        ` adtcore:description="${raw}"`,
      );
      assertEqual(patchDomainDocument(broken, { description: 'x' }), {
        ok: false,
        refusal: { kind: 'not-a-document' },
      });
    },
  );
});
