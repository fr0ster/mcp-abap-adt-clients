import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildFeedQueryParams } from '../../../runtime/feeds/read';

function paramsOf(query: string): URLSearchParams {
  return new URLSearchParams(query.replace(/^\?/, ''));
}

describe('buildFeedQueryParams', () => {
  it('answers nothing for no options', () => {
    assert.equal(buildFeedQueryParams(), '');
    assert.equal(buildFeedQueryParams({}), '');
  });

  it('turns the user into a query on the attribute it is given', () => {
    assert.equal(
      paramsOf(buildFeedQueryParams({ user: ' DEVELOPER ' })).get('$query'),
      'and ( equals ( user , DEVELOPER ) )',
    );
    assert.equal(
      paramsOf(buildFeedQueryParams({ user: 'DEVELOPER' }, 'username')).get(
        '$query',
      ),
      'and ( equals ( username , DEVELOPER ) )',
    );
  });

  it('sends a stated query as given, and the user does not replace it', () => {
    const query =
      'and ( equals ( user , DEVELOPER ) , contains ( runtimeError , CONVT ) )';
    const params = paramsOf(
      buildFeedQueryParams({ user: 'OTHER', query, maxResults: 20 }),
    );
    assert.equal(params.get('$query'), query);
    assert.equal(params.get('$top'), '20');
  });

  it('falls back to the user when the query is blank', () => {
    assert.equal(
      paramsOf(buildFeedQueryParams({ user: 'DEVELOPER', query: '  ' })).get(
        '$query',
      ),
      'and ( equals ( user , DEVELOPER ) )',
    );
  });

  it('passes the paging bounds through', () => {
    const params = paramsOf(
      buildFeedQueryParams({ from: '20260901000000', to: '20260930235959' }),
    );
    assert.equal(params.get('from'), '20260901000000');
    assert.equal(params.get('to'), '20260930235959');
    assert.equal(params.has('$query'), false);
  });
});
