import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { withCallTimeout } from '../../../utils/callTimeout';
import { assertEqual } from '../../helpers/assertions';

/**
 * Y of #304: the deadline Proxy reads its target's members as `unknown` and
 * calls `makeAdtRequest` without a cast. What it forwards is unchanged:
 * the deadline on every request, every other method bound to the target, a
 * non-function member as it is, a member the contract does not name, and an
 * absent one.
 */
class Connection {
  readonly seen: IAbapRequestOptions[] = [];
  readonly label = 'plain value';
  private readonly secret = 'S';
  async makeAdtRequest(request: IAbapRequestOptions) {
    this.seen.push(request);
    return { status: 200, statusText: 'OK', headers: {}, data: this.secret };
  }
  async getBaseUrl() {
    return `https://${this.secret}.test`;
  }
  getSessionId() {
    return this.secret;
  }
  setSessionType() {}
  async connect() {}
  extra() {
    return this === undefined ? 'unbound' : this.secret;
  }
}

describe('withCallTimeout forwards as before', () => {
  const target = new Connection();
  const wrapped = withCallTimeout(target, 1500);
  const members: Record<string, unknown> = wrapped as unknown as Record<
    string,
    unknown
  >;

  it('puts the deadline on makeAdtRequest, over the request’s own', async () => {
    const answer = await wrapped.makeAdtRequest({
      url: '/u',
      method: 'GET',
      timeout: 0,
    });
    assert.equal(answer.data, 'S');
    assertEqual(target.seen.at(-1), {
      url: '/u',
      method: 'GET',
      timeout: 1500,
    });
  });

  it('binds every other method to the target', async () => {
    const { getBaseUrl, getSessionId } = wrapped;
    assert.equal(await getBaseUrl(), 'https://S.test');
    assert.equal(getSessionId(), 'S');
  });

  it('binds a method the contract does not name', () => {
    const extra = members.extra;
    assert.equal(typeof extra === 'function' && extra(), 'S');
  });

  it('reads a non-function member as it is', () => {
    assert.equal(members.label, 'plain value');
  });

  it('reads an absent member as undefined', () => {
    assert.equal(members.nothing, undefined);
  });

  it('answers the connection itself without a deadline', () => {
    const plain: IAbapConnection = new Connection();
    assert.equal(withCallTimeout(plain, undefined), plain);
  });
});
