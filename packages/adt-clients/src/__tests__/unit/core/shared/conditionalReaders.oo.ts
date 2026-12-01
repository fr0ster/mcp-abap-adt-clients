/**
 * The conditional readers of classes, interfaces and behaviors: one row per `read` /
 * `readMetadata` (`conditionalReadHarness.ts`).
 */

import { behaviorDefinitionDocuments } from '../../../../core/behaviorDefinition/types';
import { classDocuments } from '../../../../core/class/types';
import { interfaceDocuments } from '../../../../core/interface/types';
import { wireItself } from '../../../../utils/resultStrategy';
import {
  type ConditionalReader,
  reader,
  SOURCE,
  withVersion,
} from './conditionalReadHarness';

export const OO_READERS: readonly ConditionalReader[] = [
  reader({
    kind: 'class',
    handler: (c) => c.getClass({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'class metadata',
    handler: (c) => c.getClass({ ...classDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ className: 'ZCL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zcl_c',
    accept:
      'application/vnd.sap.adt.oo.classes.v4+xml, application/vnd.sap.adt.oo.classes.v3+xml, application/vnd.sap.adt.oo.classes.v2+xml, application/vnd.sap.adt.oo.classes.v1+xml',
  }),
  reader({
    kind: 'class local types',
    handler: (c) => c.getLocalTypes({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/implementations',
    accept: SOURCE,
  }),
  reader({
    kind: 'class local definitions',
    handler: (c) =>
      c.getLocalDefinitions({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/definitions',
    accept: SOURCE,
  }),
  reader({
    kind: 'class local macros',
    handler: (c) => c.getLocalMacros({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/macros',
    accept: SOURCE,
  }),
  reader({
    kind: 'class local test classes',
    handler: (c) =>
      c.getLocalTestClass({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/testclasses',
    accept: SOURCE,
  }),
  reader({
    kind: 'class local types metadata (the class)',
    handler: (c) =>
      c.getLocalTypes({ ...classDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ className: 'ZCL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zcl_c',
    accept:
      'application/vnd.sap.adt.oo.classes.v4+xml, application/vnd.sap.adt.oo.classes.v3+xml, application/vnd.sap.adt.oo.classes.v2+xml, application/vnd.sap.adt.oo.classes.v1+xml',
  }),
  reader({
    kind: 'behavior implementation',
    handler: (c) =>
      c.getBehaviorImplementation({ ...classDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ className: 'ZBP_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zbp_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'behavior implementation metadata',
    handler: (c) =>
      c.getBehaviorImplementation({ ...classDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ className: 'ZBP_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zbp_c',
    accept:
      'application/vnd.sap.adt.oo.classes.v4+xml, application/vnd.sap.adt.oo.classes.v3+xml, application/vnd.sap.adt.oo.classes.v2+xml, application/vnd.sap.adt.oo.classes.v1+xml',
  }),
  reader({
    kind: 'interface',
    handler: (c) =>
      c.getInterface({ ...interfaceDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ interfaceName: 'ZIF_C' }, v, o),
    url: '/sap/bc/adt/oo/interfaces/zif_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'interface metadata',
    handler: (c) =>
      c.getInterface({ ...interfaceDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ interfaceName: 'ZIF_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/interfaces/zif_c',
    accept:
      'application/vnd.sap.adt.oo.interfaces.v5+xml, application/vnd.sap.adt.oo.interfaces.v4+xml, application/vnd.sap.adt.oo.interfaces.v3+xml, application/vnd.sap.adt.oo.interfaces.v2+xml, application/vnd.sap.adt.oo.interfaces+xml',
  }),
  reader({
    kind: 'behavior definition',
    handler: (c) =>
      c.getBehaviorDefinition({
        ...behaviorDefinitionDocuments,
        source: wireItself,
      }),
    call: (h, v, o) => h.read({ name: 'ZBDEF_C' }, v, o),
    url: '/sap/bc/adt/bo/behaviordefinitions/zbdef_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'behavior definition metadata',
    handler: (c) =>
      c.getBehaviorDefinition({
        ...behaviorDefinitionDocuments,
        metadata: wireItself,
      }),
    call: (h, v, o) => h.readMetadata({ name: 'ZBDEF_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/bo/behaviordefinitions/zbdef_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
  }),
];
