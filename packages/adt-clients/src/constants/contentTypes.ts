import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';

/**
 * Centralized ADT content type constants
 *
 * Convention:
 * - ACCEPT_* — Accept headers (may include version fallback via commas)
 * - CT_*     — Content-Type headers (single specific version)
 */

// =============================================================================
// Cross-cutting (shared across object types)
// =============================================================================

// Source code
export const ACCEPT_SOURCE = 'text/plain';
export const ACCEPT_SOURCE_UTF8 = 'text/plain; charset=utf-8';
export const ACCEPT_SOURCE_XML_FALLBACK = 'text/plain, application/xml';
export const CT_SOURCE = 'text/plain; charset=utf-8';

// Lock
export const ACCEPT_LOCK =
  'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result;q=0.8, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result2;q=0.9';

// Check
export const ACCEPT_CHECK_MESSAGES =
  'application/vnd.sap.adt.checkmessages+xml';
export const CT_CHECK_OBJECTS = 'application/vnd.sap.adt.checkobjects+xml';

// Deletion
export const ACCEPT_DELETION_CHECK =
  'application/vnd.sap.adt.deletion.check.response.v1+xml';
export const CT_DELETION_CHECK =
  'application/vnd.sap.adt.deletion.check.request.v1+xml';
export const ACCEPT_DELETION =
  'application/vnd.sap.adt.deletion.response.v1+xml';
export const CT_DELETION = 'application/vnd.sap.adt.deletion.request.v1+xml';

// Activation
export const ACCEPT_ACTIVATION = 'application/xml';
export const CT_ACTIVATION = 'application/vnd.sap.adt.activation+xml';

// Validation
export const ACCEPT_VALIDATION = 'application/vnd.sap.as+xml';

/**
 * The pairs of the requests that are not a member taking `options.headers`
 * (interfaces-adt 19.0.0) but share a wire function with one: a `validate`
 * that runs the check run, `activateTestClasses`. Those keep their own
 * headers; the members that take `headers` send the caller's.
 */
export const CHECK_RUN_HEADERS: IAdtHeaders = {
  accept: ACCEPT_CHECK_MESSAGES,
  contentType: CT_CHECK_OBJECTS,
};
export const ACTIVATION_HEADERS: IAdtHeaders = {
  accept: ACCEPT_ACTIVATION,
  contentType: CT_ACTIVATION,
};

/**
 * What a publication job answers, asked for the way Eclipse asks.
 *
 * Measured on one system, both directions: the response comes back as
 * `application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage`
 * and carries `<SEVERITY>` and `<SHORT_TEXT>`. Eclipse names that `dataname` in
 * its `Accept`; this library asked for the bare media type and got the same
 * answer, but asking for what you intend to read is the difference between
 * working and happening to work.
 */
export const ACCEPT_PUBLICATION_JOB =
  'application/xml, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.StatusMessage';

// Transport
export const ACCEPT_TRANSPORT =
  'application/vnd.sap.adt.transportorganizer.v1+xml';
export const ACCEPT_TRANSPORT_LIST =
  'application/vnd.sap.adt.transportorganizertree.v1+xml';
export const ACCEPT_TRANSPORT_CONFIGURATIONS =
  'application/vnd.sap.adt.configurations.v1+xml';
export const ACCEPT_TRANSPORT_CHECK =
  'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.transport.service.checkData';
export const CT_TRANSPORT_CHECK =
  'application/vnd.sap.as+xml; charset=UTF-8; dataname=com.sap.adt.transport.service.checkData';

// Unit Test
export const CT_UNIT_TEST_RUN =
  'application/vnd.sap.adt.api.abapunit.run.v2+xml';
export const ACCEPT_UNIT_TEST_STATUS =
  'application/vnd.sap.adt.api.abapunit.run-status.v1+xml';
export const ACCEPT_UNIT_TEST_RESULT =
  'application/vnd.sap.adt.api.abapunit.run-result.v1+xml';
export const ACCEPT_JUNIT_RESULT =
  'application/vnd.sap.adt.api.junit.run-result.v1+xml';

// Discovery
export const ACCEPT_DISCOVERY = 'application/atomsvc+xml';
/** The repository's type list — `/repository/typestructure` — as recorded on every release. */
export const ACCEPT_TYPE_STRUCTURE =
  'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.RepositoryTypeList';

// Repository
export const ACCEPT_NODE_STRUCTURE =
  'application/vnd.sap.adt.repository.nodestructure.v1+xml, application/xml';

