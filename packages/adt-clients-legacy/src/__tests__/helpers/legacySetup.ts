/**
 * The setup of every test file of this package, loaded by the runner's
 * preload (`tools/run-tests.mjs`) in each file's process: what the legacy
 * classes bring to the root harness, before any test module loads.
 *
 * - `legacyRegistrations` registers the header pairs and the refusals of the
 *   legacy classes. Without it `integrationHeadersOf` answers a legacy
 *   handler with the root class's pair — `AdtFunctionIncludeLegacy.create`
 *   would send the modern v2 pair 7.40 refuses — so no file may forget it,
 *   and none has to: it is loaded here, once per file.
 * - `legacyTestConfig` adds the legacy sections and overlay keys to the
 *   configuration every suite reads.
 */
import './legacyRegistrations';
import './legacyTestConfig';
