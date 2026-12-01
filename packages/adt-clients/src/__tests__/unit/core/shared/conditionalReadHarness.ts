/**
 * The cases every conditional read answers (interfaces-adt 34.2.1,
 * interfaces-adt-connection 5.3.1), and the row builder of the reader tables
 * (`conditionalReaders.*.ts`). The tables are split by family; each family's
 * test file runs {@link conditionalReadCases} over its rows, and
 * `conditionalReadCoverage.test.ts` holds every row against the members the
 * source declares.
 *
 * A row names no class: it builds the handler and calls one member on it, and
 * the class that member is declared on is read from the handler's prototype
 * chain while the row runs ({@link ConditionalReader.owner}).
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  AdtReadVersion,
  IAdtError,
  IAdtResponse,
  IAnalyse,
  IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { noopLogger } from '../../../../utils/noopLogger';
import { isWireResponse } from '../../../../utils/ownValue';
import { assertLength } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { RecordingConnection } from '../../../helpers/recordingConnection';

export const ETAG = 'W/"20261201120000001"';
export const SOURCE = 'text/plain';

/** The members a row may call: the readers, and `AdtUtils`' two. */
export const READ_MEMBERS = [
  'read',
  'readMetadata',
  'readObjectSource',
  'readObjectMetadata',
] as const;
export type ReadMember = (typeof READ_MEMBERS)[number];

export interface ReadOptions {
  readonly ifNoneMatch?: string;
  readonly analyse?: IAnalyse<IAdtError>;
}

/** How a read sends its version: in the URL, as a param, or not at all. */
export type VersionSent = 'query' | 'params' | 'none';

export interface ConditionalReader {
  readonly kind: string;
  /** The read, its answer kept whole (`wireItself`). */
  readonly read: (
    client: AdtClientOnPrem,
    version: AdtReadVersion | undefined,
    options: ReadOptions,
  ) => Promise<IAdtResponse<unknown>>;
  /**
   * `Class.member` of the member the row calls: the class on the handler's
   * prototype chain that declares it.
   */
  readonly owner: () => Promise<string>;
  /** The address, before any version query. */
  readonly url: string;
  /** The `Accept` sent, or none. */
  readonly accept: string | undefined;
  readonly version: VersionSent;
}

/**
 * A row: `handler` builds the handler from the client, `call` calls exactly
 * one of {@link READ_MEMBERS} on what it is given.
 */
export function reader<H extends object>(spec: {
  readonly kind: string;
  readonly handler: (client: AdtClientOnPrem) => H;
  readonly call: (
    handler: H,
    version: AdtReadVersion | undefined,
    options: ReadOptions,
  ) => Promise<IAdtResponse<unknown>>;
  readonly url: string;
  readonly accept: string | undefined;
  readonly version?: VersionSent;
}): ConditionalReader {
  return {
    kind: spec.kind,
    read: (client, version, options) =>
      spec.call(spec.handler(client), version, options),
    owner: async () => {
      const handler = spec.handler(
        new AdtClientOnPrem(new RecordingConnection(), noopLogger),
      );
      const called: string[] = [];
      const watched = new Proxy(handler, {
        get(target, property) {
          const value: unknown = Reflect.get(target, property, target);
          if (typeof property === 'string') called.push(property);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
      await spec.call(watched, undefined, {});
      const members = called.filter((name): name is ReadMember =>
        READ_MEMBERS.some((member) => member === name),
      );
      assertLength(members, 1);
      const [member] = members;
      assert.ok(member);
      return `${declaringClass(handler, member)}.${member}`;
    },
    url: spec.url,
    accept: spec.accept,
    version: spec.version ?? 'query',
  };
}

/** The class on `handler`'s prototype chain that declares `member`. */
function declaringClass(handler: object, member: string): string {
  let holder: unknown = Object.getPrototypeOf(handler);
  while (typeof holder === 'object' && holder !== null) {
    if (Object.hasOwn(holder, member)) {
      const declaring: unknown = Reflect.get(holder, 'constructor');
      assert.equal(typeof declaring, 'function');
      return typeof declaring === 'function' ? declaring.name : '';
    }
    holder = Object.getPrototypeOf(holder);
  }
  assert.fail(`no class declares ${member}`);
}

/** A metadata read takes its version in the options. */
export const withVersion = (
  version: AdtReadVersion | undefined,
  options: ReadOptions,
) => (version === undefined ? options : { ...options, version });

/** A recording connection that answers each request with `status`. */
export class AnsweringConnection extends RecordingConnection {
  constructor(private readonly status: number) {
    super();
  }

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    const answer = await super.makeAdtRequest<T, D>(options);
    return {
      ...answer,
      status: this.status,
      statusText: this.status === 304 ? 'Not Modified' : 'OK',
      headers: { etag: ETAG },
    };
  }
}

/**
 * A connection that does not honour `admitNotModified`: it throws what
 * `thrown` makes, the way a transport refuses a status.
 */
export class ThrowingConnection extends RecordingConnection {
  constructor(private readonly thrown: () => unknown) {
    super();
  }

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest<T, D>(options);
    throw this.thrown();
  }
}

/** A transport's refusal of `status`, with the answer attached. */
export const refusal = (status: unknown) => () =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    response: {
      status,
      statusText: 'refused',
      headers: { etag: ETAG },
      data: '',
    },
  });

/** The failures a conditional read keeps as failures. */
const STILL_FAILURES: ReadonlyArray<readonly [string, () => unknown]> = [
  ['a thrown 404', refusal(404)],
  ['a thrown 500', refusal(500)],
  ["a thrown status '304' (a string)", refusal('304')],
  ['a thrown value with no response', () => new Error('socket hang up')],
];

