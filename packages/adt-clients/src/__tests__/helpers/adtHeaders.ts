/**
 * The `Accept` / `Content-Type` pair a test passes to a member that takes
 * `options.headers` (interfaces-adt 19.0.0, adt-clients 36.0.0).
 *
 * Since 36.0.0 those members send the caller's pair and choose none of their
 * own, so a test has to say what goes on the wire. These are the pairs the
 * implementations sent before 36.0.0 (recorded from 35.0.0 against a stub
 * connection), so a live run asks SAP exactly what it asked before. Where a
 * request carried only one of the two headers, or neither, the missing value
 * is completed here — marked below. Measured on an on-premise system
 * (2026-10-18): every completed pair was accepted (2xx), except the feature
 * toggle's `update`, which that system cannot reach (it refuses to create a
 * toggle, 403). One pair 35.0.0 sent is corrected — marked below: SAP refuses
 * it (36.0.2).
 *
 * Before 36.0.0 a few members read the client's `contentTypes` provider
 * (a client may set `AdtContentTypesBase`); `headersOf` does the same, so a
 * run on such a client keeps its v1 types and its non-Unicode `text/plain`.
 *
 * The harness knows the pairs of the handler classes of this package. A
 * handler class from elsewhere (a subclass for another system) brings its own
 * through two seams: {@link registerHeaderPairs} for the pairs it sends, and
 * {@link registerRefusedMembers} / {@link registerRefusingHandler} for the
 * members that answer a refusal and send no request.
 */

import type {
  EnhancementType,
  IAdtContentTypes,
  IAdtHeaders,
} from '@mcp-abap-adt/interfaces-adt';
import { ENHANCEMENT_CONTENT_TYPES } from '../../constants/contentTypes';

/** A pair for a unit test that only needs the call to compile and run. */
export const TEST_HEADERS: IAdtHeaders = {
  accept: 'application/x-test-accept',
  contentType: 'application/x-test-content-type',
};

