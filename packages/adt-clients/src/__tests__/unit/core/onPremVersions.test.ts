/**
 * The version members of a program include, a function group and a service
 * binding (interfaces-adt 34.5.0 lists `versions` for `PROG/I`, `FUGR/F` and
 * `SRVB/SVB` on premise only), and the version lists of a domain and a data
 * element (34.6.0 lists `versionList` for `DOMA/DD` and `DTEL/DE`: the feed
 * alone, SAP refuses an entry's content). Each feed is one GET of its measured
 * address with the Atom Accept; each version's content is one GET of the
 * `contentUri` as given — `text/plain` for the two sources,
 * `application/json` for the binding. The answers go through the result set's
 * `versions` and `versionSource` slots: the shipped sets answer them as they
 * arrived, and `objectVersions` of adt-strategies reads the feed into entries.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type IObjectVersion,
  objectVersions,
} from '@mcp-abap-adt/adt-strategies';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapRequestOptions } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClientOnPrem } from '../../../clients/AdtClientVariants';
import { dataElementDocuments } from '../../../core/dataElement/types';
import { domainDocuments } from '../../../core/domain/types';
import { functionGroupDocuments } from '../../../core/functionGroup/types';
import { includeDocuments } from '../../../core/include/types';
import { serviceDocuments } from '../../../core/service/types';
import { assertEqual, assertLength } from '../../helpers/assertions';
import { CriticalSectionConnection } from '../../helpers/recordingConnection';

/** A feed of one entry, in the shape the on-premise system answered. */
function feedOf(title: string, contentUri: string, type: string): string {
  return `<?xml version="1.0" encoding="utf-8"?><atom:feed xmlns:atom="http://www.w3.org/2005/Atom"><atom:title>${title}</atom:title><atom:entry><atom:author><atom:name>DEVELOPER</atom:name></atom:author><atom:content type="${type}" src="${contentUri}"/><atom:id>00000</atom:id><atom:title>Version 00000</atom:title><atom:updated>2025-04-02T14:59:21Z</atom:updated></atom:entry></atom:feed>`;
}

const FEED_ACCEPT = { Accept: 'application/atom+xml;type=feed' };

interface IVersionCase {
  readonly label: string;
  readonly feedUrl: string;
  readonly contentUri: string;
  readonly contentAccept: string;
  readonly contentBody: string;
  readonly rawText: true | undefined;
  readonly list: (client: AdtClientOnPrem) => Promise<IAdtResponse<string>>;
  readonly listRead: (
    client: AdtClientOnPrem,
  ) => Promise<IAdtResponse<IObjectVersion[]>>;
  readonly content: (
    client: AdtClientOnPrem,
    uri: string,
  ) => Promise<IAdtResponse<string>>;
}

const INCLUDE = '/sap/bc/adt/programs/includes/zinc_f01';
// `ZENH_GRID` padded with `=` to 30, then `E`, as the system names it.
const ENHANCEMENT_INCLUDE_NAME = `ZENH_GRID${'='.repeat(21)}E`;
const ENHANCEMENT_INCLUDE = `/sap/bc/adt/programs/includes/zenh_grid${'%3D'.repeat(21)}e`;
const GROUP = '/sap/bc/adt/functions/groups/zfg_titles';
const BINDING = '/sap/bc/adt/businessservices/bindings/zsb_api_o2';

const CASES: readonly IVersionCase[] = [
  {
    label: 'include',
    feedUrl: `${INCLUDE}/source/main/versions`,
    contentUri: `${INCLUDE}/source/main/versions/19700101071123/00027/content`,
    contentAccept: 'text/plain',
    rawText: undefined,
    contentBody: 'FORM get_information.\nENDFORM.',
    list: (c) => c.getInclude().getVersions({ includeName: 'ZINC_F01' }),
    listRead: (c) =>
      c
        .getInclude({ ...includeDocuments, versions: objectVersions })
        .getVersions({ includeName: 'ZINC_F01' }),
    content: (c, uri) => c.getInclude().getVersionSource(uri),
  },
  {
    // A class enhancement's include: the ENHO name padded with `=` to 30,
    // then `E`. Its `/source/main` is refused on premise; its feed answers.
    label: "a class enhancement's include",
    feedUrl: `${ENHANCEMENT_INCLUDE}/source/main/versions`,
    contentUri: `${ENHANCEMENT_INCLUDE}/source/main/versions/19700101071123/00000/content`,
    contentAccept: 'text/plain',
    rawText: undefined,
    contentBody: 'ENHANCEMENT 1 .\nENDENHANCEMENT.',
    list: (c) =>
      c.getInclude().getVersions({ includeName: ENHANCEMENT_INCLUDE_NAME }),
    listRead: (c) =>
      c
        .getInclude({ ...includeDocuments, versions: objectVersions })
        .getVersions({ includeName: ENHANCEMENT_INCLUDE_NAME }),
    content: (c, uri) => c.getInclude().getVersionSource(uri),
  },
  {
    label: 'function group',
    feedUrl: `${GROUP}/source/main/versions`,
    contentUri: `${GROUP}/source/main/versions/20250402175921/00024/content`,
    contentAccept: 'text/plain',
    rawText: undefined,
    contentBody: 'FUNCTION-POOL zfg_titles.',
    list: (c) =>
      c.getFunctionGroup().getVersions({ functionGroupName: 'ZFG_TITLES' }),
    listRead: (c) =>
      c
        .getFunctionGroup({
          ...functionGroupDocuments,
          versions: objectVersions,
        })
        .getVersions({ functionGroupName: 'ZFG_TITLES' }),
    content: (c, uri) => c.getFunctionGroup().getVersionSource(uri),
  },
  {
    label: 'service binding',
    feedUrl: `${BINDING}/versions`,
    contentUri: `${BINDING}/versions/20250402175921/00006/content`,
    contentAccept: 'application/json',
    rawText: true,
    contentBody: '{"formatVersion":"1","header":{},"services":[]}',
    list: (c) =>
      c.getServiceBinding().getVersions({ bindingName: 'ZSB_API_O2' }),
    listRead: (c) =>
      c
        .getServiceBinding({ ...serviceDocuments, versions: objectVersions })
        .getVersions({ bindingName: 'ZSB_API_O2' }),
    content: (c, uri) => c.getServiceBinding().getVersionSource(uri),
  },
];

