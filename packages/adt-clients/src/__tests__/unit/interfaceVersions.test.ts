import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { getInterfaceVersions } from '../../core/interface/versions';
import { assertContains, rejectionOf } from '../helpers/assertions';

const FEED = `<?xml version="1.0"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom"><atom:title>Version List of ZIF (INTF)</atom:title><atom:entry><atom:content type="text/plain" src="/sap/bc/adt/oo/interfaces/zif/source/main/versions/1/00000/content"/><atom:id>00000</atom:id></atom:entry></atom:feed>`;

function conn(handler: (o: any) => Promise<IAdtWireResponse>): IAbapConnection {
  return { makeAdtRequest: handler } as unknown as IAbapConnection;
}

describe('getInterfaceVersions', () => {
  it('builds the interface source/main/versions URL with the feed Accept, and answers the feed', async () => {
    let seen: any;
    const c = conn(async (o) => {
      seen = o;
      return { data: FEED, status: 200, headers: {} } as IAdtWireResponse;
    });
    const answer = await getInterfaceVersions(c, { interfaceName: 'ZIF' });
    assert.equal(
      seen.url,
      '/sap/bc/adt/oo/interfaces/zif/source/main/versions',
    );
    assertContains(seen.headers.Accept, 'application/atom+xml;type=feed');
    // The feed as it arrived — `objectVersions` (the tests' readings) reads it.
    assert.equal(answer.data, FEED);
  });

  it('lets a 406 through as the transport raised it, not as a library error', async () => {
    const err: any = new Error('not acceptable');
    err.response = { status: 406 };
    const c = conn(async () => {
      throw err;
    });
    // A system without the resource said so; the member hands that to the
    // caller's analyse (`analyseUnsupportedStatus([404, 406], …)` names it).
    assert.equal(
      await rejectionOf(getInterfaceVersions(c, { interfaceName: 'ZIF' })),
      err,
    );
  });
});