/** Keyed `<implementing class>.<member>`. */
const SENT_BEFORE_36: Record<string, IAdtHeaders> = {
  // The pair every per-object runner's runSync sends on /abapunit/testruns.
  'AbapUnitTestRunner.runSync': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AbapDebugger.getChildVariables': {
    accept:
      'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.debugger.ChildVariables',
    contentType:
      'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.debugger.ChildVariables',
  },
  'AbapDebugger.getVariables': {
    accept:
      'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.debugger.Variables',
    contentType:
      'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.debugger.Variables',
  },
  'AbapDebugger.setBreakpoints': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AbapDebugger.setDebuggerSettings': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AbapDebugger.syncBreakpoints': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtAbapGitClient.checkExternalRepo': {
    accept: 'application/abapgit.adt.repo.info.ext.response.v2+xml',
    contentType: 'application/abapgit.adt.repo.info.ext.request.v2+xml',
  },
  'AdtAbapGitClient.link': {
    accept: 'application/abapgit.adt.repo.v3+xml',
    contentType: 'application/abapgit.adt.repo.v3+xml',
  },
  'AdtAbapGitClient.pull': {
    accept: 'application/abapgit.adt.repo.v3+xml',
    contentType: 'application/abapgit.adt.repo.v3+xml',
  },
  // Not in 35.0.0: the Adobe form's pairs, as measured on S/4HANA 2025
  // (2026-12-24, one $TMP form created and deleted).
  'AdtAdobeForm.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.core.objectreferences.v1+xml',
  },
  'AdtAdobeForm.create': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtAdobeForm.delete': {
    accept: '*/*',
    contentType: 'application/xml',
  },
  'AdtAdobeForm.readLayout': {
    accept: 'application/vnd.sap.adt.serverdriven.actions.simple.result.v1+xml',
    contentType:
      'application/vnd.sap.adt.serverdriven.actions.simple.input.v1+xml',
  },
  'AdtAdobeForm.updateLayout': {
    accept: 'application/vnd.sap.adt.serverdriven.actions.simple.result.v1+xml',
    contentType:
      'application/vnd.sap.adt.serverdriven.actions.simple.input.v1+xml',
  },
  'AdtAdobeForm.readSchema': {
    accept: 'application/vnd.sap.adt.serverdriven.actions.simple.result.v1+xml',
    contentType:
      'application/vnd.sap.adt.serverdriven.actions.simple.input.v1+xml',
  },
  'AdtAdobeForm.update': {
    accept: 'application/json',
    contentType: 'application/json; charset=utf-8',
  },
  'AdtAdobeForm.updateMetadata': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  // Not in 35.0.0: the check variant's pairs, as measured on SAP_BASIS 816
  // (2026-12-29, one $TMP variant created and deleted).
  'AdtCheckVariant.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtCheckVariant.create': {
    accept: 'application/vnd.sap.adt.chkvv4+xml',
    contentType: 'application/vnd.sap.adt.chkvv4+xml',
  },
  'AdtCheckVariant.delete': {
    accept: 'application/vnd.sap.adt.chkvv4+xml',
    contentType: 'application/vnd.sap.adt.chkvv4+xml',
  },
  'AdtCheckVariant.updateMetadata': {
    accept: 'application/vnd.sap.adt.chkvv4+xml',
    contentType: 'application/vnd.sap.adt.chkvv4+xml',
  },
  'AdtAccessControl.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtAccessControl.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtAccessControl.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtAccessControl.create': {
    accept: 'application/vnd.sap.adt.dclSource+xml',
    contentType: 'application/vnd.sap.adt.dclSource+xml',
  },
  'AdtAccessControl.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtAccessControl.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtAccessControl.updateMetadata': {
    accept: 'application/vnd.sap.adt.dclSource+xml',
    contentType: 'application/vnd.sap.adt.dclSource+xml; charset=utf-8',
  },
  'AdtAppendStructure.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtAppendStructure.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtAppendStructure.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtAppendStructure.create': {
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.structures.v2+xml',
    contentType: 'application/vnd.sap.adt.structures.v2+xml',
  },
  'AdtAppendStructure.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtAppendStructure.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtAuthorizationField.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtAuthorizationField.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtAuthorizationField.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtAuthorizationField.create': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtAuthorizationField.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtAuthorizationField.updateMetadata': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtBehaviorDefinition.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtBehaviorDefinition.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtBehaviorDefinition.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtBehaviorDefinition.create': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtBehaviorDefinition.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtBehaviorDefinition.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtBehaviorDefinition.updateMetadata': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml; charset=utf-8',
  },
  'AdtBehaviorImplementation.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtBehaviorImplementation.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtBehaviorImplementation.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtBehaviorImplementation.create': {
    accept: 'application/vnd.sap.adt.oo.classes.v4+xml',
    contentType: 'application/vnd.sap.adt.oo.classes.v4+xml',
  },
  'AdtBehaviorImplementation.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtBehaviorImplementation.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtClass.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtClass.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtClass.create': {
    accept: 'application/vnd.sap.adt.oo.classes.v4+xml',
    contentType: 'application/vnd.sap.adt.oo.classes.v4+xml',
  },
  'AdtClass.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtClass.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtClass.updateMetadata': {
    accept: 'application/vnd.sap.adt.oo.classes.v4+xml',
    contentType: 'application/vnd.sap.adt.oo.classes.v4+xml; charset=utf-8',
  },
  'AdtClassMemberBase.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtDataElement.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtDataElement.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtDataElement.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtDataElement.create': {
    accept:
      'application/vnd.sap.adt.dataelements.v1+xml, application/vnd.sap.adt.dataelements.v2+xml',
    contentType: 'application/vnd.sap.adt.dataelements.v2+xml',
  },
  'AdtDataElement.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtDataElement.updateMetadata': {
    accept:
      'application/vnd.sap.adt.dataelements.v1+xml, application/vnd.sap.adt.dataelements.v2+xml',
    contentType: 'application/vnd.sap.adt.dataelements.v2+xml; charset=utf-8',
  },
  'AdtDdicTableType.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtDdicTableType.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtDdicTableType.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtDdicTableType.create': {
    accept: 'application/vnd.sap.adt.tabletype.v1+xml',
    contentType: 'application/vnd.sap.adt.tabletype.v1+xml',
  },
  'AdtDdicTableType.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtDdicTableType.updateMetadata': {
    accept: 'application/vnd.sap.adt.tabletype.v1+xml',
    contentType: 'application/vnd.sap.adt.tabletype.v1+xml',
  },
  'AdtDdl.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtDdl.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtDdl.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtDdl.create': {
    accept:
      'application/vnd.sap.adt.ddlSource.v2+xml, application/vnd.sap.adt.ddlSource+xml',
    contentType: 'application/vnd.sap.adt.ddlSource+xml',
  },
  'AdtDdl.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtDdl.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtDdl.updateMetadata': {
    accept: 'application/vnd.sap.adt.ddlSource+xml',
    contentType: 'application/vnd.sap.adt.ddlSource+xml; charset=utf-8',
  },
  'AdtDomain.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtDomain.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtDomain.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtDomain.create': {
    accept:
      'application/vnd.sap.adt.domains.v2+xml, application/vnd.sap.adt.domains.v1+xml',
    contentType: 'application/vnd.sap.adt.domains.v2+xml',
  },
  'AdtDomain.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtDomain.updateMetadata': {
    accept:
      'application/vnd.sap.adt.domains.v2+xml, application/vnd.sap.adt.domains.v1+xml',
    contentType: 'application/vnd.sap.adt.domains.v2+xml; charset=utf-8',
  },
  'AdtEnhancement.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  // corrected for 36.0.2: 35.0.0 sent application/vnd.sap.adt.checkrun.v1+xml
  // for both, which SAP refuses (415); this is every other check's pair
  'AdtEnhancement.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtEnhancement.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtEnhancement.create': {
    accept: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
    contentType: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
  },
  'AdtEnhancement.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtEnhancement.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtEnhancement.updateMetadata': {
    accept: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
    contentType: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
  },
  'AdtFeatureToggle.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtFeatureToggle.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtFeatureToggle.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtFeatureToggle.checkState': {
    accept: 'application/vnd.sap.adt.toggle.check.result.v1+asjson',
    contentType: 'application/vnd.sap.adt.toggle.check.parameters.v1+asjson',
  },
  'AdtFeatureToggle.create': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtFeatureToggle.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  // completed for 36.0.0: accept was not sent
  'AdtFeatureToggle.update': {
    accept: 'application/vnd.sap.adt.toggle.content.v2+json',
    contentType: 'application/vnd.sap.adt.toggle.content.v2+json',
  },
  'AdtFeatureToggle.updateMetadata': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtFunctionGroup.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtFunctionGroup.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  // Not in 35.0.0: the pair of the same check run, `check`.
  'AdtFunctionGroup.checkWorkingArea': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtFunctionGroup.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  // completed for 36.0.0: accept was not sent
  'AdtFunctionGroup.create': {
    accept: 'application/vnd.sap.adt.functions.groups.v3+xml',
    contentType: 'application/vnd.sap.adt.functions.groups.v3+xml',
  },
  'AdtFunctionGroup.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200), 2026-10-29.
  'AdtFunctionGroup.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtFunctionGroup.updateMetadata': {
    accept: 'application/vnd.sap.adt.functions.groups.v3+xml',
    contentType:
      'application/vnd.sap.adt.functions.groups.v3+xml; charset=utf-8',
  },
  'AdtFunctionInclude.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtFunctionInclude.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtFunctionInclude.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtFunctionInclude.create': {
    accept:
      'application/vnd.sap.adt.functions.fincludes.v2+xml, application/vnd.sap.adt.functions.fincludes+xml',
    contentType: 'application/vnd.sap.adt.functions.fincludes.v2+xml',
  },
  'AdtFunctionInclude.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtFunctionInclude.update': {
    accept: 'text/plain',
    contentType: 'text/plain',
  },
  'AdtFunctionInclude.updateMetadata': {
    accept:
      'application/vnd.sap.adt.functions.fincludes.v2+xml, application/vnd.sap.adt.functions.fincludes+xml',
    contentType: 'application/vnd.sap.adt.functions.fincludes.v2+xml',
  },
  'AdtFunctionModule.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtFunctionModule.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtFunctionModule.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtFunctionModule.create': {
    accept: 'application/vnd.sap.adt.functions.fmodules+xml',
    contentType: 'application/vnd.sap.adt.functions.fmodules+xml',
  },
  'AdtFunctionModule.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtFunctionModule.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtFunctionModule.updateMetadata': {
    accept: 'application/vnd.sap.adt.functions.fmodules.v3+xml',
    contentType:
      'application/vnd.sap.adt.functions.fmodules.v3+xml; charset=utf-8',
  },
  'AdtInclude.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtInclude.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtInclude.create': {
    accept: 'application/vnd.sap.adt.programs.includes.v2+xml',
    contentType: 'application/vnd.sap.adt.programs.includes.v2+xml',
  },
  'AdtInclude.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtInclude.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200); the include on premise only.
  'AdtInclude.updateMetadata': {
    accept: 'application/vnd.sap.adt.programs.includes.v2+xml',
    contentType:
      'application/vnd.sap.adt.programs.includes.v2+xml; charset=utf-8',
  },
  'AdtInterface.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtInterface.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtInterface.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtInterface.create': {
    accept: 'application/vnd.sap.adt.oo.interfaces.v5+xml',
    contentType: 'application/vnd.sap.adt.oo.interfaces.v5+xml',
  },
  'AdtInterface.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtInterface.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtInterface.updateMetadata': {
    accept: 'application/vnd.sap.adt.oo.interfaces.v5+xml',
    contentType: 'application/vnd.sap.adt.oo.interfaces.v5+xml; charset=utf-8',
  },
  'AdtLocalDefinitions.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtLocalDefinitions.delete': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalDefinitions.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalMacros.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtLocalMacros.delete': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalMacros.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalTestClass.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtLocalTestClass.delete': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalTestClass.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalTypes.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtLocalTypes.delete': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtLocalTypes.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtMessageClass.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  // completed for 36.0.0: accept was not sent
  'AdtMessageClass.create': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtMessageClass.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  // completed for 36.0.0: accept was not sent
  'AdtMessageClass.updateMetadata': {
    accept: 'application/vnd.sap.adt.mc.messageclass+xml',
    contentType: 'application/vnd.sap.adt.mc.messageclass+xml; charset=utf-8',
  },
  // completed for 36.0.0: accept was not sent
  'AdtMessageClassMessage.create': {
    accept: 'application/vnd.sap.adt.mc.messageclass+xml',
    contentType: 'application/vnd.sap.adt.mc.messageclass+xml; charset=utf-8',
  },
  // completed for 36.0.0: accept was not sent
  'AdtMessageClassMessage.delete': {
    accept: 'application/vnd.sap.adt.mc.messageclass+xml',
    contentType: 'application/vnd.sap.adt.mc.messageclass+xml; charset=utf-8',
  },
  // completed for 36.0.0: accept was not sent
  'AdtMessageClassMessage.update': {
    accept: 'application/vnd.sap.adt.mc.messageclass+xml',
    contentType: 'application/vnd.sap.adt.mc.messageclass+xml; charset=utf-8',
  },
  'AdtMetadataExtension.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtMetadataExtension.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtMetadataExtension.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtMetadataExtension.create': {
    accept: 'application/vnd.sap.adt.ddic.ddlx.v1+xml',
    contentType: 'application/vnd.sap.adt.ddic.ddlx.v1+xml',
  },
  // completed for 36.0.0: contentType was not sent
  'AdtMetadataExtension.delete': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtMetadataExtension.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtMetadataExtension.updateMetadata': {
    accept: 'application/vnd.sap.adt.ddic.ddlx.v1+xml',
    contentType: 'application/vnd.sap.adt.ddic.ddlx.v1+xml; charset=utf-8',
  },
  'AdtPackage.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtPackage.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtPackage.create': {
    accept:
      'application/vnd.sap.adt.packages.v2+xml, application/vnd.sap.adt.packages.v1+xml',
    contentType: 'application/vnd.sap.adt.packages.v2+xml',
  },
  'AdtPackage.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtPackage.updateMetadata': {
    accept:
      'application/vnd.sap.adt.packages.v2+xml, application/vnd.sap.adt.packages.v1+xml',
    contentType: 'application/vnd.sap.adt.packages.v2+xml',
  },
  'AdtProgram.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtProgram.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  // Not in 35.0.0: the pair of the same check run, `check`.
  'AdtProgram.checkWorkingArea': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtProgram.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtProgram.create': {
    accept: 'application/vnd.sap.adt.programs.programs.v2+xml',
    contentType: 'application/vnd.sap.adt.programs.programs.v2+xml',
  },
  'AdtProgram.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtProgram.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtProgram.updateMetadata': {
    accept: 'application/vnd.sap.adt.programs.programs.v3+xml',
    contentType:
      'application/vnd.sap.adt.programs.programs.v3+xml; charset=utf-8',
  },
  'AdtRequest.addObject': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  'AdtRequest.changeTaskType': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  // completed for 36.0.0: accept was not sent, contentType was not sent
  'AdtRequest.checkDeletion': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'application/vnd.sap.adt.transportorganizer.v1+xml',
  },
  'AdtRequest.create': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  'AdtRequest.createTask': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  // completed for 36.0.0: contentType was not sent
  'AdtRequest.delete': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'application/vnd.sap.adt.transportorganizer.v1+xml',
  },
  'AdtRequest.moveObjects': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  'AdtRequest.removeObject': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'text/plain',
  },
  'AdtRequest.updateMetadata': {
    accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
    contentType: 'application/vnd.sap.adt.transportorganizer.v1+xml',
  },
  'AdtScalarFunction.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtScalarFunction.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtScalarFunction.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtScalarFunction.create': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml',
  },
  'AdtScalarFunction.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtScalarFunction.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtScalarFunction.updateMetadata': {
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    contentType: 'application/vnd.sap.adt.blues.v1+xml; charset=utf-8',
  },
  'AdtScalarFunctionImplementation.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtScalarFunctionImplementation.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtScalarFunctionImplementation.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtScalarFunctionImplementation.create': {
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.blues.v2+xml',
    contentType: 'application/vnd.sap.adt.blues.v2+xml',
  },
  'AdtScalarFunctionImplementation.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtScalarFunctionImplementation.update': {
    accept: 'application/json',
    contentType: 'application/json',
  },
  'AdtScalarFunctionImplementation.updateMetadata': {
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.blues.v2+xml',
    contentType: 'application/vnd.sap.adt.blues.v2+xml; charset=utf-8',
  },
  'AdtServiceBinding.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtServiceBinding.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtServiceBinding.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtServiceBinding.create': {
    accept:
      'application/vnd.sap.adt.businessservices.servicebinding.v1+xml, application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
    contentType:
      'application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
  },
  'AdtServiceBinding.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtServiceBinding.update': {
    accept:
      'application/xml, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.StatusMessage',
    contentType: 'application/xml',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200); v1 answers 406.
  'AdtServiceBinding.updateMetadata': {
    accept: 'application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
    contentType:
      'application/vnd.sap.adt.businessservices.servicebinding.v2+xml; charset=utf-8',
  },
  'AdtServiceDefinition.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtServiceDefinition.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtServiceDefinition.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtServiceDefinition.create': {
    accept: 'application/vnd.sap.adt.ddic.srvd.v1+xml',
    contentType: 'application/vnd.sap.adt.ddic.srvd.v1+xml',
  },
  'AdtServiceDefinition.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtServiceDefinition.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtServiceDefinition.updateMetadata': {
    accept: 'application/vnd.sap.adt.ddic.srvd.v1+xml',
    contentType: 'application/vnd.sap.adt.ddic.srvd.v1+xml; charset=utf-8',
  },
  'AdtStructure.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtStructure.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtStructure.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtStructure.create': {
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.structures.v2+xml',
    contentType: 'application/vnd.sap.adt.structures.v2+xml',
  },
  'AdtStructure.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtStructure.update': {
    accept: 'application/xml, application/json, text/plain, */*',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtStructure.updateMetadata': {
    accept: 'application/vnd.sap.adt.structures.v2+xml',
    contentType: 'application/vnd.sap.adt.structures.v2+xml; charset=utf-8',
  },
  'AdtTable.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtTable.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtTable.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtTable.create': {
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.tables.v2+xml',
    contentType: 'application/vnd.sap.adt.tables.v2+xml',
  },
  'AdtTable.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtTable.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtTable.updateMetadata': {
    accept: 'application/vnd.sap.adt.tables.v2+xml',
    contentType: 'application/vnd.sap.adt.tables.v2+xml; charset=utf-8',
  },
  // Not in 35.0.0: added with 46.0.0. The pair the settings write was measured
  // with on S/4HANA 2025 and ABAP cloud (2026-11-19); v1 is answered 406.
  'AdtTableSettings.updateMetadata': {
    accept: 'application/vnd.sap.adt.table.settings.v2+xml',
    contentType: 'application/vnd.sap.adt.table.settings.v2+xml; charset=utf-8',
  },
  // Not in 35.0.0: added with 46.0.0. The pair the symbols write
  // was measured with on S/4HANA 2025 and ABAP cloud (2026-11-19); each part
  // has its own media type (`TEXT_ELEMENTS_MEDIA_TYPES`), and its write sends
  // that part's.
  'AdtTextElements.update': {
    accept: 'application/vnd.sap.adt.textelements.symbols.v1',
    contentType:
      'application/vnd.sap.adt.textelements.symbols.v1; charset=utf-8',
  },
  'AdtTransformation.activate': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtTransformation.check': {
    accept: 'application/vnd.sap.adt.checkmessages+xml',
    contentType: 'application/vnd.sap.adt.checkobjects+xml',
  },
  'AdtTransformation.checkDeletion': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtTransformation.create': {
    accept: 'application/vnd.sap.adt.transformations+xml',
    contentType: 'application/vnd.sap.adt.transformations+xml',
  },
  'AdtTransformation.delete': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtTransformation.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0, measured on S/4HANA 2025 and ABAP
  // cloud (200).
  'AdtTransformation.updateMetadata': {
    accept: 'application/vnd.sap.adt.transformations+xml',
    contentType: 'application/vnd.sap.adt.transformations+xml; charset=utf-8',
  },
  // Not in 35.0.0: the type group's pairs, as measured on S/4HANA 2025
  // (corpus `type-group-cycle-s4-2025`).
  'AdtTypeGroup.activate': {
    accept: 'application/xml',
    contentType: 'application/vnd.sap.adt.activation+xml',
  },
  'AdtTypeGroup.create': {
    accept: 'application/vnd.sap.adt.ddic.typegroups.v3+xml',
    contentType: 'application/vnd.sap.adt.ddic.typegroups.v3+xml',
  },
  'AdtTypeGroup.delete': {
    accept: 'application/vnd.sap.adt.ddic.typegroups.v3+xml',
    contentType: 'application/vnd.sap.adt.ddic.typegroups.v3+xml',
  },
  'AdtTypeGroup.update': {
    accept: 'text/plain',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtUtils.activateObjectsGroup': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  // Not in 35.0.0: added with 45.0.0. The pair 7.40's synchronous group
  // activation sent to the same endpoint (adt-clients-legacy).
  'AdtUtils.activateObjects': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'AdtUtils.checkDeletionGroup': {
    accept: 'application/vnd.sap.adt.deletion.check.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.check.request.v1+xml',
  },
  'AdtUtils.deleteObjectsGroup': {
    accept: 'application/vnd.sap.adt.deletion.response.v1+xml',
    contentType: 'application/vnd.sap.adt.deletion.request.v1+xml',
  },
  'AdtUtils.fetchNodeStructure': {
    accept:
      'application/vnd.sap.as+xml;dataname=com.sap.adt.RepositoryObjectTreeContent, application/vnd.sap.adt.repository.nodestructure.v1+xml, application/xml',
    contentType: 'application/vnd.sap.as+xml; charset=UTF-8; dataname=null',
  },
  'AdtUtils.getSqlQuery': {
    accept: 'application/xml, application/vnd.sap.adt.datapreview.table.v1+xml',
    contentType: 'text/plain; charset=utf-8',
  },
  'AdtUtils.getTableContents': {
    accept: 'application/xml, application/vnd.sap.adt.datapreview.table.v1+xml',
    contentType: 'text/plain; charset=utf-8',
  },
  // Not in 35.0.0: added with 38.0.0. Its Accept is the one recorded on
  // every release; it sends no body, so its Content-Type is unmeasured.
  'AdtUtils.getTypeStructure': {
    accept:
      'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.RepositoryTypeList',
    contentType: 'application/xml',
  },
  'AdtUtils.getVirtualFoldersContents': {
    accept: 'application/vnd.sap.adt.repository.virtualfolders.result.v1+xml',
    contentType:
      'application/vnd.sap.adt.repository.virtualfolders.request.v1+xml',
  },
  'AdtUtils.getWhereUsed': {
    accept: 'application/vnd.sap.adt.repository.usagereferences.result.v1+xml',
    contentType:
      'application/vnd.sap.adt.repository.usagereferences.request.v1+xml',
  },
  'AdtUtils.getWhereUsedScope': {
    accept:
      'application/vnd.sap.adt.repository.usagereferences.scope.response.v1+xml',
    contentType:
      'application/vnd.sap.adt.repository.usagereferences.scope.request.v1+xml',
  },
  'AmdpDebugger.getDataPreview': {
    accept: 'application/xml, application/vnd.sap.adt.datapreview.table.v1+xml',
    contentType: 'text/plain',
  },
  'ClassExecutor.scheduleTrace': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'ProgramExecutor.scheduleTrace': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
  'TraceScheduling.scheduleTrace': {
    accept: 'application/xml',
    contentType: 'application/xml',
  },
};

