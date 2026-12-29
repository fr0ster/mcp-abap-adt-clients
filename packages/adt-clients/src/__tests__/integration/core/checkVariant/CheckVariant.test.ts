/**
 * Live: ATC check variants (`getCheckVariant()`, `CHKV/TYP`), on premise
 * only — the cloud table has no row for them — and the ATC check catalogue
 * (`getAtcCheckCatalogue()`), which it reads to build the write.
 *
 * CREATES AND DELETES AN OBJECT: a check variant of the run's own in `$TMP`,
 * no transport.
 *
 * `check_variants/adt_check_variant`: read one check's defaults from the
 * catalogue (`readCheckDefaults`, `CI_ANALYZE_WHERE`); validate a fresh name;
 * create the variant; read it (no check); lock, write the document read with
 * that one check added, unlock (a second session proves the lock released);
 * read the inactive version: it names the check; activate (no message); read
 * the active version: it names the check; read the version feed; lock,
 * delete, unlock; read its absence back (`404`). The sequence is the one
 * measured on SAP_BASIS 816 (2026-12-29).
 *
 * Cleanup: the run deletes only what it created itself — a variant whose
 * create succeeded. The name carries a clock-and-random suffix
 * (`freshSuffix`). A create SAP refused (a status below `500`) made nothing
 * of the run's; a create with no decided answer (none, or a `5xx`) is not
 * deleted: the output names it ("create outcome unknown, not deleted"), to
 * be removed by hand. A variant of the run's still there at the end is
 * deleted in a `finally` (lock, delete, unlock), a `404` counting as gone,
 * its absence read back; one that could not be deleted is named.
 *
 * Run: npm run test:file -- integration/core/checkVariant/CheckVariant.test.ts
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
import { AdtRuntimeClient } from '../../../../clients/AdtRuntimeClient';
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
import { after, before } from '../../../helpers/liveHooks';
import { expectLockReleased } from '../../../helpers/lockReleased';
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

const SECTION = 'check_variants';
const CYCLE = 'adt_check_variant';

/** The check the write adds, as measured. */
const CHECK = 'CI_ANALYZE_WHERE';

