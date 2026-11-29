/**
 * A feature toggle's `validate` asks for the one type its endpoint answers.
 *
 * `POST /sap/bc/adt/sfw/featuretoggles/validation` answers
 * `application/vnd.sap.as+xml` and nothing else: the toggle's own
 * `application/vnd.sap.adt.blues.v1+xml`, sent until 36.0.1, is refused `406`
 * "Accepted content types: application/vnd.sap.as+xml" (measured on an
 * on-premise system, 2026-10-19). `validate` takes no `options.headers`
 * (`IAdtValidatable`), so the type is the member's.
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtFeatureToggle } from '../../../core/featureToggle/AdtFeatureToggle';
import { featureToggleDocuments } from '../../../core/featureToggle/types';
import { assertCalledTimes, assertEqual } from '../../helpers/assertions';
import { callsOf, mockFn, resolves } from '../../helpers/mockFn';

it('validate sends exactly Accept application/vnd.sap.as+xml', async () => {
  const request = resolves(mockFn(), {
    status: 200,
    data: '<asx:abap><asx:values><DATA><CHECK_RESULT>X</CHECK_RESULT></DATA></asx:values></asx:abap>',
    headers: {},
  });
  const toggle = new AdtFeatureToggle(
    {
      makeAdtRequest: request,
    } as unknown as IAbapConnection,
    { results: featureToggleDocuments },
  );

  await toggle.validate({
    featureToggleName: 'zft_probe',
    packageName: '$tmp',
    description: 'Probe',
  });

  assertCalledTimes(request, 1);
  const sent = callsOf(request)[0][0];
  assert.equal(sent.method, 'POST');
  assert.equal(sent.url, '/sap/bc/adt/sfw/featuretoggles/validation');
  assertEqual(sent.params, {
    objname: 'ZFT_PROBE',
    packagename: '$TMP',
    description: 'Probe',
  });
  assertEqual(sent.headers, { Accept: 'application/vnd.sap.as+xml' });
});