async function sentWith(
  row: ConditionalReader,
  version: AdtReadVersion | undefined,
  options: ReadOptions,
): Promise<IAbapRequestOptions> {
  const connection = new RecordingConnection();
  await row.read(new AdtClientOnPrem(connection, noopLogger), version, options);
  assertLength(connection.sent, 1);
  const [request] = connection.sent;
  assert.ok(request);
  return request;
}

/** The header of `name`, in whatever letter case it was sent. */
function headerNamed(
  request: IAbapRequestOptions,
  name: string,
): string | undefined {
  const entry = Object.entries(request.headers ?? {}).find(
    ([key]) => key.toLowerCase() === name.toLowerCase(),
  );
  return entry === undefined ? undefined : String(entry[1]);
}

/** An `analyse` that records whether it was asked. */
function recordingAnalyse(): {
  analyse: IAnalyse<IAdtError>;
  calls: number[];
} {
  const calls: number[] = [];
  return {
    calls,
    analyse: (verdict) => {
      calls.push(1);
      return verdict;
    },
  };
}

/**
 * The status and `ETag` of an answer, as a string: the reading of a result
 * set whose slot is typed `string` (a message class message's `read`), where
 * `wireItself` does not fit.
 */
export const wireFacts: IResultStrategy<string> = (answer) =>
  JSON.stringify({ status: answer.status, etag: answer.headers.etag });

/** The status and `ETag` a row's value carries: its wire, or `wireFacts`. */
function factsOf(value: unknown): { status: unknown; etag: unknown } {
  if (isWireResponse(value)) {
    return { status: value.status, etag: value.headers.etag };
  }
  assert.equal(typeof value, 'string');
  const facts: unknown = JSON.parse(String(value));
  return {
    status: Reflect.get(Object(facts), 'status'),
    etag: Reflect.get(Object(facts), 'etag'),
  };
}

/** A not-modified answer, read whole: SAP's status and `ETag` as sent. */
export function assertNotModified(answer: IAdtResponse<unknown>): void {
  assert.equal(answer.ok, true);
  if (!answer.ok) return;
  const result = answer.getResult();
  assert.equal(result.notModified, true);
  assert.deepEqual(factsOf(result.value), { status: 304, etag: ETAG });
}

/** The cases, for every row of `readers`. */
export function conditionalReadCases(
  readers: readonly ConditionalReader[],
): void {
  each(describe, readers)('the conditional $kind read', (row) => {
    it('sends If-None-Match exactly when ifNoneMatch is given', async () => {
      const withOption = await sentWith(row, undefined, {
        ifNoneMatch: ETAG,
      });
      assert.equal(headerNamed(withOption, 'If-None-Match'), ETAG);

      const without = await sentWith(row, undefined, {});
      assert.equal(headerNamed(without, 'If-None-Match'), undefined);
    });

    it('admits 304 only under ifNoneMatch', async () => {
      const withOption = await sentWith(row, undefined, {
        ifNoneMatch: ETAG,
      });
      assert.equal(withOption.admitNotModified, true);

      const without = await sentWith(row, undefined, {});
      assert.equal(Object.hasOwn(without, 'admitNotModified'), false);
    });

    each(it, [undefined, 'inactive'] as const)(
      'the rest of the request is the one stated (version %s)',
      async (version) => {
        const query =
          version !== undefined && row.version === 'query'
            ? `?version=${version}`
            : '';
        const params =
          version !== undefined && row.version === 'params'
            ? { version }
            : undefined;
        for (const options of [{ ifNoneMatch: ETAG }, {}]) {
          const request = await sentWith(row, version, options);
          assert.equal(request.url, `${row.url}${query}`);
          assert.equal(request.method, 'GET');
          assert.deepEqual(request.params, params);
          assert.equal(headerNamed(request, 'Accept'), row.accept);
          const { 'If-None-Match': _sent, ...rest } = request.headers ?? {};
          assert.deepEqual(
            Object.keys(rest),
            row.accept === undefined ? [] : ['Accept'],
          );
        }
      },
    );

    it('a 304 is a success with notModified, read whole, and analyse is not asked', async () => {
      const { analyse, calls } = recordingAnalyse();
      const answer = await row.read(
        new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
        undefined,
        { ifNoneMatch: ETAG, analyse },
      );
      assertNotModified(answer);
      assertLength(calls, 0);
    });

    it('a 200 carries no notModified', async () => {
      const answer = await row.read(
        new AdtClientOnPrem(new AnsweringConnection(200), noopLogger),
        undefined,
        { ifNoneMatch: ETAG },
      );
      assert.equal(answer.ok, true);
      if (!answer.ok) return;
      assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
    });

    it('a thrown 304 under ifNoneMatch is notModified, read whole', async () => {
      const { analyse, calls } = recordingAnalyse();
      const answer = await row.read(
        new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
        undefined,
        { ifNoneMatch: ETAG, analyse },
      );
      assertNotModified(answer);
      assertLength(calls, 0);
    });

    each(it, STILL_FAILURES)(
      '%s under ifNoneMatch stays a failure',
      async (_name, thrown) => {
        const answer = await row.read(
          new AdtClientOnPrem(new ThrowingConnection(thrown), noopLogger),
          undefined,
          { ifNoneMatch: ETAG },
        );
        assert.equal(answer.ok, false);
      },
    );

    it('a thrown 304 without ifNoneMatch stays a failure', async () => {
      const answer = await row.read(
        new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
        undefined,
        {},
      );
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assert.equal(answer.getError().response?.status, 304);
    });

    it('a resolved 304 without ifNoneMatch stays a failure', async () => {
      const answer = await row.read(
        new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
        undefined,
        {},
      );
      assert.equal(answer.ok, false);
    });
  });
}
