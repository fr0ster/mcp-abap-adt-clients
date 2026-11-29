/**
 * The live tests' connection, watched: a `401` stops every request after it,
 * and every answer SAP gave is kept for the recordings.
 */
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';

export interface Kept {
  method: string;
  url: string;
  status: number;
  body?: string | undefined;
  answer: string;
}

/** The connection, watched: a 401 stops every request after it; every answer kept. */
export class Watched implements IAbapConnection {
  readonly kept: Kept[] = [];
  refused = false;
  constructor(private readonly inner: IAbapConnection) {}
  connect() {
    return this.inner.connect();
  }
  getBaseUrl() {
    return this.inner.getBaseUrl();
  }
  getSessionId() {
    return this.inner.getSessionId();
  }
  setSessionType(type: 'stateful' | 'stateless') {
    this.inner.setSessionType(type);
  }
  async makeAdtRequest(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse> {
    if (this.refused)
      throw new Error('stopped: an earlier request was refused 401');
    const body = typeof options.data === 'string' ? options.data : undefined;
    try {
      const answer = await this.inner.makeAdtRequest(options);
      this.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status: answer.status,
        // An envelope's body is its parts' requests: kept whole; a source sent
        // as a navigation's body inside it is the include SAP holds.
        body,
        answer: typeof answer.data === 'string' ? answer.data : '',
      });
      return answer;
    } catch (error: unknown) {
      const response: unknown =
        error !== null && typeof error === 'object' && 'response' in error
          ? error.response
          : undefined;
      const status =
        response !== null &&
        typeof response === 'object' &&
        'status' in response &&
        typeof response.status === 'number'
          ? response.status
          : 0;
      if (status === 401) this.refused = true;
      this.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status,
        answer: '',
      });
      throw error;
    }
  }
}
