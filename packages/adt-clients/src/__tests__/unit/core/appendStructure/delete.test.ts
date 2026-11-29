import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  checkDeletion,
  deleteAppendStructure,
} from '../../../../core/appendStructure/delete';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';

function capConn() {
  const calls: Array<{ data?: string }> = [];
  const conn = {
    makeAdtRequest: async (r: any): Promise<IAdtWireResponse> => {
      calls.push({ data: r.data });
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

describe('appendStructure delete', () => {
  it('checkDeletion uses the lower-cased structures URI', async () => {
    const { calls, conn } = capConn();
    await checkDeletion(conn, headersFor('AdtAppendStructure.checkDeletion'), {
      append_structure_name: 'ZOK_S_APPEND',
    });
    assertContains(
      calls[0].data,
      'adtcore:uri="/sap/bc/adt/ddic/structures/zok_s_append"',
    );
  });

  it('delete uses the lower-cased structures URI', async () => {
    const { calls, conn } = capConn();
    await deleteAppendStructure(conn, headersFor('AdtAppendStructure.delete'), {
      append_structure_name: 'ZOK_S_APPEND',
    });
    assertContains(
      calls[0].data,
      'adtcore:uri="/sap/bc/adt/ddic/structures/zok_s_append"',
    );
  });
});
