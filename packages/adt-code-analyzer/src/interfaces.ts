/**
 * `interfaces` (spec §1.4): how each kept outline element is called, without
 * reading it, by design §4.5's interfaces sequence.
 *
 * | Element | Its entry |
 * |---|---|
 * | form (`PU`), dialog module (`PM`) | `statement`: navigated; its opening statement through the period |
 * | local class (`PL`), local interface (`PN`) | `definition`: its definition part (a local class navigated with its link include's text as the body) |
 * | local method (`PLM`) | its class's definition; the method navigated with its siblings for its canonical address |
 * | local interface method (`PNM`) | its interface's definition; never navigated, no address |
 * | a global class's or interface's method | `definition`: its `definitionBlock` |
 * | a local class of a class's local include, and its methods | that class's `definitionBlock` |
 * | event handler, function module, any other element | no entry, no request |
 */

import { definitionStarts, firstRound } from './definition';
import { includeOf } from './includes';
import { addressKey, provisionalLinkOf } from './outline';
import { decodeRef, encodeRef } from './ref';
import { refuse } from './refusals';
import {
  definitionKey,
  indexOutline,
  type OutlineIndex,
  type Sibling,
  siblings,
} from './resolution';
import { type ByStatement, CallSession } from './session';
import type {
  AdtCodeAnalyzerOptions,
  ElementInterface,
  FullAddress,
  InterfaceAnswer,
  Located,
  NavigationStart,
  OutlineElement,
  ReadVersion,
  SourceObject,
  SourceOutline,
  SourcePoint,
} from './types';

const OK = <T>(value: T): Located<T> => ({ kind: 'ok', value });

/** The class and interface method codes whose declaration is their interface (design §6.1). */
const METHODS: ReadonlySet<string> = new Set(['CLAS/OM', 'INTF/IO']);

/** What an entry is read by. */
type Entry =
  | { kind: 'statement'; address: FullAddress; link: string }
  | {
      kind: 'navigated';
      address: FullAddress;
      link: string;
      /** A local class's definition: its link include's text is the body. */
      body: boolean;
    }
  | {
      kind: 'positioned';
      address: FullAddress;
      start: SourcePoint;
      end: SourcePoint;
    };

function programKind(type: string): string | undefined {
  return type.startsWith('PROG/') || type.startsWith('FUGR/')
    ? type.slice(5)
    : undefined;
}

/** The definition-side part of the outline named so. */
function definitionOf(
  outline: OutlineIndex,
  type: string,
  name: string,
  scope: readonly string[],
): OutlineElement | undefined {
  return outline.definitions.get(definitionKey(type, name, scope));
}

/** The element's container: the element itself, or the class or interface declaring it. */
function containerOf(
  outline: OutlineIndex,
  element: OutlineElement,
): OutlineElement | undefined {
  const kind = programKind(element.type);
  const prefix = element.type.slice(0, 5);
  const owner = element.scope[element.scope.length - 1];
  const outer = element.scope.slice(0, -1);
  if (kind === 'PL' || kind === 'PN')
    return definitionOf(outline, element.type, element.name, element.scope);
  if (kind === 'PLM')
    return owner === undefined
      ? undefined
      : definitionOf(outline, `${prefix}PL`, owner, outer);
  if (kind === 'PNM')
    return owner === undefined
      ? undefined
      : definitionOf(outline, `${prefix}PN`, owner, outer);
  if (element.type === 'CLAS/OCL')
    return definitionOf(outline, element.type, element.name, element.scope);
  if (element.type === 'CLAS/OLD')
    return owner === undefined
      ? undefined
      : definitionOf(outline, 'CLAS/OCL', owner, outer);
  if (METHODS.has(element.type))
    return definitionOf(outline, element.type, element.name, element.scope);
  return undefined;
}

/** How a container's (or a form's) entry is read. */
function entryOf(element: OutlineElement): Entry | undefined {
  const address = element.address;
  const content =
    element.ref === undefined ? undefined : decodeRef(element.ref);
  if (address === undefined || content === undefined) return undefined;
  const kind = programKind(element.type);
  if (kind === 'PU' || kind === 'PM')
    return { kind: 'statement', address, link: content.link };
  if (kind === 'PL')
    return { kind: 'navigated', address, link: content.link, body: true };
  if (kind === 'PN')
    return { kind: 'navigated', address, link: content.link, body: false };
  const position = content.position;
  if (position === undefined) return undefined;
  return {
    kind: 'positioned',
    address,
    start: { line: position.start[0], column: position.start[1] },
    end: { line: position.end[0], column: position.end[1] },
  };
}

