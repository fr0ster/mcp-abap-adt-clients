import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  readIncludeContexts,
  readProgramLogicalDatabase,
} from '../results/programContext';

/**
 * A program's logical database and an include's main programs (the
 * analyzer's `GET` context): the recorded metadata of an on-premise program
 * and of an include, and the hand-written include fixtures of
 * `fixtures/programContext/` (README there) for one and two `contextRef`s.
 */
const CONFORMANCE = join(
  __dirname,
  '../../../adt-clients/corpus/adt/conformance',
);
const recorded = (system: string, file: string) =>
  readFileSync(join(CONFORMANCE, system, file), 'utf-8');
const fixture = (file: string) =>
  readFileSync(join(__dirname, 'fixtures/programContext', file), 'utf-8');

describe('readProgramLogicalDatabase', () => {
  it('reads the name SAP states in program:logicalDatabase', () => {
    expect(
      readProgramLogicalDatabase(
        recorded('s4-2025', 'PROG-P--zac_shr_prog--03-metadata.body.xml'),
      ),
    ).toBe('D$S');
  });

  it('reads a program metadata without program:logicalDatabase as undefined', () => {
    const full = recorded(
      's4-2025',
      'PROG-P--zac_shr_prog--03-metadata.body.xml',
    );
    const from = full.indexOf('<program:logicalDatabase>');
    const closing = '</program:logicalDatabase>';
    const to = full.indexOf(closing) + closing.length;
    const xml = full.slice(0, from) + full.slice(to);
    expect(xml).not.toContain('logicalDatabase');
    expect(readProgramLogicalDatabase(xml)).toBeUndefined();
  });

  it.each([
    ['an empty answer', ''],
    ['not XML', 'nothing'],
    ['an include metadata', fixture('include-one-context.xml')],
    [
      'a ref without a name',
      '<program:abapProgram xmlns:program="p" xmlns:adtcore="a"><program:logicalDatabase><program:ref/></program:logicalDatabase></program:abapProgram>',
    ],
  ])('%s reads as undefined', (_name, xml) => {
    expect(readProgramLogicalDatabase(xml)).toBeUndefined();
  });
});

describe('readIncludeContexts', () => {
  it('reads none from a recorded include with contextRefCount 0', () => {
    expect(
      readIncludeContexts(
        recorded('s4-2025', 'PROG-I--s0600f01--03-metadata.body.xml'),
      ),
    ).toEqual([]);
  });

  it('reads one contextRef', () => {
    expect(readIncludeContexts(fixture('include-one-context.xml'))).toEqual([
      { uri: '/sap/bc/adt/programs/programs/zprog_a', name: 'ZPROG_A' },
    ]);
  });

  it('reads two contextRefs in order', () => {
    expect(readIncludeContexts(fixture('include-two-contexts.xml'))).toEqual([
      { uri: '/sap/bc/adt/programs/programs/zprog_a', name: 'ZPROG_A' },
      { uri: '/sap/bc/adt/programs/programs/zprog_b', name: 'ZPROG_B' },
    ]);
  });

  it.each([
    ['an empty answer', ''],
    [
      'a program metadata',
      recorded('s4-2025', 'PROG-P--zac_shr_prog--03-metadata.body.xml'),
    ],
  ])('%s reads as none', (_name, xml) => {
    expect(readIncludeContexts(xml)).toEqual([]);
  });
});
