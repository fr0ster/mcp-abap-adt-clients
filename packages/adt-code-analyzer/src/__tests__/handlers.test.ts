/**
 * Event handlers (spec §2.1): each handler its own part by occurrence,
 * found by its statement in the include the outline names, never
 * navigated; its end; the refused statements inside it; the count against
 * the outline's; the `GET` rule under each context.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { handler } from '../scanner/handlers';
import type { FullAddress, GetContext, LocatedBlock } from '../types';

const INCLUDE = '/sap/bc/adt/programs/programs/zp/source/main';
const NONE: GetContext = { kind: 'no_logical_database' };
const LDB: GetContext = { kind: 'logical_database', name: 'F1S' };
const UNKNOWN: GetContext = { kind: 'unknown' };

const at = (name: string, occurrence = 1): FullAddress => ({
  include: INCLUDE,
  type: 'PROG/PE',
  name,
  scope: [],
  side: 'implementation',
  occurrence,
});
const lines = (...text: string[]) => text.join('\n');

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
  it('no logical database: every GET is ordinary and ends nothing', () => {
    assert.equal(
      located(handler(withGets, at('START-OF-SELECTION'), 1, NONE)),
      '1-6 none',
    );
  });
  it('a logical database: GET spfli. a start ending the handler before; GET TIME. both', () => {
    assert.equal(
      located(handler(withGets, at('START-OF-SELECTION'), 1, LDB)),
      '1-2 none',
    );
    assert.deepEqual(located(handler(withGets, at('GET SPFLI'), 1, LDB)), {
      code: 'get_unclassified',
      address: at('GET SPFLI'),
      include: INCLUDE,
      line: 5,
      reason: 'both',
    });
  });
  it('every ordinary GET form inside a handler is no end', () => {
    const text = lines(
      'GET spfli.',
      'GET TIME FIELD t.',
      'GET TIME STAMP FIELD ts.',
      'GET RUN TIME FIELD r.',
      'GET BIT 1 OF x INTO b.',
      'GET BADI b.',
      'GET CURSOR FIELD f.',
      'GET DATASET d POSITION p.',
      'GET LOCALE LANGUAGE l COUNTRY c MODIFIER m.',
      'GET PARAMETER ID p FIELD f.',
      'GET PF-STATUS s.',
      'GET PROPERTY OF o p = v.',
      'GET REFERENCE OF x INTO r.',
      'GET PERMISSIONS ONLY GLOBAL AUTHORIZATION ENTITY e REQUEST r RESULT x.',
    );
    assert.equal(located(handler(text, at('GET SPFLI'), 1, LDB)), '1-14 none');
  });
  it('the four GET <node> shapes as starts', () => {
    const text = lines(
      'GET spfli.',
      'WRITE 1.',
      'GET sflight LATE.',
      'WRITE 2.',
      'GET sbook FIELDS a b.',
      'WRITE 3.',
      'GET scarr LATE FIELDS c.',
      'WRITE 4.',
    );
    assert.equal(located(handler(text, at('GET SPFLI'), 1, LDB)), '1-2 none');
    assert.equal(
      located(handler(text, at('GET SFLIGHT LATE'), 1, LDB)),
      '3-4 none',
    );
    assert.equal(
      located(handler(text, at('GET SBOOK FIELDS A B'), 1, LDB)),
      '5-6 none',
    );
    assert.equal(
      located(handler(text, at('GET SCARR LATE FIELDS C'), 1, LDB)),
      '7-8 none',
    );
  });
  it('GET spfli INTO x. and GET. are neither, refusing the handler spanning them', () => {
    assert.deepEqual(
      located(
        handler(
          'START-OF-SELECTION.\nGET spfli INTO x.',
          at('START-OF-SELECTION'),
          1,
          LDB,
        ),
      ),
      {
        code: 'get_unclassified',
        address: at('START-OF-SELECTION'),
        include: INCLUDE,
        line: 2,
        reason: 'neither',
      },
    );
    assert.deepEqual(
      located(
        handler('START-OF-SELECTION.\nGET.', at('START-OF-SELECTION'), 1, LDB),
      ),
      {
        code: 'get_unclassified',
        address: at('START-OF-SELECTION'),
        include: INCLUDE,
        line: 2,
        reason: 'neither',
      },
    );
  });
  it('a refused GET inside a FORM refuses no handler before the FORM', () => {
    const text = lines(
      'START-OF-SELECTION.',
      'WRITE a.',
      'FORM f.',
      'GET TIME.',
      'ENDFORM.',
    );
    assert.equal(
      located(handler(text, at('START-OF-SELECTION'), 1, LDB)),
      '1-2 none',
    );
  });
  it('an unknown context: every GET of the include no_context; handlers without one read as usual', () => {
    const text = lines(
      'INITIALIZATION.',
      'WRITE i.',
      'START-OF-SELECTION.',
      'GET spfli.',
    );
    assert.equal(
      located(handler(text, at('INITIALIZATION'), 1, UNKNOWN)),
      '1-2 none',
    );
    assert.deepEqual(
      located(handler(text, at('START-OF-SELECTION'), 1, UNKNOWN)),
      {
        code: 'get_unclassified',
        address: at('START-OF-SELECTION'),
        include: INCLUDE,
        line: 4,
        reason: 'no_context',
      },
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
