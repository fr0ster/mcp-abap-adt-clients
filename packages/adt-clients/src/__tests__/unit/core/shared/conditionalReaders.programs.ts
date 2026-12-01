/**
 * The conditional readers of programs, includes and function groups: one row per `read` /
 * `readMetadata` (`conditionalReadHarness.ts`).
 */

import { functionGroupDocuments } from '../../../../core/functionGroup/types';
import { functionIncludeDocuments } from '../../../../core/functionInclude/types';
import { functionModuleDocuments } from '../../../../core/functionModule/types';
import { includeDocuments } from '../../../../core/include/types';
import { programDocuments } from '../../../../core/program/types';
import { wireItself } from '../../../../utils/resultStrategy';
import {
  type ConditionalReader,
  reader,
  SOURCE,
  withVersion,
} from './conditionalReadHarness';

export const PROGRAMS_READERS: readonly ConditionalReader[] = [
  reader({
    kind: 'program',
    handler: (c) => c.getProgram({ ...programDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ programName: 'ZPROG_C' }, v, o),
    url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'program metadata',
    handler: (c) => c.getProgram({ ...programDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ programName: 'ZPROG_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/programs/programs/zprog_c',
    accept:
      'application/vnd.sap.adt.programs.programs.v2+xml, application/vnd.sap.adt.programs.programs.v1+xml',
  }),
  reader({
    kind: 'include',
    handler: (c) => c.getInclude({ ...includeDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ includeName: 'ZINC_C' }, v, o),
    url: '/sap/bc/adt/programs/includes/zinc_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'include metadata',
    handler: (c) => c.getInclude({ ...includeDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ includeName: 'ZINC_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/programs/includes/zinc_c',
    accept: 'application/vnd.sap.adt.programs.includes.v2+xml',
  }),
  reader({
    kind: 'function include',
    handler: (c) =>
      c.getFunctionInclude({ ...functionIncludeDocuments, source: wireItself }),
    call: (h, v, o) =>
      h.read({ functionGroupName: 'ZFG_C', includeName: 'LZFG_CF01' }, v, o),
    url: '/sap/bc/adt/functions/groups/zfg_c/includes/lzfg_cf01/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'function include metadata',
    handler: (c) =>
      c.getFunctionInclude({
        ...functionIncludeDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) =>
      h.readMetadata(
        { functionGroupName: 'ZFG_C', includeName: 'LZFG_CF01' },
        withVersion(v, o),
      ),
    url: '/sap/bc/adt/functions/groups/zfg_c/includes/lzfg_cf01',
    accept:
      'application/vnd.sap.adt.functions.fincludes.v2+xml, application/vnd.sap.adt.functions.fincludes+xml',
  }),
  reader({
    kind: 'function module',
    handler: (c) =>
      c.getFunctionModule({ ...functionModuleDocuments, source: wireItself }),
    call: (h, v, o) =>
      h.read(
        { functionGroupName: 'ZFG_C', functionModuleName: 'Z_FM_C' },
        v,
        o,
      ),
    url: '/sap/bc/adt/functions/groups/zfg_c/fmodules/z_fm_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'function module metadata',
    handler: (c) =>
      c.getFunctionModule({ ...functionModuleDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata(
        { functionGroupName: 'ZFG_C', functionModuleName: 'Z_FM_C' },
        withVersion(v, o),
      ),
    url: '/sap/bc/adt/functions/groups/zfg_c/fmodules/z_fm_c',
    accept:
      'application/vnd.sap.adt.functions.fmodules+xml, application/vnd.sap.adt.functions.fmodules.v2+xml, application/vnd.sap.adt.functions.fmodules.v3+xml',
  }),
  reader({
    kind: 'function group',
    handler: (c) =>
      c.getFunctionGroup({ ...functionGroupDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ functionGroupName: 'ZFG_C' }, v, o),
    url: '/sap/bc/adt/functions/groups/zfg_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'function group metadata',
    handler: (c) =>
      c.getFunctionGroup({ ...functionGroupDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ functionGroupName: 'ZFG_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/functions/groups/zfg_c',
    accept: '*/*',
  }),
];
