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

/** One live run's record: every answer SAP gave, and whether one was a 401. */
export interface LiveRun {
  readonly kept: Kept[];
  refused: boolean;
}

/** A fresh record for a run, created by the suite that runs it. */
export function newRun(): LiveRun {
  return { kept: [], refused: false };
}

/** Whether an answer is a 401, or an envelope carrying one. */
function refusesCredential(status: number, data: string): boolean {
  return status === 401 || data.includes('HTTP/1.1 401');
}

/** The connection, watched: a 401, thrown or returned, stops every request after it; every answer kept in the run's record. */
export class Watched implements IAbapConnection {
  constructor(
    private readonly inner: IAbapConnection,
    private readonly run: LiveRun,
  ) {}
  get kept(): readonly Kept[] {
    return this.run.kept;
  }
  get refused(): boolean {
    return this.run.refused;
  }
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
    if (this.run.refused)
      throw new Error('stopped: an earlier request was refused 401');
    const body = typeof options.data === 'string' ? options.data : undefined;
    try {
      const answer = await this.inner.makeAdtRequest(options);
      const data = typeof answer.data === 'string' ? answer.data : '';
      if (refusesCredential(answer.status, data)) this.run.refused = true;
      this.run.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status: answer.status,
        // An envelope's body is its parts' requests: kept whole; a source sent
        // as a navigation's body inside it is the include SAP holds.
        body,
        answer: data,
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
      if (status === 401) this.run.refused = true;
      this.run.kept.push({
        method: options.method ?? 'GET',
        url: options.url,
        status,
        answer: '',
      });
      throw error;
    }
  }
}
