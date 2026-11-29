/**
 * The ABAP keyword documentation on the system the run names
 * (fr0ster/mcp-abap-adt#404). Each eligible form asserts its own condition
 * from the goal's "Availability", not a status alone:
 *
 * - query: a keyword with hits answers a page whose title is neither the
 *   start page's nor "Not found", whose text names the keyword, with topic
 *   links;
 * - topic: the first topic link, followed exactly as it carries it, answers a
 *   page with text whose version choices name the topic asked for.
 *
 * Beside them: the no-hit page, link fidelity (the page with the link's
 * `version`, with none and with the other kind's value differ), the measured
 * statuses of the `version` values, `406` for another Accept, and the position
 * form's measurement (eligible nowhere yet).
 *
 * Run: MCP_ENV_PATH=… MCP_TEST_OVERLAY=… npm test -- integration/runtime/keywordDocumentation
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  analyseException,
  docuPage,
  type IDocuPage,
  type IDocuTopicLink,
  type ISearchResult,
  utilSearchHits,
} from '@mcp-abap-adt/adt-strategies';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';
import { utilDocuments } from '../../../../core/shared/utilResultSet';
import { assertCompare, assertContains } from '../../../helpers/assertions';
import { configuredCase, gate } from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  getTargetSystem,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import { createTestsLogger } from '../../../helpers/testLogger';
import { logTestStep } from '../../../helpers/testProgressLogger';

const { getTimeout } = require('../../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const logger: ILogger = createTestsLogger();
const SECTION = 'runtime_keyword_documentation';
const CASE = 'adt_keyword_documentation';
const START_PAGE = 'ABAP - Keyword Documentation | ABAP Keyword Documentation';
const NOT_FOUND = 'Not found | ABAP Keyword Documentation';
const READINGS = { query: docuPage, topic: docuPage, position: docuPage };

function pageOf(answer: IAdtResponse<IDocuPage | undefined>, what: string) {
  const page = expectResult(answer, what);
  if (page === undefined) throw new Error(`${what}: not a documentation page`);
  return page;
}

function statusOf(answer: IAdtResponse<unknown>): number | undefined {
  return answer.ok ? 200 : answer.getError().response?.status;
}

describe('ABAP keyword documentation', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;
  let runtime: AdtRuntimeClient;
  let keyword = 'SELECT';
  let link: IDocuTopicLink | undefined;

  const docs = () => runtime.getKeywordDocumentation(READINGS);
  const judged = { analyse: analyseException };

  before(async () => {
    try {
      connection = await createTestConnection(logger);
      client = (await createTestAdtClient(connection, logger)).client;
      runtime = new AdtRuntimeClient(connection, logger);
      keyword = configuredCase(SECTION, CASE)?.params?.keyword ?? keyword;
    } catch (error) {
      skipUnlessConfigured(error, logger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  gate(SECTION, CASE)(
    'query: a keyword with hits answers its page, naming the keyword, with topic links',
    async () => {
      const page = pageOf(
        await docs().query({ query: keyword }, judged),
        'query',
      );
      assert.notEqual(page.title, START_PAGE);
      assert.notEqual(page.title, NOT_FOUND);
      assertContains(page.text.toUpperCase(), keyword.toUpperCase());
      const topics = page.links.filter(
        (candidate): candidate is IDocuTopicLink => candidate.kind === 'topic',
      );
      assertCompare(topics.length, '>', 0);
      link = topics[0];
    },
  );

  gate(SECTION, CASE)(
    'a query with no hit answers 200 with the "Not found" page',
    async () => {
      const page = pageOf(
        await docs().query({ query: `ZZNOHIT${Date.now()}` }, judged),
        'no-hit query',
      );
      assert.equal(page.title, NOT_FOUND);
    },
  );

  gate(SECTION, CASE)(
    "topic: the first link, followed as it is, answers the topic's own page",
    async () => {
      if (link === undefined)
        throw new Error('the query case found no topic link');
      const page = pageOf(
        await docs().topic(
          {
            object: link.object,
            ...(link.version === null ? {} : { version: link.version }),
            ...(link.language === null ? {} : { language: link.language }),
          },
          judged,
        ),
        `topic ${link.object}`,
      );
      assert.notEqual(page.title, START_PAGE);
      assert.notEqual(page.title, NOT_FOUND);
      assertCompare(page.text.length, '>', 0);
      assertCompare(page.versions.length, '>', 0);
      for (const choice of page.versions) {
        assert.equal(choice.object.toUpperCase(), link.object.toUpperCase());
      }
      // Whether the title equals the link's label is unverified: recorded.
      logger.info?.(
        `topic ${link.object}: title "${page.title}", label "${link.label}"`,
      );
    },
  );

  gate(SECTION, CASE)(
    "link fidelity: the link's version, none and the other kind's value give three pages",
    async () => {
      if (link === undefined)
        throw new Error('the query case found no topic link');
      const object = link.object;
      const linked = link.version ?? '';
      const other = linked === '5' ? 'X' : '5';
      const text = async (version: string | undefined) =>
        pageOf(
          await docs().topic(
            version === undefined ? { object } : { object, version },
            judged,
          ),
          `topic ${object} version ${version}`,
        ).text;
      const [withLink, without, withOther] = [
        await text(linked),
        await text(undefined),
        await text(other),
      ];
      assert.notEqual(withLink, without);
      assert.notEqual(withLink, withOther);
      assert.notEqual(without, withOther);
    },
  );

  gate(SECTION, CASE)(
    'the version values answer as measured: 500 for 1 and 6, 200 for 2, 3, 4, 5 and X',
    async () => {
      if (link === undefined)
        throw new Error('the query case found no topic link');
      const expected: Readonly<Record<string, number>> = {
        '1': 500,
        '2': 200,
        '3': 200,
        '4': 200,
        '5': 200,
        '6': 500,
        X: 200,
      };
      for (const [version, status] of Object.entries(expected)) {
        logTestStep(`version ${version}`, logger);
        const answer: IAdtResponse<unknown> = await docs().topic(
          { object: link.object, version },
          judged,
        );
        assert.equal(statusOf(answer), status);
      }
    },
  );

  gate(SECTION, CASE)('another Accept answers 406', async () => {
    const answer = await docs().query(
      { query: keyword },
      { ...judged, accept: 'application/xml' },
    );
    assert.equal(statusOf(answer), 406);
  });

  gate(SECTION, CASE)(
    'position: a measurement on a DATA statement — eligible nowhere while it answers the start page',
    async () => {
      const hits = expectResult(
        await client
          .getUtils({ ...utilDocuments, search: utilSearchHits })
          .search(
            { query: 'CL_ABAP*', objectType: 'CLAS', maxResults: 50 },
            judged,
          ),
        'class search',
      ) as ISearchResult[];
      let found: { uri: string; line: number; column: number } | undefined;
      for (const hit of hits) {
        const answer = await client
          .getClass()
          .read({ className: hit.name }, 'active', judged);
        if (!answer.ok) continue;
        const lines = String(answer.getResult().value).split('\n');
        const at = lines.findIndex((line) =>
          line.trimStart().toUpperCase().startsWith('DATA '),
        );
        if (at < 0) continue;
        const line = lines[at] ?? '';
        found = {
          uri: `/sap/bc/adt/oo/classes/${hit.name.toLowerCase()}/source/main`,
          line: at + 1,
          column: line.length - line.trimStart().length,
        };
        break;
      }
      if (found === undefined) {
        logger.info?.(
          'position: no class hit has a DATA statement; nothing measured',
        );
        return;
      }
      for (const column of [found.column + 1, found.column]) {
        const answer: Awaited<ReturnType<ReturnType<typeof docs>['position']>> =
          await docs().position(
            { uri: `${found.uri}#start=${found.line},${column}` },
            judged,
          );
        assert.equal(statusOf(answer), 200);
        const title = answer.ok ? answer.getResult().value?.title : undefined;
        logger.info?.(
          `position ${found.uri} ${found.line},${column} on ${getTargetSystem()}: "${title}"`,
        );
      }
    },
  );
});