/** A client over a connection that answers `body` and records every request. */
function clientAnswering(body: string): {
  client: AdtClientOnPrem;
  sent: IAbapRequestOptions[];
} {
  const connection = new CriticalSectionConnection(() => body);
  return { client: new AdtClientOnPrem(connection), sent: connection.sent };
}

for (const tc of CASES) {
  describe(`${tc.label} versions`, () => {
    const feed = feedOf('Version List', tc.contentUri, tc.contentAccept);

    it('getVersions GETs the feed with the Atom Accept and answers it as it came', async () => {
      const { client, sent } = clientAnswering(feed);
      const answer = await tc.list(client);
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'GET');
      assert.equal(sent[0]?.url, tc.feedUrl);
      assertEqual(sent[0]?.headers, FEED_ACCEPT);
      assert.equal(answer.ok && answer.getResult().value, feed);
    });

    it('objectVersions reads the feed into its entry', async () => {
      const { client } = clientAnswering(feed);
      const answer = await tc.listRead(client);
      assert.equal(answer.ok, true);
      const entries = answer.ok ? answer.getResult().value : [];
      assertLength(entries, 1);
      assert.equal(entries[0]?.versionId, '00000');
      assert.equal(entries[0]?.contentUri, tc.contentUri);
    });

    it("getVersionSource GETs the contentUri as given, with its content's Accept", async () => {
      const { client, sent } = clientAnswering(tc.contentBody);
      const answer = await tc.content(client, tc.contentUri);
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'GET');
      assert.equal(sent[0]?.url, tc.contentUri);
      assertEqual(sent[0]?.headers, { Accept: tc.contentAccept });
      // The binding's JSON is read as the text SAP sent, never parsed.
      assert.equal(sent[0]?.rawText, tc.rawText);
      assert.equal(answer.ok && answer.getResult().value, tc.contentBody);
    });
  });
}

/** A type whose versions are a list only: the feed, and no member for content. */
interface IVersionListCase {
  readonly label: string;
  readonly feedUrl: string;
  readonly contentUri: string;
  readonly list: (client: AdtClientOnPrem) => Promise<IAdtResponse<string>>;
  readonly listRead: (
    client: AdtClientOnPrem,
  ) => Promise<IAdtResponse<IObjectVersion[]>>;
  readonly handler: (client: AdtClientOnPrem) => object;
  /** The entry's content type as the system lists it (measured 2026-12-14). */
  readonly contentType: string;
}

const DOMAIN = '/sap/bc/adt/ddic/domains/zdo_test';
const DATA_ELEMENT = '/sap/bc/adt/ddic/dataelements/zde_test';

const LIST_CASES: readonly IVersionListCase[] = [
  {
    label: 'domain',
    feedUrl: `${DOMAIN}/versions`,
    contentUri: `${DOMAIN}/versions/20250402175921/00003/content`,
    list: (c) => c.getDomain().getVersions({ domainName: 'ZDO_TEST' }),
    listRead: (c) =>
      c
        .getDomain({ ...domainDocuments, versions: objectVersions })
        .getVersions({ domainName: 'ZDO_TEST' }),
    handler: (c) => c.getDomain(),
    contentType: 'application/vnd.sap.adt.domains.v2+xml',
  },
  {
    label: 'data element',
    feedUrl: `${DATA_ELEMENT}/versions`,
    contentUri: `${DATA_ELEMENT}/versions/20250402175921/00007/content`,
    list: (c) =>
      c.getDataElement().getVersions({ dataElementName: 'ZDE_TEST' }),
    listRead: (c) =>
      c
        .getDataElement({ ...dataElementDocuments, versions: objectVersions })
        .getVersions({ dataElementName: 'ZDE_TEST' }),
    handler: (c) => c.getDataElement(),
    contentType: 'application/vnd.sap.adt.dataelements.v2+xml',
  },
];

for (const tc of LIST_CASES) {
  describe(`${tc.label} version list`, () => {
    const feed = feedOf('Version List', tc.contentUri, tc.contentType);

    it('getVersions GETs the feed on the object with the Atom Accept and answers it as it came', async () => {
      const { client, sent } = clientAnswering(feed);
      const answer = await tc.list(client);
      assertLength(sent, 1);
      assert.equal(sent[0]?.method, 'GET');
      assert.equal(sent[0]?.url, tc.feedUrl);
      assertEqual(sent[0]?.headers, FEED_ACCEPT);
      assert.equal(answer.ok && answer.getResult().value, feed);
    });

    it('objectVersions reads the feed into its entry', async () => {
      const { client } = clientAnswering(feed);
      const answer = await tc.listRead(client);
      assert.equal(answer.ok, true);
      const entries = answer.ok ? answer.getResult().value : [];
      assertLength(entries, 1);
      assert.equal(entries[0]?.versionId, '00000');
      assert.equal(entries[0]?.contentUri, tc.contentUri);
    });

    it("has no getVersionSource: SAP refuses an entry's content", () => {
      const { client } = clientAnswering(feed);
      assert.equal('getVersionSource' in tc.handler(client), false);
    });
  });
}
