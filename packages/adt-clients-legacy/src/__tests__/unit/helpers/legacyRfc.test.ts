import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { assertThrows } from '../../../../../adt-clients/src/__tests__/helpers/assertions';
import { legacyRfcSkipReason } from '../../helpers/legacyRfc';

const NOT_LEGACY = 'not a legacy configuration (`is_legacy: true`)';
const RFC_ONLY = 'the legacy client is supported over RFC only';

describe('legacy RFC gate', () => {
  it('names the missing legacy flag when the configuration is not legacy', () => {
    assert.equal(
      legacyRfcSkipReason({
        isLegacy: () => false,
        connectionType: () => 'rfc',
      }),
      NOT_LEGACY,
    );
  });

  it('names the missing legacy flag before the wire when neither holds', () => {
    assert.equal(
      legacyRfcSkipReason({
        isLegacy: () => false,
        connectionType: () => 'http',
      }),
      NOT_LEGACY,
    );
  });

  it('refuses a legacy configuration over HTTP: RFC only', () => {
    assert.equal(
      legacyRfcSkipReason({
        isLegacy: () => true,
        connectionType: () => 'http',
      }),
      RFC_ONLY,
    );
  });

  it('has no reason on a legacy configuration over RFC', () => {
    assert.equal(
      legacyRfcSkipReason({
        isLegacy: () => true,
        connectionType: () => 'rfc',
      }),
      undefined,
    );
  });

  // Read as "not legacy", a configuration that cannot be loaded would report
  // a run that never happened as a deliberate skip.
  it('fails with the fault when the configuration cannot be read', () => {
    assertThrows(
      () =>
        legacyRfcSkipReason({
          isLegacy: () => {
            throw new Error('test-config.overlay.sys.yaml is not usable');
          },
          connectionType: () => 'rfc',
        }),
      'test-config.overlay.sys.yaml is not usable',
    );
  });
});
