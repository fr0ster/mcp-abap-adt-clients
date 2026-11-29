# Debugging

This project uses scoped debug flags for integration tests and library code.

## Scopes

- `DEBUG_CONNECTORS=true` - connection logs from `@mcp-abap-adt/connection`.
- `DEBUG_ADT_LIBS=true` - core library logs from `Adt*` objects.
- `DEBUG_ADT_TESTS=true` - integration test workflow logs.
- `DEBUG_ADT_HELPER_TESTS=true` - helper/test utility logs.

## Examples

```bash
DEBUG_CONNECTORS=true npm test
DEBUG_ADT_LIBS=true npm test
DEBUG_ADT_TESTS=true npm test
DEBUG_ADT_HELPER_TESTS=true npm test
```

The lines go to **stderr**, with `AUTH_LOG_LEVEL` setting the level: a test
file's stdout carries node:test's report to the runner, so no test logger
writes there (`helpers/testLogger.ts`). The runner passes a file's stderr
through, so the lines appear in the run's output and in `test-run.log`.

## Logger Usage in Tests

Integration tests typically create three loggers:

- Connection logger (DEBUG_CONNECTORS)
- Library logger (DEBUG_ADT_LIBS)
- Test logger (DEBUG_ADT_TESTS)

```typescript
import { createConnectionLogger, createBuilderLogger, createTestsLogger } from '../../helpers/testLogger';

const connectionLogger = createConnectionLogger();
const libsLogger = createBuilderLogger();
const testsLogger = createTestsLogger();
```

`createBuilderLogger()` is still the helper name used for library logs, but it now targets `Adt*` objects.
