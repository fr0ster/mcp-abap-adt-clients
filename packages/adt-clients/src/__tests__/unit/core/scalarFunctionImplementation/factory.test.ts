import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../../clients/AdtClient';
import { mockFn } from '../../../helpers/mockFn';

describe('AdtClient.getScalarFunctionImplementation', () => {
  it('returns a handler whose objectType is ScalarFunctionImplementation', () => {
    const mockConnection = {
      makeAdtRequest: mockFn(),
      setSessionType: mockFn(),
    } as unknown as IAbapConnection;
    const client = new AdtClient(mockConnection);
    const handler = client.getScalarFunctionImplementation();
    assert.equal(
      (handler as unknown as { objectType: string }).objectType,
      'ScalarFunctionImplementation',
    );
  });
});
