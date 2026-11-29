/**
 * The outline as the analyzer answers it (spec §1.4 `outline`, design §5.0,
 * §4.5's element-kind table): SAP's document, its tree, and the flat list of
 * every element SAP lists with its status. A part carries its canonical
 * address and ref; a local method carries its provisional address and
 * neither; an informational element carries neither, with its reason. No
 * request: the analyzer hands the documents read.
 */

import type {
  IOutlineElement,
  IOutlineLink,
} from '@mcp-abap-adt/adt-strategies';
import { functionModuleInclude, includeOf, resolveLink } from './includes';
import { decodeRef, encodeRef } from './ref';
import { isGetHandlerName } from './scanner/getStatements';
import { isClassElement, programKind } from './scanner/identity';
import type {
  FullAddress,
  GetHandlers,
  ObjectOutlineTree,
  OutlineElement,
  Side,
  SourceObject,
  SourceOutline,
} from './types';

/**
 * The navigation link of each provisional local method this analyzer's
 * outline answered (its `implementationIdentifier`): an `OutlineElement`
 * carries no link of its own, so the element itself keys it. An outline
 * passed back as it was answered keeps them.
 */
const PROVISIONAL_LINK = 'provisionalLink';

/**
 * A value kept on an element itself, non-enumerable: no serialised outline
 * carries it, and it lives as long as the element (nothing module-level).
 */
function attach(element: OutlineElement, key: string, value: unknown): void {
  Object.defineProperty(element, key, { value, enumerable: false });
}

function attached(element: OutlineElement, key: string): unknown {
  const value: unknown = Object.getOwnPropertyDescriptor(element, key)?.value;
  return value;
}

/** The navigation link of a provisional element of an outline this analyzer answered. */
export function provisionalLinkOf(element: OutlineElement): string | undefined {
  const link = attached(element, PROVISIONAL_LINK);
  return typeof link === 'string' ? link : undefined;
}

/**
 * The address an informational element would have as a part: a duplicate's
 * and an abbreviated handler's, so a full address names it exactly (every
 * field, side and occurrence included) before it is refused.
 */
const INTENDED_ADDRESS = 'intendedAddress';

/** The address an informational element of an outline this analyzer answered would have. */
export function intendedAddressOf(
  element: OutlineElement,
): FullAddress | undefined {
  const kept = attached(element, INTENDED_ADDRESS);
  return typeof kept === 'string' ? decodeRef(kept)?.address : undefined;
}

/** Keeps the address an informational element would have, as a ref's text. */
function intend(element: OutlineElement, address: FullAddress): void {
  attach(element, INTENDED_ADDRESS, encodeRef({ v: 1, address, link: '' }));
}

/** An element's type code, as SAP wrote it. */
export function typeOf(element: IOutlineElement): string {
  return element.type ?? element.unknownType ?? '';
}

/** The element kinds that are parts on a program's or function group's side (design §5.2). */
const PROGRAM_PARTS: Readonly<Record<string, readonly Side[]>> = {
  PU: ['implementation'],
  PM: ['implementation'],
  PL: ['definition', 'implementation'],
  PN: ['definition'],
  PE: ['implementation'],
};

/** Whether a kind is a part: every kind of the scanner's table, a local method, a function module, a class's positioned element. */
export function isPartKind(type: string): boolean {
  if (type === 'FUGR/FF') return true;
  if (isClassElement(type)) return true;
  const kind = programKind(type);
  return kind !== undefined && (kind in PROGRAM_PARTS || kind === 'PLM');
}

function link(element: IOutlineElement, rel: string): IOutlineLink | undefined {
  return element.links.find((each) => each.rel === rel);
}

interface Walked {
  element: IOutlineElement;
  /** Enclosing elements, outermost first, the root left out. */
  ancestors: readonly IOutlineElement[];
}

function flatten(root: IOutlineElement): Walked[] {
  const walked: Walked[] = [];
  const visit = (element: IOutlineElement, ancestors: IOutlineElement[]) => {
    walked.push({ element, ancestors });
    for (const child of element.children) visit(child, [...ancestors, element]);
  };
  for (const child of root.children) visit(child, []);
  return walked;
}

const informational = (
  element: IOutlineElement,
  scope: readonly string[],
  include: string,
  reason: 'informational' | 'abbreviated_name',
): OutlineElement => ({
  type: typeOf(element),
  name: element.name,
  scope,
  include,
  readable: false,
  informational: { reason },
});