/** The text between two points of a source, line ends inside kept. */
function slice(text: string, from: SourcePoint, to: SourcePoint): string {
  const offset = (point: SourcePoint) => {
    let index = 0;
    for (let line = 1; line < point.line; line += 1) {
      const next = text.indexOf('\n', index);
      if (next === -1) return text.length;
      index = next + 1;
    }
    return index + point.column;
  };
  return text.slice(offset(from), offset(to));
}

export async function interfacesOf(
  options: AdtCodeAnalyzerOptions,
  _object: SourceObject,
  elements: readonly OutlineElement[],
  call: { version: ReadVersion; outline: SourceOutline },
): Promise<Located<InterfaceAnswer>> {
  const outline = indexOutline(call.outline);
  const session = new CallSession(options, call.version);
  const entries = new Map<string, { id: number; entry: Entry }>();
  const asked: { index: number; entryKey: string; element: OutlineElement }[] =
    [];
  for (const [index, element] of elements.entries()) {
    const kind = programKind(element.type);
    const container =
      kind === 'PU' || kind === 'PM' ? element : containerOf(outline, element);
    const entry = container === undefined ? undefined : entryOf(container);
    if (entry === undefined) continue;
    const key = addressKey(entry.address);
    if (!entries.has(key)) entries.set(key, { id: entries.size, entry });
    asked.push({ index, entryKey: key, element });
  }
  // (3) the link-include sources of every local class whose definition is needed.
  for (const { entry } of entries.values())
    if (entry.kind === 'navigated' && entry.body)
      await session.read(entry.address.include);
  // (3b) forms, modules and local interfaces: by their statement in the
  // include their address names, read now; navigated only where that
  // include holds no such statement or more than one.
  const byStatement = new Map<string, ByStatement>();
  for (const [key, { entry }] of entries) {
    if (entry.kind === 'positioned') continue;
    const found = await session.byStatement(entry.address);
    if (found !== undefined) byStatement.set(key, found);
  }
  // (4) one envelope: the forms, modules and local interfaces left, local
  // classes with their bodies, each local method and its provisional siblings.
  const navigationKey = (key: string, entry: Entry) =>
    entry.kind === 'positioned' ||
    (byStatement.get(key)?.kind ?? 'navigate') !== 'navigate'
      ? undefined
      : session.queue(
          entry.kind === 'navigated' && entry.body
            ? firstRound(entry.address, entry.link)
            : { link: entry.link },
        );
  const keys = new Map<string, string | undefined>();
  for (const [key, { entry }] of entries)
    keys.set(key, navigationKey(key, entry));
  const methodSiblings = new Map<OutlineElement, Sibling[]>();
  for (const { element } of asked) {
    if (element.provisional === undefined) continue;
    const found = siblings(outline, element.provisional);
    methodSiblings.set(element, found);
    for (const sibling of found) session.queue({ link: sibling.link });
  }
  const envelope = await session.envelope();
  if (envelope.kind !== 'ok') return envelope;
  // (5) one source GET per distinct include not yet read.
  const starts = new Map<
    string,
    Located<{
      include: string;
      start: SourcePoint;
      end?: SourcePoint | undefined;
    }>
  >();
  // A local class's definition: the body's answer, else the bare link's.
  const definitions: { address: FullAddress; link: string }[] = [];
  for (const { entry } of entries.values())
    if (entry.kind === 'navigated' && entry.body)
      definitions.push({ address: entry.address, link: entry.link });
  const definitionAnswers = await definitionStarts(session, definitions);
  if (definitionAnswers.kind !== 'ok') return definitionAnswers;
  for (const [key, { entry }] of entries) {
    const found = byStatement.get(key);
    if (found !== undefined && found.kind !== 'navigate') {
      starts.set(
        key,
        found.kind === 'statement'
          ? OK({ include: entry.address.include, start: found.start })
          : found,
      );
      continue;
    }
    const definition = definitionAnswers.value.get(entry.address);
    if (definition !== undefined) {
      starts.set(key, definition);
      continue;
    }
    if (entry.kind === 'positioned') {
      starts.set(
        key,
        OK({
          include: entry.address.include,
          start: entry.start,
          end: entry.end,
        }),
      );
      continue;
    }
    const answer = session.navigation(keys.get(key) ?? '');
    if (answer.kind !== 'ok') {
      starts.set(key, answer);
      continue;
    }
    const answered = includeOf(answer.value.include);
    starts.set(
      key,
      answered === entry.address.include
        ? OK({ include: answered, start: answer.value.start })
        : refuse.startMismatch(
            entry.address,
            'include',
            answer.value.start.line,
            answered,
          ),
    );
  }
  for (const start of starts.values())
    if (start.kind === 'ok' && !session.has(start.value.include))
      await session.read(start.value.include);
  const answeredEntries: {
    id: number;
    interface: Located<ElementInterface>;
  }[] = [];
  for (const [key, { id, entry }] of entries) {
    const start = starts.get(key);
    if (start === undefined) continue;
    answeredEntries.push({
      id,
      interface: interfaceOf(options, session, entry, start),
    });
  }
  const answeredElements = asked.map(({ index, entryKey, element }) => {
    const id = entries.get(entryKey)?.id ?? 0;
    const address = addressOf(element, session, methodSiblings.get(element));
    return address === undefined
      ? { index, entry: id }
      : { index, address, entry: id };
  });
  return OK({
    entries: answeredEntries.sort((a, b) => a.id - b.id),
    elements: answeredElements,
  });
}

