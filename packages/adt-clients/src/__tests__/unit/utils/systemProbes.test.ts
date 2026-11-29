/**
 * The system probes answer "the endpoint is not there" and raise everything
 * else.
 *
 * Until 23.0.0 each swallowed every failure into the same answer as an absent
 * endpoint — `false`, `null`, an empty set — so a modern system reached over a
 * broken connection got a legacy client from `createAdtClient`, and a failed
 * discovery read as a system that offers nothing.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAnalyse } from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import {
  ADT_SESSION_ERROR,
  type IAbapConnection,
  type IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { fetchDiscoveryEndpoints } from '../../../utils/discoveryEndpoints';
import {
  getSystemInformation,
  isCloudEnvironment,
  isModernAdtSystem,
} from '../../../utils/systemInfo';
import {
  assertEqual,
  assertMatchObject,
  assertNotCalled,
  assertRejects,
  objectContaining,
} from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { mockFn } from '../../helpers/mockFn';

const failingWith = (status?: number): IAbapConnection =>
  ({
    makeAdtRequest: async () => {
      const error: any = new Error(status ? `HTTP ${status}` : 'ECONNRESET');
      if (status) error.response = { status, headers: {}, data: '' };
      throw error;
    },
  }) as unknown as IAbapConnection;

const answering = (headers: Record<string, string>, data = '') =>
  ({
    makeAdtRequest: async () => ({
      data,
      status: 200,
      statusText: 'OK',
      headers,
    }),
  }) as unknown as IAbapConnection;

describe('isModernAdtSystem', () => {
  it('an XML core/discovery is a modern system', async () => {
    assert.equal(
      await isModernAdtSystem(
        answering({ 'content-type': 'application/atomsvc+xml' }),
      ),
      true,
    );
  });

  each(it, [404, 405, 501])(
    'a %i is a system without core discovery',
    async (status) => {
      assert.equal(await isModernAdtSystem(failingWith(status)), false);
    },
  );

  each(it, [401, 500, undefined])(
    'a %s failure is raised, not read as a system without it',
    async (status) => {
      await assertRejects(isModernAdtSystem(failingWith(status)));
    },
  );
});

describe('getSystemInformation', () => {
  const RECORD = {
    systemID: 'SYS',
    userName: 'DEVELOPER',
    userFullName: 'A Developer',
    client: '100',
    language: 'EN',
  };

  const replying = (status: number, data: unknown) =>
    ({
      makeAdtRequest: async () => ({
        data,
        status,
        statusText: '',
        headers: {},
      }),
    }) as unknown as IAbapConnection;

  each(it, [
    ['a JSON string', JSON.stringify(RECORD)],
    ['an object', RECORD],
  ])('a 200 with %s is the record', async (_, data) => {
    const answer = await getSystemInformation(replying(200, data));
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assertEqual(answer.getResult().value, { present: true, info: RECORD });
  });

  it('a field that is not a string is not read', async () => {
    const answer = await getSystemInformation(
      replying(200, { systemID: 7, userName: 'DEVELOPER' }),
    );
    if (!answer.ok) throw new Error('expected a success');
    assertEqual(answer.getResult().value, {
      present: true,
      info: {
        systemID: undefined,
        userName: 'DEVELOPER',
        userFullName: undefined,
        client: undefined,
        language: undefined,
      },
    });
  });

  each(it, [
    ['an HTML page', '<html><body>Logon</body></html>'],
    ['an empty body', ''],
    ['JSON that is no object', '[1, 2]'],
    ['JSON null', 'null'],
  ])('a 200 with %s is a failure, not an absent endpoint', async (_, data) => {
    const answer = await getSystemInformation(replying(200, data));
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    const error = answer.getError();
    assert.equal(error.origin, 'connection');
    assert.equal(error.response?.status, 200);
    assertEqual(error.request, {
      method: 'GET',
      url: '/sap/bc/adt/core/http/systeminformation',
    });
  });

  it('a 404 (on-premise, no such endpoint) is the endpoint absent', async () => {
    const answer = await getSystemInformation(failingWith(404));
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assertEqual(answer.getResult().value, { present: false });
  });

  it('a 404 a connection hands back instead of throwing is absent too', async () => {
    const answer = await getSystemInformation(replying(404, ''));
    if (!answer.ok) throw new Error('expected a success');
    assertEqual(answer.getResult().value, { present: false });
  });

  each(it, [405, 501, 500, 401])(
    'a %i is a failure carrying its status',
    async (status) => {
      const answer = await getSystemInformation(failingWith(status));
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assert.equal(answer.getError().origin, 'connection');
      assert.equal(answer.getError().response?.status, status);
    },
  );

  it('a 500 a connection hands back instead of throwing is a failure, whatever its body', async () => {
    const answer = await getSystemInformation(replying(500, RECORD));
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.equal(answer.getError().response?.status, 500);
  });

  it('a network failure is a failure with no response', async () => {
    const answer = await getSystemInformation(failingWith());
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assertMatchObject(answer.getError(), {
      origin: 'connection',
      message: 'ECONNRESET',
    });
    assert.equal(answer.getError().response, undefined);
  });

  describe("the caller's analyse", () => {
    it("sees every verdict with its answer, the library's first", async () => {
      const seen: unknown[] = [];
      const analyse: IAnalyse = (verdict, wire) => {
        seen.push([verdict, wire?.status]);
        return verdict;
      };
      await getSystemInformation(failingWith(404), { analyse });
      await getSystemInformation(replying(200, 'not json'), { analyse });
      assertEqual(seen[0], [ADT_NO_FAILURE, 404]);
      assertEqual(seen[1], [objectContaining({ origin: 'connection' }), 200]);
    });

    it('may name a 404 a failure (a cloud system must have the endpoint)', async () => {
      const answer = await getSystemInformation(failingWith(404), {
        analyse: (verdict, wire) =>
          wire?.status === 404
            ? { origin: 'refusal', message: 'cloud without it', response: wire }
            : verdict,
      });
      assert.equal(answer.ok, false);
      if (answer.ok) return;
      assert.equal(answer.getError().message, 'cloud without it');
    });

    it('may clear a 405 or 501, which is then the endpoint absent', async () => {
      const clearing: IAnalyse = (verdict, wire) =>
        wire && [405, 501].includes(wire.status) ? ADT_NO_FAILURE : verdict;
      for (const status of [405, 501]) {
        const answer = await getSystemInformation(failingWith(status), {
          analyse: clearing,
        });
        if (!answer.ok) throw new Error(`expected ${status} cleared`);
        assertEqual(answer.getResult().value, { present: false });
      }
    });

    it('may clear a malformed 200, which is then a record naming nothing', async () => {
      const answer = await getSystemInformation(replying(200, '<html/>'), {
        analyse: () => ADT_NO_FAILURE,
      });
      if (!answer.ok) throw new Error('expected a success');
      assertEqual(answer.getResult().value, {
        present: true,
        info: {
          systemID: undefined,
          userName: undefined,
          userFullName: undefined,
          client: undefined,
          language: undefined,
        },
      });
    });

    it('cannot clear a failure that carried no answer', async () => {
      const answer = await getSystemInformation(failingWith(), {
        analyse: () => ADT_NO_FAILURE,
      });
      assert.equal(answer.ok, false);
    });
  });
});

describe('isCloudEnvironment, asking systeminformation', () => {
  const at = (
    reply: () => Promise<unknown>,
    baseUrl = 'https://system.example',
  ): IAbapConnection =>
    ({
      getBaseUrl: async () => baseUrl,
      makeAdtRequest: reply,
    }) as unknown as IAbapConnection;

  const ok = (data: unknown) => async () => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
  });
  const failing = (status?: number) => async () => {
    const error: any = new Error(status ? `HTTP ${status}` : 'ECONNRESET');
    if (status) error.response = { status, headers: {}, data: '' };
    throw error;
  };

  it('an answering endpoint reads as cloud', async () => {
    assert.equal(await isCloudEnvironment(at(ok('{"systemID":"SYS"}'))), true);
  });

  it('a 404 reads as on-premise', async () => {
    assert.equal(await isCloudEnvironment(at(failing(404))), false);
  });

  it('a malformed 200 is raised, never read as on-premise', async () => {
    await assertRejects(isCloudEnvironment(at(ok('<html>Logon</html>'))));
  });

  each(it, [405, 501, 500, undefined])(
    'a %s failure is raised, never read as on-premise',
    async (status) => {
      await assertRejects(isCloudEnvironment(at(failing(status))));
    },
  );

  it('a hana.ondemand.com URL is cloud without a request', async () => {
    const reply = mockFn(failing(500));
    assert.equal(
      await isCloudEnvironment(
        at(reply, 'https://x.abap.eu10.hana.ondemand.com'),
      ),
      true,
    );
    assertNotCalled(reply);
  });
});

describe('fetchDiscoveryEndpoints', () => {
  it('reads the hrefs of an answering discovery', async () => {
    const endpoints = await fetchDiscoveryEndpoints(
      answering({}, '<app:collection href="/sap/bc/adt/oo/classes"/>'),
    );
    assertEqual([...endpoints], ['/sap/bc/adt/oo/classes']);
  });

  it('no discovery resource is an empty set; a 500 is raised', async () => {
    assertEqual(await fetchDiscoveryEndpoints(failingWith(404)), new Set());
    await assertRejects(fetchDiscoveryEndpoints(failingWith(500)));
  });
});

describe('getSystemInformation: the session mark of its one request', () => {
  const REPLACED = ADT_SESSION_ERROR.SESSION_REPLACED;

  /** A connection whose one request rejects with `thrown`. */
  const throwing = (thrown: unknown): IAbapConnection => ({
    connect: async () => undefined,
    getBaseUrl: async () => undefined,
    getSessionId: () => null,
    setSessionType: () => undefined,
    makeAdtRequest: async () => {
      throw thrown;
    },
  });

  /** A connection whose one request resolves `wire`. */
  const resolving = (wire: IAdtWireResponse): IAbapConnection => ({
    connect: async () => undefined,
    getBaseUrl: async () => undefined,
    getSessionId: () => null,
    setSessionType: () => undefined,
    makeAdtRequest: async <T, D>() => wire as IAdtWireResponse<T, D>,
  });

  /** SAP's refusal, marked on the error itself as connection 23.0.0 does. */
  const markedRefusal = (status: number) =>
    Object.assign(new Error(`Request failed with status code ${status}`), {
      response: { status, statusText: 'x', headers: {}, data: '' },
      sessionLost: REPLACED,
    });

  const markedWire = (status: number, data: unknown): IAdtWireResponse => ({
    status,
    statusText: 'x',
    headers: {},
    data,
    sessionLost: REPLACED,
  });

  it('a marked thrown 404: the endpoint absent, with the mark', async () => {
    const answer = await getSystemInformation(throwing(markedRefusal(404)));

    if (!answer.ok) throw new Error('expected a success');
    assertEqual(answer.getResult(), {
      value: { present: false },
      sessionLost: REPLACED,
    });
  });

  it('a marked non-2xx answer: the verdict carries the mark', async () => {
    const answer = await getSystemInformation(resolving(markedWire(500, '')));

    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().sessionLost, REPLACED);
  });

  it('a marked 2xx with an unreadable body: the verdict carries the mark', async () => {
    const answer = await getSystemInformation(
      resolving(markedWire(200, 'not json')),
    );

    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().sessionLost, REPLACED);
  });

  it('a marked thrown refusal: the verdict carries the mark', async () => {
    const answer = await getSystemInformation(throwing(markedRefusal(500)));

    if (answer.ok) throw new Error('expected a failure');
    assert.equal(answer.getError().sessionLost, REPLACED);
  });

  it('a marked thrown refusal cleared by analyse: the success carries the mark', async () => {
    const clears: IAnalyse = () => ADT_NO_FAILURE;
    const answer = await getSystemInformation(throwing(markedRefusal(500)), {
      analyse: clears,
    });

    if (!answer.ok) throw new Error('expected a success');
    assert.equal(answer.getResult().sessionLost, REPLACED);
  });

  it('a marked readable 2xx: the success carries the mark', async () => {
    const answer = await getSystemInformation(
      resolving(markedWire(200, { systemID: 'X' })),
    );

    if (!answer.ok) throw new Error('expected a success');
    assert.equal(answer.getResult().value.present, true);
    assert.equal(answer.getResult().sessionLost, REPLACED);
  });

  it('an unmarked readable 2xx: no key on the result', async () => {
    const { sessionLost: _, ...unmarked } = markedWire(200, { systemID: 'X' });
    const answer = await getSystemInformation(resolving(unmarked));

    if (!answer.ok) throw new Error('expected a success');
    assert.equal('sessionLost' in answer.getResult(), false);
  });
});
