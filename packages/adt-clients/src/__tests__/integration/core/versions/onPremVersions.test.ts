/**
 * Live: the version reads of a program include, a function group and a
 * service binding (getVersions / getVersionSource), and the version lists of a
 * domain and a data element (getVersions), on premise only —
 * ADT_TYPES_ONPREM lists `versions` for `PROG/I`, `FUGR/F` and `SRVB/SVB`
 * (interfaces-adt 34.5.0), the cloud table does not.
 *
 * Each case lists an existing object's feed through `objectVersions`, expects
 * at least one entry, and reads the content of the first: an include's and a
 * function group's is ABAP source (`text/plain`), a binding's JSON
 * (measured: `formatVersion`, `header`, `bindingType`, `bindingTypeCategory`,
 * `services`). The class enhancement case reads
 * the two includes of a class enhancement (ENHO/XH) — its name padded with
 * `=` to 30 characters, then `E` and `EIMP` — through the include versions:
 * their `/source/main` is refused on premise, their feed answers.
 *
 * The domain and data element cases list the feed alone — ADT_TYPES_ONPREM
 * lists `versionList` for `DOMA/DD` and `DTEL/DE` (interfaces-adt 34.6.0):
 * SAP refuses an entry's content with 403 — and expect at least two entries,
 * each with its content URI under the object's own `…/versions`.
 *
 * Read only: nothing is created, changed or locked. Off by default:
 * `object_versions.test_cases[<case>].enabled` and the object's name in the
 * overlay turn each case on.
 *
 * Run: npm test -- integration/core/versions/onPremVersions.test.ts
 */

import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe } from 'node:test';
import {
  analyseException,
  type IObjectVersion,
  objectVersions,
} from '@mcp-abap-adt/adt-strategies';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import * as dotenv from 'dotenv';
import { AdtClientOnPrem } from '../../../../clients/AdtClientVariants';
import { dataElementDocuments } from '../../../../core/dataElement/types';
import { domainDocuments } from '../../../../core/domain/types';
import { functionGroupDocuments } from '../../../../core/functionGroup/types';
import { includeDocuments } from '../../../../core/include/types';
import { serviceDocuments } from '../../../../core/service/types';
import {
  DATA_ELEMENT,
  DOMAIN,
  versionsUri,
} from '../../../../endpoints/objects';
import { wireItself } from '../../../../utils/resultStrategy';
import { assertCompare, assertContains } from '../../../helpers/assertions';
import {
  configuredCase,
  gate,
  missingCaseMessage,
} from '../../../helpers/caseGate';
import { expectResult } from '../../../helpers/contract';
import { after, before } from '../../../helpers/liveHooks';
import { sourceDirOf } from '../../../helpers/packagePaths';
import {
  createTestConnection,
  releaseTestConnection,
  skipUnlessConfigured,
} from '../../../helpers/sessionConfig';
import {
  createLibraryLogger,
  createTestsLogger,
} from '../../../helpers/testLogger';

const envPath =
  process.env.MCP_ENV_PATH ||
  path.resolve(sourceDirOf(__dirname), '../../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, quiet: true });
}

const logger = createTestsLogger();

const SECTION = 'object_versions';

/** The case's one named parameter, refused when it is not set. */
function paramOf(caseName: string, param: string): string {
  const testCase = configuredCase(SECTION, caseName);
  if (!testCase) throw new Error(missingCaseMessage(SECTION, caseName));
  const value = String(testCase.params?.[param] ?? '');
  if (value === '') throw new Error(`params.${param} is not set`);
  return value;
}

/** The entries of a feed: at least one, each with its content URI. */
function entriesOf(
  answer: IAdtResponse<IObjectVersion[]>,
  what: string,
): IObjectVersion[] {
  const entries = expectResult(answer, `${what} versions`);
  assertCompare(entries.length, '>', 0);
  for (const entry of entries) {
    assert.equal(typeof entry.versionId, 'string');
    assertCompare(entry.contentUri.length, '>', 0);
  }
  logger.info?.(`${what}: ${entries.length} version(s)`);
  return entries;
}

/** The first entry, which `entriesOf` proved is there. */
function firstOf(entries: IObjectVersion[]): IObjectVersion {
  const first = entries[0];
  if (!first) throw new Error('the feed listed no entry');
  return first;
}

/** A class enhancement's include: its name padded with `=` to 30, then the suffix. */
function enhancementInclude(enhancementName: string, suffix: string): string {
  return `${enhancementName.toUpperCase().padEnd(30, '=')}${suffix}`;
}

