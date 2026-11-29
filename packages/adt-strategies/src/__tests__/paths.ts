/**
 * Where a strategies test finds its files (spec §2): from the source tree
 * under Jest and from the compiled copy in `.test-build/adt-strategies/` under
 * node:test alike, by the repository root adt-clients' `packagePaths` finds,
 * never by the depth of `__dirname`.
 */
import { join } from 'node:path';
import { REPO_ROOT } from '../../../adt-clients/src/__tests__/helpers/packagePaths';

export { REPO_ROOT };

/** `packages/adt-strategies`. */
export const PACKAGE_ROOT = join(REPO_ROOT, 'packages', 'adt-strategies');
/** Its sources. */
export const SRC = join(PACKAGE_ROOT, 'src');
/** Its tests and their fixtures. */
export const TESTS = join(SRC, '__tests__');
/** adt-clients' recorded ADT answers. */
export const CORPUS = join(
  REPO_ROOT,
  'packages',
  'adt-clients',
  'corpus',
  'adt',
);
/** adt-clients' test tree (its fixtures). */
export const CLIENT_TESTS = join(
  REPO_ROOT,
  'packages',
  'adt-clients',
  'src',
  '__tests__',
);
