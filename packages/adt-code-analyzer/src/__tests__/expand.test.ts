/**
 * `expand` (#353) over a recording connection: an event handler whose body
 * crosses `INCLUDE` answered as ordered segments with their origin —
 * depth-first, each include read once, an unreadable include a gap, an
 * absent `INCLUDE … IF FOUND` nothing.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { encodeRef } from '../ref';
import { blockEndScanner } from '../scanner';
import type {
  BlockEndScanner,
  ExpandedPart,
  FullAddress,
  Located,
  Segment,
  SourceObject,
  Target,
} from '../types';
import { fixture } from './helpers/fixtures';
import {
  E01,
  F01,
  groupEvents,
  REPORT,
  REPORT_I1,
  REPORT_I2,
  REPORT_I3,
  world,
} from './helpers/scenarios';

const REPORT_PROG: SourceObject = { type: 'PROG/P', name: 'ZPROBE_EVT_ABBR' };
const FUGR: SourceObject = { type: 'FUGR/F', name: 'ZFG' };
const SOURCE = (include: string) => `GET ${include}?version=active`;
const REPORT_OUTLINE =
  'GET /sap/bc/adt/programs/programs/zprobe_evt_abbr/objectstructure?version=active';
const ABSENT = '/sap/bc/adt/programs/includes/zabsent/source/main';
const handler = (name: string): Target => ({
  address: { type: 'PROG/PE', name },
});
const SCREEN = handler('AT SELECTION-SCREEN');
const START = handler('START-OF-SELECTION');
const ETAG = {
  [REPORT]: 'etag-report-events.abap.txt',
  [REPORT_I1]: 'etag-report-events-i1.abap.txt',
  [REPORT_I2]: 'etag-report-events-i2.abap.txt',
  [REPORT_I3]: 'etag-report-events-i3.abap.txt',
};

/** The report's text with line `line` replaced by `instead`. */
function reportReplacing(line: number, instead: string): string {
  const lines = fixture('report-events.abap.txt').split('\n');
  return [...lines.slice(0, line - 1), instead, ...lines.slice(line)].join(
    '\n',
  );
}

/** The report's text with `extra` inserted after line `after`. */
function reportWith(after: number, ...extra: string[]): string {
  const lines = fixture('report-events.abap.txt').split('\n');
  return [...lines.slice(0, after), ...extra, ...lines.slice(after)].join('\n');
}

/** One segment as a line: `include first-last`, or the gap's fields. */
function segment(each: Segment): string {
  if (each.kind === 'source')
    return `${each.include} ${each.firstLine}-${each.lastLine}`;
  const status =
    each.reason === 'sap' ? ` ${each.error.response?.status ?? '-'}` : '';
  return `gap ${each.reason}${status} ${each.include}:${each.line} ${each.name}`;
}

/** The answer's parts: each one's segments, header and `complete`, or its code. */
function shape(result: Located<readonly Located<ExpandedPart>[]>) {
  if (result.kind !== 'ok')
    return result.kind === 'sap' ? 'sap' : result.refusal.code;
  return result.value.map((inner) => {
    if (inner.kind === 'ok')
      return {
        header: inner.value.header,
        complete: inner.value.complete,
        segments: inner.value.segments.map(segment),
      };
    if (inner.kind === 'sap') return 'sap';
    const { message: _message, ...payload } = inner.refusal;
    return payload;
  });
}

/** The answer's first part, when it is one. */
function first(
  result: Located<readonly Located<ExpandedPart>[]>,
): ExpandedPart | undefined {
  if (result.kind !== 'ok') return undefined;
  const [part] = result.value;
  return part?.kind === 'ok' ? part.value : undefined;
}

