import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  checkDeletion,
  deleteScalarFunction,
} from '../../../../core/scalarFunction/delete';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';

function capConn() {
  const calls: Array<{ url: string; data?: string }> = [];
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      calls.push({ url: r.url, data: r.data });
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: '',
      } as IAdtWireResponse;
    },
    setSessionType: () => {},
  } as unknown as IAbapConnection;
  return { calls, conn };
}

describe('scalarFunction delete', () => {
  it('checkDeletion uses the lower-cased object URI', async () => {
    const { calls, conn } = capConn();
    await checkDeletion(conn, headersFor('AdtScalarFunction.checkDeletion'), {
      scalar_function_name: 'ZOK_TEST_FUNC',
    });
    assertContains(
      calls[0].data,
      'adtcore:uri="/sap/bc/adt/ddic/dsfd/sources/zok_test_func"',
    );
  });

  it('delete uses the lower-cased object URI', async () => {
    const { calls, conn } = capConn();
    await deleteScalarFunction(conn, headersFor('AdtScalarFunction.delete'), {
      scalar_function_name: 'ZOK_TEST_FUNC',
    });
    assertContains(
      calls[0].data,
      'adtcore:uri="/sap/bc/adt/ddic/dsfd/sources/zok_test_func"',
    );
  });
});
