/**
 * The values the snapshots of `absentHandlers.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'an absent legacy handler refuses every operation, as before getDomain: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'Domain',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Domain is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/domains, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getDataElement: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'DataElement',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'DataElement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dataelements, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getStructure: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'Structure',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Structure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTable: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'Table',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Table is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/tables, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTableSettings: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'TableSettings',
      refusals: {
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableSettings is not supported on this SAP system: /sap/bc/adt/ddic/db/settings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableSettings is not supported on this SAP system: /sap/bc/adt/ddic/db/settings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableSettings is not supported on this SAP system: /sap/bc/adt/ddic/db/settings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableSettings is not supported on this SAP system: /sap/bc/adt/ddic/db/settings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTextElements: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'TextElements',
      refusals: {
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TextElements is not supported on this SAP system: /sap/bc/adt/textelements/programs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TextElements is not supported on this SAP system: /sap/bc/adt/textelements/programs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TextElements is not supported on this SAP system: /sap/bc/adt/textelements/programs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TextElements is not supported on this SAP system: /sap/bc/adt/textelements/programs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTableType: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'TableType',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TableType is not supported on this SAP system: /sap/bc/adt/ddic/tabletypes, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getAccessControl: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'AccessControl',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AccessControl is not supported on this SAP system: /sap/bc/adt/acm/dcl/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getServiceDefinition: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'ServiceDefinition',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceDefinition is not supported on this SAP system: /sap/bc/adt/ddic/srvd/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getServiceBinding: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'ServiceBinding',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getServiceBindingTypes: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getServiceGroup: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ServiceBinding is not supported on this SAP system: /sap/bc/adt/businessservices/bindings, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getBehaviorDefinition: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'BehaviorDefinition',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorDefinition is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getBehaviorImplementation: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'BehaviorImplementation',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readImplementations: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'BehaviorImplementation is not supported on this SAP system: /sap/bc/adt/bo/behaviordefinitions, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getMetadataExtension: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'MetadataExtension',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'MetadataExtension is not supported on this SAP system: /sap/bc/adt/ddic/ddlx/sources, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getEnhancement: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'Enhancement',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Enhancement is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/enhancements, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getAuthorizationField: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'AuthorizationField',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AuthorizationField is not supported on this SAP system: /sap/bc/adt/aps/iam/auth, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getFeatureToggle: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'FeatureToggle',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkState: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getRuntimeState: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        switchOff: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        switchOn: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'FeatureToggle is not supported on this SAP system: /sap/bc/adt/sfw/featuretoggles, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTransformation: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'Transformation',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'Transformation is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/xslt/transformations, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getScalarFunction: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'ScalarFunction',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunction is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/dsfd/sources, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getScalarFunctionImplementation: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'ScalarFunctionImplementation',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ScalarFunctionImplementation is not supported on this SAP system: /sap/bc/adt/ddic/dsfi, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getAppendStructure: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'AppendStructure',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        check: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        checkDeletion: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        readTransport: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AppendStructure is not supported on this SAP system: a legacy system (7.40 SP04) was measured not to serve /sap/bc/adt/ddic/structures, the endpoint this type needs.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getApplicationLog: each operation answers the same refusal and sends nothing 1':
    {
      objectType: undefined,
      refusals: {
        getObject: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationLog is not supported on this SAP system: /sap/bc/adt/applicationlog/objects, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationLog is not supported on this SAP system: /sap/bc/adt/applicationlog/objects, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validateName: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationLog is not supported on this SAP system: /sap/bc/adt/applicationlog/objects, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getApplicationJobCatalog: each operation answers the same refusal and sends nothing 1':
    {
      objectType: undefined,
      refusals: {
        getObject: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationJobCatalog is not supported on this SAP system: /sap/bc/adt/applicationjob/catalogs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationJobCatalog is not supported on this SAP system: /sap/bc/adt/applicationjob/catalogs, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getApplicationJobTemplate: each operation answers the same refusal and sends nothing 1':
    {
      objectType: undefined,
      refusals: {
        getObject: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationJobTemplate is not supported on this SAP system: /sap/bc/adt/applicationjob/templates, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'ApplicationJobTemplate is not supported on this SAP system: /sap/bc/adt/applicationjob/templates, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getTypeGroup: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'TypeGroup',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'TypeGroup is not supported on this SAP system: /sap/bc/adt/ddic/typegroups, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getAdobeForm: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'AdobeForm',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        read: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readLayout: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readSchema: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        update: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateLayout: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'AdobeForm is not supported on this SAP system: /sap/bc/adt/formobjects/sfpf5f, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
  'an absent legacy handler refuses every operation, as before getCheckVariant: each operation answers the same refusal and sends nothing 1':
    {
      objectType: 'CheckVariant',
      refusals: {
        activate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        create: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        delete: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersionSource: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        getVersions: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        lock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        readMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        unlock: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        updateMetadata: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
        validate: {
          origin: 'refusal',
          code: 'ADT_UNSUPPORTED_OPERATION',
          message:
            'CheckVariant is not supported on this SAP system: /sap/bc/adt/atc/checkvariants, the endpoint this type needs, is absent from the discovery of a legacy system (7.40 SP04): not advertised, not measured, so the type is refused until a run measures it.',
        },
      },
    },
};
