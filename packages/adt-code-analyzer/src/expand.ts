/**
 * `expand` (#353): an event handler whose body crosses `INCLUDE`, walked
 * depth-first through every source it reaches. Each step of a source is a
 * segment; at an `INCLUDE` the included source is walked from its first
 * statement, then the walk resumes after the statement — unless a statement
 * in the included source ended the handler. An include SAP refuses to read is
 * a `sap` gap, one the object gives no link for a `not_resolvable` gap, an
 * absent one under `INCLUDE … IF FOUND` nothing. A refusal of any walk is the
 * target's answer. Each include is read once per call, through the session.
 */

import { includeLinkFor } from './includes';
import { splitLines } from './lexer/lexer';
import { refuse } from './refusals';
import { fullOf, type Match } from './resolution';
import type { CallSession, IncludeText } from './session';
import { OK, type ResolvedTarget } from './settle';
import type {
  AnalyzerRefusal,
  BlockEndScanner,
  ExpandedPart,
  FullAddress,
  GetHandlers,
  Located,
  Segment,
  SourceObject,
  Target,
  WalkStep,
} from './types';

/** SAP's answer for an include that does not exist. */
const NOT_FOUND = 404;

/** An event handler's type. */
function isHandlerType(type: string): boolean {
  return type === 'PROG/PE' || type === 'FUGR/PE';
}

/** An address target that names no handler, refused before any request. */
export function notAHandler(target: Target): AnalyzerRefusal | undefined {
  if ('ref' in target || isHandlerType(target.address.type)) return undefined;
  const full = fullOf(target.address);
  return full === undefined
    ? refuse.notReadableType(target.address.type, 'informational')
    : refuse.notReadableAddress(full, 'informational');
}

/** A match refused when what it resolved to is no handler (a `ref`'s address). */
export function handlersOnly(match: Match): Match {
  if (match.kind === 'refusal') return match;
  const address = match.kind === 'element' ? match.address : match.wanted;
  if (address === undefined || isHandlerType(address.type)) return match;
  return refuse.notReadableAddress(address, 'informational');
}

/** One source being walked: its link, its text as read, and whether an `INCLUDE` reached it. */
interface Walked {
  include: string;
  read: IncludeText;
  included: boolean;
}

/** What walking a source left: the handler still open at its end, or over. */
type Outcome = Located<'open' | 'closed'>;

/** The number of lines of `lines`, a newline ending the last one counting none. */
function lineCount(lines: readonly string[]): number {
  return lines.at(-1) === '' ? lines.length - 1 : lines.length;
}

/**
 * A step's lines as a segment, none when its range is empty. In an included
 * source a step that ends the walk runs on to the source's last line, or to
 * the line before the statement that closed the handler there, so its
 * comment lines stay even when it holds no statement; in the root, a step
 * with no statement gives none.
 */
function sourceSegment(source: Walked, step: WalkStep): Segment | undefined {
  if (step.kind !== 'ok') return undefined;
  const { firstLine, next } = step;
  const { text, etag } = source.read;
  const lines = splitLines(text);
  const lastLine =
    !source.included || next.kind !== 'end'
      ? step.lastLine
      : Math.max(step.lastLine, next.closed ? next.line - 1 : lineCount(lines));
  if (lastLine < firstLine) return undefined;
  return {
    kind: 'source',
    include: source.include,
    ...(etag === undefined ? {} : { etag }),
    firstLine,
    lastLine,
    text: lines.slice(firstLine - 1, lastLine).join('\n'),
  };
}

/** What one handler's expansion walks with: the same for every source it reaches. */
interface Expansion {
  object: SourceObject;
  scanner: BlockEndScanner;
  session: CallSession;
  /** The handler's address; each walk names its own source in `include`. */
  address: FullAddress;
  getHandlers: GetHandlers;
  /** Pushed in reading order. */
  segments: Segment[];
}

/**
 * Walk one source from `step` on, its segments pushed in order and each
 * `INCLUDE` followed before the walk resumes after it.
 */
async function follow(
  expansion: Expansion,
  source: Walked,
  step: WalkStep,
): Promise<Outcome> {
  const { object, scanner, session, address, getHandlers, segments } =
    expansion;
  const walking: FullAddress = { ...address, include: source.include };
  let current = step;
  for (;;) {
    if (current.kind !== 'ok') return current;
    const lines = sourceSegment(source, current);
    if (lines !== undefined) segments.push(lines);
    const { next } = current;
    if (next.kind === 'end') return OK(next.closed ? 'closed' : 'open');
    for (const named of next.includes) {
      const at = { include: source.include, line: next.line, name: named.name };
      const link = includeLinkFor(object, named.name);
      if (link === undefined) {
        segments.push({ kind: 'gap', ...at, reason: 'not_resolvable' });
        continue;
      }
      const read = await session.read(link);
      if (read.kind === 'refusal') return read;
      if (read.kind === 'sap') {
        if (named.ifFound && read.error.response?.status === NOT_FOUND)
          continue;
        segments.push({ kind: 'gap', ...at, reason: 'sap', error: read.error });
        continue;
      }
      const inner = await follow(
        expansion,
        { include: link, read: read.value, included: true },
        scanner.continueWalk(
          read.value.text,
          { ...address, include: link },
          getHandlers,
        ),
      );
      if (inner.kind !== 'ok' || inner.value === 'closed') return inner;
    }
    current = scanner.resumeWalk(
      source.read.text,
      walking,
      next.resumeAt,
      getHandlers,
    );
  }
}

/** The handler `target` names, expanded from its include (already read). */
export async function expandHandler(
  object: SourceObject,
  scanner: BlockEndScanner,
  target: ResolvedTarget,
  include: string,
  session: CallSession,
): Promise<Located<ExpandedPart>> {
  const held = session.held(include);
  if (held === undefined) return refuse.includeUnknown(include);
  if (held.kind !== 'ok') return held;
  const { address } = target;
  const getHandlers = target.getHandlers ?? [];
  const first = scanner.handlerWalk(
    held.value.text,
    address,
    target.handlers ?? 1,
    getHandlers,
    target.eventNames ?? [address.name],
  );
  if (first.kind !== 'ok') return first;
  const segments: Segment[] = [];
  const walked = await follow(
    { object, scanner, session, address, getHandlers, segments },
    { include, read: held.value, included: false },
    first,
  );
  if (walked.kind !== 'ok') return walked;
  return OK({
    address,
    header: first.header ?? address.name,
    segments,
    complete: segments.every((each) => each.kind === 'source'),
  });
}
