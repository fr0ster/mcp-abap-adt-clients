/**
 * Integration test for DataElement
 * Tests using AdtClient for unified CRUD operations
 *
 * Enable debug logs:
 *  DEBUG_ADT_TESTS=true   - Integration test execution logs
 *  DEBUG_ADT_LIBS=true    - DataElement library logs
 *  DEBUG_CONNECTORS=true   - Connection logs (@mcp-abap-adt/connection)
 *
 * Run: npm test -- --testPathPatterns=dataElement/DataElement
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import { analyseDeletion } from '@mcp-abap-adt/adt-strategies';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import {
  type IDataElementConfig,
  patchDataElementDocument,
} from '../../../../core/dataElement';
import { getDataElement } from '../../../../core/dataElement/read';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import { assertEqual, assertRejects } from '../../../helpers/assertions';
import { BaseTester } from '../../../helpers/BaseTester';
import {
  configuredCase,
  gate,
  gateAll,
  gateStandardObject,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import {
  descriptionOfLength,
  expectDescriptionRefused,
  overTheLimit,
  swbToolTooLong,
} from '../../../helpers/descriptionLimit';
import { contentAt } from '../../../helpers/documentAt';
import { judged } from '../../../helpers/judged';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { patchedDocument } from '../../../helpers/patchedDocument';
import { readRootDescription } from '../../../helpers/rootDescription';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import { TestConfigResolver } from '../../../helpers/TestConfigResolver';
import {
  createConnectionLogger,
  createLibraryLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';
import {
  logTestEnd,
  logTestError,
  logTestStart,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';

const {
  resolvePackageName,
  resolveTransportRequest,
  ensurePackageConfig,
  resolveStandardObject,
  getTimeout,
  getOperationDelay,
  createDependencyDomain,
  extractValidationErrorMessage,
  getEnvironmentConfig,
  ensureSharedDependency,
  getSharedDependenciesConfig,
} = require('../../../helpers/test-helper');

/** The first shared domain: the one a data element is typed by. */
function sharedDomain(): { name: string; datatype: string; length: number } {
  const domains: Array<{ name: string; datatype: string; length: number }> =
    getSharedDependenciesConfig()?.domains ?? [];
  const [first] = domains;
  if (!first) {
    throw new Error('shared_dependencies.domains needs a domain');
  }
  return first;
}

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

// Connection logs use DEBUG_CONNECTORS (from @mcp-abap-adt/connection)
// Library code (DataElement) uses DEBUG_ADT_LIBS

// Connection logs use DEBUG_CONNECTORS (from @mcp-abap-adt/connection)
const connectionLogger: ILogger = createConnectionLogger();

// Library code uses DEBUG_ADT_LIBS
const libraryLogger: ILogger = createLibraryLogger();

// Test execution logs use DEBUG_ADT_TESTS
const testsLogger: ILogger = createTestsLogger();

/** A text the case must name — read from the test configuration, a file. */
function requiredParam(params: Record<string, unknown>, key: string): string {
  const value = params[key];
  if (typeof value !== 'string' || value === '') {
    throw new Error(`params.${key} is not configured for this case`);
  }
  return value;
}

