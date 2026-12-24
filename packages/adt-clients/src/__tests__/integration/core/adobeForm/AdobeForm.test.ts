/**
 * Live: Adobe forms (`getAdobeForm()`, `SFPF/5F`), on premise only — the
 * cloud table has no row for them.
 *
 * `adobe_forms/adt_adobe_form`: validate a fresh name; create a form of the
 * run's own; read its metadata and its source; read its layout (none yet);
 * lock, write an XDP layout, unlock (a second session proves the lock
 * released); read the layout back, byte for byte;
 * activate — a form with no interface is refused by SAP with
 * `SWB_TOOL(004)` ("Data Provider is empty", measured on S/4HANA 2025,
 * 2026-12-24), so the step proves the request reached SAP and SAP answered
 * that; lock, delete, unlock; read its absence back.
 *
 * `adobe_forms/adt_adobe_form_data_provider`: create a data provider of the
 * run's own through the library's clients — a query class, a custom entity
 * (`@ObjectModel.supportedCapabilities: [ #OUTPUT_FORM_DATA_PROVIDER ]`) and
 * a service definition leading with it — and activate them; create a form,
 * write its source naming the provider (`update`, a guarded write with the
 * read's ETag), read the provider back, upload a layout, activate the form
 * (no message), read its XSD (`readSchema`, on the active source) and check
 * it is a `schema` naming the entity. Then replace the active layout by
 * SAP's measured sequence — lock, `updateMetadata` (which opens the inactive
 * version, its layout a copy of the active one: read back, it is the first
 * layout), `updateLayout` with a second layout (read back), unlock — and
 * activate (no message); read the active layout (`version: 'active'`): it
 * is the second; read the inactive one of the now active form: SAP answers
 * `422` "The model could not be retrieved from the database" (measured). The
 * data provider is read back on the active source. After each
 * unlock a second session
 * proves the lock released (`expectLockReleased`).
 *
 * Cleanup, both cycles: a test deletes only what it created itself. Names
 * carry a clock-and-random suffix (`freshSuffix`), and each description the
 * run's suffix. An object is the run's once its create succeeded; a create
 * SAP refused (a status below `500`) made nothing of the run's, and the
 * object is never deleted; a create with no decided answer (none, or a
 * `5xx`) leaves the object deleted only if its document shows the run's
 * description, else left alone and reported. What is the run's is deleted
 * in a `finally`, in dependency order (form, service definition, entity,
 * class), a `404` on the delete counting as gone, each absence read back.
 *
 * Run: npm run test:file -- integration/core/adobeForm/AdobeForm.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import type { AdtClient } from '../../../../clients/AdtClient';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { adobeFormDocuments } from '../../../../core/adobeForm';
import { wireItself } from '../../../../utils/resultStrategy';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { freshSuffix } from '../../../helpers/abapUnitProbes';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult, releasing } from '../../../helpers/contract';
import { judged } from '../../../helpers/judged';
import { after, before } from '../../../helpers/liveHooks';
import { expectLockReleased } from '../../../helpers/lockReleased';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  analyseActivation,
  analyseDeletion,
  analyseException,
} from '../../../helpers/readings';
import {
  createTestConnection,
  releaseTestConnection,
  resolveSystemContext,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import {
  createConnectionLogger,
  createLibraryLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';
import {
  logTestEnd,
  logTestError,
  logTestStart,
  logTestStep,
  logTestSuccess,
} from '../../../helpers/testProgressLogger';

const { resolvePackageName } = require('../../../helpers/test-helper');

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const connectionLogger: ILogger = createConnectionLogger();
const libraryLogger: ILogger = createLibraryLogger();
const testsLogger: ILogger = createTestsLogger();

const SECTION = 'adobe_forms';
const CYCLE = 'adt_adobe_form';
const PROVIDER_CYCLE = 'adt_adobe_form_data_provider';

/** The smallest layout that is one: a page and a text. */
const LAYOUT = [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/">',
  '  <template xmlns="http://www.xfa.org/schema/xfa-template/2.4/">',
  '    <subform name="data" layout="tb">',
  '      <pageSet>',
  '        <pageArea name="Page1">',
  '          <contentArea x="18mm" y="25mm" w="174mm" h="246mm"/>',
  '          <medium stock="a4" short="210mm" long="297mm"/>',
  '        </pageArea>',
  '      </pageSet>',
  '      <draw name="Title" w="174mm" h="14mm">',
  '        <value><text>ADT layout</text></value>',
  '      </draw>',
  '    </subform>',
  '  </template>',
  '</xdp:xdp>',
  '',
].join('\n');

