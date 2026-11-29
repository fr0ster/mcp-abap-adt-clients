/**
 * A match made canonical (spec §1.4 `resolve`, steps 3 to 5): a part as the
 * outline names it, or a local method by its navigation's answer, two
 * candidates of one canonical address both `duplicate_address`.
 */

import { includeOf } from './includes';
import { addressKey, getHandlersOf } from './outline';
import { encodeRef } from './ref';
import { refuse } from './refusals';
import type { ElementMatch, Match, ProvisionalMatch } from './resolution';
import type { CallSession } from './session';
import type {
  DroppedCandidate,
  FullAddress,
  GetHandlers,
  Located,
  NavigationStart,
  SourceOutline,
  Target,
} from './types';

/** A resolved target and what locating it needs. */
export interface ResolvedTarget {
  target: Target;
  address: FullAddress;
  ref: string;
  /** The element's SAP link: a class's position, a program element's fragment. */
  link: string;
  position?: { start: [number, number]; end: [number, number] } | undefined;
  /** A handler's count and the GET handlers, from the outline in use or the ref. */
  handlers?: number | undefined;
  getHandlers?: GetHandlers | undefined;
  /** A local method's navigation, already made. */
  start?: NavigationStart | undefined;
}

type Resolution = Located<ResolvedTarget>;

export const OK = <T>(value: T): Located<T> => ({ kind: 'ok', value });

export function fromElement(
  match: ElementMatch,
  outline: SourceOutline | undefined,
): ResolvedTarget {
  const { content } = match;
  return {
    target: match.target,
    address: match.address,
    ref: encodeRef(content),
    link: content.link,
    position: content.position,
    // The outline in use decides a handler's count (its element's ref) and
    // the GET handlers (O under the lock); a ref read alone, the ref's.
    handlers: content.handlers,
    getHandlers:
      outline === undefined
        ? (content.get_handlers ?? [])
        : getHandlersOf(outline.tree),
  };
}

/**
 * Every match resolved: the provisional candidates navigated in the
 * call's envelope (queued by the caller), then made canonical.
 */
export function settle(
  match: Match,
  session: CallSession,
  outline: SourceOutline | undefined,
): Resolution {
  if (match.kind === 'refusal') return match;
  if (match.kind === 'element') return OK(fromElement(match, outline));
  return settleProvisional(match, session);
}

export function settleProvisional(
  match: ProvisionalMatch,
  session: CallSession,
): Resolution {
  const canonical: {
    address: FullAddress;
    link: string;
    start: NavigationStart;
  }[] = [];
  const dropped: DroppedCandidate[] = [];
  for (const candidate of match.candidates) {
    const answer = session.navigation(session.queue({ link: candidate.link }));
    if (answer.kind !== 'ok') {
      dropped.push({ address: candidate.address, answer });
      continue;
    }
    canonical.push({
      address: {
        ...candidate.address,
        include: includeOf(answer.value.include),
      },
      link: candidate.link,
      start: answer.value,
    });
  }
  const counts = new Map<string, number>();
  for (const each of canonical) {
    const key = addressKey(each.address);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const duplicated = (address: FullAddress) =>
    (counts.get(addressKey(address)) ?? 0) > 1;
  const resolved = (each: (typeof canonical)[number]): Resolution =>
    duplicated(each.address)
      ? refuse.duplicateAddress(each.address)
      : OK({
          target: match.target,
          address: each.address,
          ref: encodeRef({ v: 1, address: each.address, link: each.link }),
          link: each.link,
          start: each.start,
        });
  const { wanted } = match;
  if (wanted !== undefined) {
    const same = canonical.filter(
      (each) => each.address.include === wanted.include,
    );
    const [only] = same;
    if (only !== undefined && same.length === 1) return resolved(only);
    if (same.length > 1) return refuse.duplicateAddress(wanted);
    if (match.candidates.length === 1) {
      const [answered] = canonical;
      if (answered !== undefined)
        return refuse.startMismatch(
          wanted,
          'include',
          answered.start.start.line,
          answered.address.include,
        );
      const [lost] = dropped;
      if (lost !== undefined) return lost.answer;
    }
    return refuse.notFound(match.target, dropped.length ? dropped : undefined);
  }
  const kept = canonical.filter(
    (each) =>
      match.include === undefined || each.address.include === match.include,
  );
  const parts = match.parts.filter(
    (part) =>
      match.include === undefined || part.address.include === match.include,
  );
  // Candidates of one canonical address are one element, refused
  // duplicate_address; distinct addresses are ambiguous.
  const distinct = new Map<string, FullAddress>();
  for (const part of parts)
    distinct.set(addressKey(part.address), part.address);
  for (const each of kept) distinct.set(addressKey(each.address), each.address);
  if (distinct.size === 0)
    return refuse.notFound(match.target, dropped.length ? dropped : undefined);
  if (distinct.size > 1)
    return refuse.ambiguous(match.target, [...distinct.values()]);
  const [part] = parts;
  if (part !== undefined && kept.length === 0 && parts.length === 1)
    return OK(fromElement(part, undefined));
  const [only] = kept;
  const [address] = distinct.values();
  if (
    only === undefined ||
    address === undefined ||
    kept.length + parts.length > 1
  )
    return address === undefined
      ? refuse.notFound(match.target)
      : refuse.duplicateAddress(address);
  return resolved(only);
}
