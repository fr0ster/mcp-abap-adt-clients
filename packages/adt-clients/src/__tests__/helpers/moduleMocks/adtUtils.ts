/**
 * Replaces the production `core/shared/AdtUtils` (no injection point is added) for the rest of the test file (spec §6.4), before the code
 * under test loads it. See `../moduleMock.ts` for the two forms.
 */
import { type ModuleMockContext, mockModule } from '../moduleMock';

export function mockAdtUtils(
  replacements: object,
  options: { keepReal?: boolean } = {},
): ModuleMockContext {
  return mockModule(
    require.resolve('../../../core/shared/AdtUtils'),
    replacements,
    options,
  );
}
