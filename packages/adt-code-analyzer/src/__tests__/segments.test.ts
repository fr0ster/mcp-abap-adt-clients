/**
 * The segment walk over one source: a handler's body walked to its end or
 * to a top-level `INCLUDE`, then on in the included source and back after
 * the `INCLUDE` statement, by `handler`'s own end rule.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  continueWalk,
  handlerWalk,
  resumeWalk,
  type WalkStep,
} from '../scanner/segments';
import type { FullAddress, GetHandlers } from '../types';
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
        name: 'ZPROBE_EVT_ABBR_I1',
        ifFound: false,
        line: 31,
        resumeAt: 28,
      },
    });
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    assert.deepEqual(
      stepped(resumeWalk(MAIN, SCREEN, first.next.resumeAt, NONE)),
      { lines: '32-32', header: undefined, next: { kind: 'end' } },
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
    const first = continueWalk(text, SCREEN, NONE);
    assert.deepEqual(stepped(first), {
      lines: '1-2',
      header: undefined,
      next: {
        kind: 'include',
        name: 'ZPROBE_EVT_ABBR_I2',
        ifFound: false,
        line: 2,
        resumeAt: 2,
      },
    });
    assert.ok(first.kind === 'ok' && first.next.kind === 'include');
    assert.deepEqual(
      stepped(resumeWalk(text, SCREEN, first.next.resumeAt, NONE)),
      { lines: '3-3', header: undefined, next: { kind: 'end' } },
    );
  });

  it('ends i3 before the statement that opens AT USER-COMMAND', () => {
    assert.deepEqual(
      stepped(continueWalk(fixture('report-events-i3.abap.txt'), SCREEN, NONE)),
      { lines: '1-1', header: undefined, next: { kind: 'end' } },
    );
  });

  it('gives an empty step when the first statement ends the handler', () => {
    const step = continueWalk(
      lines('AT USER-COMMAND.', '  CHECK 1 = 1.'),
      SCREEN,
      NONE,
    );
    assert.ok(step.kind === 'ok');
    assert.ok(step.lastLine < step.firstLine);
    assert.deepEqual(step.next, { kind: 'end' });
  });

  it('gives an empty step for a source with no statement', () => {
    const step = continueWalk('* nothing here', SCREEN, NONE);
    assert.ok(step.kind === 'ok');
    assert.ok(step.lastLine < step.firstLine);
    assert.deepEqual(step.next, { kind: 'end' });
  });

  it('refuses a block opener inside the body bad_nesting', () => {
    assert.deepEqual(
      stepped(
        continueWalk(
          lines('CHECK 1 = 1.', 'INTERFACE lif.', 'ENDINTERFACE.'),
          SCREEN,
          NONE,
        ),
      ),
      { code: 'bad_nesting' },
    );
  });

  it('ends at a FORM opener', () => {
    assert.deepEqual(
      stepped(
        continueWalk(
          lines('CHECK 1 = 1.', 'FORM f.', 'ENDFORM.'),
          SCREEN,
          NONE,
        ),
      ),
      { lines: '1-1', header: undefined, next: { kind: 'end' } },
    );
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
      next: { kind: 'end' },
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
      next: { kind: 'end' },
    });
  });
});

describe('INCLUDE … IF FOUND', () => {
  it('gives ifFound: true', () => {
    const step = continueWalk(
      lines('CHECK 1 = 1.', 'INCLUDE zx IF FOUND.'),
      SCREEN,
      NONE,
    );
    assert.deepEqual(stepped(step), {
      lines: '1-2',
      header: undefined,
      next: {
        kind: 'include',
        name: 'ZX',
        ifFound: true,
        line: 2,
        resumeAt: 2,
      },
    });
  });
});
