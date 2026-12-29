// Compile-only assertions. If these stop compiling, the types regressed.
//
// The tables, recorded cell for cell: for every variant, every API, every code
// — its parent and its exact set of operations — as the I0 inventory records
// what the library serves. The equality is exact, so adding or removing one
// operation, or changing one parent, in a table fails here: the edit has to
// be made twice, on purpose. Cloud is asserted equal to on-premise except for
// one name length (`SRVD/SRV`), the program, the include, the feature toggle,
// the type group, the `versions` of `FUGR/F` and `SRVB/SVB`, and the
// `versionList` of `DOMA/DD` and `DTEL/DE`. 7.40 is recorded on its own; its
// `PROG/I` and `FUGR/F` list `versions` as on-premise does (34.7.0). Name
// lengths and collections are not recorded here: the conformance check in `@mcp-abap-adt/adt-clients` holds them to the
// releases' recorded answers.

import type {
  ADT_TYPES_BASIS_740,
  ADT_TYPES_CLOUD,
  ADT_TYPES_ONPREM,
  AdtApiWithIn,
} from '../adt/AdtTypeTables';
import type { AdtOperations } from '../adt/IAdtTypeTable';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type OperationsOf<F> = F extends {
  readonly operations: readonly (infer O)[];
}
  ? O
  : never;

/** API → code → `{ parent, operations }`; a codeless API → its entry's. */
type Recorded<T> = {
  -readonly [A in keyof T]: T[A] extends {
    readonly operations: AdtOperations;
    readonly parent: infer P;
  }
    ? { parent: P; operations: OperationsOf<T[A]> }
    : T[A] extends { readonly codes: infer C }
      ? {
          -readonly [K in keyof C]: {
            parent: C[K] extends { readonly parent: infer P } ? P : never;
            operations: OperationsOf<C[K]>;
          };
        }
      : never;
};

/** A table with the named fields removed at every depth. */
type Without<T, F extends PropertyKey> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { -readonly [K in keyof T as K extends F ? never : K]: Without<T[K], F> }
    : T;

