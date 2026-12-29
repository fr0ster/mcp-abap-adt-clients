/**
 * The conditional readers of dictionary and CDS objects: one row per `read` /
 * `readMetadata` (`conditionalReadHarness.ts`).
 */

import { accessControlDocuments } from '../../../../core/accessControl/types';
import { adobeFormDocuments } from '../../../../core/adobeForm/types';
import { appendStructureDocuments } from '../../../../core/appendStructure/types';
import { authorizationFieldDocuments } from '../../../../core/authorizationField/types';
import { checkVariantDocuments } from '../../../../core/checkVariant/types';
import { dataElementDocuments } from '../../../../core/dataElement/types';
import { ddlDocuments } from '../../../../core/ddl/types';
import { domainDocuments } from '../../../../core/domain/types';
import { metadataExtensionDocuments } from '../../../../core/metadataExtension/types';
import { scalarFunctionDocuments } from '../../../../core/scalarFunction/types';
import { scalarFunctionImplementationDocuments } from '../../../../core/scalarFunctionImplementation/types';
import { serviceDefinitionDocuments } from '../../../../core/serviceDefinition/types';
import { structureDocuments } from '../../../../core/structure/types';
import { tableDocuments } from '../../../../core/table/types';
import { tableSettingsDocuments } from '../../../../core/tableSettings/types';
import { tableTypeDocuments } from '../../../../core/tabletype/types';
import { typeGroupDocuments } from '../../../../core/typeGroup/types';
import { wireItself } from '../../../../utils/resultStrategy';
import {
  type ConditionalReader,
  reader,
  SOURCE,
  withVersion,
} from './conditionalReadHarness';

