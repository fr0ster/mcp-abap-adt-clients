import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { IUtilResults } from '@mcp-abap-adt/interfaces-adt';
import { type AdtUtilResults, AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { rawDocument } from '../../../utils/resultStrategy';
import {
  assertCompare,
  assertContains,
  assertEqual,
  assertNotContains,
} from '../../helpers/assertions';
import { sourceDirOf } from '../../helpers/packagePaths';

/**
 * The invariant 19.0.0 is built on: a member answers the contract, and what the
 * result *is* comes from an injected reading.
 *
 * Until 44.0.0 of `@mcp-abap-adt/interfaces`, fifteen members were typed
 * `IAdtResponse<string>` — the contract had chosen, so no reading could be
 * offered for them. This asserts that none of that is left: every member that
 * makes a request names a slot, and the only members that name none are the
 * three that make no request at all.
 */
describe('AdtUtils readings', () => {
  const source = readFileSync(
    join(sourceDirOf(__dirname), '../../../core/shared/AdtUtils.ts'),
    'utf-8',
  );

  it('pins no member result to a document', () => {
    assertNotContains(source, 'Promise<IAdtResponse<string>>');
  });

  /**
   * The two element-info reads and `getTypeStructure` are
   * the members whose reading cannot be injected yet: `IUtilResults` of interfaces-adt has no slot for
   * them, and a slot added here would make `getUtils` take a wider set than
   * the one a consumer composes from the contract package. They answer the
   * document as it came until the contract names the slot; every other
   * member stays held.
   */
  const AWAITING_ITS_SLOT = [
    'getStructureElementInfo',
    'getServiceDefinitionElementInfo',
    'getTypeStructure',
  ];

  it('reads every answer through the injected set, never a fixed strategy', () => {
    const members = source.split('\n  async ').slice(1);
    const fixed = members
      .filter((member) => !AWAITING_ITS_SLOT.some((n) => member.startsWith(n)))
      .flatMap((member) =>
        member
          .split('\n')
          .filter((line) => /^\s{6}\w/.test(line))
          .filter((line) =>
            /^\s+(rawDocument|nothing|util[A-Z]\w*)[,)]/.test(line),
          ),
      );
    assertEqual(fixed, []);
  });

  it('the member awaiting its slot answers the document, and only it', () => {
    const awaiting = source
      .split('\n  async ')
      .slice(1)
      .filter((member) =>
        member.split('\n').some((line) => /^\s{6}rawDocument[,)]/.test(line)),
      )
      .map((member) => member.slice(0, member.indexOf('<')));
    assertEqual(awaiting, AWAITING_ITS_SLOT);
  });

  it('names a slot for each of the twenty-four members that make a request', () => {
    const named = new Set(
      [...source.matchAll(/this\.results\.(\w+)/g)].map((m) => m[1]),
    );

    assertEqual([...named].sort(), Object.keys(utilDocuments).sort());
    assert.equal(named.size, 24);
  });

  it('ships a default for every slot', () => {
    const shipped = Object.values(utilDocuments);
    for (const reading of shipped) {
      assert.equal(typeof reading, 'function');
    }
    // Every default is the document. The parses that were defaults — search
    // hits, the type catalogue, the tree level, the inactive list, the run id —
    // are strategies (the tests' readings) a caller passes.
    for (const reading of shipped) {
      assert.equal(reading, rawDocument);
    }
    // `satisfies`, so the shipped set is assignable to the contract it fills.
    const asContract: IUtilResults = utilDocuments;
    const asTaken: AdtUtilResults = utilDocuments;
    assert.equal(asTaken.navigationTarget, rawDocument);
    assert.equal(asContract.activation, utilDocuments.activation);
  });

  it("hands every answer to the caller's error strategy", () => {
    // One `answering` per request-making member, and each passes the caller's
    // `analyse` through — a member that dropped it would judge the answer by
    // the library's verdict alone, with no way for the caller to say otherwise.
    const calls = source.split('return answering(').slice(1);
    assertCompare(calls.length, '>', 0);
    for (const call of calls) {
      const body = call.slice(0, call.indexOf('\n    );'));
      assertContains(body, 'options?.analyse');
    }
  });

  it('leaves the three members that make no request without one', () => {
    const surface = AdtUtils.prototype as unknown as Record<string, unknown>;
    for (const name of [
      'modifyWhereUsedScope',
      'supportsSourceCode',
      'getObjectSourceUri',
    ]) {
      assert.equal(typeof surface[name], 'function');
    }
  });
});
