/**
 * Include links (spec §2.2): every row's shape parsed by plain string
 * comparison, a foreign shape refused, the link resolved against the
 * outline's base, and which includes an object can hold (spec §4.1, `ref`).
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canHold,
  includeLinkFor,
  includeOf,
  parseInclude,
  resolveLink,
} from '../includes';

describe('parseInclude', () => {
  const rows: [string, unknown][] = [
    [
      '/sap/bc/adt/oo/classes/zcl_a/source/main',
      { kind: 'class', className: 'ZCL_A' },
    ],
    [
      '/sap/bc/adt/oo/classes/zcl_a/includes/implementations',
      { kind: 'class_local', className: 'ZCL_A', local: 'implementations' },
    ],
    [
      '/sap/bc/adt/oo/classes/zcl_a/includes/definitions',
      { kind: 'class_local', className: 'ZCL_A', local: 'definitions' },
    ],
    [
      '/sap/bc/adt/oo/classes/zcl_a/includes/macros',
      { kind: 'class_local', className: 'ZCL_A', local: 'macros' },
    ],
    [
      '/sap/bc/adt/oo/classes/zcl_a/includes/testclasses',
      { kind: 'class_local', className: 'ZCL_A', local: 'testclasses' },
    ],
    [
      '/sap/bc/adt/oo/interfaces/zif_a/source/main',
      { kind: 'interface', interfaceName: 'ZIF_A' },
    ],
    [
      '/sap/bc/adt/programs/programs/zp/source/main',
      { kind: 'program', programName: 'ZP' },
    ],
    [
      '/sap/bc/adt/programs/includes/zinc/source/main',
      { kind: 'program_include', includeName: 'ZINC' },
    ],
    [
      '/sap/bc/adt/functions/groups/zfg/includes/lzfgf01/source/main',
      {
        kind: 'function_include',
        functionGroupName: 'ZFG',
        includeName: 'LZFGF01',
      },
    ],
    [
      '/sap/bc/adt/functions/groups/zfg/fmodules/z_f/source/main',
      {
        kind: 'function_module',
        functionGroupName: 'ZFG',
        functionModuleName: 'Z_F',
      },
    ],
    [
      '/sap/bc/adt/functions/groups/zfg/source/main',
      { kind: 'function_group', functionGroupName: 'ZFG' },
    ],
    [
      '/sap/bc/adt/programs/programs/%2fns%2fprog/source/main',
      { kind: 'program', programName: '/NS/PROG' },
    ],
  ];
  for (const [link, parsed] of rows)
    it(link, () => {
      assert.deepEqual(parseInclude(link), parsed);
    });
  for (const foreign of [
    '/sap/bc/adt/oo/classes/zcl_a/includes/other',
    '/sap/bc/adt/oo/classes/zcl_a/source/main/versions',
    '/sap/bc/adt/textelements/programs/zp/source/symbols',
    '/sap/bc/adt/ddic/ddl/sources/zddl/source/main',
    '/sap/bc/adt/programs/programs/zp',
    '/sap/bc/adt/programs/programs//source/main',
    '/sap/bc/adt/programs/programs/%zz/source/main',
    'sap/bc/adt/programs/programs/zp/source/main',
    '',
  ])
    it(`refuses ${foreign || 'an empty link'}`, () => {
      assert.equal(parseInclude(foreign), undefined);
    });
});

describe('includeOf and resolveLink', () => {
  it('drops the fragment and the query of a link', () => {
    assert.equal(
      includeOf(
        '/sap/bc/adt/programs/includes/zinc/source/main?context=%2fsap%2fbc%2fadt%2fprograms%2fprograms%2fzp#type=PROG%2FPU;name=F',
      ),
      '/sap/bc/adt/programs/includes/zinc/source/main',
    );
  });
  it('resolves a class link against the outline base', () => {
    assert.equal(
      resolveLink(
        './includes/definitions#start=3,0;end=6,8',
        '/sap/bc/adt/oo/classes/zcl_a/objectstructure',
      ),
      '/sap/bc/adt/oo/classes/zcl_a/includes/definitions#start=3,0;end=6,8',
    );
    assert.equal(
      resolveLink(
        '/sap/bc/adt/programs/programs/zp/source/main#type=PROG%2FPU;name=F',
        '/x',
      ),
      '/sap/bc/adt/programs/programs/zp/source/main#type=PROG%2FPU;name=F',
    );
  });
});

describe('canHold', () => {
  it('a class: its own source and local includes only', () => {
    const own = { type: 'CLAS/OC' as const, name: 'ZCL_A' };
    assert.equal(
      canHold(own, '/sap/bc/adt/oo/classes/zcl_a/source/main'),
      true,
    );
    assert.equal(
      canHold(own, '/sap/bc/adt/oo/classes/zcl_a/includes/testclasses'),
      true,
    );
    assert.equal(
      canHold(own, '/sap/bc/adt/oo/classes/zcl_b/includes/testclasses'),
      false,
    );
  });
  it('an interface: its own source only', () => {
    assert.equal(
      canHold(
        { type: 'INTF/OI', name: 'ZIF_A' },
        '/sap/bc/adt/oo/interfaces/zif_a/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(
        { type: 'INTF/OI', name: 'ZIF_A' },
        '/sap/bc/adt/oo/interfaces/zif_b/source/main',
      ),
      false,
    );
  });
  it('a program include: its own source and any include program it includes (MV45ATOP holds VBAPDATA)', () => {
    const include = { type: 'PROG/I' as const, name: 'MV45ATOP' };
    assert.equal(
      canHold(include, '/sap/bc/adt/programs/includes/mv45atop/source/main'),
      true,
    );
    assert.equal(
      canHold(include, '/sap/bc/adt/programs/includes/vbapdata/source/main'),
      true,
    );
    assert.equal(
      canHold(
        include,
        '/sap/bc/adt/functions/groups/svim/includes/lsvimfxx/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(include, '/sap/bc/adt/programs/programs/sapmv45a/source/main'),
      false,
    );
    assert.equal(
      canHold(
        include,
        '/sap/bc/adt/functions/groups/svim/fmodules/view_maintenance/source/main',
      ),
      false,
    );
  });
  it('a program: its own source and any include program', () => {
    const program = { type: 'PROG/P' as const, name: 'ZP' };
    assert.equal(
      canHold(program, '/sap/bc/adt/programs/programs/zp/source/main'),
      true,
    );
    assert.equal(
      canHold(program, '/sap/bc/adt/programs/includes/zany/source/main'),
      true,
    );
    assert.equal(
      canHold(
        program,
        '/sap/bc/adt/functions/groups/svim/includes/lsvimfxx/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(program, '/sap/bc/adt/programs/programs/zq/source/main'),
      false,
    );
    assert.equal(
      canHold(program, '/sap/bc/adt/oo/classes/zp/source/main'),
      false,
    );
    assert.equal(
      canHold(
        program,
        '/sap/bc/adt/functions/groups/zfg/fmodules/z_f/source/main',
      ),
      false,
    );
  });
  it('a function group: its includes and modules, not another group’s modules nor its main source', () => {
    const group = { type: 'FUGR/F' as const, name: 'ZFG' };
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/functions/groups/zfg/includes/lzfgf01/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/functions/groups/zfg/fmodules/z_f/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/functions/groups/zother/fmodules/z_g/source/main',
      ),
      false,
    );
    assert.equal(
      canHold(group, '/sap/bc/adt/functions/groups/zfg/source/main'),
      false,
    );
    assert.equal(
      canHold(group, '/sap/bc/adt/programs/programs/zp/source/main'),
      false,
    );
    assert.equal(
      canHold(group, '/sap/bc/adt/oo/classes/zcl_a/source/main'),
      false,
    );
  });
  it('a function group: a program include it includes (SAPLSYSF holds RSLSTF00 and <%_LIST>)', () => {
    const group = { type: 'FUGR/F' as const, name: 'SYSF' };
    assert.equal(
      canHold(group, '/sap/bc/adt/programs/includes/rslstf00/source/main'),
      true,
    );
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/programs/includes/%3c%25_list%3e/source/main',
      ),
      true,
    );
  });
  it('a view-maintenance group: the SVIM includes it pulls in (FAGL_SETTINGS holds LSVIMFXX)', () => {
    const group = { type: 'FUGR/F' as const, name: 'FAGL_SETTINGS' };
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/functions/groups/svim/includes/lsvimfxx/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(
        group,
        '/sap/bc/adt/functions/groups/fagl_settings/includes/lfagl_settingsuxx/source/main',
      ),
      true,
    );
  });
  it('a function module: its own source', () => {
    const module = { type: 'FUGR/FF' as const, name: 'Z_F', group: 'ZFG' };
    assert.equal(
      canHold(
        module,
        '/sap/bc/adt/functions/groups/zfg/fmodules/z_f/source/main',
      ),
      true,
    );
    assert.equal(
      canHold(
        module,
        '/sap/bc/adt/functions/groups/zfg/fmodules/z_g/source/main',
      ),
      false,
    );
  });
});

describe('includeLinkFor', () => {
  it('a program and a program include: the program include, lower case and URI-encoded', () => {
    assert.equal(
      includeLinkFor({ type: 'PROG/P', name: 'ZP' }, 'ZP_I1'),
      '/sap/bc/adt/programs/includes/zp_i1/source/main',
    );
    assert.equal(
      includeLinkFor({ type: 'PROG/I', name: 'ZP_I1' }, '/ABC/ZP_I2'),
      '/sap/bc/adt/programs/includes/%2fabc%2fzp_i2/source/main',
    );
  });
  it("a function group: the group's function include", () => {
    assert.equal(
      includeLinkFor({ type: 'FUGR/F', name: 'ZFG' }, 'LZFGF01'),
      '/sap/bc/adt/functions/groups/zfg/includes/lzfgf01/source/main',
    );
  });
  it('each link it builds parses as the include it names', () => {
    for (const [object, name] of [
      [{ type: 'PROG/P', name: 'ZP' }, '/ABC/ZP_I1'],
      [{ type: 'FUGR/F', name: '/ABC/FG' }, '/ABC/LFGF01'],
    ] as const) {
      const link = includeLinkFor(object, name);
      assert.ok(link !== undefined && parseInclude(link) !== undefined);
    }
  });
  it('anything else, and no name: undefined (not_resolvable)', () => {
    assert.equal(
      includeLinkFor({ type: 'CLAS/OC', name: 'ZCL_A' }, 'ZP_I1'),
      undefined,
    );
    assert.equal(
      includeLinkFor({ type: 'INTF/OI', name: 'ZIF_A' }, 'ZP_I1'),
      undefined,
    );
    assert.equal(
      includeLinkFor({ type: 'FUGR/FF', name: 'Z_F', group: 'ZFG' }, 'LZFGF01'),
      undefined,
    );
    assert.equal(includeLinkFor({ type: 'PROG/P', name: 'ZP' }, ''), undefined);
  });
});