/** The class on the prototype chain that implements `member`. */
function ownerOf(handler: object, member: string): string | undefined {
  let proto: object | null = Object.getPrototypeOf(handler);
  while (proto && proto !== Object.prototype) {
    if (Object.hasOwn(proto, member)) {
      return (proto as { constructor: { name: string } }).constructor.name;
    }
    proto = Object.getPrototypeOf(proto);
  }
  return undefined;
}

/** What a member read from the client's provider before 36.0.0. */
function fromProvider(
  key: string,
  provider: IAdtContentTypes,
): IAdtHeaders | undefined {
  const source = (base: IAdtHeaders): IAdtHeaders => ({
    accept: base.accept,
    contentType: provider.sourceArtifactContentType(),
  });
  switch (key) {
    case 'AdtClass.create':
      return provider.classCreate();
    case 'AdtProgram.create':
      return provider.programCreate();
    case 'AdtInclude.create':
      return provider.includeCreate();
    case 'AdtFunctionGroup.create': {
      const pair = provider.functionGroupCreate();
      return { accept: pair.contentType, contentType: pair.contentType };
    }
    case 'AdtFunctionGroup.updateMetadata':
      return provider.functionGroupUpdate();
    case 'AdtClass.update':
    case 'AdtInterface.update':
    case 'AdtFunctionModule.update':
    case 'AdtLocalTestClass.update':
    case 'AdtLocalTestClass.delete':
    case 'AdtLocalTypes.update':
    case 'AdtLocalTypes.delete':
    case 'AdtLocalDefinitions.update':
    case 'AdtLocalDefinitions.delete':
    case 'AdtLocalMacros.update':
    case 'AdtLocalMacros.delete':
      return source(SENT_BEFORE_36[key] as IAdtHeaders);
    case 'AdtFunctionInclude.update': {
      const unicode = provider.sourceArtifactContentType().includes('utf-8');
      return {
        accept: 'text/plain',
        contentType: unicode ? 'text/plain; charset=utf-8' : 'text/plain',
      };
    }
    default:
      return undefined;
  }
}

