/**
 * The literal scan's own verdicts (`typeCodeScan.ts`), on small in-memory
 * programs typed through this package's `tsconfig.json`: a typed code
 * literal passes, an untyped one fails, a comment naming a code of the
 * tables passes, one naming a code no table holds fails.
 */

import { join } from 'node:path';
import { describe, it } from 'node:test';
import { assertEqual } from '../helpers/assertions';
import { sourceDirOf } from '../helpers/packagePaths';
import { typeCodeFindings } from './typeCodeScan';

const ROOT = join(sourceDirOf(__dirname), '../../..');
const TSCONFIG = join(ROOT, 'tsconfig.json');
const FIXTURE = join(ROOT, 'src/__typeCodeScanFixture__/fixture.ts');

/** A template substitution in a fixture's source, spelled without `${` in a plain string. */
const SUBSTITUTION = `${'$'}{name}`;

function scan(text: string): string[] {
  return typeCodeFindings(ROOT, TSCONFIG, [], new Map([[FIXTURE, text]])).map(
    (finding) => finding.line,
  );
}

describe('the literal scan of type codes', () => {
  it('passes a code literal whose contextual type is AdtTypeCode', () => {
    assertEqual(
      scan(
        [
          "import type { AdtTypeCode } from '@mcp-abap-adt/interfaces-adt';",
          "export const code: AdtTypeCode = 'CLAS/OC';",
        ].join('\n'),
      ),
      [],
    );
  });

  it('fails a code literal with no code type, naming file and line', () => {
    assertEqual(scan("export const code: string = 'CLAS/OC';"), [
      "src/__typeCodeScanFixture__/fixture.ts:1 'CLAS/OC' — contextual type string is not made of codes, main types or search names of the tables",
    ]);
  });

  it('passes a code literal whose contextual type is AbapUnitRunObjectType', () => {
    // `CLAS/OCL` and `FUNC` are run types no type table lists: the registry
    // of ABAP Unit run types is one of "the tables".
    assertEqual(
      scan(
        [
          "import type { AbapUnitRunObjectType } from '@mcp-abap-adt/interfaces-adt';",
          "export const include: AbapUnitRunObjectType = 'CLAS/OCL';",
          "export const module: AbapUnitRunObjectType = 'FUNC';",
          'export function start(type: AbapUnitRunObjectType): string {',
          '  return type;',
          '}',
          "export const started = start('CLAS');",
        ].join('\n'),
      ),
      [],
    );
  });

  it('passes a main type and a search name typed by their tables', () => {
    assertEqual(
      scan(
        [
          'import type {',
          '  AdtMainType,',
          '  AdtSearchTypeOf,',
          "} from '@mcp-abap-adt/interfaces-adt';",
          "export const main: AdtMainType = 'ENHO';",
          "export const alias: AdtSearchTypeOf<'onprem'> = 'STRU';",
          "export const group: AdtSearchTypeOf<'cloud'> = 'ABAP_TEST_COCKPIT';",
        ].join('\n'),
      ),
      [],
    );
  });

  it('fails a main type and a search name typed string, as a code literal', () => {
    assertEqual(
      scan(
        [
          "export const main: string = 'ENHO';",
          "export const alias: string = 'STRU';",
          "export const group: string = 'ABAP_TEST_COCKPIT';",
        ].join('\n'),
      ),
      [
        "src/__typeCodeScanFixture__/fixture.ts:1 'ENHO' — contextual type string is not made of codes, main types or search names of the tables",
        "src/__typeCodeScanFixture__/fixture.ts:2 'STRU' — contextual type string is not made of codes, main types or search names of the tables",
        "src/__typeCodeScanFixture__/fixture.ts:3 'ABAP_TEST_COCKPIT' — contextual type string is not made of codes, main types or search names of the tables",
      ],
    );
  });

  it('fails a run type literal typed string, as any code literal', () => {
    assertEqual(
      scan(
        [
          "export const include: string = 'CLAS/OCL';",
          "export const module: string = 'FUNC';",
        ].join('\n'),
      ),
      [
        "src/__typeCodeScanFixture__/fixture.ts:1 'CLAS/OCL' — contextual type string is not made of codes, main types or search names of the tables",
        "src/__typeCodeScanFixture__/fixture.ts:2 'FUNC' — contextual type string is not made of codes, main types or search names of the tables",
      ],
    );
  });

  it('passes a comment naming an ABAP Unit run type no type table lists', () => {
    assertEqual(
      scan(
        [
          '/** Runs a class include, `CLAS/OCL`, or a CDS view, `DDLS/DF`. */',
          'export const x = 1;',
        ].join('\n'),
      ),
      [],
    );
  });

  it('fails a comment naming a code neither the tables nor the run registry hold', () => {
    assertEqual(
      scan(['export const x = 1;', '// Runs a `CLAS/OCT` include.'].join('\n')),
      [
        "src/__typeCodeScanFixture__/fixture.ts:2 'CLAS/OCT' — named in a comment, not a code of the tables",
      ],
    );
  });

  it('passes a comment naming a code of the tables', () => {
    assertEqual(
      scan(
        ['/** Reads a `CLAS/OC` class. */', 'export const x = 1;'].join('\n'),
      ),
      [],
    );
  });

  it('fails a comment naming a code no table holds', () => {
    assertEqual(
      scan(['export const x = 1;', '// Reads a `CLAS/OM` method.'].join('\n')),
      [
        "src/__typeCodeScanFixture__/fixture.ts:2 'CLAS/OM' — named in a comment, not a code of the tables",
      ],
    );
  });

  it('passes a code of the tables inside a longer string or a template span', () => {
    assertEqual(
      scan(
        [
          'export const reference = (name: string) =>',
          `  \`<adtcore:objectReference adtcore:name="${SUBSTITUTION}" adtcore:type="FUGR/I"/>\`;`,
          "export const message = 'pass a code, e.g. CLAS/OC or PROG/P';",
        ].join('\n'),
      ),
      [],
    );
  });

  it('fails a code no table holds inside a template span, naming its line', () => {
    assertEqual(
      scan(
        [
          'export const reference = (name: string) =>',
          `  \`<adtcore:objectReference adtcore:name="${SUBSTITUTION}"`,
          '    adtcore:type="FUGR/ZZ"/>`;',
        ].join('\n'),
      ),
      [
        "src/__typeCodeScanFixture__/fixture.ts:3 'FUGR/ZZ' — inside a string, not a code of the tables",
      ],
    );
  });

  it('passes keys, comparisons and type arguments typed by the codes', () => {
    assertEqual(
      scan(
        [
          'import type {',
          '  AdtTypeCode,',
          '  IObjectReference,',
          "} from '@mcp-abap-adt/interfaces-adt';",
          'export const keyed = {',
          "  'CLAS/OC': 1,",
          '} satisfies Partial<Record<AdtTypeCode, number>>;',
          'export function isClass(code: AdtTypeCode): boolean {',
          "  return code === 'CLAS/OC';",
          '}',
          "export type Reference = IObjectReference<'FUGR/FF'>;",
        ].join('\n'),
      ),
      [],
    );
  });

  it('fails a key, a comparison and a literal type not typed by the codes', () => {
    assertEqual(
      scan(
        [
          "export const keyed = { 'CLAS/OC': 1 };",
          "export const isClass = (code: string) => code === 'CLAS/OC';",
          "export type Code = 'CLAS/OC';",
        ].join('\n'),
      ),
      [
        "src/__typeCodeScanFixture__/fixture.ts:1 'CLAS/OC' — a property name whose object is not keyed by the code types",
        "src/__typeCodeScanFixture__/fixture.ts:2 'CLAS/OC' — compared with string, which is not made of codes, main types or search names of the tables",
        "src/__typeCodeScanFixture__/fixture.ts:3 'CLAS/OC' — a literal type outside a type argument constrained to the code types",
      ],
    );
  });
});