/** XML text: what the check's parameter values become inside the document. */
function xmlText(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * The document read, with one check added at the end of its content — the
 * measured write: a `chkvcheck:check` naming the check object, its
 * parameter values the catalogue's defaults (JSON) as text.
 */
function withCheck(document: string, defaults: string): string {
  const end = document.lastIndexOf('</chkv:content>');
  assert.notEqual(end, -1, 'the variant read has no chkv:content');
  const check =
    '<chkvcheck:check xmlns:chkvcheck="http://www.sap.com/wbobj/atc/chkvCheck">' +
    `<chko:checkObject adtcore:name="${CHECK}" xmlns:chko="http://www.sap.com/wbobj/atc/chko"><chko:content/></chko:checkObject>` +
    `<chkvcheck:parameterValueXml>${xmlText(defaults)}</chkvcheck:parameterValueXml>` +
    '</chkvcheck:check>';
  return document.slice(0, end) + check + document.slice(end);
}

function said(answer: IAdtResponse<unknown>): string {
  if (answer.ok) return 'ok';
  const failure = answer.getError();
  return `HTTP ${failure.response?.status ?? '?'}: ${failure.message} ${String(failure.response?.data ?? '').slice(0, 400)}`;
}

function statusOf(answer: IAdtResponse<unknown>): number | undefined {
  return answer.ok ? undefined : answer.getError().response?.status;
}

type Variant = ReturnType<AdtClientOnPrem['getCheckVariant']>;

/** Lock, delete, unlock: the delete's answer, or the lock's refusal. */
async function removeUnderLock(
  chkv: Variant,
  id: { checkVariantName: string },
): Promise<IAdtResponse<unknown>> {
  const locked = await chkv.lock(id, { analyse: analyseException });
  if (!locked.ok) return locked;
  const handle = locked.getResult().value;
  return releasing(
    () =>
      chkv.delete(id, {
        headers: integrationHeadersOf(chkv, 'delete'),
        lockHandle: handle,
        analyse: analyseException,
      }),
    () => chkv.unlock(id, handle, { analyse: analyseException }),
    'unlock after delete',
  );
}

describe('ATC check variants (AdtCheckVariant)', () => {
  let connection: IAbapConnection & ISessionLifecycleAware;
  let isCloudSystem = false;
  let onprem: AdtClientOnPrem;
  let runtime: AdtRuntimeClient;

  before(async () => {
    try {
      connection = await createTestConnection(connectionLogger);
      isCloudSystem = await isCloudEnvironment(connection);
      const systemContext = await resolveSystemContext(
        connection,
        isCloudSystem,
      );
      onprem = new AdtClientOnPrem(connection, libraryLogger, systemContext);
      runtime = new AdtRuntimeClient(connection, libraryLogger);
    } catch (error) {
      skipUnlessConfigured(error, testsLogger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  gate(SECTION, CYCLE)(
    'creates, writes one check under its lock, activates and deletes a check variant of its own in $TMP',
    async () => {
      const testCase = configuredCase(SECTION, CYCLE);
      if (!testCase) throw new Error(missingCaseMessage(SECTION, CYCLE));
      if (isCloudSystem) {
        throw new Error(
          `${SECTION}/${CYCLE} is on premise only: the cloud table has no check variant row (available_in)`,
        );
      }
      const title = 'CheckVariant - cycle';
      logTestStart(testsLogger, title, testCase);
      const params = testCase.params ?? {};
      const packageName = resolvePackageName(params.package_name);
      if (packageName !== '$TMP') {
        throw new Error(
          `${SECTION}/${CYCLE} creates its variant in $TMP only, not ${String(packageName)}`,
        );
      }
      // Clock and random: a name no earlier run used (abapUnitProbes).
      const name = `ZADT_CHKV_${freshSuffix()}`;
      const id = { checkVariantName: name };
      const chkv = onprem.getCheckVariant();
      /** `created` once the create succeeded; `unknown` while undecided. */
      let ownership: 'none' | 'unknown' | 'created' = 'none';
      let failure: unknown;
      try {
        logTestStep(`read the defaults of ${CHECK}`, testsLogger);
        const defaults = String(
          expectResult(
            await runtime
              .getAtcCheckCatalogue()
              .readCheckDefaults(CHECK, { analyse: analyseException }),
            'readCheckDefaults',
          ),
        );
        assert.equal(JSON.parse(defaults).checkName, CHECK);

        logTestStep(`validate ${name}`, testsLogger);
        const valid = await chkv.validate(
          { checkVariantName: name, packageName, description: 'probe' },
          { analyse: analyseException },
        );
        assert.equal(said(valid), 'ok');

        logTestStep('create', testsLogger);
        ownership = 'unknown';
        const create = await chkv.create(
          {
            checkVariantName: name,
            packageName,
            description: String(params.description ?? 'ADT check variant'),
          },
          {
            headers: integrationHeadersOf(chkv, 'create'),
            analyse: analyseException,
          },
        );
        if (create.ok) ownership = 'created';
        else {
          const status = statusOf(create);
          if (status !== undefined && status < 500) ownership = 'none';
        }
        assert.equal(said(create), 'ok');

        logTestStep('read', testsLogger);
        const document = String(
          expectResult(
            await chkv.readMetadata(id, { analyse: analyseException }),
            'readMetadata',
          ),
        );
        assertContains(document, 'adtcore:type="CHKV/TYP"');
        assert.equal(document.includes(CHECK), false);

        logTestStep('lock, write one check, unlock', testsLogger);
        const handle = expectResult(
          await chkv.lock(id, { analyse: analyseException }),
          'lock',
        );
        await releasing(
          async () => {
            const written = String(
              expectResult(
                await chkv.updateMetadata(id, {
                  headers: integrationHeadersOf(chkv, 'updateMetadata'),
                  source: withCheck(document, defaults),
                  lockHandle: handle,
                  analyse: analyseException,
                }),
                'updateMetadata',
              ),
            );
            assertContains(written, CHECK);
          },
          () => chkv.unlock(id, handle, { analyse: analyseException }),
          'unlock',
        );
        await expectLockReleased(
          (c) => (c as AdtClient<'onprem'>).getCheckVariant(),
          id,
          `check variant ${name}`,
          testsLogger,
        );

        logTestStep('read the inactive version', testsLogger);
        assertContains(
          String(
            expectResult(
              await chkv.readMetadata(id, {
                version: 'inactive',
                analyse: analyseException,
              }),
              'readMetadata inactive',
            ),
          ),
          CHECK,
        );

        logTestStep('activate', testsLogger);
        const activation = String(
          expectResult(
            await chkv.activate(id, {
              headers: integrationHeadersOf(chkv, 'activate'),
              analyse: analyseException,
            }),
            'activate',
          ),
        );
        assertContains(activation, 'activationExecuted="true"');

        logTestStep(
          'read the active version and the version feed',
          testsLogger,
        );
        assertContains(
          String(
            expectResult(
              await chkv.readMetadata(id, {
                version: 'active',
                analyse: analyseException,
              }),
              'readMetadata active',
            ),
          ),
          CHECK,
        );
        assertContains(
          String(
            expectResult(
              await chkv.getVersions(id, { analyse: analyseException }),
              'getVersions',
            ),
          ),
          '<atom:feed',
        );

        logTestStep('lock, delete, unlock', testsLogger);
        const deleted = await removeUnderLock(chkv, id);
        assert.equal(said(deleted), 'ok');
        ownership = 'none';
        const gone = await chkv.readMetadata(id, { analyse: analyseException });
        assert.equal(statusOf(gone), 404, said(gone));
        logTestSuccess(testsLogger, title);
      } catch (error) {
        failure = error;
        logTestError(testsLogger, title, error);
      } finally {
        if (ownership === 'unknown') {
          // Written to stderr unconditionally: a leftover is always named.
          process.stderr.write(
            `create outcome unknown, not deleted: check variant ${name}\n`,
          );
        }
        if (ownership === 'created') {
          const removal = await removeUnderLock(chkv, id).catch(
            () => undefined,
          );
          const removed =
            removal !== undefined && (removal.ok || statusOf(removal) === 404);
          const absent = await chkv
            .readMetadata(id, { analyse: analyseException })
            .catch(() => undefined);
          const isGone = absent !== undefined && statusOf(absent) === 404;
          if (!removed || !isGone) {
            const message = `not deleted, delete by hand: check variant ${name}`;
            process.stderr.write(`${message}\n`);
            if (failure === undefined) failure = new Error(message);
          }
        }
        logTestEnd(testsLogger, title);
      }
      if (failure !== undefined) throw failure;
    },
  );
});
