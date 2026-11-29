/**
 * Every source read takes the version as interfaces-adt 25 types it —
 * `AdtReadVersion`: `active`, `inactive` or `workingArea` — and sends exactly
 * the version it is given: none is dropped, defaulted or rewritten (a class
 * include's or an enhancement's `inactive` is sent as `inactive`, a metadata
 * extension's `active` as `active`). A read given no version sends none:
 * the library substitutes no default (40.0.0).
 *
 * Each case asserts the whole URL (or the request params, for the reads that
 * pass the version that way), so a second `?` or a dropped parameter fails.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdtReadVersion } from '@mcp-abap-adt/interfaces-adt';
import { AdtClientOnPrem } from '../../../clients/AdtClientVariants';
import { AdtRuntimeClient } from '../../../clients/AdtRuntimeClient';
import { getBehaviorImplementationImplementations } from '../../../core/behaviorImplementation/read';
import { noopLogger } from '../../../utils/noopLogger';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import { RecordingConnection } from '../../helpers/recordingConnection';

/** What each version sends: the query after the address, `''` for none. */
interface Queries {
  readonly none: string;
  readonly active: string;
  readonly inactive: string;
  readonly workingArea: string;
}

interface SourceRead {
  readonly kind: string;
  readonly read: (
    client: AdtClientOnPrem,
    version: AdtReadVersion | undefined,
  ) => Promise<unknown>;
  readonly url: string;
  readonly queries: Queries;
}

/** A read that sends the version it is given and nothing without one. */
const AS_GIVEN: Queries = {
  none: '',
  active: '?version=active',
  inactive: '?version=inactive',
  workingArea: '?version=workingArea',
};

const READS: readonly SourceRead[] = [
  {
    kind: 'class',
    read: (c, v) => c.getClass().read({ className: 'ZCL_V' }, v),
    url: '/sap/bc/adt/oo/classes/zcl_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'class local types',
    read: (c, v) => c.getLocalTypes().read({ className: 'ZCL_V' }, v),
    url: '/sap/bc/adt/oo/classes/zcl_v/includes/implementations',
    queries: AS_GIVEN,
  },
  {
    kind: 'class local definitions',
    read: (c, v) => c.getLocalDefinitions().read({ className: 'ZCL_V' }, v),
    url: '/sap/bc/adt/oo/classes/zcl_v/includes/definitions',
    queries: AS_GIVEN,
  },
  {
    kind: 'class local macros',
    read: (c, v) => c.getLocalMacros().read({ className: 'ZCL_V' }, v),
    url: '/sap/bc/adt/oo/classes/zcl_v/includes/macros',
    queries: AS_GIVEN,
  },
  {
    kind: 'class local test classes',
    read: (c, v) => c.getLocalTestClass().read({ className: 'ZCL_V' }, v),
    url: '/sap/bc/adt/oo/classes/zcl_v/includes/testclasses',
    queries: AS_GIVEN,
  },
  {
    kind: 'behavior implementation',
    read: (c, v) =>
      c.getBehaviorImplementation().read({ className: 'ZBP_V' }, v),
    url: '/sap/bc/adt/oo/classes/zbp_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'interface',
    read: (c, v) => c.getInterface().read({ interfaceName: 'ZIF_V' }, v),
    url: '/sap/bc/adt/oo/interfaces/zif_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'program',
    read: (c, v) => c.getProgram().read({ programName: 'ZPROG_V' }, v),
    url: '/sap/bc/adt/programs/programs/zprog_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'include',
    read: (c, v) => c.getInclude().read({ includeName: 'ZINC_V' }, v),
    url: '/sap/bc/adt/programs/includes/zinc_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'function group',
    read: (c, v) =>
      c.getFunctionGroup().read({ functionGroupName: 'ZFG_V' }, v),
    url: '/sap/bc/adt/functions/groups/zfg_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'function module',
    read: (c, v) =>
      c
        .getFunctionModule()
        .read({ functionGroupName: 'ZFG_V', functionModuleName: 'Z_FM_V' }, v),
    url: '/sap/bc/adt/functions/groups/zfg_v/fmodules/z_fm_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'function include',
    read: (c, v) =>
      c
        .getFunctionInclude()
        .read({ functionGroupName: 'ZFG_V', includeName: 'LZFG_VF01' }, v),
    url: '/sap/bc/adt/functions/groups/zfg_v/includes/lzfg_vf01/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'DDL source',
    read: (c, v) => c.getDdl().read({ ddlName: 'ZDDL_V' }, v),
    url: '/sap/bc/adt/ddic/ddl/sources/zddl_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'table',
    read: (c, v) => c.getTable().read({ tableName: 'ZTAB_V' }, v),
    url: '/sap/bc/adt/ddic/tables/ztab_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'structure',
    read: (c, v) => c.getStructure().read({ structureName: 'ZSTR_V' }, v),
    url: '/sap/bc/adt/ddic/structures/zstr_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'append structure',
    read: (c, v) =>
      c.getAppendStructure().read({ appendStructureName: 'ZAPP_V' }, v),
    url: '/sap/bc/adt/ddic/structures/zapp_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'service definition',
    read: (c, v) =>
      c.getServiceDefinition().read({ serviceDefinitionName: 'ZSD_V' }, v),
    url: '/sap/bc/adt/ddic/srvd/sources/zsd_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'metadata extension',
    read: (c, v) => c.getMetadataExtension().read({ name: 'ZMDE_V' }, v),
    url: '/sap/bc/adt/ddic/ddlx/sources/zmde_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'access control',
    read: (c, v) =>
      c.getAccessControl().read({ accessControlName: 'ZDCL_V' }, v),
    url: '/sap/bc/adt/acm/dcl/sources/zdcl_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'behavior definition',
    read: (c, v) => c.getBehaviorDefinition().read({ name: 'ZBDEF_V' }, v),
    url: '/sap/bc/adt/bo/behaviordefinitions/zbdef_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'transformation',
    read: (c, v) =>
      c.getTransformation().read({ transformationName: 'ZXSLT_V' }, v),
    url: '/sap/bc/adt/xslt/transformations/zxslt_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'scalar function',
    read: (c, v) =>
      c.getScalarFunction().read({ scalarFunctionName: 'ZSF_V' }, v),
    url: '/sap/bc/adt/ddic/dsfd/sources/zsf_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'scalar function implementation',
    read: (c, v) =>
      c
        .getScalarFunctionImplementation()
        .read({ implementationName: 'ZSFI_V' }, v),
    url: '/sap/bc/adt/ddic/dsfi/zsfi_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'enhancement',
    read: (c, v) =>
      c
        .getEnhancement()
        .read({ enhancementName: 'ZENH_V', enhancementType: 'enhoxhh' }, v),
    url: '/sap/bc/adt/enhancements/enhoxhh/zenh_v/source/main',
    queries: AS_GIVEN,
  },
  {
    kind: 'generic source read (getUtils)',
    read: (c, v) =>
      c.getUtils().readObjectSource('PROG/P', 'ZPROG_V', undefined, v),
    url: '/sap/bc/adt/programs/programs/zprog_v/source/main',
    queries: AS_GIVEN,
  },
];

