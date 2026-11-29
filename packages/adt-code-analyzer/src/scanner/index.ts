/**
 * The shipped `BlockEndScanner`: the lexer and the block-end scanner of
 * design §5.2 and §5.4, plain string code.
 */

import type { BlockEndScanner } from '../types';
import { anchors } from './anchors';
import { handler } from './handlers';
import { locate } from './locate';
import { statement } from './statement';

export const blockEndScanner: BlockEndScanner = {
  locate,
  anchors,
  statement,
  handler,
};
