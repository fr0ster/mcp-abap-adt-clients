/**
 * CTS compares a user name as it is given, and SAP user names are upper case:
 * a lower case owner was refused, measured on premise, with SCTS_ADT_MSG 009
 * "User … does not exist in the system (or locked)". The request create and
 * the task create send the name upper-cased.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtRequest } from '../../../../core/transport/AdtRequest';
import { transportDocuments } from '../../../../core/transport/types';
import { headersFor } from '../../../helpers/adtHeaders';
import {
  assertContains,
  assertLength,
  assertNotContains,
} from '../../../helpers/assertions';

function recordingConnection() {
  const calls: IAbapRequestOptions[] = [];
  const connection = {
    connect: async () => {},
    getBaseUrl: async () => 'https://example',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: async (options: IAbapRequestOptions) => {
      calls.push(options);
      return {
        data: '<tm:root/>',
        status: 200,
        statusText: 'OK',
        headers: {},
      } as unknown as IAdtWireResponse;
    },
  } as unknown as IAbapConnection;
  return { connection, calls };
}

const body = (call: IAbapRequestOptions | undefined) =>
  String(call?.data ?? '');

describe('transport user names', () => {
  it('create sends the owner upper-cased', async () => {
    const { connection, calls } = recordingConnection();
    await new AdtRequest(connection, { results: transportDocuments }).create(
      { description: 'x', owner: 'devuser01' },
      { headers: headersFor('AdtRequest.create') },
    );
    assertContains(body(calls[0]), 'tm:owner="DEVUSER01"');
    assertNotContains(body(calls[0]), 'devuser01');
  });

  it("create sends the system context's responsible upper-cased", async () => {
    const { connection, calls } = recordingConnection();
    await new AdtRequest(connection, {
      systemContext: {
        responsible: 'Mixed_User',
      },
      results: transportDocuments,
    }).create(
      { description: 'x' },
      { headers: headersFor('AdtRequest.create') },
    );
    assertContains(body(calls[0]), 'tm:owner="MIXED_USER"');
  });

  it('createTask sends targetUser upper-cased', async () => {
    const { connection, calls } = recordingConnection();
    await new AdtRequest(connection, {
      results: transportDocuments,
    }).createTask('DEVK900001', {
      headers: headersFor('AdtRequest.createTask'),
      targetUser: 'devuser02',
    });
    assertContains(body(calls[0]), 'tm:targetuser="DEVUSER02"');
    assertNotContains(body(calls[0]), 'devuser02');
  });

  it('create is one request carrying the request and its task', async () => {
    // Why a refused task part can leave the request behind: SAP does both in
    // this one POST, and the library makes no second call it could report.
    const { connection, calls } = recordingConnection();
    await new AdtRequest(connection, { results: transportDocuments }).create(
      { description: 'x', owner: 'DEVUSER01' },
      { headers: headersFor('AdtRequest.create') },
    );
    assertLength(calls, 1);
    assert.equal(calls[0]?.method, 'POST');
    assertContains(body(calls[0]), '<tm:request ');
    assertContains(body(calls[0]), '<tm:task tm:owner="DEVUSER01"/>');
  });
});
