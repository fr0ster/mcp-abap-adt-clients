/**
 * The write path's calls without requests (spec §4.2, "Per call"): `member`
 * and `insertion`, over the recorded outlines and the locked `part`'s
 * results; a recording connection that fails on any request.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  Located,
  LocatedPart,
  SourceObject,
  SourceOutline,
} from '../types';
import { fixture } from './helpers/fixtures';
import {
  CLASS_MAIN,
  D01,
  INCLUDE,
  MODULE,
  P01,
  PROGRAM,
  world,
} from './helpers/scenarios';

const PROG: SourceObject = { type: 'PROG/P', name: 'ZPROG' };
const FUGR: SourceObject = { type: 'FUGR/F', name: 'ZFG' };
const CLAS: SourceObject = { type: 'CLAS/OC', name: 'ZMCP_D1_276D_CL' };

async function outlineOf(object: SourceObject): Promise<SourceOutline> {
  const outline = await world().analyzer.outline(object, {
    version: 'inactive',
  });
  if (outline.kind !== 'ok') throw new Error('no outline');
  return outline.value;
}
/** An analyzer whose connection fails on any request: these calls make none. */
function silent() {
  const { connection, analyzer } = world();
  return { connection, analyzer };
}
function code<T>(result: Located<T>) {
  if (result.kind === 'ok') return 'ok';
  if (result.kind === 'sap') return 'sap';
  const { message: _message, ...payload } = result.refusal;
  return payload;
}

describe('member', () => {
  it('a listed include, an element’s include, a class local include with no element, a module', async () => {
    const program = await outlineOf(PROG);
    const group = await outlineOf(FUGR);
    const klass = await outlineOf(CLAS);
    const { connection, analyzer } = silent();
    assert.equal(
      code(analyzer.member(PROG, INCLUDE, { outline: program })),
      'ok',
    );
    assert.equal(
      code(analyzer.member(PROG, PROGRAM, { outline: program })),
      'ok',
    );
    assert.equal(code(analyzer.member(FUGR, D01, { outline: group })), 'ok');
    assert.equal(code(analyzer.member(FUGR, MODULE, { outline: group })), 'ok');
    assert.equal(
      code(
        analyzer.member(
          CLAS,
          '/sap/bc/adt/oo/classes/zmcp_d1_276d_cl/includes/testclasses',
          { outline: klass },
        ),
      ),
      'ok',
    );
    assert.equal(
      code(analyzer.member(CLAS, CLASS_MAIN, { outline: klass })),
      'ok',
    );
    assert.deepEqual(connection.lines(), []);
  });
  it('an include of another program: include_not_member', async () => {
    const program = await outlineOf(PROG);
    const other = '/sap/bc/adt/programs/includes/zother/source/main';
    assert.deepEqual(
      code(silent().analyzer.member(PROG, other, { outline: program })),
      {
        code: 'include_not_member',
        include: other,
        object: PROG,
      },
    );
    assert.deepEqual(
      code(silent().analyzer.member(FUGR, P01, { outline: program })),
      {
        code: 'include_not_member',
        include: P01,
        object: FUGR,
      },
    );
  });
});