/** A second layout, to replace the first on the active form. */
const LAYOUT_B = LAYOUT.replace('ADT layout', 'ADT layout B');

/**
 * The layout a download answered: the `{file}` of the action result's
 * `genericui:content`, both base64. `undefined` when the form has none.
 */
function layoutOf(result: string): string | undefined {
  const section = result.indexOf('<genericui:content>');
  assert.notEqual(section, -1, 'the action result has no genericui:content');
  const open = result.indexOf('>', result.indexOf('<adtcore:content', section));
  const close = result.indexOf('</adtcore:content>', open);
  const json = JSON.parse(
    Buffer.from(result.slice(open + 1, close), 'base64').toString('utf8'),
  ) as { file?: string };
  return json.file
    ? Buffer.from(json.file, 'base64').toString('utf8')
    : undefined;
}

/** The text of a base64 `{file}` an action result's `genericui:content` holds. */
const fileOf = layoutOf;

/** A failure's status and what SAP said, for the log of a failing step. */
function said(answer: IAdtResponse<unknown>): string {
  if (answer.ok) return 'ok';
  const failure = answer.getError();
  return `HTTP ${failure.response?.status ?? '?'}: ${failure.message} ${String(failure.response?.data ?? '').slice(0, 400)}`;
}

describe('Adobe forms (AdtAdobeForm)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let isCloudSystem = false;
  let onprem: AdtClientOnPrem;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      isCloudSystem = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(
        connection,
        isCloudSystem,
      );
      onprem = new AdtClientOnPrem(connection, libraryLogger, systemContext);
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  gate(SECTION, CYCLE)(
    'creates, writes the layout under its lock, reads it back and deletes a form of its own',
    async () => {
      const testCase = configuredCase(SECTION, CYCLE);
      if (!testCase) throw new Error(missingCaseMessage(SECTION, CYCLE));
      if (isCloudSystem) {
        throw new Error(
          `${SECTION}/${CYCLE} is on premise only: the cloud table has no Adobe form row (available_in)`,
        );
      }
      const title = 'AdobeForm - cycle';
      logTestStart(testsLogger, title, testCase);
      const params = testCase.params ?? {};
      const packageName = resolvePackageName(params.package_name);
      if (!packageName) throw new Error('package_name not configured');
      // Clock and random: a name no earlier run used (abapUnitProbes).
      const suffix = freshSuffix();
      const name = `ZADT_FORM_${suffix}`;
      const id = { adobeFormName: name };
      const form = onprem.getAdobeForm();
      // The description this run sets: what shows a form whose create had no
      // answer is this run's.
      const marker = `${String(params.description ?? 'ADT Adobe form')} ${suffix}`;
      const cleanup: Cleanup = new Map();
      let failure: unknown;
      try {
        logTestStep(`validate ${name}`, testsLogger);
        const valid = await form.validate(
          { adobeFormName: name, packageName, description: 'probe' },
          { analyse: analyseException },
        );
        assert.equal(said(valid), 'ok');

        logTestStep('create', testsLogger);
        claim(cleanup, 'form', {
          what: `Adobe form ${name}`,
          marker,
          remove: () => removeFormUnderLock(form, id),
          metadata: () => form.readMetadata(id, { analyse: analyseException }),
        });
        const create = await form.create(
          { adobeFormName: name, packageName, description: marker },
          {
            headers: integrationHeadersOf(form, 'create'),
            analyse: analyseException,
          },
        );
        settle(cleanup, 'form', create);
        assert.equal(said(create), 'ok');

        logTestStep('read metadata and source', testsLogger);
        const metadata = expectResult(
          await form.readMetadata(id, { analyse: analyseException }),
          'readMetadata',
        );
        assertContains(String(metadata), 'adtcore:type="SFPF/5F"');
        const modelSource = String(
          expectResult(
            await form.read(id, undefined, { analyse: analyseException }),
            'read',
          ),
        );
        JSON.parse(modelSource);

        logTestStep('read the layout of a new form', testsLogger);
        const empty = expectResult(
          await form.readLayout(id, {
            headers: integrationHeadersOf(form, 'readLayout'),
            modelSource,
            analyse: analyseException,
          }),
          'readLayout',
        );
        assert.equal(layoutOf(String(empty)), undefined);

        logTestStep('lock, write the layout, unlock', testsLogger);
        const handle = expectResult(
          await form.lock(id, { analyse: analyseException }),
          'lock',
        );
        await releasing(
          async () => {
            const written = expectResult(
              await form.updateLayout(id, {
                headers: integrationHeadersOf(form, 'updateLayout'),
                modelSource,
                layout: LAYOUT,
                lockHandle: handle,
                analyse: analyseException,
              }),
              'updateLayout',
            );
            assertContains(String(written), 'status="OK"');
          },
          () => form.unlock(id, handle, { analyse: analyseException }),
          'unlock',
        );
        await expectLockReleased(
          (c) => (c as AdtClient<'onprem'>).getAdobeForm(),
          id,
          `Adobe form ${name}`,
          testsLogger,
        );

        logTestStep('read the layout back', testsLogger);
        const again = expectResult(
          await form.readLayout(id, {
            headers: integrationHeadersOf(form, 'readLayout'),
            modelSource,
            analyse: analyseException,
          }),
          'readLayout after the write',
        );
        assert.equal(layoutOf(String(again)), LAYOUT);

        logTestStep('activate', testsLogger);
        const activation = String(
          expectResult(
            await form.activate(id, {
              headers: integrationHeadersOf(form, 'activate'),
              analyse: analyseException,
            }),
            'activate',
          ),
        );
        // A form with no interface: SAP refuses it, and says so.
        assertContains(activation, 'activationExecuted="false"');
        assertContains(activation, 'SWB_TOOL(004)');

        logTestStep('lock, delete, unlock', testsLogger);
        const deleted = await removeFormUnderLock(form, id);
        assert.equal(said(deleted), 'ok');
        cleanup.delete('form');
        const gone = await form.readMetadata(id, {
          analyse: analyseException,
        });
        assert.equal(gone.ok, false);
        assertContains(said(gone), 'HTTP 404');
        logTestSuccess(testsLogger, title);
      } catch (error) {
        failure = error;
        logTestError(testsLogger, title, error);
      } finally {
        failure = await cleanUp(cleanup, failure);
        logTestEnd(testsLogger, title);
      }
      if (failure !== undefined) throw failure;
    },
  );

  gate(SECTION, PROVIDER_CYCLE)(
    'sets the data provider through the source, activates and reads the XSD of a form of its own',
    async () => {
      const testCase = configuredCase(SECTION, PROVIDER_CYCLE);
      if (!testCase) {
        throw new Error(missingCaseMessage(SECTION, PROVIDER_CYCLE));
      }
      if (isCloudSystem) {
        throw new Error(
          `${SECTION}/${PROVIDER_CYCLE} is on premise only: the cloud table has no Adobe form row (available_in)`,
        );
      }
      const title = 'AdobeForm - data provider and schema';
      logTestStart(testsLogger, title, testCase);
      const params = testCase.params ?? {};
      const packageName = resolvePackageName(params.package_name);
      if (packageName !== '$TMP') {
        throw new Error(
          `${SECTION}/${PROVIDER_CYCLE} creates its objects in $TMP only, not ${String(packageName)}`,
        );
      }
      const suffix = freshSuffix();
      const className = `ZADT_FDP_CL_${suffix}`;
      const ddlName = `ZADT_FDP_CE_${suffix}`;
      const serviceDefinitionName = `ZADT_FDP_SD_${suffix}`;
      const name = `ZADT_FORM_${suffix}`;
      const id = { adobeFormName: name };
      const cls = onprem.getClass();
      const ddl = onprem.getDdl();
      const srvd = onprem.getServiceDefinition();
      const form = onprem.getAdobeForm();
      const wired = onprem.getAdobeForm({
        ...adobeFormDocuments,
        source: wireItself,
      });
      // What this run created (`claim` before each create, `settle` on its
      // answer), deleted in dependency order: the form, then the service
      // definition, the entity, the class. Each description carries the
      // run's suffix: what shows an object of an unanswered create is ours.
      const cleanup: Cleanup = new Map();
      const classMarker = `ADT FDP class ${suffix}`;
      const entityMarker = `ADT FDP entity ${suffix}`;
      const serviceMarker = `ADT FDP service ${suffix}`;
      const formMarker = `ADT form FDP ${suffix}`;
      let failure: unknown;
      try {
        logTestStep(`create the query class ${className}`, testsLogger);
        claim(cleanup, 'class', {
          what: `class ${className}`,
          marker: classMarker,
          remove: () =>
            cls.delete(
              { className },
              {
                headers: integrationHeadersOf(cls, 'delete'),
                analyse: judged(analyseDeletion),
              },
            ),
          metadata: () =>
            cls.readMetadata({ className }, { analyse: analyseException }),
        });
        const classCreated = await cls.create(
          { className, packageName, description: classMarker },
          {
            headers: integrationHeadersOf(cls, 'create'),
            analyse: analyseException,
          },
        );
        settle(cleanup, 'class', classCreated);
        expectResult(classCreated, `create class ${className}`);
        const classSource = [
          `CLASS ${className.toLowerCase()} DEFINITION PUBLIC FINAL CREATE PUBLIC.`,
          '  PUBLIC SECTION.',
          '    INTERFACES if_rap_query_provider.',
          'ENDCLASS.',
          '',
          `CLASS ${className.toLowerCase()} IMPLEMENTATION.`,
          '  METHOD if_rap_query_provider~select.',
          '    IF io_request->is_total_numb_of_rec_requested( ).',
          '      io_response->set_total_number_of_records( 0 ).',
          '    ENDIF.',
          '  ENDMETHOD.',
          'ENDCLASS.',
          '',
        ].join('\n');
        await writeUnderLock(
          () => cls.lock({ className }, { analyse: analyseException }),
          (lockHandle) =>
            cls.update(
              { className },
              {
                headers: integrationHeadersOf(cls, 'update'),
                source: classSource,
                lockHandle,
                analyse: analyseException,
              },
            ),
          (lockHandle) =>
            cls.unlock({ className }, lockHandle, {
              analyse: analyseException,
            }),
          `class ${className}`,
          () =>
            expectLockReleased(
              (c) => c.getClass(),
              { className },
              `class ${className}`,
              testsLogger,
            ),
        );

        logTestStep(`create the custom entity ${ddlName}`, testsLogger);
        claim(cleanup, 'entity', {
          what: `DDL source ${ddlName}`,
          marker: entityMarker,
          remove: () =>
            ddl.delete(
              { ddlName },
              {
                headers: integrationHeadersOf(ddl, 'delete'),
                analyse: judged(analyseDeletion),
              },
            ),
          metadata: () =>
            ddl.readMetadata({ ddlName }, { analyse: analyseException }),
        });
        const entityCreated = await ddl.create(
          { ddlName, packageName, description: entityMarker },
          {
            headers: integrationHeadersOf(ddl, 'create'),
            analyse: analyseException,
          },
        );
        settle(cleanup, 'entity', entityCreated);
        expectResult(entityCreated, `create DDL source ${ddlName}`);
        const entitySource = [
          "@EndUserText.label: 'ADT form data provider entity'",
          `@ObjectModel.query.implementedBy: 'ABAP:${className}'`,
          '@ObjectModel.supportedCapabilities: [ #OUTPUT_FORM_DATA_PROVIDER ]',
          `define root custom entity ${ddlName}`,
          '{',
          '  key Id : abap.char(10);',
          '  Title : abap.char(40);',
          '}',
          '',
        ].join('\n');
        await writeUnderLock(
          () => ddl.lock({ ddlName }, { analyse: analyseException }),
          (lockHandle) =>
            ddl.update(
              { ddlName },
              {
                headers: integrationHeadersOf(ddl, 'update'),
                source: entitySource,
                lockHandle,
                analyse: analyseException,
              },
            ),
          (lockHandle) =>
            ddl.unlock({ ddlName }, lockHandle, { analyse: analyseException }),
          `DDL source ${ddlName}`,
          () =>
            expectLockReleased(
              (c) => c.getDdl(),
              { ddlName },
              `DDL source ${ddlName}`,
              testsLogger,
            ),
        );

        logTestStep(
          `create the service definition ${serviceDefinitionName}`,
          testsLogger,
        );
        claim(cleanup, 'service', {
          what: `service definition ${serviceDefinitionName}`,
          marker: serviceMarker,
          remove: () =>
            srvd.delete(
              { serviceDefinitionName },
              {
                headers: integrationHeadersOf(srvd, 'delete'),
                analyse: judged(analyseDeletion),
              },
            ),
          metadata: () =>
            srvd.readMetadata(
              { serviceDefinitionName },
              { analyse: analyseException },
            ),
        });
        const serviceCreated = await srvd.create(
          { serviceDefinitionName, packageName, description: serviceMarker },
          {
            headers: integrationHeadersOf(srvd, 'create'),
            analyse: analyseException,
          },
        );
        settle(cleanup, 'service', serviceCreated);
        expectResult(
          serviceCreated,
          `create service definition ${serviceDefinitionName}`,
        );
        const serviceSource = [
          "@EndUserText.label: 'ADT form data provider service'",
          `@ObjectModel.leadingEntity.name: '${ddlName}'`,
          `define service ${serviceDefinitionName} {`,
          `  expose ${ddlName};`,
          '}',
          '',
        ].join('\n');
        await writeUnderLock(
          () =>
            srvd.lock({ serviceDefinitionName }, { analyse: analyseException }),
          (lockHandle) =>
            srvd.update(
              { serviceDefinitionName },
              {
                headers: integrationHeadersOf(srvd, 'update'),
                source: serviceSource,
                lockHandle,
                analyse: analyseException,
              },
            ),
          (lockHandle) =>
            srvd.unlock({ serviceDefinitionName }, lockHandle, {
              analyse: analyseException,
            }),
          `service definition ${serviceDefinitionName}`,
          () =>
            expectLockReleased(
              (c) => c.getServiceDefinition(),
              { serviceDefinitionName },
              `service definition ${serviceDefinitionName}`,
              testsLogger,
            ),
        );

        logTestStep('activate the data provider', testsLogger);
        const utils = onprem.getUtils();
        expectResult(
          await utils.activateObjects(
            [
              {
                type: 'CLAS/OC',
                name: className,
                uri: `/sap/bc/adt/oo/classes/${className.toLowerCase()}`,
              },
              {
                type: 'DDLS/DF',
                name: ddlName,
                uri: `/sap/bc/adt/ddic/ddl/sources/${ddlName.toLowerCase()}`,
              },
              {
                type: 'SRVD/SRV',
                name: serviceDefinitionName,
                uri: `/sap/bc/adt/ddic/srvd/sources/${serviceDefinitionName.toLowerCase()}`,
              },
            ],
            true,
            {
              headers: integrationHeadersOf(utils, 'activateObjects'),
              analyse: judged(analyseActivation),
            },
          ),
          'activate the data provider',
        );

        logTestStep(`create the form ${name}`, testsLogger);
        claim(cleanup, 'form', {
          what: `Adobe form ${name}`,
          marker: formMarker,
          remove: () => removeFormUnderLock(form, id),
          metadata: () => form.readMetadata(id, { analyse: analyseException }),
        });
        const formCreated = await form.create(
          { adobeFormName: name, packageName, description: formMarker },
          {
            headers: integrationHeadersOf(form, 'create'),
            analyse: analyseException,
          },
        );
        settle(cleanup, 'form', formCreated);
        expectResult(formCreated, `create form ${name}`);

        logTestStep('read the source and its ETag', testsLogger);
        const read = expectResult(
          await wired.read(id, undefined, { analyse: analyseException }),
          'read the source on the wire',
        );
        const etag = headerOf(read.headers, 'etag');
        assert.ok(etag, 'the source read answered no ETag');
        const document = JSON.parse(
          typeof read.data === 'string' ? read.data : JSON.stringify(read.data),
        ) as { generalInformation?: Record<string, unknown> };
        document.generalInformation = {
          ...document.generalInformation,
          dataprovider: serviceDefinitionName,
        };
        const source = JSON.stringify(document);

        logTestStep(
          'lock, write the data provider (guarded), write the layout, unlock',
          testsLogger,
        );
        const handle = expectResult(
          await form.lock(id, { analyse: analyseException }),
          'lock the form',
        );
        await releasing(
          async () => {
            const written = expectResult(
              await form.update(id, {
                headers: integrationHeadersOf(form, 'update'),
                source,
                lockHandle: handle,
                ifMatch: etag,
                analyse: analyseException,
              }),
              'update the source',
            );
            assertContains(String(written), `"${serviceDefinitionName}"`);
            const uploaded = expectResult(
              await form.updateLayout(id, {
                headers: integrationHeadersOf(form, 'updateLayout'),
                modelSource: source,
                layout: LAYOUT,
                lockHandle: handle,
                analyse: analyseException,
              }),
              'updateLayout',
            );
            assertContains(String(uploaded), 'status="OK"');
          },
          () => form.unlock(id, handle, { analyse: analyseException }),
          'unlock the form',
        );
        await expectLockReleased(
          (c) => (c as AdtClient<'onprem'>).getAdobeForm(),
          id,
          `Adobe form ${name}`,
          testsLogger,
        );

        logTestStep('read the data provider back', testsLogger);
        const back = JSON.parse(
          String(
            expectResult(
              await form.read(id, 'inactive', { analyse: analyseException }),
              'read the source back',
            ),
          ),
        ) as { generalInformation?: { dataprovider?: unknown } };
        assert.equal(
          back.generalInformation?.dataprovider,
          serviceDefinitionName,
        );

        logTestStep('activate the form', testsLogger);
        const activation = String(
          expectResult(
            await form.activate(id, {
              headers: integrationHeadersOf(form, 'activate'),
              analyse: analyseException,
            }),
            'activate the form',
          ),
        );
        assertContains(activation, 'activationExecuted="true"');
        assert.equal(
          activation.includes('<msg '),
          false,
          `the activation carried messages: ${activation.slice(0, 600)}`,
        );

        logTestStep('read the XSD on the active source', testsLogger);
        const active = String(
          expectResult(
            await form.read(id, 'active', { analyse: analyseException }),
            'read the active source',
          ),
        );
        const schema = String(
          expectResult(
            await form.readSchema(id, {
              headers: integrationHeadersOf(form, 'readSchema'),
              modelSource: active,
              analyse: analyseException,
            }),
            'readSchema',
          ),
        );
        assertContains(schema, 'status="OK"');
        const xsd = fileOf(schema);
        assert.ok(xsd, 'the schema action answered no file');
        testsLogger.info?.(`XSD (${xsd.length} characters): ${xsd}`);
        const root = xsd.indexOf('<schema');
        assert.notEqual(root, -1, 'the XSD has no schema element');
        assertContains(xsd, `name="${ddlName}"`);

        // The object metadata document the measurement sent.
        const metadata = `<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="${name}" adtcore:type="SFPF/5F" adtcore:description="${formMarker}" adtcore:language="EN" adtcore:masterLanguage="EN"><adtcore:packageRef adtcore:name="${packageName}"/></blue:blueSource>`;
        const inactiveLayout = async (what: string): Promise<string> => {
          const modelSource = String(
            expectResult(
              await form.read(id, 'inactive', { analyse: analyseException }),
              `read the inactive source (${what})`,
            ),
          );
          const result = String(
            expectResult(
              await form.readLayout(id, {
                headers: integrationHeadersOf(form, 'readLayout'),
                modelSource,
                analyse: analyseException,
              }),
              `readLayout (${what})`,
            ),
          );
          return layoutOf(result) ?? '';
        };
        const writeMetadata = async (lockHandle: string, what: string) => {
          const kept = String(
            expectResult(
              await form.updateMetadata(id, {
                headers: integrationHeadersOf(form, 'updateMetadata'),
                source: metadata,
                lockHandle,
                analyse: analyseException,
              }),
              `updateMetadata (${what})`,
            ),
          );
          assertContains(kept, `adtcore:name="${name}"`);
        };

        logTestStep(
          'replace the active layout: lock, metadata, layout B, unlock',
          testsLogger,
        );
        const relock = expectResult(
          await form.lock(id, { analyse: analyseException }),
          'lock the active form',
        );
        await releasing(
          async () => {
            await writeMetadata(relock, 'open the inactive version');
            assert.equal(
              await inactiveLayout('after the metadata write'),
              LAYOUT,
              'the metadata write did not copy the active layout',
            );
            const modelSource = String(
              expectResult(
                await form.read(id, 'inactive', { analyse: analyseException }),
                'read the inactive source for the upload',
              ),
            );
            const replaced = String(
              expectResult(
                await form.updateLayout(id, {
                  headers: integrationHeadersOf(form, 'updateLayout'),
                  modelSource,
                  layout: LAYOUT_B,
                  lockHandle: relock,
                  analyse: analyseException,
                }),
                'updateLayout B',
              ),
            );
            assertContains(replaced, 'status="OK"');
            assert.equal(await inactiveLayout('after the upload'), LAYOUT_B);
          },
          () => form.unlock(id, relock, { analyse: analyseException }),
          'unlock the form after the layout replacement',
        );
        await expectLockReleased(
          (c) => (c as AdtClient<'onprem'>).getAdobeForm(),
          id,
          `Adobe form ${name}`,
          testsLogger,
        );

        logTestStep('activate the form with layout B', testsLogger);
        const relayout = String(
          expectResult(
            await form.activate(id, {
              headers: integrationHeadersOf(form, 'activate'),
              analyse: analyseException,
            }),
            'activate with layout B',
          ),
        );
        assertContains(relayout, 'activationExecuted="true"');
        assert.equal(
          relayout.includes('<msg '),
          false,
          `the activation carried messages: ${relayout.slice(0, 600)}`,
        );

        logTestStep('read the active layout and data provider', testsLogger);
        const activeAfter = JSON.parse(
          String(
            expectResult(
              await form.read(id, 'active', { analyse: analyseException }),
              'read the active source after the replacement',
            ),
          ),
        ) as { generalInformation?: { dataprovider?: unknown } };
        assert.equal(
          activeAfter.generalInformation?.dataprovider,
          serviceDefinitionName,
          'the data provider was not kept',
        );
        const activeText = String(
          expectResult(
            await form.read(id, 'active', { analyse: analyseException }),
            'read the active source for the layout read',
          ),
        );
        const activeLayout = String(
          expectResult(
            await form.readLayout(id, {
              headers: integrationHeadersOf(form, 'readLayout'),
              modelSource: activeText,
              version: 'active',
              analyse: analyseException,
            }),
            'readLayout active',
          ),
        );
        assert.equal(
          layoutOf(activeLayout),
          LAYOUT_B,
          'the active layout is not B',
        );

        logTestStep(
          'read the inactive layout of the active form: SAP answers 422',
          testsLogger,
        );
        const noInactive = await form.readLayout(id, {
          headers: integrationHeadersOf(form, 'readLayout'),
          modelSource: activeText,
          version: 'inactive',
          analyse: analyseException,
        });
        assert.equal(statusOf(noInactive), 422);
        assertContains(
          noInactive.ok
            ? ''
            : String(noInactive.getError().response?.data ?? ''),
          'The model could not be retrieved from the database',
        );
        logTestSuccess(testsLogger, title);
      } catch (error) {
        failure = error;
        logTestError(testsLogger, title, error);
      } finally {
        failure = await cleanUp(cleanup, failure);
        logTestEnd(testsLogger, title);
      }
      if (failure !== undefined) throw failure;
    },
  );
});