/** A class's or an interface's elements, on SAP's positions (design §5.1). */
function classElements(
  tree: ObjectOutlineTree,
  root: IOutlineElement,
): OutlineElement[] {
  const base = tree.base;
  const rootBlock =
    link(root, 'definitionBlock') ?? link(root, 'definitionIdentifier');
  const rootInclude =
    rootBlock === undefined ? '' : includeOf(resolveLink(rootBlock.href, base));
  const elements: OutlineElement[] = [];
  const all: Walked[] = [{ element: root, ancestors: [] }, ...flatten(root)];
  for (const { element, ancestors } of all) {
    const inner = ancestors.map((each) => each.name);
    const scopeFor = (include: string) =>
      element === root
        ? []
        : include === rootInclude
          ? [root.name, ...inner]
          : inner;
    let positioned = false;
    for (const [side, rel] of [
      ['definition', 'definitionBlock'],
      ['implementation', 'implementationBlock'],
    ] as const) {
      const block = link(element, rel);
      if (block?.start === undefined || block.end === undefined) continue;
      positioned = true;
      const href = resolveLink(block.href, base);
      const include = includeOf(href);
      const address: FullAddress = {
        include,
        type: typeOf(element),
        name: element.name,
        scope: scopeFor(include),
        side,
      };
      elements.push({
        type: address.type,
        name: element.name,
        scope: address.scope,
        include,
        lines: { first: block.start.line, last: block.end.line },
        readable: true,
        address,
        ref: encodeRef({
          v: 1,
          address,
          link: href,
          position: {
            start: [block.start.line, block.start.column],
            end: [block.end.line, block.end.column],
          },
        }),
      });
    }
    if (positioned) continue;
    const first = element.links[0];
    const include =
      first === undefined ? '' : includeOf(resolveLink(first.href, base));
    elements.push(
      informational(element, scopeFor(include), include, 'informational'),
    );
  }
  return elements;
}

/** The `GET` handlers an outline names among its events (spec §2.1). */
export function getHandlersOf(tree: ObjectOutlineTree): GetHandlers {
  if (tree.root === undefined) return [];
  return flatten(tree.root)
    .map(({ element }) => element)
    .filter(
      (element) =>
        programKind(typeOf(element)) === 'PE' && isGetHandlerName(element.name),
    )
    .map((element) => element.name);
}

/** A program's, an include's or a function group's elements (design §5.2). */
function programElements(
  trees: readonly ObjectOutlineTree[],
): OutlineElement[] {
  // A function group's own outline and its include's both list the modules
  // and includes: the include's is read first, and an element of the own
  // outline is taken only when the include's does not list it.
  const [first, ...rest] = trees;
  const firstWalked =
    first?.root === undefined
      ? []
      : flatten(first.root).map((each) => ({ ...each, tree: first }));
  const listed = new Set(
    firstWalked.map(({ element }) => `${typeOf(element)} ${element.name}`),
  );
  const unique = [
    ...firstWalked,
    ...rest.flatMap((tree) =>
      tree.root === undefined
        ? []
        : flatten(tree.root)
            .filter(
              ({ element }) =>
                !listed.has(`${typeOf(element)} ${element.name}`),
            )
            .map((each) => ({ ...each, tree })),
    ),
  ];
  const getHandlers = trees.flatMap((tree) => getHandlersOf(tree));
  const handlerKey = (name: string, include: string) =>
    `${name.toUpperCase()} ${include}`;
  const handlerCounts = new Map<string, number>();
  for (const { element, tree } of unique) {
    if (programKind(typeOf(element)) !== 'PE') continue;
    const href = link(element, 'definitionIdentifier')?.href;
    if (href === undefined) continue;
    const key = handlerKey(
      element.name,
      includeOf(resolveLink(href, tree.base)),
    );
    handlerCounts.set(key, (handlerCounts.get(key) ?? 0) + 1);
  }
  const occurrences = new Map<string, number>();
  const elements: OutlineElement[] = [];
  for (const { element, ancestors, tree } of unique) {
    const type = typeOf(element);
    const kind = programKind(type);
    const scope = ancestors.map((each) => each.name);
    const identifier =
      link(element, 'definitionIdentifier') ?? element.links[0];
    const href =
      identifier === undefined ? '' : resolveLink(identifier.href, tree.base);
    const include = includeOf(href);
    if (type === 'FUGR/FF') {
      const group = tree.root?.name ?? '';
      const address: FullAddress = {
        include,
        type,
        name: element.name,
        scope: [group],
        side: 'implementation',
      };
      elements.push({
        type,
        name: element.name,
        scope: address.scope,
        include,
        readable: true,
        address,
        ref: encodeRef({ v: 1, address, link: href }),
      });
      continue;
    }
    if (kind === 'PLM') {
      const implementation = link(element, 'implementationIdentifier');
      const navigated =
        implementation === undefined
          ? href
          : resolveLink(implementation.href, tree.base);
      const provisional: OutlineElement = {
        type,
        name: element.name,
        scope,
        include: includeOf(navigated),
        readable: true,
        provisional: {
          include: includeOf(navigated),
          type,
          name: element.name,
          scope,
          side: 'implementation',
        },
      };
      attach(provisional, PROVISIONAL_LINK, navigated);
      elements.push(provisional);
      continue;
    }
    const sides = kind === undefined ? undefined : PROGRAM_PARTS[kind];
    if (sides === undefined || identifier === undefined) {
      elements.push(informational(element, scope, include, 'informational'));
      continue;
    }
    if (kind === 'PE') {
      const key = handlerKey(element.name, include);
      const occurrence = (occurrences.get(key) ?? 0) + 1;
      occurrences.set(key, occurrence);
      if (element.name.includes('...')) {
        const abbreviated = informational(
          element,
          scope,
          include,
          'abbreviated_name',
        );
        intend(abbreviated, {
          include,
          type,
          name: element.name,
          scope,
          side: 'implementation',
          occurrence,
        });
        elements.push(abbreviated);
        continue;
      }
      const address: FullAddress = {
        include,
        type,
        name: element.name,
        scope,
        side: 'implementation',
        occurrence,
      };
      elements.push({
        type,
        name: element.name,
        scope,
        include,
        readable: true,
        address,
        ref: encodeRef({
          v: 1,
          address,
          link: href,
          handlers: handlerCounts.get(key) ?? 1,
          get_handlers: [...getHandlers],
        }),
      });
      continue;
    }
    for (const side of sides) {
      const address: FullAddress = {
        include,
        type,
        name: element.name,
        scope,
        side,
      };
      elements.push({
        type,
        name: element.name,
        scope,
        include,
        readable: true,
        address,
        ref: encodeRef({ v: 1, address, link: href }),
      });
    }
  }
  return elements;
}

