/**
 * What the statement at a part's start must be, per kind and side (design
 * §5.2's table; a class's and an interface's elements by SAP's positions,
 * §5.1). A kind outside the table has no expectation and is refused.
 *
 * Class and interface codes are a closed table here: the class itself and a
 * local class of its local includes (`CLAS/OC`, `CLAS/OCL`) are `CLASS`
 * blocks, the interface (`INTF/OI`) an `INTERFACE` block, a method
 * (`CLAS/OM`, a local class's `CLAS/OLD`, an interface's `INTF/IO`) a
 * `METHOD` block and a `METHODS` / `CLASS-METHODS` declaration; an
 * attribute, a type, an event and an implemented interface their own
 * declarations ({@link DECLARATIONS_OF}); any other positioned element is a
 * declaration statement.
 */

import type { FullAddress } from '../types';
import type { BlockKind } from './blocks';

export type Expectation =
  | { kind: 'block'; block: BlockKind; other?: BlockKind | undefined }
  | {
      kind: 'declaration';
      keywords: ReadonlySet<string>;
      /** The block the other side opens, so a start on it reads as `side`. */
      other?: BlockKind | undefined;
    };

const DECLARATIONS: ReadonlySet<string> = new Set([
  'DATA',
  'CLASS-DATA',
  'CONSTANTS',
  'STATICS',
  'TYPES',
  'EVENTS',
  'CLASS-EVENTS',
  'METHODS',
  'CLASS-METHODS',
  'INTERFACES',
  'ALIASES',
]);
const METHOD_DECLARATIONS: ReadonlySet<string> = new Set([
  'METHODS',
  'CLASS-METHODS',
]);

/**
 * The declarations of each known element code: an attribute or constant, a
 * type, an event, an implemented interface. A positioned code outside this
 * table is any declaration.
 */
const DECLARATIONS_OF: Readonly<Record<string, ReadonlySet<string>>> = {
  'CLAS/OA': new Set(['DATA', 'CLASS-DATA', 'CONSTANTS']),
  'INTF/IA': new Set(['DATA', 'CLASS-DATA', 'CONSTANTS']),
  'CLAS/OT': new Set(['TYPES']),
  'CLAS/OLT': new Set(['TYPES']),
  'INTF/IT': new Set(['TYPES']),
  'CLAS/OE': new Set(['EVENTS', 'CLASS-EVENTS']),
  'INTF/IE': new Set(['EVENTS', 'CLASS-EVENTS']),
  'CLAS/OR': new Set(['INTERFACES']),
};

const CLASS_BLOCKS: ReadonlySet<string> = new Set(['CLAS/OC', 'CLAS/OCL']);
const INTERFACE_BLOCKS: ReadonlySet<string> = new Set(['INTF/OI']);
const METHODS: ReadonlySet<string> = new Set([
  'CLAS/OM',
  'CLAS/OLD',
  'INTF/IO',
]);

/** The kind suffix of a program or function group element (`PROG/PU` → `PU`). */
export function programKind(type: string): string | undefined {
  if (type.startsWith('PROG/') || type.startsWith('FUGR/'))
    return type.slice(5);
  return undefined;
}

/** Whether a type is a class's or an interface's element. */
export function isClassElement(type: string): boolean {
  return type.startsWith('CLAS/') || type.startsWith('INTF/');
}

/** The statement a start must be, or `undefined` for a kind outside the table. */
export function expectationOf(address: FullAddress): Expectation | undefined {
  const { type, side } = address;
  const kind = programKind(type);
  if (kind !== undefined) {
    if (side === 'implementation') {
      if (kind === 'PU') return { kind: 'block', block: 'FORM' };
      if (kind === 'PM') return { kind: 'block', block: 'MODULE' };
      if (kind === 'PLM')
        return { kind: 'block', block: 'METHOD', other: undefined };
      if (kind === 'PL')
        return {
          kind: 'block',
          block: 'CLASS_IMPLEMENTATION',
          other: 'CLASS_DEFINITION',
        };
      return undefined;
    }
    if (kind === 'PL')
      return {
        kind: 'block',
        block: 'CLASS_DEFINITION',
        other: 'CLASS_IMPLEMENTATION',
      };
    if (kind === 'PN') return { kind: 'block', block: 'INTERFACE' };
    return undefined;
  }
  if (!isClassElement(type)) return undefined;
  if (CLASS_BLOCKS.has(type))
    return side === 'definition'
      ? {
          kind: 'block',
          block: 'CLASS_DEFINITION',
          other: 'CLASS_IMPLEMENTATION',
        }
      : {
          kind: 'block',
          block: 'CLASS_IMPLEMENTATION',
          other: 'CLASS_DEFINITION',
        };
  if (INTERFACE_BLOCKS.has(type))
    return side === 'definition'
      ? { kind: 'block', block: 'INTERFACE' }
      : undefined;
  if (side === 'implementation') return { kind: 'block', block: 'METHOD' };
  return METHODS.has(type)
    ? { kind: 'declaration', keywords: METHOD_DECLARATIONS, other: 'METHOD' }
    : { kind: 'declaration', keywords: DECLARATIONS_OF[type] ?? DECLARATIONS };
}

/** Whether a statement's first word is a method declaration (`METHODS`, `CLASS-METHODS`). */
export function isMethodDeclaration(keyword: string): boolean {
  return METHOD_DECLARATIONS.has(keyword);
}