const VERSIONS: readonly AdtReadVersion[] = [
  'active',
  'inactive',
  'workingArea',
];

async function sentUrl(
  read: SourceRead,
  version: AdtReadVersion | undefined,
): Promise<string | undefined> {
  const connection = new RecordingConnection();
  await read.read(new AdtClientOnPrem(connection, noopLogger), version);
  assertLength(connection.sent, 1);
  return connection.sent[0]?.url;
}

each(describe, READS)('$kind source read', (read) => {
  each(it, VERSIONS)('version %s', async (version) => {
    assert.equal(
      await sentUrl(read, version),
      `${read.url}${read.queries[version]}`,
    );
  });

  it('no version', async () => {
    assert.equal(
      await sentUrl(read, undefined),
      `${read.url}${read.queries.none}`,
    );
  });
});

describe('the generic source address', () => {
  each(it, VERSIONS)(
    'an enhancement source address carries %s as given',
    (version) => {
      const utils = new AdtClientOnPrem(
        new RecordingConnection(),
        noopLogger,
      ).getUtils();
      assert.equal(
        utils.getObjectSourceUri('ENHO/XHH', 'ZENH_V', undefined, version),
        `/sap/bc/adt/enhancements/enhoxhh/zenh_v/source/main?version=${version}`,
      );
    },
  );

  each(it, VERSIONS)('getObjectSourceUri builds version %s', (version) => {
    const utils = new AdtClientOnPrem(
      new RecordingConnection(),
      noopLogger,
    ).getUtils();
    assert.equal(
      utils.getObjectSourceUri('CLAS/OC', 'ZCL_V', undefined, version),
      `/sap/bc/adt/oo/classes/zcl_v/source/main?version=${version}`,
    );
  });
});

/**
 * Reads that hand the version to the connection as request params: the
 * feature toggle's read and its source, the service binding's read, and the
 * application log's object and source (measured on S/4HANA 2025, 2026-11-01:
 * `200` for the three values, `400` for any other).
 */