/** A handler class as a registration names it: its name keys its pairs. */
export interface IHandlerClass {
  readonly name: string;
  readonly prototype: object;
}

/**
 * Pairs a handler class from elsewhere registered, keyed like
 * {@link SENT_BEFORE_36} (`<class>.<member>`); never one of its keys.
 */
const REGISTERED_PAIRS: Record<string, IAdtHeaders> = {};

/**
 * Register the pairs `handlerClass` sends, member by member: the pair a test
 * passes when the member is that class's own, or when the handler is an
 * instance of that class and inherits the member — the library sends what
 * the caller passes, so a subclass may need another pair for a member it does
 * not override.
 *
 * A key already recorded with another pair is refused, naming it: a
 * registration adds pairs and never changes one. The same pair again is the
 * same registration.
 */
export function registerHeaderPairs(
  handlerClass: IHandlerClass,
  pairs: Record<string, IAdtHeaders>,
): void {
  for (const [member, pair] of Object.entries(pairs)) {
    const key = `${handlerClass.name}.${member}`;
    const recorded = SENT_BEFORE_36[key] ?? REGISTERED_PAIRS[key];
    if (
      recorded &&
      (recorded.accept !== pair.accept ||
        recorded.contentType !== pair.contentType)
    )
      throw new Error(`A different pair is already recorded for ${key}`);
    REGISTERED_PAIRS[key] = pair;
  }
}

