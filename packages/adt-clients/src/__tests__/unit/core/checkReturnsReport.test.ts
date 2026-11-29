import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { checkAccessControl } from '../../../core/accessControl/check';
import { checkClass } from '../../../core/class/check';
import { checkDdl } from '../../../core/ddl/check';
import { checkFunctionModule } from '../../../core/functionModule/check';
import { headersFor } from '../../helpers/adtHeaders';
import { assertContains, assertLength } from '../../helpers/assertions';

const report = (inner: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">
  ${inner}
</chkrun:checkRunReports>`;

/** A syntax error found. The check itself worked. */
const withError = report(`
  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:status="processed"
    chkrun:statusText="checked">
    <chkrun:checkMessageList>
      <chkrun:checkMessage chkrun:type="E" chkrun:shortText="Field FOO unknown"/>
    </chkrun:checkMessageList>
  </chkrun:checkReport>`);

/** The server declining to run the check at all. Still an answer. */
const notProcessed = report(`
  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:status="notProcessed"
    chkrun:statusText="Data definition does not exist"/>`);

const respondingWith = (body: string) => {
  const calls: string[] = [];
  const connection: Partial<IAbapConnection> = {
    makeAdtRequest: async <T = unknown, D = unknown>(request: {
      url: string;
    }): Promise<IAdtWireResponse<T, D>> => {
      calls.push(request.url);
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        data: body,
      } as IAdtWireResponse<T, D>;
    },
  };
  return { connection: connection as IAbapConnection, calls };
};

describe('a check run that finds an error', () => {
  it('comes back from checkClass as the response', async () => {
    const { connection } = respondingWith(withError);
    const answer = await checkClass(
      connection,
      headersFor('AdtClass.check'),
      'ZOK_CL',
      'inactive',
    );
    assert.equal(answer.status, 200);
    assertContains(answer.data, 'Field FOO unknown');
  });

  it('comes back from checkAccessControl as the response', async () => {
    const { connection } = respondingWith(withError);
    const answer = await checkAccessControl(
      connection,
      headersFor('AdtAccessControl.check'),
      'ZOK_DCL',
      'inactive',
    );
    assertContains(answer.data, 'Field FOO unknown');
  });
});

describe('a check run the server did not process', () => {
  it('comes back from checkFunctionModule as the response', async () => {
    const { connection } = respondingWith(notProcessed);
    const answer = await checkFunctionModule(
      connection,
      headersFor('AdtFunctionModule.check'),
      'ZOK_FG',
      'ZOK_FM',
      'inactive',
    );
    assertContains(answer.data, 'does not exist');
  });

  it('is not retried by checkDdl', async () => {
    const { connection, calls } = respondingWith(notProcessed);
    const answer = await checkDdl(
      connection,
      headersFor('AdtDdl.check'),
      'ZOK_DDL',
      'inactive',
    );
    assertContains(answer.data, 'does not exist');
    assertLength(calls, 1);
  });
});
