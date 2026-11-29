import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyseException } from '@mcp-abap-adt/adt-strategies';
import {
  KeywordDocumentation,
  keywordDocumentationDocuments,
} from '../../../runtime/keywordDocumentation/KeywordDocumentation';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import {
  connectionAnswering,
  quietLogger,
  REFUSALS,
} from './supportReadsHarness';

const COLLECTION = '/sap/bc/adt/docu/abap/langu';
const ACCEPT = 'application/vnd.sap.adt.docu.v1+html';

function docs(answer?: { status: number; data: string }) {
  const { connection, requests } = connectionAnswering(answer);
  const handler = new KeywordDocumentation(connection, {
    logger: quietLogger,
    results: keywordDocumentationDocuments,
  });
  return { handler, requests };
}

type Form = 'query' | 'topic' | 'position';
const FORMS: ReadonlyArray<readonly [Form, string]> = [
  ['query', 'query'],
  ['topic', 'object'],
  ['position', 'uri'],
];

function call(
  handler: KeywordDocumentation,
  form: Form,
  value: string,
  extra: Record<string, string> = {},
  options?: Record<string, unknown>,
) {
  if (form === 'query')
    return handler.query({ query: value, ...extra }, options);
  if (form === 'topic')
    return handler.topic({ object: value, ...extra }, options);
  return handler.position({ uri: value, ...extra }, options);
}

describe('KeywordDocumentation', () => {
  it('says which resource it is', () => {
    assert.equal(docs().handler.kind, 'abapKeywordDocumentation');
  });

  each(describe, FORMS)('%s', (form, parameter) => {
    it(`sends only ${parameter}, on the collection, ${ACCEPT}, timeout 0, one request`, async () => {
      const { handler, requests } = docs();
      await call(handler, form, 'V');
      assertLength(requests, 1);
      assert.equal(requests[0]?.method, 'GET');
      assert.equal(requests[0]?.url, COLLECTION);
      assertEqual(requests[0]?.params, { [parameter]: 'V' });
      assertEqual(requests[0]?.headers, { Accept: ACCEPT });
      assert.equal(requests[0]?.timeout, 0);
    });

    it('sends language, version and format as given, each only when given', async () => {
      const { handler, requests } = docs();
      await call(handler, form, 'V', {
        language: 'EN',
        version: 'X',
        format: 'eclipse',
      });
      assertEqual(requests[0]?.params, {
        [parameter]: 'V',
        language: 'EN',
        version: 'X',
        format: 'eclipse',
      });
    });

    it("sends '' as an empty parameter, as a link carries it", async () => {
      const { handler, requests } = docs();
      await call(handler, form, 'V', { language: '', version: '' });
      assertEqual(requests[0]?.params, {
        [parameter]: 'V',
        language: '',
        version: '',
      });
    });

    it("sends the caller's Accept as given", async () => {
      const { handler, requests } = docs();
      await call(handler, form, 'V', {}, { accept: 'application/xml' });
      assertEqual(requests[0]?.headers, { Accept: 'application/xml' });
    });

    each(it, [
      ['406', REFUSALS.notAcceptable],
      ['the HTML 500 of version=1', REFUSALS.versionPage],
    ])(
      'a %s comes back through analyse with its status and body',
      async (_label, refusal) => {
        const { handler, requests } = docs(refusal);
        const answer = await call(
          handler,
          form,
          'V',
          {},
          { analyse: analyseException },
        );
        assertLength(requests, 1);
        assert.equal(answer.ok, false);
        if (answer.ok) return;
        assert.equal(answer.getError().response?.status, refusal.status);
        assert.equal(answer.getError().response?.data, refusal.data);
      },
    );
  });
});