describe('reads that pass the version as request params', () => {
  async function sent(
    read: (client: AdtClientOnPrem) => Promise<unknown>,
  ): Promise<{ url?: string; params?: unknown }> {
    const connection = new RecordingConnection();
    await read(new AdtClientOnPrem(connection, noopLogger));
    assertLength(connection.sent, 1);
    return { url: connection.sent[0]?.url, params: connection.sent[0]?.params };
  }

  each(it, VERSIONS)('feature toggle read sends %s', async (version) => {
    assertEqual(
      await sent((c) =>
        c.getFeatureToggle().read({ featureToggleName: 'ZFT_V' }, version),
      ),
      {
        url: '/sap/bc/adt/sfw/featuretoggles/zft_v',
        params: { version },
      },
    );
  });

  each(it, VERSIONS)('feature toggle source sends %s', async (version) => {
    assertEqual(
      await sent((c) =>
        c
          .getFeatureToggle()
          .readSource({ featureToggleName: 'ZFT_V' }, version),
      ),
      {
        url: '/sap/bc/adt/sfw/featuretoggles/zft_v/source/main',
        params: { version },
      },
    );
  });

  each(it, VERSIONS)('service binding read sends %s', async (version) => {
    assertEqual(
      await sent((c) =>
        c.getServiceBinding().read({ bindingName: 'ZSB_V' }, version),
      ),
      {
        url: '/sap/bc/adt/businessservices/bindings/zsb_v',
        params: { version },
      },
    );
  });
});

describe('the application log passes the version as request params', () => {
  async function sent(
    read: (runtime: AdtRuntimeClient) => Promise<unknown>,
  ): Promise<{ url?: string; params?: unknown }> {
    const connection = new RecordingConnection();
    await read(new AdtRuntimeClient(connection, noopLogger));
    assertLength(connection.sent, 1);
    return { url: connection.sent[0]?.url, params: connection.sent[0]?.params };
  }

  each(it, VERSIONS)('object sends %s', async (version) => {
    assertEqual(
      await sent((r) => r.getApplicationLog().getObject('ZLOG_V', { version })),
      {
        url: '/sap/bc/adt/applicationlog/objects/ZLOG_V',
        params: { version },
      },
    );
  });

  each(it, VERSIONS)('source sends %s', async (version) => {
    assertEqual(
      await sent((r) => r.getApplicationLog().getSource('ZLOG_V', { version })),
      {
        url: '/sap/bc/adt/applicationlog/objects/ZLOG_V/source/main',
        params: { version },
      },
    );
  });
});

describe('the behaviour implementation include sends the version it is given', () => {
  each(it, VERSIONS)('%s', async (version) => {
    const connection = new RecordingConnection();
    await getBehaviorImplementationImplementations(
      connection,
      'ZBP_V',
      version,
    );
    assert.equal(
      connection.sent[0]?.url,
      `/sap/bc/adt/oo/classes/zbp_v/includes/implementations?version=${version}`,
    );
  });

  it('none: no version, as before', async () => {
    const connection = new RecordingConnection();
    await getBehaviorImplementationImplementations(connection, 'ZBP_V');
    assert.equal(
      connection.sent[0]?.url,
      '/sap/bc/adt/oo/classes/zbp_v/includes/implementations',
    );
  });
});

describe('a message class message read sends the version it is given', () => {
  each(it, VERSIONS)('read %s', async (version) => {
    const connection = new RecordingConnection();
    await new AdtClientOnPrem(connection, noopLogger)
      .getMessageClassMessage()
      .read({ className: 'ZMC_V', msgno: '001' }, version);
    assert.equal(
      connection.sent[0]?.url,
      `/sap/bc/adt/messageclass/zmc_v?version=${version}`,
    );
  });

  each(it, VERSIONS)('readMetadata %s', async (version) => {
    const connection = new RecordingConnection();
    await new AdtClientOnPrem(connection, noopLogger)
      .getMessageClassMessage()
      .readMetadata({ className: 'ZMC_V', msgno: '001' }, { version });
    assert.equal(
      connection.sent[0]?.url,
      `/sap/bc/adt/messageclass/zmc_v?version=${version}`,
    );
  });

  it('none: no version, as before', async () => {
    const connection = new RecordingConnection();
    await new AdtClientOnPrem(connection, noopLogger)
      .getMessageClassMessage()
      .read({ className: 'ZMC_V', msgno: '001' });
    assert.equal(connection.sent[0]?.url, '/sap/bc/adt/messageclass/zmc_v');
  });
});

describe('the feature toggle sends no version when none is named', () => {
  it('read', async () => {
    const connection = new RecordingConnection();
    await new AdtClientOnPrem(connection, noopLogger)
      .getFeatureToggle()
      .read({ featureToggleName: 'ZFT_V' });
    assert.equal(connection.sent[0]?.params, undefined);
  });

  it('readSource', async () => {
    const connection = new RecordingConnection();
    await new AdtClientOnPrem(connection, noopLogger)
      .getFeatureToggle()
      .readSource({ featureToggleName: 'ZFT_V' });
    assert.equal(connection.sent[0]?.params, undefined);
  });
});