/** A header's value, whatever its case. */
function headerOf(headers: unknown, name: string): string | undefined {
  if (typeof headers !== 'object' || headers === null) return undefined;
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === name) return String(value);
  }
  return undefined;
}

/**
 * Lock, write, unlock: the write must succeed, and the lock is proved
 * released from a second session (`expectLockReleased`, RUNNING_TESTS.md).
 */
async function writeUnderLock(
  takeLock: () => Promise<IAdtResponse<string>>,
  write: (lockHandle: string) => Promise<IAdtResponse<unknown>>,
  releaseLock: (lockHandle: string) => Promise<IAdtResponse<unknown>>,
  what: string,
  verifyReleased: () => Promise<void>,
): Promise<void> {
  const lockHandle = expectResult(await takeLock(), `lock ${what}`);
  await releasing(
    async () => {
      expectResult(await write(lockHandle), `write ${what}`);
    },
    () => releaseLock(lockHandle),
    `unlock ${what}`,
  );
  await verifyReleased();
}

/** The objects the data provider cycle cleans up, in the order it deletes. */
type CleanupSlot = 'form' | 'service' | 'entity' | 'class';
const CLEANUP_ORDER: readonly CleanupSlot[] = [
  'form',
  'service',
  'entity',
  'class',
];

interface CleanupEntry {
  readonly what: string;
  /** The description the run set: it shows an object of an unanswered create is the run's. */
  readonly marker: string;
  readonly remove: () => Promise<IAdtResponse<unknown>>;
  readonly metadata: () => Promise<IAdtResponse<unknown>>;
}

