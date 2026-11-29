import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtAbapGitClient } from '../../index.abapgit';
import { AdtClient } from '../../index.core';
import { AdtExecutor } from '../../index.executors';
import { AdtRuntimeClient } from '../../index.runtime';
import { AdtClientsWS } from '../../index.ws';

describe('subpath barrels', () => {
  it('each group barrel resolves its primary export', () => {
    assert.equal(typeof AdtClient, 'function');
    assert.equal(typeof AdtClientsWS, 'function');
    assert.equal(typeof AdtAbapGitClient, 'function');
    assert.equal(typeof AdtRuntimeClient, 'function');
    assert.equal(typeof AdtExecutor, 'function');
  });
});
