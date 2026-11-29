/**
 * `patchPackageDocument`: each field at its path in SAP's form, every other
 * byte as SAP sent it — on both releases' measured documents.
 *
 * A package document names other packages three times over — its own
 * reference, its super package and each sub package — and each carries an
 * `adtcore:description` of that other package.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { patchPackageDocument } from '../../../../index';
import { assertContains } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import {
  documentOf,
  onlyChanged,
  RELEASES,
  replacing,
  without,
} from '../documentFixtures';

function patched(
  document: string,
  changes: Parameters<typeof patchPackageDocument>[1],
): string {
  const answer = patchPackageDocument(document, changes);
  if (!answer.ok) throw new Error(`refused: ${JSON.stringify(answer)}`);
  return answer.document;
}

function startTag(text: string, name: string): string {
  const start = text.indexOf(`<${name} `);
  if (start < 0) throw new Error(`no ${name}`);
  return text.slice(start, text.indexOf('>', start) + 1);
}

function segment(text: string, open: string, close: string): string {
  const start = text.indexOf(open);
  const end = text.indexOf(close, start);
  if (start < 0 || end < 0) throw new Error(`no ${open}`);
  return text.slice(start, end + close.length);
}

function attributeOf(tag: string, name: string): string {
  return (tag.split(` ${name}="`)[1] ?? '').split('"')[0] ?? '';
}

const SUB_PACKAGES = ['<pak:subPackages>', '</pak:subPackages>'] as const;

each(describe, RELEASES)('patchPackageDocument (%s)', (release) => {
  const read = documentOf(release, 'package-build');
  const root = startTag(read, 'pak:package');
  const description = attributeOf(root, 'adtcore:description');
  const superPackage = startTag(read, 'pak:superPackage');
  const attributes = startTag(read, 'pak:attributes');

  it('writes the description on the root, the references beside it untouched', () => {
    const out = patched(read, { description: 'Renamed' });
    assert.equal(
      onlyChanged(read, out, [
        [
          `adtcore:description="${description}"`,
          'adtcore:description="Renamed"',
        ],
      ]),
      true,
    );
    assert.equal(
      startTag(out, 'adtcore:packageRef'),
      startTag(read, 'adtcore:packageRef'),
    );
  });

  it('adds it to a fresh root; the package reference, super and sub packages untouched', () => {
    const fresh = without(read, ` adtcore:description="${description}"`);
    const out = patched(fresh, { description: 'Fresh' });
    const rootEnd = fresh.indexOf('>', fresh.indexOf('<pak:package'));
    assert.equal(
      out,
      `${fresh.slice(0, rootEnd)} adtcore:description="Fresh"${fresh.slice(rootEnd)}`,
    );
    assert.equal(startTag(out, 'pak:superPackage'), superPackage);
    assert.equal(segment(out, ...SUB_PACKAGES), segment(read, ...SUB_PACKAGES));
  });

  it('writes the responsible and the master system on the root', () => {
    const out = patched(read, {
      responsible: 'SAPUSER02',
      masterSystem: 'ABC',
    });
    assert.equal(
      onlyChanged(read, out, [
        ['adtcore:responsible="SAPUSER01"', 'adtcore:responsible="SAPUSER02"'],
        ['adtcore:masterSystem="SYS"', 'adtcore:masterSystem="ABC"'],
      ]),
      true,
    );
  });

  it('writes the package type and change recording on pak:attributes', () => {
    const recording = attributeOf(attributes, 'pak:recordChanges');
    const flipped = recording === 'true' ? 'false' : 'true';
    const out = patched(read, {
      packageType: 'structure',
      recordChanges: flipped === 'true',
    });
    assert.equal(
      onlyChanged(read, out, [
        ['pak:packageType="development"', 'pak:packageType="structure"'],
        [`pak:recordChanges="${recording}"`, `pak:recordChanges="${flipped}"`],
      ]),
      true,
    );
  });

  it('changes the super package by name alone, dropping the old target', () => {
    assert.equal(
      onlyChanged(read, patched(read, { superPackage: 'ZAC_SHR_PKG' }), [
        [superPackage, '<pak:superPackage adtcore:name="ZAC_SHR_PKG"/>'],
      ]),
      true,
    );
  });

  it('writes the software component and transport layer under pak:transport', () => {
    const component = startTag(read, 'pak:softwareComponent');
    const layer = startTag(read, 'pak:transportLayer');
    const out = patched(read, {
      softwareComponent: 'ZCOMP',
      transportLayer: 'ZLAYER',
    });
    assert.equal(
      onlyChanged(read, out, [
        [
          component,
          component.replace(
            `pak:name="${attributeOf(component, 'pak:name')}"`,
            'pak:name="ZCOMP"',
          ),
        ],
        [
          layer,
          layer.replace(
            `pak:name="${attributeOf(layer, 'pak:name')}"`,
            'pak:name="ZLAYER"',
          ),
        ],
      ]),
      true,
    );
  });

  it('finds them by the pak:transport path, never the first element of that name', () => {
    // Hand-made from the measured document: elements of the same names
    // before pak:transport.
    const decoy =
      '<pak:decoy><pak:softwareComponent pak:name="DECOY"/><pak:transportLayer pak:name="DECOY"/></pak:decoy>';
    const variant = replacing(
      read,
      '<pak:transport>',
      `${decoy}<pak:transport>`,
    );
    const out = patched(variant, {
      softwareComponent: 'ZCOMP',
      transportLayer: 'ZLAYER',
    });
    assertContains(out, decoy);
    const transport = segment(out, '<pak:transport>', '</pak:transport>');
    assertContains(transport, '<pak:softwareComponent pak:name="ZCOMP"');
    assertContains(transport, '<pak:transportLayer pak:name="ZLAYER"');
  });
});
