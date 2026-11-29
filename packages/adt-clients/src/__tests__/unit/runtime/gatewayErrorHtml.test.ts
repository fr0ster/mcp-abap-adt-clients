import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  FeedRepository,
  feedDocuments,
} from '../../../runtime/feeds/FeedRepository';
import {
  GatewayErrorLog,
  gatewayErrorLogDocuments,
} from '../../../runtime/gatewayErrorLog/GatewayErrorLog';
import {
  SystemMessages,
  systemMessagesDocuments,
} from '../../../runtime/systemMessages/SystemMessages';
import { assertEqual, assertMatchObject } from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

/**
 * 47.0.0, grounded in SAP's code (read on premise and on the cloud):
 * - an error's own document is HTML, its type negotiated against `text/html`
 *   alone (`/IWBEP/CL_ERROR_LOG_VIEWER->get`, onprem l. 89-93, cloud
 *   l. 93-97), so both members that read it ask for `text/html`;
 * - `/runtime/systemmessages/{id}` is no route (`CL_STSK_ADT_RES_APP->
 *   register_resources`, l. 31-48, registers the collection alone), so
 *   `SystemMessages` has no member that asks for one.
 */
function connection(): IAbapConnection & {
  makeAdtRequest: Mock<(...args: any[]) => any>;
} {
  return {
    makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
  } as unknown as IAbapConnection & {
    makeAdtRequest: Mock<(...args: any[]) => any>;
  };
}
const logger = {
  debug: mockFn(),
  info: mockFn(),
  warn: mockFn(),
  error: mockFn(),
};

describe('the gateway error document is asked for as HTML', () => {
  it('GatewayErrorLog.getById sends Accept: text/html', async () => {
    const c = connection();
    await new GatewayErrorLog(c, {
      logger,
      results: gatewayErrorLogDocuments,
    }).getById('Frontend Error', 'BA98DDFC64FB1FE1B9D15494303F12B9');
    assertEqual(callsOf(c.makeAdtRequest)[0]?.[0]?.headers, {
      Accept: 'text/html',
    });
  });

  it('FeedRepository.gatewayErrorDetail sends Accept: text/html', async () => {
    const c = connection();
    await new FeedRepository(c, {
      logger,
      results: feedDocuments,
    }).gatewayErrorDetail('/sap/bc/adt/gw/errorlog/Backend%20Error/BA98');
    assertMatchObject(callsOf(c.makeAdtRequest)[0]?.[0], {
      url: '/sap/bc/adt/gw/errorlog/Backend%20Error/BA98',
      headers: { Accept: 'text/html' },
    });
  });
});

describe('SystemMessages asks for no message by id', () => {
  it('has no getById, and its result set no message slot', () => {
    const messages = new SystemMessages(connection(), {
      logger,
      results: systemMessagesDocuments,
    });
    assert.equal('getById' in messages, false);
    assertEqual(Object.keys(systemMessagesDocuments), ['list']);
  });
});
