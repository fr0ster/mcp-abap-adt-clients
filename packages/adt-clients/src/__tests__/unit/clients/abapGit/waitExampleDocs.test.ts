/**
 * The cloud-wait example of CLIENT_API_REFERENCE.md ("AbapGit") unlinks only
 * after the run is this pull's: a log link other than the one before the POST
 * and a terminal status — the rule the new forms' section states. A wait on
 * `status === 'R'` alone takes the previous run's terminal status for this one.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, it } from 'node:test';
import {
  assertCompare,
  assertContains,
  assertNotContains,
} from '../../../helpers/assertions';
import { sourceDirOf } from '../../../helpers/packagePaths';

const DOC = fs.readFileSync(
  path.resolve(
    sourceDirOf(__dirname),
    '../../../../../docs/usage/CLIENT_API_REFERENCE.md',
  ),
  'utf8',
);

describe('the abapGit wait example', () => {
  const start = DOC.indexOf('### AbapGit (ADT-integrated)');
  const block = DOC.slice(
    start,
    DOC.indexOf('```\n', DOC.indexOf('```typescript', start) + 3),
  );

  it('requires a new log link and a terminal status before unlink', () => {
    const guard = block.indexOf('if (!finished)');
    const unlink = block.indexOf('abapGit.unlink(');
    assertContains(block, 'const before = linked.logLink;');
    assertContains(block, "['S', 'W', 'E', 'A']");
    assertContains(block, 'const fresh = (r: typeof repo) =>');
    assertCompare(guard, '>', 0);
    assertCompare(unlink, '>', guard);
    assertContains(
      block,
      'r.logLink !== undefined && r.logLink !== before && terminal(r.status)',
    );
    assertNotContains(block, 'repo.logLink !== before && terminal');
    assertNotContains(block, "while (repo.status === 'R'");
  });
});