describe('Object version history, on premise', () => {
  let connection: (IAbapConnection & ISessionLifecycleAware) | undefined;
  let client: AdtClientOnPrem;

  before(async () => {
    try {
      connection = await createTestConnection(logger);
      // On premise only (each case's available_in): the on-premise client is
      // the one whose table lists the versions.
      client = new AdtClientOnPrem(connection, createLibraryLogger());
    } catch (error) {
      // Skips only when there is no SAP here; anything else fails naming the
      // reason, instead of passing green having run nothing.
      skipUnlessConfigured(error, logger);
    }
  });

  after(async () => {
    if (connection) await releaseTestConnection(connection);
  });

  /** Lists an include's versions and reads the first one's source. */
  async function includeSourceOf(includeName: string): Promise<string> {
    const include = client.getInclude({
      ...includeDocuments,
      versions: objectVersions,
    });
    const entries = entriesOf(
      await include.getVersions({ includeName }, { analyse: analyseException }),
      `include ${includeName}`,
    );
    const source = expectResult(
      await include.getVersionSource(firstOf(entries).contentUri, {
        analyse: analyseException,
      }),
      `include ${includeName} version source`,
    );
    assertCompare(source.length, '>', 0);
    return source;
  }

  gate(SECTION, 'include_versions')(
    "lists an include's versions and reads a version's source",
    async () => {
      await includeSourceOf(paramOf('include_versions', 'include_name'));
    },
  );

  gate(SECTION, 'function_group_versions')(
    "lists a function group's versions and reads a version's main source",
    async () => {
      const functionGroupName = paramOf(
        'function_group_versions',
        'function_group_name',
      );
      const group = client.getFunctionGroup({
        ...functionGroupDocuments,
        versions: objectVersions,
      });
      const entries = entriesOf(
        await group.getVersions(
          { functionGroupName },
          { analyse: analyseException },
        ),
        `function group ${functionGroupName}`,
      );
      const source = expectResult(
        await group.getVersionSource(firstOf(entries).contentUri, {
          analyse: analyseException,
        }),
        `function group ${functionGroupName} version source`,
      );
      // The function pool's main program: the system-defined includes, its
      // global declarations (`L<group>TOP`) among them.
      assertContains(source.toUpperCase(), 'INCLUDE');
    },
  );

  gate(SECTION, 'service_binding_versions')(
    "lists a service binding's versions and reads a version's JSON",
    async () => {
      const bindingName = paramOf('service_binding_versions', 'binding_name');
      // The content as the wire carried it, so the test sees whether the
      // connector kept the text (`rawText`) rather than parsing it.
      const binding = client.getServiceBinding({
        ...serviceDocuments,
        versions: objectVersions,
        versionSource: wireItself,
      });
      const entries = entriesOf(
        await binding.getVersions(
          { bindingName },
          { analyse: analyseException },
        ),
        `service binding ${bindingName}`,
      );
      const content = expectResult(
        await binding.getVersionSource(firstOf(entries).contentUri, {
          analyse: analyseException,
        }),
        `service binding ${bindingName} version content`,
      );
      // SAP's answer, from outside the type system: read with checks.
      const text: unknown = content.data;
      assert.equal(typeof text, 'string', 'the content came as text');
      const parsed: unknown = JSON.parse(String(text));
      assert.equal(typeof parsed === 'object' && parsed !== null, true);
      for (const key of ['formatVersion', 'header', 'services']) {
        assert.equal(
          typeof parsed === 'object' && parsed !== null && key in parsed,
          true,
          `the version's JSON has ${key}; it has ${
            typeof parsed === 'object' && parsed !== null
              ? Object.keys(parsed).join(', ')
              : typeof parsed
          }`,
        );
      }
    },
  );

  /**
   * A list-only feed: at least two entries, each under the object's
   * `…/versions`. Compared case-insensitively: the object's address is the
   * registry's (a namespace's `/` escaped), and SAP's escapes may differ in
   * case.
   */
  function listOnly(entries: IObjectVersion[], objectUri: string): void {
    assertCompare(entries.length, '>', 1);
    const under = versionsUri(objectUri).toLowerCase();
    for (const entry of entries) {
      assert.equal(
        entry.contentUri.toLowerCase().startsWith(`${under}/`),
        true,
        `${entry.contentUri} is under ${under}/`,
      );
    }
  }

  gate(SECTION, 'domain_versions')("lists a domain's versions", async () => {
    const domainName = paramOf('domain_versions', 'domain_name');
    const domain = client.getDomain({
      ...domainDocuments,
      versions: objectVersions,
    });
    const entries = entriesOf(
      await domain.getVersions({ domainName }, { analyse: analyseException }),
      `domain ${domainName}`,
    );
    listOnly(entries, DOMAIN.uri(domainName));
  });

  gate(SECTION, 'data_element_versions')(
    "lists a data element's versions",
    async () => {
      const dataElementName = paramOf(
        'data_element_versions',
        'data_element_name',
      );
      const dataElement = client.getDataElement({
        ...dataElementDocuments,
        versions: objectVersions,
      });
      const entries = entriesOf(
        await dataElement.getVersions(
          { dataElementName },
          { analyse: analyseException },
        ),
        `data element ${dataElementName}`,
      );
      listOnly(entries, DATA_ELEMENT.uri(dataElementName));
    },
  );

  gate(SECTION, 'class_enhancement_includes')(
    "reads a class enhancement's includes through the include versions",
    async () => {
      const enhancementName = paramOf(
        'class_enhancement_includes',
        'enhancement_name',
      );
      const sections = await includeSourceOf(
        enhancementInclude(enhancementName, 'E'),
      );
      // The include SAP composes from the enhancement: its ENHANCEMENT blocks.
      assertContains(sections.toUpperCase(), 'ENHANCEMENT');
      await includeSourceOf(enhancementInclude(enhancementName, 'EIMP'));
    },
  );
});
