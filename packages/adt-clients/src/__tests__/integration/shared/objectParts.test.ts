/**
 * The parts of an object as SAP keeps them — a program's include, a group's
 * modules and includes, a class's sections, methods and local includes, text
 * elements — each active or inactive on its own, live on premise.
 *
 * `checkWorkingArea()` of a program and of a function group:
 * - everything active: no message, where `check(…, 'inactive')` reports a
 *   false error, there being no inactive main program;
 * - an error in one inactive part (an include, a function module) and in the
 *   inactive main program, the rest without one: reported, naming the unknown
 *   type this test wrote there; `check(…, 'active')` misses the main program's.
 *
 * `activateObjects` with references as the worklist lists them:
 * - a class: the chosen parts leave the worklist and no other; then the rest;
 * - a function group: all of them, in one request;
 * - a program and its text elements, both listed, in one request: both;
 * - one reference by name and one listed, in one request.
 * The worklist is read after each activation, and active sources with it: an
 * answer saying `activationExecuted="true"` proves neither.
 *
 * Every test creates its own objects in the local package under fresh names,
 * deletes only what SAP accepted the create of, and reads each absence back.
 *
 * Run: npm test -- integration/shared/objectParts.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../clients/AdtClient';
import { createAdtClient } from '../../../clients/createAdtClient';
import { textElementsDocuments } from '../../../core/textElements/types';
import { freshSuffix } from '../../helpers/abapUnitProbes';
import { integrationHeadersOf } from '../../helpers/adtHeaders';
import { assertEqual } from '../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../helpers/caseGate';
import { expectCheckReport } from '../../helpers/checkReport';
import { type CleanupSteps, withCleanup } from '../../helpers/cleanupSteps';
import { expectResult, releasing } from '../../helpers/contract';
import { removeAndReadBack } from '../../helpers/ifMatchProbes';
import { judged } from '../../helpers/judged';
import { after, before } from '../../helpers/liveHooks';
import { sourceDirOf } from '../../helpers/packagePaths';
import {
  analyseActivation,
  analyseDeletion,
  analyseException,
  textSymbols,
} from '../../helpers/readings';
import { readInactiveList } from '../../helpers/readings/inactiveList';
import {
  createTestConnection,
  releaseTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createTestsLogger,
} from '../../helpers/testLogger';
import {
  attributeOf,
  elementsNamed,
  parseXmlDocument,
} from '../../helpers/xmlTree';

const {
  resolvePackageName,
  resolveTransportRequest,
  writeSource,
} = require('../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const testsLogger: ILogger = createTestsLogger();

const SECTION = 'object_parts';
const CHECK_CASE = 'adt_check_working_area';
const ACTIVATE_CASE = 'adt_activate_listed_parts';
const DESCRIPTION = 'Object parts live test';

/** A reference as the worklist lists it: what `activateObjects` is handed. */
interface IListed {
  readonly uri: string;
  readonly type: string;
  readonly name: string;
}

/** A declaration SAP refuses, naming `unknownType` in its message. */
const broken = (unknownType: string) =>
  `DATA gv_${unknownType} TYPE ${unknownType}.`;

/** The part of an own object `what` names, for a comparison and its message. */
const partOf = ({ type, uri }: IListed) => `${type} ${uri}`;
const partsOf = (listed: readonly IListed[]) => listed.map(partOf).sort();

