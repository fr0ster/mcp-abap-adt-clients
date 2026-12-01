/**
 * The conditional read (interfaces-adt 34.2.1, interfaces-adt-connection
 * 5.3.1).
 *
 * Every reader the code analyzer reads through — a class and its four local
 * includes, an interface, a program, an include, a function include, a
 * function module and a function group — and a class's `readMetadata` send
 * `If-None-Match: <ifNoneMatch>` exactly when `ifNoneMatch` is given, and with
 * it `admitNotModified: true`, so the connection hands a `304` back as an
 * answer. Without the option nothing is added. The rest of the request — URL,
 * `Accept`, version query — is the same either way.
 *
 * A `304` to a read sent with `ifNoneMatch` is a success carrying
 * `notModified: true`, and `analyse` is not asked to judge its empty body; so
 * is a `304` a connection threw (one that does not honour
 * `admitNotModified`). Without the option a `304` stays a failure, and a `200`
 * never carries `notModified`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  AdtReadVersion,
  IAdtError,
  IAdtResponse,
  IAnalyse,
} from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { noopLogger } from '../../../../utils/noopLogger';
import { assertLength } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { RecordingConnection } from '../../../helpers/recordingConnection';

const ETAG = 'W/"20261201120000001"';

interface ReadOptions {
  readonly ifNoneMatch?: string;
  readonly analyse?: IAnalyse<IAdtError>;
}

interface ConditionalReader {
  readonly kind: string;
  readonly read: (
    client: AdtClientOnPrem,
    version: AdtReadVersion | undefined,
    options: ReadOptions,
  ) => Promise<IAdtResponse<unknown>>;
}

const READERS: readonly ConditionalReader[] = [
  {
    kind: 'class',
    read: (c, v, o) => c.getClass().read({ className: 'ZCL_C' }, v, o),
  },
  {
    kind: 'class local types',
    read: (c, v, o) => c.getLocalTypes().read({ className: 'ZCL_C' }, v, o),
  },
  {
    kind: 'class local definitions',
    read: (c, v, o) =>
      c.getLocalDefinitions().read({ className: 'ZCL_C' }, v, o),
  },
  {
    kind: 'class local macros',
    read: (c, v, o) => c.getLocalMacros().read({ className: 'ZCL_C' }, v, o),
  },
  {
    kind: 'class local test classes',
    read: (c, v, o) => c.getLocalTestClass().read({ className: 'ZCL_C' }, v, o),
  },
  {
    kind: 'interface',
    read: (c, v, o) => c.getInterface().read({ interfaceName: 'ZIF_C' }, v, o),
  },
  {
    kind: 'program',
    read: (c, v, o) => c.getProgram().read({ programName: 'ZPROG_C' }, v, o),
  },
  {
    kind: 'include',
    read: (c, v, o) => c.getInclude().read({ includeName: 'ZINC_C' }, v, o),
  },
  {
    kind: 'function include',
    read: (c, v, o) =>
      c
        .getFunctionInclude()
        .read({ functionGroupName: 'ZFG_C', includeName: 'LZFG_CF01' }, v, o),
  },
  {
    kind: 'function module',
    read: (c, v, o) =>
      c
        .getFunctionModule()
        .read(
          { functionGroupName: 'ZFG_C', functionModuleName: 'Z_FM_C' },
          v,
          o,
        ),
  },
  {
    kind: 'function group',
    read: (c, v, o) =>
      c.getFunctionGroup().read({ functionGroupName: 'ZFG_C' }, v, o),
  },
  {
    kind: 'class metadata',
    read: (c, v, o) =>
      c
        .getClass()
        .readMetadata(
          { className: 'ZCL_C' },
          v === undefined ? o : { ...o, version: v },
        ),
  },
];

/** A recording connection that answers each request with `status`. */
class AnsweringConnection extends RecordingConnection {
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
 * A connection that does not honour `admitNotModified`: it throws a `304` the
 * way a transport refuses a status, with the answer attached.
 */
class ThrowingNotModifiedConnection extends RecordingConnection {
  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest<T, D>(options);
    throw Object.assign(new Error('Request failed with status code 304'), {
      response: {
        status: 304,
        statusText: 'Not Modified',
        headers: { etag: ETAG },
        data: '',
      },
    });
  }
}

async function sentWith(
  reader: ConditionalReader,
  version: AdtReadVersion | undefined,
  options: ReadOptions,
): Promise<IAbapRequestOptions> {
  const connection = new RecordingConnection();
  await reader.read(
    new AdtClientOnPrem(connection, noopLogger),
    version,
    options,
  );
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
function recordingAnalyse(): { analyse: IAnalyse<IAdtError>; calls: number[] } {
  const calls: number[] = [];
  return {
    calls,
    analyse: (verdict) => {
      calls.push(1);
      return verdict;
    },
  };
}

each(describe, READERS)('the conditional $kind read', (reader) => {
  it('sends If-None-Match exactly when ifNoneMatch is given', async () => {
    const withOption = await sentWith(reader, undefined, { ifNoneMatch: ETAG });
    assert.equal(headerNamed(withOption, 'If-None-Match'), ETAG);

    const without = await sentWith(reader, undefined, {});
    assert.equal(headerNamed(without, 'If-None-Match'), undefined);
  });

  it('admits 304 only under ifNoneMatch', async () => {
    const withOption = await sentWith(reader, undefined, { ifNoneMatch: ETAG });
    assert.equal(withOption.admitNotModified, true);

    const without = await sentWith(reader, undefined, {});
    assert.equal(Object.hasOwn(without, 'admitNotModified'), false);
  });

  each(it, [undefined, 'inactive'] as const)(
    'the rest of the request is unchanged (version %s)',
    async (version) => {
      const withOption = await sentWith(reader, version, {
        ifNoneMatch: ETAG,
      });
      const without = await sentWith(reader, version, {});
      assert.equal(withOption.url, without.url);
      assert.equal(withOption.method, without.method);
      assert.equal(
        headerNamed(withOption, 'Accept'),
        headerNamed(without, 'Accept'),
      );
      assert.ok(headerNamed(withOption, 'Accept'));
      const { 'If-None-Match': _sent, ...rest } = withOption.headers ?? {};
      assert.deepEqual(rest, without.headers);
    },
  );

  it('a 304 is a success with notModified, and analyse is not asked', async () => {
    const { analyse, calls } = recordingAnalyse();
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
      undefined,
      { ifNoneMatch: ETAG, analyse },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(answer.getResult().notModified, true);
    assertLength(calls, 0);
  });

  it('a 200 carries no notModified', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(200), noopLogger),
      undefined,
      { ifNoneMatch: ETAG },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
  });

  it('a thrown 304 under ifNoneMatch is notModified', async () => {
    const { analyse, calls } = recordingAnalyse();
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingNotModifiedConnection(), noopLogger),
      undefined,
      { ifNoneMatch: ETAG, analyse },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(answer.getResult().notModified, true);
    assertLength(calls, 0);
  });

  it('a thrown 304 without ifNoneMatch stays a failure', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingNotModifiedConnection(), noopLogger),
      undefined,
      {},
    );
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.equal(answer.getError().response?.status, 304);
  });

  it('a resolved 304 without ifNoneMatch stays a failure', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
      undefined,
      {},
    );
    assert.equal(answer.ok, false);
  });
});

describe('a cleared verdict on a 304 without ifNoneMatch', () => {
  it('is read from that answer and carries no notModified', async () => {
    const [reader] = READERS;
    assert.ok(reader);
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingNotModifiedConnection(), noopLogger),
      undefined,
      { analyse: () => ADT_NO_FAILURE },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
  });
});
