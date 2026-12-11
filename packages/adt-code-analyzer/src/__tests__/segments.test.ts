/**
 * The segment walk over one source: a handler's body walked to its end or
 * to a top-level `INCLUDE`, then on in the included source and back after
 * the `INCLUDE` statement, by `handler`'s own end rule.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { continueWalk, handlerWalk, resumeWalk } from '../scanner/segments';
import type { FullAddress, GetHandlers, WalkStep } from '../types';
import { fixture } from './helpers/fixtures';

const INCLUDE = '/sap/bc/adt/programs/programs/zprobe_evt_abbr/source/main';
const NONE: GetHandlers = [];
const MAIN = fixture('report-events.abap.txt');

const at = (name: string): FullAddress => ({
  include: INCLUDE,
  type: 'PROG/PE',
  name,
  scope: [],
  side: 'implementation',
  occurrence: 1,
});
const SCREEN = at('AT SELECTION-SCREEN');
const link = (program: string) =>
  `/sap/bc/adt/programs/includes/${program}/source/main`;
/** The handler's address, its include the walked source's. */
const walking = (program: string): FullAddress => ({
  ...SCREEN,
  include: link(program),
});
const I1 = walking('zprobe_evt_abbr_i1');
const I3 = walking('zprobe_evt_abbr_i3');
const ZX = walking('zx');
const lines = (...text: string[]) => text.join('\n');

/** The step's lines, header and next, or its refusal's code. */
function stepped(step: WalkStep) {
  if (step.kind !== 'ok') return { code: step.refusal.code };
  return {
    lines: `${step.firstLine}-${step.lastLine}`,
    header: step.header,
    next: step.next,
  };
}

describe('handlerWalk', () => {
  it('walks AT SELECTION-SCREEN to its INCLUDE, then resumes after it', () => {
    const first = handlerWalk(MAIN, SCREEN, 1, NONE, [SCREEN.name]);
    assert.deepEqual(stepped(first), {
      lines: '29-31',
      header: 'AT SELECTION-SCREEN',
      next: {
        kind: 'include',
        includes: [{ name: 'ZPROBE_EVT_ABBR_I1', ifFound: false }],
        line: 31,
        resumeAt: 28,
      },
    });
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    assert.deepEqual(
      stepped(resumeWalk(MAIN, SCREEN, first.next.resumeAt, NONE)),
      {
        lines: '32-32',
        header: undefined,
        next: { kind: 'end', closed: true, line: 33 },
      },
    );
  });

  it("refuses as handler refuses: the handler's own refusals", () => {
    assert.deepEqual(
      stepped(handlerWalk(MAIN, at('AT USER-COMMAND'), 1, NONE, [])),
      { code: 'event_not_found' },
    );
    const nested = lines(
      'AT SELECTION-SCREEN.',
      '  DEFINE m.',
      'END-OF-DEFINITION.',
    );
    assert.deepEqual(stepped(handlerWalk(nested, SCREEN, 1, NONE, [])), {
      code: 'bad_nesting',
    });
  });
});

describe('continueWalk', () => {
  it('walks i1 to its INCLUDE of i2, then resumes on line 3', () => {
    const text = fixture('report-events-i1.abap.txt');
    const first = continueWalk(text, I1, NONE);
    assert.deepEqual(stepped(first), {
      lines: '1-2',
      header: undefined,
      next: {
        kind: 'include',
        includes: [{ name: 'ZPROBE_EVT_ABBR_I2', ifFound: false }],
        line: 2,
        resumeAt: 2,
      },
    });
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    assert.deepEqual(stepped(resumeWalk(text, I1, first.next.resumeAt, NONE)), {
      lines: '3-3',
      header: undefined,
      next: { kind: 'end', closed: false },
    });
  });

  it('ends i3 before the statement that opens AT USER-COMMAND', () => {
    assert.deepEqual(
      stepped(continueWalk(fixture('report-events-i3.abap.txt'), I3, NONE)),
      {
        lines: '1-1',
        header: undefined,
        next: { kind: 'end', closed: true, line: 2 },
      },
    );
  });

  it('gives an empty step when the first statement ends the handler', () => {
    const step = continueWalk(
      lines('AT USER-COMMAND.', '  CHECK 1 = 1.'),
      ZX,
      NONE,
    );
    assert.ok(step.kind === 'ok');
    assert.ok(step.lastLine < step.firstLine);
    assert.deepEqual(step.next, { kind: 'end', closed: true, line: 1 });
  });

  it('gives an empty step for a source with no statement', () => {
    const step = continueWalk('* nothing here', ZX, NONE);
    assert.ok(step.kind === 'ok');
    assert.ok(step.lastLine < step.firstLine);
    assert.deepEqual(step.next, { kind: 'end', closed: false });
  });

  it('refuses a block opener inside the body bad_nesting', () => {
    assert.deepEqual(
      stepped(
        continueWalk(
          lines('CHECK 1 = 1.', 'INTERFACE lif.', 'ENDINTERFACE.'),
          ZX,
          NONE,
        ),
      ),
      { code: 'bad_nesting' },
    );
  });

  it("names the walked source's include in a bad_nesting refusal", () => {
    const step = continueWalk(lines('CHECK 1 = 1.', 'DEFINE m.'), ZX, NONE);
    assert.ok(step.kind === 'refusal' && step.refusal.code === 'bad_nesting');
    assert.equal(step.refusal.address.include, link('zx'));
    assert.equal(step.refusal.line, 2);
  });

  it('refuses a terminator that closes nothing unbalanced, naming the walked source', () => {
    const step = continueWalk(lines('CHECK 1 = 1.', 'ENDFORM.'), ZX, NONE);
    assert.ok(step.kind === 'refusal' && step.refusal.code === 'unbalanced');
    assert.equal(step.refusal.address.include, link('zx'));
    assert.equal(step.refusal.line, 2);
  });

  it('ends at a FORM opener', () => {
    assert.deepEqual(
      stepped(
        continueWalk(lines('CHECK 1 = 1.', 'FORM f.', 'ENDFORM.'), ZX, NONE),
      ),
      {
        lines: '1-1',
        header: undefined,
        next: { kind: 'end', closed: true, line: 2 },
      },
    );
  });
});