describe('Object parts: checkWorkingArea and listed references', () => {
  let connection: IAbapConnection;
  let client: AdtClient<'onprem'>;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      client = await createAdtClient(connection, {
        variant: 'onprem',
        logger: testsLogger,
        ...(await resolveSystemContext(connection, false)),
      });
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  /** Where a case's objects go: its package, and the request ('' for none). */
  const placeOf = (caseName: string) => {
    const testCase = configuredCase(SECTION, caseName);
    if (!testCase) throw new Error(missingCaseMessage(SECTION, caseName));
    return {
      packageName: resolvePackageName(testCase.params?.package_name) as string,
      transportRequest: resolveTransportRequest(
        testCase.params?.transport_request,
      ) as string,
    };
  };
  type Place = ReturnType<typeof placeOf>;

  /**
   * The own objects still in the worklist, by the run's suffix, each attribute
   * as SAP wrote it: a part's type (`CLAS/OCN/macros`) is in no code table.
   */
  const worklistOf = async (suffix: string): Promise<IListed[]> => {
    const objects = readInactiveList(
      expectResult(
        await client
          .getUtils()
          .getInactiveObjects({ analyse: analyseException }),
        'getInactiveObjects',
      ),
    );
    if (objects === null) throw new Error('the answer is no inactive list');
    return objects.flatMap(({ uri, type, name }) => {
      if (!name.toUpperCase().includes(suffix)) return [];
      if (!uri || !type) throw new Error(`${name}: listed without uri or type`);
      return [{ uri, type, name }];
    });
  };

  /** One request with these references as listed. */
  const activateListed = async (listed: readonly IListed[], what: string) => {
    const utils = client.getUtils();
    expectResult(
      await utils.activateObjects(
        listed.map(({ uri, type, name }) => ({ listed: { uri, type, name } })),
        false,
        {
          analyse: judged(analyseActivation),
          headers: integrationHeadersOf(utils, 'activateObjects'),
        },
      ),
      `activate ${what}`,
    );
  };

  /** Activate everything of the run, and prove nothing is left inactive. */
  const activateAll = async (suffix: string, what: string) => {
    await activateListed(await worklistOf(suffix), what);
    assertEqual(partsOf(await worklistOf(suffix)), []);
  };

  /** What a run created, deleted in reverse, each absence read back. */
  const ownership = () => {
    const removals: { what: string; remove: () => Promise<string> }[] = [];
    return {
      owns: (what: string, remove: () => Promise<string>) =>
        removals.push({ what, remove }),
      removeAll: async (steps: CleanupSteps) => {
        for (const { what, remove } of [...removals].reverse()) {
          await steps.run(`delete ${what}`, async () => {
            const refused = await remove();
            if (refused) throw new Error(refused);
          });
        }
      },
    };
  };
  type Owned = ReturnType<typeof ownership>;

  const createProgram = async (name: string, place: Place, owned: Owned) => {
    const program = client.getProgram();
    expectResult(
      await program.create(
        { programName: name, description: DESCRIPTION, ...place },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(program, 'create'),
        },
      ),
      `create program ${name}`,
    );
    owned.owns(`program ${name}`, () =>
      removeAndReadBack(
        () =>
          program.delete(
            { programName: name, transportRequest: place.transportRequest },
            {
              analyse: judged(analyseDeletion),
              headers: integrationHeadersOf(program, 'delete'),
            },
          ),
        () =>
          program.readMetadata(
            { programName: name },
            { analyse: analyseException },
          ),
        `program ${name}`,
      ),
    );
    return (source: string) =>
      writeSource(program, { programName: name }, { source }, testsLogger);
  };

  const createInclude = async (name: string, place: Place, owned: Owned) => {
    const include = client.getInclude();
    expectResult(
      await include.create(
        { includeName: name, description: DESCRIPTION, ...place },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(include, 'create'),
        },
      ),
      `create include ${name}`,
    );
    owned.owns(`include ${name}`, () =>
      removeAndReadBack(
        () =>
          include.delete(
            { includeName: name, transportRequest: place.transportRequest },
            {
              analyse: judged(analyseDeletion),
              headers: integrationHeadersOf(include, 'delete'),
            },
          ),
        () =>
          include.readMetadata(
            { includeName: name },
            { analyse: analyseException },
          ),
        `include ${name}`,
      ),
    );
    return (source: string) =>
      writeSource(include, { includeName: name }, { source }, testsLogger);
  };

  /** A group with one module and one include of its own; the group's delete takes both. */
  const createGroup = async (suffix: string, place: Place, owned: Owned) => {
    const functionGroupName = `ZAC_OPG${suffix}`;
    const functionModuleName = `Z_AC_OPF_${suffix}`;
    const includeName = `L${functionGroupName}F01`;
    const group = client.getFunctionGroup();
    const module = client.getFunctionModule();
    const include = client.getFunctionInclude();
    expectResult(
      await group.create(
        { functionGroupName, description: DESCRIPTION, ...place },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(group, 'create'),
        },
      ),
      `create function group ${functionGroupName}`,
    );
    owned.owns(`function group ${functionGroupName}`, () =>
      removeAndReadBack(
        () =>
          group.delete(
            { functionGroupName, transportRequest: place.transportRequest },
            {
              analyse: judged(analyseDeletion),
              headers: integrationHeadersOf(group, 'delete'),
            },
          ),
        () =>
          group.readMetadata(
            { functionGroupName },
            { analyse: analyseException },
          ),
        `function group ${functionGroupName}`,
      ),
    );
    expectResult(
      await module.create(
        {
          functionGroupName,
          functionModuleName,
          description: DESCRIPTION,
          transportRequest: place.transportRequest,
        },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(module, 'create'),
        },
      ),
      `create function module ${functionModuleName}`,
    );
    expectResult(
      await include.create(
        {
          functionGroupName,
          includeName,
          description: DESCRIPTION,
          transportRequest: place.transportRequest,
        },
        {
          analyse: analyseException,
          headers: integrationHeadersOf(include, 'create'),
        },
      ),
      `create function include ${includeName}`,
    );
    // The main program SAP generated, naming its includes: the inactive one,
    // the include's create having changed it.
    const main = String(
      expectResult(
        await group.read({ functionGroupName }, 'inactive', {
          analyse: analyseException,
        }),
        `read the main program of ${functionGroupName}`,
      ),
    );
    return {
      functionGroupName,
      functionModuleName,
      writeMain: (line: string) =>
        writeSource(
          group,
          { functionGroupName },
          { source: `${main}\n${line}\n` },
          testsLogger,
        ),
      writeModule: (line: string) =>
        writeSource(
          module,
          { functionGroupName, functionModuleName },
          {
            source: `FUNCTION ${functionModuleName.toLowerCase()}.\n  ${line}\nENDFUNCTION.`,
          },
          testsLogger,
        ),
      writeInclude: (line: string) =>
        writeSource(
          include,
          { functionGroupName, includeName },
          { source: `${line}\n` },
          testsLogger,
        ),
    };
  };

  /** Write one text symbol under the texts' own lock; it lands inactive. */
  const writeSymbol = async (
    object: { objectKind: 'program' | 'functionGroup'; objectName: string },
    text: string,
  ) => {
    const texts = client.getTextElements();
    const lockHandle = expectResult(
      await texts.lock(object, { analyse: analyseException }),
      `lock the text elements of ${object.objectName}`,
    );
    await releasing(
      async () =>
        expectResult(
          await texts.update(
            {
              ...object,
              part: 'symbols',
              symbols: [{ key: '001', text, maxLength: 20 }],
            },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(texts, 'update'),
              lockHandle,
            },
          ),
          `write the symbols of ${object.objectName}`,
        ),
      () => texts.unlock(object, lockHandle, { analyse: analyseException }),
      `unlock the text elements of ${object.objectName}`,
    );
  };

  /** The texts of the active symbols. */
  const activeSymbols = async (object: {
    objectKind: 'program' | 'functionGroup';
    objectName: string;
  }) =>
    expectResult(
      await client
        .getTextElements({ ...textElementsDocuments, source: textSymbols })
        .read({ ...object, part: 'symbols' }, 'active', {
          analyse: analyseException,
        }),
      `read the active symbols of ${object.objectName}`,
    ).symbols.map(({ text }) => text);

  /** An active source holds `text`. */
  const activeHolds = (answer: IAdtResponse<unknown>, text: string) =>
    String(expectResult(answer, 'read an active source')).includes(text);

  /** The messages of a check report: each one's type and short text. */
  const messagesIn = (answer: IAdtResponse<unknown>, what: string) => {
    const report = parseXmlDocument(expectCheckReport(answer, what), what);
    // The run states that it was processed: an empty report proves nothing.
    assertEqual(
      elementsNamed(report, 'checkReport').map((each) =>
        attributeOf(each, 'status'),
      ),
      ['processed'],
    );
    return elementsNamed(report, 'checkMessage').map((message) => ({
      type: attributeOf(message, 'type'),
      text: attributeOf(message, 'shortText'),
    }));
  };

  /** Exactly one error, and it names the unknown type this test wrote. */
  const assertNames = (
    messages: { type: string; text: string }[],
    unknownType: string,
  ) => {
    assertEqual(
      messages.map(({ type }) => type),
      ['E'],
    );
    assert.ok(
      messages[0]?.text.toUpperCase().includes(unknownType.toUpperCase()),
      `the error does not name ${unknownType}: ${messages[0]?.text}`,
    );
  };

  gate(SECTION, CHECK_CASE)(
    'checkWorkingArea of a program: clean when all is active, and an error in an inactive include or main program is reported',
    async () => {
      const place = placeOf(CHECK_CASE);
      const suffix = freshSuffix();
      const programName = `ZAC_OPP${suffix}`;
      const includeName = `ZAC_OPI${suffix}`;
      const owned = ownership();
      const program = client.getProgram();
      const workingArea = async () =>
        messagesIn(
          await program.checkWorkingArea(
            { programName },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(program, 'checkWorkingArea'),
            },
          ),
          `checkWorkingArea of ${programName}`,
        );
      const check = async (version: 'active' | 'inactive') =>
        messagesIn(
          await program.check({ programName }, version, {
            analyse: analyseException,
            headers: integrationHeadersOf(program, 'check'),
          }),
          `check ${programName}, ${version}`,
        );
      await withCleanup(async () => {
        const writeInclude = await createInclude(includeName, place, owned);
        const writeProgram = await createProgram(programName, place, owned);
        const source = (line: string) =>
          `REPORT ${programName.toLowerCase()}.\nINCLUDE ${includeName.toLowerCase()}.\n${line}\n`;
        await writeInclude('DATA gv_include TYPE i.');
        await writeProgram(source('DATA gv_main TYPE i.'));
        await activateAll(suffix, `${programName} and ${includeName}`);

        assertEqual(await workingArea(), []);
        // The contrast: the version names a main program that is not there.
        assertEqual(
          (await check('inactive')).map(({ type }) => type),
          ['E'],
        );

        await writeInclude(broken('ty_no_include'));
        assertNames(await workingArea(), 'ty_no_include');

        await writeInclude('DATA gv_include TYPE i.');
        assertEqual(await workingArea(), []);

        await writeProgram(source(broken('ty_no_main')));
        assertNames(await workingArea(), 'ty_no_main');
        assertEqual(await check('active'), []);
      }, owned.removeAll);
    },
  );

  gate(SECTION, CHECK_CASE)(
    'checkWorkingArea of a function group: clean when all is active, and an error in an inactive include, module or main program is reported',
    async () => {
      const place = placeOf(CHECK_CASE);
      const suffix = freshSuffix();
      const owned = ownership();
      const group = client.getFunctionGroup();
      await withCleanup(async () => {
        const { functionGroupName, writeMain, writeModule, writeInclude } =
          await createGroup(suffix, place, owned);
        const workingArea = async () =>
          messagesIn(
            await group.checkWorkingArea(
              { functionGroupName },
              {
                analyse: analyseException,
                headers: integrationHeadersOf(group, 'checkWorkingArea'),
              },
            ),
            `checkWorkingArea of ${functionGroupName}`,
          );
        const check = async (version: 'active' | 'inactive') =>
          messagesIn(
            await group.check({ functionGroupName }, version, {
              analyse: analyseException,
              headers: integrationHeadersOf(group, 'check'),
            }),
            `check ${functionGroupName}, ${version}`,
          );
        await writeMain('* clean');
        await writeModule('DATA lv_module TYPE i.');
        await writeInclude('DATA gv_include TYPE i.');
        await activateAll(suffix, functionGroupName);

        assertEqual(await workingArea(), []);
        // The contrast: the version names a main program that is not there.
        assertEqual(
          (await check('inactive')).map(({ type }) => type),
          ['E'],
        );

        await writeInclude(broken('ty_no_include'));
        assertNames(await workingArea(), 'ty_no_include');
        await writeInclude('DATA gv_include TYPE i.');

        await writeModule(broken('ty_no_module'));
        assertNames(await workingArea(), 'ty_no_module');
        await writeModule('DATA lv_module TYPE i.');
        assertEqual(await workingArea(), []);

        await writeMain(broken('ty_no_main'));
        assertNames(await workingArea(), 'ty_no_main');
        assertEqual(await check('active'), []);
      }, owned.removeAll);
    },
  );

  gate(SECTION, ACTIVATE_CASE)(
    'a class: the parts chosen from the worklist activate and no other; then the rest',
    async () => {
      const place = placeOf(ACTIVATE_CASE);
      const suffix = freshSuffix();
      const className = `ZCL_AC_OPC${suffix}`;
      const owned = ownership();
      const cls = client.getClass();
      const definitions = client.getLocalDefinitions();
      const macros = client.getLocalMacros();
      /** Every part written, each holding `mark`. */
      const writeAll = async (mark: number) => {
        const name = className.toLowerCase();
        const write = (handler: unknown, lines: string[]) =>
          writeSource(
            handler,
            { className },
            { source: `${lines.join('\n')}\n` },
            testsLogger,
          );
        await write(cls, [
          `CLASS ${name} DEFINITION PUBLIC CREATE PUBLIC.`,
          '  PUBLIC SECTION.',
          `    DATA public_value TYPE c LENGTH ${mark}.`,
          '    METHODS public_method RETURNING VALUE(result) TYPE i.',
          '  PROTECTED SECTION.',
          `    DATA protected_value TYPE c LENGTH ${mark}.`,
          '    METHODS protected_method RETURNING VALUE(result) TYPE i.',
          '  PRIVATE SECTION.',
          `    DATA private_value TYPE c LENGTH ${mark}.`,
          '    METHODS private_method RETURNING VALUE(result) TYPE i.',
          'ENDCLASS.',
          `CLASS ${name} IMPLEMENTATION.`,
          ...['public', 'protected', 'private'].flatMap((visibility) => [
            `  METHOD ${visibility}_method.`,
            `    result = ${mark}.`,
            '  ENDMETHOD.',
          ]),
          'ENDCLASS.',
        ]);
        await write(definitions, [
          `TYPES ty_definition TYPE c LENGTH ${mark}.`,
        ]);
        await write(client.getLocalTypes(), [
          `TYPES ty_implementation TYPE c LENGTH ${mark}.`,
        ]);
        await write(macros, [
          'DEFINE set_mark.',
          `  &1 = ${mark}.`,
          'END-OF-DEFINITION.',
        ]);
        await write(client.getLocalTestClass(), [
          'CLASS ltc_mark DEFINITION FOR TESTING RISK LEVEL HARMLESS DURATION SHORT.',
          '  PRIVATE SECTION.',
          '    METHODS mark FOR TESTING.',
          'ENDCLASS.',
          'CLASS ltc_mark IMPLEMENTATION.',
          '  METHOD mark.',
          `    DATA(value) = ${mark}.`,
          '  ENDMETHOD.',
          'ENDCLASS.',
        ]);
      };
      await withCleanup(async () => {
        expectResult(
          await cls.create(
            { className, description: DESCRIPTION, ...place },
            {
              analyse: analyseException,
              headers: integrationHeadersOf(cls, 'create'),
            },
          ),
          `create class ${className}`,
        );
        owned.owns(`class ${className}`, () =>
          removeAndReadBack(
            () =>
              cls.delete(
                { className, transportRequest: place.transportRequest },
                {
                  analyse: judged(analyseDeletion),
                  headers: integrationHeadersOf(cls, 'delete'),
                },
              ),
            () =>
              cls.readMetadata({ className }, { analyse: analyseException }),
            `class ${className}`,
          ),
        );
        await writeAll(1);
        await activateAll(suffix, className);

        await writeAll(2);
        const listed = await worklistOf(suffix);
        assertEqual(listed.map(({ type }) => type).sort(), [
          'CLAS/OC',
          'CLAS/OCN/definitions',
          'CLAS/OCN/implementations',
          'CLAS/OCN/macros',
          'CLAS/OCN/testclasses',
          'CLAS/OM/private',
          'CLAS/OM/protected',
          'CLAS/OM/public',
          'CLAS/OSI',
          'CLAS/OSO',
          'CLAS/OSU',
        ]);

        // An include, a section and a method.
        const chosenTypes = ['CLAS/OCN/macros', 'CLAS/OSO', 'CLAS/OM/private'];
        const chosen = listed.filter(({ type }) => chosenTypes.includes(type));
        const rest = listed.filter(({ type }) => !chosenTypes.includes(type));
        await activateListed(chosen, `three parts of ${className}`);
        assertEqual(partsOf(await worklistOf(suffix)), partsOf(rest));
        const active = { analyse: analyseException };
        assert.equal(
          activeHolds(
            await macros.read({ className }, 'active', active),
            '= 2.',
          ),
          true,
        );
        assert.equal(
          activeHolds(
            await definitions.read({ className }, 'active', active),
            'LENGTH 1',
          ),
          true,
        );

        await activateListed(rest, `the rest of ${className}`);
        assertEqual(partsOf(await worklistOf(suffix)), []);
        const source = await cls.read({ className }, 'active', active);
        assert.equal(activeHolds(source, 'LENGTH 2'), true);
        assert.equal(activeHolds(source, 'LENGTH 1'), false);
        assert.equal(
          activeHolds(
            await definitions.read({ className }, 'active', active),
            'LENGTH 2',
          ),
          true,
        );
      }, owned.removeAll);
    },
  );

  gate(SECTION, ACTIVATE_CASE)(
    'a function group: everything the worklist lists activates in one request',
    async () => {
      const place = placeOf(ACTIVATE_CASE);
      const suffix = freshSuffix();
      const owned = ownership();
      await withCleanup(async () => {
        const group = await createGroup(suffix, place, owned);
        const { functionGroupName, functionModuleName } = group;
        const texts = {
          objectKind: 'functionGroup',
          objectName: functionGroupName,
        } as const;
        const writeAll = async (mark: number) => {
          await group.writeMain(`* mark ${mark}`);
          await group.writeModule(`DATA lv_mark TYPE c LENGTH ${mark}.`);
          await group.writeInclude(`DATA gv_mark TYPE c LENGTH ${mark}.`);
          await writeSymbol(texts, `Mark ${mark}`);
        };
        await writeAll(1);
        await activateAll(suffix, functionGroupName);

        await writeAll(2);
        const listed = await worklistOf(suffix);
        assertEqual(listed.map(({ type }) => type).sort(), [
          'FUGR/F',
          'FUGR/FF',
          'FUGR/I',
          'FUGR/I',
          'PROG/PX',
        ]);
        await activateListed(listed, `every part of ${functionGroupName}`);
        assertEqual(partsOf(await worklistOf(suffix)), []);
        const active = { analyse: analyseException };
        assert.equal(
          activeHolds(
            await client
              .getFunctionGroup()
              .read({ functionGroupName }, 'active', active),
            'mark 2',
          ),
          true,
        );
        assert.equal(
          activeHolds(
            await client
              .getFunctionModule()
              .read(
                { functionGroupName, functionModuleName },
                'active',
                active,
              ),
            'LENGTH 2',
          ),
          true,
        );
        assertEqual(await activeSymbols(texts), ['Mark 2']);
      }, owned.removeAll);
    },
  );

  gate(SECTION, ACTIVATE_CASE)(
    'a program and its text elements, both listed: one request activates both',
    async () => {
      const place = placeOf(ACTIVATE_CASE);
      const suffix = freshSuffix();
      const programName = `ZAC_OPT${suffix}`;
      const texts = { objectKind: 'program', objectName: programName } as const;
      const owned = ownership();
      await withCleanup(async () => {
        const write = await createProgram(programName, place, owned);
        const writeAll = async (mark: number) => {
          await write(
            `REPORT ${programName.toLowerCase()}.\nDATA gv_mark TYPE c LENGTH ${mark}.\nWRITE / TEXT-001.\n`,
          );
          await writeSymbol(texts, `Mark ${mark}`);
        };
        for (const mark of [1, 2]) {
          await writeAll(mark);
          const listed = await worklistOf(suffix);
          assertEqual(listed.map(({ type }) => type).sort(), [
            'PROG/P',
            'PROG/PX',
          ]);
          await activateListed(listed, `${programName} and its text elements`);
          assertEqual(partsOf(await worklistOf(suffix)), []);
          assert.equal(
            activeHolds(
              await client
                .getProgram()
                .read({ programName }, 'active', { analyse: analyseException }),
              `LENGTH ${mark}`,
            ),
            true,
          );
          assertEqual(await activeSymbols(texts), [`Mark ${mark}`]);
        }
      }, owned.removeAll);
    },
  );

  gate(SECTION, ACTIVATE_CASE)(
    'one reference by name and one listed: one request activates both',
    async () => {
      const place = placeOf(ACTIVATE_CASE);
      const suffix = freshSuffix();
      const programName = `ZAC_OPM${suffix}`;
      const includeName = `ZAC_OPN${suffix}`;
      const owned = ownership();
      await withCleanup(async () => {
        const writeInclude = await createInclude(includeName, place, owned);
        const writeProgram = await createProgram(programName, place, owned);
        await writeInclude('DATA gv_include TYPE c LENGTH 2.');
        await writeProgram(
          `REPORT ${programName.toLowerCase()}.\nINCLUDE ${includeName.toLowerCase()}.\nDATA gv_main TYPE c LENGTH 2.\n`,
        );
        const listed = await worklistOf(suffix);
        assertEqual(listed.map(({ type }) => type).sort(), [
          'PROG/I',
          'PROG/P',
        ]);
        const include = listed.find(({ type }) => type === 'PROG/I');
        if (!include) throw new Error(`${includeName} is not listed`);
        const { uri, type, name } = include;
        const utils = client.getUtils();
        expectResult(
          await utils.activateObjects(
            [
              { type: 'PROG/P', name: programName },
              { listed: { uri, type, name } },
            ],
            false,
            {
              analyse: judged(analyseActivation),
              headers: integrationHeadersOf(utils, 'activateObjects'),
            },
          ),
          `activate ${programName} by name and ${includeName} as listed`,
        );
        assertEqual(partsOf(await worklistOf(suffix)), []);
        const active = { analyse: analyseException };
        assert.equal(
          activeHolds(
            await client.getProgram().read({ programName }, 'active', active),
            'LENGTH 2',
          ),
          true,
        );
        assert.equal(
          activeHolds(
            await client.getInclude().read({ includeName }, 'active', active),
            'LENGTH 2',
          ),
          true,
        );
      }, owned.removeAll);
    },
  );
});
