/**
 * Matching a target against the outline in use (spec §1.4 `resolve`): what
 * each target names before any request. A `ref` is decoded and its include
 * checked; a full address and a decoded `ref` are matched against the
 * outline given; a short form collects its candidates. A local method's
 * candidates (and their siblings) still need their navigation, which makes
 * them canonical; everything else is decided here.
 */

import { canHold } from './includes';
import {
  addressKey,
  intendedAddressOf,
  isPartKind,
  provisionalLinkOf,
} from './outline';
import { decodeRef, type RefContent } from './ref';
import { refuse } from './refusals';
import { programKind } from './scanner/identity';
import type {
  AnalyzerRefusal,
  FullAddress,
  OutlineElement,
  ShortAddress,
  SourceObject,
  SourceOutline,
  Target,
} from './types';

/** A part decided without navigation: its canonical address and its ref's content. */
export interface ElementMatch {
  kind: 'element';
  target: Target;
  address: FullAddress;
  content: RefContent;
}

/** A local method's candidates: each is navigated, and its answer makes it canonical. */
export interface ProvisionalMatch {
  kind: 'provisional';
  target: Target;
  /** A full address or a ref: the canonical address asked for. */
  wanted?: FullAddress | undefined;
  /** A short form's `include`, compared with the canonical includes. */
  include?: string | undefined;
  /** Parts a short form matched beside the provisional candidates. */
  parts: readonly ElementMatch[];
  /** Every provisional element navigated: the candidates and their siblings. */
  candidates: readonly Sibling[];
}

/** A provisional element of the outline: itself, its address, its navigation link. */
export interface Sibling {
  element: OutlineElement | undefined;
  address: FullAddress;
  link: string;
}

export type Match = ElementMatch | ProvisionalMatch | AnalyzerRefusal;

const upper = (text: string) => text.toUpperCase();

function sameScope(a: readonly string[], b: readonly string[]): boolean {
  return (
    a.length === b.length &&
    a.every((name, i) => upper(name) === upper(b[i] ?? ''))
  );
}

/** A target's address as a full address, when it names every field of one. */
export function fullOf(
  address: FullAddress | ShortAddress,
): FullAddress | undefined {
  const { include, type, name, scope, side, occurrence } = address;
  if (include === undefined || scope === undefined || side === undefined)
    return undefined;
  if (programKind(type) === 'PE' && occurrence === undefined) return undefined;
  return occurrence === undefined
    ? { include, type, name, scope, side }
    : { include, type, name, scope, side, occurrence };
}

function isProvisionalKind(type: string): boolean {
  return programKind(type) === 'PLM';
}

/** The link a provisional element is navigated by. */
function provisionalLink(element: OutlineElement): string | undefined {
  return element.provisional === undefined
    ? undefined
    : provisionalLinkOf(element);
}

/** The key of a type, name, scope and side: what siblings share. */
function siblingKey(of: FullAddress): string {
  return JSON.stringify([
    upper(of.type),
    upper(of.name),
    of.scope.map(upper),
    of.side,
  ]);
}

/** The key of a type and name, case ignored: what a short form names. */
function typeNameKey(type: string, name: string): string {
  return `${upper(type)}\n${upper(name)}`;
}

/** The key of a definition-side part: its type, name and scope, case ignored. */
export function definitionKey(
  type: string,
  name: string,
  scope: readonly string[],
): string {
  return JSON.stringify([upper(type), upper(name), scope.map(upper)]);
}

/**
 * The outline in use, indexed once per call: each lookup a target or an
 * element makes is a map's, not a walk over every element, so a call of
 * many targets on a large outline does work in proportion to the targets
 * and the outline, not to their product. Each map keeps the outline's
 * order, and a key names the first element a walk would have found.
 */
export interface OutlineIndex {
  readonly outline: SourceOutline;
  /** A part by its full address's key: the first that has it. */
  readonly parts: ReadonlyMap<string, OutlineElement>;
  /** An informational element by the key of the address it would have: the first. */
  readonly intended: ReadonlyMap<string, OutlineElement>;
  /** The provisional elements by type, name, scope and side, in order. */
  readonly provisionals: ReadonlyMap<string, readonly Sibling[]>;
  /** Every element by type and name, in order. */
  readonly named: ReadonlyMap<string, readonly OutlineElement[]>;
  /** A definition-side part by type, name and scope: the first. */
  readonly definitions: ReadonlyMap<string, OutlineElement>;
}

function pushed<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const held = map.get(key);
  if (held === undefined) map.set(key, [value]);
  else held.push(value);
}

/** The outline's index: one walk over its elements. */
export function indexOutline(outline: SourceOutline): OutlineIndex {
  const parts = new Map<string, OutlineElement>();
  const intended = new Map<string, OutlineElement>();
  const provisionals = new Map<string, Sibling[]>();
  const named = new Map<string, OutlineElement[]>();
  const definitions = new Map<string, OutlineElement>();
  for (const element of outline.elements) {
    pushed(named, typeNameKey(element.type, element.name), element);
    const { address, provisional } = element;
    if (address !== undefined) {
      const key = addressKey(address);
      if (!parts.has(key)) parts.set(key, element);
      if (address.side === 'definition') {
        const definition = definitionKey(
          element.type,
          element.name,
          element.scope,
        );
        if (!definitions.has(definition)) definitions.set(definition, element);
      }
    }
    const wouldBe = element.readable ? undefined : intendedAddressOf(element);
    if (wouldBe !== undefined) {
      const key = addressKey(wouldBe);
      if (!intended.has(key)) intended.set(key, element);
    }
    const link = provisionalLink(element);
    if (provisional !== undefined && link !== undefined)
      pushed(provisionals, siblingKey(provisional), {
        element,
        address: provisional,
        link,
      });
  }
  return { outline, parts, intended, provisionals, named, definitions };
}

