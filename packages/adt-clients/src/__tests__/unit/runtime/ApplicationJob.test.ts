import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import {
  ApplicationJobCatalog,
  ApplicationJobTemplate,
  applicationJobDocuments,
} from '../../../runtime/applicationJob/ApplicationJob';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import {
  connectionAnswering,
  NAME_CASES,
  quietLogger,
  REFUSALS,
} from './supportReadsHarness';

const KINDS = [
  [
    'ApplicationJobCatalog',
    '/sap/bc/adt/applicationjob/catalogs',
    ApplicationJobCatalog,
    'applicationJobCatalog',
  ],
  [
    'ApplicationJobTemplate',
    '/sap/bc/adt/applicationjob/templates',
    ApplicationJobTemplate,
    'applicationJobTemplate',
  ],
] as const;

each(describe, KINDS)('%s', (_name, collection, Reads, kind) => {
  function reads(answer?: { status: number; data: string }) {
    const { connection, requests } = connectionAnswering(answer);
    const handler = new Reads(connection, {
      logger: quietLogger,
      results: applicationJobDocuments,
    });
    return { handler, requests };
  }

  it('says which resource it is', () => {
    assert.equal(reads().handler.kind, kind);
  });

  each(describe, [
    ['getObject', '', 'application/vnd.sap.adt.blues.v2+xml'],
    ['getSource', '/source/main', 'application/json'],
  ] as const)('%s', (member, suffix, accept) => {
    const call = (
      handler: InstanceType<typeof Reads>,
      name: string,
      options?: Record<string, unknown>,
    ) =>
      member === 'getObject'
        ? handler.getObject(name, options)
        : handler.getSource(name, options);

    each(it, NAME_CASES)(
      '%j is addressed as one segment, %s',
      async (name, segment) => {
        const { handler, requests } = reads();
        await call(handler, name);
        assertLength(requests, 1);
        assert.equal(requests[0]?.method, 'GET');
        assert.equal(requests[0]?.url, `${collection}/${segment}${suffix}`);
      },
    );

    it(`sends ${accept} by default, timeout 0, no parameter`, async () => {
      const { handler, requests } = reads();
      await call(handler, 'Z_JOB');
      assertEqual(requests[0]?.headers, { Accept: accept });
      assert.equal(requests[0]?.timeout, 0);
      assertEqual(requests[0]?.params, {});
    });

    it("sends the caller's Accept and version, and no other parameter", async () => {
      const { handler, requests } = reads();
      await call(handler, 'Z_JOB', { accept: 'text/html', version: 'active' });
      assertEqual(requests[0]?.headers, { Accept: 'text/html' });
      assertEqual(requests[0]?.params, { version: 'active' });
    });

    each(it, [
      ['404', REFUSALS.notFound],
      ['406', REFUSALS.notAcceptable],
      ['an HTML 500', REFUSALS.overlongName],
    ])(
      'a %s comes back through analyse with its status and body',
      async (_label, refusal) => {
        const { handler, requests } = reads(refusal);
        const answer = await call(handler, 'Z_JOB', {
          analyse: analyseException,
        });
        assertLength(requests, 1);
        assert.equal(answer.ok, false);
        if (answer.ok) return;
        assert.equal(answer.getError().response?.status, refusal.status);
        assert.equal(answer.getError().response?.data, refusal.data);
      },
    );
  });
});
