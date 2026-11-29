/**
 * The three helpers whose calls were typed through hand-narrowed interfaces
 * judge every answer: an `exc:exception` inside an HTTP 200 fails the lock
 * targets' leftover lookup and delete, and an ABAP Unit run's poll and result
 * fetch. Each member below honours the `analyse` it is passed, as the
 * library's members do. (The function-group route has its own cases in
 * functionGroupRoute.test.ts.)
 */

import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import { assertNotCalled, assertRejects } from '../../helpers/assertions';
import { mockFn } from '../../helpers/mockFn';
import { mockAdtHeaders } from '../../helpers/moduleMocks/adtHeaders';

// The modules the code under test must see replaced, before it loads.
mockAdtHeaders({
  integrationHeadersOf: () => ({
    accept: 'text/plain',
    contentType: 'text/plain',
  }),
});

import { ADT_NO_FAILURE } from '@mcp-abap-adt/interfaces-adt';
import { runToCompletion } from '../../helpers/abapUnitRun';
import {
  deleteDomain,
  removeLeftoverDataElement,
} from '../../helpers/lockTargets';

const EXCEPTION =
  '<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><type id="ExceptionResourceNoAccess"/><message lang="EN">No authorization</message></exc:exception>';
const RESULT =
  '<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit" xmlns:adtcore="http://www.sap.com/adt/core"><program><testClasses><testClass adtcore:name="LTC"><testMethods><testMethod adtcore:name="OK"/></testMethods></testClass></testClasses></program></aunit:runResult>';

const ok = (value: unknown = '') => ({
  ok: true,
  getResult: () => ({ value }),
});

/** A member answering `data` in a 200, honouring the analyse it is passed. */
function honouring(data: string, value: unknown = data) {
  return mockFn(async (...args: unknown[]) => {
    const options = args.find(
      (a) => a !== null && typeof a === 'object' && 'analyse' in a,
    ) as { analyse?: (v: unknown, w: unknown) => unknown } | undefined;
    const verdict = options?.analyse
      ? options.analyse(ADT_NO_FAILURE, { status: 200, data })
      : ADT_NO_FAILURE;
    return verdict === ADT_NO_FAILURE
      ? ok(value)
      : { ok: false, getError: () => verdict };
  });
}

describe('lock targets', () => {
  it('fail a leftover lookup answered with an exception document, deleting nothing', async () => {
    const del = mockFn(async () => ok());
    const client = {
      getDataElement: () => ({
        readMetadata: honouring(EXCEPTION),
        delete: del,
      }),
    };
    await assertRejects(
      removeLeftoverDataElement(
        client as never,
        {
          dataElementName: 'ZX',
        } as never,
      ),
      /look for leftover .*No authorization/,
    );
    assertNotCalled(del);
  });

  it('fail a delete answered with an exception document', async () => {
    const client = {
      getDomain: () => ({ delete: honouring(EXCEPTION, '') }),
    };
    await assertRejects(
      deleteDomain(client as never, { domainName: 'ZX' } as never),
      /No authorization/,
    );
  });
});

describe('runToCompletion', () => {
  const runner = (
    status: Mock<(...args: any[]) => any>,
    result: Mock<(...args: any[]) => any>,
  ) => ({
    run: mockFn(async () => ok('RUN1')),
    getStatus: status,
    getResult: result,
  });

  it('fails a poll answered with an exception document, though the result reads fine', async () => {
    await assertRejects(
      runToCompletion(
        runner(
          honouring(EXCEPTION, ''),
          mockFn(async () => ok(RESULT)),
        ) as never,
        'ZCL_X',
      ),
      /poll the run failed .*No authorization/,
    );
  });

  it('fails a result fetch answered with an exception document', async () => {
    await assertRejects(
      runToCompletion(
        runner(
          mockFn(async () => ok('')),
          honouring(EXCEPTION, RESULT),
        ) as never,
        'ZCL_X',
      ),
      /fetch the run result failed .*No authorization/,
    );
  });
});
