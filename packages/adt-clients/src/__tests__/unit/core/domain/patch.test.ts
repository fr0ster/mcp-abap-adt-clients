/**
 * `patchDomainDocument`: each field at its path in SAP's form, every other
 * byte as SAP sent it — on both releases' measured documents.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { patchDomainDocument } from '../../../../index';
import { assertContains } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import {
  documentOf,
  onlyChanged,
  RELEASES,
  replacing,
} from '../documentFixtures';

function patched(
  document: string,
  changes: Parameters<typeof patchDomainDocument>[1],
): string {
  const answer = patchDomainDocument(document, changes);
  if (!answer.ok) throw new Error(`refused: ${JSON.stringify(answer)}`);
  return answer.document;
}

/** The text between the first `open` and the `close` after it, inclusive. */
function segment(text: string, open: string, close: string): string {
  const start = text.indexOf(open);
  const end = text.indexOf(close, start);
  if (start < 0 || end < 0) throw new Error(`no ${open}`);
  return text.slice(start, end + close.length);
}

const OUTPUT = [
  '<doma:outputInformation>',
  '</doma:outputInformation>',
] as const;

each(describe, RELEASES)('patchDomainDocument (%s)', (release) => {
  const shared = documentOf(release, 'domain-shared');
  const valueTable = documentOf(release, 'domain-value-table');
  const fixed = documentOf(release, 'domain-fixed-values');

  it('writes the data type', () => {
    assert.equal(
      onlyChanged(shared, patched(shared, { dataType: 'NUMC' }), [
        [
          '<doma:datatype>CHAR</doma:datatype>',
          '<doma:datatype>NUMC</doma:datatype>',
        ],
      ]),
      true,
    );
  });

  it('writes the type length in six digits, the output length untouched', () => {
    const out = patched(valueTable, { length: 3 });
    assert.equal(
      onlyChanged(valueTable, out, [
        [
          '<doma:length>000005</doma:length>',
          '<doma:length>000003</doma:length>',
        ],
      ]),
      true,
    );
    assert.equal(segment(out, ...OUTPUT), segment(valueTable, ...OUTPUT));
    assertContains(
      segment(out, ...OUTPUT),
      '<doma:length>000005</doma:length>',
    );
  });

  it('finds the type length by its path, not by document order', () => {
    // SAP answers typeInformation first, so the first `doma:length` happens to
    // be the right one; with the output block first only the path finds it.
    const typeBlock = segment(
      valueTable,
      '<doma:typeInformation>',
      '</doma:typeInformation>',
    );
    const outputBlock = segment(valueTable, ...OUTPUT);
    const swapped = replacing(
      replacing(valueTable, typeBlock, '@@TYPE@@'),
      outputBlock,
      typeBlock,
    ).replace('@@TYPE@@', outputBlock);
    const out = patched(swapped, { length: 3 });
    assert.equal(segment(out, ...OUTPUT), outputBlock);
    assertContains(
      segment(out, '<doma:typeInformation>', '</doma:typeInformation>'),
      '<doma:length>000003</doma:length>',
    );
  });

  it('writes the decimals in six digits', () => {
    assert.equal(
      onlyChanged(shared, patched(shared, { decimals: 2 }), [
        [
          '<doma:decimals>000000</doma:decimals>',
          '<doma:decimals>000002</doma:decimals>',
        ],
      ]),
      true,
    );
  });

  it('writes a conversion exit into the empty element', () => {
    assert.equal(
      onlyChanged(shared, patched(shared, { conversionExit: 'ALPHA' }), [
        [
          '<doma:conversionExit/>',
          '<doma:conversionExit>ALPHA</doma:conversionExit>',
        ],
      ]),
      true,
    );
  });

  it('writes the flags as true / false', () => {
    assert.equal(
      onlyChanged(
        shared,
        patched(shared, { signExists: true, lowercase: true }),
        [
          [
            '<doma:signExists>false</doma:signExists>',
            '<doma:signExists>true</doma:signExists>',
          ],
          [
            '<doma:lowercase>false</doma:lowercase>',
            '<doma:lowercase>true</doma:lowercase>',
          ],
        ],
      ),
      true,
    );
    const back = patched(
      replacing(shared, '<doma:lowercase>false', '<doma:lowercase>true'),
      { lowercase: false },
    );
    assert.equal(back, shared);
  });

  it('changes a value table by name alone, dropping the old target', () => {
    assert.equal(
      onlyChanged(valueTable, patched(valueTable, { valueTable: 'T005' }), [
        [
          '<doma:valueTableRef adtcore:uri="/sap/bc/adt/ddic/tables/tcurc" adtcore:type="TABL/DT" adtcore:name="TCURC"/>',
          '<doma:valueTableRef adtcore:name="T005"/>',
        ],
      ]),
      true,
    );
  });

  it('sets a value table on the empty reference SAP answers for none', () => {
    assert.equal(
      onlyChanged(shared, patched(shared, { valueTable: 'ZAC_SHR_VTABL' }), [
        [
          '<doma:valueTableRef/>',
          '<doma:valueTableRef adtcore:name="ZAC_SHR_VTABL"/>',
        ],
      ]),
      true,
    );
  });

  it('replaces the fixed values whole: positions, high given and absent', () => {
    const out = patched(fixed, {
      fixedValues: [
        { low: 'A', high: 'C', text: 'A to C' },
        { low: 'Z', text: 'Zed' },
      ],
    });
    assert.equal(
      segment(out, '<doma:fixValues>', '</doma:fixValues>'),
      '<doma:fixValues>' +
        '<doma:fixValue><doma:position>0001</doma:position><doma:low>A</doma:low><doma:high>C</doma:high><doma:text>A to C</doma:text></doma:fixValue>' +
        '<doma:fixValue><doma:position>0002</doma:position><doma:low>Z</doma:low><doma:high/><doma:text>Zed</doma:text></doma:fixValue>' +
        '</doma:fixValues>',
    );
    assert.equal(
      onlyChanged(fixed, out, [
        [
          segment(fixed, '<doma:fixValues>', '</doma:fixValues>'),
          segment(out, '<doma:fixValues>', '</doma:fixValues>'),
        ],
      ]),
      true,
    );
  });

  it('writes an empty low as SAP does', () => {
    const out = patched(fixed, { fixedValues: [{ low: '', text: 'none' }] });
    assertContains(
      out,
      '<doma:fixValue><doma:position>0001</doma:position><doma:low/><doma:high/><doma:text>none</doma:text></doma:fixValue>',
    );
  });

  it('clears the fixed values with []', () => {
    assert.equal(
      onlyChanged(fixed, patched(fixed, { fixedValues: [] }), [
        [
          segment(fixed, '<doma:fixValues>', '</doma:fixValues>'),
          '<doma:fixValues/>',
        ],
      ]),
      true,
    );
  });

  it('fills the empty fixed values SAP answers for none', () => {
    assert.equal(
      onlyChanged(
        shared,
        patched(shared, { fixedValues: [{ low: '1', text: 'one' }] }),
        [
          [
            '<doma:fixValues/>',
            '<doma:fixValues><doma:fixValue><doma:position>0001</doma:position><doma:low>1</doma:low><doma:high/><doma:text>one</doma:text></doma:fixValue></doma:fixValues>',
          ],
        ],
      ),
      true,
    );
  });

  it('escapes what it writes', () => {
    const out = patched(shared, {
      description: 'a "b" & <c>',
      fixedValues: [{ low: '<', text: 'x & y' }],
    });
    assertContains(
      out,
      'adtcore:description="a &quot;b&quot; &amp; &lt;c&gt;"',
    );
    assertContains(
      out,
      '<doma:low>&lt;</doma:low><doma:high/><doma:text>x &amp; y</doma:text>',
    );
  });

  it('passes a long description as given', () => {
    const long = 'D'.repeat(80);
    assertContains(
      patched(shared, { description: long }),
      `adtcore:description="${long}"`,
    );
  });
});