describe('expand: the report’s handlers across INCLUDE (recorded)', () => {
  it('AT SELECTION-SCREEN: root 29–31, …_i1 1–2, …_i2 1–1, …_i1 3–3, root 32–32', async () => {
    const result = await world().analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: true,
        segments: [
          `${REPORT} 29-31`,
          `${REPORT_I1} 1-2`,
          `${REPORT_I2} 1-1`,
          `${REPORT_I1} 3-3`,
          `${REPORT} 32-32`,
        ],
      },
    ]);
  });

  it("each segment carries its include's link, its source's etag and its own lines only", async () => {
    const part = first(await world().analyzer.expand(REPORT_PROG, [SCREEN]));
    const sources = (part?.segments ?? []).flatMap((each) =>
      each.kind === 'source' ? [each] : [],
    );
    assert.deepEqual(
      sources.map((each) => [each.include, each.etag]),
      [
        [REPORT, ETAG[REPORT]],
        [REPORT_I1, ETAG[REPORT_I1]],
        [REPORT_I2, ETAG[REPORT_I2]],
        [REPORT_I1, ETAG[REPORT_I1]],
        [REPORT, ETAG[REPORT]],
      ],
    );
    assert.deepEqual(
      sources.map((each) => each.text),
      [
        'AT SELECTION-SCREEN.\n  CHECK 1 = 1.\n  INCLUDE zprobe_evt_abbr_i1.',
        '  CHECK p_a IS NOT INITIAL.\n  INCLUDE zprobe_evt_abbr_i2.',
        '  CHECK p_b IS NOT INITIAL.',
        '  CHECK p_d IS INITIAL.',
        '  CHECK 2 = 2.',
      ],
    );
  });

  it('START-OF-SELECTION: root 33–35, then …_i3 1–1, then nothing more', async () => {
    const result = await world().analyzer.expand(REPORT_PROG, [START]);
    assert.deepEqual(shape(result), [
      {
        header: 'START-OF-SELECTION',
        complete: true,
        segments: [`${REPORT} 33-35`, `${REPORT_I3} 1-1`],
      },
    ]);
  });

  it('a handler ended inside an include does not resume after its INCLUDE: the rest belongs to the handler that opened there', async () => {
    const { analyzer } = world({
      texts: { [REPORT]: reportWith(35, "  WRITE / 'z'.") },
    });
    const result = await analyzer.expand(REPORT_PROG, [START]);
    assert.deepEqual(shape(result), [
      {
        header: 'START-OF-SELECTION',
        complete: true,
        segments: [`${REPORT} 33-35`, `${REPORT_I3} 1-1`],
      },
    ]);
  });

  it('requests: the outline once, the program once, each include once', async () => {
    const { connection, analyzer } = world();
    const result = await analyzer.expand(REPORT_PROG, [SCREEN, START, SCREEN]);
    assert.equal(result.kind, 'ok');
    assert.deepEqual(connection.lines(), [
      REPORT_OUTLINE,
      SOURCE(REPORT),
      SOURCE(REPORT_I1),
      SOURCE(REPORT_I2),
      SOURCE(REPORT_I3),
    ]);
  });

  it('part of the same handler still answers crosses_include', async () => {
    const result = await world().analyzer.part(REPORT_PROG, [SCREEN], {
      version: 'active',
    });
    assert.ok(result.kind === 'ok');
    const [part] = result.value;
    assert.equal(
      part?.kind === 'refusal' && part.refusal.code,
      'crosses_include',
    );
  });
});

