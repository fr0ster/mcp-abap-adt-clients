/**
 * The conditional read (interfaces-adt 34.2.1, interfaces-adt-connection
 * 5.3.1).
 *
 * Every `read` and `readMetadata` whose request goes through a request
 * function that reads `ifNoneMatch` — the generic object reads
 * (`objectSourceWire`, `objectMetadataWire`) and the include, function
 * include, function group and class include reads — and `AdtUtils`'
 * `readObjectSource` / `readObjectMetadata` send `If-None-Match:
 * <ifNoneMatch>` exactly when `ifNoneMatch` is given, and with it
 * `admitNotModified: true`. Without the option nothing is added. The rest of
 * the request — URL, version query, `Accept` — is the one stated per row,
 * with the option and without it.
 *
 * A `304` to such a read is a success carrying `notModified: true`, read from
 * that answer (its status and its `ETag` as SAP sent them), and `analyse` is
 * not asked to judge its empty body; so is a `304` a connection threw (one
 * that does not honour `admitNotModified`). Every other thrown failure stays a
 * failure; without the option a `304` stays a failure; a `200` never carries
 * `notModified`.
 *
 * The table is every member that reaches a conditional request function: a
 * member is conditional because its request function is, not because it
 * remembers a flag, so a row here proves the member passes its options on.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  AdtReadVersion,
  IAdtError,
  IAdtResponse,
  IAnalyse,
} from '@mcp-abap-adt/interfaces-adt';
import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapRequestOptions,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { classDocuments } from '../../../../core/class/types';
import { ddlDocuments } from '../../../../core/ddl/types';
import { functionGroupDocuments } from '../../../../core/functionGroup/types';
import { functionIncludeDocuments } from '../../../../core/functionInclude/types';
import { functionModuleDocuments } from '../../../../core/functionModule/types';
import { includeDocuments } from '../../../../core/include/types';
import { interfaceDocuments } from '../../../../core/interface/types';
import { programDocuments } from '../../../../core/program/types';
import { sendRead } from '../../../../core/shared/conditionalRead';
import { utilDocuments } from '../../../../core/shared/utilResultSet';
import { structureDocuments } from '../../../../core/structure/types';
import { tableDocuments } from '../../../../core/table/types';
import { tableSettingsDocuments } from '../../../../core/tableSettings/types';
import { answering } from '../../../../utils/adtResponse';
import { noopLogger } from '../../../../utils/noopLogger';
import { isWireResponse } from '../../../../utils/ownValue';
import { wireItself } from '../../../../utils/resultStrategy';
import { assertLength } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';
import { RecordingConnection } from '../../../helpers/recordingConnection';

const ETAG = 'W/"20261201120000001"';

const SOURCE = 'text/plain';
const CLASS_METADATA =
  'application/vnd.sap.adt.oo.classes.v4+xml, application/vnd.sap.adt.oo.classes.v3+xml, application/vnd.sap.adt.oo.classes.v2+xml, application/vnd.sap.adt.oo.classes.v1+xml';
const INTERFACE_METADATA =
  'application/vnd.sap.adt.oo.interfaces.v5+xml, application/vnd.sap.adt.oo.interfaces.v4+xml, application/vnd.sap.adt.oo.interfaces.v3+xml, application/vnd.sap.adt.oo.interfaces.v2+xml, application/vnd.sap.adt.oo.interfaces+xml';
const PROGRAM_METADATA =
  'application/vnd.sap.adt.programs.programs.v2+xml, application/vnd.sap.adt.programs.programs.v1+xml';
const FUNCTION_MODULE_METADATA =
  'application/vnd.sap.adt.functions.fmodules+xml, application/vnd.sap.adt.functions.fmodules.v2+xml, application/vnd.sap.adt.functions.fmodules.v3+xml';
const TABLE_METADATA =
  'application/vnd.sap.adt.blues.v1+xml, application/vnd.sap.adt.tables.v2+xml';
const STRUCTURE_METADATA =
  'application/vnd.sap.adt.structures.v2+xml, application/vnd.sap.adt.structures.v1+xml';
const DDL_METADATA = 'application/vnd.sap.adt.ddlSource+xml';
const TABLE_SETTINGS_METADATA = 'application/vnd.sap.adt.table.settings.v2+xml';

interface ReadOptions {
  readonly ifNoneMatch?: string;
  readonly analyse?: IAnalyse<IAdtError>;
}

interface ConditionalReader {
  readonly kind: string;
  /** The read, its answer kept whole (`wireItself`). */
  readonly read: (
    client: AdtClientOnPrem,
    version: AdtReadVersion | undefined,
    options: ReadOptions,
  ) => Promise<IAdtResponse<unknown>>;
  /** The address, before the version query. */
  readonly url: string;
  readonly accept: string;
}