describe('resumeWalk', () => {
  it('starts on the line after the INCLUDE statement’s period, a comment line included', () => {
    const text = lines(
      'START-OF-SELECTION.',
      '  WRITE a.',
      '  INCLUDE zi.',
      '* a comment',
      '  WRITE b.',
    );
    const first = handlerWalk(text, at('START-OF-SELECTION'), 1, NONE, []);
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    assert.equal(`${first.firstLine}-${first.lastLine}`, '1-3');
    assert.deepEqual(
      stepped(resumeWalk(text, SCREEN, first.next.resumeAt, NONE)),
      { lines: '4-5', header: undefined, next: { kind: 'end', closed: false } },
    );
  });

  it('leaves a statement on the INCLUDE line to the step before: the resumed step is empty', () => {
    const text = lines(
      'START-OF-SELECTION.',
      '  INCLUDE zi. WRITE b.',
      'END-OF-SELECTION.',
    );
    const first = handlerWalk(text, at('START-OF-SELECTION'), 1, NONE, []);
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    const resumed = resumeWalk(text, SCREEN, first.next.resumeAt, NONE);
    assert.ok(resumed.kind === 'ok');
    assert.equal(resumed.firstLine, 3);
    assert.ok(resumed.lastLine < resumed.firstLine);
    assert.deepEqual(resumed.next, { kind: 'end', closed: true, line: 3 });
  });
});

describe('what is no include step', () => {
  it('a commented INCLUDE and an INCLUDE in a literal', () => {
    const text = lines(
      'AT SELECTION-SCREEN.',
      '* INCLUDE zx.',
      "  WRITE 'INCLUDE zx.'.",
      '  CHECK 1 = 1.',
    );
    assert.deepEqual(stepped(handlerWalk(text, SCREEN, 1, NONE, [])), {
      lines: '1-4',
      header: 'AT SELECTION-SCREEN',
      next: { kind: 'end', closed: false },
    });
  });

  it('INCLUDE TYPE and INCLUDE STRUCTURE', () => {
    const text = lines(
      'AT SELECTION-SCREEN.',
      '  TYPES BEGIN OF ty.',
      '  INCLUDE TYPE ty_a.',
      '  INCLUDE STRUCTURE ty_b.',
      '  TYPES END OF ty.',
    );
    assert.deepEqual(stepped(handlerWalk(text, SCREEN, 1, NONE, [])), {
      lines: '1-5',
      header: 'AT SELECTION-SCREEN',
      next: { kind: 'end', closed: false },
    });
  });
});

describe('INCLUDE … IF FOUND', () => {
  it('gives ifFound: true', () => {
    const step = continueWalk(
      lines('CHECK 1 = 1.', 'INCLUDE zx IF FOUND.'),
      ZX,
      NONE,
    );
    assert.deepEqual(stepped(step), {
      lines: '1-2',
      header: undefined,
      next: {
        kind: 'include',
        includes: [{ name: 'ZX', ifFound: true }],
        line: 2,
        resumeAt: 2,
      },
    });
  });
});

describe('a chained INCLUDE', () => {
  const chained = (statement: string) =>
    handlerWalk(
      lines(
        'AT SELECTION-SCREEN.',
        '  CHECK 1 = 1.',
        statement,
        '  CHECK 2 = 2.',
      ),
      SCREEN,
      1,
      NONE,
      [],
    );

  it('yields every include, in order', () => {
    assert.deepEqual(stepped(chained('  INCLUDE: za, zb.')), {
      lines: '1-3',
      header: 'AT SELECTION-SCREEN',
      next: {
        kind: 'include',
        includes: [
          { name: 'ZA', ifFound: false },
          { name: 'ZB', ifFound: false },
        ],
        line: 3,
        resumeAt: 3,
      },
    });
  });

  it('reads IF FOUND per part', () => {
    const step = chained('  INCLUDE: za IF FOUND, zb.');
    assert.ok(step.kind === 'ok' && step.next.kind === 'include');
    assert.deepEqual(step.next.includes, [
      { name: 'ZA', ifFound: true },
      { name: 'ZB', ifFound: false },
    ]);
  });
});
