import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { utilDocuments } from '@mcp-abap-adt/adt-clients';
import {
  assertContains,
  assertEqual,
} from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { sourceDirOf } from '../../../../../adt-clients/src/__tests__/helpers/packagePaths';

/**
 * The legacy utils hold to the root package's invariant
 * (`everyMemberTakesAReading.test.ts` there): an override answers through the
 * injected set and the caller's error strategy, never a reading of its own.
 * Every member that sends a request is inherited today (the group activation
 * is the base's `activateObjects`), so an override that reads a slot or
 * answers a request is held to it when one is written.
 */
describe('AdtUtils readings', () => {
  const source = readFileSync(
    join(sourceDirOf(__dirname), '../../../core/shared/AdtUtilsLegacy.ts'),
    'utf-8',
  );

  it('the legacy subclass reaches only slots of the set', () => {
    const named = [...source.matchAll(/this\.results\.(\w+)/g)].map(
      (m) => m[1],
    );
    assertEqual(
      named.filter((slot) => !Object.keys(utilDocuments).includes(slot ?? '')),
      [],
    );
  });

  it("hands every answer to the caller's error strategy", () => {
    const calls = source.split('return answering(').slice(1);
    for (const call of calls) {
      const body = call.slice(0, call.indexOf('\n    );'));
      assertContains(body, 'options?.analyse');
    }
  });
});