/** A metadata read takes its version in the options. */
const withVersion = (
  version: AdtReadVersion | undefined,
  options: ReadOptions,
) => (version === undefined ? options : { ...options, version });

const CLASS = { ...classDocuments, source: wireItself, metadata: wireItself };

const READERS: readonly ConditionalReader[] = [
  {
    kind: 'class',
    read: (c, v, o) => c.getClass(CLASS).read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'class metadata',
    read: (c, v, o) =>
      c.getClass(CLASS).readMetadata({ className: 'ZCL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zcl_c',
    accept: CLASS_METADATA,
  },
  {
    kind: 'class local types',
    read: (c, v, o) =>
      c.getLocalTypes(CLASS).read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/implementations',
    accept: SOURCE,
  },
  {
    kind: 'class local types metadata (the class)',
    read: (c, v, o) =>
      c
        .getLocalTypes(CLASS)
        .readMetadata({ className: 'ZCL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zcl_c',
    accept: CLASS_METADATA,
  },
  {
    kind: 'class local definitions',
    read: (c, v, o) =>
      c.getLocalDefinitions(CLASS).read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/definitions',
    accept: SOURCE,
  },
  {
    kind: 'class local macros',
    read: (c, v, o) =>
      c.getLocalMacros(CLASS).read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/macros',
    accept: SOURCE,
  },
  {
    kind: 'class local test classes',
    read: (c, v, o) =>
      c.getLocalTestClass(CLASS).read({ className: 'ZCL_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zcl_c/includes/testclasses',
    accept: SOURCE,
  },
  {
    kind: 'behavior implementation',
    read: (c, v, o) =>
      c.getBehaviorImplementation(CLASS).read({ className: 'ZBP_C' }, v, o),
    url: '/sap/bc/adt/oo/classes/zbp_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'behavior implementation metadata',
    read: (c, v, o) =>
      c
        .getBehaviorImplementation(CLASS)
        .readMetadata({ className: 'ZBP_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/classes/zbp_c',
    accept: CLASS_METADATA,
  },
  {
    kind: 'interface',
    read: (c, v, o) =>
      c
        .getInterface({ ...interfaceDocuments, source: wireItself })
        .read({ interfaceName: 'ZIF_C' }, v, o),
    url: '/sap/bc/adt/oo/interfaces/zif_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'interface metadata',
    read: (c, v, o) =>
      c
        .getInterface({ ...interfaceDocuments, metadata: wireItself })
        .readMetadata({ interfaceName: 'ZIF_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/oo/interfaces/zif_c',
    accept: INTERFACE_METADATA,
  },
  {
    kind: 'program',
    read: (c, v, o) =>
      c
        .getProgram({ ...programDocuments, source: wireItself })
        .read({ programName: 'ZPROG_C' }, v, o),
    url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'program metadata',
    read: (c, v, o) =>
      c
        .getProgram({ ...programDocuments, metadata: wireItself })
        .readMetadata({ programName: 'ZPROG_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/programs/programs/zprog_c',
    accept: PROGRAM_METADATA,
  },
  {
    kind: 'include',
    read: (c, v, o) =>
      c
        .getInclude({ ...includeDocuments, source: wireItself })
        .read({ includeName: 'ZINC_C' }, v, o),
    url: '/sap/bc/adt/programs/includes/zinc_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'function include',
    read: (c, v, o) =>
      c
        .getFunctionInclude({ ...functionIncludeDocuments, source: wireItself })
        .read({ functionGroupName: 'ZFG_C', includeName: 'LZFG_CF01' }, v, o),
    url: '/sap/bc/adt/functions/groups/zfg_c/includes/lzfg_cf01/source/main',
    accept: SOURCE,
  },
  {
    kind: 'function module',
    read: (c, v, o) =>
      c
        .getFunctionModule({ ...functionModuleDocuments, source: wireItself })
        .read(
          { functionGroupName: 'ZFG_C', functionModuleName: 'Z_FM_C' },
          v,
          o,
        ),
    url: '/sap/bc/adt/functions/groups/zfg_c/fmodules/z_fm_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'function module metadata',
    read: (c, v, o) =>
      c
        .getFunctionModule({ ...functionModuleDocuments, metadata: wireItself })
        .readMetadata(
          { functionGroupName: 'ZFG_C', functionModuleName: 'Z_FM_C' },
          withVersion(v, o),
        ),
    url: '/sap/bc/adt/functions/groups/zfg_c/fmodules/z_fm_c',
    accept: FUNCTION_MODULE_METADATA,
  },
  {
    kind: 'function group',
    read: (c, v, o) =>
      c
        .getFunctionGroup({ ...functionGroupDocuments, source: wireItself })
        .read({ functionGroupName: 'ZFG_C' }, v, o),
    url: '/sap/bc/adt/functions/groups/zfg_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'table',
    read: (c, v, o) =>
      c
        .getTable({ ...tableDocuments, source: wireItself })
        .read({ tableName: 'ZTAB_C' }, v, o),
    url: '/sap/bc/adt/ddic/tables/ztab_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'table metadata',
    read: (c, v, o) =>
      c
        .getTable({ ...tableDocuments, metadata: wireItself })
        .readMetadata({ tableName: 'ZTAB_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/tables/ztab_c',
    accept: TABLE_METADATA,
  },
  {
    kind: 'table settings',
    read: (c, v, o) =>
      c
        .getTableSettings({ ...tableSettingsDocuments, metadata: wireItself })
        .readMetadata({ tableName: 'ZTAB_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/db/settings/ztab_c',
    accept: TABLE_SETTINGS_METADATA,
  },
  {
    kind: 'structure',
    read: (c, v, o) =>
      c
        .getStructure({ ...structureDocuments, source: wireItself })
        .read({ structureName: 'ZSTR_C' }, v, o),
    url: '/sap/bc/adt/ddic/structures/zstr_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'structure metadata',
    read: (c, v, o) =>
      c
        .getStructure({ ...structureDocuments, metadata: wireItself })
        .readMetadata({ structureName: 'ZSTR_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/structures/zstr_c',
    accept: STRUCTURE_METADATA,
  },
  {
    kind: 'DDL source',
    read: (c, v, o) =>
      c
        .getDdl({ ...ddlDocuments, source: wireItself })
        .read({ ddlName: 'ZDDL_C' }, v, o),
    url: '/sap/bc/adt/ddic/ddl/sources/zddl_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'DDL source metadata',
    read: (c, v, o) =>
      c
        .getDdl({ ...ddlDocuments, metadata: wireItself })
        .readMetadata({ ddlName: 'ZDDL_C' }, withVersion(v, o)),
    url: '/sap/bc/adt/ddic/ddl/sources/zddl_c',
    accept: DDL_METADATA,
  },
  {
    kind: 'generic source read (getUtils)',
    read: (c, v, o) =>
      c
        .getUtils({ ...utilDocuments, source: wireItself })
        .readObjectSource('PROG/P', 'ZPROG_C', undefined, v, o),
    url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
    accept: SOURCE,
  },
  {
    kind: 'generic metadata read (getUtils)',
    read: (c, v, o) =>
      c
        .getUtils({ ...utilDocuments, metadata: wireItself })
        .readObjectMetadata('PROG/P', 'ZPROG_C', undefined, withVersion(v, o)),
    url: '/sap/bc/adt/programs/programs/zprog_c',
    accept: PROGRAM_METADATA,
  },
];

/** A recording connection that answers each request with `status`. */
class AnsweringConnection extends RecordingConnection {
  constructor(private readonly status: number) {
    super();
  }

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    const answer = await super.makeAdtRequest<T, D>(options);
    return {
      ...answer,
      status: this.status,
      statusText: this.status === 304 ? 'Not Modified' : 'OK',
      headers: { etag: ETAG },
    };
  }
}

/**
 * A connection that does not honour `admitNotModified`: it throws what
 * `thrown` makes, the way a transport refuses a status.
 */
class ThrowingConnection extends RecordingConnection {
  constructor(private readonly thrown: () => unknown) {
    super();
  }

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest<T, D>(options);
    throw this.thrown();
  }
}

/** A transport's refusal of `status`, with the answer attached. */
const refusal = (status: unknown) => () =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    response: {
      status,
      statusText: 'refused',
      headers: { etag: ETAG },
      data: '',
    },
  });

/** The failures a conditional read keeps as failures. */
const STILL_FAILURES: ReadonlyArray<readonly [string, () => unknown]> = [
  ['a thrown 404', refusal(404)],
  ['a thrown 500', refusal(500)],
  ["a thrown status '304' (a string)", refusal('304')],
  ['a thrown value with no response', () => new Error('socket hang up')],
];

async function sentWith(
  reader: ConditionalReader,
  version: AdtReadVersion | undefined,
  options: ReadOptions,
): Promise<IAbapRequestOptions> {
  const connection = new RecordingConnection();
  await reader.read(
    new AdtClientOnPrem(connection, noopLogger),
    version,
    options,
  );
  assertLength(connection.sent, 1);
  const [request] = connection.sent;
  assert.ok(request);
  return request;
}

/** The header of `name`, in whatever letter case it was sent. */
function headerNamed(
  request: IAbapRequestOptions,
  name: string,
): string | undefined {
  const entry = Object.entries(request.headers ?? {}).find(
    ([key]) => key.toLowerCase() === name.toLowerCase(),
  );
  return entry === undefined ? undefined : String(entry[1]);
}

/** An `analyse` that records whether it was asked. */
function recordingAnalyse(): {
  analyse: IAnalyse<IAdtError>;
  calls: number[];
} {
  const calls: number[] = [];
  return {
    calls,
    analyse: (verdict) => {
      calls.push(1);
      return verdict;
    },
  };
}

/** A not-modified answer, read whole: SAP's status and `ETag` as sent. */
function assertNotModified(answer: IAdtResponse<unknown>): void {
  assert.equal(answer.ok, true);
  if (!answer.ok) return;
  const result = answer.getResult();
  assert.equal(result.notModified, true);
  assert.ok(isWireResponse(result.value));
  assert.equal(result.value.status, 304);
  assert.equal(result.value.headers.etag, ETAG);
}

each(describe, READERS)('the conditional $kind read', (reader) => {
  it('sends If-None-Match exactly when ifNoneMatch is given', async () => {
    const withOption = await sentWith(reader, undefined, {
      ifNoneMatch: ETAG,
    });
    assert.equal(headerNamed(withOption, 'If-None-Match'), ETAG);

    const without = await sentWith(reader, undefined, {});
    assert.equal(headerNamed(without, 'If-None-Match'), undefined);
  });

  it('admits 304 only under ifNoneMatch', async () => {
    const withOption = await sentWith(reader, undefined, {
      ifNoneMatch: ETAG,
    });
    assert.equal(withOption.admitNotModified, true);

    const without = await sentWith(reader, undefined, {});
    assert.equal(Object.hasOwn(without, 'admitNotModified'), false);
  });

  each(it, [
    [undefined, ''],
    ['inactive', '?version=inactive'],
  ] as const)(
    'the rest of the request is the one stated (version %s)',
    async (version, query) => {
      for (const options of [{ ifNoneMatch: ETAG }, {}]) {
        const request = await sentWith(reader, version, options);
        assert.equal(request.url, `${reader.url}${query}`);
        assert.equal(request.method, 'GET');
        assert.equal(headerNamed(request, 'Accept'), reader.accept);
        const { 'If-None-Match': _sent, ...rest } = request.headers ?? {};
        assert.deepEqual(Object.keys(rest), ['Accept']);
      }
    },
  );

  it('a 304 is a success with notModified, read whole, and analyse is not asked', async () => {
    const { analyse, calls } = recordingAnalyse();
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
      undefined,
      { ifNoneMatch: ETAG, analyse },
    );
    assertNotModified(answer);
    assertLength(calls, 0);
  });

  it('a 200 carries no notModified', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(200), noopLogger),
      undefined,
      { ifNoneMatch: ETAG },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
  });

  it('a thrown 304 under ifNoneMatch is notModified, read whole', async () => {
    const { analyse, calls } = recordingAnalyse();
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
      undefined,
      { ifNoneMatch: ETAG, analyse },
    );
    assertNotModified(answer);
    assertLength(calls, 0);
  });

  each(it, STILL_FAILURES)(
    '%s under ifNoneMatch stays a failure',
    async (_name, thrown) => {
      const answer = await reader.read(
        new AdtClientOnPrem(new ThrowingConnection(thrown), noopLogger),
        undefined,
        { ifNoneMatch: ETAG },
      );
      assert.equal(answer.ok, false);
    },
  );

  it('a thrown 304 without ifNoneMatch stays a failure', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
      undefined,
      {},
    );
    assert.equal(answer.ok, false);
    if (answer.ok) return;
    assert.equal(answer.getError().response?.status, 304);
  });

  it('a resolved 304 without ifNoneMatch stays a failure', async () => {
    const answer = await reader.read(
      new AdtClientOnPrem(new AnsweringConnection(304), noopLogger),
      undefined,
      {},
    );
    assert.equal(answer.ok, false);
  });
});

describe('a cleared verdict on a 304 without ifNoneMatch', () => {
  it('is read from that answer and carries no notModified', async () => {
    const [reader] = READERS;
    assert.ok(reader);
    const answer = await reader.read(
      new AdtClientOnPrem(new ThrowingConnection(refusal(304)), noopLogger),
      undefined,
      { analyse: () => ADT_NO_FAILURE },
    );
    assert.equal(answer.ok, true);
    if (!answer.ok) return;
    assert.equal(Object.hasOwn(answer.getResult(), 'notModified'), false);
  });
});

/** A recording connection that answers every request with one object. */
class SharedAnswerConnection extends RecordingConnection {
  readonly answer: IAdtWireResponse = {
    status: 304,
    statusText: 'Not Modified',
    headers: { etag: ETAG },
    data: '',
  };

  override async makeAdtRequest<T = unknown, D = unknown>(
    options: IAbapRequestOptions,
  ): Promise<IAdtWireResponse<T, D>> {
    await super.makeAdtRequest<T, D>(options);
    // `T` and `D` are the caller's; the one shared object is the point.
    return this.answer as IAdtWireResponse<T, D>;
  }
}

describe('a conditional mark serves exactly one answer', () => {
  // A client copies every answer where the connection enters it
  // (`withRequestTrace`), so the shared object is sent at the seam itself:
  // `sendRead` and `answering`, as every conditional member composes them.
  it('the same answer object to a later read without ifNoneMatch stays a failure', async () => {
    const connection = new SharedAnswerConnection();
    const request: IAbapRequestOptions = {
      url: '/sap/bc/adt/programs/programs/zprog_c/source/main',
      method: 'GET',
      timeout: 0,
      headers: { Accept: SOURCE },
    };

    const conditional = await answering(
      () => sendRead(connection, request, { ifNoneMatch: ETAG }),
      wireItself,
    );
    assertNotModified(conditional);

    const unconditional = await answering(
      () => sendRead(connection, request, {}),
      wireItself,
    );
    assert.equal(unconditional.ok, false);
  });
});