type RecordedOnPremise = {
  class: {
    'CLAS/OC': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'activateTestClasses'
        | 'run'
        | 'profile'
        | 'unitTestRun'
        | 'unitTestRunSync'
        | 'unitTestStatus'
        | 'unitTestResult';
    };
  };
  interface: {
    'INTF/OI': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  program: {
    'PROG/P': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'run'
        | 'profile'
        | 'unitTestRun'
        | 'unitTestRunSync'
        | 'unitTestStatus'
        | 'unitTestResult';
    };
  };
  include: {
    'PROG/I': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'mainPrograms';
    };
  };
  functionGroup: {
    'FUGR/F': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'unitTestRun'
        | 'unitTestRunSync'
        | 'unitTestStatus'
        | 'unitTestResult';
    };
  };
  functionModule: {
    'FUGR/FF': {
      parent: 'functionGroup';
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'unitTestRun'
        | 'unitTestRunSync'
        | 'unitTestStatus'
        | 'unitTestResult';
    };
  };
  functionInclude: {
    'FUGR/I': {
      parent: 'functionGroup';
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete';
    };
  };
  package: {
    'DEVC/K': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'check'
        | 'validate'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  ddl: {
    'DDLS/DF': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'checkCdsTestDoubles';
    };
  };
  table: {
    'TABL/DT': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  tableSettings: {
    'TABL/DTT': {
      parent: null;
      operations: 'readMetadata' | 'updateMetadata' | 'lock' | 'unlock';
    };
  };
  textElements: {
    'PROG/PX': {
      parent: null;
      operations: 'read' | 'update' | 'lock' | 'unlock';
    };
    'CLAS/OCX': {
      parent: null;
      operations: 'read' | 'update' | 'lock' | 'unlock';
    };
  };
  structure: {
    'TABL/DS': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  appendStructure: {
    'TABL/DS': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  tableType: {
    'TTYP/DA': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  domain: {
    'DOMA/DD': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versionList'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  dataElement: {
    'DTEL/DE': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versionList'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  accessControl: {
    'DCLS/DL': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  behaviorDefinition: {
    'BDEF/BDO': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  behaviorImplementation: {
    'CLAS/OC': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  metadataExtension: {
    'DDLX/EX': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  serviceDefinition: {
    'SRVD/SRV': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  serviceBinding: {
    'SRVB/SVB': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport'
        | 'getServiceBindingTypes'
        | 'getServiceGroup';
    };
  };
  scalarFunction: {
    'DSFD/SCF': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  scalarFunctionImplementation: {
    'DSFI/SFI': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  typeGroup: {
    'TYPE/DG': {
      parent: null;
      operations:
        | 'validate'
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'versions'
        | 'delete';
    };
  };
  adobeForm: {
    'SFPF/5F': {
      parent: null;
      operations:
        | 'validate'
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'readLayout'
        | 'updateLayout'
        | 'readSchema'
        | 'activate'
        | 'delete';
    };
  };
  checkVariant: {
    'CHKV/TYP': {
      parent: null;
      operations:
        | 'validate'
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'versions'
        | 'delete';
    };
  };
  transformation: {
    'XSLT/VT': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  messageClass: {
    'MSAG/N': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'validate'
        | 'deletionCheck'
        | 'delete';
    };
  };
  messageClassMessage: {
    'MSAG/NN': {
      parent: null;
      operations:
        | 'read'
        | 'readMetadata'
        | 'lockMessage'
        | 'lockClassForMessage'
        | 'update'
        | 'unlockMessages';
    };
  };
  featureToggle: {
    'FTG2/FT': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'deletionCheck'
        | 'delete'
        | 'switchOn'
        | 'switchOff'
        | 'getRuntimeState'
        | 'checkState';
    };
  };
  applicationLog: {
    'APLO/TYP': {
      parent: null;
      operations: 'source' | 'readMetadata';
    };
  };
  applicationJobCatalog: {
    SAJC: {
      parent: null;
      operations: 'source' | 'readMetadata';
    };
  };
  applicationJobTemplate: {
    SAJT: {
      parent: null;
      operations: 'source' | 'readMetadata';
    };
  };
  authorizationField: {
    AUTH: {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'deletionCheck'
        | 'delete';
    };
  };
  enhancement: {
    'ENHO/XHH': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
    'ENHO/XHB': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
    'ENHS/XSB': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'deletionCheck'
        | 'delete'
        | 'transport';
    };
  };
  localTestClass: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete'
      | 'transport';
  };
  localTypes: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete'
      | 'transport';
  };
  localDefinitions: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete'
      | 'transport';
  };
  localMacros: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete'
      | 'transport';
  };
  request: {
    parent: null;
    operations:
      | 'create'
      | 'readMetadata'
      | 'updateMetadata'
      | 'deletionCheck'
      | 'delete'
      | 'list'
      | 'searchConfigurations'
      | 'readObjects'
      | 'readActionLog'
      | 'addObject'
      | 'removeObject'
      | 'moveObjects'
      | 'sortAndCompress'
      | 'createTask'
      | 'changeTaskType';
  };
};

// ABAP cloud has no program or include of one's own (no `app:accept` in its
// discovery, the create refused `403` S_DEVELOP): both list what a delivered
// one answers, as measured — no change, no transport (`404`), no run or
// profile (refused). A feature toggle is only read: its create is refused
// (`403`), so nothing that changes one is listed.
type Flat<T> = { [K in keyof T]: T[K] };
type RecordedCloud = Flat<
  Omit<
    RecordedOnPremise,
    | 'program'
    | 'include'
    | 'featureToggle'
    | 'typeGroup'
    | 'adobeForm'
    | 'checkVariant'
    | 'functionGroup'
    | 'serviceBinding'
    | 'domain'
    | 'dataElement'
  > & {
    // A type group: only what was measured served; the create answered an
    // authorization refusal (403 S_DEVELOP), so no write could be measured.
    typeGroup: {
      'TYPE/DG': {
        parent: null;
        operations:
          | 'validate'
          | 'read'
          | 'source'
          | 'readMetadata'
          | 'versions';
      };
    };
    featureToggle: {
      'FTG2/FT': {
        parent: null;
        operations: Exclude<
          RecordedOnPremise['featureToggle']['FTG2/FT']['operations'],
          | 'create'
          | 'update'
          | 'updateMetadata'
          | 'lock'
          | 'unlock'
          | 'activate'
          | 'validate'
          | 'delete'
          | 'switchOn'
          | 'switchOff'
        >;
      };
    };
    program: {
      'PROG/P': {
        parent: null;
        operations:
          | 'read'
          | 'source'
          | 'readMetadata'
          | 'check'
          | 'versions'
          | 'deletionCheck'
          | 'readEnhancementElements'
          | 'readEnhancementOptions'
          | 'unitTestRun'
          | 'unitTestRunSync'
          | 'unitTestStatus'
          | 'unitTestResult';
      };
    };
    include: {
      'PROG/I': {
        parent: null;
        operations:
          | 'read'
          | 'source'
          | 'readMetadata'
          | 'deletionCheck'
          | 'readEnhancementElements'
          | 'readEnhancementOptions'
          | 'mainPrograms';
      };
    };
    // A function group's and a service binding's versions are measured on
    // premise (2026-12-14) — the function group's on 7.40 SP04 too (34.7.0)
    // — and not measured on ABAP cloud; the cloud lists everything else
    // alike.
    functionGroup: {
      'FUGR/F': {
        parent: null;
        operations: Exclude<
          RecordedOnPremise['functionGroup']['FUGR/F']['operations'],
          'versions'
        >;
      };
    };
    serviceBinding: {
      'SRVB/SVB': {
        parent: null;
        operations: Exclude<
          RecordedOnPremise['serviceBinding']['SRVB/SVB']['operations'],
          'versions'
        >;
      };
    };
    // A domain's and a data element's version list is measured on premise
    // (2026-12-14) and not on ABAP cloud (on 7.40 both feeds answered `404`
    // for `MANDT`, and its table has neither API); the cloud lists everything
    // else alike.
    domain: {
      'DOMA/DD': {
        parent: null;
        operations: Exclude<
          RecordedOnPremise['domain']['DOMA/DD']['operations'],
          'versionList'
        >;
      };
    };
    dataElement: {
      'DTEL/DE': {
        parent: null;
        operations: Exclude<
          RecordedOnPremise['dataElement']['DTEL/DE']['operations'],
          'versionList'
        >;
      };
    };
  }
>;

type RecordedBasis740 = {
  class: {
    'CLAS/OC': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'delete'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'activateTestClasses'
        | 'unitTestRun'
        | 'unitTestRunSync';
    };
  };
  interface: {
    'INTF/OI': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'delete';
    };
  };
  program: {
    'PROG/P': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'delete'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'unitTestRun'
        | 'unitTestRunSync';
    };
  };
  include: {
    'PROG/I': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'validate'
        | 'versions'
        | 'delete'
        | 'readEnhancementElements'
        | 'readEnhancementOptions';
    };
  };
  functionGroup: {
    'FUGR/F': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'delete'
        | 'readEnhancementElements'
        | 'readEnhancementOptions'
        | 'unitTestRun'
        | 'unitTestRunSync';
    };
  };
  functionModule: {
    'FUGR/FF': {
      parent: 'functionGroup';
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions'
        | 'delete'
        | 'unitTestRunSync';
    };
  };
  functionInclude: {
    'FUGR/I': {
      parent: 'functionGroup';
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'updateMetadata'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'versions';
    };
  };
  ddl: {
    'DDLS/DF': {
      parent: null;
      operations:
        | 'create'
        | 'read'
        | 'source'
        | 'readMetadata'
        | 'update'
        | 'lock'
        | 'unlock'
        | 'activate'
        | 'check'
        | 'validate'
        | 'delete';
    };
  };
  messageClass: {
    'MSAG/N': {
      parent: null;
      operations:
        | 'create'
        | 'readMetadata'
        | 'lock'
        | 'unlock'
        | 'validate'
        | 'delete';
    };
  };
  messageClassMessage: {
    'MSAG/NN': {
      parent: null;
      operations:
        | 'read'
        | 'readMetadata'
        | 'lockMessage'
        | 'lockClassForMessage'
        | 'update'
        | 'unlockMessages';
    };
  };
  localTestClass: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete';
  };
  localTypes: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete';
  };
  localDefinitions: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete';
  };
  localMacros: {
    parent: 'class';
    operations:
      | 'read'
      | 'source'
      | 'readMetadata'
      | 'update'
      | 'lock'
      | 'unlock'
      | 'activate'
      | 'check'
      | 'validate'
      | 'versions'
      | 'delete';
  };
  request: {
    parent: null;
    operations: 'readMetadata' | 'list';
  };
};