/**
 * Whose an object is. `created`: its create succeeded. `unknown`: the
 * create had no answer SAP decided (none at all, or a `5xx`) — SAP may have
 * made it, so it is deleted only once its document shows the run's marker.
 */
type Ownership = 'created' | 'unknown';

/** What a run cleans up: only what it created itself. */
type Cleanup = Map<
  CleanupSlot,
  { readonly entry: CleanupEntry; ownership: Ownership }
>;

/** Before a create: an object the create may make, its outcome not yet known. */
function claim(cleanup: Cleanup, slot: CleanupSlot, entry: CleanupEntry): void {
  cleanup.set(slot, { entry, ownership: 'unknown' });
}

/**
 * After a create: a success makes the object the run's; SAP's refusal (a
 * status below `500`: the name exists, a check refused it) means SAP made
 * nothing for this run, so the object — if one exists — is someone else's
 * and is never deleted; anything else leaves the outcome unknown.
 */
function settle(
  cleanup: Cleanup,
  slot: CleanupSlot,
  answer: IAdtResponse<unknown>,
): void {
  const claimed = cleanup.get(slot);
  if (!claimed) return;
  if (answer.ok) {
    claimed.ownership = 'created';
    return;
  }
  const status = statusOf(answer);
  if (status !== undefined && status < 500) cleanup.delete(slot);
}