function interfaceOf(
  options: AdtCodeAnalyzerOptions,
  session: CallSession,
  entry: Entry,
  start: Located<{
    include: string;
    start: SourcePoint;
    end?: SourcePoint | undefined;
  }>,
): Located<ElementInterface> {
  if (start.kind !== 'ok') return start;
  const held = session.held(start.value.include);
  if (held === undefined) return refuse.includeUnknown(start.value.include);
  if (held.kind !== 'ok') return held;
  const { text, etag } = held.value;
  if (entry.kind === 'statement') {
    const found = options.scanner.statement(
      text,
      start.value.start,
      entry.address,
    );
    if (found.kind !== 'ok') return found;
    return OK({
      kind: 'statement',
      include: start.value.include,
      firstLine: found.start.line,
      lastLine: found.end.line,
      text: slice(text, found.start, found.end),
    });
  }
  const located = options.scanner.locate(
    text,
    start.value.start,
    entry.address,
    start.value.end,
  );
  if (located.kind !== 'ok') return located;
  return OK({
    kind: 'definition',
    part: {
      // The include SAP answered: a local class's definition may lie in
      // another include than its link's (variant A).
      address: { ...entry.address, include: start.value.include },
      include: start.value.include,
      text,
      ...(etag === undefined ? {} : { etag }),
      firstLine: located.firstLine,
      lastLine: located.lastLine,
      shares: located.shares,
    },
  });
}

/** An asked element's canonical address and ref; a local method's from its navigation. */
function addressOf(
  element: OutlineElement,
  session: CallSession,
  methodSiblings: readonly Sibling[] | undefined,
): Located<{ address: FullAddress; ref: string }> | undefined {
  if (element.address !== undefined && element.ref !== undefined)
    return OK({ address: element.address, ref: element.ref });
  const provisional = element.provisional;
  const link = provisionalLinkOf(element);
  if (provisional === undefined || link === undefined) return undefined;
  const canonical = (address: FullAddress, answer: Located<NavigationStart>) =>
    answer.kind === 'ok'
      ? { ...address, include: includeOf(answer.value.include) }
      : undefined;
  const own = session.navigation(session.queue({ link }));
  if (own.kind !== 'ok') return own;
  const address = canonical(provisional, own);
  if (address === undefined) return undefined;
  const shared = (methodSiblings ?? []).filter((sibling) => {
    if (sibling.element === element) return false;
    const other = canonical(
      sibling.address,
      session.navigation(session.queue({ link: sibling.link })),
    );
    return other !== undefined && addressKey(other) === addressKey(address);
  });
  if (shared.length > 0) return refuse.duplicateAddress(address);
  return OK({ address, ref: encodeRefOf(address, link) });
}

function encodeRefOf(address: FullAddress, link: string): string {
  return encodeRef({ v: 1, address, link });
}
