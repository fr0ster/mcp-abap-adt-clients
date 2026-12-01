/**
 * Live: the conditional read — `read` / `readMetadata` with `ifNoneMatch`,
 * sent as `If-None-Match` (adt-clients 49.0.1). On premise and on the cloud.
 *
 * Each reader is read once — SAP answers `200` with an `ETag` — and again
 * with that `ETag`; the second read must come back `notModified` (`304`): a
 * program, a program include, an interface, a function group's own source, a
 * function module's source, a function group's includes, a class's local
 * includes (definitions, implementations, macros, test classes) and a class's
 * metadata. A class's own source (`source/main`) may answer `200` (on the
 * cloud always): for it the second read is `notModified` or a `200` with an
 * `ETag`, and the run logs which. Every answer is a test diagnostic, so the
 * report holds what SAP answered per reader.
 *
 * The created cases make their objects under fresh names in the local package
 * of their case (`$TMP` on premise; on the cloud the test package that takes
 * no transport), read every reader as version `inactive`, activate the
 * objects with the library's activation members, check the user's inactive
 * list names none of them, and read every reader again as version `active`.
 * The class case then changes the class's local implementations include,
 * activates the class and reads the include, active, with its old `ETag`: SAP
 * answers `200` with a new `ETag` and the new text, and a read with the new
 * `ETag` is `notModified` again. After each unlock that follows a successful
 * write, a second session proves the lock released (`expectLockReleased`,
 * when `environment.verify_lock_released` is on). A function group still inactive
 * once its module and include are active (both checked first) is activated
 * with its main program, as `activationAnswers.test.ts` measured. Each case
 * deletes what it created and reads its absence back (its metadata) — also
 * when a step failed, and every object even when another's cleanup threw; a
 * function group is deleted whatever its module's and include's cleanup
 * answered. The delivered case reads SAP's own class and interface, active,
 * and writes nothing.
 *
 * Off by default: `conditional_read.test_cases[<case>].enabled` and
 * `.params.package_name` in the overlay turn each case on.
 *
 * Run: npm test -- integration/shared/conditionalRead.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, type TestContext } from 'node:test';
import {
  analyseActivation,
  analyseDeletion,
  analyseException,
} from '@mcp-abap-adt/adt-strategies';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../clients/AdtClient';
import { classDocuments } from '../../../core/class/types';
import { functionGroupDocuments } from '../../../core/functionGroup/types';
import { functionIncludeDocuments } from '../../../core/functionInclude/types';
import { functionModuleDocuments } from '../../../core/functionModule/types';
import { includeDocuments } from '../../../core/include/types';
import { interfaceDocuments } from '../../../core/interface/types';
import { programDocuments } from '../../../core/program/types';
import { wireItself } from '../../../utils/resultStrategy';
import { isCloudEnvironment } from '../../../utils/systemInfo';
import { freshSuffix, probePlace } from '../../helpers/abapUnitProbes';
import { integrationHeadersOf } from '../../helpers/adtHeaders';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../helpers/caseGate';
import {
  expectResult,
  raiseAfterCleanup,
  releasing,
} from '../../helpers/contract';
import { etagOf, removeAndReadBack } from '../../helpers/ifMatchProbes';
import { judged } from '../../helpers/judged';
import { after, before } from '../../helpers/liveHooks';
import { expectLockReleased } from '../../helpers/lockReleased';
import { sourceDirOf } from '../../helpers/packagePaths';
import {
  createTestAdtClient,
  createTestConnection,
  releaseTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createLibraryLogger,
  createTestsLogger,
} from '../../helpers/testLogger';
import {
  logTestEnd,
  logTestError,
  logTestStart,
  logTestStep,
  logTestSuccess,
} from '../../helpers/testProgressLogger';

const { getOperationDelay } = require('../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

const SECTION = 'conditional_read';

/** The two versions a created object is read in: before and after activation. */
type Version = 'inactive' | 'active';

/** A read of one reader, whole wire answer, sent with `ifNoneMatch` when given. */
type WireRead = (
  ifNoneMatch: string | undefined,
) => Promise<IAdtResponse<IAdtWireResponse>>;

/**
 * What the second read must answer: `not-modified` where SAP answers `304`;
 * `answered` where it may answer `200` (a class's own source).
 */
