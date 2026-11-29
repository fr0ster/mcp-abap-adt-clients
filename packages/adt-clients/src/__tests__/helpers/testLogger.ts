/**
 * Test logging helper - creates the test loggers (StderrLogger, below)
 *
 * Synchronous, and on stderr only: stdout carries the runner's report
 * PinoLogger is for consumers/servers (asynchronous, may delay output in tests)
 *
 * Environment variables:
 *   AUTH_LOG_LEVEL=error|warn|info|debug  - Controls log level (default: info)
 *   DEBUG_CONNECTORS=true                  - Enable connection logging
 *   DEBUG_ADT_LIBS=true                    - Enable library code logging
 *   DEBUG_ADT_TESTS=true                   - Enable test execution logging
 */

import { type ILogger, LogLevel } from '@mcp-abap-adt/interfaces-utils';
// Import only what we need to avoid side effects from pinoLogger initialization
// When importing from '@mcp-abap-adt/logger', it executes: export const pinoLogger = new PinoLogger()
// This causes an error if 'pino' is not installed, even though we don't use pinoLogger
// Solution: Import classes and functions directly from dist files to avoid side effects
import { getLogLevel } from '@mcp-abap-adt/logger/dist/types';

/**
 * The test loggers' one implementation: DefaultLogger's levels and words
 * (`AUTH_LOG_LEVEL`, `[INFO] ℹ️ …`), every line on stderr. A test file's
 * stdout carries node:test's report to the runner, and on Node 22 a line
 * written there breaks it (measured: "Unable to deserialize cloned data"), so
 * no logger a test uses writes to stdout — DefaultLogger sends info and debug
 * there.
 */
class StderrLogger implements ILogger {
  constructor(private readonly level: LogLevel) {}

  private write(
    at: LogLevel,
    tag: string,
    icon: string,
    message: string,
    meta?: unknown,
  ): void {
    if (this.level < at) return;
    process.stderr.write(`[${tag}] ${icon} ${message}\n`);
    if (meta) process.stderr.write(`${JSON.stringify(meta)}\n`);
  }

  info(message: string, meta?: unknown): void {
    this.write(LogLevel.INFO, 'INFO', 'ℹ️', message, meta);
  }

  debug(message: string, meta?: unknown): void {
    this.write(LogLevel.DEBUG, 'DEBUG', '🐛', message, meta);
  }

  warn(message: string, meta?: unknown): void {
    this.write(LogLevel.WARN, 'WARN', '⚠️', message, meta);
  }

  error(message: string, meta?: unknown): void {
    this.write(LogLevel.ERROR, 'ERROR', '💥', message, meta);
  }
}

/**
 * Debug scope for granular control over logging
 */
export type DebugScope = 'connectors' | 'libs' | 'helpers' | 'tests' | 'none';

/**
 * Check if debug is enabled for a specific scope
 */
export function isDebugEnabled(scope: DebugScope): boolean {
  switch (scope) {
    case 'connectors':
      return process.env.DEBUG_CONNECTORS === 'true';
    case 'libs':
      return process.env.DEBUG_ADT_LIBS === 'true';
    case 'helpers':
      return process.env.DEBUG_ADT_HELPER_TESTS === 'true';
    case 'tests':
      return process.env.DEBUG_ADT_TESTS === 'true';
    case 'none':
      return false;
  }
}

/**
 * Get current log level (for debugging)
 * Uses getLogLevel from @mcp-abap-adt/logger which respects AUTH_LOG_LEVEL
 */
export function getCurrentLogLevel(): LogLevel {
  return getLogLevel();
}

/**
 * Create a connection logger for @mcp-abap-adt/connection package
 * Uses DEBUG_CONNECTORS flag
 * Returns a StderrLogger (DefaultLogger's levels and words, on stderr)
 * Note: ILogger from @mcp-abap-adt/interfaces doesn't have csrfToken, but connection package extends it
 */
export function createConnectionLogger(): ILogger {
  const enabled = isDebugEnabled('connectors');
  if (!enabled) {
    return emptyLogger;
  }
  // Logger respects AUTH_LOG_LEVEL (error, warn, info, debug) from environment
  return new StderrLogger(getLogLevel());
}

/**
 * Create a library logger for ADT client code
 * Uses DEBUG_ADT_LIBS flag
 * Returns a StderrLogger (DefaultLogger's levels and words, on stderr)
 * Logger respects AUTH_LOG_LEVEL environment variable for log level control
 */
export function createLibraryLogger(): ILogger {
  const enabled = isDebugEnabled('libs');
  if (!enabled) {
    return emptyLogger;
  }
  // Logger respects AUTH_LOG_LEVEL (error, warn, info, debug) from environment
  return new StderrLogger(getLogLevel());
}

/**
 * Create a builder logger for ADT builder/library code
 * Uses DEBUG_ADT_LIBS flag
 * Returns a StderrLogger (DefaultLogger's levels and words, on stderr)
 * Logger respects AUTH_LOG_LEVEL environment variable for log level control
 */
export function createBuilderLogger(): ILogger {
  return createLibraryLogger();
}

/**
 * Create a test logger for integration tests
 * Uses DEBUG_ADT_TESTS flag
 * Returns a StderrLogger (DefaultLogger's levels and words, on stderr)
 * Logger respects AUTH_LOG_LEVEL environment variable for log level control
 */
export function createTestsLogger(): ILogger {
  const enabled = isDebugEnabled('tests');
  if (!enabled) {
    return emptyLogger;
  }
  // Logger respects AUTH_LOG_LEVEL (error, warn, info, debug) from environment
  return new StderrLogger(getLogLevel());
}

/**
 * Empty logger that does nothing (for production use or when logging is disabled)
 * Implements ILogger interface with all required methods
 */
export const emptyLogger: ILogger = {
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
};

/**
 * A logger that speaks whatever the DEBUG_* flags say.
 *
 * For the few events that are not diagnostics but facts about the run itself —
 * the session being swapped out from under it, say. Those must not depend on
 * someone having thought to switch logging on beforehand: the failure they
 * explain lands on an innocent test, and without the line it reads as that test
 * being broken. Every other logger here answers `emptyLogger` by default, which
 * is right for tracing and wrong for this.
 *
 * Its threshold is fixed at info, so `AUTH_LOG_LEVEL` quiets nothing it says: a
 * check a run did not make is said at `warn` or `error` too. Debug lines stay
 * off.
 *
 * Use it sparingly. If a message is only interesting while debugging, it is not
 * this.
 */
export function createRunIntegrityLogger(): ILogger {
  return new StderrLogger(LogLevel.INFO);
}

/**
 * Safely log error without exposing credentials from AxiosError.config/request
 * Only logs status, statusText, and response data (limited to 500 chars)
 */
export function logErrorSafely(
  logger: ILogger | undefined,
  operation: string,
  error: any,
): void {
  if (error?.response) {
    const status = error.response.status;
    const statusText = error.response.statusText;
    const data =
      typeof error.response.data === 'string'
        ? error.response.data.substring(0, 500)
        : JSON.stringify(error.response.data).substring(0, 500);
    logger?.error(`${operation} failed: HTTP ${status} ${statusText}`, {
      status,
      statusText,
      data,
    });
  } else {
    logger?.error(
      `${operation} failed:`,
      error instanceof Error ? error.message : String(error),
    );
  }
}