export type RecordedTables = [
  Assert<Equal<Recorded<typeof ADT_TYPES_ONPREM>, RecordedOnPremise>>,
  Assert<Equal<Recorded<typeof ADT_TYPES_CLOUD>, RecordedCloud>>,
  Assert<Equal<Recorded<typeof ADT_TYPES_BASIS_740>, RecordedBasis740>>,
];

// Cloud is on-premise but for the evidence it cites, one name length, the
// program, the include, the feature toggle, the type group, the Adobe form
// and the check variant (on premise only: the cloud is not measured), the
// `versions`
// of a function group and a service binding, and the `versionList` of a
// domain and a data element (each measured on premise, the function group's
// `versions` on 7.40 SP04 too, none on ABAP cloud).
type Shared<T> = Omit<
  T,
  | 'program'
  | 'include'
  | 'featureToggle'
  | 'typeGroup'
  | 'adobeForm'
  | 'checkVariant'
>;

/** An operations tuple without `Op`, its order kept. */
type DropOperation<T, Op> = T extends readonly [infer H, ...infer R]
  ? H extends Op
    ? DropOperation<R, Op>
    : readonly [H, ...DropOperation<R, Op>]
  : readonly [];

/**
 * The codes whose version operation is not measured on ABAP cloud, each with
 * that one operation: `versions` (34.5.0; `FUGR/F` measured on 7.40 SP04 too,
 * 34.7.0), `versionList` (34.6.0).
 */
