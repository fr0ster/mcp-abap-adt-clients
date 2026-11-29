/**
 * `AdtRequest.update()` and `.delete()` used to throw "not supported" for both
 * operations. Both claims were false: ADT changes a request's description
 * (read-modify-write, like `AdtPackage`) and deletes an empty request via
 * `DELETE` on the item resource. This pins the request shape so neither stub
 * can silently come back.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ITransportConfig } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtRequest } from '../../../../core/transport/AdtRequest';
import { transportDocuments } from '../../../../core/transport/types';
import { headersOf } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertLength,
  assertNotContains,
} from '../../../helpers/assertions';

const ITEM_URL = '/sap/bc/adt/cts/transportrequests/DEVK900438';

// A realistic single-item GET body — same attribute set and nesting the
// collection returns for one <tm:request> (captured shape, see
// transportTree.withTargets.xml), not an empty stand-in. An empty body is
// exactly the historical failure this read-modify-write approach guards
// against (ADT answers a not-yet-ready object with HTTP 200 and no content).
const TRANSPORT_ITEM_XML =
  '<?xml version="1.0" encoding="UTF-8"?>' +
  '<tm:request xmlns:tm="http://www.sap.com/cts/adt/tm" ' +
  'xmlns:adtcore="http://www.sap.com/adt/core" ' +
  'xmlns:atom="http://www.w3.org/2005/Atom" ' +
  'tm:number="DEVK900438" tm:parent="" tm:owner="SAPUSER01" ' +
  'tm:desc="Original description" tm:type="K" tm:status="D" tm:target="" ' +
  'tm:target_desc="" tm:cts_project="" tm:cts_project_desc="" ' +
  'tm:lastchanged_timestamp="20260811064450" ' +
  'tm:uri="/sap/bc/adt/vit/wb/object_type/%20%20%20%20rq/object_name/DEVK900438">' +
  '<tm:long_desc/>' +
  '<atom:link href="/sap/bc/adt/cts/transportrequests/DEVK900438" ' +
  'rel="http://www.sap.com/cts/relations/adturi" ' +
  'type="application/vnd.sap.adt.transportrequests.v1+xml" ' +
  'title="Transport Organizer ADT URI"/>' +
  '<tm:task tm:number="DEVK900439" tm:parent="DEVK900438" ' +
  'tm:owner="SAPUSER01" tm:desc="Test" tm:type="Unclassified" ' +
  'tm:status="D" tm:target="" tm:target_desc="" tm:cts_project="" ' +
  'tm:cts_project_desc="" tm:lastchanged_timestamp="20260811064451" ' +
  'tm:uri="/sap/bc/adt/vit/wb/object_type/%20%20%20%20rq/object_name/DEVK900439">' +
  '<tm:long_desc/>' +
  '<atom:link href="/sap/bc/adt/cts/transportrequests/DEVK900439" ' +
  'rel="http://www.sap.com/cts/relations/adturi" ' +
  'type="application/vnd.sap.adt.transportrequests.v1+xml" ' +
  'title="Transport Organizer ADT URI"/>' +
  '</tm:task>' +
  '</tm:request>';

const connectionOver = (bodyFor: (url: string) => string) => {
  const calls: IAbapRequestOptions[] = [];
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      calls.push(options);
      return {
        data: bodyFor(options.url),
        status: 200,
        statusText: 'OK',
        headers: {},
      } as unknown as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { connection, calls };
};

describe('AdtRequest.update()', () => {
  it('issues exactly one PUT, to the item URL, carrying the document given', async () => {
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    // The caller reads the request, patches the one mutable field, and passes
    // the whole document. Since 19.0.0 the read is theirs: a member that read
    // and wrote was two requests and a merge nobody outside could change.
    const edited = TRANSPORT_ITEM_XML.replace(
      /tm:desc="[^"]*"/,
      'tm:desc="New description"',
    );

    // The body goes in the options, where the contract puts it.
    await new AdtRequest(connection, {
      results: transportDocuments,
    }).updateMetadata(
      { transportNumber: 'DEVK900438' },
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'updateMetadata',
        ),
        source: edited,
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
    assert.equal(calls[0].url, ITEM_URL);
    assertContains(String(calls[0].data), 'tm:desc="New description"');
    // Everything else the caller kept is still there — because they kept it.
    assertContains(String(calls[0].data), 'tm:owner="SAPUSER01"');
    assertContains(String(calls[0].data), 'tm:number="DEVK900438"');
  });

  /**
   * **One channel, and the type is what enforces it.**
   *
   * Two tests stood here, pinning that the body could arrive in the config as
   * well as in the options and that the options won. They were the right
   * tests while the contract said where the body goes twice and differently —
   * the capability atom put it in the options, `ITransportConfig.source` told
   * the caller to pass it there. `interfaces-adt` 7.0.0 chose the options
   * (decision 33) and took the field off the config, so the config form no
   * longer compiles and there is nothing left to assert about precedence.
   */
  it('refuses a body the config has no field for', () => {
    // @ts-expect-error the payload is `options.source`; a config has no `source`
    const wrong: Partial<ITransportConfig> = { source: '<tm:root/>' };
    assert.notEqual(wrong, undefined);
  });

  it('touches neither the collection nor the search-configuration endpoint', async () => {
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    await new AdtRequest(connection, {
      results: transportDocuments,
    }).updateMetadata(
      {
        transportNumber: 'DEVK900438',
        description: 'New description',
      },
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'updateMetadata',
        ),
        source: TRANSPORT_ITEM_XML,
      },
    );

    for (const call of calls) {
      assert.notEqual(call.url, '/sap/bc/adt/cts/transportrequests');
      assertNotContains(call.url, 'searchconfiguration');
    }
  });

  it('sends what it was given, and judges none of it', async () => {
    // No guard on the document. A caller who passes nothing writes nothing, and
    // the server says what it thinks of that — this package does not answer for
    // it. What the caller must guarantee is that the document is valid.
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    await new AdtRequest(connection, {
      results: transportDocuments,
    }).updateMetadata(
      {
        transportNumber: 'DEVK900438',
      },
      // @ts-expect-error -- a JavaScript caller can still pass no document (#304, D1)
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'updateMetadata',
        ),
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'PUT');
  });
});

