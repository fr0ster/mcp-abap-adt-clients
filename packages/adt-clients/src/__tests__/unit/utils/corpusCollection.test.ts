import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { answering, nothingIsARefusal } from '../../../utils/adtResponse';
import { wireItself } from '../../../utils/resultStrategy';
import { assertContains } from '../../helpers/assertions';

const refused = {
  status: 403,
  statusText: 'Forbidden',
  headers: {},
  data: '<exc><localizedMessage>locked</localizedMessage></exc>',
} as IAdtWireResponse;

it('hands back a refusal whole', async () => {
  const answer = await answering(
    async () => {
      const error = new Error('403') as Error & { response?: unknown };
      error.response = refused;
      throw error;
    },
    wireItself,
    nothingIsARefusal,
  );

  assert.equal(answer.ok, true);
  if (!answer.ok) throw new Error('expected the exchange');
  assert.equal(answer.getResult().value.status, 403);
  assertContains(String(answer.getResult().value.data), 'locked');
});

it('still fails when nothing came back at all', async () => {
  const answer = await answering(
    async () => {
      throw new Error('socket hang up');
    },
    wireItself,
    nothingIsARefusal,
  );

  assert.equal(answer.ok, false);
});