// Virtual Folders
export const ACCEPT_VIRTUAL_FOLDERS =
  'application/vnd.sap.adt.repository.virtualfolders.result.v1+xml';
export const CT_VIRTUAL_FOLDERS =
  'application/vnd.sap.adt.repository.virtualfolders.request.v1+xml';

// Where-Used
export const ACCEPT_WHERE_USED_RESULT =
  'application/vnd.sap.adt.repository.usagereferences.result.v1+xml';
export const CT_WHERE_USED_REQUEST =
  'application/vnd.sap.adt.repository.usagereferences.request.v1+xml';
export const ACCEPT_WHERE_USED_SCOPE =
  'application/vnd.sap.adt.repository.usagereferences.scope.response.v1+xml';
export const CT_WHERE_USED_SCOPE =
  'application/vnd.sap.adt.repository.usagereferences.scope.request.v1+xml';

// Data Preview
export const ACCEPT_DATA_PREVIEW =
  'application/xml, application/vnd.sap.adt.datapreview.table.v1+xml';

// =============================================================================
// Per-object-type (metadata read/create)
// =============================================================================

// Classes
export const ACCEPT_CLASS =
  'application/vnd.sap.adt.oo.classes.v4+xml, application/vnd.sap.adt.oo.classes.v3+xml, application/vnd.sap.adt.oo.classes.v2+xml, application/vnd.sap.adt.oo.classes.v1+xml';
export const CT_CLASS = 'application/vnd.sap.adt.oo.classes.v4+xml';

// Interfaces
export const ACCEPT_INTERFACE =
  'application/vnd.sap.adt.oo.interfaces.v5+xml, application/vnd.sap.adt.oo.interfaces.v4+xml, application/vnd.sap.adt.oo.interfaces.v3+xml, application/vnd.sap.adt.oo.interfaces.v2+xml, application/vnd.sap.adt.oo.interfaces+xml';
export const CT_INTERFACE = 'application/vnd.sap.adt.oo.interfaces.v5+xml';

// Programs
export const ACCEPT_PROGRAM =
  'application/vnd.sap.adt.programs.programs.v2+xml, application/vnd.sap.adt.programs.programs.v1+xml';
export const CT_PROGRAM = 'application/vnd.sap.adt.programs.programs.v2+xml';

// Function Groups
/**
 * v3 first: S/4HANA 2025 answers a function group's GET `406` for v2 and v1
 * and `200` for v3 (measured 2026-10-28, read only). v2 and v1 stay, for the
 * releases that serve only those.
 */
export const ACCEPT_FUNCTION_GROUP =
  'application/vnd.sap.adt.functions.groups.v3+xml, application/vnd.sap.adt.functions.groups.v2+xml, application/vnd.sap.adt.functions.groups.v1+xml';
export const CT_FUNCTION_GROUP =
  'application/vnd.sap.adt.functions.groups.v3+xml';

// Function Modules
export const ACCEPT_FUNCTION_MODULE =
  'application/vnd.sap.adt.functions.fmodules+xml, application/vnd.sap.adt.functions.fmodules.v2+xml, application/vnd.sap.adt.functions.fmodules.v3+xml';
export const CT_FUNCTION_MODULE =
  'application/vnd.sap.adt.functions.fmodules+xml';

// Function Includes (FUGR/I)
export const ACCEPT_FUNCTION_INCLUDE =
  'application/vnd.sap.adt.functions.fincludes.v2+xml, application/vnd.sap.adt.functions.fincludes+xml';
export const CT_FUNCTION_INCLUDE =
  'application/vnd.sap.adt.functions.fincludes.v2+xml';

// Tables
export const ACCEPT_TABLE =
  'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.tables.v2+xml';
export const CT_TABLE = 'application/vnd.sap.adt.tables.v2+xml';

// Table technical settings (TABL/DTT). Only v2 is served: a v1 Accept is
// answered 406 (measured on premise, 2026-11-19).
export const CT_TABLE_SETTINGS =
  'application/vnd.sap.adt.table.settings.v2+xml';

// Table Types
export const CT_TABLE_TYPE = 'application/vnd.sap.adt.tabletype.v1+xml';

// Domains
export const ACCEPT_DOMAIN =
  'application/vnd.sap.adt.domains.v2+xml, application/vnd.sap.adt.domains.v1+xml';
