/**
 * What the package actually hands out from its root.
 *
 * This exists because a claim in the CHANGELOG once outran the code:
 * `parseSearchResults` (a reading, since moved out of this library
 * as `readSearchHits`) was described as exported while the symbol never reached
 * the public barrel. It had `export` in
 * its own module, the module was not re-exported, and nothing noticed — a
 * deep import into `dist/core/shared/search` was the only way in, which is not
 * an API, it is a consumer reaching past the package boundary.
 *
 * So this imports from the package ENTRY POINT, the way a consumer does. A
 * `src/`-relative import would still pass with the barrel unwired and prove
 * nothing.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import * as rootExports from '../../index';
import { AdtSAPError } from '../../index';
import {
  assertEqual,
  assertInstanceOf,
  assertNotContains,
} from '../helpers/assertions';
import { sourceDirOf } from '../helpers/packagePaths';

describe('public API surface', () => {
  it('hands out AdtSAPError from the package root', () => {
    // Every client throws this. A consumer who cannot import it cannot tell a
    // refusal from any other failure, and `.document` — the answer SAP actually
    // sent — is unreachable. It shipped that way in the first draft: the class
    // had `export`, the changelog named it, the tests asserted on it, and
    // nothing outside this package could see it.
    assert.equal(typeof AdtSAPError, 'function');
  });

  it('is the class the clients throw, with its fields intact', () => {
    const raised = new AdtSAPError(
      'SAP refused the request: locked',
      '<exc:exception/>',
      'ExceptionResourceNotFound',
      'com.sap.adt',
    );

    // `instanceof` across the entry point is the check that matters: a second
    // copy reachable by a deep import would satisfy `typeof` and fail every
    // consumer's `catch`.
    assertInstanceOf(raised, Error);
    assert.equal(raised.name, 'AdtSAPError');
    assert.equal(raised.document, '<exc:exception/>');
    assert.equal(raised.adtType, 'ExceptionResourceNotFound');
    assert.equal(raised.namespace, 'com.sap.adt');
  });
});

/**
 * The runtime surface, pinned exactly.
 *
 * Two guards, and neither guesses. The first is this manifest: every value the
 * package hands out, listed. A new export or a lost one fails here and has to
 * be acknowledged by editing the list, which is the point — the surface is a
 * decision, not a side effect.
 *
 * The second holds the README to it. An earlier version of that check tried to
 * recognise claims by their shape in prose, and kept missing some: a list
 * wrapped onto a second line, two helpers separated by a slash, a whole section
 * it was never pointed at. Heuristics over prose are not a guard, they are an
 * illusion of one. The README now marks its claim lists explicitly and the test
 * reads only what is marked.
 */