describe('expand: every line of the handler and its includes', () => {
  /** The answer's source segments' texts, in order. */
  const texts = (result: Located<readonly Located<ExpandedPart>[]>) =>
    (first(result)?.segments ?? []).flatMap((each) =>
      each.kind === 'source' ? [each.text] : [],
    );

  it('a comment line after the INCLUDE is in the resumed root segment', async () => {
    const { analyzer } = world({
      texts: { [REPORT]: reportWith(31, '* a comment') },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: true,
        segments: [
          `${REPORT} 29-31`,
          `${REPORT_I1} 1-2`,
          `${REPORT_I2} 1-1`,
          `${REPORT_I1} 3-3`,
          `${REPORT} 32-33`,
        ],
      },
    ]);
    assert.equal(texts(result).at(-1), '* a comment\n  CHECK 2 = 2.');
  });

  it("an include with SE38's header comment block is one segment, 1 to its last line", async () => {
    const i2 = [
      '*&---------------------------------------------------------------------*',
      '*& Include ZPROBE_EVT_ABBR_I2',
      '*&---------------------------------------------------------------------*',
      '  CHECK p_b IS NOT INITIAL.',
      '* the end of the include',
      '',
    ].join('\n');
    const { analyzer } = world({ texts: { [REPORT_I2]: i2 } });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    const part = first(result);
    assert.deepEqual(part?.segments.map(segment)[2], `${REPORT_I2} 1-5`);
    assert.equal(texts(result)[2], i2.slice(0, -1));
  });

  it('a handler closed inside an include keeps its leading comments and the lines before the closer', async () => {
    const i3 = [
      '*& Include ZPROBE_EVT_ABBR_I3',
      "  WRITE / 'y'.",
      '* before the closer',
      'AT USER-COMMAND.',
      '  CHECK sy-ucomm IS NOT INITIAL.',
      '',
    ].join('\n');
    const { analyzer } = world({ texts: { [REPORT_I3]: i3 } });
    const result = await analyzer.expand(REPORT_PROG, [START]);
    assert.deepEqual(shape(result), [
      {
        header: 'START-OF-SELECTION',
        complete: true,
        segments: [`${REPORT} 33-35`, `${REPORT_I3} 1-3`],
      },
    ]);
    assert.equal(
      texts(result)[1],
      "*& Include ZPROBE_EVT_ABBR_I3\n  WRITE / 'y'.\n* before the closer",
    );
  });

  it('an include of comments only is one segment, 1 to its last line', async () => {
    const { analyzer } = world({
      texts: { [REPORT_I2]: '* only\n* comments\n' },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(
      first(result)?.segments.map(segment)[2],
      `${REPORT_I2} 1-2`,
    );
    assert.equal(texts(result)[2], '* only\n* comments');
  });

  it('a header block followed by the closing statement is 1 to the line before it', async () => {
    const i3 = [
      '*&---------------------------------------------------------------------*',
      '*& Include ZPROBE_EVT_ABBR_I3',
      '*&---------------------------------------------------------------------*',
      'AT USER-COMMAND.',
      '  CHECK sy-ucomm IS NOT INITIAL.',
      '',
    ].join('\n');
    const { analyzer } = world({ texts: { [REPORT_I3]: i3 } });
    const result = await analyzer.expand(REPORT_PROG, [START]);
    assert.deepEqual(shape(result), [
      {
        header: 'START-OF-SELECTION',
        complete: true,
        segments: [`${REPORT} 33-35`, `${REPORT_I3} 1-3`],
      },
    ]);
  });

  it('a comments-only tail after a statement on the INCLUDE line of an include is kept', async () => {
    const { analyzer } = world({
      texts: {
        [REPORT_I1]:
          '  CHECK p_a IS NOT INITIAL.\n  INCLUDE zprobe_evt_abbr_i2. CHECK p_d IS INITIAL.\n* tail\n',
      },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(first(result)?.segments.map(segment), [
      `${REPORT} 29-31`,
      `${REPORT_I1} 1-2`,
      `${REPORT_I2} 1-1`,
      `${REPORT_I1} 3-3`,
      `${REPORT} 32-32`,
    ]);
    assert.equal(texts(result)[3], '* tail');
  });

  it('a statement on the INCLUDE line stays in the segment before the include only', async () => {
    const { analyzer } = world({
      texts: {
        [REPORT]: reportReplacing(
          31,
          '  INCLUDE zprobe_evt_abbr_i1. CHECK 3 = 3.',
        ),
      },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(first(result)?.segments.map(segment), [
      `${REPORT} 29-31`,
      `${REPORT_I1} 1-2`,
      `${REPORT_I2} 1-1`,
      `${REPORT_I1} 3-3`,
      `${REPORT} 32-32`,
    ]);
    assert.equal(
      texts(result).filter((each) => each.includes('CHECK 3 = 3.')).length,
      1,
    );
  });
});

describe('expand: a chained INCLUDE', () => {
  it('INCLUDE: a, b. expands both, in order, then resumes after the statement', async () => {
    const { connection, analyzer } = world({
      texts: {
        [REPORT]: reportReplacing(
          31,
          '  INCLUDE: zprobe_evt_abbr_i2, zprobe_evt_abbr_i1.',
        ),
      },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: true,
        segments: [
          `${REPORT} 29-31`,
          `${REPORT_I2} 1-1`,
          `${REPORT_I1} 1-2`,
          `${REPORT_I2} 1-1`,
          `${REPORT_I1} 3-3`,
          `${REPORT} 32-32`,
        ],
      },
    ]);
    assert.equal(
      connection.lines().filter((each) => each === SOURCE(REPORT_I2)).length,
      1,
    );
  });

  it('a first entry that ends the handler skips the second', async () => {
    const { connection, analyzer } = world({
      texts: {
        [REPORT]: reportReplacing(
          31,
          '  INCLUDE: zprobe_evt_abbr_i3, zprobe_evt_abbr_i1.',
        ),
      },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: true,
        segments: [`${REPORT} 29-31`, `${REPORT_I3} 1-1`],
      },
    ]);
    assert.ok(!connection.lines().includes(SOURCE(REPORT_I1)));
  });
});

describe('expand: gaps and absent includes', () => {
  it('an include SAP refuses is a sap gap at its INCLUDE statement; the walk resumes after it', async () => {
    const { analyzer } = world({ source: [REPORT_I2] });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: false,
        segments: [
          `${REPORT} 29-31`,
          `${REPORT_I1} 1-2`,
          `gap sap 500 ${REPORT_I1}:2 ZPROBE_EVT_ABBR_I2`,
          `${REPORT_I1} 3-3`,
          `${REPORT} 32-32`,
        ],
      },
    ]);
  });

  it('INCLUDE … IF FOUND answered 404: no segment and no gap', async () => {
    const { connection, analyzer } = world({
      texts: { [REPORT]: reportWith(30, '  INCLUDE zabsent IF FOUND.') },
      absent: [ABSENT],
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    assert.deepEqual(shape(result), [
      {
        header: 'AT SELECTION-SCREEN',
        complete: true,
        segments: [
          `${REPORT} 29-31`,
          `${REPORT} 32-32`,
          `${REPORT_I1} 1-2`,
          `${REPORT_I2} 1-1`,
          `${REPORT_I1} 3-3`,
          `${REPORT} 33-33`,
        ],
      },
    ]);
    assert.ok(connection.lines().includes(SOURCE(ABSENT)));
  });

  it('the same include without IF FOUND answered 404: a sap gap', async () => {
    const { analyzer } = world({
      texts: { [REPORT]: reportWith(30, '  INCLUDE zabsent.') },
      absent: [ABSENT],
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN]);
    const part = first(result);
    assert.deepEqual(part?.segments.map(segment).slice(0, 2), [
      `${REPORT} 29-31`,
      `gap sap 404 ${REPORT}:31 ZABSENT`,
    ]);
    assert.equal(part?.complete, false);
  });

  it('a refusal inside an included source is the whole target’s answer', async () => {
    const { analyzer } = world({
      texts: { [REPORT_I2]: '  CHECK 1 = 1.\n  DEFINE m.\n' },
    });
    const result = await analyzer.expand(REPORT_PROG, [SCREEN, START]);
    assert.ok(result.kind === 'ok');
    const [screen, start] = result.value;
    assert.ok(screen?.kind === 'refusal');
    assert.equal(screen.refusal.code, 'bad_nesting');
    assert.ok('address' in screen.refusal);
    assert.equal(screen.refusal.address.include, REPORT_I2);
    assert.equal(start?.kind, 'ok');
  });
});

describe('expand: which targets', () => {
  it('a target that is no handler is refused not_readable informational', async () => {
    const { connection, analyzer } = world();
    const form: FullAddress = {
      include: REPORT,
      type: 'PROG/PU',
      name: 'X',
      scope: [],
      side: 'implementation',
    };
    const result = await analyzer.expand(REPORT_PROG, [
      { address: { type: 'PROG/PU', name: 'X' } },
      { address: form },
    ]);
    assert.deepEqual(shape(result), [
      { code: 'not_readable', type: 'PROG/PU', reason: 'informational' },
      { code: 'not_readable', address: form, reason: 'informational' },
    ]);
    assert.deepEqual(connection.lines(), []);
  });

  it('a ref that decodes to no handler is refused not_readable informational, with no request', async () => {
    const form: FullAddress = {
      include: REPORT,
      type: 'PROG/PU',
      name: 'X',
      scope: [],
      side: 'implementation',
    };
    const ref = encodeRef({ v: 1, address: form, link: `${REPORT}#x` });
    const { connection, analyzer } = world();
    const result = await analyzer.expand(REPORT_PROG, [{ ref }]);
    assert.deepEqual(shape(result), [
      { code: 'not_readable', address: form, reason: 'informational' },
    ]);
    assert.deepEqual(connection.lines(), []);
  });

  it('a function group’s handler: its INCLUDE read as the group’s function include', async () => {
    const { connection, analyzer } = world({
      groupIncludeOutline: groupEvents(),
      texts: {
        [E01]:
          'START-OF-SELECTION.\n  WRITE a.\n  INCLUDE lzfgf01.\nGET pernr.\n  WRITE b.\n',
        [F01]: '  WRITE c.\n',
      },
    });
    const result = await analyzer.expand(FUGR, [
      { address: { type: 'FUGR/PE', name: 'START-OF-SELECTION' } },
    ]);
    assert.deepEqual(shape(result), [
      {
        header: 'START-OF-SELECTION',
        complete: true,
        segments: [`${E01} 1-3`, `${F01} 1-1`],
      },
    ]);
    assert.ok(connection.lines().includes(SOURCE(F01)));
  });
});

describe('expand: the scanner seam', () => {
  it('walks through the scanner it is given: a replaced handlerWalk’s refusal is the answer', async () => {
    const scanner: BlockEndScanner = {
      ...blockEndScanner,
      handlerWalk: (_text, address) => ({
        kind: 'refusal',
        refusal: { code: 'no_end', message: 'replaced', address },
      }),
    };
    const result = await world({ scanner }).analyzer.expand(REPORT_PROG, [
      SCREEN,
    ]);
    assert.ok(result.kind === 'ok');
    const [part] = result.value;
    assert.ok(part?.kind === 'refusal');
    assert.equal(part.refusal.code, 'no_end');
    assert.equal(part.refusal.message, 'replaced');
  });
});
