/**
 * `AdtCodeAnalyzer` (spec §4.1): an ABAP object's outline, its elements
 * resolved and located in their one include, and each piece's interface,
 * by the requests of design §4.5 and nothing else. It builds members only
 * through `options.client`, over the connection and over one
 * `AdtBatchConnection` envelope per call; it never builds a request itself.
 */

import { definitionStarts, firstRound } from './definition';
import { expandHandler, handlersOnly, notAHandler } from './expand';
import { includeOf } from './includes';
import { interfacesOf } from './interfaces';
import { splitLines } from './lexer/lexer';
import { buildOutline, isPartKind } from './outline';
import { refuse } from './refusals';
import {
  indexOutline,
  type Match,
  matchTarget,
  type OutlineIndex,
} from './resolution';
import { type ByStatement, CallSession } from './session';
import { OK, type ResolvedTarget, settle } from './settle';
import type {
  AdtCodeAnalyzerOptions,
  ExpandedPart,
  FullAddress,
  InterfaceAnswer,
  Located,
  LocatedBlock,
  LocatedPart,
  NavigationStart,
  OutlineElement,
  ReadVersion,
  Resolved,
  SourceObject,
  SourceOutline,
  Target,
} from './types';

type Resolution = Located<ResolvedTarget>;

export class AdtCodeAnalyzer {
  constructor(private readonly options: AdtCodeAnalyzerOptions) {}

  /** Spec §1.4 `outline`: SAP's document, its tree and every element with its status. */
  async outline(
    object: SourceObject,
    options: { version: ReadVersion },
  ): Promise<Located<SourceOutline>> {
    if (object.type === 'FUGR/FF')
      return OK(buildOutline(object, '', { base: undefined, root: undefined }));
    const { outline: members } = this.options.client(this.options.connection);
    const own = await members.getObjectOutline(object.type, object.name, {
      version: options.version,
    });
    if (!own.ok) return { kind: 'sap', error: own.getError() };
    const document = own.getResult().value;
    const tree = this.options.readings.outline(document);
    if (object.type !== 'FUGR/F')
      return OK(buildOutline(object, document, tree));
    const first = tree.root?.children.find(
      (child) => (child.type ?? child.unknownType) === 'FUGR/I',
    );
    if (first === undefined) return OK(buildOutline(object, document, tree));
    const inner = await members.getObjectOutline('PROG/I', first.name, {
      version: options.version,
    });
    if (!inner.ok) return { kind: 'sap', error: inner.getError() };
    return OK(
      buildOutline(
        object,
        document,
        tree,
        this.options.readings.outline(inner.getResult().value),
      ),
    );
  }

  /** The outline a call uses: the one given, a module's own, or one read now. */
  private async outlineFor(
    object: SourceObject,
    targets: readonly Target[],
    version: ReadVersion,
    given: SourceOutline | undefined,
  ): Promise<Located<SourceOutline | undefined>> {
    if (given !== undefined) return OK(given);
    if (object.type === 'FUGR/FF') return this.outline(object, { version });
    // A ref, and a target refused by its type alone, need no outline.
    if (
      targets.every(
        (target) => 'ref' in target || !isPartKind(target.address.type),
      )
    )
      return OK(undefined);
    return this.outline(object, { version });
  }

  /** Queue every navigation a match needs for its resolution. */
  private static queueResolution(match: Match, session: CallSession): void {
    if (match.kind !== 'provisional') return;
    for (const candidate of match.candidates)
      session.queue({ link: candidate.link });
  }

  /** Spec §1.4 `resolve`: each target made canonical. */
  async resolve(
    object: SourceObject,
    targets: readonly Target[],
    options: { version: ReadVersion; outline: SourceOutline },
  ): Promise<Located<readonly Located<Resolved>[]>> {
    const session = new CallSession(this.options, options.version);
    const index = indexOutline(options.outline);
    const matches = targets.map((target) => matchTarget(object, target, index));
    for (const match of matches)
      AdtCodeAnalyzer.queueResolution(match, session);
    const envelope = await session.envelope();
    if (envelope.kind !== 'ok') return envelope;
    return OK(
      matches.map((match): Located<Resolved> => {
        const settled = settle(match, session);
        if (settled.kind !== 'ok') return settled;
        const { target, address, ref, start } = settled.value;
        return OK(
          start === undefined
            ? { target, address, ref }
            : { target, address, ref, start },
        );
      }),
    );
  }

  /** Spec §1.4 `part`: each target located in its one include. */
  async part(
    object: SourceObject,
    targets: readonly Target[],
    options: {
      version: ReadVersion;
      outline?: SourceOutline | undefined;
    },
  ): Promise<Located<readonly Located<LocatedPart>[]>> {
    const planned = await this.plan(
      object,
      targets,
      options.version,
      options.outline,
      matchTarget,
    );
    if (planned.kind !== 'ok') return planned;
    const { plans, session } = planned.value;
    return OK(plans.map((plan) => this.locatePlan(plan, session)));
  }

