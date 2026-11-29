/**
 * Replaces the second-session lock check (`helpers/lockReleased`) for the rest of the test file (spec §6.4), before the code
 * under test loads it. See `../moduleMock.ts` for the two forms.
 */
import { type ModuleMockContext, mockModule } from '../moduleMock';

export function mockLockReleased(
  replacements: object,
  options: { keepReal?: boolean } = {},
): ModuleMockContext {
  return mockModule(require.resolve('../lockReleased'), replacements, options);
}
