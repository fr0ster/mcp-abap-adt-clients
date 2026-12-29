/**
 * The ADT object types the library serves, one table per release variant.
 *
 * **The library's declaration, written by hand.** Each table names the APIs —
 * the client's factories — the library offers on that release, and for each
 * API its kind, its collection and its codes; for each code, its parent, the
 * longest name accepted, the operations performed there and the corpus case
 * that lists the code on the release. The compiler holds code to these tables;
 * the conformance check in `@mcp-abap-adt/adt-clients` holds the tables to the
 * releases' recorded `typestructure` and `discovery` answers.
 *
 * **What is not here is not served.** A code no release lists (`INTF/IF`,
 * `STRU/DT`, `TTYP/DF`, `DOMA/DM`, `BDEF/BD`, `FUGR/FC`, bare `FUNC`, …) is
 * in no table, so it is no {@link AdtTypeCode}. An API whose every member a
 * variant refuses is absent from that variant's table.
 *
 * Constants and types only: the tables are `as const` and `satisfies` the
 * entry shape of `IAdtTypeTable.ts`, and everything below them is derived.
 */

import type {
  AdtApiName,
  AdtApiTable,
  AdtCheckedTable,
  AdtOperation,
  IAdtCodelessApiEntry,
} from './IAdtTypeTable';

/**
 * What the library serves on **S/4HANA 2025 on-premise**, API by API.
 *
 * The library has no on-premise or cloud branch; the two tables differ where
 * the releases do — `SRVD/SRV` takes 40 characters here and 30 on ABAP
 * cloud, and a program or an include is created and changed, a program run,
 * and a feature toggle created, changed and switched, only here.
 *
 * `versions` is listed for a program include (`PROG/I`), a function group
 * (`FUGR/F`) and a service binding (`SRVB/SVB`) here: measured on an
 * on-premise system (SAP_BASIS 816, 2026-12-14). ABAP cloud is not measured
 * for them and lists none. The include and the function group are measured on
 * SAP_BASIS 7.40 SP04 too (2026-12-14, 34.7.0), and
 * {@link ADT_TYPES_BASIS_740} lists them there. The 7.40 table has no
 * binding API (`…/bindings/x/versions` answered `404` there, for a name not
 * known to exist). Their feeds
 * are `…/programs/includes/{name}/source/main/versions`,
 * `…/functions/groups/{name}/source/main/versions` (the group's own
 * `…/{name}/versions` answered `404` on premise, and `…/svim/versions` on
 * 7.40) and `…/businessservices/bindings/{name}/versions`; on premise an
 * entry's content answers `200 text/plain` for the two sources and `200
 * application/json` for the binding (its `formatVersion`, `header`,
 * `bindingType`, `bindingTypeCategory`, `services`).
 *
 * `versionList` is listed for a domain (`DOMA/DD`) and a data element
 * (`DTEL/DE`) here alone (34.6.0): their feeds `…/ddic/domains/{name}/versions`
 * and `…/ddic/dataelements/{name}/versions` answer `200`, an Atom feed, and
 * an entry's content answers `403` `ExceptionActionNotSupported` (BLUE_SDK_MSGS
 * 041; "Request version for DTEL is not supported" for a data element) — for
 * every `Accept` and every revision tried (measured on premise, SAP_BASIS 816,
 * 2026-12-14, one object of each). So the list is served and the content is not: `versions` would
 * say both.
 */