/** The key of a full address, for comparing two. */
export function addressKey(address: FullAddress): string {
  return JSON.stringify([
    address.include,
    address.type.toUpperCase(),
    address.name.toUpperCase(),
    address.scope.map((name) => name.toUpperCase()),
    address.side,
    address.occurrence ?? 0,
  ]);
}

/** Two entries of one full address are both informational, `duplicate_address` (design §5.0). */
function markDuplicates(elements: OutlineElement[]): OutlineElement[] {
  const counts = new Map<string, number>();
  for (const element of elements)
    if (element.address !== undefined) {
      const key = addressKey(element.address);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  return elements.map((element) => {
    if (element.address === undefined) return element;
    if ((counts.get(addressKey(element.address)) ?? 0) < 2) return element;
    const duplicate: OutlineElement = {
      type: element.type,
      name: element.name,
      scope: element.scope,
      include: element.include,
      ...(element.lines === undefined ? {} : { lines: element.lines }),
      readable: false,
      informational: { reason: 'duplicate_address' },
    };
    intend(duplicate, element.address);
    return duplicate;
  });
}

/**
 * The analyzer's outline from SAP's documents: `document` and `tree` are
 * the object's own outline; `inner`, for a function group, the outline of
 * its first include, which answers the whole group (design §2).
 */
export function buildOutline(
  object: SourceObject,
  document: string,
  tree: ObjectOutlineTree,
  inner?: ObjectOutlineTree,
): SourceOutline {
  const root = tree.root;
  if (object.type === 'FUGR/FF') {
    const include = functionModuleInclude(object.group, object.name);
    const address: FullAddress = {
      include,
      type: 'FUGR/FF',
      name: object.name.toUpperCase(),
      scope: [object.group.toUpperCase()],
      side: 'implementation',
    };
    return {
      document,
      tree,
      elements: [
        {
          type: 'FUGR/FF',
          name: address.name,
          scope: address.scope,
          include,
          readable: true,
          address,
          ref: encodeRef({ v: 1, address, link: include }),
        },
      ],
    };
  }
  if (root === undefined) return { document, tree, elements: [] };
  const elements =
    object.type === 'CLAS/OC' || object.type === 'INTF/OI'
      ? classElements(tree, root)
      : programElements(inner === undefined ? [tree] : [inner, tree]);
  return { document, tree, elements: markDuplicates(elements) };
}