const RUNTIME_EXPORTS = [
  'AbapDebugger',
  'abapDebuggerDocuments',
  'abapGitDocuments',
  'abapGitFactsDefaults',
  'AbapUnitTestRunner',
  'abapUnitTestRunnerDocuments',
  'ACCESS_CONTROL',
  'ADOBE_FORM',
  'accessControlDocuments',
  'adobeFormDocuments',
  'AdtAbapGitClient',
  'AdtAccessControl',
  'AdtAdobeForm',
  'AdtAppendStructure',
  'AdtAtc',
  'AdtAuthorizationField',
  'AdtBatchConnection',
  'AdtBehaviorDefinition',
  'AdtBehaviorImplementation',
  'AdtCheckVariant',
  'AdtClass',
  'AdtClient',
  'AdtClientCloud',
  'AdtClientOnPrem',
  'AdtClientsWS',
  'AdtContentTypesBase',
  'AdtContentTypesModern',
  'AdtDataElement',
  'AdtDdicTableType',
  'AdtDdl',
  'AdtDomain',
  'AdtEnhancement',
  'AdtExecutor',
  'AdtFeatureToggle',
  'AdtFunctionGroup',
  'AdtFunctionInclude',
  'AdtFunctionModule',
  'AdtInclude',
  'AdtInterface',
  'AdtLocalDefinitions',
  'AdtLocalMacros',
  'AdtLocalTestClass',
  'AdtLocalTypes',
  'AdtMessageClass',
  'AdtMessageClassMessage',
  'AdtMetadataExtension',
  'AdtPackage',
  'AdtParseError',
  'AdtProgram',
  'AdtRequest',
  'AdtRuntimeClient',
  'AdtSAPError',
  'AdtScalarFunction',
  'AdtScalarFunctionImplementation',
  'AdtServiceBinding',
  'AdtServiceDefinition',
  'AdtStructure',
  'AdtTable',
  'AdtTableSettings',
  'AdtTextElements',
  'AdtTransformation',
  'AdtTypeGroup',
  'AdtUtils',
  'AmdpDebugger',
  'amdpDebuggerDocuments',
  'answering',
  'appendStructureDocuments',
  'APPLICATION_JOB_CATALOG',
  'APPLICATION_JOB_TEMPLATE',
  'APPLICATION_LOG',
  'ApplicationJobCatalog',
  'applicationJobDocuments',
  'ApplicationJobTemplate',
  'ApplicationLog',
  'applicationLogDocuments',
  'AtcCheckCatalogue',
  'atcCheckCatalogueDocuments',
  'atcDocuments',
  'AtcLog',
  'atcLogDocuments',
  'AUTHORIZATION_FIELD',
  'authorizationFieldDocuments',
  'BEHAVIOR_DEFINITION',
  'behaviorDefinitionDocuments',
  'buildDumpIdPrefix',
  'buildObjectUri',
  'buildRuntimeDumpsUserQuery',
  'changeTransportTaskType',
  'CHECK_VARIANT',
  'checkVariantDocuments',
  'CLASS',
  'classDocuments',
  'ClassExecutor',
  'classExecutorDocuments',
  'ClassTestRunner',
  'classTestRunnerDocuments',
  'containersOf',
  'createAdtClient',
  'createAdtExecutor',
  'CrossTrace',
  'crossTraceDocuments',
  'CT_INCLUDE',
  'DATA_ELEMENT',
  'dataElementDocuments',
  'DdicActivation',
  'ddicActivationDocuments',
  'DDL_SOURCE',
  'ddlDocuments',
  'DOMAIN',
  'domainDocuments',
  'ENHANCEMENT',
  'enhancementDocuments',
  'extractSupportedAccept',
  'extractSupportedContentType',
  'failed',
  'FEATURE_TOGGLE',
  'featureToggleDocuments',
  'feedDocuments',
  'FeedRepository',
  'fetchDiscoveryEndpoints',
  'FUNCTION_GROUP',
  'FUNCTION_MODULE',
  'functionGroupDocuments',
  'FunctionGroupTestRunner',
  'functionGroupTestRunnerDocuments',
  'functionIncludeDocuments',
  'functionModuleDocuments',
  'FunctionModuleTestRunner',
  'functionModuleTestRunnerDocuments',
  'GatewayErrorLog',
  'gatewayErrorLogDocuments',
  'getSystemInformation',
  'includeDocuments',
  'INTERFACE',
  'interfaceDocuments',
  'KEYWORD_DOCUMENTATION',
  'KeywordDocumentation',
  'keywordDocumentationDocuments',
  'isEndpointInDiscovery',
  'isModernAdtSystem',
  'mainSourceFor',
  'MemorySnapshots',
  'memorySnapshotsDocuments',
  'MESSAGE_CLASS',
  'messageClassDocuments',
  'messageDocuments',
  'METADATA_EXTENSION',
  'metadataExtensionDocuments',
  'nothing',
  'nothingIsARefusal',
  'PACKAGE',
  'packageDocuments',
  'patchDataElementDocument',
  'patchDomainDocument',
  'patchFunctionGroupDocument',
  'patchMessageClassDocument',
  'patchPackageDocument',
  'patchTableSettings',
  'patchTableTypeDocument',
  'Profiler',
  'profilerDocuments',
  'PROGRAM',
  'PROGRAM_INCLUDE',
  'programDocuments',
  'ProgramExecutor',
  'programExecutorDocuments',
  'ProgramTestRunner',
  'programTestRunnerDocuments',
  'rawDocument',
  'readListenerConflict',
  'requestHeaders',
  'resolveBindingVariant',
  'resolveContentTypes',
  'RuntimeDumps',
  'runtimeDumpsDocuments',
  'SCALAR_FUNCTION',
  'SCALAR_FUNCTION_IMPLEMENTATION',
  'scalarFunctionDocuments',
  'scalarFunctionImplementationDocuments',
  'SERVICE_BINDING',
  'SERVICE_DEFINITION',
  'serviceDefinitionDocuments',
  'serviceDocuments',
  'St05Trace',
  'st05TraceDocuments',
  'startClassUnitTestRunSync',
  'startUnitTestRunSync',
  'STRUCTURE',
  'structureDocuments',
  'SystemMessages',
  'systemMessagesDocuments',
  'selectionTextsBody',
  'TABLE',
  'TABLE_SETTINGS',
  'TABLE_TYPE',
  'TEXT_ELEMENTS',
  'tableDocuments',
  'tableSettingsDocuments',
  'TEXT_ELEMENTS_MEDIA_TYPES',
  'textElementsActivationReferences',
  'textElementsBody',
  'textElementsDocuments',
  'textHeadingsBody',
  'textSymbolsBody',
  'tableTypeDocuments',
  'traceSchedulingDocuments',
  'TRANSFORMATION',
  'transformationDocuments',
  'TYPE_GROUP',
  'typeGroupDocuments',
  'TRANSPORT_REQUEST',
  'transportDocuments',
  'utilDocuments',
  'versionsUri',
  'wireItself',
  'withCallTimeout',
  'writeQuery',
];

describe('runtime export surface', () => {
  const actual = Object.keys(rootExports).sort();

  it('is exactly the manifest', () => {
    assertEqual(actual, [...RUNTIME_EXPORTS].sort());
  });

  it('does not hand out SERVICE_BINDING_VARIANT_MAP', () => {
    // Removed in 9.0.0: it is defined in @mcp-abap-adt/interfaces.
    assertNotContains(actual, 'SERVICE_BINDING_VARIANT_MAP');
  });
});

describe('README export claims', () => {
  const readme = readFileSync(
    resolve(sourceDirOf(__dirname), '../../../README.md'),
    'utf8',
  );
  const runtime = new Set(Object.keys(rootExports));

  /** Every backticked name inside a `surface:begin`/`surface:end` fence. */
  function claimedNames(): string[] {
    const names = new Set<string>();
    const fences = readme.matchAll(
      /<!--\s*surface:begin\s*-->([\s\S]*?)<!--\s*surface:end\s*-->/g,
    );
    let count = 0;
    for (const fence of fences) {
      count += 1;
      for (const m of fence[1].matchAll(
        /`([A-Za-z_][A-Za-z0-9_]*)(?:\([^`]*\))?`/g,
      )) {
        // An interface is `I` + capital by convention; the rest are values.
        if (!/^I[A-Z]/.test(m[1])) names.add(m[1]);
      }
    }
    if (count === 0) throw new Error('README has no surface fences to check');
    return [...names];
  }

  it('names only values the package exports', () => {
    const unexported = claimedNames().filter((n) => !runtime.has(n));

    assertEqual(unexported, []);
  });
});