type Expectation = 'not-modified' | 'answered';

interface IReader {
  readonly what: string;
  readonly expect: Expectation;
  readonly readWire: WireRead;
}

/** The status of an answer's wire, and whether it is marked `notModified`. */
function answerOf(
  answer: IAdtResponse<IAdtWireResponse>,
  what: string,
): { wire: IAdtWireResponse; notModified: boolean } {
  const wire = expectResult(answer, what);
  // `expectResult` failed the test on a refusal, so the result is there.
  const notModified = answer.ok && answer.getResult().notModified === true;
  return { wire, notModified };
}

/**
 * Read once, then again with the `ETag` the first answered. Answers the line
 * the report holds; throws when the answer is not what `expect` allows.
 */
async function probeReader(reader: IReader): Promise<string> {
  logTestStep(`read ${reader.what}`, testsLogger);
  const first = answerOf(
    await reader.readWire(undefined),
    `read ${reader.what}`,
  );
  assert.equal(
    first.notModified,
    false,
    `${reader.what}: a read without ifNoneMatch was marked notModified`,
  );
  assert.equal(first.wire.status, 200, `${reader.what}: the first read`);
  const etag = etagOf(first.wire, `read ${reader.what}`);

  logTestStep(`read ${reader.what} again with its ETag`, testsLogger);
  const second = answerOf(
    await reader.readWire(etag),
    `read ${reader.what} with ifNoneMatch`,
  );
  if (second.notModified) {
    assert.equal(second.wire.status, 304, `${reader.what}: notModified`);
    return `${reader.what}: 200 ETag ${etag}; with it: 304 notModified`;
  }
  assert.equal(
    reader.expect,
    'answered',
    `${reader.what}: read with its own ETag answered ${second.wire.status}, not 304`,
  );
  assert.equal(second.wire.status, 200, `${reader.what}: the second read`);
  const secondEtag = etagOf(second.wire, `read ${reader.what} again`);
  // Nothing changed between the two reads: the whole answer carries the same
  // ETag.
  assert.equal(secondEtag, etag, `${reader.what}: the second read's ETag`);
  return `${reader.what}: 200 ETag ${etag}; with it: 200, the same ETag`;
}

/**
 * Probe every reader, each line a diagnostic of the test; answer what each
 * reader that answered otherwise said, so every reader runs before a failure.
 */
async function probeAll(
  t: TestContext,
  readers: readonly IReader[],
): Promise<string[]> {
  const failures: string[] = [];
  for (const reader of readers) {
    try {
      const line = await probeReader(reader);
      t.diagnostic(line);
      testsLogger.info?.(line);
    } catch (error) {
      const line = `${reader.what}: ${error instanceof Error ? error.message : String(error)}`;
      t.diagnostic(`FAILED ${line}`);
      failures.push(line);
    }
  }
  return failures;
}

/** Fail naming every reader that answered otherwise. */
function raiseFailures(failures: readonly string[]): void {
  if (failures.length > 0) throw new Error(failures.join('; '));
}

/**
 * Read the readers as version `inactive`, activate, read them as version
 * `active`; fail after both passes, naming each reader that answered
 * otherwise. A failed activation fails at once.
 */
async function probeBothVersions(
  t: TestContext,
  readersFor: (version: Version) => readonly IReader[],
  activate: () => Promise<void>,
): Promise<void> {
  const inactive = await probeAll(t, readersFor('inactive'));
  await activate();
  const active = await probeAll(t, readersFor('active'));
  raiseFailures([...inactive, ...active]);
}

/**
 * `removeAndReadBack`, whose throw — a transport failure in the delete or in
 * the read back — is answered as a refusal instead, so the cleanup goes on to
 * every remaining object and `raiseAfterCleanup` reports it.
 */
