/**
 * `checkWorkingArea` of a program and a function group sends the check run
 * with no `chkrun:version`; `check` still names one, `inactive` unless told
 * `active`. The bodies are pinned byte for byte.
 *
 * Measured on premise (S/4HANA 2025, 2026-12-30, one user, own objects): the
 * version selects the main program's alone, the caller's other inactive parts
 * are always taken, and with the attribute omitted SAP was right in every
 * state measured. `inactive` with no inactive main program answers a false
 * "The REPORT/PROGRAM statement is missing", `active` misses an error in an
 * inactive main program.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ADT_NO_FAILURE, type IAnalyse } from '@mcp-abap-adt/interfaces-adt';
import { AdtClientOnPrem } from '../../../clients/AdtClientVariants';
import { assertEqual } from '../../helpers/assertions';
import { RecordingConnection } from '../../helpers/recordingConnection';
import { createLibraryLogger } from '../../helpers/testLogger';

const headers = {
  accept: 'application/x-accept',
  contentType: 'application/x-content',
};

const PROGRAM_URI = '/sap/bc/adt/programs/programs/zguard_prog';
const GROUP_URI = '/sap/bc/adt/functions/groups/zguard_fg';

/** The body of a check run on `uri`, with the version attribute as written. */
const bodyOf = (uri: string, versionAttribute: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<chkrun:checkObjectList xmlns:chkrun="http://www.sap.com/adt/checkrun" xmlns:adtcore="http://www.sap.com/adt/core">
  <chkrun:checkObject adtcore:uri="${uri}"${versionAttribute}/>
</chkrun:checkObjectList>`;

function recording() {
  const connection = new RecordingConnection();
  const client = new AdtClientOnPrem(connection, createLibraryLogger());
  return {
    sent: connection.sent,
    program: client.getProgram(),
    group: client.getFunctionGroup(),
  };
}

const requestOf = (body: string) => ({
  method: 'POST',
  url: '/sap/bc/adt/checkruns?reporters=abapCheckRun',
  data: body,
  headers: {
    Accept: 'application/x-accept',
    'Content-Type': 'application/x-content',
  },
});

const sentAs = (sent: ReturnType<typeof recording>['sent']) =>
  sent.map(({ method, url, data, headers: given }) => ({
    method,
    url,
    data,
    headers: given,
  }));

describe('checkWorkingArea', () => {
  it('of a program is one check run that names no version', async () => {
    const { sent, program } = recording();
    const answer = await program.checkWorkingArea(
      { programName: 'ZGUARD_PROG' },
      { headers },
    );
    assert.equal(answer.ok, true);
    assertEqual(sentAs(sent), [requestOf(bodyOf(PROGRAM_URI, ''))]);
  });

  it('of a function group is one check run that names no version', async () => {
    const { sent, group } = recording();
    const answer = await group.checkWorkingArea(
      { functionGroupName: 'ZGUARD_FG' },
      { headers },
    );
    assert.equal(answer.ok, true);
    assertEqual(sentAs(sent), [requestOf(bodyOf(GROUP_URI, ''))]);
  });

  it('answers through the caller analyse and forwards the timeout', async () => {
    const { sent, program, group } = recording();
    let asked = 0;
    const analyse: IAnalyse = () => {
      asked += 1;
      return ADT_NO_FAILURE;
    };
    const options = { headers, analyse, timeout: 1234 };
    await program.checkWorkingArea({ programName: 'ZGUARD_PROG' }, options);
    await group.checkWorkingArea({ functionGroupName: 'ZGUARD_FG' }, options);
    assert.equal(asked, 2);
    assertEqual(
      sent.map((request) => request.timeout),
      [1234, 1234],
    );
  });

  it('takes the name alone: no source, no version', async () => {
    const { program, group } = recording();
    // Type-level: never called.
    const refused = async (): Promise<void> => {
      await program.checkWorkingArea(
        // @ts-expect-error -- the check of unsaved source is `check`'s
        { programName: 'ZGUARD_PROG', source: 'REPORT zguard_prog.' },
        { headers },
      );
      await program.checkWorkingArea(
        { programName: 'ZGUARD_PROG' },
        'inactive',
        // @ts-expect-error -- no version is named
        { headers },
      );
      await group.checkWorkingArea(
        { functionGroupName: 'ZGUARD_FG' },
        'active',
        // @ts-expect-error -- no version is named
        { headers },
      );
    };
    assert.equal(typeof refused, 'function');
  });
});

describe('check still names a version', () => {
  const CASES = [
    [undefined, 'inactive'],
    ['inactive', 'inactive'],
    ['active', 'active'],
    ['workingArea', 'inactive'],
  ] as const;

  for (const [status, version] of CASES) {
    it(`status ${status}: chkrun:version="${version}", for both`, async () => {
      const { sent, program, group } = recording();
      await program.check({ programName: 'ZGUARD_PROG' }, status, { headers });
      await group.check({ functionGroupName: 'ZGUARD_FG' }, status, {
        headers,
      });
      const attribute = ` chkrun:version="${version}"`;
      assertEqual(sentAs(sent), [
        requestOf(bodyOf(PROGRAM_URI, attribute)),
        requestOf(bodyOf(GROUP_URI, attribute)),
      ]);
    });
  }
});
