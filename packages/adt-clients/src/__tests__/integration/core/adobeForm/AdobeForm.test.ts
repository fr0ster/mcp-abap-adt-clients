/**
 * Live: Adobe forms (`getAdobeForm()`, `SFPF/5F`), on premise only — the
 * cloud table has no row for them.
 *
 * `adobe_forms/adt_adobe_form`: validate a fresh name; create a form of the
 * run's own; read its metadata and its source; read its layout (none yet);
 * lock, write an XDP layout, unlock; read the layout back, byte for byte;
 * activate — a form with no interface is refused by SAP with
 * `SWB_TOOL(004)` ("Data Provider is empty", measured on S/4HANA 2025,
 * 2026-12-24), so the step proves the request reached SAP and SAP answered
 * that; lock, delete, unlock; read its absence back. The form is deleted
 * also when a step failed.
 *
 * Run: npm run test:file -- integration/core/adobeForm/AdobeForm.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import * as dotenv from 'dotenv';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { isCloudEnvironment } from '../../../../utils/systemInfo';
import { integrationHeadersOf } from '../../../helpers/adtHeaders';
import { assertContains } from '../../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult, releasing } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import { analyseException } from '../../../helpers/readings';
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

/** A fresh customer name: `ZADT_FORM_` and six of base 36. */
function freshName(): string {
  const six = Math.floor(Math.random() * 36 ** 6)
    .toString(36)
    .padStart(6, '0')
    .toUpperCase();
  return `ZADT_FORM_${six}`;
}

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

/** A failure's status and what SAP said, for the log of a failing step. */
function said(answer: { ok: boolean; getError?: () => unknown }): string {
  if (answer.ok || !answer.getError) return 'ok';
  const failure = answer.getError() as {
    message?: string;
    response?: { status?: number; data?: unknown };
  };
  return `HTTP ${failure.response?.status ?? '?'}: ${failure.message ?? ''} ${String(failure.response?.data ?? '').slice(0, 400)}`;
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
      const name = freshName();
      const id = { adobeFormName: name };
      const form = onprem.getAdobeForm();
      let created = false;
      let deleted = false;
      try {
        logTestStep(`validate ${name}`, testsLogger);
        const valid = await form.validate(
          { adobeFormName: name, packageName, description: 'probe' },
          { analyse: analyseException },
        );
        assert.equal(said(valid), 'ok');

        logTestStep('create', testsLogger);
        const create = await form.create(
          {
            adobeFormName: name,
            packageName,
            description: String(params.description ?? 'ADT Adobe form'),
          },
          {
            headers: integrationHeadersOf(form, 'create'),
            analyse: analyseException,
          },
        );
        assert.equal(said(create), 'ok');
        created = true;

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
        deleted = await deleteUnderLock(form, id);
        assert.equal(deleted, true);
        const gone = await form.readMetadata(id, {
          analyse: analyseException,
        });
        assert.equal(gone.ok, false);
        assertContains(said(gone), 'HTTP 404');
        logTestSuccess(testsLogger, title);
      } catch (error) {
        logTestError(testsLogger, title, error);
        throw error;
      } finally {
        if (created && !deleted) {
          const cleaned = await deleteUnderLock(form, id).catch(() => false);
          if (!cleaned) {
            testsLogger.warn?.(
              `Adobe form ${name} could not be deleted after the failure; delete it by hand`,
            );
          }
        }
        logTestEnd(testsLogger, title);
      }
    },
  );
});

/** Lock, delete, unlock: whether the delete succeeded. */
async function deleteUnderLock(
  form: ReturnType<AdtClientOnPrem['getAdobeForm']>,
  id: { adobeFormName: string },
): Promise<boolean> {
  const locked = await form.lock(id, { analyse: analyseException });
  if (!locked.ok) return false;
  const handle = locked.getResult().value;
  return releasing(
    async () =>
      (
        await form.delete(id, {
          headers: integrationHeadersOf(form, 'delete'),
          lockHandle: handle,
          analyse: analyseException,
        })
      ).ok,
    () => form.unlock(id, handle, { analyse: analyseException }),
    'unlock after delete',
  );
}
