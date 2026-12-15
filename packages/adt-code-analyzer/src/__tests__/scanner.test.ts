/**
 * Blocks and nesting (design §5.2's closed table and its nesting table;
 * spec §4.2, "Scanner"): each row's end, each nesting row accepted and
 * refused, the fail-closed rules, the single-statement forms of `CLASS` and
 * `INTERFACE`, and macro bodies.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lex } from '../lexer/lexer';
import { roleOf } from '../scanner/blocks';
import { type Walk, walk } from '../scanner/nesting';

function walked(text: string): Walk {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') throw new Error(`unlexable: ${lexed.line}`);
  return walk(lexed.statements);
}
/** Each opener's statement index → its terminator's, as `[from, to]`. */
const endsOf = (text: string) => [...walked(text).ends.entries()];
const roleText = (text: string) => {
  const lexed = lex(text);
  if (lexed.kind !== 'ok') throw new Error('unlexable');
  const role = roleOf(lexed.statements[0] ?? assert.fail('no statement'));
  return role.kind === 'opener'
    ? `opener ${role.block} ${role.name}`
    : role.kind;
};

describe('the closed table of blocks', () => {
  it('each opener and its terminator', () => {
    assert.equal(roleText('FORM f USING a.'), 'opener FORM f');
    assert.equal(roleText('module m input.'), 'opener MODULE m');
    assert.equal(roleText('FUNCTION z_f.'), 'opener FUNCTION z_f');
    assert.equal(roleText('METHOD m.'), 'opener METHOD m');
    assert.equal(
      roleText('CLASS c DEFINITION FINAL.'),
      'opener CLASS_DEFINITION c',
    );
    assert.equal(
      roleText('CLASS c IMPLEMENTATION.'),
      'opener CLASS_IMPLEMENTATION c',
    );
    assert.equal(roleText('INTERFACE i PUBLIC.'), 'opener INTERFACE i');
    for (const terminator of [
      'ENDFORM.',
      'ENDMODULE.',
      'ENDFUNCTION.',
      'ENDMETHOD.',
      'ENDCLASS.',
      'ENDINTERFACE.',
    ])
      assert.equal(roleText(terminator), 'terminator');
  });

  it('DEFERRED, LOAD and LOCAL FRIENDS are statements, not blocks', () => {
    assert.equal(roleText('CLASS c DEFINITION DEFERRED.'), 'single');
    assert.equal(roleText('CLASS c DEFINITION DEFERRED PUBLIC.'), 'single');
    assert.equal(roleText('CLASS c DEFINITION LOAD.'), 'single');
    assert.equal(roleText('CLASS c DEFINITION LOCAL FRIENDS d.'), 'single');
    assert.equal(roleText('INTERFACE i DEFERRED.'), 'single');
    assert.equal(roleText('INTERFACE i LOAD.'), 'single');
    assert.deepEqual(
      endsOf('CLASS c DEFINITION DEFERRED.\nCLASS c DEFINITION.\nENDCLASS.'),
      [[1, 2]],
    );
  });

  it('a plural declaration keyword opens nothing', () => {
    assert.equal(roleText('METHODS m.'), 'other');
    assert.equal(roleText('INTERFACES i.'), 'other');
    assert.equal(roleText('CLASS-METHODS m.'), 'other');
    assert.equal(roleText('FUNCTION-POOL z.'), 'other');
  });

  it('an assignment to a data object named like a keyword opens, closes and starts nothing', () => {
    for (const name of [
      'function',
      'form',
      'module',
      'method',
      'class',
      'interface',
      'endfunction',
      'endform',
      'endmodule',
      'endmethod',
      'endclass',
      'endinterface',
      'define',
      'end-of-definition',
      'include',
      'get',
      'initialization',
      'start-of-selection',
      'load-of-program',
      'at',
    ])
      for (const operator of ['=', '?=', '+=', '-=', '*=', '/=', '&&='])
        assert.equal(
          roleText(`${name} ${operator} x.`),
          'other',
          `${name} ${operator} x.`,
        );
  });

  it("SVIM's LSVIMFXP line 533: `function = pr_funcsafe.` after a period inside a FORM", () => {
    const result = walked(
      [
        'FORM vim_bcset_force_into_entry.',
        '  DATA pr_funcsafe LIKE function.',
        '        CLEAR status-delete. function = pr_funcsafe.',
        '        CHECK pr_rc NE 4.',
        'ENDFORM.',
        'FORM next.',
        '  function = space. endfunction = 1. form = 2. method ?= x.',
        'ENDFORM.',
      ].join('\n'),
    );
    assert.equal(result.error, undefined);
    assert.deepEqual(
      [...result.ends.entries()],
      [
        [0, 5],
        [6, 11],
      ],
    );
  });

  it('each block ends at the first terminator of its own', () => {
    assert.deepEqual(endsOf('FORM a.\nWRITE x.\nENDFORM.\nFORM b.\nENDFORM.'), [
      [0, 2],
      [3, 4],
    ]);
    assert.deepEqual(endsOf('MODULE m OUTPUT.\nENDMODULE.'), [[0, 1]]);
    assert.deepEqual(endsOf('INTERFACE i.\nMETHODS m.\nENDINTERFACE.'), [
      [0, 2],
    ]);
  });
});

