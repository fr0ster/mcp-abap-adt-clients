/**
 * The definition readings and the discovery's templates, against the answers
 * recorded on ABAP cloud and on premise (2026-11-28, fr0ster/mcp-abap-adt#404)
 * and the recorded discoveries of the three releases.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import {
  any,
  assertCompare,
  assertEqual,
  objectContaining,
} from '../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../adt-clients/src/__tests__/helpers/eachTitle';
import { bluesMetadata, jsonDocument } from '../results/definitions';
import { utilDiscoveryTemplates } from '../results/utils';
import { stepTagged } from './corpus';

const wire = (data: string, status = 200): IAdtWireResponse =>
  ({ status, statusText: 'OK', headers: {}, data }) as IAdtWireResponse;

const TYPES = [
  ['application-log', 'APLO/TYP'],
  ['application-job-catalog', 'SAJC'],
  ['application-job-template', 'SAJT'],
] as const;
const RELEASES = ['abap-cloud', 's4-2025'] as const;

describe('jsonDocument on the recorded sources', () => {
  each(
    it,
    TYPES.flatMap(([type]) => RELEASES.map((release) => [type, release])),
  )('%s on %s: an object with formatVersion and header', (type, release) => {
    const source = jsonDocument(
      stepTagged(`read-${type}-definition-${release}`, 'source'),
    );
    assertEqual(
      source,
      objectContaining({
        formatVersion: '1',
        header: any(Object),
      }),
    );
  });

  it('carries what each type defines', () => {
    assertEqual(
      jsonDocument(
        stepTagged('read-application-log-definition-abap-cloud', 'source'),
      ),
      objectContaining({ subobjects: any(Array) }),
    );
    assertEqual(
      jsonDocument(
        stepTagged(
          'read-application-job-catalog-definition-abap-cloud',
          'source',
        ),
      ),
      objectContaining({
        generalInformation: objectContaining({
          className: any(String),
        }),
      }),
    );
    assertEqual(
      jsonDocument(
        stepTagged(
          'read-application-job-template-definition-abap-cloud',
          'source',
        ),
      ),
      objectContaining({
        generalInformation: objectContaining({
          catalogName: any(String),
        }),
      }),
    );
  });

  it('answers undefined for a body that does not parse', () => {
    assert.equal(jsonDocument(wire('{"formatVersion":')), undefined);
    assert.equal(jsonDocument(wire('')), undefined);
  });
});

describe('bluesMetadata on the recorded object documents', () => {
  each(
    it,
    TYPES.flatMap(([type, code]) =>
      RELEASES.map((release) => [type, code, release]),
    ),
  )('%s (%s) on %s: its name, type and package', (type, code, release) => {
    const read = bluesMetadata(
      stepTagged(`read-${type}-definition-${release}`, 'object'),
    );
    assert.equal(read?.type, code);
    assertEqual(read?.name, any(String));
    assertEqual(read?.packageName, any(String));
    assert.equal(read?.responsible, 'SAPUSER01');
    assertCompare(read?.links.length, '>', 0);
    // Every link has a rel and an href; a type is optional (the SAJC and
    // SAJT "Historic versions" link carries none).
    for (const link of read?.links ?? []) {
      assertEqual(link.rel, any(String));
      assertEqual(link.href, any(String));
    }
  });

  it('the APLO document on cloud carries no changedAt: it reads absent', () => {
    const read = bluesMetadata(
      stepTagged('read-application-log-definition-abap-cloud', 'object'),
    );
    assert.equal(read?.changedAt, undefined);
    assertEqual(read?.createdAt, any(String));
  });

  it('a document without changedAt and packageRef reads them absent', () => {
    const read = bluesMetadata(
      wire(
        '<blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="N" adtcore:type="SAJC"/>',
      ),
    );
    assertEqual(read, {
      name: 'N',
      type: 'SAJC',
      description: undefined,
      language: undefined,
      masterLanguage: undefined,
      masterSystem: undefined,
      abapLanguageVersion: undefined,
      version: undefined,
      createdAt: undefined,
      changedAt: undefined,
      createdBy: undefined,
      changedBy: undefined,
      responsible: undefined,
      packageName: undefined,
      packageDescription: undefined,
      links: [],
    });
  });

  it('answers undefined for another root, an exception or no XML', () => {
    assert.equal(
      bluesMetadata(
        stepTagged('refusal-application-job-catalog-absent-s4-2025', 'object'),
      ),
      undefined,
    );
    assert.equal(bluesMetadata(wire('<other/>')), undefined);
    assert.equal(bluesMetadata(wire('{}')), undefined);
  });
});

describe('utilDiscoveryTemplates on the recorded discoveries', () => {
  const DOCU = '/sap/bc/adt/docu/abap/langu';
  const of = (release: string) =>
    utilDiscoveryTemplates(
      stepTagged(`system-description-${release}`, 'discovery'),
    );

  it('s4-2025 and abap-cloud announce the query and the position templates', () => {
    for (const release of ['s4-2025', 'abap-cloud']) {
      assertEqual([...(of(release)?.get(DOCU) ?? [])].sort(), [
        'format',
        'language',
        'query',
        'uri',
        'version',
      ]);
    }
  });

  it('basis-740 announces the position template alone', () => {
    assertEqual([...(of('basis-740')?.get(DOCU) ?? [])].sort(), [
      'format',
      'language',
      'uri',
    ]);
  });

  it('lists the definition collections on the two modern releases, not on 7.40', () => {
    for (const collection of [
      '/sap/bc/adt/applicationlog/objects',
      '/sap/bc/adt/applicationjob/catalogs',
      '/sap/bc/adt/applicationjob/templates',
    ]) {
      assert.equal(of('s4-2025')?.has(collection), true);
      assert.equal(of('abap-cloud')?.has(collection), true);
      assert.equal(of('basis-740')?.has(collection), false);
    }
  });

  it('answers undefined for a malformed answer or no service document', () => {
    assert.equal(utilDiscoveryTemplates(wire('<app:service')), undefined);
    assert.equal(utilDiscoveryTemplates(wire('<other/>')), undefined);
    assert.equal(utilDiscoveryTemplates(wire('')), undefined);
  });
});
