import { sapIsConfigured } from './sapConfigured';
import { TestConfigResolver } from './TestConfigResolver';
import { it as runnerIt } from './testRunner';

const { loadTestConfig, loadTestEnv, isTestConfigTemplate } =
  require('./test-helper');

export { isTestConfigTemplate };

export const MISSING_TEST_CONFIG =
  'test-config.overlay.yaml missing — run `npm run test:init -- onprem` (or `cloud`) and fill it in';

export function missingCaseMessage(
  handlerName: string,
  testCaseName: string,
): string {
  return `case ${handlerName}/${testCaseName} not in test-config.yaml`;
}

type ConfigLoader = () => any;

/** Named-case lookup without test-helper's implicit environment filtering. */
export function configuredCase(
  handlerName: string,
  testCaseName: string,
  loadConfig: ConfigLoader = loadTestConfig,
): any {
  const config = loadConfig();
  return config?.[handlerName]?.test_cases?.find(
    (testCase: { name: string }) => testCase.name === testCaseName,
  );
}

/**
 * How a test is registered: the runner's `it`, or `it.skip` (`./testRunner`:
 * Jest's globals in a Jest file, node:test's otherwise). Typed as the call
 * both runners take: a name, the body and, for Jest's live suites, a timeout
 * (node:test ignores a third argument that is not its body).
 */
export type Registrar = {
  // Declared as a method, whose parameters TypeScript compares both ways:
  // Jest's `it` and node:test's take bodies of their own callback types.
  register(
    name: string,
    fn?: (...args: never[]) => unknown,
    timeout?: number,
  ): unknown;
}['register'];

// The runner's own registration functions, held as the Registrar both
// runners' are: testRunner picks Jest's globals or node:test's at load time,
// and the two type their bodies differently (transitional, plan Task 10).
const it = runnerIt as unknown as Registrar & { skip: Registrar };

/**
 * How a test is registered when the configuration itself is defective (broken,
 * a template, a case or section missing): it runs, so the setup can fail with
 * the reason. It is `it` under another name so that `gateAll` can tell it from
 * an applicable case, and no applicability predicate can turn it into a skip.
 */
export const configurationDefect: Registrar = Object.assign(
  (...args: Parameters<Registrar>) => (it as unknown as Registrar)(...args),
  it,
);

type GateDependencies = {
  loadEnv?: () => void;
  sapConfigured?: () => boolean;
  templateInUse?: () => boolean;
};

type Preflight =
  | { register: Registrar }
  | { register?: undefined; config: any; environment: any };

/**
 * What every registration decides first, before it looks at a case or an
 * object: a machine with no SAP skips, a broken configuration registers
 * normally so the setup failure surfaces.
 */
function preflight(
  loadConfig: ConfigLoader,
  dependencies: GateDependencies,
): Preflight {
  // Reuse the helper loader in this Jest context; globalSetup is separate.
  (dependencies.loadEnv ?? loadTestEnv)();
  if (!(dependencies.sapConfigured ?? sapIsConfigured)())
    return { register: it.skip };

  let config: ReturnType<ConfigLoader>;
  try {
    config = loadConfig();
    if ((dependencies.templateInUse ?? isTestConfigTemplate)())
      return { register: configurationDefect };
  } catch {
    // Broken configuration must still reach the normal setup failure path.
    return { register: configurationDefect };
  }
  const environment = config?.environment;
  if (!['onprem', 'cloud'].includes(environment?.system))
    return { register: configurationDefect };
  return { config, environment };
}

/**
 * Decide applicability before Jest starts the test body.
 *
 * | Configuration | Registration |
 * | --- | --- |
 * | No SAP system configured | it.skip |
 * | Template in use (no overlay) | it (configuration defect) |
 * | Loader throws, or system is missing/invalid | it (normal failure path) |
 * | Case or handler section is absent | it (configuration defect) |
 * | Case exists with enabled !== true | it.skip |
 * | Enabled case unavailable per isTestAvailable | it.skip |
 * | Enabled, available case | it |
 *
 * Availability follows TestConfigResolver, including unrestricted absent,
 * non-array, or empty available_in values.
 */
export function gate(
  handlerName: string,
  testCaseName: string,
  loadConfig: ConfigLoader = loadTestConfig,
  dependencies: GateDependencies = {},
): Registrar {
  const decided = preflight(loadConfig, dependencies);
  if (decided.register) return decided.register;
  const { config, environment } = decided;

  // Match TestConfigResolver's named lookup and strict enabled semantics;
  // getTestCaseDefinition cannot be used because it filters via getEnvironmentType.
  const testCase = configuredCase(handlerName, testCaseName, () => config);
  if (!testCase) return configurationDefect;
  return testCase.enabled === true &&
    TestConfigResolver.isTestAvailable(testCase, environment.system === 'cloud')
    ? it
    : it.skip;
}

/**
 * Decide applicability of a test that names no case of its own: it applies
 * where `applies` says so for the configured system.
 *
 * | Configuration | Registration |
 * | --- | --- |
 * | No SAP configured | it.skip |
 * | Template, loader throws, or system is missing/invalid | it |
 * | `applies` answers false | it.skip |
 * | `applies` answers true, or throws | it |
 */
export function gateOn(
  applies: (system: { isCloud: boolean }) => boolean,
  loadConfig: ConfigLoader = loadTestConfig,
  dependencies: GateDependencies = {},
): Registrar {
  const decided = preflight(loadConfig, dependencies);
  if (decided.register) return decided.register;
  const { environment } = decided;
  try {
    return applies({ isCloud: environment.system === 'cloud' }) ? it : it.skip;
  } catch {
    // A configuration that cannot be read must fail the test, not skip it.
    return configurationDefect;
  }
}

/**
 * Decide applicability of a read-standard-object case, which names no case of
 * its own: it applies where the configuration holds a standard object of that
 * type for the system (`standard_objects`, cloud or on-premise).
 */
export function gateStandardObject(
  objectType: string,
  loadConfig: ConfigLoader = loadTestConfig,
  dependencies: GateDependencies & {
    standardObject?: (objectType: string, isCloud: boolean) => unknown;
  } = {},
): Registrar {
  const standardObject =
    dependencies.standardObject ??
    ((type, isCloud) =>
      new TestConfigResolver({ isCloud }).getStandardObject(type));
  return gateOn(
    ({ isCloud }) => !!standardObject(objectType, isCloud),
    loadConfig,
    dependencies,
  );
}

/**
 * A test that needs every one of its gates: it.skip as soon as one skips,
 * except that a configuration defect in any gate wins over every skip, so a
 * deleted or misspelled case fails instead of removing the coverage.
 */
export function gateAll(...gates: Registrar[]): Registrar {
  if (gates.includes(configurationDefect)) return configurationDefect;
  return gates.every((registered) => registered === it) ? it : it.skip;
}