export const CT_DOMAIN = 'application/vnd.sap.adt.domains.v2+xml';

// Authorization Fields (SUSO / AUTH)
// Shared blues envelope used by APS IAM auth endpoints
export const ACCEPT_AUTHORIZATION_FIELD =
  'application/vnd.sap.adt.blues.v1+xml';
export const CT_AUTHORIZATION_FIELD = 'application/vnd.sap.adt.blues.v1+xml';

// Data Elements
export const ACCEPT_DATA_ELEMENT =
  'application/vnd.sap.adt.dataelements.v1+xml, application/vnd.sap.adt.dataelements.v2+xml';
export const CT_DATA_ELEMENT = 'application/vnd.sap.adt.dataelements.v2+xml';

// Structures
export const ACCEPT_STRUCTURE =
  'application/vnd.sap.adt.structures.v2+xml, application/vnd.sap.adt.structures.v1+xml';
export const CT_STRUCTURE = 'application/vnd.sap.adt.structures.v2+xml';

// Views (CDS DDLS)
export const ACCEPT_VIEW =
  'application/vnd.sap.adt.ddlSource.v2+xml, application/vnd.sap.adt.ddlSource+xml';
export const ACCEPT_VIEW_METADATA = 'application/vnd.sap.adt.ddlSource+xml';
export const CT_VIEW = 'application/vnd.sap.adt.ddlSource+xml';

// Scalar Functions (CDS DSFD/SCF) — uses the shared blues envelope
export const ACCEPT_SCALAR_FUNCTION = 'application/vnd.sap.adt.blues.v1+xml';
export const CT_SCALAR_FUNCTION = 'application/vnd.sap.adt.blues.v1+xml';

// Scalar Function Implementations (DSFI/SFI) — blues v2 envelope
export const CT_SCALAR_FUNCTION_IMPL = 'application/vnd.sap.adt.blues.v2+xml';
export const CT_SCALAR_FUNCTION_IMPL_UPDATE =
  'application/vnd.sap.adt.blues.v2+xml; charset=utf-8';
export const ACCEPT_SCALAR_FUNCTION_IMPL =
  'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.blues.v2+xml';
// Source endpoint (/source/main) — JSON for both read and implementation update
export const ACCEPT_SCALAR_FUNCTION_IMPL_SOURCE = 'application/json';
export const CT_SCALAR_FUNCTION_IMPL_SOURCE = 'application/json';

// Append Structures (TABL/DS) — blues envelope, structures media type for create
export const ACCEPT_APPEND_STRUCTURE =
  'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.structures.v2+xml';

// Packages
export const ACCEPT_PACKAGE =
  'application/vnd.sap.adt.packages.v2+xml, application/vnd.sap.adt.packages.v1+xml';
export const CT_PACKAGE = 'application/vnd.sap.adt.packages.v2+xml';

// Behavior Definitions
export const CT_BEHAVIOR_DEFINITION = 'application/vnd.sap.adt.blues.v1+xml';

// Service Definitions
export const CT_SERVICE_DEFINITION = 'application/vnd.sap.adt.ddic.srvd.v1+xml';

// Metadata Extensions
export const CT_METADATA_EXTENSION = 'application/vnd.sap.adt.ddic.ddlx.v1+xml';

// Access Controls
export const CT_ACCESS_CONTROL = 'application/vnd.sap.adt.dclSource+xml';

// Type groups (TYPE/DG): v3 is the newest media type on-premise discovery
// lists; v2 answers the same document. The metadata read is refused without an
// Accept (400, measured), so the library always sends one.
export const ACCEPT_TYPE_GROUP =
  'application/vnd.sap.adt.ddic.typegroups.v3+xml';

// Adobe forms (SFPF/5F), on premise: the document is a blues one, the
// source JSON; the layout actions are server-driven (measured on S/4HANA 2025,
// 2026-12-24).
export const ACCEPT_ADOBE_FORM = 'application/vnd.sap.adt.blues.v1+xml';
export const ACCEPT_ADOBE_FORM_SOURCE = 'application/json';

// ATC check variants (CHKV/TYP), on premise: the variant is its document; a
// version's content is JSON (measured on SAP_BASIS 816, 2026-12-29).
export const ACCEPT_CHECK_VARIANT = 'application/vnd.sap.adt.chkvv4+xml';
export const ACCEPT_CHECK_VARIANT_VERSION = 'application/json';
export const CT_SERVER_DRIVEN_PARAMETER_CONTENT =
  'application/vnd.sap.adt.serverdriven.actions.parameters.content.v1+json';

