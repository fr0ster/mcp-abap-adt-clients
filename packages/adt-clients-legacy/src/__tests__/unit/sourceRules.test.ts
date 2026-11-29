/**
 * The forbidden forms of #304 in this package's production `src` (casts,
 * `any`, hand-narrowed values, regular expressions, type predicates), read by
 * `tools/sourceRules.js` — the same definition the inventory uses. None is
 * left, and none may come back: every finding is listed with its place.
 */

import * as path from 'node:path';
import { describe, it } from 'node:test';
import { assertEqual } from '../../../../adt-clients/src/__tests__/helpers/assertions';
import { sourceDirOf } from '../../../../adt-clients/src/__tests__/helpers/packagePaths';

interface IFinding {
  file: string;
  line: number;
  column: number;
  rule: string;
  kind: string;
  text: string;
}
const rules = require(
  `${sourceDirOf(__dirname)}/../../../../../tools/sourceRules.js`,
) as {
  findForbidden(tsconfigPath: string): IFinding[];
};

describe('source rules (#304)', () => {
  it('finds no cast, any, hand-narrowed value, regex or typed predicate', () => {
    const findings = rules.findForbidden(
      path.resolve(sourceDirOf(__dirname), '../../../tsconfig.json'),
    );
    assertEqual(
      findings.map((f) => `${f.file}:${f.line} ${f.rule}/${f.kind} ${f.text}`),
      [],
    );
  });
});
