/**
 * Event handlers (spec §2.1): each handler its own part by occurrence,
 * found by its statement in the include the outline names, never
 * navigated; its end; the refused statements inside it; the count against
 * the outline's; the `GET` rule under each context.
 */
import * as assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { handler as locateHandler } from '../scanner/handlers';
import type { FullAddress, GetHandlers, LocatedBlock } from '../types';

const INCLUDE = '/sap/bc/adt/programs/programs/zp/source/main';
/** An outline that names no GET handler. */
const NONE: GetHandlers = [];

const at = (name: string, occurrence = 1): FullAddress => ({
  include: INCLUDE,
  type: 'PROG/PE',
  name,
  scope: [],
  side: 'implementation',
  occurrence,
});
const lines = (...text: string[]) => text.join('\n');

/** The handler, the outline's names those of the case alone unless given. */
const handler = (
  text: string,
  address: FullAddress,
  outlineCount: number,
  getHandlers: GetHandlers,
  eventNames: readonly string[] = [address.name],
) => locateHandler(text, address, outlineCount, getHandlers, eventNames);

/** The handler's lines, or its refusal's code and payload fields. */
function located(result: LocatedBlock) {
  if (result.kind === 'ok')
    return `${result.firstLine}-${result.lastLine} ${result.shares}`;
  const { code, message: _message, ...payload } = result.refusal;
  return { code, ...payload };
}

