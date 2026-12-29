/**
 * Each builder against the exact address it must produce. The expectations are
 * written out, not computed from the registry — a test that took them from the
 * registry would compare it with itself.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APPLICATION_JOB_CATALOG,
  APPLICATION_JOB_TEMPLATE,
  APPLICATION_LOG,
  CLASS,
  CLASS_INCLUDE,
  ENHANCEMENT,
  FEATURE_TOGGLE,
  FUNCTION_GROUP,
  FUNCTION_INCLUDE,
  FUNCTION_MODULE,
  KEYWORD_DOCUMENTATION,
  PACKAGE,
  PROGRAM,
  PROGRAM_INCLUDE,
  RECORDS,
  SERVICE_BINDING,
  seg,
  sourceUri,
  TRANSPORT_REQUEST,
  transportUri,
  versionsUri,
} from '../../../endpoints/objects';
import { assertEqual } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';

describe('seg', () => {
  it('lowercases and percent-encodes', () => {
    assert.equal(seg('ZCL_X'), 'zcl_x');
  });
  it('encodes a namespace, never a raw slash', () => {
    // encodeURIComponent's own uppercase hex; RFC 3986 makes %2F and %2f
    // equivalent, and Task 3 reads a namespaced object to confirm ADT agrees.
    assert.equal(seg('/ABC/ZCL_X'), '%2Fabc%2Fzcl_x');
  });
  it('encodes $ in local packages', () => {
    assert.equal(seg('$TMP'), '%24tmp');
  });
});

describe('records', () => {
  it('program', () => {
    assert.equal(PROGRAM.collection, '/sap/bc/adt/programs/programs');
    assert.equal(PROGRAM.validation, '/sap/bc/adt/programs/validation');
    assert.equal(PROGRAM.uri('ZREP'), '/sap/bc/adt/programs/programs/zrep');
  });
  it('program include', () => {
    assert.equal(PROGRAM_INCLUDE.collection, '/sap/bc/adt/programs/includes');
    assert.equal(PROGRAM_INCLUDE.validation, '/sap/bc/adt/includes/validation');
    assert.equal(
      PROGRAM_INCLUDE.uri('ZREP_TOP'),
      '/sap/bc/adt/programs/includes/zrep_top',
    );
  });
  it('function include needs its group', () => {
    assert.equal(
      FUNCTION_INCLUDE.uri('ZFG', 'LZFGTOP'),
      '/sap/bc/adt/functions/groups/zfg/includes/lzfgtop',
    );
  });
  it('function module needs its group', () => {
    assert.equal(
      FUNCTION_MODULE.collection('ZFG'),
      '/sap/bc/adt/functions/groups/zfg/fmodules',
    );
    assert.equal(
      FUNCTION_MODULE.uri('ZFG', 'Z_FM'),
      '/sap/bc/adt/functions/groups/zfg/fmodules/z_fm',
    );
    assert.equal(
      FUNCTION_MODULE.validation,
      '/sap/bc/adt/functions/validation',
    );
    assert.equal(FUNCTION_GROUP.validation, '/sap/bc/adt/functions/validation');
  });
  it('class include needs its class and kind', () => {
    assert.equal(
      CLASS_INCLUDE.uri('ZCL_X', 'testclasses'),
      '/sap/bc/adt/oo/classes/zcl_x/includes/testclasses',
    );
    assert.equal(CLASS.validation, '/sap/bc/adt/oo/validation/objectname');
  });
  it('package', () => {
    assert.equal(PACKAGE.uri('$TMP'), '/sap/bc/adt/packages/%24tmp');
  });
  // Measured on premise (2026-11-28): the namespaced names' %2f addresses
  // answered 200 (fr0ster/mcp-abap-adt#404).
  it('application log, job catalog and job template definitions', () => {
    // The name as given, case kept: only encoded.
    assert.equal(
      APPLICATION_LOG.uri('/ABC/MyLog'),
      '/sap/bc/adt/applicationlog/objects/%2FABC%2FMyLog',
    );
    assert.equal(
      APPLICATION_LOG.validation,
      '/sap/bc/adt/applicationlog/objects/validation',
    );
    assert.equal(
      APPLICATION_JOB_CATALOG.uri('Z_Cat'),
      '/sap/bc/adt/applicationjob/catalogs/Z_Cat',
    );
    assert.equal(
      APPLICATION_JOB_TEMPLATE.uri('Z T'),
      '/sap/bc/adt/applicationjob/templates/Z%20T',
    );
    assert.equal(
      KEYWORD_DOCUMENTATION.collection,
      '/sap/bc/adt/docu/abap/langu',
    );
  });
  it('enhancement takes its subtype as a segment', () => {
    assert.equal(
      ENHANCEMENT.uri('enhoxhb', 'ZENH'),
      '/sap/bc/adt/enhancements/enhoxhb/zenh',
    );
  });
  it('service binding and its jobs', () => {
    assert.equal(SERVICE_BINDING.root, '/sap/bc/adt/businessservices');
    assert.equal(
      SERVICE_BINDING.release,
      '/sap/bc/adt/businessservices/release',
    );
    assert.equal(
      SERVICE_BINDING.uri('ZUI_B'),
      '/sap/bc/adt/businessservices/bindings/zui_b',
    );
    assert.equal(
      SERVICE_BINDING.publishJobs('odatav2'),
      '/sap/bc/adt/businessservices/odatav2/publishjobs',
    );
    assert.equal(
      SERVICE_BINDING.unpublishJobs('odatav4'),
      '/sap/bc/adt/businessservices/odatav4/unpublishjobs',
    );
    // As given: one caller uppercases a binding name, the other passes an
    // object name through, and neither case was measured, so the builder
    // changes neither.
    assert.equal(
      SERVICE_BINDING.odataService('odatav2', 'zui_svc'),
      '/sap/bc/adt/businessservices/odatav2/zui_svc',
    );
    assert.equal(
      SERVICE_BINDING.odataService('odatav4', 'ZUI_SVC'),
      '/sap/bc/adt/businessservices/odatav4/ZUI_SVC',
    );
  });
  it('feature toggle tails', () => {
    assert.equal(
      FEATURE_TOGGLE.check('ZFT'),
      '/sap/bc/adt/sfw/featuretoggles/zft/check',
    );
    assert.equal(
      FEATURE_TOGGLE.states('ZFT'),
      '/sap/bc/adt/sfw/featuretoggles/zft/states',
    );
    assert.equal(
      FEATURE_TOGGLE.toggle('ZFT'),
      '/sap/bc/adt/sfw/featuretoggles/zft/toggle',
    );
  });
  it('a transport request number keeps its case', () => {
    // The request number as given answers 200, lowercased 404, on an
    // on-premise and a cloud system alike (2026-10-01).
    assert.equal(
      TRANSPORT_REQUEST.uri('DEVK900001'),
      '/sap/bc/adt/cts/transportrequests/DEVK900001',
    );
  });
  it('a task has its sort-and-compress and move-objects addresses', () => {
    assert.equal(
      TRANSPORT_REQUEST.sortAndCompress('DEVK900001'),
      '/sap/bc/adt/cts/transportrequests/DEVK900001/sortandcompress',
    );
    assert.equal(
      TRANSPORT_REQUEST.moveObjects('DEVK900001'),
      '/sap/bc/adt/cts/transportrequests/DEVK900001/moveobjects',
    );
  });
  it('transport request has its collection address', () => {
    assert.equal(
      TRANSPORT_REQUEST.collection,
      '/sap/bc/adt/cts/transportrequests',
    );
  });
  it('tails are functions of an address', () => {
    const p = PROGRAM.uri('ZREP');
    assert.equal(
      sourceUri(p),
      '/sap/bc/adt/programs/programs/zrep/source/main',
    );
    assert.equal(
      versionsUri(sourceUri(p)),
      '/sap/bc/adt/programs/programs/zrep/source/main/versions',
    );
    assert.equal(
      transportUri(p),
      '/sap/bc/adt/programs/programs/zrep/transport',
    );
  });
  it('every record is listed in RECORDS', () => {
    assertEqual(
      Object.keys(RECORDS).sort(),
      [
        'ACCESS_CONTROL',
        'ADOBE_FORM',
        'APPLICATION_JOB_CATALOG',
        'APPLICATION_JOB_TEMPLATE',
        'APPLICATION_LOG',
        'AUTHORIZATION_FIELD',
        'BEHAVIOR_DEFINITION',
        'CHECK_VARIANT',
        'CLASS',
        'CLASS_INCLUDE',
        'DATA_ELEMENT',
        'DDIC_VIEW',
        'DDL_SOURCE',
        'DOMAIN',
        'ENHANCEMENT',
        'FEATURE_TOGGLE',
        'FUNCTION_GROUP',
        'FUNCTION_INCLUDE',
        'FUNCTION_MODULE',
        'INTERFACE',
        'KEYWORD_DOCUMENTATION',
        'MESSAGE_CLASS',
        'METADATA_EXTENSION',
        'PACKAGE',
        'PROGRAM',
        'PROGRAM_INCLUDE',
        'SCALAR_FUNCTION',
        'SCALAR_FUNCTION_IMPLEMENTATION',
        'SERVICE_BINDING',
        'SERVICE_DEFINITION',
        'STRUCTURE',
        'TABLE',
        'TABLE_SETTINGS',
        'TABLE_TYPE',
        'TEXT_ELEMENTS',
        'TRANSFORMATION',
        'TYPE_GROUP',
        'TRANSPORT_REQUEST',
      ].sort(),
    );
  });
});

// Host subresources use the same single name encoding as their object URI.
each(describe, [
  [CLASS, '/sap/bc/adt/oo/classes'],
  [PROGRAM, '/sap/bc/adt/programs/programs'],
  [FUNCTION_GROUP, '/sap/bc/adt/functions/groups'],
  [PROGRAM_INCLUDE, '/sap/bc/adt/programs/includes'],
])('enhancement host addresses', (record, base) => {
  it('builds both subresources with a namespaced name encoded once', () => {
    assert.equal(
      record.enhancementElements('/ABC/ZCL_X'),
      `${base}/%2Fabc%2Fzcl_x/source/main/enhancements/elements`,
    );
    assert.equal(
      record.enhancementOptions('/ABC/ZCL_X'),
      `${base}/%2Fabc%2Fzcl_x/enhancements/options`,
    );
  });
});