/** The pair for `<implementing class>.<member>`, as recorded or registered. */
export function headersFor(key: string): IAdtHeaders {
  const pair = SENT_BEFORE_36[key] ?? REGISTERED_PAIRS[key];
  if (!pair) throw new Error(`No recorded headers for ${key}`);
  return pair;
}

/**
 * The recorded pair for `handler.member`, or `undefined` when there is none.
 * An enhancement's `create` and `updateMetadata` need the `config`, whose
 * subtype chose the type.
 */
function recordedPair(
  handler: object,
  member: string,
  config?: object,
): IAdtHeaders | undefined {
  const owner = ownerOf(handler, member);
  if (!owner) return undefined;
  // A registered class that inherits `member` may still send another pair:
  // the library sends what the caller passes, and the measured one is
  // registered under the class's own name.
  const leaf = (handler as { constructor?: { name?: string } }).constructor
    ?.name;
  if (leaf && leaf !== owner) {
    const own = REGISTERED_PAIRS[`${leaf}.${member}`];
    if (own) return own;
  }
  const key = `${owner}.${member}`;
  // An enhancement's own document has a type per subtype: before 36.0.0
  // `create` and `updateMetadata` chose it from the config.
  if (
    owner === 'AdtEnhancement' &&
    (member === 'create' || member === 'updateMetadata') &&
    config &&
    'enhancementType' in config &&
    config.enhancementType
  ) {
    const media =
      ENHANCEMENT_CONTENT_TYPES[config.enhancementType as EnhancementType];
    return { accept: media, contentType: media };
  }
  const provider = (handler as { contentTypes?: IAdtContentTypes })
    .contentTypes;
  return (
    (provider && fromProvider(key, provider)) ??
    REGISTERED_PAIRS[key] ??
    SENT_BEFORE_36[key]
  );
}