describe('the handler statements, each as a start', () => {
  const starts = [
    'LOAD-OF-PROGRAM',
    'INITIALIZATION',
    'AT SELECTION-SCREEN',
    'AT SELECTION-SCREEN OUTPUT',
    'AT SELECTION-SCREEN ON P_A',
    'AT SELECTION-SCREEN ON END OF S_A',
    'AT SELECTION-SCREEN ON BLOCK B1',
    'AT SELECTION-SCREEN ON RADIOBUTTON GROUP G1',
    'AT SELECTION-SCREEN ON HELP-REQUEST FOR P_A',
    'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A',
    'AT SELECTION-SCREEN ON EXIT-COMMAND',
    'START-OF-SELECTION',
    'END-OF-SELECTION',
    'TOP-OF-PAGE',
    'TOP-OF-PAGE DURING LINE-SELECTION',
    'END-OF-PAGE',
    'AT LINE-SELECTION',
    'AT USER-COMMAND',
    'AT PF13',
  ];
  for (const statement of starts) {
    it(`${statement}: a start, and the end of the handler before it`, () => {
      const text = lines(
        'INITIALIZATION.',
        '  WRITE a.',
        `${statement}.`,
        '  WRITE b.',
      );
      const own = handler(text, at(statement), 1, NONE);
      if (statement === 'INITIALIZATION') {
        assert.deepEqual(located(handler(text, at(statement, 1), 1, NONE)), {
          code: 'event_count_mismatch',
          address: at(statement, 1),
          include: INCLUDE,
          outline_count: 1,
          found_count: 2,
        });
        return;
      }
      assert.equal(located(own), '3-4 none');
      assert.equal(
        located(handler(text, at('INITIALIZATION'), 1, NONE)),
        '1-2 none',
      );
    });
  }
  it('a lower-case statement, compared case-insensitively', () => {
    assert.equal(
      located(
        handler(
          'start-of-selection.\n  write a.',
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      '1-2 none',
    );
  });
  it('blanks collapsed in the identity', () => {
    assert.equal(
      located(
        handler(
          'AT   SELECTION-SCREEN\n  ON p_a.\nWRITE a.',
          at('AT SELECTION-SCREEN ON P_A'),
          1,
          NONE,
        ),
      ),
      '1-3 none',
    );
  });
});

describe('a handler ends before', () => {
  for (const next of [
    'FORM f.\nENDFORM.',
    'MODULE m INPUT.\nENDMODULE.',
    'FUNCTION z.\nENDFUNCTION.',
    'CLASS c IMPLEMENTATION.\nENDCLASS.',
  ])
    it(next.split('\n')[0] ?? '', () => {
      assert.equal(
        located(
          handler(
            `START-OF-SELECTION.\n  WRITE a.\n\n* note\n${next}`,
            at('START-OF-SELECTION'),
            1,
            NONE,
          ),
        ),
        '1-2 none',
      );
    });
  it('the include end, the trailing comment lines left out', () => {
    assert.equal(
      located(
        handler(
          'START-OF-SELECTION.\n  WRITE a.\n\n* end\n',
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      '1-2 none',
    );
  });
  it('AT FIRST, AT NEW and AT END OF inside a handler end nothing', () => {
    assert.equal(
      located(
        handler(
          lines(
            'START-OF-SELECTION.',
            'LOOP AT t INTO w.',
            'AT FIRST.',
            'ENDAT.',
            'AT NEW f.',
            'ENDAT.',
            'AT END OF f.',
            'ENDAT.',
            'AT LAST.',
            'ENDAT.',
            'ENDLOOP.',
          ),
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      '1-11 none',
    );
  });
});

describe('refused inside a handler', () => {
  const inside = (statement: string) =>
    located(
      handler(
        `START-OF-SELECTION.\n  WRITE a.\n${statement}\n  WRITE b.`,
        at('START-OF-SELECTION'),
        1,
        NONE,
      ),
    );
  it('CLASS … DEFINITION', () => {
    assert.deepEqual(inside('CLASS c DEFINITION.\nENDCLASS.'), {
      code: 'bad_nesting',
      address: at('START-OF-SELECTION'),
      line: 3,
      statement: 'CLASS',
    });
  });
  it('CLASS … DEFINITION DEFERRED', () => {
    assert.deepEqual(inside('CLASS c DEFINITION DEFERRED.'), {
      code: 'bad_nesting',
      address: at('START-OF-SELECTION'),
      line: 3,
      statement: 'CLASS',
    });
  });
  it('INTERFACE', () => {
    assert.deepEqual(inside('INTERFACE i.\nENDINTERFACE.'), {
      code: 'bad_nesting',
      address: at('START-OF-SELECTION'),
      line: 3,
      statement: 'INTERFACE',
    });
  });
  it('DEFINE', () => {
    assert.deepEqual(inside('DEFINE m.\nEND-OF-DEFINITION.'), {
      code: 'bad_nesting',
      address: at('START-OF-SELECTION'),
      line: 3,
      statement: 'DEFINE',
    });
  });
  it('INCLUDE', () => {
    assert.deepEqual(inside('INCLUDE zinc.'), {
      code: 'crosses_include',
      address: at('START-OF-SELECTION'),
      line: 3,
    });
  });
  it('INCLUDE TYPE and INCLUDE STRUCTURE are no includes', () => {
    assert.equal(
      inside(
        'TYPES BEGIN OF t.\nINCLUDE TYPE s.\nINCLUDE STRUCTURE s2.\nTYPES END OF t.',
      ),
      '1-7 none',
    );
  });
  it('a terminator that closes nothing', () => {
    assert.deepEqual(inside('ENDFORM.'), {
      code: 'unbalanced',
      address: at('START-OF-SELECTION'),
      line: 3,
      terminator: 'ENDFORM',
    });
  });
});

describe('occurrences', () => {
  const three = lines(
    'START-OF-SELECTION.',
    '  WRITE 1.',
    'FORM f.',
    'ENDFORM.',
    'START-OF-SELECTION.',
    '  WRITE 2.',
    'END-OF-SELECTION.',
    '  WRITE e.',
    'START-OF-SELECTION.',
    '  WRITE 3.',
  );
  it('three handlers of START-OF-SELECTION, each its own part by occurrence 1–3', () => {
    assert.equal(
      located(handler(three, at('START-OF-SELECTION', 1), 3, NONE)),
      '1-2 none',
    );
    assert.equal(
      located(handler(three, at('START-OF-SELECTION', 2), 3, NONE)),
      '5-6 none',
    );
    assert.equal(
      located(handler(three, at('START-OF-SELECTION', 3), 3, NONE)),
      '9-10 none',
    );
  });
  it('occurrence 4 is event_not_found', () => {
    assert.deepEqual(
      located(handler(three, at('START-OF-SELECTION', 4), 3, NONE)),
      {
        code: 'event_not_found',
        address: at('START-OF-SELECTION', 4),
        include: INCLUDE,
      },
    );
  });
  it('the outline listing two and the include holding three: event_count_mismatch', () => {
    assert.deepEqual(
      located(handler(three, at('START-OF-SELECTION', 1), 2, NONE)),
      {
        code: 'event_count_mismatch',
        address: at('START-OF-SELECTION', 1),
        include: INCLUDE,
        outline_count: 2,
        found_count: 3,
      },
    );
  });
  it('one outline entry for two handlers: the same', () => {
    const two = lines(
      'END-OF-SELECTION.',
      'WRITE a.',
      'END-OF-SELECTION.',
      'WRITE b.',
    );
    assert.deepEqual(
      located(handler(two, at('END-OF-SELECTION', 1), 1, NONE)),
      {
        code: 'event_count_mismatch',
        address: at('END-OF-SELECTION', 1),
        include: INCLUDE,
        outline_count: 1,
        found_count: 2,
      },
    );
  });
  it('AT SELECTION-SCREEN ON p_a beside ON p_b: each its own event', () => {
    const text = lines(
      'AT SELECTION-SCREEN ON p_a.',
      'WRITE a.',
      'AT SELECTION-SCREEN ON p_b.',
      'WRITE b.',
    );
    assert.equal(
      located(handler(text, at('AT SELECTION-SCREEN ON P_B'), 1, NONE)),
      '3-4 none',
    );
    assert.equal(
      located(handler(text, at('AT SELECTION-SCREEN ON P_A'), 1, NONE)),
      '1-2 none',
    );
  });
});

describe('not a candidate', () => {
  it('a statement inside a comment, a literal or a macro body', () => {
    const text = lines(
      '* START-OF-SELECTION.',
      "WRITE 'START-OF-SELECTION.'. \" START-OF-SELECTION.",
      'DEFINE m.',
      '  START-OF-SELECTION.',
      'END-OF-DEFINITION.',
      'START-OF-SELECTION.',
      '  WRITE a.',
    );
    assert.equal(
      located(handler(text, at('START-OF-SELECTION'), 1, NONE)),
      '6-7 none',
    );
  });
  it('the event only in another include: event_not_found', () => {
    assert.deepEqual(
      located(handler('FORM f.\nENDFORM.', at('START-OF-SELECTION'), 1, NONE)),
      {
        code: 'event_not_found',
        address: at('START-OF-SELECTION'),
        include: INCLUDE,
      },
    );
  });
  it('statements before the first handler (the implicit START-OF-SELECTION) are no part', () => {
    const text = lines(
      'REPORT z.',
      'WRITE implicit.',
      'START-OF-SELECTION.',
      'WRITE a.',
    );
    assert.equal(
      located(handler(text, at('START-OF-SELECTION'), 1, NONE)),
      '3-4 none',
    );
  });
});

describe('shares', () => {
  it('a comment after the statement is no sharing', () => {
    assert.equal(
      located(
        handler(
          'START-OF-SELECTION. " go\n  WRITE a.',
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      '1-2 none',
    );
  });
  it('the statement sharing its line with the previous one', () => {
    assert.equal(
      located(
        handler(
          'INITIALIZATION.\n  WRITE a. START-OF-SELECTION.\n  WRITE b.',
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      '2-3 line',
    );
    assert.equal(
      located(
        handler(
          'INITIALIZATION.\n  WRITE a. START-OF-SELECTION.\n  WRITE b.',
          at('INITIALIZATION'),
          1,
          NONE,
        ),
      ),
      '1-2 line',
    );
  });
});

describe('the GET rule', () => {
  const withGets = lines(
    'START-OF-SELECTION.',
    '  GET TIME FIELD t.',
    'GET spfli.',
    '  WRITE a.',
    'GET TIME.',
    '  WRITE b.',
  );
  it('an outline naming no GET handler: every GET is ordinary and ends nothing', () => {
    assert.equal(
      located(handler(withGets, at('START-OF-SELECTION'), 1, NONE)),
      '1-6 none',
    );
  });
  it('the outline naming GET SPFLI: a start ending the handler before; GET TIME. stays ordinary', () => {
    const named = ['GET SPFLI'];
    assert.equal(
      located(handler(withGets, at('START-OF-SELECTION'), 1, named)),
      '1-2 none',
    );
    assert.equal(
      located(handler(withGets, at('GET SPFLI'), 1, named)),
      '3-6 none',
    );
  });
  it('a GET the outline does not name is no candidate: event_not_found', () => {
    assert.deepEqual(located(handler(withGets, at('GET SPFLI'), 1, NONE)), {
      code: 'event_not_found',
      address: at('GET SPFLI'),
      include: INCLUDE,
    });
  });
  it('every GET form inside a handler is no end unless the outline names it', () => {
    const text = lines(
      'GET pernr.',
      'GET TIME FIELD t.',
      'GET TIME STAMP FIELD ts.',
      'GET RUN TIME FIELD r.',
      'GET BIT 1 OF x INTO b.',
      'GET BADI b.',
      'GET CURSOR FIELD f.',
      'GET PARAMETER ID p FIELD f.',
      'GET REFERENCE OF x INTO r.',
      'GET TIME.',
      'GET spfli INTO x.',
      'GET.',
    );
    assert.equal(
      located(handler(text, at('GET PERNR'), 1, ['GET PERNR'])),
      '1-12 none',
    );
  });
  it('GET <node>, LATE, FIELDS and LATE FIELDS handlers by the names SAP gives them', () => {
    const text = lines(
      'GET pernr.',
      'WRITE 1.',
      'get pernr late.',
      'WRITE 2.',
      'GET lfa1 FIELDS lifnr name1 kunnr.',
      'WRITE 3.',
      'GET lfb1 LATE FIELDS bukrs.',
      'WRITE 4.',
    );
    const named = ['GET PERNR', 'GET PERNR LATE', 'GET LFA1', 'GET LFB1 LATE'];
    assert.equal(located(handler(text, at('GET PERNR'), 1, named)), '1-2 none');
    assert.equal(
      located(handler(text, at('GET PERNR LATE'), 1, named)),
      '3-4 none',
    );
    assert.equal(located(handler(text, at('GET LFA1'), 1, named)), '5-6 none');
    assert.equal(
      located(handler(text, at('GET LFB1 LATE'), 1, named)),
      '7-8 none',
    );
  });
  it('a named GET inside a FORM ends no handler before the FORM', () => {
    const text = lines(
      'START-OF-SELECTION.',
      'WRITE a.',
      'FORM f.',
      'GET pernr.',
      'ENDFORM.',
    );
    assert.equal(
      located(handler(text, at('START-OF-SELECTION'), 1, ['GET PERNR'])),
      '1-2 none',
    );
  });
});

describe('the include as a whole', () => {
  it('unlexable', () => {
    assert.deepEqual(
      located(
        handler(
          "START-OF-SELECTION.\nWRITE 'x.",
          at('START-OF-SELECTION'),
          1,
          NONE,
        ),
      ),
      {
        code: 'unlexable',
        include: INCLUDE,
        line: 2,
      },
    );
  });
});

describe('an abbreviated outline name', () => {
  const text = readFileSync(
    join(
      __dirname,
      '..',
      '..',
      'src',
      '__tests__',
      'fixtures',
      'report-events.abap.txt',
    ),
    'utf8',
  );
  const names = [
    'AT ... HELP ... P_A',
    'AT ... ON BLOCK B1',
    'AT ... ON END OF S_C',
    'AT ... ON EXIT-COMMAND',
    'AT ... ON P_B',
    'AT ... RADIOBUTTON... G1',
    'AT ... VALUE ... P_A',
    'AT ... VALUE ... P_B',
    'AT LINE-SELECTION',
    'AT SELECTION-SCREEN',
    'AT SELECTION-SCREEN OUTPUT',
    'END-OF-SELECTION',
    'START-OF-SELECTION',
    'TOP-OF-PAGE DURING LINE-SELECT',
  ];
  const lineOf = (statement: string): number =>
    text
      .split('\n')
      .findIndex((line) => line.toUpperCase().startsWith(statement)) + 1;
  const cases: ReadonlyArray<readonly [string, string]> = [
    ['AT ... HELP ... P_A', 'AT SELECTION-SCREEN ON HELP-REQUEST FOR P_A'],
    ['AT ... ON BLOCK B1', 'AT SELECTION-SCREEN ON BLOCK B1'],
    ['AT ... ON END OF S_C', 'AT SELECTION-SCREEN ON END OF S_C'],
    ['AT ... ON EXIT-COMMAND', 'AT SELECTION-SCREEN ON EXIT-COMMAND'],
    ['AT ... ON P_B', 'AT SELECTION-SCREEN ON P_B'],
    ['AT ... RADIOBUTTON... G1', 'AT SELECTION-SCREEN ON RADIOBUTTON GROUP G1'],
    ['AT ... VALUE ... P_A', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A'],
    ['AT ... VALUE ... P_B', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B'],
    ['TOP-OF-PAGE DURING LINE-SELECT', 'TOP-OF-PAGE DURING LINE-SELECTION'],
  ];
  for (const [outline, full] of cases)
    it(`${outline} locates ${full}`, () => {
      const result = handler(text, at(outline), 1, NONE, names);
      if (result.kind !== 'ok') throw new Error(JSON.stringify(result));
      const first = lineOf(full);
      assert.equal(result.firstLine, first);
      assert.equal(result.lastLine, first + 1);
      assert.equal(result.header, full);
    });

  it('a handler found sets its header, a plain one too', () => {
    const result = handler(
      'START-OF-SELECTION.\n  WRITE a.',
      at('START-OF-SELECTION'),
      1,
      NONE,
    );
    assert.equal(
      result.kind === 'ok' ? result.header : undefined,
      'START-OF-SELECTION',
    );
  });

  it('a statement two outline names fit is abbreviation_ambiguous', () => {
    const two = lines(
      'AT SELECTION-SCREEN ON P_B.',
      '  CHECK 1 = 1.',
      'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B.',
      '  CHECK 2 = 2.',
    );
    assert.deepEqual(
      located(
        handler(two, at('AT ... VALUE ... P_B'), 1, NONE, [
          'AT ... P_B',
          'AT ... VALUE ... P_B',
        ]),
      ),
      {
        code: 'abbreviation_ambiguous',
        address: at('AT ... VALUE ... P_B'),
        include: INCLUDE,
        lines: [3],
      },
    );
  });

  it('two handlers of one abbreviated name keep their occurrences', () => {
    const two = lines(
      'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A.',
      '  CHECK 1 = 1.',
      'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A.',
      '  CHECK 2 = 2.',
    );
    const same = ['AT ... VALUE ... P_A', 'AT ... VALUE ... P_A'];
    assert.equal(
      located(handler(two, at('AT ... VALUE ... P_A', 1), 2, NONE, same)),
      '1-2 none',
    );
    assert.equal(
      located(handler(two, at('AT ... VALUE ... P_A', 2), 2, NONE, same)),
      '3-4 none',
    );
  });
});
