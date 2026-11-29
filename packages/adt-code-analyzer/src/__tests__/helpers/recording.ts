/**
 * A recording connection (spec §4.2): an `IAbapConnection` that answers
 * from recorded or written answers and keeps the trace of every request —
 * method, URL, headers, body, stateful or not, and the envelope a request
 * travelled in. A `/communication/batch` envelope is opened: each part is
 * answered on its own and traced with the envelope's number.
 *
 * And the members factory the tests give the analyzer: adt-clients' own
 * members over a connection, `rawDocument` for the outline and navigation,
 * `wireItself` for every include reader.
 */

import {
  AdtClientOnPrem,
  classDocuments,
  functionGroupDocuments,
  functionIncludeDocuments,
  functionModuleDocuments,
  includeDocuments,
  interfaceDocuments,
  programDocuments,
  wireItself,
} from '@mcp-abap-adt/adt-clients';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { AnalyzerMembers, AnalyzerMembersFactory } from '../../types';

export interface Traced {
  method: string;
  /** The path and query as sent, decoded once. */
  url: string;
  body?: string | undefined;
  contentType?: string | undefined;
  stateful: boolean;
  /** The envelope's number (from 1) a part travelled in; absent for a request alone. */
  envelope?: number | undefined;
}

export interface Answer {
  status: number;
  data?: string | undefined;
  headers?: Record<string, string> | undefined;
}

export type Responder = (request: Traced) => Answer;

function headerOf(
  headers: Record<string, unknown> | undefined,
  name: string,
): string | undefined {
  for (const [key, value] of Object.entries(headers ?? {}))
    if (key.toLowerCase() === name.toLowerCase() && typeof value === 'string')
      return value;
  return undefined;
}

function decoded(url: string): string {
  try {
    return decodeURIComponent(url);
  } catch {
    return url;
  }
}

/** A refusal as a connection rejects it: an error carrying the response. */
function refusal(answer: IAdtWireResponse): Error {
  return Object.assign(
    new Error(`Request failed with status code ${answer.status}`),
    {
      response: answer,
    },
  );
}

/** The inner requests of an envelope body. */
function parts(
  body: string,
  boundary: string,
): {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}[] {
  const found: {
    method: string;
    url: string;
    headers: Record<string, string>;
    body: string;
  }[] = [];
  // The CRLF before the closing delimiter is the delimiter's (RFC 2046).
  const closed = body.split(`\r\n--${boundary}--`).join(`--${boundary}--`);
  for (const chunk of closed.split(`--${boundary}`)) {
    const start = chunk.indexOf('\r\n\r\n');
    if (start === -1) continue;
    const inner = chunk.slice(start + 4);
    const headerEnd = inner.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;
    const [requestLine, ...headerLines] = inner
      .slice(0, headerEnd)
      .split('\r\n');
    const [method, url] = (requestLine ?? '').split(' ');
    const headers: Record<string, string> = {};
    for (const line of headerLines) {
      const colon = line.indexOf(':');
      if (colon > 0)
        headers[line.slice(0, colon)] = line.slice(colon + 1).trim();
    }
    let content = inner.slice(headerEnd + 4);
    if (content.endsWith('\r\n')) content = content.slice(0, -2);
    found.push({
      method: method ?? '',
      url: url ?? '',
      headers,
      body: content,
    });
  }
  return found;
}

export class RecordingConnection implements IAbapConnection {
  readonly trace: Traced[] = [];
  private session: 'stateful' | 'stateless' = 'stateless';
  private envelopes = 0;

  constructor(private readonly respond: Responder) {}

  async connect(): Promise<void> {}
  async getBaseUrl(): Promise<string> {
    return '';
  }
  getSessionId(): string | null {
    return null;
  }
  setSessionType(type: 'stateful' | 'stateless'): void {
    this.session = type;
  }
  getSessionType(): 'stateful' | 'stateless' {
    return this.session;
  }

  /** The trace as one line per request: `METHOD url`, a part prefixed by its envelope. */
  lines(): string[] {
    return this.trace.map(
      (each) =>
        `${each.envelope === undefined ? '' : `[${each.envelope}] `}${each.method} ${each.url}`,
    );
  }