describe('DataElement (using AdtClient)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;
  let hasConfig = false;
  let isCloudSystem = false;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      isCloudSystem = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(
        connection,
        isCloudSystem,
      );
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        libraryLogger,
        systemContext,
      );
      client = resolvedClient;
      hasConfig = true;
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      hasConfig = skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) {
      await releaseTestConnection(connection);
    }
  });

  /**
   * Pre-check: Verify test data element doesn't exist
   * Safety: Skip test if object exists to avoid accidental deletion
   */
  async function ensureDataElementReady(
    dataElementName: string,
  ): Promise<{ success: boolean; reason?: string }> {
    if (!connection) {
      return { success: true };
    }

    // Check if data element exists
    try {
      await getDataElement(connection, dataElementName);
      return {
        success: false,
        reason:
          `⚠️ SAFETY: Data Element ${dataElementName} already exists! ` +
          `Delete manually or use different test name to avoid accidental deletion.`,
      };
    } catch (error: any) {
      // 404 is expected - object doesn't exist, we can proceed
      if (error.response?.status !== 404) {
        return {
          success: false,
          reason: `Cannot verify data element existence: ${error.message}`,
        };
      }
    }

    return { success: true };
  }

  function getTestDefinition() {
    return configuredCase('create_data_element', 'adt_data_element');
  }

  function buildConfig(testCase: any, resolver?: any) {
    const params = testCase?.params || {};
    // Use resolver to get resolved parameters (from test case params or global defaults)
    const packageName =
      resolver?.getPackageName?.() || resolvePackageName(params.package_name);
    if (!packageName) {
      throw new Error('package_name not configured for DataElement test');
    }
    const transportRequest =
      resolver?.getTransportRequest?.() ||
      resolveTransportRequest(params.transport_request);
    return {
      dataElementName: params.data_element_name,
      packageName,
      transportRequest,
      description: params.description,
      dataType: params.data_type,
      length: params.length,
      decimals: params.decimals,
      typeKind: params.type_kind,
    };
  }

  describe('Full workflow', () => {
    let testCase: any = null;
    let dataElementName: string | null = null;
    let domainName: string | null = null;
    let domainCreated: boolean = false;
    let setupError: string | null = null;

    before(async () => {
      setupError = null;
      testCase = null;
      dataElementName = null;
      domainName = null;
      domainCreated = false;

      if (!hasConfig) {
        setupError = 'No SAP configuration';
        return;
      }

      // The gate registered the test, so the case is configured, enabled and
      // available here; a case that is not there is a defect, not a skip.
      const tc = getTestDefinition();
      if (!tc) {
        setupError = missingCaseMessage(
          'create_data_element',
          'adt_data_element',
        );
        return;
      }

      const packageCheck = ensurePackageConfig(
        tc.params,
        'DataElement - full workflow',
      );
      if (!packageCheck.success) {
        setupError = packageCheck.reason || 'Default package is not configured';
        return;
      }

      testCase = tc;
      dataElementName = tc.params.data_element_name;

      // Create domain before test if type_kind is 'domain' and type_name (domain name) is provided
      if (
        tc.params.type_kind === 'domain' &&
        (tc.params.type_name || tc.params.domain_name)
      ) {
        const domainNameToUse = tc.params.type_name || tc.params.domain_name;
        // Use resolver for consistent parameter resolution
        const {
          TestConfigResolver,
        } = require('../../../helpers/TestConfigResolver');
        const domainResolver = new TestConfigResolver({
          testCase: tc,
          isCloud: isCloudSystem,
          logger: testsLogger,
        });
        const packageName = domainResolver.getPackageName();
        if (!packageName) {
          setupError =
            'environment problem: package_name not configured for domain creation';
          testCase = null;
          dataElementName = null;
          return;
        }

        const domainConfig = {
          domainName: domainNameToUse,
          packageName: packageName,
          description: `Test domain for ${dataElementName}`,
          dataType: tc.params.domain_data_type || 'CHAR',
          length: tc.params.domain_length || 10,
          decimals: tc.params.domain_decimals || 0,
          transportRequest: domainResolver.getTransportRequest(),
        };

        // Create domain using AdtClient
        const domainResult = await createDependencyDomain(
          client,
          domainConfig,
          tc,
        );

        if (!domainResult.success) {
          setupError =
            domainResult.reason ||
            `environment problem: Failed to create required dependency domain ${domainNameToUse}`;
          testCase = null;
          dataElementName = null;
          return;
        }

        domainName = domainNameToUse;
        domainCreated = domainResult.created || false;
      }

      // Cleanup before test
      if (dataElementName) {
        const cleanup = await ensureDataElementReady(dataElementName);
        if (!cleanup.success) {
          setupError =
            cleanup.reason || 'Failed to cleanup data element before test';
          testCase = null;
          dataElementName = null;
          domainName = null;
          domainCreated = false;
        }
      }
    });

    after(async () => {
      // Cleanup domain if it was created in beforeEach
      // Check cleanup settings: cleanup_after_test (global) and skip_cleanup (test-specific or global)
      const envConfig = getEnvironmentConfig();
      const cleanupAfterTest = envConfig.cleanup_after_test !== false; // Default: true if not set
      const globalSkipCleanup = envConfig.skip_cleanup === true;
      const skipCleanup =
        testCase?.params?.skip_cleanup !== undefined
          ? testCase.params.skip_cleanup === true
          : globalSkipCleanup;
      const shouldCleanup = cleanupAfterTest && !skipCleanup;

      if (shouldCleanup && domainCreated && domainName) {
        // Use resolver for consistent parameter resolution
        const {
          TestConfigResolver,
        } = require('../../../helpers/TestConfigResolver');
        const cleanupResolver = new TestConfigResolver({
          testCase,
          isCloud: isCloudSystem,
          logger: testsLogger,
        });
        // The domain this suite created and could not remove fails the suite:
        // the next run's create meets it.
        expectResult(
          await client.getDomain().delete(
            {
              domainName: domainName,
              transportRequest: cleanupResolver.getTransportRequest(),
            },
            {
              analyse: judged(analyseDeletion),
              headers: integrationHeadersOf(client.getDomain(), 'delete'),
            },
          ),
          `cleanup domain ${domainName}`,
        );
      } else if (!shouldCleanup && domainCreated && domainName) {
        testsLogger.info?.(
          `⚠️ Cleanup skipped (cleanup_after_test=${cleanupAfterTest}, skip_cleanup=${skipCleanup}) - domain left for analysis:`,
          domainName,
        );
      }
    });

    gate('create_data_element', 'adt_data_element')(
      'should execute full workflow and store all results',
      async () => {
        const definition = getTestDefinition();
        logTestStart(testsLogger, 'DataElement - full workflow', definition);

        if (setupError) {
          throw new Error(
            `Test could not be set up: ${setupError}. Nothing was verified.`,
          );
        }

        if (!testCase || !dataElementName) {
          throw new Error('data_element_name not configured');
        }

        // Create resolver for consistent parameter resolution
        const {
          TestConfigResolver,
        } = require('../../../helpers/TestConfigResolver');
        const resolver = new TestConfigResolver({
          testCase,
          isCloud: isCloudSystem,
          logger: testsLogger,
        });
        const config = buildConfig(testCase, resolver);

        // Create BaseTester instance
        const tester = new BaseTester(
          // getDataElement() declares no IAdtVersionable (no
          // getVersions/getVersionSource); BaseTester's generic type still
          // requires the full interface — cast through it.
          client.getDataElement(),
          'DataElement',
          'create_data_element',
          'adt_data_element',
          testsLogger,
        );

        try {
          // Use BaseTester.flowTest() for standardized CRUD flow
          // Exactly the 60 characters a data element's description holds:
          // stored whole. One more is refused by SAP, asserted after the
          // update.
          const description = descriptionOfLength(
            `${config.description || ''} (updated)`,
            60,
          );
          const typeKind = config.typeKind ?? 'domain';
          const params = testCase.params;
          // The labels the case configures, each at its full length: the
          // caller sets a length, the patch never derives one.
          const labels = {
            shortLabel: params.short_label ?? 'Short',
            shortLength: 10,
            mediumLabel: params.medium_label ?? 'Medium',
            mediumLength: 20,
            longLabel: params.long_label ?? 'Long',
            longLength: 40,
            headingLabel: params.heading_label ?? 'Heading',
            headingLength: 55,
          };
          // SAP's own search help, its parameter and a SET/GET parameter,
          // named by the case: the element only references them. Written after
          // the flow, one reference at a time: cloud activation refuses every
          // use of either — none is released for cloud development (measured)
          // — so each answer is asserted as the system gives it.
          const inputHelp = [
            {
              what: 'search help',
              changes: {
                searchHelp: requiredParam(params, 'search_help'),
                searchHelpParameter: requiredParam(
                  params,
                  'search_help_parameter',
                ),
              },
              stored: ['dtel:searchHelp', 'dtel:searchHelpParameter'],
              cloudRefusal: `The use of Search Help ${requiredParam(params, 'search_help')} is not permitted.`,
            },
            {
              what: 'SET/GET parameter',
              changes: {
                setGetParameter: requiredParam(params, 'set_get_parameter'),
              },
              stored: ['dtel:setGetParameter'],
              cloudRefusal: `The use of PARA ${requiredParam(params, 'set_get_parameter')} is not permitted.`,
            },
          ];
          const typed =
            typeKind === 'domain'
              ? { typeName: String(domainName ?? '').toUpperCase() }
              : {
                  dataType: String(config.dataType ?? 'CHAR').toUpperCase(),
                  length: config.length,
                  decimals: config.decimals,
                };
          await tester.flowTest(config, testCase.params, {
            // The create is a shell — `<dtel:typeKind/>` empty — and the
            // update is what gives it a type; without one activation refuses
            // it: "No domain or data type was defined" (measured).
            updateTakesDocument: (current) => {
              testsLogger.info?.(
                `the read before the update ${readRootDescription(current) === undefined ? 'carries no' : 'carries a'} root description`,
              );
              return patchedDocument(
                patchDataElementDocument(current, {
                  description,
                  typeKind,
                  ...typed,
                  ...labels,
                }),
                'data element update',
              );
            },
            afterUpdate: async (element) => {
              const stored = await element.read();
              assert.equal(readRootDescription(stored), description);
              const at = (name: string) =>
                contentAt(stored, ['dtel:dataElement', name]);
              assert.equal(at('dtel:typeKind'), typeKind);
              if (typed.typeName !== undefined) {
                assert.equal(at('dtel:typeName'), typed.typeName);
              }
              if (typed.dataType !== undefined) {
                assert.equal(at('dtel:dataType'), typed.dataType);
                // SAP's six digits; a fresh element holds 000000 for both.
                assertEqual(
                  [at('dtel:dataTypeLength'), at('dtel:dataTypeDecimals')],
                  [
                    String(typed.length).padStart(6, '0'),
                    String(typed.decimals).padStart(6, '0'),
                  ],
                );
              }
              assertEqual(
                [
                  at('dtel:shortFieldLabel'),
                  at('dtel:shortFieldLength'),
                  at('dtel:mediumFieldLabel'),
                  at('dtel:mediumFieldLength'),
                  at('dtel:longFieldLabel'),
                  at('dtel:longFieldLength'),
                  at('dtel:headingFieldLabel'),
                  at('dtel:headingFieldLength'),
                ],
                [
                  labels.shortLabel,
                  '10',
                  labels.mediumLabel,
                  '20',
                  labels.longLabel,
                  '40',
                  labels.headingLabel,
                  '55',
                ],
              );

              // Over the limit: passed as given, refused by SAP, and the
              // stored description stays.
              expectDescriptionRefused(
                await element.attempt(
                  patchedDocument(
                    patchDataElementDocument(stored, {
                      description: overTheLimit(60),
                    }),
                    'data element description over the limit',
                  ),
                ),
                swbToolTooLong(60),
              );
              assert.equal(
                readRootDescription(await element.read()),
                description,
              );

              // Each reference patched into the document read after the
              // flow, so every write changes its own fields alone.
              for (const step of inputHelp) {
                const withReference = patchedDocument(
                  patchDataElementDocument(stored, step.changes),
                  `data element ${step.what}`,
                );
                if (isCloudSystem) {
                  await assertRejects(
                    element.write(withReference),
                    step.cloudRefusal,
                  );
                  continue;
                }
                await element.write(withReference);
                const written = await element.read();
                assertEqual(
                  step.stored.map((name) =>
                    contentAt(written, ['dtel:dataElement', name]),
                  ),
                  Object.values(step.changes),
                );
              }

              // A packed number with decimals: a fresh element holds 000000.
              await element.write(
                patchedDocument(
                  patchDataElementDocument(stored, {
                    dataType: 'DEC',
                    length: 15,
                    decimals: 2,
                  }),
                  'data element DEC 15,2',
                ),
              );
              let written = await element.read();
              assertEqual(
                [
                  contentAt(written, ['dtel:dataElement', 'dtel:dataType']),
                  contentAt(written, [
                    'dtel:dataElement',
                    'dtel:dataTypeLength',
                  ]),
                  contentAt(written, [
                    'dtel:dataElement',
                    'dtel:dataTypeDecimals',
                  ]),
                ],
                ['DEC', '000015', '000002'],
              );

              // Label lengths other than a fresh element's 10, 20, 40 and 55
              // (SAP's maximums, which the flow writes too), each still
              // holding the case's label.
              await element.write(
                patchedDocument(
                  patchDataElementDocument(stored, {
                    shortLength: 5,
                    mediumLength: 15,
                    longLength: 25,
                    headingLength: 30,
                  }),
                  'data element label lengths',
                ),
              );
              written = await element.read();
              assertEqual(
                [
                  'dtel:shortFieldLength',
                  'dtel:mediumFieldLength',
                  'dtel:longFieldLength',
                  'dtel:headingFieldLength',
                ].map((name) => contentAt(written, ['dtel:dataElement', name])),
                ['05', '15', '25', '30'],
              );

              // Typed by a domain: the shared one, present on every system.
              // SAP stores the domain's own type beside its name (measured).
              const domain = sharedDomain();
              await ensureSharedDependency(
                client,
                'domains',
                domain.name,
                testsLogger,
              );
              await element.write(
                patchedDocument(
                  patchDataElementDocument(stored, {
                    typeKind: 'domain',
                    typeName: domain.name,
                  }),
                  'data element typed by a domain',
                ),
              );
              written = await element.read();
              assertEqual(
                [
                  contentAt(written, ['dtel:dataElement', 'dtel:typeKind']),
                  contentAt(written, ['dtel:dataElement', 'dtel:typeName']),
                  contentAt(written, ['dtel:dataElement', 'dtel:dataType']),
                  contentAt(written, [
                    'dtel:dataElement',
                    'dtel:dataTypeLength',
                  ]),
                ],
                [
                  'domain',
                  domain.name,
                  domain.datatype,
                  String(domain.length).padStart(6, '0'),
                ],
              );
            },
            updateConfig: {
              dataElementName: config.dataElementName,
              packageName: config.packageName!,
              description: config.description || '',
              dataType: config.dataType,
              length: config.length,
              decimals: config.decimals,
              typeKind: config.typeKind,
            },
          });

          logTestSuccess(testsLogger, 'DataElement - full workflow');
        } catch (error: any) {
          logTestError(testsLogger, 'DataElement - full workflow', error);
          throw error;
        } finally {
          logTestEnd(testsLogger, 'DataElement - full workflow');
        }
      },
    );
  });

  describe('Read standard object', () => {
    // Applies where the case does and where a standard data element is set.
    gateAll(
      gate('create_data_element', 'adt_data_element'),
      gateStandardObject('dataElement'),
    )('should read standard SAP data element', async () => {
      // Use TestConfigResolver for consistent parameter resolution
      const resolver = new TestConfigResolver({
        isCloud: isCloudSystem,
        logger: testsLogger,
        handlerName: 'create_data_element',
        testCaseName: 'adt_data_element',
      });

      const standardObject = resolver.getStandardObject('dataElement');

      if (!standardObject) {
        throw new Error(
          `Standard data element not configured for ${isCloudSystem ? 'cloud' : 'on-premise'} environment`,
        );
      }

      const standardDataElementName = standardObject.name;
      logTestStart(testsLogger, 'DataElement - read standard object', {
        name: 'read_standard',
        params: { data_element_name: standardDataElementName },
      });

      try {
        // Create BaseTester instance
        const tester = new BaseTester(
          // getDataElement() declares no IAdtVersionable (no
          // getVersions/getVersionSource); cast through the full interface.
          client.getDataElement(),
          'DataElement',
          'create_data_element',
          'adt_data_element',
          testsLogger,
        );

        // Use BaseTester.readTest() for standardized read operation
        const resultState = await tester.readTest({
          dataElementName: standardDataElementName,
        });

        assert.notEqual(resultState, undefined);
        assert.notEqual(resultState, undefined);
        // DataElement read returns data element config - check if dataElementName is present
        const dataElementConfig = resultState;
        if (
          dataElementConfig &&
          typeof dataElementConfig === 'object' &&
          'dataElementName' in dataElementConfig
        ) {
          assert.equal(
            (dataElementConfig as any).dataElementName,
            standardDataElementName,
          );
        }

        logTestSuccess(testsLogger, 'DataElement - read standard object');
      } catch (error) {
        logTestError(testsLogger, 'DataElement - read standard object', error);
        throw error;
      } finally {
        logTestEnd(testsLogger, 'DataElement - read standard object');
      }
    });
  });
});
