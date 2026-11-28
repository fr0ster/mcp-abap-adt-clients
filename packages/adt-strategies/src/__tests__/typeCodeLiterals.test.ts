/**
 * An ADT type code in the strategies package's production source is typed by the
 * tables of `@mcp-abap-adt/interfaces-adt`, and a code named in a comment is
 * a code of the tables (`typeCodeScan.ts` has the rules). The program is
 * built from this package's own `tsconfig.json`.
 *
 * What looks like a code and is not one goes into ALLOWED, with its reason;
 * an entry that matches no finding fails too, so the list cannot rot.
 */

import { join } from 'node:path';
import { describe, it } from 'node:test';
import { assertEqual } from '../../../adt-clients/src/__tests__/helpers/assertions';
import {
  productionFiles,
  typeCodeFindings,
} from '../../../adt-clients/src/__tests__/unit/typeCodeScan';
import { PACKAGE_ROOT } from './paths';

const ROOT = PACKAGE_ROOT;
const TSCONFIG = join(ROOT, 'tsconfig.json');

/** `<file>:<literal or word>` → why it is not a type code. */
const ALLOWED: ReadonlyMap<string, string> = new Map([
  [
    'src/results/answeredObject.ts:PROG/PS',
    'An example of a code no table holds, which an answer may carry and `unknownType` exists for: the comment explains exactly that.',
  ],
  [
    'src/results/answeredObject.ts:CLAS/OM',
    'An example of a code no table holds, which an answer may carry and `unknownType` exists for: the comment explains exactly that.',
  ],
]);

describe('type codes in production source come from the tables', () => {
  const findings = typeCodeFindings(
    ROOT,
    TSCONFIG,
    productionFiles(join(ROOT, 'src')),
  );

  it('types every code literal and names only table codes in comments', () => {
    assertEqual(
      findings
        .filter((finding) => !ALLOWED.has(finding.key))
        .map((finding) => finding.line),
      [],
    );
  });

  it('keeps no allow-list entry that matches no finding', () => {
    const keys = new Set(findings.map((finding) => finding.key));
    assertEqual(
      [...ALLOWED.keys()].filter((key) => !keys.has(key)),
      [],
    );
  });
});