  /**
   * `expand` (#353): each handler target's body across `INCLUDE`, as ordered
   * segments with their origin. Reads the active version only; a target that
   * is no handler is refused `not_readable` (`informational`).
   */
  async expand(
    object: SourceObject,
    targets: readonly Target[],
    options: { outline?: SourceOutline | undefined } = {},
  ): Promise<Located<readonly Located<ExpandedPart>[]>> {
    const refused = targets.map(notAHandler);
    const handlers = targets.filter((_, index) => refused[index] === undefined);
    const planned = await this.plan(
      object,
      handlers,
      'active',
      options.outline,
      (each, target, outline) =>
        handlersOnly(matchTarget(each, target, outline)),
    );
    if (planned.kind !== 'ok') return planned;
    const { plans, session } = planned.value;
    const expanded: Located<ExpandedPart>[] = [];
    for (const plan of plans) {
      if (plan.kind !== 'ok') expanded.push(plan);
      else if (plan.value.kind !== 'handler')
        expanded.push(
          refuse.notReadableAddress(plan.value.target.address, 'informational'),
        );
      else
        expanded.push(
          await expandHandler(
            object,
            this.options.scanner,
            plan.value.target,
            plan.value.include,
            session,
          ),
        );
    }
    // Back in the order asked: each handler's answer in its target's place.
    let next = 0;
    return OK(
      targets.map((target, index) => {
        const refusal = refused[index];
        if (refusal !== undefined) return refusal;
        const answer = expanded[next];
        next += 1;
        return answer ?? refuse.notFound(target);
      }),
    );
  }

  /**
   * `part`'s pipeline up to each target's include: the outline, the matches,
   * the one envelope, the settled targets, their starts, and one source GET
   * per distinct include.
   */
  private async plan(
    object: SourceObject,
    targets: readonly Target[],
    version: ReadVersion,
    given: SourceOutline | undefined,
    matcher: (
      object: SourceObject,
      target: Target,
      outline: OutlineIndex | undefined,
    ) => Match,
  ): Promise<
    Located<{ plans: readonly Located<Plan>[]; session: CallSession }>
  > {
    const used = await this.outlineFor(object, targets, version, given);
    if (used.kind !== 'ok') return used;
    const index =
      used.value === undefined ? undefined : indexOutline(used.value);
    const session = new CallSession(this.options, version);
    const matches = targets.map((target) => matcher(object, target, index));
    // (3) the link-include sources: a local class's definition is navigated
    // with its include's text as the body.
    for (const match of matches) {
      const definition = AdtCodeAnalyzer.definitionInclude(match);
      if (definition !== undefined) await session.read(definition);
    }
    // (3b) a form, a dialog module, a local interface's definition: by its
    // statement in the include its address names, read now; navigated only
    // where that include holds no such statement or more than one.
    const byStatement: (ByStatement | undefined)[] = [];
    for (const match of matches)
      byStatement.push(
        match.kind === 'element'
          ? await session.byStatement(match.address)
          : undefined,
      );
    // (4) one envelope: every navigation the targets need.
    for (const [at, match] of matches.entries()) {
      AdtCodeAnalyzer.queueResolution(match, session);
      const found = byStatement[at];
      if (found === undefined || found.kind === 'navigate')
        AdtCodeAnalyzer.queueLocating(match, session);
    }
    const envelope = await session.envelope();
    if (envelope.kind !== 'ok') return envelope;
    const resolutions = matches.map((match) => settle(match, session));
    // (5) one source GET per distinct include not yet read.
    // A local class, either side: the body's answer, else the bare link's.
    const definitions = resolutions.flatMap((resolution) =>
      resolution.kind === 'ok' &&
      isLocalClassDefinition(resolution.value.address)
        ? [{ address: resolution.value.address, link: resolution.value.link }]
        : [],
    );
    const starts = await definitionStarts(session, definitions);
    if (starts.kind !== 'ok') return starts;
    const plans = resolutions.map((resolution, at): Located<Plan> => {
      if (resolution.kind !== 'ok') return resolution;
      const found = byStatement[at];
      if (found !== undefined && found.kind !== 'navigate') {
        if (found.kind !== 'statement') return found;
        return OK({
          kind: 'located',
          target: resolution.value,
          include: resolution.value.address.include,
          start: found.start,
        });
      }
      const start = starts.value.get(resolution.value.address);
      if (start === undefined)
        return AdtCodeAnalyzer.startOf(resolution, session);
      if (start.kind !== 'ok') return start;
      return OK({
        kind: 'located',
        target: {
          ...resolution.value,
          address: {
            ...resolution.value.address,
            include: start.value.include,
          },
        },
        include: start.value.include,
        start: start.value.start,
      });
    });
    for (const plan of plans)
      if (plan.kind === 'ok' && !session.has(plan.value.include))
        await session.read(plan.value.include);
    return OK({ plans, session });
  }

  /** A local class's definition: the include its text is read from before the envelope. */
  private static definitionInclude(match: Match): string | undefined {
    if (match.kind !== 'element') return undefined;
    const kind = match.address.type.slice(5);
    if (kind !== 'PL') return undefined;
    return match.address.include;
  }