describe('AdtRequest.delete()', () => {
  it('issues exactly one DELETE to the item URL', async () => {
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    await new AdtRequest(connection, { results: transportDocuments }).delete(
      { transportNumber: 'DEVK900438' },
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'delete',
        ),
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'DELETE');
    assert.equal(calls[0].url, ITEM_URL);
  });

  it('touches neither the collection nor the search-configuration endpoint', async () => {
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    await new AdtRequest(connection, { results: transportDocuments }).delete(
      { transportNumber: 'DEVK900438' },
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'delete',
        ),
      },
    );

    for (const call of calls) {
      assert.notEqual(call.url, '/sap/bc/adt/cts/transportrequests');
      assertNotContains(call.url, 'searchconfiguration');
    }
  });

  it('sends the delete with what it was given, and judges none of it', async () => {
    // No guard on the number since 19.0.0: the URL is built from what was
    // given and the server answers. A caller who names nothing gets the
    // server's words, which a strategy can read.
    const { connection, calls } = connectionOver(() => TRANSPORT_ITEM_XML);

    await new AdtRequest(connection, { results: transportDocuments }).delete(
      // @ts-expect-error -- a JavaScript caller can still name nothing (#304, D1)
      {},
      {
        headers: headersOf(
          new AdtRequest(connection, { results: transportDocuments }),
          'delete',
        ),
      },
    );

    assertLength(calls, 1);
    assert.equal(calls[0].method, 'DELETE');
  });
});
