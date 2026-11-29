/**
 * The abapGit live suite's branch cleanup: a branch is deleted in the remote
 * its ledger entry recorded, and retired only once its absence is confirmed —
 * `204` deleted, `404` from that remote absent; a `422` proves nothing until
 * the exact ref reads `404`.
 */

import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';
import {
  GitHubFixtures,
  gitHubRepoOf,
  type IAbapGitRemote,
} from '../../helpers/abapGitRemote';
import {
  assertEqual,
  assertRejects,
  assertThrows,
} from '../../helpers/assertions';

const configured: IAbapGitRemote = {
  url: 'https://github.com/owner/now.git',
  user: 'u',
  token: 't0ken',
  owner: 'owner',
  repo: 'now',
};

interface ISent {
  readonly method: string;
  readonly url: string;
}

const spies: Array<{ mock: { restore(): void } }> = [];

/** `fetch` answering the statuses in turn, recording each request. */
function stubFetch(statuses: number[]): ISent[] {
  const sent: ISent[] = [];
  let at = 0;
  spies.push(
    mock.method(
      globalThis,
      'fetch',
      async (
        input: Parameters<typeof fetch>[0],
        init?: Parameters<typeof fetch>[1],
      ) => {
        sent.push({ method: String(init?.method), url: String(input) });
        const status = statuses[Math.min(at, statuses.length - 1)] ?? 500;
        at += 1;
        return new Response(status === 204 ? null : '{}', { status });
      },
    ),
  );
  return sent;
}

// The fetch spies of the file's cases, each restored after its case (what
// jest.restoreAllMocks did); the global tracker's restoreAll would also undo
// nothing else here, but the guard keeps it out of every file.
afterEach(() => {
  for (const spy of spies.splice(0)) spy.mock.restore();
});

describe('gitHubRepoOf', () => {
  it('takes https://github.com/<owner>/<repo>[.git] apart, nothing else', () => {
    assertEqual(gitHubRepoOf('https://github.com/o/r.git'), {
      owner: 'o',
      repo: 'r',
    });
    assertEqual(gitHubRepoOf('https://github.com/o/r'), {
      owner: 'o',
      repo: 'r',
    });
    assert.equal(
      gitHubRepoOf('https://git.example.invalid/o/r.git'),
      undefined,
    );
    assert.equal(gitHubRepoOf('https://github.com/o/r/x'), undefined);
  });
});

describe('deleteBranch, in the recorded remote', () => {
  const recorded = new GitHubFixtures(configured).forUrl(
    'https://github.com/owner/then.git',
  );

  it('deletes in the remote the entry recorded, not the configured one', async () => {
    const sent = stubFetch([204]);
    assert.equal(await recorded.deleteBranch('abapgit-live-x'), 'deleted');
    assertEqual(sent, [
      {
        method: 'DELETE',
        url: 'https://api.github.com/repos/owner/then/git/refs/heads/abapgit-live-x',
      },
    ]);
  });

  it('a 404 is absence once the token is shown to see the repository', async () => {
    const sent = stubFetch([404, 200]);
    assert.equal(await recorded.deleteBranch('b'), 'absent');
    assert.equal(sent[1]?.url, 'https://api.github.com/repos/owner/then');
  });

  it('a 404 while the repository is not visible throws, so the ledger keeps the ref', async () => {
    stubFetch([404, 404]);
    await assertRejects(
      recorded.deleteBranch('b'),
      /cannot see owner\/then .*stays in the ledger/,
    );
  });

  it('a 422 is absence only once the exact ref reads 404 and the repository is visible', async () => {
    const sent = stubFetch([422, 404, 200]);
    assert.equal(await recorded.deleteBranch('b'), 'absent');
    assertEqual(sent[1], {
      method: 'GET',
      url: 'https://api.github.com/repos/owner/then/git/ref/heads/b',
    });
    assert.equal(sent[2]?.url, 'https://api.github.com/repos/owner/then');
  });

  it('a 422 whose ref reads 404 in a repository not visible throws', async () => {
    stubFetch([422, 404, 403]);
    await assertRejects(recorded.deleteBranch('b'), /cannot see/);
  });

  it('a 422 with the ref still there throws, so the ledger keeps it', async () => {
    stubFetch([422, 200]);
    await assertRejects(recorded.deleteBranch('b'), /still exists/);
  });

  it('a 422 whose ref cannot be read throws', async () => {
    stubFetch([422, 500]);
    await assertRejects(recorded.deleteBranch('b'));
  });

  it('refuses a recorded remote that is not GitHub', () => {
    assertThrows(
      () =>
        new GitHubFixtures(configured).forUrl('https://git.example.invalid/r'),
      /not https:\/\/github.com/,
    );
  });
});
