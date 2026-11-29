/**
 * A namespaced enhancement name is percent-encoded once. getEnhancementUri
 * encodes the name itself (through the registry's seg), so a module that
 * encoded it first sent `%252fnsp%252fzenh` — `/NSP/` encoded twice.
 */

import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { activateEnhancement } from '../../../../core/enhancement/activation';
import { lockEnhancement } from '../../../../core/enhancement/lock';
import { getEnhancementMetadata } from '../../../../core/enhancement/read';
import { unlockEnhancement } from '../../../../core/enhancement/unlock';
import { headersFor } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../../helpers/mockFn';

function connection() {
  return {
    setSessionType: mockFn(),
    makeAdtRequest: resolves(mockFn(), { status: 200, data: '' }),
  } as unknown as IAbapConnection;
}
const urlOf = (c: IAbapConnection): string =>
  callsOf(c.makeAdtRequest as Mock<(...args: any[]) => any>)[0][0].url;
const bodyOf = (c: IAbapConnection): string =>
  String(
    callsOf(c.makeAdtRequest as Mock<(...args: any[]) => any>)[0][0].data ?? '',
  );

const ONCE = '/sap/bc/adt/enhancements/enhoxhb/%2Fnsp%2Fzenh';

describe('a namespaced enhancement is encoded once', () => {
  it('lock', async () => {
    const c = connection();
    await lockEnhancement(c, 'enhoxhb', '/NSP/ZENH');
    assertContains(urlOf(c), ONCE);
  });
  it('unlock', async () => {
    const c = connection();
    await unlockEnhancement(c, 'enhoxhb', '/NSP/ZENH', 'LH');
    assertContains(urlOf(c), ONCE);
  });
  it('read', async () => {
    const c = connection();
    await getEnhancementMetadata(c, 'enhoxhb', '/NSP/ZENH');
    assertContains(urlOf(c), ONCE);
  });
  it('activation names it once in the object reference', async () => {
    const c = connection();
    await activateEnhancement(
      c,
      headersFor('AdtEnhancement.activate'),
      'enhoxhb',
      '/NSP/ZENH',
      true,
    );
    assertContains(bodyOf(c), ONCE);
    assertNotContains(bodyOf(c), '%252');
  });
});