export const DDIC_READERS: readonly ConditionalReader[] = [
  reader({
    kind: 'table',
    handler: (c) => c.getTable({ ...tableDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ tableName: 'ZTAB_C' }, v, o),
    url: '/sap/bc/adt/ddic/tables/ztab_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'table metadata',
    handler: (c) => c.getTable({ ...tableDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ tableName: 'ZTAB_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/tables/ztab_c',
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.tables.v2+xml',
  }),
  reader({
    kind: 'table settings',
    handler: (c) =>
      c.getTableSettings({ ...tableSettingsDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ tableName: 'ZTAB_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/db/settings/ztab_c',
    accept: 'application/vnd.sap.adt.table.settings.v2+xml',
  }),
  reader({
    kind: 'structure',
    handler: (c) =>
      c.getStructure({ ...structureDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ structureName: 'ZSTR_C' }, v, o),
    url: '/sap/bc/adt/ddic/structures/zstr_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'structure metadata',
    handler: (c) =>
      c.getStructure({ ...structureDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ structureName: 'ZSTR_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/structures/zstr_c',
    accept:
      'application/vnd.sap.adt.structures.v2+xml, application/vnd.sap.adt.structures.v1+xml',
  }),
  reader({
    kind: 'append structure',
    handler: (c) =>
      c.getAppendStructure({ ...appendStructureDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ appendStructureName: 'ZAPP_C' }, v, o),
    url: '/sap/bc/adt/ddic/structures/zapp_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'append structure metadata',
    handler: (c) =>
      c.getAppendStructure({
        ...appendStructureDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) =>
      h.readMetadata({ appendStructureName: 'ZAPP_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/structures/zapp_c',
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.structures.v2+xml',
  }),
  reader({
    kind: 'DDL source',
    handler: (c) => c.getDdl({ ...ddlDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ ddlName: 'ZDDL_C' }, v, o),
    url: '/sap/bc/adt/ddic/ddl/sources/zddl_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'DDL source metadata',
    handler: (c) => c.getDdl({ ...ddlDocuments, metadata: wireItself }),
    call: (h, v, o) => h.readMetadata({ ddlName: 'ZDDL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/ddl/sources/zddl_c',
    accept: 'application/vnd.sap.adt.ddlSource+xml',
  }),
  reader({
    kind: 'data element metadata',
    handler: (c) =>
      c.getDataElement({ ...dataElementDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ dataElementName: 'ZDE_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/dataelements/zde_c',
    accept:
      'application/vnd.sap.adt.dataelements.v1+xml, application/vnd.sap.adt.dataelements.v2+xml',
  }),
  reader({
    kind: 'domain metadata',
    handler: (c) => c.getDomain({ ...domainDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ domainName: 'ZDOM_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/domains/zdom_c',
    accept:
      'application/vnd.sap.adt.domains.v2+xml, application/vnd.sap.adt.domains.v1+xml',
  }),
  reader({
    kind: 'table type metadata',
    handler: (c) =>
      c.getTableType({ ...tableTypeDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ tableTypeName: 'ZTT_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/tabletypes/ztt_c',
    accept: 'application/vnd.sap.adt.tabletype.v1+xml',
  }),
  reader({
    kind: 'type group',
    handler: (c) =>
      c.getTypeGroup({ ...typeGroupDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ typeGroupName: 'ZTG_C' }, v, o),
    url: '/sap/bc/adt/ddic/typegroups/ZTG_C/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'type group metadata',
    handler: (c) =>
      c.getTypeGroup({ ...typeGroupDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ typeGroupName: 'ZTG_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/typegroups/ZTG_C',
    accept: 'application/vnd.sap.adt.ddic.typegroups.v3+xml',
  }),
  reader({
    kind: 'adobe form',
    handler: (c) =>
      c.getAdobeForm({ ...adobeFormDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ adobeFormName: 'ZFORM_C' }, v, o),
    url: '/sap/bc/adt/formobjects/sfpf5f/zform_c/source/main',
    accept: 'application/json',
  }),
  reader({
    kind: 'adobe form metadata',
    handler: (c) =>
      c.getAdobeForm({ ...adobeFormDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ adobeFormName: 'ZFORM_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/formobjects/sfpf5f/zform_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
  }),
  reader({
    kind: 'check variant',
    handler: (c) =>
      c.getCheckVariant({ ...checkVariantDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ checkVariantName: 'ZCHKV_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/atc/checkvariants/zchkv_c',
    accept: 'application/vnd.sap.adt.chkvv4+xml',
  }),
  reader({
    kind: 'access control',
    handler: (c) =>
      c.getAccessControl({ ...accessControlDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ accessControlName: 'ZDCL_C' }, v, o),
    url: '/sap/bc/adt/acm/dcl/sources/zdcl_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'access control metadata',
    handler: (c) =>
      c.getAccessControl({ ...accessControlDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ accessControlName: 'ZDCL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/acm/dcl/sources/zdcl_c',
    accept: 'application/vnd.sap.adt.dclSource+xml',
  }),
  reader({
    kind: 'metadata extension',
    handler: (c) =>
      c.getMetadataExtension({
        ...metadataExtensionDocuments,
        source: wireItself,
      }),
    call: (h, v, o) => h.read({ name: 'ZMDE_C' }, v, o),
    url: '/sap/bc/adt/ddic/ddlx/sources/zmde_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'metadata extension metadata',
    handler: (c) =>
      c.getMetadataExtension({
        ...metadataExtensionDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) => h.readMetadata({ name: 'ZMDE_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/ddlx/sources/zmde_c',
    accept: 'application/vnd.sap.adt.ddic.ddlx.v1+xml',
  }),
  reader({
    kind: 'service definition',
    handler: (c) =>
      c.getServiceDefinition({
        ...serviceDefinitionDocuments,
        source: wireItself,
      }),
    call: (h, v, o) => h.read({ serviceDefinitionName: 'ZSD_C' }, v, o),
    url: '/sap/bc/adt/ddic/srvd/sources/zsd_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'service definition metadata',
    handler: (c) =>
      c.getServiceDefinition({
        ...serviceDefinitionDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) =>
      h.readMetadata({ serviceDefinitionName: 'ZSD_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/srvd/sources/zsd_c',
    accept: 'application/vnd.sap.adt.ddic.srvd.v1+xml',
  }),
  reader({
    kind: 'scalar function',
    handler: (c) =>
      c.getScalarFunction({ ...scalarFunctionDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ scalarFunctionName: 'ZSF_C' }, v, o),
    url: '/sap/bc/adt/ddic/dsfd/sources/zsf_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'scalar function metadata',
    handler: (c) =>
      c.getScalarFunction({ ...scalarFunctionDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ scalarFunctionName: 'ZSF_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/dsfd/sources/zsf_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
  }),
  reader({
    kind: 'scalar function implementation',
    handler: (c) =>
      c.getScalarFunctionImplementation({
        ...scalarFunctionImplementationDocuments,
        source: wireItself,
      }),
    call: (h, v, o) => h.read({ implementationName: 'ZSFI_C' }, v, o),
    url: '/sap/bc/adt/ddic/dsfi/zsfi_c/source/main',
    accept: 'application/json',
  }),
  reader({
    kind: 'scalar function implementation metadata',
    handler: (c) =>
      c.getScalarFunctionImplementation({
        ...scalarFunctionImplementationDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) =>
      h.readMetadata({ implementationName: 'ZSFI_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/dsfi/zsfi_c',
    accept:
      'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.blues.v2+xml',
  }),
  reader({
    kind: 'authorization field metadata',
    handler: (c) =>
      c.getAuthorizationField({
        ...authorizationFieldDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) =>
      h.readMetadata({ authorizationFieldName: 'ZAF_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/aps/iam/auth/zaf_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
  }),
];
