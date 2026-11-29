import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type {
  IAdtEnhancementHost,
  IAdtIncludeEnhancementHost,
  IAnalyse,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../clients/AdtClient';
import {
  anything,
  assertCalledTimes,
  assertCalledWith,
  assertContains,
  assertNotCalled,
  objectContaining,
} from '../../helpers/assertions';
import { callsOf, mockFn, rejectsOnce } from '../../helpers/mockFn';
import { sourceDirOf } from '../../helpers/packagePaths';

const hosts = [
  ['getClass', 'className', '/sap/bc/adt/oo/classes'],
  ['getProgram', 'programName', '/sap/bc/adt/programs/programs'],
  ['getFunctionGroup', 'functionGroupName', '/sap/bc/adt/functions/groups'],
  ['getInclude', 'includeName', '/sap/bc/adt/programs/includes'],
] as const;

// Verbatim responses from an on-premise system recorded on 2026-10-15; keep whitespace and base64 intact.
const recorded = (name: string) =>
  readFileSync(
    join(sourceDirOf(__dirname), '../../fixtures/enhancementHosts', name),
    'utf8',
  );
const elements = recorded('elements-empty-class-200.xml');
const options = recorded('options-zok_req_rep_test-200.xml');
const elementsContentType =
  'application/vnd.sap.adt.enhancements.v3+xml; charset=utf-8';
const optionsContentType =
  'application/vnd.sap.adt.enhancementoptions.v2+xml; charset=utf-8';

function fixture(data = elements, contentType = elementsContentType) {
  const makeAdtRequest = mockFn(async () => ({
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': contentType },
    data,
  }));
  const setSessionType = mockFn();
  const connection = {
    makeAdtRequest,
    setSessionType,
  } as unknown as IAbapConnection;
  return { client: new AdtClient(connection), makeAdtRequest, setSessionType };
}

for (const [factory, nameKey, base] of hosts) {
  describe(factory, () => {
    for (const [name, encoded] of [
      ['ZHOST', 'zhost'],
      ['/ABC/ZCL_X', '%2Fabc%2Fzcl_x'],
    ]) {
      for (const [member, suffix, accept] of [
        [
          'readEnhancementElements',
          '/source/main/enhancements/elements',
          'application/vnd.sap.adt.enhancements.v3+xml',
        ],
        [
          'readEnhancementOptions',
          '/enhancements/options',
          'application/vnd.sap.adt.enhancementoptions.v2+xml',
        ],
      ] as const) {
        it(`${member}: ${name} is one stateless GET with the document strategy`, async () => {
          const body =
            member === 'readEnhancementElements' ? elements : options;
          const contentType =
            member === 'readEnhancementElements'
              ? elementsContentType
              : optionsContentType;
          const { client, makeAdtRequest, setSessionType } = fixture(
            body,
            contentType,
          );
          const answer = await (
            client[factory] as () => IAdtEnhancementHost<
              Record<string, string>,
              string,
              string,
              never
            >
          )()[member]({ [nameKey]: name });
          assert.equal(answer.ok, true);
          if (answer.ok) {
            assert.equal(answer.getResult().value, body);
          }
          assertCalledTimes(makeAdtRequest, 1);
          assertCalledWith(
            makeAdtRequest,
            objectContaining({
              url: `${base}/${encoded}${suffix}`,
              method: 'GET',
              headers: { Accept: accept },
            }),
          );
          assertNotCalled(setSessionType);
        });
      }
    }
    if (factory === 'getInclude') {
      for (const [member, suffix] of [
        ['readEnhancementElements', '/source/main/enhancements/elements'],
        ['readEnhancementOptions', '/enhancements/options'],
      ] as const) {
        for (const context of [undefined, 'SAPLSVIM', '/ABC/ZMAIN']) {
          it(`${member}: include context ${context ?? 'omitted'} is a main-program name`, async () => {
            const { client, makeAdtRequest } = fixture();
            const host: IAdtIncludeEnhancementHost<
              { includeName?: string },
              string,
              string,
              'includeName'
            > = client.getInclude();
            await host[member]({ includeName: 'ZHOST' }, { context });
            const query =
              context === undefined
                ? ''
                : context === 'SAPLSVIM'
                  ? '?context=%2Fsap%2Fbc%2Fadt%2Fprograms%2Fprograms%2Fsaplsvim'
                  : '?context=%2Fsap%2Fbc%2Fadt%2Fprograms%2Fprograms%2F%252Fabc%252Fzmain';
            assertCalledWith(
              makeAdtRequest,
              objectContaining({
                url: `${base}/zhost${suffix}${query}`,
              }),
            );
          });
        }
      }
    }
  });
}

describe('recorded enhancement-host answers', () => {
  it('preserves SAPMV45A implementations and their base64 sources byte for byte', async () => {
    const body = recorded('elements-sapmv45a-200.xml');
    const { client } = fixture(body);
    const answer = await client.getProgram().readEnhancementElements({
      programName: 'SAPMV45A',
    });
    assert.equal(answer.ok, true);
    if (!answer.ok) throw new Error('expected the recorded document');
    assert.equal(answer.getResult().value, body);
  });

  for (const withAnalyse of [true, false]) {
    it(`answers the recorded 400 as a failure ${withAnalyse ? 'with' : 'without'} analyse`, async () => {
      const body = recorded('elements-missing-class-400.xml');
      const response = {
        status: 400,
        statusText: 'Bad Request',
        headers: { 'content-type': 'application/xml' },
        data: body,
      };
      const { client, makeAdtRequest, setSessionType } = fixture();
      rejectsOnce(
        makeAdtRequest,
        Object.assign(new Error('Request failed with status code 400'), {
          response,
        }),
      );
      const analyse = mockFn<
        (...args: Parameters<IAnalyse>) => ReturnType<IAnalyse>
      >((failure) => failure);
      const answer = await client
        .getClass()
        .readEnhancementElements(
          { className: 'ZCL_DOES_NOT_EXIST_X' },
          withAnalyse ? { analyse } : undefined,
        );
      assert.equal(answer.ok, false);
      if (answer.ok) throw new Error('expected the recorded refusal');
      assert.equal(answer.getError().response, response);
      assert.equal(answer.getError().response?.data, body);
      assertContains(body, '<type id="EnhancementError"/>');
      assertContains(body, '<entry key="T100KEY-ID">SEEF_BASE</entry>');
      assertContains(body, '<entry key="T100KEY-NO">104</entry>');
      if (withAnalyse) {
        assertCalledTimes(analyse, 1);
        assertCalledWith(analyse, anything(), response);
        assert.equal(callsOf(analyse)[0][1], response);
      } else {
        assertNotCalled(analyse);
      }
      assertCalledTimes(makeAdtRequest, 1);
      assertCalledWith(
        makeAdtRequest,
        objectContaining({
          url: '/sap/bc/adt/oo/classes/zcl_does_not_exist_x/source/main/enhancements/elements',
          method: 'GET',
          headers: { Accept: 'application/vnd.sap.adt.enhancements.v3+xml' },
        }),
      );
      assertNotCalled(setSessionType);
    });
  }
});
