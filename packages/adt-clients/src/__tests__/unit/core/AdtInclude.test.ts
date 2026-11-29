/**
 * `AdtInclude` behaviour, without SAP.
 *
 * Every case here exists because review found the defect it pins. A handler
 * that declares `IAdtOperationOptions` and then ignores it is the same class of
 * defect this release was written to remove — a type promising what the code
 * does not do — and it went in unnoticed because nothing exercised it.
 */

import assert from 'node:assert/strict';
import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtInclude } from '../../../core/include';
import { includeDocuments } from '../../../core/include/types';
import { headersOf } from '../../helpers/adtHeaders';
import {
  assertCompare,
  assertContains,
  assertLength,
  assertNotContains,
} from '../../helpers/assertions';
import { expectFailure, expectResult } from '../../helpers/contract';
import { implement, mockFn } from '../../helpers/mockFn';

const LOCK_XML = `<?xml version="1.0" encoding="utf-8"?><asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>LH1</LOCK_HANDLE></DATA></asx:values></asx:abap>`;

function createConnection() {
  const calls: Array<{ url: string; method: string; data?: unknown }> = [];
  const connection = {
    makeAdtRequest: mockFn(async (request: any) => {
      calls.push({
        url: request.url,
        method: request.method,
        data: request.data,
      });
      if (String(request.url).includes('_action=LOCK')) {
        return { status: 200, data: LOCK_XML, headers: {} };
      }
      return { status: 200, data: '', headers: {} };
    }),
    setSessionType: mockFn(),
  } as unknown as IAbapConnection;
  return { connection, calls };
}

const logger = {
  log: mockFn(),
  error: mockFn(),
  warn: mockFn(),
  debug: mockFn(),
} as unknown as ILogger;

const BASE = {
  includeName: 'ZMY_INC',
  packageName: '$TMP',
  description: 'guard',
};

