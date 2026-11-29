/**
 * The requests of one analyzer call (design §4.5): the include sources it
 * reads, each once, and its one navigation envelope. Every request is a
 * member's; the envelope is adt-clients' `AdtBatchConnection`.
 */

import { AdtBatchConnection } from '@mcp-abap-adt/adt-clients';
import type {
  AdtReadVersion,
  IAdtError,
  IAdtResponse,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { parseInclude, readInclude, textOf } from './includes';
import { refuse } from './refusals';
import type {
  AdtCodeAnalyzerOptions,
  AnalyzerMembers,
  Located,
  NavigationStart,
} from './types';

export interface IncludeText {
  text: string;
  etag?: string | undefined;
}

/** A navigation of the call: its link, and the include whose text is its body. */
export interface NavigationRequest {
  link: string;
  bodyOf?: string | undefined;
}

/** SAP answered without a start: no reference, or none that reads. */
function noStart(): IAdtError {
  return { origin: 'refusal', message: 'The navigation answer names no start' };
}

export class CallSession {
  private readonly texts = new Map<string, Located<IncludeText>>();
  private readonly navigations = new Map<string, Located<NavigationStart>>();
  private readonly queued: { key: string; request: NavigationRequest }[] = [];
  private readonly members: AnalyzerMembers;

  constructor(
    private readonly options: AdtCodeAnalyzerOptions,
    private readonly version: AdtReadVersion,
    /** The locked write's text: its include is read from nothing else. */
    given?: { include: string; text: string } | undefined,
  ) {
    this.members = options.client(options.connection);
    if (given !== undefined)
      this.texts.set(given.include, {
        kind: 'ok',
        value: { text: given.text },
      });
  }

  /** Whether the include's text is held already. */
  has(include: string): boolean {
    return this.texts.has(include);
  }

  /** The include's text as read, once per call. */
  async read(include: string): Promise<Located<IncludeText>> {
    const held = this.texts.get(include);
    if (held !== undefined) return held;
    const ref = parseInclude(include);
    let located: Located<IncludeText>;
    if (ref === undefined) located = refuse.includeUnknown(include);
    else {
      const answer = await readInclude(this.members.sources, ref, this.version);
      located = answer.ok
        ? { kind: 'ok', value: textOf(answer.getResult().value) }
        : { kind: 'sap', error: answer.getError() };
    }
    this.texts.set(include, located);
    return located;
  }

  /** The text held for an include; `undefined` when not read. */
  held(include: string): Located<IncludeText> | undefined {
    return this.texts.get(include);
  }

  private static keyOf(request: NavigationRequest): string {
    return `${request.bodyOf ?? ''}\n${request.link}`;
  }

  /** A navigation for the call's one envelope. */
  queue(request: NavigationRequest): string {
    const key = CallSession.keyOf(request);
    if (
      !this.navigations.has(key) &&
      !this.queued.some((each) => each.key === key)
    )
      this.queued.push({ key, request });
    return key;
  }

  /** A navigation's answer, once the envelope ran. */
  navigation(key: string): Located<NavigationStart> {
    return this.navigations.get(key) ?? { kind: 'sap', error: noStart() };
  }

  /**
   * Every queued navigation in one `/communication/batch` envelope; the
   * call's `SapAnswer` when SAP refused the envelope as a whole.
   */
  async envelope(): Promise<Located<true>> {
    // A navigation whose body is an include SAP refused to read is not sent:
    // its answer is that refusal.
    const queued: { key: string; request: NavigationRequest }[] = [];
    for (const entry of this.queued.splice(0)) {
      const body =
        entry.request.bodyOf === undefined
          ? undefined
          : this.texts.get(entry.request.bodyOf);
      if (body === undefined || body.kind === 'ok') queued.push(entry);
      else this.navigations.set(entry.key, body);
    }
    if (queued.length === 0) return { kind: 'ok', value: true };
    const batch = new AdtBatchConnection(this.options.connection, {
      endpoint: 'communication',
      ...(this.options.logger === undefined
        ? {}
        : { logger: this.options.logger }),
    });
    const navigation = this.options.client(batch).navigation;
    const answers = queued.map(({ request }) => {
      const body =
        request.bodyOf === undefined
          ? undefined
          : this.texts.get(request.bodyOf);
      const source = body?.kind === 'ok' ? body.value.text : undefined;
      const answer =
        source === undefined
          ? navigation.getNavigationTarget(request.link)
          : navigation.getNavigationTarget(request.link, { source });
      // Settled here, so a part refused while the envelope runs is no
      // unhandled rejection; a thrown one is rethrown below.
      return answer.then(
        (response): { response: IAdtResponse<string> } => ({ response }),
        (thrown: unknown): { thrown: unknown } => ({ thrown }),
      );
    });
    let envelopeFailed = false;
    try {
      await batch.execute();
    } catch {
      envelopeFailed = true;
      this.options.logger?.debug('The navigation envelope was refused', {
        parts: queued.length,
      });
    }
    const settled = await Promise.all(answers);
    let refused: IAdtError | undefined;
    for (const [index, outcome] of settled.entries()) {
      if ('thrown' in outcome) throw outcome.thrown;
      const entry = queued[index];
      if (entry === undefined) continue;
      const { response } = outcome;
      if (!response.ok) {
        refused ??= response.getError();
        this.navigations.set(entry.key, {
          kind: 'sap',
          error: response.getError(),
        });
        continue;
      }
      const start = this.options.readings.navigation(
        response.getResult().value,
      );
      this.navigations.set(
        entry.key,
        start === undefined
          ? { kind: 'sap', error: noStart() }
          : { kind: 'ok', value: start },
      );
    }
    if (envelopeFailed) return { kind: 'sap', error: refused ?? noStart() };
    return { kind: 'ok', value: true };
  }

  /** The plain connection the call's other requests go on. */
  get connection(): IAbapConnection {
    return this.options.connection;
  }

  /** The members over the plain connection. */
  get plain(): AnalyzerMembers {
    return this.members;
  }
}