export const ADT_TYPES_ONPREM = {
  class: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'readEnhancementElements',
          'readEnhancementOptions',
          'activateTestClasses',
          'run',
          'profile',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  interface: {
    kind: 'interface',
    collection: '/sap/bc/adt/oo/interfaces',
    codes: {
      'INTF/OI': {
        main: 'INTF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  program: {
    kind: 'program',
    collection: '/sap/bc/adt/programs/programs',
    codes: {
      'PROG/P': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'readEnhancementElements',
          'readEnhancementOptions',
          'run',
          'profile',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  include: {
    kind: 'include',
    collection: '/sap/bc/adt/programs/includes',
    codes: {
      'PROG/I': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'readEnhancementElements',
          'readEnhancementOptions',
          'mainPrograms',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  functionGroup: {
    kind: 'function_group',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/F': {
        main: 'FUGR',
        parent: null,
        nameMaxLength: 26,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'readEnhancementElements',
          'readEnhancementOptions',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  functionModule: {
    kind: 'function_module',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/FF': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  functionInclude: {
    kind: 'function_include',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/I': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  package: {
    kind: 'package',
    collection: '/sap/bc/adt/packages',
    codes: {
      'DEVC/K': {
        main: 'DEVC',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  ddl: {
    kind: 'ddl',
    collection: '/sap/bc/adt/ddic/ddl/sources',
    codes: {
      'DDLS/DF': {
        main: 'DDLS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'checkCdsTestDoubles',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  table: {
    kind: 'table',
    collection: '/sap/bc/adt/ddic/tables',
    codes: {
      'TABL/DT': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 16,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  tableSettings: {
    kind: 'table_settings',
    collection: '/sap/bc/adt/ddic/db/settings',
    codes: {
      'TABL/DTT': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 16,
        operations: ['readMetadata', 'updateMetadata', 'lock', 'unlock'],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  textElements: {
    kind: 'text_elements',
    collection: '/sap/bc/adt/textelements',
    codes: {
      'PROG/PX': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 30,
        operations: ['read', 'update', 'lock', 'unlock'],
        evidence: 'system-description-s4-2025--07-typestructure',
        collection: '/sap/bc/adt/textelements/programs',
      },
      'CLAS/OCX': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: ['read', 'update', 'lock', 'unlock'],
        evidence: 'system-description-s4-2025--07-typestructure',
        collection: '/sap/bc/adt/textelements/classes',
      },
    },
  },
  structure: {
    kind: 'structure',
    collection: '/sap/bc/adt/ddic/structures',
    codes: {
      'TABL/DS': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  appendStructure: {
    kind: 'structure',
    collection: '/sap/bc/adt/ddic/structures',
    codes: {
      'TABL/DS': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  tableType: {
    kind: 'table_type',
    collection: '/sap/bc/adt/ddic/tabletypes',
    codes: {
      'TTYP/DA': {
        main: 'TTYP',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  // Each operation measured served on S/4HANA 2025 (the type-group-cycle and type-group-reads corpus cases).
  typeGroup: {
    kind: 'type_group',
    collection: '/sap/bc/adt/ddic/typegroups',
    codes: {
      'TYPE/DG': {
        main: 'TYPE',
        parent: null,
        nameMaxLength: 5,
        operations: [
          'validate',
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'versions',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  // On premise only, as measured on S/4HANA 2025 (2026-12-24, one $TMP form
  // created and deleted): validate, create, the document and the source
  // (`source/main`, JSON) read, lock and unlock, the layout read and written
  // through the ADT actions `download` and `upload`, activate (answered: a form
  // with no data provider is cancelled with SWB_TOOL 004 "Data Provider is
  // empty", which is the activation's answer) and delete under the lock. The
  // source write (`update`: a PUT of `source/main` under the lock, the JSON
  // whose `generalInformation.dataprovider` names the data provider) and the
  // data schema (`readSchema`: the action `downloadxsd`) were measured on the
  // same release on 2026-12-24, on a $TMP form with a $TMP data provider,
  // activated and deleted. The object metadata write (`updateMetadata`: a PUT
  // of the `blue:blueSource` document under the lock) was measured the same
  // day: on an active form it opens the inactive version a layout upload
  // needs. The cloud lists the collection in its discovery and is not
  // measured.
  adobeForm: {
    kind: 'adobe_form',
    collection: '/sap/bc/adt/formobjects/sfpf5f',
    codes: {
      'SFPF/5F': {
        main: 'SFPF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'validate',
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'readLayout',
          'updateLayout',
          'readSchema',
          'activate',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  // On premise only, as measured on SAP_BASIS 816 (2026-12-29, one $TMP
  // variant created and deleted): validate (a dry name check), create (a
  // `chkv:checkvariant` with the name, description and package: `201`, an
  // inactive variant with no check), the document read (`chkvv4+xml`, the
  // checks and their parameter values in `chkv:content`), lock and unlock,
  // the document written under the lock (a PUT of the whole document), activate
  // (answered `activationExecuted="true"`), the version feed and one version's
  // content (a JSON document, read on an existing variant), and delete under
  // the lock (then `404`). A check variant is its document: no `source/main`
  // is served. The cloud is not measured.
  checkVariant: {
    kind: 'check_variant',
    collection: '/sap/bc/adt/atc/checkvariants',
    codes: {
      'CHKV/TYP': {
        main: 'CHKV',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'validate',
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'versions',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  domain: {
    kind: 'domain',
    collection: '/sap/bc/adt/ddic/domains',
    codes: {
      'DOMA/DD': {
        main: 'DOMA',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versionList',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  dataElement: {
    kind: 'data_element',
    collection: '/sap/bc/adt/ddic/dataelements',
    codes: {
      'DTEL/DE': {
        main: 'DTEL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versionList',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  accessControl: {
    kind: 'access_control',
    collection: '/sap/bc/adt/acm/dcl/sources',
    codes: {
      'DCLS/DL': {
        main: 'DCLS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  behaviorDefinition: {
    kind: 'behavior_definition',
    collection: '/sap/bc/adt/bo/behaviordefinitions',
    codes: {
      'BDEF/BDO': {
        main: 'BDEF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  behaviorImplementation: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  metadataExtension: {
    kind: 'metadata_extension',
    collection: '/sap/bc/adt/ddic/ddlx/sources',
    codes: {
      'DDLX/EX': {
        main: 'DDLX',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  serviceDefinition: {
    kind: 'service_definition',
    collection: '/sap/bc/adt/ddic/srvd/sources',
    codes: {
      'SRVD/SRV': {
        main: 'SRVD',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  serviceBinding: {
    kind: 'service_binding',
    collection: '/sap/bc/adt/businessservices/bindings',
    codes: {
      'SRVB/SVB': {
        main: 'SRVB',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'getServiceBindingTypes',
          'getServiceGroup',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  scalarFunction: {
    kind: 'scalar_function',
    collection: '/sap/bc/adt/ddic/dsfd/sources',
    codes: {
      'DSFD/SCF': {
        main: 'DSFD',
        parent: null,
        nameMaxLength: 26,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  scalarFunctionImplementation: {
    kind: 'scalar_function_implementation',
    collection: '/sap/bc/adt/ddic/dsfi',
    codes: {
      'DSFI/SFI': {
        main: 'DSFI',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  transformation: {
    kind: 'transformation',
    collection: '/sap/bc/adt/xslt/transformations',
    codes: {
      'XSLT/VT': {
        main: 'XSLT',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  messageClass: {
    kind: 'message_class',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/N': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 20,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'validate',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  messageClassMessage: {
    kind: 'message_class_message',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/NN': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 3,
        operations: [
          'read',
          'readMetadata',
          'lockMessage',
          'lockClassForMessage',
          'update',
          'unlockMessages',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  featureToggle: {
    kind: 'feature_toggle',
    collection: '/sap/bc/adt/sfw/featuretoggles',
    codes: {
      'FTG2/FT': {
        main: 'FTG2',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'switchOn',
          'switchOff',
          'getRuntimeState',
          'checkState',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  applicationLog: {
    kind: 'application_log',
    collection: '/sap/bc/adt/applicationlog/objects',
    codes: {
      'APLO/TYP': {
        main: 'APLO',
        parent: null,
        nameMaxLength: 20,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  applicationJobCatalog: {
    kind: 'application_job_catalog',
    collection: '/sap/bc/adt/applicationjob/catalogs',
    codes: {
      SAJC: {
        main: 'SAJC',
        parent: null,
        nameMaxLength: 40,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  applicationJobTemplate: {
    kind: 'application_job_template',
    collection: '/sap/bc/adt/applicationjob/templates',
    codes: {
      SAJT: {
        main: 'SAJT',
        parent: null,
        nameMaxLength: 40,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  authorizationField: {
    kind: 'authorization_field',
    collection: '/sap/bc/adt/aps/iam/auth',
    codes: {
      AUTH: {
        main: 'AUTH',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
      },
    },
  },
  enhancement: {
    kind: 'enhancement',
    collection: '/sap/bc/adt/enhancements',
    codes: {
      'ENHO/XHH': {
        main: 'ENHO',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhoxhh',
      },
      'ENHO/XHB': {
        main: 'ENHO',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhoxhb',
      },
      'ENHS/XSB': {
        main: 'ENHS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-s4-2025--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhsxsb',
      },
    },
  },
  localTestClass: {
    kind: 'local_test_class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-s4-2025--07-typestructure',
  },
  localTypes: {
    kind: 'local_types',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-s4-2025--07-typestructure',
  },
  localDefinitions: {
    kind: 'local_definitions',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-s4-2025--07-typestructure',
  },
  localMacros: {
    kind: 'local_macros',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-s4-2025--07-typestructure',
  },
  request: {
    kind: 'transport',
    collection: '/sap/bc/adt/cts/transportrequests',
    codes: {},
    parent: null,
    operations: [
      'create',
      'readMetadata',
      'updateMetadata',
      'deletionCheck',
      'delete',
      'list',
      'searchConfigurations',
      'readObjects',
      'readActionLog',
      'addObject',
      'removeObject',
      'moveObjects',
      'sortAndCompress',
      'createTask',
      'changeTaskType',
    ],
    evidence: 'system-description-s4-2025--07-typestructure',
  },
} as const satisfies AdtApiTable<'s4-2025'>;

/**
 * What the library serves on **ABAP cloud** (measured on the BTP trial), API by
 * API. The same operations as {@link ADT_TYPES_ONPREM}, and this release's
 * name lengths, but for a program (`PROG/P`), an include (`PROG/I`) and a
 * feature toggle (`FTG2/FT`), each only read here, and a type group
 * (`TYPE/DG`), only validated, read and its versions listed (its create was
 * refused `403` S_DEVELOP, so no write is). The cloud has no program
 * or include of one's own — its discovery gives neither collection an
 * `app:accept`, and the create is refused (`403`, S_DEVELOP) — so they list
 * what a delivered one answers (measured): the reads, the deletion check,
 * the enhancement reads, for a program its check, versions and ABAP Unit
 * runs, and for an include its main programs (since 34.2.0). Its
 * transport is `404`, and running or profiling it is refused.
 *
 * Two operations more differ: `versions` of an include (`PROG/I`), a
 * function group (`FUGR/F`) and a service binding (`SRVB/SVB`), measured on
 * premise (34.5.0) — of the include and the function group on SAP_BASIS 7.40
 * SP04 too (34.7.0) — and `versionList` of a domain (`DOMA/DD`) and a data
 * element (`DTEL/DE`), measured on premise (34.6.0). Neither is measured on
 * ABAP cloud, so neither is listed here.
 *
 * A read is listed where the release's discovery has its endpoint. An
 * operation that changes an object (`create`, `update`, `updateMetadata`,
 * `lock`, `unlock`, `activate`, `delete`, a feature toggle's switch, and the
 * `validate` that prepares a create) is listed where the release offers it —
 * its discovery, and a measurement — and left out where a measurement on the
 * release refused it: a feature toggle (`FTG2/FT`) is only read here, while a
 * function include (`FUGR/I`) is created in its group. `typestructure`'s
 * `USER_AUTHORIZATIONS` says why a measuring user was refused, for that user
 * on that system; it explains the table, it does not fill it.
 */
export const ADT_TYPES_CLOUD = {
  class: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'readEnhancementElements',
          'readEnhancementOptions',
          'activateTestClasses',
          'run',
          'profile',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  interface: {
    kind: 'interface',
    collection: '/sap/bc/adt/oo/interfaces',
    codes: {
      'INTF/OI': {
        main: 'INTF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  program: {
    kind: 'program',
    collection: '/sap/bc/adt/programs/programs',
    codes: {
      'PROG/P': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'read',
          'source',
          'readMetadata',
          'check',
          'versions',
          'deletionCheck',
          'readEnhancementElements',
          'readEnhancementOptions',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  include: {
    kind: 'include',
    collection: '/sap/bc/adt/programs/includes',
    codes: {
      'PROG/I': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'read',
          'source',
          'readMetadata',
          'deletionCheck',
          'readEnhancementElements',
          'readEnhancementOptions',
          'mainPrograms',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  functionGroup: {
    kind: 'function_group',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/F': {
        main: 'FUGR',
        parent: null,
        nameMaxLength: 26,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
          'readEnhancementElements',
          'readEnhancementOptions',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  functionModule: {
    kind: 'function_module',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/FF': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'unitTestRun',
          'unitTestRunSync',
          'unitTestStatus',
          'unitTestResult',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  functionInclude: {
    kind: 'function_include',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/I': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  package: {
    kind: 'package',
    collection: '/sap/bc/adt/packages',
    codes: {
      'DEVC/K': {
        main: 'DEVC',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  ddl: {
    kind: 'ddl',
    collection: '/sap/bc/adt/ddic/ddl/sources',
    codes: {
      'DDLS/DF': {
        main: 'DDLS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
          'checkCdsTestDoubles',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  table: {
    kind: 'table',
    collection: '/sap/bc/adt/ddic/tables',
    codes: {
      'TABL/DT': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 16,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  tableSettings: {
    kind: 'table_settings',
    collection: '/sap/bc/adt/ddic/db/settings',
    codes: {
      'TABL/DTT': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 16,
        operations: ['readMetadata', 'updateMetadata', 'lock', 'unlock'],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  textElements: {
    kind: 'text_elements',
    collection: '/sap/bc/adt/textelements',
    codes: {
      'PROG/PX': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 30,
        operations: ['read', 'update', 'lock', 'unlock'],
        evidence: 'system-description-abap-cloud--07-typestructure',
        collection: '/sap/bc/adt/textelements/programs',
      },
      'CLAS/OCX': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: ['read', 'update', 'lock', 'unlock'],
        evidence: 'system-description-abap-cloud--07-typestructure',
        collection: '/sap/bc/adt/textelements/classes',
      },
    },
  },
  structure: {
    kind: 'structure',
    collection: '/sap/bc/adt/ddic/structures',
    codes: {
      'TABL/DS': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  appendStructure: {
    kind: 'structure',
    collection: '/sap/bc/adt/ddic/structures',
    codes: {
      'TABL/DS': {
        main: 'TABL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  tableType: {
    kind: 'table_type',
    collection: '/sap/bc/adt/ddic/tabletypes',
    codes: {
      'TTYP/DA': {
        main: 'TTYP',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  // Only what was measured served: the create answered an authorization refusal (403 S_DEVELOP), which decides nothing, so no write could be measured.
  typeGroup: {
    kind: 'type_group',
    collection: '/sap/bc/adt/ddic/typegroups',
    codes: {
      'TYPE/DG': {
        main: 'TYPE',
        parent: null,
        nameMaxLength: 5,
        operations: ['validate', 'read', 'source', 'readMetadata', 'versions'],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  domain: {
    kind: 'domain',
    collection: '/sap/bc/adt/ddic/domains',
    codes: {
      'DOMA/DD': {
        main: 'DOMA',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  dataElement: {
    kind: 'data_element',
    collection: '/sap/bc/adt/ddic/dataelements',
    codes: {
      'DTEL/DE': {
        main: 'DTEL',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  accessControl: {
    kind: 'access_control',
    collection: '/sap/bc/adt/acm/dcl/sources',
    codes: {
      'DCLS/DL': {
        main: 'DCLS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  behaviorDefinition: {
    kind: 'behavior_definition',
    collection: '/sap/bc/adt/bo/behaviordefinitions',
    codes: {
      'BDEF/BDO': {
        main: 'BDEF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  behaviorImplementation: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  metadataExtension: {
    kind: 'metadata_extension',
    collection: '/sap/bc/adt/ddic/ddlx/sources',
    codes: {
      'DDLX/EX': {
        main: 'DDLX',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  serviceDefinition: {
    kind: 'service_definition',
    collection: '/sap/bc/adt/ddic/srvd/sources',
    codes: {
      'SRVD/SRV': {
        main: 'SRVD',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  serviceBinding: {
    kind: 'service_binding',
    collection: '/sap/bc/adt/businessservices/bindings',
    codes: {
      'SRVB/SVB': {
        main: 'SRVB',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
          'transport',
          'getServiceBindingTypes',
          'getServiceGroup',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  scalarFunction: {
    kind: 'scalar_function',
    collection: '/sap/bc/adt/ddic/dsfd/sources',
    codes: {
      'DSFD/SCF': {
        main: 'DSFD',
        parent: null,
        nameMaxLength: 26,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  scalarFunctionImplementation: {
    kind: 'scalar_function_implementation',
    collection: '/sap/bc/adt/ddic/dsfi',
    codes: {
      'DSFI/SFI': {
        main: 'DSFI',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  transformation: {
    kind: 'transformation',
    collection: '/sap/bc/adt/xslt/transformations',
    codes: {
      'XSLT/VT': {
        main: 'XSLT',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  messageClass: {
    kind: 'message_class',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/N': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 20,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'validate',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  messageClassMessage: {
    kind: 'message_class_message',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/NN': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 3,
        operations: [
          'read',
          'readMetadata',
          'lockMessage',
          'lockClassForMessage',
          'update',
          'unlockMessages',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  featureToggle: {
    kind: 'feature_toggle',
    collection: '/sap/bc/adt/sfw/featuretoggles',
    codes: {
      'FTG2/FT': {
        main: 'FTG2',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'read',
          'source',
          'readMetadata',
          'check',
          'deletionCheck',
          'getRuntimeState',
          'checkState',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  applicationLog: {
    kind: 'application_log',
    collection: '/sap/bc/adt/applicationlog/objects',
    codes: {
      'APLO/TYP': {
        main: 'APLO',
        parent: null,
        nameMaxLength: 20,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  applicationJobCatalog: {
    kind: 'application_job_catalog',
    collection: '/sap/bc/adt/applicationjob/catalogs',
    codes: {
      SAJC: {
        main: 'SAJC',
        parent: null,
        nameMaxLength: 40,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  applicationJobTemplate: {
    kind: 'application_job_template',
    collection: '/sap/bc/adt/applicationjob/templates',
    codes: {
      SAJT: {
        main: 'SAJT',
        parent: null,
        nameMaxLength: 40,
        operations: ['source', 'readMetadata'],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  authorizationField: {
    kind: 'authorization_field',
    collection: '/sap/bc/adt/aps/iam/auth',
    codes: {
      AUTH: {
        main: 'AUTH',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'deletionCheck',
          'delete',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
      },
    },
  },
  enhancement: {
    kind: 'enhancement',
    collection: '/sap/bc/adt/enhancements',
    codes: {
      'ENHO/XHH': {
        main: 'ENHO',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhoxhh',
      },
      'ENHO/XHB': {
        main: 'ENHO',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhoxhb',
      },
      'ENHS/XSB': {
        main: 'ENHS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'readMetadata',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'deletionCheck',
          'delete',
          'transport',
        ],
        evidence: 'system-description-abap-cloud--07-typestructure',
        collection: '/sap/bc/adt/enhancements/enhsxsb',
      },
    },
  },
  localTestClass: {
    kind: 'local_test_class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-abap-cloud--07-typestructure',
  },
  localTypes: {
    kind: 'local_types',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-abap-cloud--07-typestructure',
  },
  localDefinitions: {
    kind: 'local_definitions',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-abap-cloud--07-typestructure',
  },
  localMacros: {
    kind: 'local_macros',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
      'transport',
    ],
    evidence: 'system-description-abap-cloud--07-typestructure',
  },
  request: {
    kind: 'transport',
    collection: '/sap/bc/adt/cts/transportrequests',
    codes: {},
    parent: null,
    operations: [
      'create',
      'readMetadata',
      'updateMetadata',
      'deletionCheck',
      'delete',
      'list',
      'searchConfigurations',
      'readObjects',
      'readActionLog',
      'addObject',
      'removeObject',
      'moveObjects',
      'sortAndCompress',
      'createTask',
      'changeTaskType',
    ],
    evidence: 'system-description-abap-cloud--07-typestructure',
  },
} as const satisfies AdtApiTable<'abap-cloud'>;

/**
 * What the library serves on **SAP_BASIS 7.40 SP04**, API by API.
 *
 * An API every member of which the legacy client refuses is absent, not
 * empty: `table`, `structure`, `domain`, `package` and the rest of the RAP and
 * DDIC objects 7.40 does not serve through ADT. An operation the legacy
 * client refuses — `deletionCheck`, `transport`, `run`, `profile` — is absent
 * from its code.
 *
 * `versions` of a program include (`PROG/I`) and a function group (`FUGR/F`)
 * is listed since 34.7.0, measured on this release (2026-12-14, one object of
 * each with a history): `…/programs/includes/{name}/source/main/versions` and
 * `…/functions/groups/{name}/source/main/versions` answered `200`, an Atom
 * feed, and the entry content read `200 text/plain`, as on premise;
 * `…/functions/groups/svim/versions` answered `404`. `…/ddic/domains/mandt/versions`,
 * `…/ddic/dataelements/mandt/versions` and `…/businessservices/bindings/x/versions`
 * (a binding `x` not known to exist) answered `404` here; the three APIs
 * are not in this table.
 */
export const ADT_TYPES_BASIS_740 = {
  class: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'delete',
          'readEnhancementElements',
          'readEnhancementOptions',
          'activateTestClasses',
          'unitTestRun',
          'unitTestRunSync',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  interface: {
    kind: 'interface',
    collection: '/sap/bc/adt/oo/interfaces',
    codes: {
      'INTF/OI': {
        main: 'INTF',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'delete',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  program: {
    kind: 'program',
    collection: '/sap/bc/adt/programs/programs',
    codes: {
      'PROG/P': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'delete',
          'readEnhancementElements',
          'readEnhancementOptions',
          'unitTestRun',
          'unitTestRunSync',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  include: {
    kind: 'include',
    collection: '/sap/bc/adt/programs/includes',
    codes: {
      'PROG/I': {
        main: 'PROG',
        parent: null,
        nameMaxLength: 40,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'validate',
          'versions',
          'delete',
          'readEnhancementElements',
          'readEnhancementOptions',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  functionGroup: {
    kind: 'function_group',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/F': {
        main: 'FUGR',
        parent: null,
        nameMaxLength: 26,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'delete',
          'readEnhancementElements',
          'readEnhancementOptions',
          'unitTestRun',
          'unitTestRunSync',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  functionModule: {
    kind: 'function_module',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/FF': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
          'delete',
          'unitTestRunSync',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  functionInclude: {
    kind: 'function_include',
    collection: '/sap/bc/adt/functions/groups',
    codes: {
      'FUGR/I': {
        main: 'FUGR',
        parent: 'functionGroup',
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'updateMetadata',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'versions',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  ddl: {
    kind: 'ddl',
    collection: '/sap/bc/adt/ddic/ddl/sources',
    codes: {
      'DDLS/DF': {
        main: 'DDLS',
        parent: null,
        nameMaxLength: 30,
        operations: [
          'create',
          'read',
          'source',
          'readMetadata',
          'update',
          'lock',
          'unlock',
          'activate',
          'check',
          'validate',
          'delete',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  messageClass: {
    kind: 'message_class',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/N': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 20,
        operations: [
          'create',
          'readMetadata',
          'lock',
          'unlock',
          'validate',
          'delete',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  messageClassMessage: {
    kind: 'message_class_message',
    collection: '/sap/bc/adt/messageclass',
    codes: {
      'MSAG/NN': {
        main: 'MSAG',
        parent: null,
        nameMaxLength: 3,
        operations: [
          'read',
          'readMetadata',
          'lockMessage',
          'lockClassForMessage',
          'update',
          'unlockMessages',
        ],
        evidence: 'system-description-basis-740--07-typestructure',
      },
    },
  },
  localTestClass: {
    kind: 'local_test_class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
    ],
    evidence: 'system-description-basis-740--07-typestructure',
  },
  localTypes: {
    kind: 'local_types',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
    ],
    evidence: 'system-description-basis-740--07-typestructure',
  },
  localDefinitions: {
    kind: 'local_definitions',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
    ],
    evidence: 'system-description-basis-740--07-typestructure',
  },
  localMacros: {
    kind: 'local_macros',
    collection: '/sap/bc/adt/oo/classes',
    codes: {},
    parent: 'class',
    operations: [
      'read',
      'source',
      'readMetadata',
      'update',
      'lock',
      'unlock',
      'activate',
      'check',
      'validate',
      'versions',
      'delete',
    ],
    evidence: 'system-description-basis-740--07-typestructure',
  },
  request: {
    kind: 'transport',
    collection: '/sap/bc/cts/transportrequests',
    codes: {},
    parent: null,
    operations: ['readMetadata', 'list'],
    evidence: 'system-description-basis-740--07-typestructure',
  },
} as const satisfies AdtApiTable<'basis-740'>;

/**
 * A release variant: `onprem` is S/4HANA 2025 on-premise, `cloud` ABAP cloud,
 * `basis740` SAP_BASIS 7.40 SP04. Declared by the consumer, never detected.
 */
export type AdtVariant = 'onprem' | 'cloud' | 'basis740';

/**
 * A system of SAP_BASIS 7.50 or later, on premise or ABAP cloud — the variant
 * a client serves when none is named. Read with the intersecting helpers
 * below, it gets what **both** tables serve.
 */
export type AdtModernVariant = Exclude<AdtVariant, 'basis740'>;

/** The table of each variant, by its name. */
export interface IAdtTypeTables {
  readonly onprem: AdtCheckedTable<typeof ADT_TYPES_ONPREM>;
  readonly cloud: AdtCheckedTable<typeof ADT_TYPES_CLOUD>;
  readonly basis740: AdtCheckedTable<typeof ADT_TYPES_BASIS_740>;
}

type TableOf<V extends AdtVariant> = IAdtTypeTables[V];

type OperationsOf<F> = F extends {
  readonly operations: readonly (infer O)[];
}
  ? O
  : never;

type CodesOf<E> = E extends { readonly codes: infer C }
  ? keyof C & string
  : never;

type CodesWith<E, Op extends AdtOperation> = E extends {
  readonly codes: infer C;
}
  ? { [K in keyof C]: [Op] extends [OperationsOf<C[K]>] ? K : never }[keyof C] &
      string
  : never;

/** Whether one code of the entry — or a codeless entry — lists all of `Op`. */
type EntryHas<E, Op extends AdtOperation> =
  E extends IAdtCodelessApiEntry<string>
    ? [Op] extends [OperationsOf<E>]
      ? true
      : false
    : [CodesWith<E, Op>] extends [never]
      ? false
      : true;

type ParentedCodesOf<E> = E extends { readonly codes: infer C }
  ? {
      [K in keyof C]: C[K] extends { readonly parent: null } ? never : K;
    }[keyof C] &
      string
  : never;

/**
 * The APIs — the client's factories — variant `V` serves. For a union of
 * variants this is already the intersection: `keyof` a union of tables names
 * the APIs every one of them holds.
 */
export type AdtApi<V extends AdtVariant> = keyof TableOf<V>;

/**
 * The type codes variant `V` serves.
 *
 * **Union semantics within the shared APIs.** For a union of variants it
 * reads the tables as one union table: the APIs every one of them serves
 * (`keyof` a union), and for those the codes *any* of them lists.
 * {@link AdtCodeOf} is the intersection.
 */
export type AdtTypeCodeOf<V extends AdtVariant> = {
  [A in AdtApi<V>]: CodesOf<TableOf<V>[A]>;
}[AdtApi<V>];

/** Every type code of any table. A code no table names is not one. */
export type AdtTypeCode = { [V in AdtVariant]: AdtTypeCodeOf<V> }[AdtVariant];

/**
 * The APIs of table `T` one code of which performs every operation of `Op` —
 * for a union of tables, **union semantics within the shared APIs**: an API
 * every table holds qualifies when one table's entry does (see
 * {@link AdtPerformingVariantsIn} for the intersecting question) —
 * or, for a codeless API, whose entry does. Operations spread across two codes
 * do not count: no single object of the API could be asked for all of them.
 */
export type AdtApiWithIn<T, Op extends AdtOperation> = {
  [A in keyof T]: EntryHas<T[A], Op> extends true ? A : never;
}[keyof T];

/**
 * {@link AdtApiWithIn} over variant `V`'s table — for a union of variants,
 * **union semantics within the shared APIs**: an API all of them serve
 * qualifies when one variant's table has it so.
 */
export type AdtApiWith<
  V extends AdtVariant,
  Op extends AdtOperation,
> = AdtApiWithIn<TableOf<V>, Op>;

/**
 * The codes of variant `V` whose facts list every operation of `Op` — for a
 * union of variants, **union semantics within the shared APIs**: a code of an
 * API all of them serve, listed with `Op` by any of them. {@link AdtCodeWith}
 * is the intersection.
 */
export type AdtTypeCodeWith<V extends AdtVariant, Op extends AdtOperation> = {
  [A in AdtApi<V>]: CodesWith<TableOf<V>[A], Op>;
}[AdtApi<V>];

/**
 * Every kind of any table — the tools' one vocabulary for objects. A union
 * over all variants by design.
 */
export type AdtObjectKind = {
  [V in AdtVariant]: {
    [A in AdtApi<V>]: TableOf<V>[A] extends { readonly kind: infer K }
      ? K
      : never;
  }[AdtApi<V>];
}[AdtVariant];

/**
 * The codes, of any table, whose API reads a source there (`source`) — a union
 * over all variants by design. A variant's own, intersected for a union of
 * variants, is `AdtCodeWith<V, 'source'>`.
 */
export type AdtSourceTypeCode = {
  [V in AdtVariant]: AdtTypeCodeWith<V, 'source'>;
}[AdtVariant];

/**
 * The codes, of any table, that live under a parent API (`FUGR/FF` and
 * `FUGR/I` under `functionGroup`): a reference to one names its parent.
 */
export type AdtParentedTypeCode = {
  [V in AdtVariant]: {
    [A in AdtApi<V>]: ParentedCodesOf<TableOf<V>[A]>;
  }[AdtApi<V>];
}[AdtVariant];

/** The main types an entry's codes state, read from their `main`. */
type MainsOf<E> = E extends { readonly codes: infer C }
  ? {
      [K in keyof C]: C[K] extends { readonly main: infer M } ? M : never;
    }[keyof C]
  : never;

/**
 * The main types of variant `V`'s codes, as the entries state them (`main`):
 * `'CLAS'`, `'DEVC'`, `'ENHO'`, `'TABL'`, …. For a union of variants it has
 * the union semantics of {@link AdtTypeCodeOf}: the APIs every one of them
 * serves, and for those the main types of the codes any of them lists.
 *
 * (`AdtMainTypeOf<C>` is the main type of one code — so the per-variant name
 * carries `Variant`.)
 */
export type AdtMainTypeOfVariant<V extends AdtVariant> = {
  [A in AdtApi<V>]: MainsOf<TableOf<V>[A]>;
}[AdtApi<V>];

/**
 * Every main type of any table: the TADIR object type of a code's
 * `R3TR <type>` (`'ENHO'` of `'ENHO/XHH'`), as each code entry states it.
 *
 * **Not an address.** `TABL` is `TABL/DT` or `TABL/DS`: every parameter that
 * builds an address takes an {@link AdtTypeCode}. Every main type of a
 * variant's table is a name of that variant's search types
 * (`AdtSearchTypeOf<V>`, recorded), so a search for the objects of a code
 * sends its entry's `main` (`….codes['DEVC/K'].main`), never a literal.
 */
export type AdtMainType = {
  [V in AdtVariant]: AdtMainTypeOfVariant<V>;
}[AdtVariant];

/**
 * The codes, of any table, whose main type is `M` — the other direction of
 * {@link AdtMainTypeOf}: `CodesOfMain<'ENHO'>` is `'ENHO/XHB' | 'ENHO/XHH'`,
 * not `'ENHS/XSB'`. A code with no `/` is its own main type, so
 * `CodesOfMain<'AUTH'>` is `'AUTH'`.
 */
export type CodesOfMain<M extends AdtMainType> = Extract<
  AdtTypeCode,
  M | `${M}/${string}`
>;

// ── Intersecting helpers ────────────────────────────────────────────────────
//
// Each variant is read on its own table, and a code, an API or an operation
// counts for a union of variants only when every one of them has it. The
// default modern variant, `'onprem' | 'cloud'`, gets what both tables serve.

type CodesOfTable<T> = { [A in keyof T]: CodesOf<T[A]> }[keyof T];

type CodesWithInTable<T, Op extends AdtOperation> = {
  [A in keyof T]: CodesWith<T[A], Op>;
}[keyof T];

/** The variants, among `Tables`' keys, whose table lists code `C`. */
type VariantsListingIn<Tables, C> = {
  [W in keyof Tables]: C extends CodesOfTable<Tables[W]> ? W : never;
}[keyof Tables];

/** The variants, among `Tables`' keys, whose table lists `Op` for code `C`. */
type VariantsWhereCodeHasIn<Tables, C, Op extends AdtOperation> = {
  [W in keyof Tables]: C extends CodesWithInTable<Tables[W], Op> ? W : never;
}[keyof Tables];

/**
 * The variants, among `Tables`' keys, whose table serves API `A`. Each key is
 * read on its own table, so nothing distributes over a union of tables.
 */
export type AdtServingVariantsIn<Tables, A extends AdtApiName> = {
  [W in keyof Tables]: A extends keyof Tables[W] ? W : never;
}[keyof Tables];

/**
 * The variants, among `Tables`' keys, one code of whose API `A` lists every
 * operation of `Op` (or, for a codeless API, whose entry does).
 */
export type AdtPerformingVariantsIn<
  Tables,
  A extends AdtApiName,
  Op extends AdtOperation,
> = {
  [W in keyof Tables]: [A] extends [AdtApiWithIn<Tables[W], Op>] ? W : never;
}[keyof Tables];

/** The codes any table of `V` lists — the candidates, each table read alone. */
type CandidateCodes<Tables, V extends keyof Tables> = {
  [W in V]: CodesOfTable<Tables[W]>;
}[V];

/** The codes any table of `V` lists `Op` for, each table read alone. */
type CandidateCodesWith<
  Tables,
  V extends keyof Tables,
  Op extends AdtOperation,
> = { [W in V]: CodesWithInTable<Tables[W], Op> }[V];

/** The codes every table of `V` among `Tables` lists: the intersection. */
export type AdtCodeOfIn<Tables, V extends keyof Tables> = {
  [C in CandidateCodes<Tables, V>]: [V] extends [VariantsListingIn<Tables, C>]
    ? C
    : never;
}[CandidateCodes<Tables, V>];

/** The codes for which every table of `V` among `Tables` lists `Op`. */
export type AdtCodeWithIn<
  Tables,
  V extends keyof Tables,
  Op extends AdtOperation,
> = {
  [C in CandidateCodesWith<Tables, V, Op>]: [V] extends [
    VariantsWhereCodeHasIn<Tables, C, Op>,
  ]
    ? C
    : never;
}[CandidateCodesWith<Tables, V, Op>];

/**
 * The codes every variant of `V` lists — for the default modern variant, the
 * codes both newer tables list. The intersecting counterpart of
 * {@link AdtTypeCodeOf}.
 */
export type AdtCodeOf<V extends AdtVariant> = AdtCodeOfIn<IAdtTypeTables, V>;

/**
 * The codes for which every variant of `V` lists every operation of `Op` —
 * the intersecting counterpart of {@link AdtTypeCodeWith}.
 */
export type AdtCodeWith<
  V extends AdtVariant,
  Op extends AdtOperation,
> = AdtCodeWithIn<IAdtTypeTables, V, Op>;