async function removeAndReadBackSafely(
  remove: () => Promise<IAdtResponse<unknown>>,
  readBack: () => Promise<IAdtResponse<unknown>>,
  what: string,
): Promise<string> {
  try {
    return await removeAndReadBack(remove, readBack, what);
  } catch (error) {
    return `delete and read back ${what} threw: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** The body of one created case: what it made, for its cleanup. */
async function createdCase(
  title: string,
  caseName: string,
  body: (place: ReturnType<typeof probePlace>) => Promise<void>,
  cleanup: () => Promise<string[]>,
): Promise<void> {
  const testCase = configuredCase(SECTION, caseName);
  if (!testCase) throw new Error(missingCaseMessage(SECTION, caseName));
  const place = probePlace(testCase.params ?? {});
  logTestStart(testsLogger, title, {
    name: caseName,
    params: { packageName: place.packageName },
  });
  let failed: { error: unknown } | undefined;
  try {
    await body(place);
    logTestSuccess(testsLogger, title);
  } catch (error) {
    failed = { error };
    logTestError(testsLogger, title, error);
  }
  // Cleanup deletes only what this run created and reads the absence back.
  logTestStep('delete and read back (cleanup)', testsLogger);
  const refusals = await cleanup();
  logTestEnd(testsLogger, title);
  raiseAfterCleanup(failed, refusals);
}

describe('Conditional read: ifNoneMatch, sent as If-None-Match', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let client: AdtClient;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      const isCloudSystem = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(
        connection,
        isCloudSystem,
      );
      const { client: resolvedClient } = await createTestAdtClient(
        connection,
        libraryLogger,
        systemContext,
      );
      client = resolvedClient;
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails
      // naming the reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) {
      await releaseTestConnection(connection);
    }
  });

  /** The user's inactive list, upper-cased: whatever names an object in it. */
  const inactiveList = async (): Promise<string> =>
    String(
      expectResult(
        await client.getUtils().getInactiveObjects({
          analyse: analyseException,
        }),
        'read the inactive list',
      ),
    ).toUpperCase();

  /**
   * Activation left nothing behind: the user's inactive list names none of
   * `names` (fresh names, so a match is this run's object).
   */
  const nothingLeftInactive = async (names: readonly string[]) => {
    const list = await inactiveList();
    assert.deepEqual(
      names.filter((name) => list.includes(name.toUpperCase())),
      [],
      'the inactive list still names these after the activation',
    );
  };

  gate(SECTION, 'conditional_read_program')(
    'a program and a program include: not modified, inactive and active',
    async (t: TestContext) => {
      const suffix = freshSuffix();
      const programName = `ZCR_P${suffix}`;
      const includeName = `ZCR_I${suffix}`;
      let transportRequest = '';
      let programCreated = false;
      let includeCreated = false;
      await createdCase(
        'Conditional read - a program and an include',
        'conditional_read_program',
        async (place) => {
          transportRequest = place.transportRequest;
          const include = client.getInclude();
          logTestStep('create the include', testsLogger);
          expectResult(
            await include.create(
              {
                includeName,
                packageName: place.packageName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(include, 'create'),
              },
            ),
            `create include ${includeName}`,
          );
          includeCreated = true;
          const includeHandle = expectResult(
            await include.lock({ includeName }, { analyse: analyseException }),
            `lock include ${includeName}`,
          );
          await releasing(
            async () =>
              expectResult(
                await include.update(
                  { includeName, transportRequest },
                  {
                    analyse: analyseException,
                    headers: integrationHeadersOf(include, 'update'),
                    lockHandle: includeHandle,
                    source: `* Conditional read probe\nDATA gv_probe TYPE i.\n`,
                  },
                ),
                `write include ${includeName}`,
              ),
            () =>
              include.unlock({ includeName }, includeHandle, {
                analyse: analyseException,
              }),
            `unlock include ${includeName}`,
          );
          await expectLockReleased(
            (c) => c.getInclude(),
            { includeName },
            `include ${includeName}`,
            testsLogger,
          );

          const program = client.getProgram();
          logTestStep('create the program', testsLogger);
          expectResult(
            await program.create(
              {
                programName,
                packageName: place.packageName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(program, 'create'),
              },
            ),
            `create program ${programName}`,
          );
          programCreated = true;
          const programHandle = expectResult(
            await program.lock({ programName }, { analyse: analyseException }),
            `lock program ${programName}`,
          );
          await releasing(
            async () =>
              expectResult(
                await program.update(
                  { programName, transportRequest },
                  {
                    analyse: analyseException,
                    headers: integrationHeadersOf(program, 'update'),
                    lockHandle: programHandle,
                    source: `REPORT ${programName.toLowerCase()}.\n\nINCLUDE ${includeName.toLowerCase()}.\n`,
                  },
                ),
                `write program ${programName}`,
              ),
            () =>
              program.unlock({ programName }, programHandle, {
                analyse: analyseException,
              }),
            `unlock program ${programName}`,
          );
          await expectLockReleased(
            (c) => c.getProgram(),
            { programName },
            `program ${programName}`,
            testsLogger,
          );

          const wiredProgram = client.getProgram({
            ...programDocuments,
            source: wireItself,
          });
          const wiredInclude = client.getInclude({
            ...includeDocuments,
            source: wireItself,
          });
          await probeBothVersions(
            t,
            (version) => [
              {
                what: `[${version}] program ${programName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredProgram.read({ programName }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
              {
                what: `[${version}] program include ${includeName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredInclude.read({ includeName }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
            ],
            async () => {
              logTestStep('activate the include and the program', testsLogger);
              expectResult(
                await include.activate(
                  { includeName },
                  {
                    analyse: judged(analyseActivation),
                    headers: integrationHeadersOf(include, 'activate'),
                  },
                ),
                `activate include ${includeName}`,
              );
              expectResult(
                await program.activate(
                  { programName },
                  {
                    analyse: judged(analyseActivation),
                    headers: integrationHeadersOf(program, 'activate'),
                  },
                ),
                `activate program ${programName}`,
              );
              await nothingLeftInactive([programName, includeName]);
            },
          );
        },
        async () => [
          ...(programCreated
            ? [
                await removeAndReadBackSafely(
                  () =>
                    client.getProgram().delete(
                      { programName, transportRequest },
                      {
                        analyse: judged(analyseDeletion),
                        headers: integrationHeadersOf(
                          client.getProgram(),
                          'delete',
                        ),
                      },
                    ),
                  () =>
                    client.getProgram().readMetadata(
                      { programName },
                      {
                        analyse: analyseException,
                      },
                    ),
                  `program ${programName}`,
                ),
              ]
            : []),
          ...(includeCreated
            ? [
                await removeAndReadBackSafely(
                  () =>
                    client.getInclude().delete(
                      { includeName, transportRequest },
                      {
                        analyse: judged(analyseDeletion),
                        headers: integrationHeadersOf(
                          client.getInclude(),
                          'delete',
                        ),
                      },
                    ),
                  () =>
                    client.getInclude().readMetadata(
                      { includeName },
                      {
                        analyse: analyseException,
                      },
                    ),
                  `include ${includeName}`,
                ),
              ]
            : []),
        ],
      );
    },
  );

  gate(SECTION, 'conditional_read_function_group')(
    'a function group, its module and its includes: not modified, inactive and active',
    async (t: TestContext) => {
      const suffix = freshSuffix();
      const functionGroupName = `ZCRG${suffix}`;
      const functionModuleName = `Z_CR_${suffix}`;
      const includeName = `L${functionGroupName}Z01`;
      const topInclude = `L${functionGroupName}TOP`;
      let transportRequest = '';
      let groupCreated = false;
      let moduleCreated = false;
      let includeCreated = false;
      await createdCase(
        'Conditional read - a function group, its module and includes',
        'conditional_read_function_group',
        async (place) => {
          transportRequest = place.transportRequest;
          const group = client.getFunctionGroup();
          logTestStep('create the function group', testsLogger);
          expectResult(
            await group.create(
              {
                functionGroupName,
                packageName: place.packageName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(group, 'create'),
              },
            ),
            `create function group ${functionGroupName}`,
          );
          groupCreated = true;

          const module = client.getFunctionModule();
          logTestStep('create the function module', testsLogger);
          expectResult(
            await module.create(
              {
                functionGroupName,
                functionModuleName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(module, 'create'),
              },
            ),
            `create function module ${functionModuleName}`,
          );
          moduleCreated = true;

          const include = client.getFunctionInclude();
          logTestStep('create the function include', testsLogger);
          expectResult(
            await include.create(
              {
                functionGroupName,
                includeName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(include, 'create'),
              },
            ),
            `create function include ${includeName}`,
          );
          includeCreated = true;

          const wiredGroup = client.getFunctionGroup({
            ...functionGroupDocuments,
            source: wireItself,
          });
          const wiredModule = client.getFunctionModule({
            ...functionModuleDocuments,
            source: wireItself,
          });
          const wiredInclude = client.getFunctionInclude({
            ...functionIncludeDocuments,
            source: wireItself,
          });
          await probeBothVersions(
            t,
            (version) => [
              {
                what: `[${version}] function group ${functionGroupName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredGroup.read({ functionGroupName }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
              {
                what: `[${version}] function module ${functionModuleName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredModule.read(
                    { functionGroupName, functionModuleName },
                    version,
                    { analyse: analyseException, ifNoneMatch },
                  ),
              },
              {
                what: `[${version}] function group include ${includeName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredInclude.read(
                    { functionGroupName, includeName },
                    version,
                    {
                      analyse: analyseException,
                      ifNoneMatch,
                    },
                  ),
              },
              {
                what: `[${version}] function group include ${topInclude}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredInclude.read(
                    { functionGroupName, includeName: topInclude },
                    version,
                    { analyse: analyseException, ifNoneMatch },
                  ),
              },
            ],
            async () => {
              logTestStep('activate the module and the include', testsLogger);
              expectResult(
                await module.activate(
                  { functionGroupName, functionModuleName },
                  {
                    analyse: judged(analyseActivation),
                    headers: integrationHeadersOf(module, 'activate'),
                  },
                ),
                `activate function module ${functionModuleName}`,
              );
              expectResult(
                await include.activate(
                  { functionGroupName, includeName },
                  {
                    analyse: judged(analyseActivation),
                    headers: integrationHeadersOf(include, 'activate'),
                  },
                ),
                `activate function include ${includeName}`,
              );
              // A group whose main program the creates changed stays inactive
              // until it is activated with that program (measured on premise:
              // the group alone is not activated).
              // The module and the include are active now, whatever the
              // group step below does: it cannot hide their failure.
              await nothingLeftInactive([functionModuleName, includeName]);
              if ((await inactiveList()).includes(functionGroupName)) {
                logTestStep(
                  'activate the group with its main program',
                  testsLogger,
                );
                t.diagnostic(
                  `function group ${functionGroupName} was still inactive: activated with SAPL${functionGroupName}`,
                );
                const utils = client.getUtils();
                expectResult(
                  await utils.activateObjects(
                    [
                      { type: 'FUGR/F', name: functionGroupName },
                      {
                        type: 'FUGR/I',
                        name: `SAPL${functionGroupName}`,
                        parentName: functionGroupName,
                      },
                    ],
                    false,
                    {
                      analyse: judged(analyseActivation),
                      headers: integrationHeadersOf(utils, 'activateObjects'),
                    },
                  ),
                  `activate function group ${functionGroupName}`,
                );
              }
              await nothingLeftInactive([
                functionGroupName,
                functionModuleName,
                includeName,
              ]);
            },
          );
        },
        async () => {
          // The module and the include first, each read back absent while
          // their group still stands (a read of a module whose group is gone
          // says nothing about the module). The group is deleted and read back
          // whatever their steps answered: deleting it removes what it holds,
          // and its absence is read back. Each refusal is reported.
          const refusals: string[] = [];
          if (moduleCreated) {
            const refused = await removeAndReadBackSafely(
              () =>
                client.getFunctionModule().delete(
                  { functionGroupName, functionModuleName, transportRequest },
                  {
                    analyse: judged(analyseDeletion),
                    headers: integrationHeadersOf(
                      client.getFunctionModule(),
                      'delete',
                    ),
                  },
                ),
              () =>
                client
                  .getFunctionModule()
                  .readMetadata(
                    { functionGroupName, functionModuleName },
                    { analyse: analyseException },
                  ),
              `function module ${functionModuleName}`,
            );
            refusals.push(refused);
          }
          if (includeCreated) {
            const refused = await removeAndReadBackSafely(
              () =>
                client.getFunctionInclude().delete(
                  { functionGroupName, includeName, transportRequest },
                  {
                    analyse: judged(analyseDeletion),
                    headers: integrationHeadersOf(
                      client.getFunctionInclude(),
                      'delete',
                    ),
                  },
                ),
              () =>
                client
                  .getFunctionInclude()
                  .readMetadata(
                    { functionGroupName, includeName },
                    { analyse: analyseException },
                  ),
              `function include ${includeName}`,
            );
            refusals.push(refused);
          }
          if (groupCreated) {
            refusals.push(
              await removeAndReadBackSafely(
                () =>
                  client.getFunctionGroup().delete(
                    { functionGroupName, transportRequest },
                    {
                      analyse: judged(analyseDeletion),
                      headers: integrationHeadersOf(
                        client.getFunctionGroup(),
                        'delete',
                      ),
                    },
                  ),
                () =>
                  client
                    .getFunctionGroup()
                    .readMetadata(
                      { functionGroupName },
                      { analyse: analyseException },
                    ),
                `function group ${functionGroupName}`,
              ),
            );
          }
          return refusals;
        },
      );
    },
  );

  gate(SECTION, 'conditional_read_class')(
    "a class's local includes and metadata: not modified, inactive and active; a changed include: 200 with a new ETag",
    async (t: TestContext) => {
      const className = `ZCL_CR${freshSuffix()}`;
      let transportRequest = '';
      let created = false;
      await createdCase(
        'Conditional read - a class and its local includes',
        'conditional_read_class',
        async (place) => {
          transportRequest = place.transportRequest;
          const config = { className, transportRequest };
          const cls = client.getClass();
          logTestStep('create the class', testsLogger);
          expectResult(
            await cls.create(
              {
                className,
                packageName: place.packageName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(cls, 'create'),
              },
            ),
            `create class ${className}`,
          );
          created = true;

          // Every include written once, under the class's lock, so each is
          // there to read.
          logTestStep('write the class and its local includes', testsLogger);
          const name = className.toLowerCase();
          const handle = expectResult(
            await cls.lock(config, { analyse: analyseException }),
            `lock class ${className}`,
          );
          await releasing(
            async () => {
              const write = async (
                what: string,
                answer: Promise<IAdtResponse<unknown>>,
              ) => expectResult(await answer, `write ${what} of ${className}`);
              await write(
                'the main source',
                cls.update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(cls, 'update'),
                  lockHandle: handle,
                  source: `CLASS ${name} DEFINITION PUBLIC FINAL CREATE PUBLIC.\n  PUBLIC SECTION.\nENDCLASS.\n\nCLASS ${name} IMPLEMENTATION.\nENDCLASS.\n`,
                }),
              );
              await write(
                'the local definitions',
                client.getLocalDefinitions().update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(
                    client.getLocalDefinitions(),
                    'update',
                  ),
                  lockHandle: handle,
                  source: '* Conditional read probe: definitions\n',
                }),
              );
              await write(
                'the local implementations',
                client.getLocalTypes().update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(
                    client.getLocalTypes(),
                    'update',
                  ),
                  lockHandle: handle,
                  source:
                    '* Conditional read probe: implementations, write 0\n',
                }),
              );
              await write(
                'the local macros',
                client.getLocalMacros().update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(
                    client.getLocalMacros(),
                    'update',
                  ),
                  lockHandle: handle,
                  source: '* Conditional read probe: macros\n',
                }),
              );
              await write(
                'the local test classes',
                client.getLocalTestClass().update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(
                    client.getLocalTestClass(),
                    'update',
                  ),
                  lockHandle: handle,
                  source: '* Conditional read probe: test classes\n',
                }),
              );
            },
            () => cls.unlock(config, handle, { analyse: analyseException }),
            `unlock class ${className}`,
          );
          await expectLockReleased(
            (c) => c.getClass(),
            { className },
            `class ${className}`,
            testsLogger,
          );

          const activateClass = async () => {
            logTestStep('activate the class', testsLogger);
            expectResult(
              await cls.activate(
                { className },
                {
                  analyse: judged(analyseActivation),
                  headers: integrationHeadersOf(cls, 'activate'),
                },
              ),
              `activate class ${className}`,
            );
            await nothingLeftInactive([className]);
          };

          const wiredClass = client.getClass({
            ...classDocuments,
            source: wireItself,
            metadata: wireItself,
          });
          const wiredDefinitions = client.getLocalDefinitions({
            ...classDocuments,
            source: wireItself,
          });
          const wiredTypes = client.getLocalTypes({
            ...classDocuments,
            source: wireItself,
          });
          const wiredMacros = client.getLocalMacros({
            ...classDocuments,
            source: wireItself,
          });
          const wiredTests = client.getLocalTestClass({
            ...classDocuments,
            source: wireItself,
          });
          const readTypes =
            (version: Version): WireRead =>
            (ifNoneMatch) =>
              wiredTypes.read({ className }, version, {
                analyse: analyseException,
                ifNoneMatch,
              });
          await probeBothVersions(
            t,
            (version) => [
              {
                what: `[${version}] class ${className} source/main`,
                expect: 'answered',
                readWire: (ifNoneMatch) =>
                  wiredClass.read({ className }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
              {
                what: `[${version}] class ${className} metadata`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredClass.readMetadata(
                    { className },
                    {
                      analyse: analyseException,
                      version,
                      ifNoneMatch,
                    },
                  ),
              },
              {
                what: `[${version}] class ${className} local definitions`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredDefinitions.read({ className }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
              {
                what: `[${version}] class ${className} local implementations`,
                expect: 'not-modified',
                readWire: readTypes(version),
              },
              {
                what: `[${version}] class ${className} local macros`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredMacros.read({ className }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
              {
                what: `[${version}] class ${className} local test classes`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wiredTests.read({ className }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
            ],
            activateClass,
          );

          // The change: the include written anew and activated, then read,
          // active, with its old ETag.
          logTestStep('read the local implementations, active', testsLogger);
          const readActive = readTypes('active');
          const before = expectResult(
            await readActive(undefined),
            `read the local implementations of ${className}`,
          );
          const oldEtag = etagOf(before, 'read the local implementations');
          const changed =
            '* Conditional read probe: implementations, write 1\n';
          const changeHandle = expectResult(
            await cls.lock(config, { analyse: analyseException }),
            `lock class ${className}`,
          );
          await releasing(
            async () => {
              // The ETag has a resolution of one second (measured): a write in
              // the second of the read could keep the ETag it answered.
              await new Promise<void>((resolve) =>
                setTimeout(
                  resolve,
                  getOperationDelay(
                    'update',
                    configuredCase(SECTION, 'conditional_read_class'),
                  ),
                ),
              );
              logTestStep('change the local implementations', testsLogger);
              expectResult(
                await client.getLocalTypes().update(config, {
                  analyse: analyseException,
                  headers: integrationHeadersOf(
                    client.getLocalTypes(),
                    'update',
                  ),
                  lockHandle: changeHandle,
                  source: changed,
                }),
                `change the local implementations of ${className}`,
              );
            },
            () =>
              cls.unlock(config, changeHandle, { analyse: analyseException }),
            `unlock class ${className}`,
          );
          await expectLockReleased(
            (c) => c.getClass(),
            { className },
            `class ${className}`,
            testsLogger,
          );
          await activateClass();

          logTestStep(
            'read the changed include, active, with its old ETag',
            testsLogger,
          );
          const after = answerOf(
            await readActive(oldEtag),
            'read the changed local implementations with the old ETag',
          );
          assert.equal(after.notModified, false, 'changed, yet notModified');
          assert.equal(after.wire.status, 200);
          const newEtag = etagOf(after.wire, 'read the changed include');
          assert.notEqual(newEtag, oldEtag);
          // SAP answers the source without its last line break (measured).
          assert.equal(String(after.wire.data).trimEnd(), changed.trimEnd());
          const again = answerOf(
            await readActive(newEtag),
            'read the changed local implementations with the new ETag',
          );
          assert.equal(again.notModified, true, 'the new ETag: notModified');
          assert.equal(again.wire.status, 304, 'the new ETag: 304');
          const line = `[active] class ${className} local implementations changed and activated: with the old ETag ${oldEtag}: 200 ETag ${newEtag}, the new text; with the new one: 304 notModified`;
          t.diagnostic(line);
          testsLogger.info?.(line);
        },
        async () =>
          created
            ? [
                await removeAndReadBackSafely(
                  () =>
                    client.getClass().delete(
                      { className, transportRequest },
                      {
                        analyse: judged(analyseDeletion),
                        headers: integrationHeadersOf(
                          client.getClass(),
                          'delete',
                        ),
                      },
                    ),
                  () =>
                    // Its metadata: a class may exist without a readable
                    // source.
                    client
                      .getClass()
                      .readMetadata(
                        { className },
                        { analyse: analyseException },
                      ),
                  `class ${className}`,
                ),
              ]
            : [],
      );
    },
  );

  gate(SECTION, 'conditional_read_interface')(
    "an interface's source: not modified, inactive and active",
    async (t: TestContext) => {
      const interfaceName = `ZIF_CR${freshSuffix()}`;
      let transportRequest = '';
      let created = false;
      await createdCase(
        'Conditional read - an interface',
        'conditional_read_interface',
        async (place) => {
          transportRequest = place.transportRequest;
          const intf = client.getInterface();
          logTestStep('create the interface', testsLogger);
          expectResult(
            await intf.create(
              {
                interfaceName,
                packageName: place.packageName,
                transportRequest,
                description: 'Conditional read probe',
              },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(intf, 'create'),
              },
            ),
            `create interface ${interfaceName}`,
          );
          created = true;
          const wired = client.getInterface({
            ...interfaceDocuments,
            source: wireItself,
          });
          await probeBothVersions(
            t,
            (version) => [
              {
                what: `[${version}] interface ${interfaceName}`,
                expect: 'not-modified',
                readWire: (ifNoneMatch) =>
                  wired.read({ interfaceName }, version, {
                    analyse: analyseException,
                    ifNoneMatch,
                  }),
              },
            ],
            async () => {
              logTestStep('activate the interface', testsLogger);
              expectResult(
                await intf.activate(
                  { interfaceName },
                  {
                    analyse: judged(analyseActivation),
                    headers: integrationHeadersOf(intf, 'activate'),
                  },
                ),
                `activate interface ${interfaceName}`,
              );
              await nothingLeftInactive([interfaceName]);
            },
          );
        },
        async () =>
          created
            ? [
                await removeAndReadBackSafely(
                  () =>
                    client.getInterface().delete(
                      { interfaceName, transportRequest },
                      {
                        analyse: judged(analyseDeletion),
                        headers: integrationHeadersOf(
                          client.getInterface(),
                          'delete',
                        ),
                      },
                    ),
                  () =>
                    client.getInterface().readMetadata(
                      { interfaceName },
                      {
                        analyse: analyseException,
                      },
                    ),
                  `interface ${interfaceName}`,
                ),
              ]
            : [],
      );
    },
  );

  gate(SECTION, 'conditional_read_delivered')(
    "a delivered class and interface, read only: the class's metadata and the interface not modified",
    async (t: TestContext) => {
      const testCase = configuredCase(SECTION, 'conditional_read_delivered');
      if (!testCase) {
        throw new Error(
          missingCaseMessage(SECTION, 'conditional_read_delivered'),
        );
      }
      const className = String(testCase.params?.class_name ?? '');
      const interfaceName = String(testCase.params?.interface_name ?? '');
      if (className === '' || interfaceName === '') {
        throw new Error(
          'params.class_name and params.interface_name are not set',
        );
      }
      const wiredClass = client.getClass({
        ...classDocuments,
        source: wireItself,
        metadata: wireItself,
      });
      const wiredInterface = client.getInterface({
        ...interfaceDocuments,
        source: wireItself,
      });
      raiseFailures(
        await probeAll(t, [
          {
            what: `delivered class ${className} source/main`,
            expect: 'answered',
            readWire: (ifNoneMatch) =>
              wiredClass.read({ className }, undefined, {
                analyse: analyseException,
                ifNoneMatch,
              }),
          },
          {
            what: `delivered class ${className} metadata`,
            expect: 'not-modified',
            readWire: (ifNoneMatch) =>
              wiredClass.readMetadata(
                { className },
                { analyse: analyseException, ifNoneMatch },
              ),
          },
          {
            what: `delivered interface ${interfaceName}`,
            expect: 'not-modified',
            readWire: (ifNoneMatch) =>
              wiredInterface.read({ interfaceName }, undefined, {
                analyse: analyseException,
                ifNoneMatch,
              }),
          },
        ]),
      );
    },
  );
});
