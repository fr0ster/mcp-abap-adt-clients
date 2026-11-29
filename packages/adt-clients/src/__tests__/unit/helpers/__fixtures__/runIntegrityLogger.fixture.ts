/**
 * A standalone fixture of `runIntegrityLogger.test.ts`, run by
 * `process.execPath` on its compiled file: it makes the logger named and logs
 * the line of its arguments at the level named, so the test reads what the
 * logger wrote to this process's own stdout and stderr.
 *
 *   node runIntegrityLogger.fixture.js <logger> <info|debug> <line>
 *
 * `<logger>` is `integrity` (createRunIntegrityLogger), `library`,
 * `connection` or `tests` (the DEBUG_* loggers), or `progress`
 * (testProgressLogger's step line).
 */
import {
  createConnectionLogger,
  createLibraryLogger,
  createRunIntegrityLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';
import { logTestStep } from '../../../helpers/testProgressLogger';

const [which, level, line = ''] = process.argv.slice(2);
if (which === 'progress') {
  logTestStep(line);
} else {
  const logger =
    which === 'library'
      ? createLibraryLogger()
      : which === 'connection'
        ? createConnectionLogger()
        : which === 'tests'
          ? createTestsLogger()
          : createRunIntegrityLogger();
  if (level === 'debug') logger.debug?.(line);
  else logger.info?.(line);
}
