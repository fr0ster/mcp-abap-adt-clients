import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { answering, recogniseFailure } from '../../../utils/adtResponse';
import { rawDocument } from '../../../utils/resultStrategy';
import { each } from '../../helpers/eachTitle';

/**
 * N of #304: a refusal a connection resolved (a non-2xx answer) is classified
 * from the typed answer, not handed to recogniseFailure through `unknown`. The
 * failure is the one recogniseFailure made of `{ message, response }`.
 */
describe('a resolved refusal', () => {
  each(it, [404, 500, 199, 403.5])('with status %s', async (status) => {
    const wire = { status, statusText: 'S', headers: {}, data: '<x/>' };
    const answer = await answering(async () => wire, rawDocument);
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.deepStrictEqual(
      answer.getError(),
      recogniseFailure({
        message: `Request failed with status code ${status}`,
        response: wire,
      }),
    );
  });
});