/**
 * The pair `handler.member` sent before 36.0.0, for a **unit** test: a member
 * with no recorded pair gets `TEST_HEADERS`, which only a mock receives.
 * An integration test uses {@link integrationHeadersOf}, which has no such
 * fallback.
 */
export function headersOf(
  handler: object,
  member: string,
  config?: object,
): IAdtHeaders {
  return recordedPair(handler, member, config) ?? TEST_HEADERS;
}

/** Members registered as answering a refusal with no request, per class. */
const REFUSED_MEMBERS: [IHandlerClass, readonly string[]][] = [];

/**
 * Register members of `handlerClass` that answer a refusal and send no
 * request (the class overrides the member with one that refuses at once). A
 * member qualifies only when it **is** that class's own function, compared by
 * identity, so a test handler or another class of the same name does not.
 */
export function registerRefusedMembers(
  handlerClass: IHandlerClass,
  members: readonly string[],
): void {
  REFUSED_MEMBERS.push([handlerClass, [...members]]);
}

function isRegisteredRefusal(handler: object, member: string): boolean {
  const own = (handler as Record<string, unknown>)[member];
  return REFUSED_MEMBERS.some(
    ([implementation, members]) =>
      members.includes(member) &&
      own === (implementation.prototype as Record<string, unknown>)[member],
  );
}

