/**
 * Insert anchors (spec §5.6, design §7.3): each anchor kind,
 * `section_missing`, and a section's last statement or a terminator sharing
 * its line.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { anchors } from '../scanner/anchors';
import type { FullAddress, LocatedPart } from '../types';

const INCLUDE = '/sap/bc/adt/programs/programs/zp/source/main';
const lines = (...text: string[]) => text.join('\n');
const part = (
  text: string,
  side: FullAddress['side'],
  firstLine: number,
  lastLine: number,
  type = 'PROG/PL',
): LocatedPart => ({
  address: { include: INCLUDE, type, name: 'LCL', scope: [], side },
  include: INCLUDE,
  text,
  firstLine,
  lastLine,
  shares: 'none',
});
function anchored(result: ReturnType<typeof anchors>) {
  if (result.kind === 'ok') return result.anchors;
  const { code, message: _message, ...payload } = result.refusal;
  return { code, ...payload };
}

const CLASS = lines(
  'CLASS lcl DEFINITION.', //   1
  '  PUBLIC SECTION.', //       2
  '    METHODS a.', //          3
  '  PROTECTED SECTION.', //    4
  '  PRIVATE SECTION.', //      5
  '    DATA x TYPE i.', //      6
  '    DATA y TYPE i.', //      7
  'ENDCLASS.', //               8
  'CLASS lcl IMPLEMENTATION.', // 9
  '  METHOD a.', //             10
  '  ENDMETHOD.', //            11
  'ENDCLASS.', //               12
  '* trailing comment', //      13
);
const container = (text: string) => ({
  kind: 'class' as const,
  definition: part(text, 'definition', 1, 8),
  implementation: part(text, 'implementation', 9, 12),
});

describe('anchors', () => {
  it('an include: after its last statement, before trailing comment lines', () => {
    assert.deepEqual(
      anchored(
        anchors(CLASS, { kind: 'include' }, { type: 'form', name: 'F' }),
      ),
      {
        kind: 'include',
        afterLine: 12,
      },
    );
    assert.deepEqual(
      anchored(
        anchors(
          '* only a comment\n',
          { kind: 'include' },
          { type: 'form', name: 'F' },
        ),
      ),
      {
        kind: 'include',
        afterLine: 0,
      },
    );
  });
  it('a class method: after the section’s last statement, before the implementation’s ENDCLASS', () => {
    assert.deepEqual(
      anchored(
        anchors(CLASS, container(CLASS), {
          type: 'method',
          name: 'B',
          section: 'public',
        }),
      ),
      {
        kind: 'class',
        definitionAfterLine: 3,
        implementationBeforeLine: 12,
      },
    );
    assert.deepEqual(
      anchored(
        anchors(CLASS, container(CLASS), {
          type: 'method',
          name: 'B',
          section: 'private',
        }),
      ),
      {
        kind: 'class',
        definitionAfterLine: 7,
        implementationBeforeLine: 12,
      },
    );
  });
  it('an empty section: after the SECTION statement', () => {
    assert.deepEqual(
      anchored(
        anchors(CLASS, container(CLASS), {
          type: 'method',
          name: 'B',
          section: 'protected',
        }),
      ),
      {
        kind: 'class',
        definitionAfterLine: 4,
        implementationBeforeLine: 12,
      },
    );
  });
  it('a section the definition lacks: section_missing', () => {
    const text = CLASS.replace('  PROTECTED SECTION.\n', '');
    const missing = {
      kind: 'class' as const,
      definition: part(text, 'definition', 1, 7),
      implementation: part(text, 'implementation', 8, 11),
    };
    assert.deepEqual(
      anchored(
        anchors(text, missing, {
          type: 'method',
          name: 'B',
          section: 'protected',
        }),
      ),
      {
        code: 'section_missing',
        address: missing.definition.address,
        section: 'protected',
      },
    );
  });
  it('a shared ENDCLASS line: shares_lines', () => {
    const text = CLASS.replace(
      '  ENDMETHOD.\nENDCLASS.',
      '  ENDMETHOD. ENDCLASS.',
    );
    const shared = {
      kind: 'class' as const,
      definition: part(text, 'definition', 1, 8),
      implementation: part(text, 'implementation', 9, 11),
    };
    assert.deepEqual(
      anchored(
        anchors(text, shared, { type: 'method', name: 'B', section: 'public' }),
      ),
      {
        code: 'shares_lines',
        address: shared.implementation.address,
        shares: 'line',
      },
    );
  });
  it('a section’s last statement sharing its line: shares_lines', () => {
    const text = CLASS.replace(
      '    METHODS a.\n  PROTECTED SECTION.',
      '    METHODS a. PROTECTED SECTION.',
    );
    const shared = {
      kind: 'class' as const,
      definition: part(text, 'definition', 1, 7),
      implementation: part(text, 'implementation', 8, 11),
    };
    assert.deepEqual(
      anchored(
        anchors(text, shared, { type: 'method', name: 'B', section: 'public' }),
      ),
      {
        code: 'shares_lines',
        address: shared.definition.address,
        shares: 'line',
      },
    );
  });
  it('an interface method: before ENDINTERFACE; a shared ENDINTERFACE refused', () => {
    const text = lines('INTERFACE lif.', '  METHODS a.', 'ENDINTERFACE.');
    const definition = part(text, 'definition', 1, 3, 'PROG/PN');
    assert.deepEqual(
      anchored(
        anchors(
          text,
          { kind: 'interface', definition },
          { type: 'method', name: 'B' },
        ),
      ),
      {
        kind: 'interface',
        definitionBeforeLine: 3,
      },
    );
    const sharedText = lines('INTERFACE lif.', '  METHODS a. ENDINTERFACE.');
    const sharedDefinition = part(sharedText, 'definition', 1, 2, 'PROG/PN');
    assert.deepEqual(
      anchored(
        anchors(
          sharedText,
          { kind: 'interface', definition: sharedDefinition },
          { type: 'method', name: 'B' },
        ),
      ),
      {
        code: 'shares_lines',
        address: sharedDefinition.address,
        shares: 'line',
      },
    );
  });
});
