/**
 * `ref` (spec §4.1): base64url of the UTF-8 JSON
 * `{ v: 1, address, link, position?, handlers?, get_handlers?, event_names? }`;
 * anything that does not parse to exactly this shape is undecodable.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decodeRef, encodeRef, type RefContent } from '../ref';

const address = {
  include: '/sap/bc/adt/oo/classes/zcl_a/source/main',
  type: 'CLAS/OM',
  name: 'PUB',
  scope: ['ZCL_A'],
  side: 'implementation' as const,
};
const encode = (value: unknown) =>
  Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');

describe('ref', () => {
  it('round-trips a class element with its position', () => {
    const content: RefContent = {
      v: 1,
      address,
      link: '/sap/bc/adt/oo/classes/zcl_a/source/main#start=10,2;end=13,11',
      position: { start: [10, 2], end: [13, 11] },
    };
    assert.deepEqual(decodeRef(encodeRef(content)), content);
  });
  it('round-trips a handler with its occurrence, count, the GET handlers and the event names', () => {
    const content: RefContent = {
      v: 1,
      address: {
        include: '/sap/bc/adt/programs/programs/zp/source/main',
        type: 'PROG/PE',
        name: 'START-OF-SELECTION',
        scope: [],
        side: 'implementation',
        occurrence: 2,
      },
      link: '/sap/bc/adt/programs/programs/zp/source/main#type=PROG%2FPE;name=START-OF-SELECTION',
      handlers: 3,
      get_handlers: ['GET PERNR'],
      event_names: ['START-OF-SELECTION', 'AT ... VALUE ... P_A'],
    };
    assert.deepEqual(decodeRef(encodeRef(content)), content);
  });
  it('a handler’s ref without event names (0.1.x) decodes them as its own name', () => {
    const handler = {
      include: '/sap/bc/adt/programs/programs/zp/source/main',
      type: 'PROG/PE',
      name: 'END-OF-SELECTION',
      scope: [],
      side: 'implementation',
      occurrence: 1,
    };
    assert.deepEqual(
      decodeRef(encode({ v: 1, address: handler, link: 'x', handlers: 1 }))
        ?.event_names,
      ['END-OF-SELECTION'],
    );
  });
  it('is base64url: no +, / or =', () => {
    const ref = encodeRef({
      v: 1,
      address: { ...address, name: '>>>???' },
      link: '?>?>',
    });
    for (const character of ['+', '/', '='])
      assert.equal(ref.includes(character), false);
  });
  it('round-trips non-ASCII names', () => {
    const content: RefContent = {
      v: 1,
      address: { ...address, name: 'ÄÖÜ' },
      link: 'x',
    };
    assert.deepEqual(decodeRef(encodeRef(content)), content);
  });

  const refused: [string, string][] = [
    ['not base64url', '***'],
    ['not JSON', Buffer.from('nope').toString('base64url')],
    ['another version', encode({ v: 2, address, link: 'x' })],
    ['no link', encode({ v: 1, address })],
    ['an extra field', encode({ v: 1, address, link: 'x', more: 1 })],
    [
      'an address field missing',
      encode({ v: 1, address: { ...address, side: undefined }, link: 'x' }),
    ],
    [
      'an extra address field',
      encode({ v: 1, address: { ...address, extra: 1 }, link: 'x' }),
    ],
    [
      'a side outside the two',
      encode({ v: 1, address: { ...address, side: 'both' }, link: 'x' }),
    ],
    [
      'a scope of no strings',
      encode({ v: 1, address: { ...address, scope: [1] }, link: 'x' }),
    ],
    [
      'an occurrence of 0',
      encode({ v: 1, address: { ...address, occurrence: 0 }, link: 'x' }),
    ],
    ['a fractional count', encode({ v: 1, address, link: 'x', handlers: 1.5 })],
    [
      'a position of one point',
      encode({ v: 1, address, link: 'x', position: { start: [1, 0] } }),
    ],
    [
      'a negative column',
      encode({
        v: 1,
        address,
        link: 'x',
        position: { start: [1, -1], end: [2, 0] },
      }),
    ],
    [
      'GET handlers of no strings',
      encode({ v: 1, address, link: 'x', get_handlers: [1] }),
    ],
    [
      'event names of no strings',
      encode({ v: 1, address, link: 'x', event_names: [1] }),
    ],
    ['an array', encode([1])],
    ['null', encode(null)],
  ];
  for (const [name, ref] of refused)
    it(`refuses ${name}`, () => {
      assert.equal(decodeRef(ref), undefined);
    });
});