describe('nesting', () => {
  it('METHOD pairs inside CLASS … IMPLEMENTATION are accepted; the class ends at the first ENDCLASS with no METHOD open', () => {
    const result = walked(
      'CLASS c IMPLEMENTATION.\nMETHOD a.\nENDMETHOD.\nMETHOD b.\nENDMETHOD.\nENDCLASS.',
    );
    assert.equal(result.error, undefined);
    assert.deepEqual(
      [...result.ends.entries()],
      [
        [1, 2],
        [3, 4],
        [0, 5],
      ],
    );
    assert.deepEqual(
      result.statements[2]?.stack.map((open) => open.name),
      ['c', 'a'],
    );
  });

  it('sections and declarations inside CLASS … DEFINITION are statements', () => {
    const result = walked(
      'CLASS c DEFINITION.\nPUBLIC SECTION.\nMETHODS a.\nDATA x TYPE i.\nENDCLASS.',
    );
    assert.equal(result.error, undefined);
    assert.deepEqual([...result.ends.entries()], [[0, 4]]);
  });

  const refused = (text: string) => {
    const { error } = walked(text);
    return error && `${error.kind} ${error.line} ${error.keyword}`;
  };

  it('a FORM inside a METHOD is bad_nesting', () => {
    assert.equal(
      refused('CLASS c IMPLEMENTATION.\nMETHOD a.\nFORM f.\nENDFORM.'),
      'bad_nesting 3 FORM',
    );
  });
  it('a CLASS inside a CLASS is bad_nesting', () => {
    assert.equal(
      refused('CLASS c DEFINITION.\nCLASS d DEFINITION.'),
      'bad_nesting 2 CLASS',
    );
  });
  it('a METHOD outside CLASS … IMPLEMENTATION is bad_nesting', () => {
    assert.equal(refused('METHOD a.\nENDMETHOD.'), 'bad_nesting 1 METHOD');
    assert.equal(
      refused('CLASS c DEFINITION.\nMETHOD a.'),
      'bad_nesting 2 METHOD',
    );
  });
  it('a FORM inside CLASS … IMPLEMENTATION is bad_nesting', () => {
    assert.equal(
      refused('CLASS c IMPLEMENTATION.\nFORM f.'),
      'bad_nesting 2 FORM',
    );
  });
  it('a METHOD inside a METHOD is bad_nesting', () => {
    assert.equal(
      refused('CLASS c IMPLEMENTATION.\nMETHOD a.\nMETHOD b.'),
      'bad_nesting 3 METHOD',
    );
  });
  it('a FORM inside a FORM, a MODULE or a FUNCTION is bad_nesting', () => {
    assert.equal(refused('FORM a.\nFORM b.'), 'bad_nesting 2 FORM');
    assert.equal(refused('MODULE a INPUT.\nFORM b.'), 'bad_nesting 2 FORM');
    assert.equal(refused('FUNCTION a.\nFORM b.'), 'bad_nesting 2 FORM');
  });
  it('an event statement inside a block is bad_nesting', () => {
    assert.equal(
      refused('FORM a.\nSTART-OF-SELECTION.\nENDFORM.'),
      'bad_nesting 2 START-OF-SELECTION',
    );
  });
  it('ENDFORM while a METHOD is open is unbalanced', () => {
    assert.equal(
      refused('CLASS c IMPLEMENTATION.\nMETHOD a.\nENDFORM.'),
      'unbalanced 3 ENDFORM',
    );
  });
  it('a terminator that closes no open block is unbalanced', () => {
    assert.equal(refused('WRITE x.\nENDFORM.'), 'unbalanced 2 ENDFORM');
    assert.equal(
      refused('CLASS c IMPLEMENTATION.\nENDMETHOD.'),
      'unbalanced 2 ENDMETHOD',
    );
  });
  it('the walk stops at the first refusal', () => {
    const result = walked('FORM a.\nENDMETHOD.\nENDFORM.');
    assert.equal(result.statements.length, 1);
    assert.equal(result.error?.index, 1);
  });
  it('a block left open at the include end has no end', () => {
    assert.deepEqual(endsOf('FORM a.\nWRITE x.'), []);
  });
});

describe('macros', () => {
  it('a DEFINE body counts for nothing: openers and terminators inside are skipped', () => {
    const result = walked(
      'DEFINE m.\nFORM x.\nENDFORM.\nENDCLASS.\nEND-OF-DEFINITION.\nFORM a.\nENDFORM.',
    );
    assert.equal(result.error, undefined);
    assert.deepEqual([...result.ends.entries()], [[5, 6]]);
    assert.deepEqual(
      result.statements.map((each) => each.inMacro),
      [false, true, true, true, false, false, false],
    );
  });
  it('a terminator inside a macro body ends nothing', () => {
    const result = walked(
      'FORM a.\nDEFINE m.\nENDFORM.\nEND-OF-DEFINITION.\nENDFORM.',
    );
    assert.deepEqual([...result.ends.entries()], [[0, 4]]);
  });
});
