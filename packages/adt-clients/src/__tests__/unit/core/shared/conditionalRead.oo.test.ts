/**
 * The conditional read of classes, interfaces and behaviors: every case of
 * `conditionalReadHarness.ts` for each row of `conditionalReaders.oo.ts`.
 */

import { OO_READERS } from './conditionalReaders.oo';
import { conditionalReadCases } from './conditionalReadHarness';

conditionalReadCases(OO_READERS);
