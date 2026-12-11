/**
 * The shipped `BlockEndScanner`: the lexer and the block-end scanner of
 * design §5.2 and §5.4, plain string code.
 */

import type { BlockEndScanner } from '../types';
import { handler } from './handlers';
import { locate } from './locate';
import { continueWalk, handlerWalk, resumeWalk } from './segments';
import { statement } from './statement';

export const blockEndScanner: Readonly<BlockEndScanner> = {
  locate,
  statement,
  handler,
  handlerWalk,
  continueWalk,
  resumeWalk,
};