  async makeAdtRequest(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse> {
    const contentType = headerOf(options.headers, 'Content-Type');
    if (
      options.url.endsWith('/communication/batch') &&
      contentType !== undefined
    ) {
      const boundary = contentType.slice(contentType.indexOf('boundary=') + 9);
      this.envelopes += 1;
      const envelope = this.envelopes;
      const answers: string[] = [];
      const envelopeAnswer = this.respond({
        method: 'POST',
        url: '/sap/bc/adt/communication/batch',
        stateful: this.session === 'stateful',
      });
      if (envelopeAnswer.status >= 300)
        throw refusal({
          status: envelopeAnswer.status,
          statusText: 'refused',
          headers: envelopeAnswer.headers ?? {},
          data: envelopeAnswer.data ?? '',
        });
      for (const part of parts(String(options.data ?? ''), boundary)) {
        const traced: Traced = {
          method: part.method,
          url: decoded(part.url),
          // A part with no body carries only line breaks before the next delimiter.
          body:
            headerOf(part.headers, 'Content-Type') === undefined &&
            part.body.split('\r').join('').split('\n').join('') === ''
              ? undefined
              : part.body,
          contentType: headerOf(part.headers, 'Content-Type'),
          stateful: this.session === 'stateful',
          envelope,
        };
        this.trace.push(traced);
        const answer = this.respond(traced);
        const headers = Object.entries(
          answer.headers ?? { 'content-type': 'application/xml' },
        )
          .map(([key, value]) => `${key}: ${value}\r\n`)
          .join('');
        answers.push(
          `--answer\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 ${answer.status} X\r\n${headers}\r\n${answer.data ?? ''}\r\n`,
        );
      }
      return {
        status: 202,
        statusText: 'Accepted',
        headers: { 'content-type': 'multipart/mixed; boundary=answer' },
        data: `${answers.join('')}--answer--\r\n`,
      };
    }
    const query =
      options.params === undefined
        ? ''
        : new URLSearchParams(
            Object.entries(options.params ?? {}).map(
              ([key, value]): [string, string] => [key, String(value)],
            ),
          ).toString();
    const url =
      query === ''
        ? options.url
        : `${options.url}${options.url.includes('?') ? '&' : '?'}${query}`;
    const traced: Traced = {
      method: options.method ?? 'GET',
      url: decoded(url),
      body: typeof options.data === 'string' ? options.data : undefined,
      contentType,
      stateful: this.session === 'stateful',
    };
    this.trace.push(traced);
    const answer = this.respond(traced);
    const wire: IAdtWireResponse = {
      status: answer.status,
      statusText: answer.status < 300 ? 'OK' : 'refused',
      headers: answer.headers ?? {},
      data: answer.data ?? '',
    };
    if (answer.status >= 300) throw refusal(wire);
    return wire;
  }
}

/** adt-clients' members over a connection, as lib builds them. */
export const adtMembers: AnalyzerMembersFactory = (
  connection,
): AnalyzerMembers => {
  const client = new AdtClientOnPrem(connection, undefined, {});
  return {
    outline: client.getUtils(),
    navigation: client.getUtils(),
    sources: {
      class: client.getClass({ ...classDocuments, source: wireItself }),
      localTypes: client.getLocalTypes({
        ...classDocuments,
        source: wireItself,
      }),
      localDefinitions: client.getLocalDefinitions({
        ...classDocuments,
        source: wireItself,
      }),
      localMacros: client.getLocalMacros({
        ...classDocuments,
        source: wireItself,
      }),
      localTestClass: client.getLocalTestClass({
        ...classDocuments,
        source: wireItself,
      }),
      interface: client.getInterface({
        ...interfaceDocuments,
        source: wireItself,
      }),
      program: client.getProgram({ ...programDocuments, source: wireItself }),
      include: client.getInclude({ ...includeDocuments, source: wireItself }),
      functionInclude: client.getFunctionInclude({
        ...functionIncludeDocuments,
        source: wireItself,
      }),
      functionModule: client.getFunctionModule({
        ...functionModuleDocuments,
        source: wireItself,
      }),
      functionGroup: client.getFunctionGroup({
        ...functionGroupDocuments,
        source: wireItself,
      }),
    },
  };
};
