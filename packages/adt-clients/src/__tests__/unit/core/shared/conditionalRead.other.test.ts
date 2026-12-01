/**
 * The conditional read of everything else: every case of
 * `conditionalReadHarness.ts` for each row of `conditionalReaders.other.ts`.
 */

import { OTHER_READERS } from './conditionalReaders.other';
import { conditionalReadCases } from './conditionalReadHarness';

conditionalReadCases(OTHER_READERS);