type NotOnCloudVersions = {
  'FUGR/F': 'versions';
  'SRVB/SVB': 'versions';
  'DOMA/DD': 'versionList';
  'DTEL/DE': 'versionList';
};

/**
 * Table `T` with each code of {@link NotOnCloudVersions} short of its one
 * operation there, and nothing else changed: another operation of the code,
 * and another code of the same API, are still compared whole.
 */
type AsCloudVersions<T> = {
  [A in keyof T]: {
    [F in keyof T[A]]: F extends 'codes'
      ? {
          [C in keyof T[A][F]]: C extends keyof NotOnCloudVersions
            ? {
                [G in keyof T[A][F][C]]: G extends 'operations'
                  ? DropOperation<T[A][F][C][G], NotOnCloudVersions[C]>
                  : T[A][F][C][G];
              }
            : T[A][F][C];
        }
      : T[A][F];
  };
};

export type CloudIsOnPremise = [
  Assert<
    Equal<
      Shared<Without<typeof ADT_TYPES_CLOUD, 'evidence' | 'nameMaxLength'>>,
      Shared<
        AsCloudVersions<
          Without<typeof ADT_TYPES_ONPREM, 'evidence' | 'nameMaxLength'>
        >
      >
    >
  >,
  Assert<
    Equal<
      Omit<
        Shared<Without<typeof ADT_TYPES_CLOUD, 'evidence'>>,
        'serviceDefinition'
      >,
      Omit<
        Shared<AsCloudVersions<Without<typeof ADT_TYPES_ONPREM, 'evidence'>>>,
        'serviceDefinition'
      >
    >
  >,
];

// `AdtApiWithIn` asks one code for every operation: spread across two codes,
// they do not make the API qualify.
type Spread = {
  readonly enhancement: {
    readonly kind: 'enhancement';
    readonly collection: '/sap/bc/adt/enhancements';
    readonly codes: {
      readonly 'ENHO/XHH': {
        readonly parent: null;
        readonly nameMaxLength: 30;
        readonly operations: readonly ['read'];
        readonly evidence: 'system-description-s4-2025--07-typestructure';
      };
      readonly 'ENHO/XHB': {
        readonly parent: null;
        readonly nameMaxLength: 30;
        readonly operations: readonly ['delete'];
        readonly evidence: 'system-description-s4-2025--07-typestructure';
      };
    };
  };
};

export type OneCodeHasAll = [
  Assert<Equal<AdtApiWithIn<Spread, 'read'>, 'enhancement'>>,
  Assert<Equal<AdtApiWithIn<Spread, 'delete'>, 'enhancement'>>,
  Assert<Equal<AdtApiWithIn<Spread, 'read' | 'delete'>, never>>,
];