/** The provisional elements of one type, name, scope and side. */
export function siblings(index: OutlineIndex, of: FullAddress): Sibling[] {
  return [...(index.provisionals.get(siblingKey(of)) ?? [])];
}

function elementMatch(target: Target, element: OutlineElement): Match {
  const content =
    element.ref === undefined ? undefined : decodeRef(element.ref);
  if (element.address === undefined || content === undefined)
    return refuse.notFound(target);
  return { kind: 'element', target, address: element.address, content };
}

function informationalRefusal(
  element: OutlineElement,
  address: FullAddress,
): AnalyzerRefusal {
  const reason = element.informational?.reason;
  if (reason === 'duplicate_address') return refuse.duplicateAddress(address);
  return refuse.notReadableAddress(
    address,
    reason === 'abbreviated_name' ? 'abbreviated_name' : 'informational',
  );
}

/** A full address (or a decoded ref's) matched against the outline. */
function matchFull(
  target: Target,
  address: FullAddress,
  index: OutlineIndex,
): Match {
  if (isProvisionalKind(address.type)) {
    const candidates = siblings(index, address);
    if (candidates.length === 0) return refuse.notFound(target);
    return {
      kind: 'provisional',
      target,
      wanted: address,
      parts: [],
      candidates,
    };
  }
  const key = addressKey(address);
  const part = index.parts.get(key);
  if (part !== undefined) return elementMatch(target, part);
  const informational = index.intended.get(key);
  if (informational !== undefined)
    return informationalRefusal(informational, address);
  return refuse.notFound(target);
}

function shortMatches(element: OutlineElement, short: ShortAddress): boolean {
  const address = element.address ?? element.provisional;
  if (upper(element.type) !== upper(short.type)) return false;
  if (upper(element.name) !== upper(short.name)) return false;
  if (short.scope !== undefined && !sameScope(element.scope, short.scope))
    return false;
  if (address === undefined) {
    // An informational element: no side, no occurrence of its own.
    return short.include === undefined || element.include === short.include;
  }
  if (short.side !== undefined && address.side !== short.side) return false;
  if (short.occurrence !== undefined && address.occurrence !== short.occurrence)
    return false;
  // A provisional include is the link's: a given include is compared after navigation.
  if (
    short.include !== undefined &&
    element.provisional === undefined &&
    address.include !== short.include
  )
    return false;
  return true;
}

/** A short form's candidates (spec §1.4 `resolve`, steps 1 and 2). */
function matchShort(
  target: Target,
  short: ShortAddress,
  index: OutlineIndex,
): Match {
  const matches = (
    index.named.get(typeNameKey(short.type, short.name)) ?? []
  ).filter((element) => shortMatches(element, short));
  if (matches.length === 0) return refuse.notFound(target);
  const readable = matches.filter((element) => element.readable);
  if (readable.length === 0) {
    const [first] = matches;
    const reason = first?.informational?.reason;
    if (first !== undefined && reason === 'duplicate_address')
      return refuse.duplicateAddress({
        include: first.include,
        type: first.type,
        name: first.name,
        scope: first.scope,
        side: short.side ?? 'implementation',
      });
    return refuse.notReadableType(
      short.type,
      reason === 'abbreviated_name' ? 'abbreviated_name' : 'informational',
    );
  }
  const parts: ElementMatch[] = [];
  for (const element of readable) {
    if (element.provisional !== undefined) continue;
    const match = elementMatch(target, element);
    if (match.kind === 'element') parts.push(match);
  }
  const provisionals = readable.filter(
    (element) => element.provisional !== undefined,
  );
  if (provisionals.length === 0) {
    if (parts.length === 1 && parts[0] !== undefined) return parts[0];
    return refuse.ambiguous(
      target,
      parts.map((part) => part.address),
    );
  }
  // Each provisional element once, by itself: two identical entries are two
  // candidates, so one canonical address shared is seen.
  const seen = new Set<OutlineElement>();
  const candidates: Sibling[] = [];
  for (const element of provisionals) {
    if (element.provisional === undefined) continue;
    for (const sibling of siblings(index, element.provisional)) {
      if (sibling.element === undefined || seen.has(sibling.element)) continue;
      seen.add(sibling.element);
      candidates.push(sibling);
    }
  }
  return {
    kind: 'provisional',
    target,
    include: short.include,
    parts,
    candidates,
  };
}

/**
 * What a target names, against the outline in use, indexed (`undefined`: a
 * read by `ref` alone). No request.
 */
export function matchTarget(
  object: SourceObject,
  target: Target,
  index: OutlineIndex | undefined,
): Match {
  if ('ref' in target) {
    const content = decodeRef(target.ref);
    if (content === undefined) return refuse.refInvalid('undecodable');
    const { address } = content;
    if (programKind(address.type) === 'PE' && content.handlers === undefined)
      return refuse.refInvalid('undecodable');
    if (!canHold(object, address.include))
      return refuse.refInvalid('foreign_include');
    if (!isPartKind(address.type))
      return refuse.notReadableAddress(address, 'informational');
    if (index !== undefined) return matchFull(target, address, index);
    if (isProvisionalKind(address.type))
      return {
        kind: 'provisional',
        target,
        wanted: address,
        parts: [],
        candidates: [{ element: undefined, address, link: content.link }],
      };
    return { kind: 'element', target, address, content };
  }
  const { address } = target;
  const full = fullOf(address);
  if (!isPartKind(address.type))
    return full === undefined
      ? refuse.notReadableType(address.type, 'informational')
      : refuse.notReadableAddress(full, 'informational');
  if (index === undefined) return refuse.notFound(target);
  return full === undefined
    ? matchShort(target, address, index)
    : matchFull(target, full, index);
}