/**
 * Whether a handler with no class of its own (a plain object) answers
 * `member` with a refusal and sends no request.
 */
export type RefusingHandlerCheck = (handler: object, member: string) => boolean;

const REFUSING_HANDLERS: RefusingHandlerCheck[] = [];

/**
 * Register a check that recognises plain-object handlers whose members answer
 * a refusal without a request — handlers no class owns, so no
 * {@link registerRefusedMembers} entry can name them.
 */
export function registerRefusingHandler(check: RefusingHandlerCheck): void {
  REFUSING_HANDLERS.push(check);
}

/**
 * The pair for an **integration** test, where the request reaches a real
 * system. A member with no recorded pair throws, naming `handler.member`:
 * a fake `TEST_HEADERS` pair must never go to SAP. The one exception is a
 * member that answers a refusal and sends no request at all (one registered
 * through {@link registerRefusedMembers} or {@link registerRefusingHandler});
 * it gets `TEST_HEADERS`, which nothing receives.
 */
export function integrationHeadersOf(
  handler: object,
  member: string,
  config?: object,
): IAdtHeaders {
  const pair = recordedPair(handler, member, config);
  if (pair) return pair;
  const owner = ownerOf(handler, member);
  if (
    (owner && isRegisteredRefusal(handler, member)) ||
    (!owner && REFUSING_HANDLERS.some((check) => check(handler, member)))
  )
    return TEST_HEADERS;
  const name =
    owner ??
    (handler as { constructor?: { name?: string } }).constructor?.name ??
    'unknown handler';
  throw new Error(
    `No Accept/Content-Type pair recorded for ${name}.${member}: add it to SENT_BEFORE_36 in src/__tests__/helpers/adtHeaders.ts, or — for a handler class of another package — register it with registerHeaderPairs. An integration test does not send TEST_HEADERS to SAP.`,
  );
}