// Transformations (XSLT)
export const ACCEPT_TRANSFORMATION =
  'application/vnd.sap.adt.transformations+xml';
export const CT_TRANSFORMATION = 'application/vnd.sap.adt.transformations+xml';

// Enhancements
export const ENHANCEMENT_CONTENT_TYPES = {
  enhsxsb: 'application/vnd.sap.adt.enh.enhs.v2+xml',
  enhoxhb: 'application/vnd.sap.adt.enh.enhoxhb.v4+xml',
  enhoxhh: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
} as const;

// =============================================================================
// Validation (per-object-type)
// =============================================================================

export const ACCEPT_VALIDATION_CLASS_NAME =
  'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.oo.clifname.check';

// Profiler Traces
export const ACCEPT_TRACE_XML = 'application/xml';
export const ACCEPT_TRACE_FEED = 'application/atom+xml;type=feed';
export const ACCEPT_TRACE_CALLTREE =
  'application/vnd.sap.adt.runtime.traces.abaptraces.aggcalltree+xml, application/xml';
export const CT_TRACE_PARAMETERS = 'application/xml';

// System Information
export const ACCEPT_SYSTEM_INFO = 'application/json';

// Application log objects (APLO)
/**
 * What an application log object's two reads ask for. Until 36.0.1 both sent
 * `application/xml`, which SAP refuses `406` (SADT_RESOURCE 037). Measured on
 * an on-premise system (2026-10-19), on an existing object: the properties
 * answer `200` `application/vnd.sap.adt.blues.v1+xml` to that type, and the
 * source answers `200` `application/json` to that type and `406` to
 * `application/vnd.sap.adt.blues.v1+xml`.
 */
export const ACCEPT_APPLICATION_LOG_OBJECT =
  'application/vnd.sap.adt.blues.v1+xml';
export const ACCEPT_APPLICATION_LOG_SOURCE = 'application/json';

/**
 * Application job catalog (`SAJC`) and template (`SAJT`) reads. Measured on
 * ABAP cloud and on premise (2026-11-28): the object document answers `200`
 * `application/vnd.sap.adt.blues.v2+xml`, the source `200` `application/json`.
 */
export const ACCEPT_APPLICATION_JOB_OBJECT =
  'application/vnd.sap.adt.blues.v2+xml';
export const ACCEPT_APPLICATION_JOB_SOURCE = 'application/json';

/**
 * The ABAP keyword documentation (`/sap/bc/adt/docu/abap/langu`). Measured on
 * ABAP cloud and on premise (2026-11-28): every form answers this type, and a
 * request with `Accept: application/xml` answered `406` naming it.
 */
export const ACCEPT_KEYWORD_DOCUMENTATION =
  'application/vnd.sap.adt.docu.v1+html';

// Feature Toggles (FTG2/FT) — metadata uses the shared blues envelope
// same as APS IAM; state and domain endpoints use dedicated JSON types.
export const ACCEPT_FEATURE_TOGGLE_METADATA =
  'application/vnd.sap.adt.blues.v1+xml';
export const CT_FEATURE_TOGGLE_METADATA =
  'application/vnd.sap.adt.blues.v1+xml';
export const ACCEPT_FEATURE_TOGGLE_STATES =
  'application/vnd.sap.adt.states.v1+asjson';
export const ACCEPT_FEATURE_TOGGLE_CHECK_RESULT =
  'application/vnd.sap.adt.toggle.check.result.v1+asjson';
export const CT_FEATURE_TOGGLE_CHECK_PARAMETERS =
  'application/vnd.sap.adt.toggle.check.parameters.v1+asjson';
export const CT_FEATURE_TOGGLE_TOGGLE_PARAMETERS =
  'application/vnd.sap.adt.related.toggle.parameters.v1+asjson';
export const CT_FEATURE_TOGGLE_SOURCE =
  'application/vnd.sap.adt.toggle.content.v2+json';
export const ACCEPT_FEATURE_TOGGLE_SOURCE = CT_FEATURE_TOGGLE_SOURCE;

// Message Classes (MSAG/N)
export const MESSAGE_CLASS_UPDATE_CONTENT_TYPE =
  'application/vnd.sap.adt.mc.messageclass+xml; charset=utf-8';