describe('insertion', () => {
  const text = fixture('zprog.abap.txt');
  const source = { include: PROGRAM, text };
  async function located() {
    const outline = await outlineOf(PROG);
    const parts = await world().analyzer.part(
      PROG,
      [
        { address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } },
        { address: { type: 'PROG/PL', name: 'LCL', side: 'implementation' } },
        { address: { type: 'PROG/PN', name: 'LIF' } },
      ],
      { version: 'inactive', source, outline },
    );
    if (parts.kind !== 'ok') throw new Error('not located');
    return { outline, parts: parts.value };
  }
  const lcl = { address: { type: 'PROG/PL', name: 'LCL' } };

  it('each anchor kind; no request', async () => {
    const { outline, parts } = await located();
    const [definition, implementation, lif] = parts;
    const { connection, analyzer } = silent();
    const form = analyzer.insertion(
      PROG,
      { include: PROGRAM },
      { type: 'form', name: 'NEW_FORM' },
      { source, outline, located: [] },
    );
    assert.deepEqual(form.kind === 'ok' && form.value.anchors, {
      kind: 'include',
      afterLine: 33,
    });
    const method = analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'STOP', section: 'public' },
      {
        source,
        outline,
        located: [definition ?? assert.fail(), implementation ?? assert.fail()],
      },
    );
    assert.deepEqual(method.kind === 'ok' && method.value.anchors, {
      kind: 'class',
      definitionAfterLine: 9,
      implementationBeforeLine: 17,
    });
    const interfaceMethod = analyzer.insertion(
      PROG,
      { address: { type: 'PROG/PN', name: 'LIF' } },
      { type: 'method', name: 'UNDO' },
      {
        source,
        outline,
        located: [lif ?? assert.fail()],
      },
    );
    assert.deepEqual(
      interfaceMethod.kind === 'ok' && interfaceMethod.value.anchors,
      { kind: 'interface', definitionBeforeLine: 4 },
    );
    assert.deepEqual(connection.lines(), []);
  });
  it('a name the container’s scope holds: already_exists', async () => {
    const { outline, parts } = await located();
    const [definition, implementation] = parts;
    const { analyzer } = silent();
    assert.deepEqual(
      code(
        analyzer.insertion(
          PROG,
          { include: PROGRAM },
          { type: 'form', name: 'calc' },
          { source, outline, located: [] },
        ),
      ),
      {
        code: 'already_exists',
        address: {
          include: PROGRAM,
          type: 'PROG/PU',
          name: 'CALC',
          scope: [],
          side: 'implementation',
        },
      },
    );
    const existing = analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'GO', section: 'public' },
      {
        source,
        outline,
        located: [definition ?? assert.fail(), implementation ?? assert.fail()],
      },
    );
    assert.equal(
      existing.kind === 'refusal' && existing.refusal.code,
      'already_exists',
    );
  });
  it('a missing section: section_missing', async () => {
    const { outline, parts } = await located();
    const [definition, implementation] = parts;
    const result = silent().analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'STOP', section: 'private' },
      {
        source,
        outline,
        located: [definition ?? assert.fail(), implementation ?? assert.fail()],
      },
    );
    assert.equal(
      result.kind === 'refusal' && result.refusal.code,
      'section_missing',
    );
  });
  it('a side answered in another include: spans_includes naming both, no request; another refusal as it is', async () => {
    const { outline, parts } = await located();
    const [definition] = parts;
    const moved: Located<LocatedPart> = {
      kind: 'refusal',
      refusal: {
        code: 'start_mismatch',
        message: '',
        address: {
          include: PROGRAM,
          type: 'PROG/PL',
          name: 'LCL',
          scope: [],
          side: 'implementation',
        },
        field: 'include',
        line: 2,
        answered_include: INCLUDE,
      },
    };
    const { connection, analyzer } = silent();
    const split = analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'STOP', section: 'public' },
      {
        source,
        outline,
        located: [definition ?? assert.fail(), moved],
      },
    );
    assert.deepEqual(code(split), {
      code: 'spans_includes',
      includes: [PROGRAM, INCLUDE],
    });
    const other: Located<LocatedPart> = {
      kind: 'refusal',
      refusal: {
        code: 'no_end',
        message: '',
        address: {
          include: PROGRAM,
          type: 'PROG/PL',
          name: 'LCL',
          scope: [],
          side: 'implementation',
        },
      },
    };
    const passed = analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'STOP', section: 'public' },
      {
        source,
        outline,
        located: [definition ?? assert.fail(), other],
      },
    );
    assert.equal(passed, other);
    assert.deepEqual(connection.lines(), []);
  });
  it('a shared ENDCLASS line: shares_lines', async () => {
    const shared = text.replace(
      '  ENDMETHOD.\nENDCLASS.\nDATA',
      '  ENDMETHOD. ENDCLASS.\nDATA',
    );
    const outline = await outlineOf(PROG);
    const parts = await world().analyzer.part(
      PROG,
      [
        { address: { type: 'PROG/PL', name: 'LCL', side: 'definition' } },
        { address: { type: 'PROG/PL', name: 'LCL', side: 'implementation' } },
      ],
      {
        version: 'inactive',
        source: { include: PROGRAM, text: shared },
        outline,
      },
    );
    if (parts.kind !== 'ok') return assert.fail('not located');
    const result = silent().analyzer.insertion(
      PROG,
      lcl,
      { type: 'method', name: 'STOP', section: 'public' },
      {
        source: { include: PROGRAM, text: shared },
        outline,
        located: parts.value,
      },
    );
    assert.equal(
      result.kind === 'refusal' && result.refusal.code,
      'shares_lines',
    );
  });
});
