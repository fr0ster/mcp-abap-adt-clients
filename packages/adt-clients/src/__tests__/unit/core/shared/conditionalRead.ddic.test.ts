/**
 * The conditional read of dictionary and CDS objects: every case of
 * `conditionalReadHarness.ts` for each row of `conditionalReaders.ddic.ts`.
 */

import { DDIC_READERS } from './conditionalReaders.ddic';
import { conditionalReadCases } from './conditionalReadHarness';

conditionalReadCases(DDIC_READERS);