  /** The navigation a resolved element needs (design §4.5's target table). */
  private static queueLocating(match: Match, session: CallSession): void {
    if (match.kind !== 'element') return;
    const navigation = navigationOf(match.address, match.content.link);
    if (navigation !== undefined) session.queue(navigation);
  }

  /** Where a resolved target starts, and in which include its text is. */
  private static startOf(
    resolution: Resolution,
    session: CallSession,
  ): Located<Plan> {
    if (resolution.kind !== 'ok') return resolution;
    const target = resolution.value;
    const { address } = target;
    const mismatch = (line: number, answered?: string) =>
      refuse.startMismatch(address, 'include', line, answered);
    const kind =
      address.type.startsWith('PROG/') || address.type.startsWith('FUGR/')
        ? address.type.slice(5)
        : undefined;
    if (address.type === 'FUGR/FF')
      return OK({ kind: 'module', target, include: address.include });
    if (kind === 'PE')
      return OK({ kind: 'handler', target, include: address.include });
    if (kind === undefined) {
      const position = target.position;
      if (position === undefined) return refuse.notFound(target.target);
      return OK({
        kind: 'located',
        target,
        include: address.include,
        start: { line: position.start[0], column: position.start[1] },
        end: { line: position.end[0], column: position.end[1] },
      });
    }
    const answer: Located<NavigationStart> | undefined =
      target.start === undefined
        ? (() => {
            const navigation = navigationOf(address, target.link);
            return navigation === undefined
              ? undefined
              : session.navigation(session.queue(navigation));
          })()
        : OK(target.start);
    if (answer === undefined) return refuse.notFound(target.target);
    if (answer.kind !== 'ok') return answer;
    const answered = includeOf(answer.value.include);
    if (answered !== address.include)
      return mismatch(answer.value.start.line, answered);
    return OK({
      kind: 'located',
      target,
      include: address.include,
      start: answer.value.start,
    });
  }

  private locatePlan(
    plan: Located<Plan>,
    session: CallSession,
  ): Located<LocatedPart> {
    if (plan.kind !== 'ok') return plan;
    const { target, include } = plan.value;
    const held = session.held(include);
    if (held === undefined) return refuse.includeUnknown(include);
    if (held.kind !== 'ok') return held;
    const { text, etag } = held.value;
    const { scanner } = this.options;
    const located =
      plan.value.kind === 'module'
        ? wholeSource(text)
        : plan.value.kind === 'handler'
          ? scanner.handler(
              text,
              target.address,
              target.handlers ?? 1,
              target.getHandlers ?? [],
              target.eventNames ?? [target.address.name],
            )
          : scanner.locate(
              text,
              plan.value.start,
              target.address,
              plan.value.end,
            );
    if (located.kind !== 'ok') return located;
    return OK({
      address: target.address,
      include,
      text,
      ...(etag === undefined ? {} : { etag }),
      firstLine: located.firstLine,
      lastLine: located.lastLine,
      shares: located.shares,
      ...(located.header === undefined ? {} : { header: located.header }),
    });
  }

  /** Spec §1.4 `interfaces`: each element's interface, each text once. */
  interfaces(
    object: SourceObject,
    elements: readonly OutlineElement[],
    options: { version: ReadVersion; outline: SourceOutline },
  ): Promise<Located<InterfaceAnswer>> {
    return interfacesOf(this.options, object, elements, options);
  }
}

/** Where a target starts: SAP's position, a navigated start, or found by the scanner. */
export type Plan =
  | {
      kind: 'located';
      target: ResolvedTarget;
      include: string;
      start: { line: number; column: number };
      end?: { line: number; column: number } | undefined;
    }
  | { kind: 'handler'; target: ResolvedTarget; include: string }
  | { kind: 'module'; target: ResolvedTarget; include: string };

/**
 * The navigation a program element is located by (design §4.5): a local
 * class's definition with its include's text as the body; a form, a module,
 * a local interface, a local class's implementation and a local method
 * without one. A class's element, a handler and a function module are never
 * navigated.
 */
export function navigationOf(
  address: FullAddress,
  link: string,
): { link: string; bodyOf?: string | undefined } | undefined {
  if (!(address.type.startsWith('PROG/') || address.type.startsWith('FUGR/')))
    return undefined;
  const kind = address.type.slice(5);
  if (kind === 'PL') return firstRound(address, link);
  if (
    kind === 'PU' ||
    kind === 'PM' ||
    kind === 'PN' ||
    kind === 'PL' ||
    kind === 'PLM'
  )
    return { link };
  return undefined;
}

/** A local class (`PL`), either side, located by {@link definitionStarts}. */
function isLocalClassDefinition(address: FullAddress): boolean {
  const kind =
    address.type.startsWith('PROG/') || address.type.startsWith('FUGR/')
      ? address.type.slice(5)
      : undefined;
  return kind === 'PL';
}

/** A function module's part: its whole source. */
function wholeSource(text: string): LocatedBlock {
  const lines = splitLines(text);
  const count =
    lines.length > 0 && lines[lines.length - 1] === ''
      ? lines.length - 1
      : lines.length;
  return {
    kind: 'ok',
    firstLine: count === 0 ? 0 : 1,
    lastLine: count,
    shares: 'none',
  };
}
