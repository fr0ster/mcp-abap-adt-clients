import { it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { create } from '../../../core/functionGroup/create';
import type { ICreateFunctionGroupParams } from '../../../core/functionGroup/types';
import { headersFor } from '../../helpers/adtHeaders';
import { assertMatchObject, rejectionOf } from '../../helpers/assertions';

const refusing: Partial<IAbapConnection> = {
  makeAdtRequest: async () => {
    const error = new Error('Request failed with status code 400') as Error & {
      response?: unknown;
    };
    error.response = {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      data: '<exc>Kerberos library not loaded</exc>',
    };
    throw error;
  },
};

it('relays a 400 instead of answering 201', async () => {
  assertMatchObject(
    await rejectionOf(
      create(
        refusing as IAbapConnection,
        headersFor('AdtFunctionGroup.create'),
        {
          functionGroupName: 'ZOK_FG',
          description: 'x',
          packageName: 'ZLOCAL',
        } as ICreateFunctionGroupParams,
      ),
    ),
    { response: { status: 400 } },
  );
});
