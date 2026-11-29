/**
 * An object type with no address is refused before any request — by the
 * public members, not only by buildObjectUri. Inside `answering` the throw
 * would come back as a resolved `connection` failure, telling the caller to
 * check the network about an argument of theirs.
 */

import { beforeEach, describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtUtils } from '../../../core/shared/AdtUtils';
import { utilDocuments } from '../../../core/shared/utilResultSet';
import { headersOf } from '../../helpers/adtHeaders';
import { assertNotCalled, assertRejects } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { clearMock, mockFn } from '../../helpers/mockFn';

const makeAdtRequest = mockFn();
const connection = {
  setSessionType: mockFn(),
  isConnected: () => true,
  makeAdtRequest,
} as unknown as IAbapConnection;
const logger = {
  debug: mockFn(),
  info: mockFn(),
  warn: mockFn(),
  error: mockFn(),
} as unknown as ILogger;

const utils = () =>
  new AdtUtils(connection, { logger, results: utilDocuments });
const unknown = [{ name: 'ZX', type: 'ABCD/XY' }];
const untyped = [{ name: 'ZCL_X' }];
const moduleWithoutGroup = [{ name: 'Z_FM', type: 'FUGR/FF' }];

describe('group members refuse an object they cannot address', () => {
  beforeEach(() => clearMock(makeAdtRequest));

  each(it, [
    [
      'activateObjectsGroup',
      (o: never) =>
        utils().activateObjectsGroup(o, undefined, {
          headers: headersOf(utils(), 'activateObjectsGroup'),
        }),
    ],
    [
      'activateObjects',
      (o: never) =>
        utils().activateObjects(o, undefined, {
          headers: headersOf(utils(), 'activateObjects'),
        }),
    ],
    [
      'checkDeletionGroup',
      (o: never) =>
        utils().checkDeletionGroup(o, {
          headers: headersOf(utils(), 'checkDeletionGroup'),
        }),
    ],
    [
      'deleteObjectsGroup',
      (o: never) =>
        utils().deleteObjectsGroup(o, undefined, {
          headers: headersOf(utils(), 'deleteObjectsGroup'),
        }),
    ],
  ])('%s throws before any request', async (_name, call) => {
    for (const objects of [unknown, untyped, moduleWithoutGroup]) {
      await assertRejects(call(objects as never));
    }
    assertNotCalled(makeAdtRequest);
  });
});
