/**
 * A standalone fixture of `runIntegrityLogger.test.ts`, run by
 * `process.execPath` on its compiled file: it makes the run-integrity logger
 * and logs the line of its arguments at the level named, so the test reads
 * what the logger wrote to this process's own stdout.
 *
 *   node runIntegrityLogger.fixture.js <info|debug> <line>
 */
import { createRunIntegrityLogger } from '../../../helpers/testLogger';

const [level, line] = process.argv.slice(2);
const logger = createRunIntegrityLogger();
if (level === 'debug') logger.debug?.(line ?? '');
else logger.info?.(line ?? '');
