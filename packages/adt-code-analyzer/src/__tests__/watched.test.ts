/**
 * The live tests' watched connection: a 401, thrown or returned, stops every
 * request after it; the record is the run's own, passed in.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { endOf, handlerEndOf, handlerStarts, opensWith } from './helpers/live';
import { newRun, Watched } from './helpers/watched';

function inner(answer: () => Promise<IAdtWireResponse>): IAbapConnection {
  return {
    connect: async () => {},
    getBaseUrl: async () => '',
    getSessionId: () => null,
    setSessionType: () => {},
    makeAdtRequest: answer,
  };
}
const wire = (status: number, data = ''): IAdtWireResponse => ({
  status,
  statusText: '',
  headers: {},
  data,
});

describe('Watched', () => {
  it('a returned 401 stops every request after it', async () => {
    const run = newRun();
    const watched = new Watched(
      inner(async () => wire(401)),
      run,
    );
    await watched.makeAdtRequest({ url: '/x', method: 'GET', timeout: 0 });
    assert.equal(run.refused, true);
    await assert.rejects(
      () => watched.makeAdtRequest({ url: '/y', method: 'GET', timeout: 0 }),
      /refused 401/,
    );
  });
  it('a thrown 401 stops every request after it', async () => {
    const run = newRun();
    const watched = new Watched(
      inner(async () => {
        throw Object.assign(new Error('401'), { response: wire(401) });
      }),
      run,
    );
    await assert.rejects(() =>
      watched.makeAdtRequest({ url: '/x', method: 'GET', timeout: 0 }),
    );
    assert.equal(run.refused, true);
  });
  it('a 401 inside an envelope’s answer stops the run too', async () => {
    const run = newRun();
    const envelope =
      '--b\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 401 Unauthorized\r\n\r\n\r\n--b--\r\n';
    const watched = new Watched(
      inner(async () => wire(202, envelope)),
      run,
    );
    await watched.makeAdtRequest({
      url: '/sap/bc/adt/communication/batch',
      method: 'POST',
      timeout: 0,
    });
    assert.equal(run.refused, true);
  });
  it('two runs keep their own record', async () => {
    const one = newRun();
    const two = newRun();
    await new Watched(
      inner(async () => wire(200)),
      one,
    ).makeAdtRequest({ url: '/a', method: 'GET', timeout: 0 });
    assert.equal(one.kept.length, 1);
    assert.equal(two.kept.length, 0);
  });
});

describe('endOf', () => {
  const text = [
    'FORM f.',
    '  " ENDFORM in a comment',
    '* ENDFORM. a comment line',
    '  WRITE x.',
    'ENDFORM.',
    'FORM g.',
    'ENDFORM.',
  ].join('\n');
  it('the first terminator line after the start, comments aside', () => {
    assert.equal(endOf(text, 1, 'ENDFORM'), 5);
    assert.equal(endOf(text, 6, 'ENDFORM'), 7);
    assert.equal(endOf(text, 1, 'ENDMETHOD'), undefined);
  });
});

describe('handlerEndOf', () => {
  const text = [
    'START-OF-SELECTION.',
    '  WRITE a.',
    '  " a comment',
    '',
    '* a comment line',
    'END-OF-SELECTION.',
    '  WRITE b.',
    'FORM f.',
    'ENDFORM.',
    'AT SELECTION-SCREEN OUTPUT.',
    '  WRITE c.',
  ].join('\n');
  it('the last code line before the next handler, FORM, MODULE or CLASS … IMPLEMENTATION', () => {
    assert.equal(handlerEndOf(text, 1), 2);
    assert.equal(handlerEndOf(text, 6), 7);
    assert.equal(handlerEndOf(text, 10), 11);
  });
});

describe('exact statement tokens (second review of #343)', () => {
  it('a terminator only as its own token', () => {
    const text = ['FORM f.', 'ENDFORMX = 1.', 'ENDFORM.'].join('\n');
    assert.equal(endOf(text, 1, 'ENDFORM'), 3);
  });
  it('an opener by its exact tokens: FORM a is not FORM ab', () => {
    assert.equal(opensWith('FORM ab USING x.', 'FORM A'), false);
    assert.equal(opensWith('form a using x.', 'FORM A'), true);
    assert.equal(opensWith('FORM a.', 'FORM A'), true);
    assert.equal(
      opensWith('CLASS lcl DEFINITION FINAL.', 'CLASS LCL DEFINITION'),
      true,
    );
    assert.equal(
      opensWith('CLASS lcl2 DEFINITION.', 'CLASS LCL DEFINITION'),
      false,
    );
  });
  it('the handler statements of an event, in order', () => {
    const text = [
      'START-OF-SELECTION.',
      '  WRITE a.',
      'END-OF-SELECTION.',
      '* START-OF-SELECTION.',
      'START-OF-SELECTION. " again',
      'START-OF-SELECTIONX.',
    ].join('\n');
    assert.deepEqual(handlerStarts(text, 'START-OF-SELECTION'), [1, 5]);
    assert.deepEqual(handlerStarts(text, 'END-OF-SELECTION'), [3]);
  });
});

describe('the oracle on any ABAP whitespace, by tokens (third review of #343)', () => {
  it('tab-separated tokens read as space-separated ones', () => {
    assert.equal(opensWith('FORM\ta\tUSING x.', 'FORM A'), true);
    assert.deepEqual(
      handlerStarts('AT\tUSER-COMMAND.\n  WRITE a.', 'AT USER-COMMAND'),
      [1],
    );
  });
  it('START-OF-SELECTIONX = 1. ends no handler', () => {
    const text = [
      'START-OF-SELECTION.',
      '  START-OF-SELECTIONX = 1.',
      '  WRITE a.',
      'FORMULA = 2.',
      'END-OF-SELECTION.',
    ].join('\n');
    assert.equal(handlerEndOf(text, 1), 4);
    assert.equal(
      handlerEndOf('START-OF-SELECTION.\n  WRITE a.\nAT PF13.\n  WRITE b.', 1),
      2,
    );
    assert.equal(
      handlerEndOf('START-OF-SELECTION.\n  AT PFX = 1.\nAT\tPF13.', 1),
      2,
    );
  });
});
