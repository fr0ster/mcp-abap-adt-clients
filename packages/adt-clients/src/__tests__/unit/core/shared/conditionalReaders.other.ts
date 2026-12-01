/**
 * The conditional readers of everything else: one row per `read` /
 * `readMetadata` (`conditionalReadHarness.ts`).
 */

import { enhancementDocuments } from '../../../../core/enhancement/types';
import { featureToggleDocuments } from '../../../../core/featureToggle/types';
import {
  messageClassDocuments,
  messageDocuments,
} from '../../../../core/messageClass/types';
import { packageDocuments } from '../../../../core/package/types';
import { serviceDocuments } from '../../../../core/service/types';
import { utilDocuments } from '../../../../core/shared/utilResultSet';
import { transformationDocuments } from '../../../../core/transformation/types';
import { transportDocuments } from '../../../../core/transport/types';
import { wireItself } from '../../../../utils/resultStrategy';
import {
  type ConditionalReader,
  reader,
  SOURCE,
  wireFacts,
  withVersion,
} from './conditionalReadHarness';

export const OTHER_READERS: readonly ConditionalReader[] = [
  reader({
    kind: 'enhancement',
    handler: (c) =>
      c.getEnhancement({ ...enhancementDocuments, source: wireItself }),
    call: (h, v, o) =>
      h.read({ enhancementName: 'ZENH_C', enhancementType: 'enhoxhh' }, v, o),
    url: '/sap/bc/adt/enhancements/enhoxhh/zenh_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'enhancement metadata',
    handler: (c) =>
      c.getEnhancement({ ...enhancementDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata(
        { enhancementName: 'ZENH_C', enhancementType: 'enhoxhh' },
        withVersion(v, o),
      ),
    url: '/sap/bc/adt/enhancements/enhoxhh/zenh_c',
    accept: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
  }),
  reader({
    kind: 'feature toggle',
    handler: (c) =>
      c.getFeatureToggle({ ...featureToggleDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ featureToggleName: 'ZFT_C' }, v, o),
    url: '/sap/bc/adt/sfw/featuretoggles/zft_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    version: 'params',
  }),
  reader({
    kind: 'feature toggle metadata',
    handler: (c) =>
      c.getFeatureToggle({ ...featureToggleDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ featureToggleName: 'ZFT_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/sfw/featuretoggles/zft_c',
    accept: 'application/vnd.sap.adt.blues.v1+xml',
    version: 'params',
  }),
  reader({
    kind: 'message class metadata',
    handler: (c) =>
      c.getMessageClass({ ...messageClassDocuments, metadata: wireItself }),
    call: (h, v, o) => h.readMetadata({ name: 'ZMC_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/messageclass/zmc_c',
    accept: 'application/vnd.sap.adt.mc.messageclass+xml, application/xml',
  }),
  reader({
    kind: 'message class message',
    handler: (c) =>
      c.getMessageClassMessage({ ...messageDocuments, read: wireFacts }),
    call: (h, v, o) => h.read({ className: 'ZMC_C', msgno: '001' }, v, o),
    url: '/sap/bc/adt/messageclass/zmc_c',
    accept: 'application/vnd.sap.adt.mc.messageclass+xml, application/xml',
  }),
  reader({
    kind: 'message class message metadata',
    handler: (c) =>
      c.getMessageClassMessage({ ...messageDocuments, read: wireFacts }),
    call: (h, v, o) =>
      h.readMetadata({ className: 'ZMC_C', msgno: '001' }, withVersion(v, o)),
    url: '/sap/bc/adt/messageclass/zmc_c',
    accept: 'application/vnd.sap.adt.mc.messageclass+xml, application/xml',
  }),
  reader({
    kind: 'package metadata',
    handler: (c) => c.getPackage({ ...packageDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ packageName: 'ZPKG_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/packages/zpkg_c',
    accept:
      'application/vnd.sap.adt.packages.v2+xml, application/vnd.sap.adt.packages.v1+xml',
  }),
  reader({
    kind: 'service binding',
    handler: (c) =>
      c.getServiceBinding({ ...serviceDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ bindingName: 'ZSB_C' }, v, o),
    url: '/sap/bc/adt/businessservices/bindings/zsb_c',
    accept:
      'application/vnd.sap.adt.businessservices.servicebinding.v1+xml, application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
    version: 'params',
  }),
  reader({
    kind: 'service binding metadata',
    handler: (c) =>
      c.getServiceBinding({ ...serviceDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ bindingName: 'ZSB_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/businessservices/bindings/zsb_c',
    accept:
      'application/vnd.sap.adt.businessservices.servicebinding.v1+xml, application/vnd.sap.adt.businessservices.servicebinding.v2+xml',
    version: 'params',
  }),
  reader({
    kind: 'transformation',
    handler: (c) =>
      c.getTransformation({ ...transformationDocuments, source: wireItself }),
    call: (h, v, o) => h.read({ transformationName: 'ZXSLT_C' }, v, o),
    url: '/sap/bc/adt/xslt/transformations/zxslt_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'transformation metadata',
    handler: (c) =>
      c.getTransformation({ ...transformationDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ transformationName: 'ZXSLT_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/xslt/transformations/zxslt_c',
    accept: 'application/vnd.sap.adt.transformations+xml',
  }),
  reader({
    kind: 'transport request metadata',
    handler: (c) =>
      c.getRequest({ ...transportDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readMetadata({ transportNumber: 'E19K900001' }, withVersion(v, o)),
    url: '/sap/bc/adt/cts/transportrequests/E19K900001',
    accept: undefined,
    version: 'none',
  }),
  reader({
    kind: 'generic source read (getUtils)',
    handler: (c) => c.getUtils({ ...utilDocuments, source: wireItself }),
    call: (h, v, o) => h.readObjectSource('PROG/P', 'ZPROG_C', undefined, v, o),
    url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
    accept: SOURCE,
  }),
  reader({
    kind: 'generic metadata read (getUtils)',
    handler: (c) => c.getUtils({ ...utilDocuments, metadata: wireItself }),
    call: (h, v, o) =>
      h.readObjectMetadata('PROG/P', 'ZPROG_C', undefined, withVersion(v, o)),
    url: '/sap/bc/adt/programs/programs/zprog_c',
    accept:
      'application/vnd.sap.adt.programs.programs.v2+xml, application/vnd.sap.adt.programs.programs.v1+xml',
  }),
];
