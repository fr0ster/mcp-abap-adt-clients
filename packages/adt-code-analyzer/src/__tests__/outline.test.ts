/**
 * The outline and its addresses (spec §4.2, "Per call" `outline`, its
 * statuses): every element kind of design §4.5's kind table over the
 * recorded outlines and the fixtures.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readObjectOutline } from '@mcp-abap-adt/adt-strategies';
import { buildOutline, getHandlersOf } from '../outline';
import { decodeRef } from '../ref';
import { blockEndScanner } from '../scanner';
import type { OutlineElement, SourceObject } from '../types';
import { fixture, recorded } from './helpers/fixtures';

function outlineOf(object: SourceObject, document: string, inner?: string) {
  return buildOutline(
    object,
    document,
    readObjectOutline(document),
    inner === undefined ? undefined : readObjectOutline(inner),
  );
}
const find = (
  elements: readonly OutlineElement[],
  type: string,
  name: string,
) => elements.filter((each) => each.type === type && each.name === name);
const status = (element: OutlineElement | undefined) =>
  element === undefined
    ? 'absent'
    : element.readable
      ? element.provisional !== undefined
        ? 'provisional'
        : `part ${element.address?.side}`
      : `informational ${element.informational?.reason}`;

describe('a class', () => {
  const outline = outlineOf(
    { type: 'CLAS/OC', name: 'ZMCP_D1_276D_CL' },
    recorded('read-outline-local-class'),
  );
  const main = '/sap/bc/adt/oo/classes/zmcp_d1_276d_cl/source/main';
  it('the class itself on both sides, its scope empty', () => {
    const own = find(outline.elements, 'CLAS/OC', 'ZMCP_D1_276D_CL');
    assert.deepEqual(own.map(status), [
      'part definition',
      'part implementation',
    ]);
    assert.deepEqual(own[0]?.address, {
      include: main,
      type: 'CLAS/OC',
      name: 'ZMCP_D1_276D_CL',
      scope: [],
      side: 'definition',
    });
    assert.deepEqual(own[0]?.lines, { first: 1, last: 7 });
  });
  it('a method on both sides, scoped by its class, with lines and a ref holding its position', () => {
    const [definition, implementation] = find(
      outline.elements,
      'CLAS/OM',
      'PUB',
    );
    assert.deepEqual(definition?.address?.scope, ['ZMCP_D1_276D_CL']);
    assert.deepEqual(implementation?.lines, { first: 10, last: 13 });
    assert.deepEqual(decodeRef(implementation?.ref ?? ''), {
      v: 1,
      address: implementation?.address,
      link: `${main}#start=10,2;end=13,11`,
      position: { start: [10, 2], end: [13, 11] },
    });
  });
  it('a local class of the local includes and its method, scoped lexically', () => {
    const [definition, implementation] = find(
      outline.elements,
      'CLAS/OCL',
      'LCL_HELPER',
    );
    assert.equal(
      definition?.include,
      '/sap/bc/adt/oo/classes/zmcp_d1_276d_cl/includes/definitions',
    );
    assert.deepEqual(definition?.scope, []);
    assert.equal(
      implementation?.include,
      '/sap/bc/adt/oo/classes/zmcp_d1_276d_cl/includes/implementations',
    );
    const [, method] = find(outline.elements, 'CLAS/OLD', 'HELP');
    assert.deepEqual(method?.address?.scope, ['LCL_HELPER']);
  });
  it('an attribute: its definition; text elements: informational', () => {
    assert.deepEqual(find(outline.elements, 'CLAS/OA', 'HELPER').map(status), [
      'part definition',
    ]);
    assert.deepEqual(
      find(outline.elements, 'CLAS/OCX', 'ZMCP_D1_276D_CL').map(status),
      ['informational informational'],
    );
  });
});

describe('an interface', () => {
  const outline = outlineOf(
    { type: 'INTF/OI', name: 'ZMCP_D1_9E25_IF' },
    recorded('read-outline-interface'),
  );
  it('the interface and its method: their definitions, scoped by the interface', () => {
    assert.deepEqual(
      find(outline.elements, 'INTF/OI', 'ZMCP_D1_9E25_IF').map(status),
      ['part definition'],
    );
    const [method] = find(outline.elements, 'INTF/IO', 'RUN');
    assert.deepEqual(method?.address, {
      include: '/sap/bc/adt/oo/interfaces/zmcp_d1_9e25_if/source/main',
      type: 'INTF/IO',
      name: 'RUN',
      scope: ['ZMCP_D1_9E25_IF'],
      side: 'definition',
    });
  });
});

describe('a program', () => {
  const outline = outlineOf(
    { type: 'PROG/P', name: 'ZPROG' },
    fixture('program-outline.xml'),
  );
  const main = '/sap/bc/adt/programs/programs/zprog/source/main';
  const include = '/sap/bc/adt/programs/includes/zprog_i01/source/main';
  it('every element kind with its status', () => {
    const kinds: [string, string, string[]][] = [
      ['PROG/PU', 'CALC', ['part implementation']],
      ['PROG/PM', 'USER_COMMAND', ['part implementation']],
      ['PROG/PL', 'LCL', ['part definition', 'part implementation']],
      ['PROG/PLM', 'GO', ['provisional']],
      ['PROG/PN', 'LIF', ['part definition']],
      ['PROG/PNM', 'DO', ['informational informational']],
      ['PROG/PLE', 'CLICKED', ['informational informational']],
      ['PROG/PD', 'GV_TEXT', ['informational informational']],
      ['PROG/I', 'ZPROG_I01', ['informational informational']],
      ['PROG/PE', 'START-OF-SELECTION', ['part implementation']],
      ['PROG/PE', 'AT ... VALUE ... P_A', ['part implementation']],
    ];
    for (const [type, name, statuses] of kinds)
      assert.deepEqual(
        find(outline.elements, type, name).map(status),
        statuses,
        `${type} ${name}`,
      );
  });
  it('the root itself is no element', () => {
    assert.deepEqual(find(outline.elements, 'PROG/P', 'ZPROG'), []);
  });
  it('a form in an include: its include without the context query', () => {
    const [form] = find(outline.elements, 'PROG/PU', 'INC_FORM');
    assert.equal(form?.address?.include, include);
    assert.equal(
      decodeRef(form?.ref ?? '')?.link.startsWith(`${include}?context=`),
      true,
    );
  });
  it('a local method: provisional, its include the link’s, no address and no ref', () => {
    const [method] = find(outline.elements, 'PROG/PLM', 'GO');
    assert.equal(method?.address, undefined);
    assert.equal(method?.ref, undefined);
    assert.deepEqual(method?.provisional, {
      include: main,
      type: 'PROG/PLM',
      name: 'GO',
      scope: ['LCL'],
      side: 'implementation',
    });
  });
  it('a local interface method is scoped by its interface', () => {
    assert.deepEqual(find(outline.elements, 'PROG/PNM', 'DO')[0]?.scope, [
      'LIF',
    ]);
  });
  it('END-OF-SELECTION twice: two parts, occurrence 1 and 2, each its own ref with the count', () => {
    const handlers = find(outline.elements, 'PROG/PE', 'END-OF-SELECTION');
    assert.deepEqual(
      handlers.map((each) => each.address?.occurrence),
      [1, 2],
    );
    assert.deepEqual(
      handlers.map((each) => decodeRef(each.ref ?? '')?.handlers),
      [2, 2],
    );
    assert.notEqual(handlers[0]?.ref, handlers[1]?.ref);
  });
  it('a handler’s ref carries the outline’s GET handlers', () => {
    const [handler] = find(outline.elements, 'PROG/PE', 'START-OF-SELECTION');
    assert.deepEqual(decodeRef(handler?.ref ?? '')?.get_handlers, [
      'GET PERNR',
    ]);
    assert.deepEqual(getHandlersOf(outline.tree), ['GET PERNR']);
    const [get] = find(outline.elements, 'PROG/PE', 'GET PERNR');
    assert.equal(get?.address?.include, include);
  });
  it('the recorded program outline', () => {
    const recordedOutline = outlineOf(
      { type: 'PROG/P', name: 'ZMCP_D1_9E25_PR' },
      recorded('read-outline-program'),
    );
    assert.deepEqual(
      find(recordedOutline.elements, 'PROG/PLM', 'GO').map(status),
      ['provisional'],
    );
    assert.deepEqual(
      find(recordedOutline.elements, 'PROG/PE', 'START-OF-SELECTION').map(
        status,
      ),
      ['part implementation'],
    );
    assert.equal(recordedOutline.document, recorded('read-outline-program'));
  });
});

describe('a report’s event handlers (recorded: abbreviated names are parts)', () => {
  const outline = outlineOf(
    { type: 'PROG/P', name: 'ZPROBE_EVT_ABBR' },
    fixture('report-events-outline.xml'),
  );
  const main = '/sap/bc/adt/programs/programs/zprobe_evt_abbr/source/main';
  const i3 = '/sap/bc/adt/programs/includes/zprobe_evt_abbr_i3/source/main';
  const handlers = outline.elements.filter((each) => each.type === 'PROG/PE');
  it('every handler is readable with a ref, none informational', () => {
    assert.equal(handlers.length, 15);
    for (const each of handlers) {
      assert.equal(each.readable, true, each.name);
      assert.equal(each.informational, undefined, each.name);
      assert.notEqual(decodeRef(each.ref ?? ''), undefined, each.name);
    }
  });
  it('an abbreviated name is its address: SAP’s name, occurrence 1', () => {
    const [radio] = find(
      outline.elements,
      'PROG/PE',
      'AT ... RADIOBUTTON... G1',
    );
    assert.deepEqual(radio?.address, {
      include: main,
      type: 'PROG/PE',
      name: 'AT ... RADIOBUTTON... G1',
      scope: [],
      side: 'implementation',
      occurrence: 1,
    });
  });
  it('a handler opening inside an include has that include, from its own link', () => {
    // The outline lists ZPROBE_EVT_ABBR_I2 after …_I3 and its xml:base is
    // the program: neither the last include listed nor the base gives …_I3.
    const [command] = find(outline.elements, 'PROG/PE', 'AT USER-COMMAND');
    assert.equal(command?.address?.include, i3);
    assert.equal(command?.include, i3);
    assert.equal(
      decodeRef(command?.ref ?? '')?.link,
      `${i3}?context=%2fsap%2fbc%2fadt%2fprograms%2fprograms%2fzprobe_evt_abbr#type=PROG%2FPE;name=AT%20USER-COMMAND`,
    );
  });
  it('each handler’s ref carries the handler names of its include', () => {
    const inMain = handlers
      .filter((each) => each.include === main)
      .map((each) => each.name);
    const [value] = find(outline.elements, 'PROG/PE', 'AT ... VALUE ... P_A');
    const [command] = find(outline.elements, 'PROG/PE', 'AT USER-COMMAND');
    assert.deepEqual(decodeRef(value?.ref ?? '')?.event_names, inMain);
    assert.equal(inMain.includes('AT USER-COMMAND'), false);
    assert.deepEqual(decodeRef(command?.ref ?? '')?.event_names, [
      'AT USER-COMMAND',
    ]);
  });
});

describe('a handler with no definitionIdentifier link (the same link rule everywhere)', () => {
  const rel = (kind: string) =>
    `http://www.sap.com/adt/relations/source/${kind}`;
  const main = '/sap/bc/adt/programs/programs/zprog/source/main';
  const handlerElement = (name: string, kind: string) =>
    `<abapsource:objectStructureElement adtcore:name="${name}" adtcore:type="PROG/PE"><atom:link rel="${rel(kind)}" href="${main}#type=PROG%2FPE;name=${encodeURIComponent(name)}"/></abapsource:objectStructureElement>`;
  const document = [
    `<abapsource:objectStructureElement xml:base="${main}" adtcore:name="ZPROG" adtcore:type="PROG/P" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `<atom:link rel="${rel('definitionIdentifier')}" href="/sap/bc/adt/programs/programs/zprog"/>`,
    handlerElement('AT ... P_B', 'implementationIdentifier'),
    handlerElement('AT ... VALUE ... P_B', 'definitionIdentifier'),
    '</abapsource:objectStructureElement>',
  ].join('');
  const outline = outlineOf({ type: 'PROG/P', name: 'ZPROG' }, document);

  it('both handlers are parts, each in the other’s event_names', () => {
    const [short] = find(outline.elements, 'PROG/PE', 'AT ... P_B');
    const [value] = find(outline.elements, 'PROG/PE', 'AT ... VALUE ... P_B');
    assert.equal(short?.readable, true);
    const names = ['AT ... P_B', 'AT ... VALUE ... P_B'];
    assert.deepEqual(decodeRef(short?.ref ?? '')?.event_names, names);
    assert.deepEqual(decodeRef(value?.ref ?? '')?.event_names, names);
  });

  it('locating the VALUE-REQUEST handler answers abbreviation_ambiguous', () => {
    const [value] = find(outline.elements, 'PROG/PE', 'AT ... VALUE ... P_B');
    const decoded = decodeRef(value?.ref ?? '');
    assert.ok(decoded !== undefined && value?.address !== undefined);
    const located = blockEndScanner.handler(
      'AT SELECTION-SCREEN ON VALUE-REQUEST FOR p_b.\n  CHECK 1 = 1.\n',
      value.address,
      decoded.handlers ?? 1,
      decoded.get_handlers ?? [],
      decoded.event_names ?? [value.address.name],
    );
    assert.ok(located.kind === 'refusal');
    assert.equal(located.refusal.code, 'abbreviation_ambiguous');
  });
});

describe('a program on ABAP cloud (recorded: readable, not creatable)', () => {
  it('its outline reads as on premise: local classes, methods and handlers', () => {
    const outline = outlineOf(
      { type: 'PROG/P', name: 'DEMO_ABAP_OBJECTS_EVENTS' },
      recorded('read-outline-program-abap-cloud'),
    );
    assert.deepEqual(find(outline.elements, 'PROG/PL', 'LIST').map(status), [
      'part definition',
      'part implementation',
    ]);
    assert.deepEqual(
      find(outline.elements, 'PROG/PE', 'START-OF-SELECTION').map(status),
      ['part implementation'],
    );
    assert.ok(
      outline.elements.some(
        (each) => each.type === 'PROG/PLM' && each.provisional !== undefined,
      ),
    );
  });
  it('an include’s outline answers its main program’s', () => {
    const outline = outlineOf(
      { type: 'PROG/I', name: '/AIF/CONTACT_LIST_TOP' },
      recorded('read-outline-include-abap-cloud'),
    );
    assert.equal(outline.tree.root?.name, '/AIF/CONTACT_LIST');
    assert.ok(outline.elements.length > 0);
  });
});

describe('a function group', () => {
  const own = fixture('group-outline.xml');
  const outline = outlineOf(
    { type: 'FUGR/F', name: 'ZFG' },
    own,
    fixture('group-include-outline.xml'),
  );
  it('its own outline is the document and the tree', () => {
    assert.equal(outline.document, own);
    assert.equal(outline.tree.root?.name, 'ZFG');
  });
  it('elements of the include outline, the modules and includes of both once', () => {
    assert.deepEqual(find(outline.elements, 'FUGR/PU', 'FG_FORM').map(status), [
      'part implementation',
    ]);
    assert.deepEqual(
      find(outline.elements, 'FUGR/PM', 'FG_MODULE').map(status),
      ['part implementation'],
    );
    assert.deepEqual(
      find(outline.elements, 'FUGR/FF', 'Z_FG_RUN').map(status),
      ['part implementation'],
    );
    assert.deepEqual(find(outline.elements, 'FUGR/I', 'LZFGTOP').map(status), [
      'informational informational',
    ]);
    assert.deepEqual(find(outline.elements, 'FUGR/I', 'LZFGD01').map(status), [
      'informational informational',
    ]);
  });
  it('a function module: its source, scoped by its group, a ref without position', () => {
    const [module] = find(outline.elements, 'FUGR/FF', 'Z_FG_RUN');
    assert.deepEqual(module?.address, {
      include: '/sap/bc/adt/functions/groups/zfg/fmodules/z_fg_run/source/main',
      type: 'FUGR/FF',
      name: 'Z_FG_RUN',
      scope: ['ZFG'],
      side: 'implementation',
    });
    assert.equal(decodeRef(module?.ref ?? '')?.position, undefined);
  });
  it('a local method provisional on its link’s include …D01', () => {
    const [method] = find(outline.elements, 'FUGR/PLM', 'RUN');
    assert.equal(
      method?.provisional?.include,
      '/sap/bc/adt/functions/groups/zfg/includes/lzfgd01/source/main',
    );
  });
  it('the recorded group outline alone', () => {
    const recordedOutline = outlineOf(
      { type: 'FUGR/F', name: 'ZMCP_D19E25' },
      recorded('read-outline-function-group'),
    );
    assert.deepEqual(
      find(recordedOutline.elements, 'FUGR/FF', 'Z_MCP_D1_9E25').map(status),
      ['part implementation'],
    );
  });
});

describe('a function module', () => {
  it('is the module alone, from no document', () => {
    const outline = buildOutline(
      { type: 'FUGR/FF', name: 'Z_F', group: 'ZFG' },
      '',
      { base: undefined, root: undefined },
    );
    assert.deepEqual(
      outline.elements.map((each) => each.address),
      [
        {
          include: '/sap/bc/adt/functions/groups/zfg/fmodules/z_f/source/main',
          type: 'FUGR/FF',
          name: 'Z_F',
          scope: ['ZFG'],
          side: 'implementation',
        },
      ],
    );
  });
});

describe('duplicates', () => {
  it('two entries of one full address are both duplicate_address, without an address', () => {
    const document = fixture('program-outline.xml').replace(
      '<abapsource:objectStructureElement adtcore:name="USER_COMMAND"',
      '<abapsource:objectStructureElement adtcore:name="CALC" adtcore:type="PROG/PU"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="/sap/bc/adt/programs/programs/zprog/source/main#type=PROG%2FPU;name=CALC"/></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="USER_COMMAND"',
    );
    const outline = outlineOf({ type: 'PROG/P', name: 'ZPROG' }, document);
    const forms = find(outline.elements, 'PROG/PU', 'CALC');
    assert.deepEqual(forms.map(status), [
      'informational duplicate_address',
      'informational duplicate_address',
    ]);
    assert.deepEqual(
      forms.map((each) => each.address),
      [undefined, undefined],
    );
  });
});
