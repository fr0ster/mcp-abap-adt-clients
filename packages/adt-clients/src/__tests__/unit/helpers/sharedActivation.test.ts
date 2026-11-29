/**
 * `activateSharedGroup` reads every answer of the group run — the start, each
 * status poll and the results — and fails on a refused or throwing one, with
 * what SAP said. A refused poll is not an empty status to retry past.
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  assertCalledTimes,
  assertMatchObject,
  assertRejects,
  stringMatching,
} from '../../helpers/assertions';
import {
  implement,
  mockFn,
  rejects,
  resetMock,
  resolves,
  resolvesOnce,
} from '../../helpers/mockFn';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';
import { mockAdtUtils } from '../../helpers/moduleMocks/adtUtils';

// The modules the code under test must see replaced, before it loads.
mockAdtUtils({
  AdtUtils: mockFn(() => utils),
});
mockAdtHeaders({
  integrationHeadersOf: () => ({
    accept: 'text/plain',
    contentType: 'text/plain',
  }),
});

const utils = {
  activateObjectsGroup: mockFn(),
  getActivationRun: mockFn(),
  getActivationResults: mockFn(),
};

import {
  activateSharedGroup,
  analyseActivationExecuted,
  type ISharedGroupMember,
} from '../../helpers/sharedActivation';

const ok = (value: unknown) => ({ ok: true, getResult: () => ({ value }) });
const refused = (message: string) => ({
  ok: false,
  getError: () => ({ origin: 'refusal', message }),
});

const logger = { debug() {}, info() {}, warn() {}, error() {} };
const members: ISharedGroupMember[] = [{ type: 'DDLS/DF', name: 'ZAC_TF' }];
const started = ok({ headers: { location: '/activation/runs/RUN1' } });
const finished = ok('<run status="finished"/>');
const executed = ok('<results activationExecuted="true"/>');

beforeEach(() => {
  resolves(resetMock(utils.activateObjectsGroup), started);
  resolves(resetMock(utils.getActivationRun), finished);
  resolves(resetMock(utils.getActivationResults), executed);
});

describe('activateSharedGroup', () => {
  it('passes a run that started, finished and executed', async () => {
    assert.equal(
      await activateSharedGroup({} as never, members, logger),
      undefined,
    );
  });

  it('fails at a refused status poll, even when a later poll would succeed', async () => {
    resolves(
      resolvesOnce(resetMock(utils.getActivationRun), refused('run unknown')),
      finished,
    );
    await assertRejects(
      activateSharedGroup({} as never, members, logger),
      /poll group activation run RUN1 .*run unknown/,
    );
    assertCalledTimes(utils.getActivationRun, 1);
  });

  it('fails at a status poll that throws', async () => {
    rejects(resetMock(utils.getActivationRun), new Error('EPIPE'));
    await assertRejects(
      activateSharedGroup({} as never, members, logger),
      'EPIPE',
    );
  });

  it('fails at refused results, with what SAP said', async () => {
    resolves(resetMock(utils.getActivationResults), refused('results gone'));
    await assertRejects(
      activateSharedGroup({} as never, members, logger),
      /group activation of .* \(run RUN1\) failed .*results gone/,
    );
  });
});

describe('activateSharedGroup passes the strategy to the results call', () => {
  it('fails on activationExecuted="false" with no messages, judged by the call', async () => {
    const { ADT_NO_FAILURE } = require('@mcp-abap-adt/interfaces-adt');
    const data =
      '<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties activationExecuted="false"/></chkl:messages>';
    implement(
      resetMock(utils.getActivationResults),
      async (
        _id: string,
        options?: { analyse?: (v: unknown, w: unknown) => unknown },
      ) => {
        const verdict = options?.analyse
          ? options.analyse(ADT_NO_FAILURE, { status: 200, data })
          : ADT_NO_FAILURE;
        return verdict === ADT_NO_FAILURE
          ? ok(data)
          : { ok: false, getError: () => verdict };
      },
    );
    await assertRejects(
      activateSharedGroup({} as never, members, logger),
      /not executed/,
    );
  });
});

describe('analyseActivationExecuted, composed through judged()', () => {
  const { ADT_NO_FAILURE } = require('@mcp-abap-adt/interfaces-adt');
  const { judged } = require('../../helpers/judged');
  const strategy = judged(analyseActivationExecuted);
  const verdictOn = (data: string) =>
    strategy(ADT_NO_FAILURE, {
      status: 200,
      statusText: 'OK',
      headers: {},
      data,
    });
  const results = (properties: string, msg = '') =>
    `<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist"><chkl:properties ${properties}/>${msg}</chkl:messages>`;

  it('accepts an executed activation with only warnings', () => {
    assert.equal(
      verdictOn(
        results(
          'activationExecuted="true"',
          '<msg type="W"><shortText><txt>w</txt></shortText></msg>',
        ),
      ),
      ADT_NO_FAILURE,
    );
  });

  it('refuses activationExecuted="false" with no messages, as analyseActivation does without the inactive list', () => {
    const { analyseActivation } = require('@mcp-abap-adt/adt-strategies');
    const data = results('activationExecuted="false"');
    assert.notEqual(
      analyseActivation(ADT_NO_FAILURE, { status: 200, data }),
      ADT_NO_FAILURE,
    );
    assertMatchObject(verdictOn(data), {
      origin: 'refusal',
      message: stringMatching(/not executed/),
    });
  });

  it('hands the activation facts to the judges it composes', () => {
    const { analyseActivation } = require('@mcp-abap-adt/adt-strategies');
    const composed = judged(analyseActivation);
    const silent = results('activationExecuted="false"');
    const emptyList = {
      status: 200,
      statusText: 'OK',
      headers: {},
      data: '<ioc:inactiveObjects xmlns:ioc="http://www.sap.com/abapxml/inactiveCtsObjects"/>',
    };
    assert.equal(
      composed(
        ADT_NO_FAILURE,
        { status: 200, statusText: 'OK', headers: {}, data: silent },
        {
          activation: {
            named: ['/sap/bc/adt/oo/classes/zcl_x'],
            inactiveObjects: emptyList,
          },
        },
      ),
      ADT_NO_FAILURE,
    );
  });

  it('refuses an error message with an empty text element', () => {
    assertMatchObject(
      verdictOn(
        results('activationExecuted="true"', '<msg type="E"><txt/></msg>'),
      ),
      { message: '(no text)' },
    );
  });

  it('refuses a namespaced error message, naming its text', () => {
    assertMatchObject(
      verdictOn(
        results(
          'activationExecuted="true"',
          '<chkl:msg type="E"><chkl:shortText><chkl:txt>Field X unknown</chkl:txt></chkl:shortText></chkl:msg>',
        ),
      ),
      { message: 'Field X unknown' },
    );
  });

  it('refuses an exception document inside a 200', () => {
    assertMatchObject(
      verdictOn(
        '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceNoAccess"/><message lang="EN">No authorization</message></exc:exception>',
      ),
      { origin: 'refusal', message: 'No authorization' },
    );
  });

  it('leaves a failure the transport already found as it is', () => {
    const failure = { origin: 'refusal', message: 'HTTP 500' };
    assert.equal(
      analyseActivationExecuted(failure as never, undefined),
      failure,
    );
  });
});