// abapGit (/sap/bc/adt/abapgit/*). `link` and `pull` send the caller's
// `headers` since 36.0.0 (until then `application/abapgit.adt.repo.v3+xml`,
// or v4 through the removed `contentTypeVersion` option).

// Accept for the repo list (sapcli uses v2; v4 advertised in discovery).
export const ACCEPT_ABAPGIT_REPOS_V2 = 'application/abapgit.adt.repos.v2+xml';

// Accept/Content-Type for the error log (sapcli parity).
export const CT_ABAPGIT_REPO_OBJECT_V2 =
  'application/abapgit.adt.repo.object.v2+xml';

// External-repo probe — Phase Z confirmed that request and response
// use different media-type families (request vs response sub-path).
export const CT_ABAPGIT_EXTERNAL_REPO_INFO_REQUEST_V2 =
  'application/abapgit.adt.repo.info.ext.request.v2+xml';
export const ACCEPT_ABAPGIT_EXTERNAL_REPO_INFO_RESPONSE_V2 =
  'application/abapgit.adt.repo.info.ext.response.v2+xml';

// The key-addressed routes of the new forms (46.2.0); spec §2.2, Code.
// R6 answers 400 to any other Accept (cloud `RES_PULL_MOD_OBJS` L66).
export const ACCEPT_ABAPGIT_PULL_MODIFIED_OBJECTS_V1 =
  'application/abapgit.adt.repo.pull.modified.objs.v1+xml';
// R9's answer and R10's request: the staging document.
export const CT_ABAPGIT_REPO_STAGE_V1 =
  'application/abapgit.adt.repo.stage.v1+xml';
// R12: the file as text.
export const ACCEPT_ABAPGIT_FILE = 'text/plain';

// ATC (ABAP Test Cockpit) — captured against one system, not taken from
// documentation. Two of these are the resource rather than a detail: the
// worklist is created and its id read as text/plain where everything around it
// is XML, and the run resource answers only to the backgroundrun type. A
// checkstyle Accept on the worklist is refused with 406 naming the one type it
// will serve, which is why there is no format option and no checkstyle
// constant here.
export const CT_ATC_WORKLIST_CREATE = 'text/plain';
export const ACCEPT_ATC_WORKLIST_ID = 'text/plain';
export const CT_ATC_RUN = 'application/xml';
export const ACCEPT_ATC_RUN_RESPONSE = 'application/xml';
export const ACCEPT_ATC_RUN_STATUS =
  'application/vnd.sap.adt.backgroundrun.v1+xml';
export const ACCEPT_ATC_WORKLIST_XML =
  'application/atc.worklist.v1+xml, application/vnd.sap.atc.worklist.v1+xml';
export const ACCEPT_ATC_CUSTOMIZING =
  'application/xml, application/vnd.sap.atc.customizing-v1+xml, application/vnd.sap.atc.customizing-v2+xml';
// The results by Display ID: discovery declares no `app:accept` on either
// collection, and both answered `application/xml` on premise and on the cloud
// (2026-11-02).
export const ACCEPT_ATC_RESULTS = 'application/xml';
// A stored result loaded into a worklist (`PUT /atc/result/worklist/…`):
// discovery declares no `app:accept`, and the PUT answered `*/*` with 200 and
// an empty body on SAP_BASIS 816 (2026-12-29).
export const ACCEPT_ATC_RESULT_WORKLIST = '*/*';
/**
 * The ATC check catalogue (measured on SAP_BASIS 816, 2026-12-29): the form
 * template answers `application/xml` and refuses the type the discovery names
 * (`application/vnd.sap.adt.chkvformtemplate+xml`) with `406`; one check's
 * defaults (`?test=`) answered `200` a JSON document sent as `text/plain`,
 * asked for `application/json`.
 */
export const ACCEPT_ATC_FORM_TEMPLATE = 'application/xml';
export const ACCEPT_ATC_CHECK_DEFAULTS = 'application/json';

// Enhancement hosts
export const ACCEPT_ENHANCEMENT_ELEMENTS =
  'application/vnd.sap.adt.enhancements.v3+xml';
export const ACCEPT_ENHANCEMENT_OPTIONS =
  'application/vnd.sap.adt.enhancementoptions.v2+xml';

// An include's main programs (measured on premise, 2026-11-02)
export const ACCEPT_INCLUDE_MAIN_PROGRAMS =
  'application/vnd.sap.adt.programs.includes.mainprograms+xml';