describe('AdtInclude', () => {
  describe('the create document', () => {
    it('escapes every user value, so a quote or an ampersand cannot break it', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).create(
        {
          ...BASE,
          description: 'R&D "quoted" <tagged>',
        },
        {
          headers: headersOf(
            new AdtInclude(connection, { logger, results: includeDocuments }),
            'create',
          ),
        },
      );

      const body = String(
        calls.find((c) => c.url === '/sap/bc/adt/programs/includes')?.data,
      );
      assertContains(body, 'R&amp;D');
      assertContains(body, '&quot;quoted&quot;');
      assertContains(body, '&lt;tagged&gt;');
      // The raw forms must not survive into an attribute value.
      assertNotContains(body, 'R&D');
      assertNotContains(body, '"quoted"');
    });

    it('is an include document, not a program one', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).create(BASE, {
        headers: headersOf(
          new AdtInclude(connection, { logger, results: includeDocuments }),
          'create',
        ),
      });

      const body = String(calls[0]?.data);
      assertContains(body, 'include:abapInclude');
      assertContains(body, 'adtcore:type="PROG/I"');
      // The attributes an include does not have.
      assertNotContains(body, 'program:abapProgram');
      assertNotContains(body, 'programType');
    });
  });

  describe('IAdtOperationOptions', () => {
    it('does NOT activate on create unless asked — the contract default is false', async () => {
      const { connection, calls } = createConnection();
      // No source: `createInclude` reads the description, package, transport
      // and master language, and nothing else. Passing it here said a create
      // writes a source, which it does not.
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).create(
        { ...BASE },
        {
          headers: headersOf(
            new AdtInclude(connection, { logger, results: includeDocuments }),
            'create',
          ),
        },
      );

      assert.equal(
        calls.some((c) => c.url.includes('/activation')),
        false,
      );
    });

    it('accepts a source given only in options, with none in the config', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).update(
        { includeName: 'ZMY_INC' },
        {
          headers: headersOf(
            new AdtInclude(connection, { logger, results: includeDocuments }),
            'update',
          ),
          lockHandle: 'H',
          source: '" only in options',
        },
      );

      const put = calls.find((c) => c.method === 'PUT');
      assert.equal(put?.data, '" only in options');
    });

    it('does not activate on update unless activateOnUpdate says so', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).update(
        { includeName: 'ZMY_INC' },
        {
          headers: headersOf(
            new AdtInclude(connection, { logger, results: includeDocuments }),
            'update',
          ),
          lockHandle: 'H',
          source: '" code',
        },
      );

      assert.equal(
        calls.some((c) => c.url.includes('/activation')),
        false,
      );
    });

    it('uses a caller-held lock and neither locks nor unlocks around it', async () => {
      const { connection, calls } = createConnection();
      expectResult(
        await new AdtInclude(connection, {
          logger,
          results: includeDocuments,
        }).update(
          { includeName: 'ZMY_INC' },
          {
            headers: headersOf(
              new AdtInclude(connection, { logger, results: includeDocuments }),
              'update',
            ),
            source: '" code',
            lockHandle: 'CALLER_HANDLE',
          },
        ),
        'update with a caller-held lock',
      );

      assert.equal(
        calls.some((c) => c.url.includes('_action=LOCK')),
        false,
      );
      // Releasing a lock the caller owns is how its next request starts failing.
      assert.equal(
        calls.some((c) => c.url.includes('_action=UNLOCK')),
        false,
      );
      // The handle the caller passed is the one the write carries — which is
      // the whole claim, and the requests are where it is visible.
      assertContains(
        calls.find((c) => c.method === 'PUT')?.url,
        'lockHandle=CALLER_HANDLE',
      );
    });
  });

  describe('an empty source is a value, not an absence', () => {
    it('clears an include to empty instead of refusing the edit', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).update(
        { includeName: 'ZMY_INC' },
        {
          headers: headersOf(
            new AdtInclude(connection, { logger, results: includeDocuments }),
            'update',
          ),
          lockHandle: 'H',
          source: '',
        },
      );

      const put = calls.find((c) => c.method === 'PUT');
      assert.notEqual(put, undefined);
      assert.equal(put?.data, '');
    });
  });

  /**
   * `deleteOnFailure` was the rollback for a create that had more to it than
   * the POST — the source write and the activation could fail after the object
   * existed, leaving a name taken. Since 18.0.0 `create` is the POST alone: a
   * refused POST made nothing, and a create that answered success made exactly
   * the object the caller asked for. There is nothing left to roll back, and
   * this block asserted the machinery rather than an outcome.
   */

  describe('errors say which operation failed', () => {
    it('an activation that is refused answers the refusal, and only it', async () => {
      const { connection, calls } = createConnection();
      implement(
        connection.makeAdtRequest as Mock<(...args: any[]) => any>,
        async (request: any) => {
          calls.push({ url: request.url, method: request.method });
          if (String(request.url).includes('/activation')) {
            throw new Error('activation refused');
          }
          return { status: 200, data: '', headers: {} };
        },
      );

      const failure = expectFailure(
        await new AdtInclude(connection, {
          logger,
          results: includeDocuments,
        }).activate(
          {
            includeName: 'ZMY_INC',
          },
          {
            headers: headersOf(
              new AdtInclude(connection, { logger, results: includeDocuments }),
              'activate',
            ),
          },
        ),
        'an activation the server refuses',
      );

      // It used to be reported as 'releaseLock', which sent the reader looking
      // at lock cleanup for a failure that happened in activation. Now there is
      // no cleanup to confuse it with: activation is one request and its answer
      // is the member's.
      assertContains(failure.message, 'activation refused');
      assertLength(calls, 1);
    });
  });

  describe('the endpoints are the include ones', () => {
    it('addresses /programs/includes, never /programs/programs', async () => {
      const { connection, calls } = createConnection();
      const include = new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      });
      await include.create(
        { ...BASE },
        { headers: headersOf(include, 'create') },
      );
      await include.readMetadata({ includeName: 'ZMY_INC' });
      await include.delete(
        { includeName: 'ZMY_INC' },
        { headers: headersOf(include, 'delete') },
      );

      assertCompare(calls.length, '>', 0);
      for (const call of calls) {
        assertNotContains(call.url, '/programs/programs');
      }
      assert.equal(
        calls.some((c) => c.url.startsWith('/sap/bc/adt/programs/includes')),
        true,
      );
    });

    it('validates at the include endpoint with the three measured params', async () => {
      const { connection, calls } = createConnection();
      await new AdtInclude(connection, {
        logger,
        results: includeDocuments,
      }).validate(BASE);

      const validation = calls.find((c) =>
        c.url.includes('/includes/validation'),
      );
      assert.notEqual(validation, undefined);
      assertContains(validation?.url, 'objname=ZMY_INC');
      assertContains(validation?.url, 'objtype=PROG%2FI');
      assertContains(validation?.url, 'packagename=%24TMP');
    });
  });
});
