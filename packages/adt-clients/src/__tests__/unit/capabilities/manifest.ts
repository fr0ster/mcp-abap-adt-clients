/**
 * What every handler this package hands out is supposed to be able to do.
 *
 * **Authored from ADT, not from the code.** A manifest derived from each
 * class's `implements` clause would agree with the code by construction and
 * prove nothing; the point of these checks is to name the places where the code
 * and the truth disagree. So when a check fails, the manifest is the claim and
 * the handler is what gets fixed — unless the manifest itself turns out to be
 * wrong about ADT, in which case the entry changes and the reason is written
 * down here.
 *
 * The subject is the **factory return type**, never the concrete class. A
 * consumer never names `AdtClass`; it calls `client.getClass()`, and that
 * method's declared return type is the contract it receives. Measured
 * 2026-08-14: 37 getters on `AdtClient` against 18 handler classes exported
 * from the package root, so a class-based check would be blind to 19 handlers
 * as well as to every getter's own type.
 */

import type { AdtClient } from '../../../clients/AdtClient';

/** The atoms, and the methods each one is. */
export const ATOM_METHODS = {
  creatable: ['create'],
  readable: ['read'],
  metadataReadable: ['readMetadata'],
  enhancementHost: ['readEnhancementElements', 'readEnhancementOptions'],
  includeEnhancementHost: ['readEnhancementElements', 'readEnhancementOptions'],
  mainProgramsReadable: ['readMainPrograms'],
  updatable: ['update'],
  metadataUpdatable: ['updateMetadata'],
  deletable: ['delete', 'checkDeletion'],
  lockedDeletable: ['delete'],
  validatable: ['validate'],
  checkable: ['check'],
  workingAreaCheckable: ['checkWorkingArea'],
  activatable: ['activate'],
  lockable: ['lock', 'unlock'],
  versionable: ['getVersions', 'getVersionSource'],
  versionListable: ['getVersions'],
  transportAware: ['readTransport'],
  layoutReadable: ['readLayout'],
  layoutUpdatable: ['updateLayout'],
  schemaReadable: ['readSchema'],
} as const;

export type Atom = keyof typeof ATOM_METHODS;

/** Everything an ADT object handler can be. */
const FULL = [
  'creatable',
  'readable',
  'metadataReadable',
  'updatable',
  'deletable',
  'validatable',
  'checkable',
  'activatable',
  'lockable',
  'versionable',
  'transportAware',
] as const;

/**
 * One request a method must make.
 *
 * A bare string means the capability's own verb — `create` POSTs, `update`
 * PUTs. A pair is for an operation whose chain mixes them: `unitTest.create`
 * POSTs the container class and then **PUT**s the tests into its include, and a
 * list under one implied verb could not say so, so the second half went
 * unchecked. Found in review, 2026-08-15.
 */
export type RequestSpec =
  | string
  | { readonly method: string; readonly path: string };

export interface HandlerEntry {
  /** How a consumer reaches it. The closure hides any arguments the getter takes. */
  /**
   * Typed for the on-premise client, the widest the tables serve: a modern
   * factory (`(c: AdtClient) => …`) takes it, and one the on-premise table
   * alone serves (`getAdobeForm`) is written for it.
   */
  factory: (client: AdtClient<'onprem'>) => unknown;
  /** Enough config for every method the entry claims. */
  config: Record<string, unknown>;
  /**
   * The ADT resource this object **is**, so a check can ask whether a method
   * addressed it — not merely whether it used the right verb. A chain that
   * PUTs the wrong include still PUTs.
   */
  subject: string;
  /** For a handler whose subject is a part of its object: which part. */
  include?: string;
  /**
   * The request each method makes, by resource — the ADT path it must address.
   *
   * Six review rounds went into arriving at this rather than a rule. Every
   * attempt to describe the right resource by its *shape* — under the subject,
   * ending in `/versions`, containing `/validation` — was satisfied by a path
   * that was not the resource: `…/testclasses/wrong/versions` ends the same
   * way, a class validated against the domain endpoint contains `/validation`,
   * a lock on an include sits under its class. So nothing is described here;
   * everything is named.
   *
   * A list where the operation genuinely addresses more than one resource, and
   * **all** of them are required — a behaviour implementation writes the
   * class's main source and then the implementation include, and naming only
   * the first let the second disappear unnoticed.
   *
   * A method absent from this map is one the generic fixture cannot drive to
   * its request; those are listed in `VERB_NOT_REACHED` in `behaviour.test.ts`
   * and never reach this check. `getVersionSource` is absent everywhere: it
   * fetches the content URI it was handed, which is not the object's path.
   */
  /**
   * Where **this** object's version list lives.
   *
   * A suffix rule is not enough — `…/testclasses/wrong/versions` ends the same
   * way — and the paths differ by object anyway: a class reads
   * `includes/main/versions`, most source objects `source/main/versions`, an
   * include just `versions` under itself. Found in review, 2026-08-15.
   */
  requests?: Readonly<Record<string, RequestSpec | readonly RequestSpec[]>>;
  /** What ADT gives this object. */
  capabilities: readonly Atom[];
  /** Why this set, when the set is not the full one. */
  why?: string;
  /**
   * What the entry's `update` takes beyond `source` and `lockHandle`, for a
   * write whose options name more than those two (a message: the class
   * document it is written into and both handles, C7 of #304).
   */
  updateOptions?: Readonly<Record<string, unknown>>;
}

/**
 * `as const satisfies` is load-bearing, not style.
 *
 * `satisfies` checks each entry against {@link HandlerEntry} while `as const`
 * keeps the literal types — the capability tuples and, crucially, each
 * factory's real return type. `shape.ts` derives its whole compile-time check
 * from this object, so there is **one** list rather than two hand-maintained
 * ones that can drift. An earlier version had two, and a comment claiming a
 * check that kept them together; the check did not exist.
 */
