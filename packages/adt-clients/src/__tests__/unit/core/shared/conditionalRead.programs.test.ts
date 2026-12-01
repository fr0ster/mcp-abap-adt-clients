/**
 * The conditional read of programs, includes and function groups: every case of
 * `conditionalReadHarness.ts` for each row of `conditionalReaders.programs.ts`.
 */

import { PROGRAMS_READERS } from './conditionalReaders.programs';
import { conditionalReadCases } from './conditionalReadHarness';

conditionalReadCases(PROGRAMS_READERS);