/**
 * Delete what the run created, in dependency order, and read each absence
 * back (`404`). An object of an unknown create is deleted only when its
 * document carries the run's marker as its description; otherwise it is
 * left alone and reported. Answers the failure to throw: the test's own, or
 * one naming what was not deleted.
 */
async function cleanUp(cleanup: Cleanup, failure: unknown): Promise<unknown> {
  const leftOver: string[] = [];
  const notShown: string[] = [];
  for (const slot of CLEANUP_ORDER) {
    const claimed = cleanup.get(slot);
    if (!claimed) continue;
    const { entry } = claimed;
    if (claimed.ownership === 'unknown') {
      const document = await entry.metadata().catch(() => undefined);
      // Nothing there: the create made nothing.
      if (document !== undefined && statusOf(document) === 404) continue;
      const ours =
        document?.ok === true &&
        String(document.getResult().value).includes(
          `adtcore:description="${entry.marker}"`,
        );
      if (!ours) {
        notShown.push(entry.what);
        continue;
      }
    }
    // A 404 on the delete is an object already gone.
    const removal = await entry.remove().catch(() => undefined);
    const removed =
      removal !== undefined && (removal.ok || statusOf(removal) === 404);
    const absent = await entry.metadata().catch(() => undefined);
    const gone = absent !== undefined && statusOf(absent) === 404;
    if (!removed || !gone) leftOver.push(entry.what);
  }
  if (notShown.length > 0) {
    testsLogger.warn?.(
      `left alone, not shown to be this run's (its create had no answer): ${notShown.join(', ')}`,
    );
  }
  if (leftOver.length > 0) {
    const message = `not deleted, delete by hand: ${leftOver.join(', ')}`;
    testsLogger.warn?.(message);
    if (failure === undefined) return new Error(message);
  }
  return failure;
}

/** A failure's HTTP status; `undefined` for a success. */
function statusOf(answer: IAdtResponse<unknown>): number | undefined {
  return answer.ok ? undefined : answer.getError().response?.status;
}

/**
 * Lock, delete, unlock: the delete's answer, or the lock's refusal (a `404`
 * when the form is not there).
 */
async function removeFormUnderLock(
  form: ReturnType<AdtClientOnPrem['getAdobeForm']>,
  id: { adobeFormName: string },
): Promise<IAdtResponse<unknown>> {
  const locked = await form.lock(id, { analyse: analyseException });
  if (!locked.ok) return locked;
  const handle = locked.getResult().value;
  return releasing(
    () =>
      form.delete(id, {
        headers: integrationHeadersOf(form, 'delete'),
        lockHandle: handle,
        analyse: analyseException,
      }),
    () => form.unlock(id, handle, { analyse: analyseException }),
    'unlock after delete',
  );
}