export const HANDLERS = {
  // ── Source objects: the full set ─────────────────────────────────────────
  class: {
    factory: (c: AdtClient) => c.getClass(),
    subject: '/sap/bc/adt/oo/classes/ZCL_GUARD',
    config: {
      source: 'CLASS zcl_guard DEFINITION PUBLIC. ENDCLASS.',
      className: 'ZCL_GUARD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      readEnhancementElements:
        '/sap/bc/adt/oo/classes/zcl_guard/source/main/enhancements/elements',
      readEnhancementOptions:
        '/sap/bc/adt/oo/classes/zcl_guard/enhancements/options',
      create: '/sap/bc/adt/oo/classes',
      read: '/sap/bc/adt/oo/classes/zcl_guard/source/main',
      readMetadata: '/sap/bc/adt/oo/classes/ZCL_GUARD',
      update: '/sap/bc/adt/oo/classes/zcl_guard/source/main',
      updateMetadata: '/sap/bc/adt/oo/classes/zcl_guard',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/oo/validation/objectname',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zcl_guard',
      unlock: '/sap/bc/adt/oo/classes/zcl_guard',
      getVersions: '/sap/bc/adt/oo/classes/zcl_guard/includes/main/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZCL_GUARD/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable', 'enhancementHost'],
  },
  interface: {
    factory: (c: AdtClient) => c.getInterface(),
    subject: '/sap/bc/adt/oo/interfaces/ZIF_GUARD',
    config: {
      source: 'INTERFACE zif_guard PUBLIC. ENDINTERFACE.',
      interfaceName: 'ZIF_GUARD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/oo/interfaces',
      read: '/sap/bc/adt/oo/interfaces/zif_guard/source/main',
      readMetadata: '/sap/bc/adt/oo/interfaces/ZIF_GUARD',
      update: '/sap/bc/adt/oo/interfaces/zif_guard/source/main',
      updateMetadata: '/sap/bc/adt/oo/interfaces/zif_guard',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/oo/validation/objectname',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/interfaces/zif_guard',
      unlock: '/sap/bc/adt/oo/interfaces/ZIF_GUARD',
      getVersions: '/sap/bc/adt/oo/interfaces/zif_guard/source/main/versions',
      readTransport: '/sap/bc/adt/oo/interfaces/ZIF_GUARD/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  include: {
    factory: (c: AdtClient) => c.getInclude(),
    subject: '/sap/bc/adt/programs/includes/ZGUARD_INC',
    config: {
      source: '" guard',
      includeName: 'ZGUARD_INC',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      readEnhancementElements:
        '/sap/bc/adt/programs/includes/zguard_inc/source/main/enhancements/elements',
      readEnhancementOptions:
        '/sap/bc/adt/programs/includes/zguard_inc/enhancements/options',
      readMainPrograms: '/sap/bc/adt/programs/includes/zguard_inc/mainprograms',
      create: '/sap/bc/adt/programs/includes',
      read: '/sap/bc/adt/programs/includes/zguard_inc/source/main',
      readMetadata: '/sap/bc/adt/programs/includes/zguard_inc',
      update: '/sap/bc/adt/programs/includes/zguard_inc/source/main',
      updateMetadata: '/sap/bc/adt/programs/includes/zguard_inc',
      // The manifest was wrong about ADT here, and the handler was written to
      // match it: an include's delete went to `DELETE …/includes/<name>` with a
      // `lockHandle`, on the belief that a deletion needs a lock. It does not —
      // a lock is what an *update* needs, and an existing one blocks a delete.
      // The endpoint answered `400 Parameter lockHandle could not be found` to
      // every cleanup, because nothing locks an object in order to remove it.
      // Measured on premise (BASIS 816), no lock taken and no stateful session:
      // `POST /deletion/check` → `del:isDeletable="true" adtcore:type="PROG/I"`,
      // then `POST /deletion/delete` → `del:isDeleted="true"`. Same service as
      // every other type, so the entry now says what they say.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/includes/validation',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/programs/includes/zguard_inc',
      unlock: '/sap/bc/adt/programs/includes/zguard_inc',
      getVersions:
        '/sap/bc/adt/programs/includes/zguard_inc/source/main/versions',
    },
    why:
      'A PROG/I include is not checkable or transport-aware here because ' +
      'nothing measured says it is. Discovery lists the collection and a ' +
      'captured Eclipse create shows the whole chain — create, lock, write ' +
      'source, unlock, activate — and no checkrun or transport call appears ' +
      'in it. Additive the moment one is measured. Its version feed was ' +
      'measured on premise (2026-12-14): `…/source/main/versions`, each ' +
      "entry's content text/plain.",
    capabilities: [
      'includeEnhancementHost',
      'mainProgramsReadable',
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'deletable',
      'validatable',
      'activatable',
      'lockable',
      'metadataUpdatable',
      'versionable',
    ],
  },
  program: {
    factory: (c: AdtClient) => c.getProgram(),
    subject: '/sap/bc/adt/programs/programs/ZGUARD',
    config: {
      source: 'REPORT zguard.',
      programName: 'ZGUARD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      readEnhancementElements:
        '/sap/bc/adt/programs/programs/zguard/source/main/enhancements/elements',
      readEnhancementOptions:
        '/sap/bc/adt/programs/programs/zguard/enhancements/options',
      create: '/sap/bc/adt/programs/programs',
      read: '/sap/bc/adt/programs/programs/ZGUARD/source/main',
      readMetadata: '/sap/bc/adt/programs/programs/ZGUARD',
      update: '/sap/bc/adt/programs/programs/zguard/source/main',
      updateMetadata: '/sap/bc/adt/programs/programs/zguard',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/programs/validation',
      check: '/sap/bc/adt/checkruns',
      checkWorkingArea: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/programs/programs/zguard',
      unlock: '/sap/bc/adt/programs/programs/zguard',
      getVersions: '/sap/bc/adt/programs/programs/ZGUARD/source/main/versions',
      readTransport: '/sap/bc/adt/programs/programs/ZGUARD/transport',
    },
    // `updateMetadata` is on premise only: the cloud table lists no
    // `updateMetadata` for `PROG/P`, so its gate refuses the default variant
    // at compile time. The handler offers it, and ADT gives it on premise.
    capabilities: [
      ...FULL,
      'workingAreaCheckable',
      'metadataUpdatable',
      'enhancementHost',
    ],
  },
  ddl: {
    factory: (c: AdtClient) => c.getDdl(),
    subject: '/sap/bc/adt/ddic/ddl/sources/ZGUARD_DDL',
    config: {
      source: 'define view zguard_ddl as select from t000 { mandt }',
      ddlName: 'ZGUARD_DDL',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/ddl/sources',
      read: '/sap/bc/adt/ddic/ddl/sources/ZGUARD_DDL/source/main',
      update: '/sap/bc/adt/ddic/ddl/sources/zguard_ddl/source/main',
      updateMetadata: '/sap/bc/adt/ddic/ddl/sources/zguard_ddl',
      readMetadata: '/sap/bc/adt/ddic/ddl/sources/ZGUARD_DDL',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/ddl/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/ddl/sources/zguard_ddl',
      unlock: '/sap/bc/adt/ddic/ddl/sources/zguard_ddl',
      getVersions:
        // ADT's own rel=versions link; /source/main/versions answered 404 'No
        // suitable resource found' on an on-premise and a cloud system.
        '/sap/bc/adt/ddic/ddl/sources/zguard_ddl/versions',
      readTransport: '/sap/bc/adt/ddic/ddl/sources/ZGUARD_DDL/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  table: {
    factory: (c: AdtClient) => c.getTable(),
    subject: '/sap/bc/adt/ddic/tables/ZGUARD_TAB',
    config: {
      source: "@EndUserText.label: 'guard'\ndefine table zguard_tab {}",
      tableName: 'ZGUARD_TAB',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/tables',
      read: '/sap/bc/adt/ddic/tables/ZGUARD_TAB/source/main',
      update: '/sap/bc/adt/ddic/tables/zguard_tab/source/main',
      updateMetadata: '/sap/bc/adt/ddic/tables/zguard_tab',
      readMetadata: '/sap/bc/adt/ddic/tables/ZGUARD_TAB',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/tables/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/tables/ZGUARD_TAB',
      unlock: '/sap/bc/adt/ddic/tables/ZGUARD_TAB',
      getVersions: '/sap/bc/adt/ddic/tables/ZGUARD_TAB/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/tables/ZGUARD_TAB/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  tableSettings: {
    factory: (c: AdtClient) => c.getTableSettings(),
    subject: '/sap/bc/adt/ddic/db/settings/ZGUARD_TAB',
    config: {
      tableName: 'ZGUARD_TAB',
      description: 'guard',
      settings: {
        dataClassCategory: 'APPL0',
        sizeCategory: '0',
        buffering: { allowed: 'N', type: '', areaKeyFields: 0 },
        storageType: 'C',
        sharingType: '',
        loadUnit: '',
        translation: {
          value: '',
          isVisible: false,
          isEditable: false,
          granularity: '2',
        },
        loggingEnabled: false,
      },
    },
    requests: {
      readMetadata: '/sap/bc/adt/ddic/db/settings/zguard_tab',
      updateMetadata: '/sap/bc/adt/ddic/db/settings/zguard_tab',
      lock: '/sap/bc/adt/ddic/db/settings/zguard_tab',
      unlock: '/sap/bc/adt/ddic/db/settings/zguard_tab',
    },
    // The write is `IAdtTableSettingsUpdatable.updateMetadata`, not
    // `IAdtMetadataUpdatable`: its body is the config and its lock handle is
    // required. No atom here names it, because the method compares
    // bivariantly — every metadata writer would "offer" it too — so it is
    // checked by its own tests (`unit/core/tableSettings`), and `requests`
    // still names its address.
    capabilities: ['metadataReadable', 'lockable'],
    why: "a table's technical settings (TABL/DTT): their own resource and lock, created, activated and deleted with the table; the write takes its body from the config (interfaces-adt 28.0.0, decision 49)",
  },
  textElements: {
    factory: (c: AdtClient) => c.getTextElements(),
    subject: '/sap/bc/adt/textelements/programs/ZGUARD_PROG',
    config: {
      objectKind: 'program',
      objectName: 'ZGUARD_PROG',
      part: 'symbols',
      symbols: [{ key: '001', text: 'guard', maxLength: 5 }],
    },
    requests: {
      read: '/sap/bc/adt/textelements/programs/zguard_prog/source/symbols',
      update: '/sap/bc/adt/textelements/programs/zguard_prog/source/symbols',
      lock: '/sap/bc/adt/textelements/programs/zguard_prog',
      unlock: '/sap/bc/adt/textelements/programs/zguard_prog',
    },
    // The read is `IAdtTextElementsReadable.read` and the write
    // `IAdtTextElementsUpdatable.update`, not `IAdtReadable` / `IAdtUpdatable`:
    // the config names the part, a class only `symbols`, and the write's body
    // is the config with its lock handle required. They are checked by their
    // own tests (`unit/core/textElements`), and `requests` still names their
    // addresses.
    capabilities: ['lockable'],
    why: "a program's, a class's or a function group's text elements (PROG/PX, CLAS/OCX): their own resource and TEXT lock, one part per write, activated together with the object (interfaces-adt 30.0.0, decision 50)",
  },
  structure: {
    factory: (c: AdtClient) => c.getStructure(),
    subject: '/sap/bc/adt/ddic/structures/ZGUARD_STRU',
    config: {
      source: 'define structure zguard_stru {}',
      structureName: 'ZGUARD_STRU',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/structures',
      read: '/sap/bc/adt/ddic/structures/ZGUARD_STRU/source/main',
      update: '/sap/bc/adt/ddic/structures/zguard_stru/source/main',
      updateMetadata: '/sap/bc/adt/ddic/structures/zguard_stru',
      readMetadata: '/sap/bc/adt/ddic/structures/ZGUARD_STRU',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/structures/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/structures/zguard_stru',
      unlock: '/sap/bc/adt/ddic/structures/zguard_stru',
      getVersions:
        '/sap/bc/adt/ddic/structures/ZGUARD_STRU/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/structures/ZGUARD_STRU/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  tableType: {
    factory: (c: AdtClient) => c.getTableType(),
    subject: '/sap/bc/adt/ddic/tabletypes/ZGUARD_TTYP',
    config: {
      source: 'define table type zguard_ttyp of zguard_stru;',
      rowTypeName: 'ZGUARD_STRU',
      tableTypeName: 'ZGUARD_TTYP',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/tabletypes',
      readMetadata: '/sap/bc/adt/ddic/tabletypes/ZGUARD_TTYP',
      updateMetadata: '/sap/bc/adt/ddic/tabletypes/zguard_ttyp',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/tabletypes/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/tabletypes/ZGUARD_TTYP',
      unlock: '/sap/bc/adt/ddic/tabletypes/ZGUARD_TTYP',
      getVersions:
        // A table type has no /source/main (discovery documents none for it on
        // an on-premise or a cloud system); its rel=versions link is on the
        // object, and <object>/versions answered 200 on both.
        '/sap/bc/adt/ddic/tabletypes/zguard_ttyp/versions',
      readTransport: '/sap/bc/adt/ddic/tabletypes/ZGUARD_TTYP/transport',
    },
    // Not FULL since 36.0.0: a table type is its own document and has no source,
    // so it composes the metadata pair rather than `readable`/`updatable`.
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
  },
  accessControl: {
    factory: (c: AdtClient) => c.getAccessControl(),
    subject: '/sap/bc/adt/acm/dcl/sources/ZGUARD_DCL',
    config: {
      source: "@EndUserText.label: 'guard'\ndefine role zguard_dcl {}",
      accessControlName: 'ZGUARD_DCL',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/acm/dcl/sources',
      read: '/sap/bc/adt/acm/dcl/sources/zguard_dcl/source/main',
      readMetadata: '/sap/bc/adt/acm/dcl/sources/zguard_dcl',
      update: '/sap/bc/adt/acm/dcl/sources/zguard_dcl/source/main',
      updateMetadata: '/sap/bc/adt/acm/dcl/sources/zguard_dcl',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/acm/dcl/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/acm/dcl/sources/zguard_dcl',
      unlock: '/sap/bc/adt/acm/dcl/sources/zguard_dcl',
      getVersions:
        // ADT's own rel=versions link, as for DDL sources.
        '/sap/bc/adt/acm/dcl/sources/zguard_dcl/versions',
      readTransport: '/sap/bc/adt/acm/dcl/sources/zguard_dcl/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  appendStructure: {
    factory: (c: AdtClient) => c.getAppendStructure(),
    subject: '/sap/bc/adt/ddic/structures/ZGUARD_APP',
    config: {
      source: 'extend structure zguard_tab with zguard_app {}',
      appendStructureName: 'ZGUARD_APP',
      baseObject: 'ZGUARD_TAB',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/structures',
      read: '/sap/bc/adt/ddic/structures/zguard_app/source/main',
      readMetadata: '/sap/bc/adt/ddic/structures/zguard_app',
      update: '/sap/bc/adt/ddic/structures/zguard_app/source/main',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/structures/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/structures/zguard_app',
      unlock: '/sap/bc/adt/ddic/structures/zguard_app',
      getVersions:
        '/sap/bc/adt/ddic/structures/zguard_app/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/structures/zguard_app/transport',
    },
    capabilities: FULL,
  },
  behaviorDefinition: {
    factory: (c: AdtClient) => c.getBehaviorDefinition(),
    subject: '/sap/bc/adt/bo/behaviordefinitions/ZGUARD_BDEF',
    config: {
      source: 'managed implementation in class zbp_guard unique;',
      name: 'ZGUARD_BDEF',
      rootEntity: 'ZGUARD_VIEW',
      implementationType: 'managed',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/bo/behaviordefinitions',
      read: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef/source/main',
      readMetadata: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef',
      update: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef/source/main',
      updateMetadata: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/bo/behaviordefinitions/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef',
      unlock: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef',
      getVersions:
        '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef/source/main/versions',
      readTransport: '/sap/bc/adt/bo/behaviordefinitions/zguard_bdef/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  behaviorImplementation: {
    factory: (c: AdtClient) => c.getBehaviorImplementation(),
    subject: '/sap/bc/adt/oo/classes/ZBP_GUARD',
    config: {
      source: 'CLASS zbp_guard DEFINITION PUBLIC. ENDCLASS.',
      className: 'ZBP_GUARD',
      behaviorDefinition: 'ZGUARD_BDEF',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/oo/classes',
      read: '/sap/bc/adt/oo/classes/zbp_guard/source/main',
      readMetadata: '/sap/bc/adt/oo/classes/ZBP_GUARD',
      update: '/sap/bc/adt/oo/classes/zbp_guard/includes/implementations',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/oo/validation/objectname',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zbp_guard',
      unlock: '/sap/bc/adt/oo/classes/zbp_guard',
      getVersions:
        '/sap/bc/adt/oo/classes/zbp_guard/includes/implementations/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZBP_GUARD/transport',
    },
    capabilities: FULL,
  },
  metadataExtension: {
    factory: (c: AdtClient) => c.getMetadataExtension(),
    subject: '/sap/bc/adt/ddic/ddlx/sources/ZGUARD_DDLX',
    config: {
      name: 'ZGUARD_DDLX',
      source: 'annotate view zguard_ddl with {}',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/ddlx/sources',
      read: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx/source/main',
      update: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx/source/main',
      updateMetadata: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx',
      readMetadata: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx',
      delete: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx',
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/ddlx/sources/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx',
      unlock: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx',
      getVersions:
        '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/ddlx/sources/zguard_ddlx/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  enhancement: {
    factory: (c: AdtClient) => c.getEnhancement(),
    subject: '/sap/bc/adt/enhancements/enhoxhh/ZGUARD_ENH',
    config: {
      enhancementName: 'ZGUARD_ENH',
      // enhoxhh is the flavour whose source can be updated; the others have no
      // source resource, so update would refuse before issuing anything.
      enhancementType: 'enhoxhh',
      source: '" guard',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/enhancements/enhoxhh',
      read: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh/source/main',
      readMetadata: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh',
      updateMetadata: {
        method: 'PUT',
        path: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh',
      },
      update: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh/source/main',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/enhancements/enhoxhh/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh',
      unlock: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh',
      getVersions:
        '/sap/bc/adt/enhancements/enhoxhh/zguard_enh/source/main/versions',
      readTransport: '/sap/bc/adt/enhancements/enhoxhh/zguard_enh/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  serviceDefinition: {
    factory: (c: AdtClient) => c.getServiceDefinition(),
    subject: '/sap/bc/adt/ddic/srvd/sources/ZGUARD_SRVD',
    config: {
      source: 'define service zguard_srvd { expose t000; }',
      serviceDefinitionName: 'ZGUARD_SRVD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/srvd/sources',
      read: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd/source/main',
      readMetadata: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd',
      update: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd/source/main',
      updateMetadata: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/srvd/sources/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd',
      unlock: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd',
      getVersions:
        '/sap/bc/adt/ddic/srvd/sources/zguard_srvd/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/srvd/sources/zguard_srvd/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  functionModule: {
    factory: (c: AdtClient) => c.getFunctionModule(),
    subject: '/sap/bc/adt/functions/groups/ZGUARD_FG/fmodules/ZGUARD_FM',
    config: {
      source: 'FUNCTION zguard_fm. ENDFUNCTION.',
      functionGroupName: 'ZGUARD_FG',
      functionModuleName: 'ZGUARD_FM',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/functions/groups/zguard_fg/fmodules',
      read: '/sap/bc/adt/functions/groups/ZGUARD_FG/fmodules/ZGUARD_FM/source/main',
      readMetadata: '/sap/bc/adt/functions/groups/ZGUARD_FG/fmodules/ZGUARD_FM',
      update:
        '/sap/bc/adt/functions/groups/zguard_fg/fmodules/zguard_fm/source/main',
      updateMetadata:
        '/sap/bc/adt/functions/groups/zguard_fg/fmodules/zguard_fm',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/functions/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/functions/groups/zguard_fg/fmodules/zguard_fm',
      unlock: '/sap/bc/adt/functions/groups/zguard_fg/fmodules/zguard_fm',
      getVersions:
        '/sap/bc/adt/functions/groups/ZGUARD_FG/fmodules/ZGUARD_FM/source/main/versions',
      readTransport:
        '/sap/bc/adt/functions/groups/ZGUARD_FG/fmodules/ZGUARD_FM/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  scalarFunction: {
    factory: (c: AdtClient) => c.getScalarFunction(),
    subject: '/sap/bc/adt/ddic/dsfd/sources/ZGUARD_DSFD',
    config: {
      source: 'define function zguard_dsfd returns { x : abap.int4; }',
      scalarFunctionName: 'ZGUARD_DSFD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/dsfd/sources',
      read: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd/source/main',
      readMetadata: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd',
      update: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd/source/main',
      updateMetadata: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/dsfd/sources/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd',
      unlock: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd',
      getVersions:
        '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/dsfd/sources/zguard_dsfd/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  scalarFunctionImplementation: {
    factory: (c: AdtClient) => c.getScalarFunctionImplementation(),
    subject: '/sap/bc/adt/ddic/dsfi/ZGUARD_DSFI',
    config: {
      implementationName: 'ZGUARD_DSFI',
      scalarFunctionName: 'ZGUARD_DSFD',
      source: 'METHOD guard. ENDMETHOD.',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/dsfi',
      read: '/sap/bc/adt/ddic/dsfi/zguard_dsfi/source/main',
      readMetadata: '/sap/bc/adt/ddic/dsfi/zguard_dsfi',
      update: '/sap/bc/adt/ddic/dsfi/zguard_dsfi/source/main',
      // Its blues v2 document, beside the JSON source `update` writes.
      updateMetadata: '/sap/bc/adt/ddic/dsfi/zguard_dsfi',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/dsfi/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/dsfi/zguard_dsfi',
      unlock: '/sap/bc/adt/ddic/dsfi/zguard_dsfi',
      getVersions: '/sap/bc/adt/ddic/dsfi/zguard_dsfi/source/main/versions',
      readTransport: '/sap/bc/adt/ddic/dsfi/zguard_dsfi/transport',
    },
    // Not FULL since 36.0.0: a DSFI has *both* writable resources — its JSON
    // source at `source/main` and its blues document at its own URL — so it is
    // one of the three types composing both update atoms.
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
  },
  transformation: {
    factory: (c: AdtClient) => c.getTransformation(),
    subject: '/sap/bc/adt/xslt/transformations/ZGUARD_XSLT',
    config: {
      source: '<xsl:transform version="1.0"/>',
      transformationName: 'ZGUARD_XSLT',
      transformationType: 'XSLT',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/xslt/transformations',
      read: '/sap/bc/adt/xslt/transformations/zguard_xslt/source/main',
      readMetadata: '/sap/bc/adt/xslt/transformations/zguard_xslt',
      update: '/sap/bc/adt/xslt/transformations/zguard_xslt/source/main',
      updateMetadata: '/sap/bc/adt/xslt/transformations/zguard_xslt',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/xslt/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/xslt/transformations/zguard_xslt',
      unlock: '/sap/bc/adt/xslt/transformations/zguard_xslt',
      getVersions:
        '/sap/bc/adt/xslt/transformations/zguard_xslt/source/main/versions',
      readTransport: '/sap/bc/adt/xslt/transformations/zguard_xslt/transport',
    },
    capabilities: [...FULL, 'metadataUpdatable'],
  },
  adobeForm: {
    // On premise only: the factory is gated by the on-premise row.
    factory: (c: AdtClient<'onprem'>) => c.getAdobeForm(),
    // The name is kept as given in every address but the record's, which
    // lowercases it as the create's Location did.
    subject: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
    config: {
      adobeFormName: 'ZGUARD_FORM',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/formobjects/sfpf5f',
      read: '/sap/bc/adt/formobjects/sfpf5f/zguard_form/source/main',
      readMetadata: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
      readLayout: {
        method: 'POST',
        path: '/sap/bc/adt/formobjects/sfpf5f/zguard_form/actions/download',
      },
      updateLayout: {
        method: 'POST',
        path: '/sap/bc/adt/formobjects/sfpf5f/zguard_form/actions/upload',
      },
      readSchema: {
        method: 'POST',
        path: '/sap/bc/adt/formobjects/sfpf5f/zguard_form/actions/downloadxsd',
      },
      update: '/sap/bc/adt/formobjects/sfpf5f/zguard_form/source/main',
      // The object metadata write: a PUT of the form's own address.
      updateMetadata: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
      // A DELETE on its own address under the caller's lock (measured), with
      // no deletion check beside it.
      delete: [
        {
          method: 'DELETE',
          path: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
        },
      ],
      validate: '/sap/bc/adt/formobjects/sfpf5f/validation',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
      unlock: '/sap/bc/adt/formobjects/sfpf5f/zguard_form',
    },
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'metadataUpdatable',
      'layoutReadable',
      'layoutUpdatable',
      'schemaReadable',
      'lockedDeletable',
      'validatable',
      'activatable',
      'lockable',
    ],
    why: "an Adobe form (SFPF/5F), on premise only: its source (source/main, JSON, which names the data provider) is written by a PUT under the caller's lock, its layout is read and written through the ADT actions download and upload (IAdtLayoutReadable, IAdtLayoutUpdatable) and its data schema read through downloadxsd (IAdtSchemaReadable), its object metadata (blue:blueSource) is written by a PUT of its own address under the caller's lock (IAdtMetadataUpdatable), which opens the inactive version a layout upload onto an active form needs, its delete is a DELETE under the caller's lock with no deletion check, and no check run, transport read or version history is measured for it",
  },
  checkVariant: {
    // On premise only: the factory is gated by the on-premise row.
    factory: (c: AdtClient<'onprem'>) => c.getCheckVariant(),
    // The name is kept as given in every address but the record's, which
    // lowercases it as the create's Location did.
    subject: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
    config: {
      checkVariantName: 'ZGUARD_CHKV',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/atc/checkvariants',
      readMetadata: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
      // The document write: a PUT of the variant's own address.
      updateMetadata: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
      // A DELETE on its own address under the caller's lock (measured), with
      // no deletion check beside it.
      delete: [
        {
          method: 'DELETE',
          path: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
        },
      ],
      validate: '/sap/bc/adt/atc/checkvariants/validation',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
      unlock: '/sap/bc/adt/atc/checkvariants/zguard_chkv',
      // The version feed is the variant's own address, not a source's.
      getVersions: '/sap/bc/adt/atc/checkvariants/zguard_chkv/versions',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'lockedDeletable',
      'validatable',
      'activatable',
      'lockable',
      'versionable',
    ],
    why: "an ATC check variant (CHKV/TYP), on premise only: it is its document (chkv:checkvariant, its checks and their parameter values), read and written whole by a PUT under the caller's lock (IAdtMetadataUpdatable), with no source/main; its version feed is its own address's, its delete is a DELETE under the caller's lock with no deletion check, and no check run or transport read is measured for it",
  },
  typeGroup: {
    factory: (c: AdtClient) => c.getTypeGroup(),
    // The name is kept as given in every address: no case folding.
    subject: '/sap/bc/adt/ddic/typegroups/ZGRD',
    config: {
      source: 'TYPE-POOL zgrd .',
      typeGroupName: 'ZGRD',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/typegroups',
      read: '/sap/bc/adt/ddic/typegroups/ZGRD/source/main',
      readMetadata: '/sap/bc/adt/ddic/typegroups/ZGRD',
      update: '/sap/bc/adt/ddic/typegroups/ZGRD/source/main',
      // A DELETE on its own address under the caller's lock (measured), with
      // no deletion check beside it.
      delete: [{ method: 'DELETE', path: '/sap/bc/adt/ddic/typegroups/ZGRD' }],
      validate: '/sap/bc/adt/ddic/typegroups/validation',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/typegroups/ZGRD',
      unlock: '/sap/bc/adt/ddic/typegroups/ZGRD',
      getVersions: '/sap/bc/adt/ddic/typegroups/ZGRD/source/main/versions',
    },
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'lockedDeletable',
      'validatable',
      'activatable',
      'lockable',
      'versionable',
    ],
    why: "a type group (TYPE/DG): its delete is a DELETE under the caller's lock with no deletion check (IAdtLockedDeletable), and the check run, the metadata write and the transport read are not offered for it (fr0ster/mcp-abap-adt-clients#305)",
  },
  // ── Objects with no version history ──────────────────────────────────────
  domain: {
    factory: (c: AdtClient) => c.getDomain(),
    subject: '/sap/bc/adt/ddic/domains/ZGUARD_DOM',
    config: {
      domainName: 'ZGUARD_DOM',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/domains',
      readMetadata: '/sap/bc/adt/ddic/domains/ZGUARD_DOM',
      updateMetadata: '/sap/bc/adt/ddic/domains/zguard_dom',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/domains/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/domains/zguard_dom',
      unlock: '/sap/bc/adt/ddic/domains/zguard_dom',
      readTransport: '/sap/bc/adt/ddic/domains/ZGUARD_DOM/transport',
      // Measured on premise (2026-12-14): the feed is on the object; an
      // entry's content is refused 403, so the list is all there is.
      getVersions: '/sap/bc/adt/ddic/domains/zguard_dom/versions',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'transportAware',
      'versionListable',
    ],
    why:
      'A version list, not versionable: ADT serves the feed, and refuses an ' +
      "entry's content with 403 ExceptionActionNotSupported (measured on " +
      'premise, 2026-12-14).',
  },
  dataElement: {
    factory: (c: AdtClient) => c.getDataElement(),
    subject: '/sap/bc/adt/ddic/dataelements/ZGUARD_DTEL',
    config: {
      dataElementName: 'ZGUARD_DTEL',
      typeKind: 'domain',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/ddic/dataelements',
      readMetadata: '/sap/bc/adt/ddic/dataelements/ZGUARD_DTEL',
      updateMetadata: '/sap/bc/adt/ddic/dataelements/zguard_dtel',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/ddic/dataelements/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/ddic/dataelements/zguard_dtel',
      unlock: '/sap/bc/adt/ddic/dataelements/zguard_dtel',
      readTransport: '/sap/bc/adt/ddic/dataelements/ZGUARD_DTEL/transport',
      // Measured on premise (2026-12-14): the feed is on the object; an
      // entry's content is refused 403, so the list is all there is.
      getVersions: '/sap/bc/adt/ddic/dataelements/zguard_dtel/versions',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'transportAware',
      'versionListable',
    ],
    why:
      'A version list, not versionable: ADT serves the feed, and refuses an ' +
      "entry's content with 403 ExceptionActionNotSupported, 'Request version " +
      "for DTEL is not supported' (measured on premise, 2026-12-14).",
  },
  functionGroup: {
    factory: (c: AdtClient) => c.getFunctionGroup(),
    subject: '/sap/bc/adt/functions/groups/ZGUARD_FG',
    config: {
      functionGroupName: 'ZGUARD_FG',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      readEnhancementElements:
        '/sap/bc/adt/functions/groups/zguard_fg/source/main/enhancements/elements',
      readEnhancementOptions:
        '/sap/bc/adt/functions/groups/zguard_fg/enhancements/options',
      create: '/sap/bc/adt/functions/groups',
      read: '/sap/bc/adt/functions/groups/zguard_fg/source/main',
      readMetadata: '/sap/bc/adt/functions/groups/ZGUARD_FG',
      update: '/sap/bc/adt/functions/groups/zguard_fg/source/main',
      updateMetadata: '/sap/bc/adt/functions/groups/ZGUARD_FG',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/functions/validation',
      check: '/sap/bc/adt/checkruns',
      checkWorkingArea: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/functions/groups/zguard_fg',
      unlock: '/sap/bc/adt/functions/groups/zguard_fg',
      readTransport: '/sap/bc/adt/functions/groups/ZGUARD_FG/transport',
      // Measured on premise (2026-12-14): the feed is under the main source;
      // `…/{name}/versions` answered 404.
      getVersions:
        '/sap/bc/adt/functions/groups/zguard_fg/source/main/versions',
    },
    capabilities: [
      'enhancementHost',
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'workingAreaCheckable',
      'activatable',
      'lockable',
      'transportAware',
      'versionable',
    ],
  },
  package: {
    factory: (c: AdtClient) => c.getPackage(),
    subject: '/sap/bc/adt/packages/ZGUARD_PKG',
    config: {
      packageName: 'ZGUARD_PKG',
      superPackage: '$TMP',
      softwareComponent: 'LOCAL',
      responsible: 'GUARD',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/packages',
      readMetadata: '/sap/bc/adt/packages/ZGUARD_PKG',
      updateMetadata: '/sap/bc/adt/packages/zguard_pkg',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/packages/validation',
      check: '/sap/bc/adt/checkruns',
      lock: '/sap/bc/adt/packages/zguard_pkg',
      unlock: '/sap/bc/adt/packages/zguard_pkg',
      readTransport: '/sap/bc/adt/packages/ZGUARD_PKG/transport',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'lockable',
      'transportAware',
    ],
    why: 'No versions resource, and a package is never activated.',
  },
  functionInclude: {
    factory: (c: AdtClient) => c.getFunctionInclude(),
    subject: '/sap/bc/adt/functions/groups/ZGUARD_FG/includes/LZGUARD_FGF01',
    config: {
      source: '* include source',
      functionGroupName: 'ZGUARD_FG',
      includeName: 'LZGUARD_FGF01',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/functions/groups/zguard_fg/includes',
      read: '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01/source/main',
      readMetadata:
        '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01',
      update:
        '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01/source/main',
      updateMetadata:
        '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/functions/groups/zguard_fg',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01',
      unlock: '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01',
      // ADT's own rel=versions link is source/main/versions; `<include>/versions`
      // answered 404 "No suitable resource found" on both systems (2026-10-01).
      getVersions:
        '/sap/bc/adt/functions/groups/zguard_fg/includes/LZGUARD_FGF01/source/main/versions',
    },
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
    ],
    why: 'An include travels in its function group; the transport is read there.',
  },
  authorizationField: {
    factory: (c: AdtClient) => c.getAuthorizationField(),
    subject: '/sap/bc/adt/aps/iam/auth/ZGUARD_AUTH',
    config: {
      authorizationFieldName: 'ZGUARD_AUTH',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/aps/iam/auth',
      readMetadata: '/sap/bc/adt/aps/iam/auth/ZGUARD_AUTH',
      updateMetadata: '/sap/bc/adt/aps/iam/auth/ZGUARD_AUTH',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/aps/iam/auth/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/aps/iam/auth/ZGUARD_AUTH',
      unlock: '/sap/bc/adt/aps/iam/auth/ZGUARD_AUTH',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
    ],
    why: 'The APS IAM endpoint exposes neither versions nor a transport.',
  },
  featureToggle: {
    factory: (c: AdtClient) => c.getFeatureToggle(),
    subject: '/sap/bc/adt/sfw/featuretoggles/ZGUARD_FT',
    config: {
      featureToggleName: 'ZGUARD_FT',
      packageName: '$TMP',
      description: 'guard',
      // `update` writes the toggle's JSON source since 18.0.0, so the fixture
      // carries one; the document write is `updateMetadata`.
      source: { rollout: { defaultEnabledFor: 'none' } },
    },
    requests: {
      create: '/sap/bc/adt/sfw/featuretoggles',
      read: '/sap/bc/adt/sfw/featuretoggles/zguard_ft',
      readMetadata: '/sap/bc/adt/sfw/featuretoggles/zguard_ft',
      update: '/sap/bc/adt/sfw/featuretoggles/zguard_ft/source/main',
      updateMetadata: '/sap/bc/adt/sfw/featuretoggles/zguard_ft',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      // The collection answers a GET with 400 "URI-Mapping cannot be
      // performed"; discovery advertises this sub-resource for validation, and
      // it answers a POST with CHECK_RESULT. Measured on premise (BASIS 816) 2026-08-31.
      validate: '/sap/bc/adt/sfw/featuretoggles/validation',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/sfw/featuretoggles/zguard_ft',
      unlock: '/sap/bc/adt/sfw/featuretoggles/zguard_ft',
    },
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
    ],
    why: 'No versions resource, and readTransport is not supported for feature toggles.',
  },
  serviceBinding: {
    factory: (c: AdtClient) => c.getServiceBinding(),
    subject: '/sap/bc/adt/businessservices/bindings/ZGUARD_SRVB',
    config: {
      bindingName: 'ZGUARD_SRVB',
      serviceDefinitionName: 'ZGUARD_SRVD',
      serviceName: 'ZGUARD_SRV',
      // Lowercase, because `GeneratedServiceType` is `'odatav2' | 'odatav4'`
      // and it goes straight into the job's URL.
      serviceType: 'odatav4',
      serviceVersion: '0001',
      bindingVariant: 'ODATA_V4_UI',
      desiredPublicationState: 'published',
      packageName: '$TMP',
      description: 'guard',
    },
    requests: {
      create: '/sap/bc/adt/businessservices/bindings',
      // One POST to a job endpoint, and nothing before it: a binding's
      // update *is* its publication.
      update: {
        method: 'POST',
        path: '/sap/bc/adt/businessservices/odatav4/publishjobs',
      },
      read: '/sap/bc/adt/businessservices/bindings/zguard_srvb',
      readMetadata: '/sap/bc/adt/businessservices/bindings/zguard_srvb',
      updateMetadata: '/sap/bc/adt/businessservices/bindings/zguard_srvb',
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/cts/transportchecks',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      readTransport: '/sap/bc/adt/cts/transportchecks',
      lock: '/sap/bc/adt/businessservices/bindings/zguard_srvb',
      unlock: '/sap/bc/adt/businessservices/bindings/zguard_srvb',
      // A binding has no source: the feed is on the object (measured on
      // premise, 2026-12-14), and a version's content is JSON.
      getVersions: '/sap/bc/adt/businessservices/bindings/zguard_srvb/versions',
    },
    capabilities: [
      'creatable',
      'readable',
      'metadataReadable',
      'updatable',
      'deletable',
      'validatable',
      'checkable',
      'activatable',
      'transportAware',
      'lockable',
      'metadataUpdatable',
      'versionable',
    ],
    why:
      'It DOES lock: measured from Eclipse on an ABAP Cloud system, ' +
      '`_action=LOCK&accessMode=MODIFY` before a publish job and `_action=UNLOCK` ' +
      'when the editor closes — publishing is what editing a binding is. ' +
      'This entry used to say ADT offers no lock, which was never checked.',
  },

  // ── Parts of an object: no create ────────────────────────────────────────
  localTestClass: {
    factory: (c: AdtClient) => c.getLocalTestClass(),
    subject: '/sap/bc/adt/oo/classes/ZCL_GUARD',
    include: 'testclasses',
    config: {
      className: 'ZCL_GUARD',
      source: 'CLASS ltcl DEFINITION FOR TESTING.',
    },
    requests: {
      read: '/sap/bc/adt/oo/classes/zcl_guard/includes/testclasses',
      readMetadata: '/sap/bc/adt/oo/classes/ZCL_GUARD',
      update: '/sap/bc/adt/oo/classes/zcl_guard/includes/testclasses',
      validate: '/sap/bc/adt/checkruns',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zcl_guard',
      unlock: '/sap/bc/adt/oo/classes/zcl_guard',
      getVersions:
        '/sap/bc/adt/oo/classes/zcl_guard/includes/testclasses/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZCL_GUARD/transport',
    },
    capabilities: [
      'readable',
      'metadataReadable',
      'updatable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
    why: 'An include exists because its class does; writing it is update. Lock, activation, metadata and transport are the container class’s.',
  },
  localTypes: {
    factory: (c: AdtClient) => c.getLocalTypes(),
    subject: '/sap/bc/adt/oo/classes/ZCL_GUARD',
    include: 'implementations',
    config: { className: 'ZCL_GUARD', source: 'TYPES ty_x TYPE i.' },
    requests: {
      read: '/sap/bc/adt/oo/classes/zcl_guard/includes/implementations',
      readMetadata: '/sap/bc/adt/oo/classes/ZCL_GUARD',
      update: '/sap/bc/adt/oo/classes/zcl_guard/includes/implementations',
      validate: '/sap/bc/adt/checkruns',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zcl_guard',
      unlock: '/sap/bc/adt/oo/classes/zcl_guard',
      getVersions:
        '/sap/bc/adt/oo/classes/zcl_guard/includes/implementations/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZCL_GUARD/transport',
    },
    capabilities: [
      'readable',
      'metadataReadable',
      'updatable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
    why: 'As localTestClass.',
  },
  localDefinitions: {
    factory: (c: AdtClient) => c.getLocalDefinitions(),
    subject: '/sap/bc/adt/oo/classes/ZCL_GUARD',
    include: 'definitions',
    config: {
      className: 'ZCL_GUARD',
      source: 'CLASS lcl DEFINITION.',
    },
    requests: {
      read: '/sap/bc/adt/oo/classes/zcl_guard/includes/definitions',
      readMetadata: '/sap/bc/adt/oo/classes/ZCL_GUARD',
      update: '/sap/bc/adt/oo/classes/zcl_guard/includes/definitions',
      validate: '/sap/bc/adt/checkruns',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zcl_guard',
      unlock: '/sap/bc/adt/oo/classes/zcl_guard',
      getVersions:
        '/sap/bc/adt/oo/classes/zcl_guard/includes/definitions/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZCL_GUARD/transport',
    },
    capabilities: [
      'readable',
      'metadataReadable',
      'updatable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
    why: 'As localTestClass.',
  },
  localMacros: {
    factory: (c: AdtClient) => c.getLocalMacros(),
    subject: '/sap/bc/adt/oo/classes/ZCL_GUARD',
    include: 'macros',
    config: { className: 'ZCL_GUARD', source: 'DEFINE mac.' },
    requests: {
      read: '/sap/bc/adt/oo/classes/zcl_guard/includes/macros',
      readMetadata: '/sap/bc/adt/oo/classes/ZCL_GUARD',
      update: '/sap/bc/adt/oo/classes/zcl_guard/includes/macros',
      validate: '/sap/bc/adt/checkruns',
      check: '/sap/bc/adt/checkruns',
      activate: '/sap/bc/adt/activation',
      lock: '/sap/bc/adt/oo/classes/zcl_guard',
      unlock: '/sap/bc/adt/oo/classes/zcl_guard',
      getVersions: '/sap/bc/adt/oo/classes/zcl_guard/includes/macros/versions',
      readTransport: '/sap/bc/adt/oo/classes/ZCL_GUARD/transport',
    },
    capabilities: [
      'readable',
      'metadataReadable',
      'updatable',
      'validatable',
      'checkable',
      'activatable',
      'lockable',
      'versionable',
      'transportAware',
    ],
    why: 'As localTestClass.',
  },

  // ── Objects that are not source, and not shaped like it ──────────────────
  messageClass: {
    factory: (c: AdtClient) => c.getMessageClass(),
    subject: '/sap/bc/adt/messageclass/ZGUARD_MSG',
    config: { name: 'ZGUARD_MSG', packageName: '$TMP', description: 'guard' },
    requests: {
      create: '/sap/bc/adt/messageclass',
      readMetadata: '/sap/bc/adt/messageclass/zguard_msg',
      updateMetadata: '/sap/bc/adt/messageclass/zguard_msg',
      // One request each, since 18.0.0: `delete` deletes, and the approval
      // ADT wants first is `checkDeletion` — a member the consumer calls, and
      // whose refusal it reads, rather than a half of this one it cannot see.
      delete: [{ method: 'POST', path: '/sap/bc/adt/deletion/delete' }],
      checkDeletion: { method: 'POST', path: '/sap/bc/adt/deletion/check' },
      validate: '/sap/bc/adt/messageclass/validation',
      lock: '/sap/bc/adt/messageclass/zguard_msg',
      unlock: '/sap/bc/adt/messageclass/zguard_msg',
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
      'validatable',
      'lockable',
    ],
    why: 'A message class is not activated, has no syntax check, no version history, and travels in its package’s transport.',
  },
  messageClassMessage: {
    factory: (c: AdtClient) => c.getMessageClassMessage(),
    subject: '/sap/bc/adt/messageclass/ZGUARD_MSG',
    config: { className: 'ZGUARD_MSG', msgno: '001', msgtext: 'guard' },
    requests: {
      read: '/sap/bc/adt/messageclass/zguard_msg',
    },
    capabilities: ['readable'],
    updateOptions: {
      classDocument:
        '<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZGUARD_MSG" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="$TMP"/><mc:messages mc:msgno="001" mc:msgtext="guard"/></mc:messageClass>',
      classLockHandle: 'GUARD-LOCK',
      messageLockHandle: 'GUARD-MESSAGE-LOCK',
    },
    why: 'A message is read through its class’s XML and written by a PUT of it, under its own locks (C7 of #304: lockMessage, lockClassForMessage, update, unlockMessages), and is nothing else in its own right.',
  },
  transport: {
    factory: (c: AdtClient) => c.getRequest(),
    subject: '/sap/bc/adt/cts/transportrequests/DEVK900000',
    config: {
      description: 'guard',
      transportNumber: 'DEVK900000',
      owner: 'GUARD',
    },
    requests: {
      create: '/sap/bc/adt/cts/transportrequests',
      readMetadata: '/sap/bc/adt/cts/transportrequests/DEVK900000',
      updateMetadata: '/sap/bc/adt/cts/transportrequests/DEVK900000',
      delete: '/sap/bc/adt/cts/transportrequests/DEVK900000',
      // Measured: the deletion service answers `No URI-Mapping defined for
      // URI /sap/bc/adt/cts/transportrequests/…`, so this type asks the only
      // resource that can answer — its own.
      checkDeletion: {
        method: 'GET',
        path: '/sap/bc/adt/cts/transportrequests/DEVK900000',
      },
    },
    capabilities: [
      'creatable',
      'metadataReadable',
      'metadataUpdatable',
      'deletable',
    ],
    why: 'A request is created, read, described anew and deleted while empty. Its number is system-generated, so there is nothing to validate before creating one.',
  },
} as const satisfies Record<string, HandlerEntry>;

/**
 * Factories that are deliberately not object handlers.
 *
 * A `get*` filter is not the criterion — `getUtils()` returns search,
 * where-used and package hierarchy, which has no capability matrix at all. A
 * rule that admits it is wrong, and one that excludes it by name is a
 * hand-maintained list wearing a filter's clothes. So this list is explicit,
 * and a new factory cannot be ignored by silence, only by a decision someone
 * wrote down.
 */
export const NOT_HANDLERS: Record<string, string> = {
  getUtils:
    'AdtUtils — search, where-used, package hierarchy, SQL. Not an object handler and has no capability matrix.',
  getApplicationLog:
    'ApplicationLog — an application log object read as its definition (getObject, getSource, validateName): no atom of the matrix; its contract is IApplicationLog.',
  getApplicationJobCatalog:
    'ApplicationJobCatalog — a job catalog read as its definition (getObject, getSource): no atom of the matrix; its contract is IApplicationJobCatalog.',
  getApplicationJobTemplate:
    'ApplicationJobTemplate — a job template read as its definition (getObject, getSource): no atom of the matrix; its contract is IApplicationJobTemplate.',
};
