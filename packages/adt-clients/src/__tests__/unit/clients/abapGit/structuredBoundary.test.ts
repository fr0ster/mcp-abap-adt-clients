/**
 * The facts exchange is the boundary every new form crosses (spec §5.3): an
 * answer is reduced by `abapGitFacts[route]`, a failure — answered or thrown —
 * by `abapGitErrorFacts` into a fresh `IAbapGitStructuredError`, before the
 * caller's reader or analyser, or the client's own logger, sees anything. SAP's
 * text, the thrown message and the document stay behind.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AuthRefusedError } from '@mcp-abap-adt/connection';
import {
  ABAPGIT_ERROR_MESSAGES,
  ADT_NO_FAILURE,
  type IAbapGitFactsResponse,
  type IAbapGitStructuredError,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapRequestOptions } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtAbapGitClient } from '../../../../clients/AdtAbapGitClient';
import type {
  AbapGitFactsSlot,
  AbapGitValuesOf,
} from '../../../../clients/abapGit/types';
import { abapGitDocuments } from '../../../../clients/abapGit/types';
import {
  assertEqual,
  assertLength,
  assertMatchObject,
  assertNoProperty,
  assertNotContains,
} from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import {
  CANARIES,
  CREDENTIALS,
  exception,
  externalRepo,
  gitClient,
  holdsCanary,
  modifiedObjects,
  objectResults,
  ok,
  recordingLogger,
  repos,
  type Script,
  ScriptedConnection,
  staging,
} from './abapGitHelpers';

const HEADERS = {
  accept: 'application/x-accept',
  contentType: 'application/x-content',
};
const COMMIT = {
  text: `commit ${CANARIES.token}`,
  author: { name: 'Ada', email: 'ada@example.invalid' },
  committer: { name: 'Carl', email: 'carl@example.invalid' },
};

type Analyser = (
  verdict: IAbapGitStructuredError | typeof ADT_NO_FAILURE,
  answer?: IAbapGitFactsResponse<unknown>,
) => IAbapGitStructuredError | typeof ADT_NO_FAILURE;
// Any client: the forms are called the same way whatever its result set.
// biome-ignore lint/suspicious/noExplicitAny: a values map of any shape
type AnyGit = AdtAbapGitClient<any>;
type Call = (git: AnyGit, analyse?: Analyser) => Promise<unknown>;

/** Every new form: its slot, a success document holding canaries, and the call. */
const NEW_FORMS: ReadonlyArray<readonly [AbapGitFactsSlot, string, Call]> = [
  [
    'reposFacts',
    repos,
    (g, analyse) => g.listReposQuiet(analyse ? { analyse } : {}),
  ],
  [
    'linkedFacts',
    objectResults,
    (g, analyse) =>
      g.link(
        {
          package: 'ZPKG',
          url: 'https://git.example.invalid/r',
          branchName: 'refs/heads/main',
        },
        {
          headers: HEADERS,
          credentials: CREDENTIALS,
          ...(analyse ? { analyse } : {}),
        },
      ),
  ],
  [
    'externalRepoFacts',
    externalRepo,
    (g, analyse) =>
      g.checkExternalRepo(
        { url: 'https://git.example.invalid/r' },
        {
          headers: HEADERS,
          credentials: CREDENTIALS,
          ...(analyse ? { analyse } : {}),
        },
      ),
  ],
  [
    'repoPulled',
    objectResults,
    (g, analyse) =>
      g.pullRepo(
        { key: '000001', branchName: 'refs/heads/main' },
        {
          headers: HEADERS,
          credentials: CREDENTIALS,
          ...(analyse ? { analyse } : {}),
        },
      ),
  ],
  [
    'repoPulledInDialog',
    '',
    (g, analyse) =>
      g.pullRepoInDialog(
        { key: '000001', branchName: 'refs/heads/main' },
        {
          headers: HEADERS,
          credentials: CREDENTIALS,
          ...(analyse ? { analyse } : {}),
        },
      ),
  ],
  [
    'runLog',
    objectResults,
    (g, analyse) =>
      g.getRunLog(
        { key: '000001', appLogKey: 'L1' },
        analyse ? { analyse } : {},
      ),
  ],
  [
    'modifiedObjects',
    modifiedObjects,
    (g, analyse) =>
      g.getModifiedObjects(
        { key: '000001' },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
  [
    'status',
    'DEMO STATUS',
    (g, analyse) => g.getStatus({ key: '000001' }, analyse ? { analyse } : {}),
  ],
  [
    'staging',
    staging,
    (g, analyse) =>
      g.getStaging(
        { key: '000001' },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
  [
    'pushed',
    '',
    (g, analyse) =>
      g.push(
        { key: '000001', staged: [], comment: COMMIT },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
  [
    'checked',
    '',
    (g, analyse) =>
      g.checkRepo(
        { key: '000001' },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
  [
    'file',
    'CLASS zcl_demo.',
    (g, analyse) =>
      g.getFile(
        { key: '000001', filename: 'zcl_demo.clas.abap', version: 'remote' },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
  [
    'branchInfo',
    externalRepo,
    (g, analyse) =>
      g.getBranchInfo(
        {
          url: 'https://git.example.invalid/r',
          branch: 'refs/heads/main',
          package: 'ZPKG',
        },
        {
          headers: HEADERS,
          credentials: CREDENTIALS,
          ...(analyse ? { analyse } : {}),
        },
      ),
  ],
  [
    'switched',
    '',
    (g, analyse) =>
      g.switchBranch(
        { key: '000001', branch: 'dev', create: true },
        { credentials: CREDENTIALS, ...(analyse ? { analyse } : {}) },
      ),
  ],
];

const answeredFailure: Script = () => ok(exception({ httpStatus: '401' }), 500);
const thrownFailure: Script = (request: IAbapRequestOptions) => {
  throw Object.assign(
    new Error(
      `Request failed: ${CANARIES.user} ${CANARIES.token} ${CANARIES.password}`,
    ),
    { response: ok(exception(), 500), request },
  );
};

/** A recording reader for every facts slot, and a recording analyser. */
function recorded() {
  const read: unknown[] = [];
  const analysed: unknown[] = [];
  const reader = (answer: unknown) => {
    read.push(answer);
    return answer;
  };
  const results = {
    ...abapGitDocuments,
    reposFacts: reader,
    linkedFacts: reader,
    externalRepoFacts: reader,
    repoPulled: reader,
    repoPulledInDialog: reader,
    runLog: reader,
    modifiedObjects: reader,
    status: reader,
    staging: reader,
    pushed: reader,
    checked: reader,
    file: reader,
    branchInfo: reader,
    switched: reader,
  };
  const analyse: Analyser = (verdict, answer) => {
    analysed.push([verdict, answer]);
    return verdict;
  };
  return { read, analysed, results, analyse };
}

describe('the facts exchange, per new form', () => {
  each(
    it,
    NEW_FORMS.map(([slot, , call]) => [slot, call] as const),
  )(
    '%s: an answered failure reaches the analyser as facts alone',
    async (slot, call) => {
      const { read, analysed, results, analyse } = recorded();
      const git = new AdtAbapGitClient<AbapGitValuesOf<typeof results>>(
        new ScriptedConnection(answeredFailure),
        { results },
      );

      const answer = (await call(git, analyse)) as {
        ok: boolean;
        getError(): IAbapGitStructuredError;
      };

      assertEqual(read, []);
      assertLength(analysed, 1);
      assertEqual(holdsCanary(analysed), []);
      assertNotContains(JSON.stringify(analysed), CANARIES.password);
      assert.equal(answer.ok, false);
      const error = answer.getError();
      assert.equal(error.response, undefined);
      assertEqual(error.facts, {
        status: 500,
        messageClass: 'ABAPGIT_MSG',
        messageNumber: '017',
        // The git host's status is R11's alone; on any other route it is
        // not read, and the verdict is SAP's own refusal.
        gitHttpStatus: slot === 'checked' ? 401 : undefined,
      });
      assert.equal(
        error.message,
        slot === 'checked'
          ? ABAPGIT_ERROR_MESSAGES.gitHostRefused
          : ABAPGIT_ERROR_MESSAGES.refusedWithMessage,
      );
      assertNotContains(error.request?.path, '?');
    },
  );

  each(
    it,
    NEW_FORMS.map(([slot, , call]) => [slot, call] as const),
  )(
    '%s: a thrown failure is reduced before the analyser, its message and response dropped',
    async (_slot, call) => {
      const { analysed, results, analyse } = recorded();
      const git = new AdtAbapGitClient<AbapGitValuesOf<typeof results>>(
        new ScriptedConnection(thrownFailure),
        {
          results,
        },
      );

      const answer = (await call(git, analyse)) as {
        ok: boolean;
        getError(): IAbapGitStructuredError;
      };

      assertEqual(holdsCanary(analysed), []);
      assertNotContains(JSON.stringify(analysed), CANARIES.password);
      assert.equal(answer.ok, false);
      const error = answer.getError();
      assertEqual(Object.keys(error).sort(), [
        'facts',
        'message',
        'origin',
        'request',
      ]);
      assert.equal(error.message, ABAPGIT_ERROR_MESSAGES.refusedWithMessage);
      assertEqual(error.facts, {
        status: 500,
        messageClass: 'ABAPGIT_MSG',
        messageNumber: '017',
        gitHttpStatus: undefined,
      });
    },
  );

  each(
    it,
    NEW_FORMS.map(([slot, document, call]) => [slot, document, call] as const),
  )(
    '%s: a success reaches the reader as its facts, nothing of the document else',
    async (slot, document, call) => {
      const { read, analysed, results, analyse } = recorded();
      const git = new AdtAbapGitClient<AbapGitValuesOf<typeof results>>(
        new ScriptedConnection(() => ok(document)),
        { results },
      );

      const answer = (await call(git, analyse)) as { ok: boolean };

      assert.equal(answer.ok, true);
      assertLength(read, 1);
      assertEqual(analysed, [[ADT_NO_FAILURE, read[0]]]);
      // The file is the repository's own content and passes as data.
      if (slot !== 'file' && slot !== 'status')
        assertEqual(holdsCanary(read), []);
      assertEqual(Object.keys(read[0] as object).sort(), ['facts', 'status']);
    },
  );

  each(
    it,
    NEW_FORMS.map(([slot, , call]) => [slot, call] as const),
  )(
    '%s: sends timeout 0, noLog, noResend and stateless',
    async (_slot, call) => {
      const connection = new ScriptedConnection();

      await call(gitClient(connection));

      assertLength(connection.sent, 1);
      assertMatchObject(connection.sent[0], {
        timeout: 0,
        noLog: true,
        noResend: true,
        stateless: true,
      });
    },
  );

  each(
    it,
    NEW_FORMS.map(([slot, document, call]) => [slot, document, call] as const),
  )(
    '%s: the default log output holds no canary, on success and on a throw',
    async (_slot, document, call) => {
      const { logger, lines } = recordingLogger();

      await call(gitClient(new ScriptedConnection(() => ok(document)), logger));
      await call(gitClient(new ScriptedConnection(thrownFailure), logger));
      await call(gitClient(new ScriptedConnection(answeredFailure), logger));

      assertEqual(holdsCanary(lines), []);
      assertNotContains(lines.join('\n'), CANARIES.password);
    },
  );

  it('R11: SAP reports the git host’s refusal (gitHttpStatus)', async () => {
    const connection = new ScriptedConnection(() =>
      ok(exception({ t100: false, httpStatus: '403' }), 500),
    );

    const answer = await gitClient(connection).checkRepo(
      { key: '000001' },
      { credentials: CREDENTIALS },
    );

    if (answer.ok) throw new Error('expected a failure');
    assertEqual(answer.getError().facts, {
      status: 500,
      messageClass: undefined,
      messageNumber: undefined,
      gitHttpStatus: 403,
    });
    assert.equal(
      answer.getError().message,
      ABAPGIT_ERROR_MESSAGES.gitHostRefused,
    );
  });

  it('a failure with no answer is noResponse, status 0', async () => {
    const connection = new ScriptedConnection(() => {
      throw new Error(`socket hang up ${CANARIES.token}`);
    });

    const answer = await gitClient(connection).getStaging({ key: '000001' });

    if (answer.ok) throw new Error('expected a failure');
    assertEqual(answer.getError(), {
      origin: 'connection',
      message: ABAPGIT_ERROR_MESSAGES.noResponse,
      facts: { status: 0 },
      request: {
        method: 'GET',
        path: '/sap/bc/adt/abapgit/repos/000001/stage',
      },
    });
  });

  it('a 2xx that is not the route’s document is unreadableAnswer', async () => {
    const connection = new ScriptedConnection(() =>
      ok(`<html>${CANARIES.token}</html>`),
    );

    const answer = await gitClient(connection).getStaging({ key: '000001' });

    if (answer.ok) throw new Error('expected a failure');
    assert.equal(
      answer.getError().message,
      ABAPGIT_ERROR_MESSAGES.unreadableAnswer,
    );
    assertEqual(holdsCanary(answer.getError()), []);
  });

  it('the request an error describes is the method and the path, without the query', async () => {
    const connection = new ScriptedConnection(() => ok('', 500));

    const answer = await gitClient(connection).getFile({
      key: '000001',
      filename: CANARIES.user,
      version: 'remote',
    });

    if (answer.ok) throw new Error('expected a failure');
    assertEqual(answer.getError().request, {
      method: 'GET',
      path: '/sap/bc/adt/abapgit/repos/000001/files',
    });
  });

  it('unlink keeps its 46.1.0 options: none of the three flags', async () => {
    const connection = new ScriptedConnection();

    await gitClient(connection).unlink({ repositoryId: '000001' });

    assertNoProperty(connection.sent[0], 'noLog');
    assertNoProperty(connection.sent[0], 'noResend');
    assertNoProperty(connection.sent[0], 'stateless');
  });

  each(
    it,
    NEW_FORMS.flatMap(([slot, , call]) =>
      [400, 401].map((status) => [slot, status, call] as const),
    ),
  )(
    '%s: a refused SAP credential (connection 25’s AuthRefusedError, a provider %s) leaves as facts alone',
    async (_slot, status, call) => {
      // A provider's answer as the cause — a 400, or a 401 its own identity
      // provider sent: nothing in connection 25.1.0's refusal tells SAP's
      // answer apart from a provider's, so no status of the cause is SAP's.
      const providerAnswer = {
        status,
        statusText: `Bad Request ${CANARIES.user}`,
        headers: { 'x-echo': CANARIES.token },
        data: `invalid_grant ${CANARIES.password} ${CANARIES.base64Password}`,
      };
      const cause = Object.assign(
        new Error(`invalid_grant ${CANARIES.token}`),
        {
          response: providerAnswer,
        },
      );
      const git = gitClient(
        new ScriptedConnection(() => {
          throw new AuthRefusedError({} as never, 'request', cause);
        }),
      );

      const answer = (await call(git)) as {
        ok: boolean;
        getError(): IAbapGitStructuredError;
      };

      assert.equal(answer.ok, false);
      const error = answer.getError();
      assertEqual(Object.keys(error).sort(), [
        'facts',
        'message',
        'origin',
        'request',
      ]);
      assert.equal(error.message, ABAPGIT_ERROR_MESSAGES.noResponse);
      assertEqual(error.facts, { status: 0 });
      assertEqual(holdsCanary(error), []);
      assertNotContains(JSON.stringify(error), CANARIES.password);
    },
  );

  each(
    it,
    NEW_FORMS.map(([slot, , call]) => [slot, call] as const),
  )(
    '%s: a refused SAP credential that cannot be inspected reads no answer of its cause',
    async (_slot, call) => {
      // A provider's 401 as the cause, behind a value whose own descriptors
      // cannot all be read: what it is cannot be told, so nothing it carries
      // below itself is taken as SAP's answer.
      const cause = Object.assign(new Error('invalid_grant'), {
        response: { status: 401, statusText: '', headers: {}, data: '' },
      });
      const thrown = new Proxy(
        new AuthRefusedError({} as never, 'request', cause),
        {
          getOwnPropertyDescriptor: (target, key) => {
            if (key === 'at') throw new Error('at trap');
            return Reflect.getOwnPropertyDescriptor(target, key);
          },
        },
      );
      const git = gitClient(
        new ScriptedConnection(() => {
          throw thrown;
        }),
      );

      const answer = (await call(git)) as {
        ok: boolean;
        getError(): IAbapGitStructuredError;
      };

      assert.equal(answer.ok, false);
      assert.equal(
        answer.getError().message,
        ABAPGIT_ERROR_MESSAGES.noResponse,
      );
      assertEqual(answer.getError().facts, { status: 0 });
    },
  );
});
