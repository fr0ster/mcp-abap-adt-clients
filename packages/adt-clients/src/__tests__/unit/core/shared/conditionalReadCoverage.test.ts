/**
 * Every read is conditional (interfaces-adt 34.2.1 types `ifNoneMatch` on
 * every `IAdtReadable.read` and `IAdtMetadataReadable.readMetadata`).
 *
 * The guard is a closed table. The TypeScript parser finds every class in
 * `src` that declares an implementation of `read`, `readMetadata`,
 * `readObjectSource` or `readObjectMetadata`; each one must be the member a
 * row of the reader tables calls (`conditionalReaders.*.ts`) — read from the
 * row's handler at run time, not declared by the row — or be listed in
 * `NOT_CONDITIONAL` with the reason it takes no `ifNoneMatch`. Each row runs
 * every case of `conditionalReadHarness.ts`, which a request not sent through
 * `sendRead` fails: without it there is no `If-None-Match`, no
 * `admitNotModified` and no mark for a `304`. So a new reader, or one whose
 * request leaves `sendRead`, fails here or there.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as ts from 'typescript';
import { assertCompare, assertEqual } from '../../../helpers/assertions';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { DDIC_READERS } from './conditionalReaders.ddic';
import { OO_READERS } from './conditionalReaders.oo';
import { OTHER_READERS } from './conditionalReaders.other';
import { PROGRAMS_READERS } from './conditionalReaders.programs';
import { READ_MEMBERS } from './conditionalReadHarness';

const SRC = join(sourceDirOf(__dirname), '../../../..');

/** Readers that take no `ifNoneMatch`, and why. */
const NOT_CONDITIONAL: Readonly<Record<string, string>> = {
  'Profiler.read':
    'a runtime trace view (runtime/traces), not an object read: its options are the view options, with no ifNoneMatch',
  'AdtTextElements.read':
    'implements IAdtTextElementsReadable, whose options interfaces-adt does not type with ifNoneMatch',
};

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (name === '__tests__') return [];
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return full.endsWith('.ts') ? [full] : [];
  });
}

/** `Class.member` of every implemented reader in `file`. */
function declaredReaders(file: string): string[] {
  const sf = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isClassDeclaration(node) && node.name) {
      const className = node.name.text;
      for (const member of node.members) {
        if (
          ts.isMethodDeclaration(member) &&
          member.body !== undefined &&
          ts.isIdentifier(member.name) &&
          READ_MEMBERS.some((name) => name === member.name.getText(sf))
        ) {
          found.push(`${className}.${member.name.getText(sf)}`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

describe('every read goes through sendRead', () => {
  const declared = [
    ...new Set(sourceFiles(SRC).flatMap(declaredReaders)),
  ].sort();
  const rows = [
    ...OO_READERS,
    ...PROGRAMS_READERS,
    ...DDIC_READERS,
    ...OTHER_READERS,
  ];

  it('finds the readers it is checking', () => {
    // Evidence the scan sees the source: dozens of readers.
    assertCompare(declared.length, '>', 50);
  });

  it('every declared reader is a row, or not conditional for a stated reason', async () => {
    const covered = new Set(await Promise.all(rows.map((row) => row.owner())));
    const missing = declared.filter(
      (member) => !covered.has(member) && !(member in NOT_CONDITIONAL),
    );
    assertEqual(missing, []);
  });

  it('every row and every exemption names a declared reader', async () => {
    const named = [
      ...(await Promise.all(rows.map((row) => row.owner()))),
      ...Object.keys(NOT_CONDITIONAL),
    ];
    assertEqual(
      named.filter((member) => !declared.includes(member)),
      [],
    );
  });
});
