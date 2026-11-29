import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { activateObjectInSession } from '../../../utils/activationUtils';
import { TEST_HEADERS } from '../../helpers/adtHeaders';
import { assertContains } from '../../helpers/assertions';
import { mockFn, resolves } from '../../helpers/mockFn';

/**
 * The writer hands the answer over. It does not judge it.
 *
 * ADT `/sap/bc/adt/activation` returns HTTP 200 even when activation fails on a
 * syntax error, carrying `<msg type="E">` in the body — the false success of
 * issue #78. This function used to throw a plain `Error` for that, which
 * `recogniseFailure` classified `origin: 'connection'`: a caller sent to check
 * a network that had worked. The verdict is `activationRefusal`'s, pinned in
 * `activationRefusal.test.ts`, and every `activate` member defaults to it.
 *
 * So what is left here is that the answer arrives whole, whatever it says —
 * because a strategy that is handed nothing cannot name anything.
 */
describe('activateObjectInSession hands the answer on, whatever it says', () => {
  const OBJECT_URI = '/sap/bc/adt/ddic/domains/zd_mask_test';
  const OBJECT_NAME = 'ZD_MASK_TEST';

  function connectionReturning(data: string): IAbapConnection {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 200, data }),
    } as unknown as IAbapConnection;
  }

  const ERROR_MESSAGE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklistmessages">
  <msg objDescr="Domain ZD_MASK_TEST" type="E" line="0">
    <shortText>
      <txt>Domain ZD_MASK_TEST is locked by user OTHERUSER</txt>
    </shortText>
  </msg>
  <chkl:properties activationExecuted="false" checkExecuted="true"/>
</chkl:messages>`;

  const SUCCESS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklistmessages">
  <chkl:properties activationExecuted="true" checkExecuted="true"/>
</chkl:messages>`;

  /**
   * What ADT really answers for a class that is already active: the flag says
   * `false` because nothing needed doing, and the message list is empty.
   *
   * Probed on an ABAP Cloud system, and the reason this guard exists — the previous
   * rule treated the flag alone as failure, so `AdtClient` refused a class that
   * was active, with its test include in place, and reported
   * "Activation of ZEXAMPLE_CLASS failed: activationExecuted=false". The
   * CdsUnitTest integration test could not pass.
   */
  const ALREADY_ACTIVE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">
  <chkl:properties checkExecuted="false" activationExecuted="false" generationExecuted="true"/>
</chkl:messages>`;

  it('resolves when nothing needed activating (flag false, no messages)', async () => {
    const connection = connectionReturning(ALREADY_ACTIVE_XML);
    const res = await activateObjectInSession(
      connection,
      TEST_HEADERS,
      OBJECT_URI,
      OBJECT_NAME,
      true,
    );
    assert.equal(res.status, 200);
  });

  it('returns the refusal document rather than throwing it away', async () => {
    const connection = connectionReturning(ERROR_MESSAGE_XML);

    const res = await activateObjectInSession(
      connection,
      TEST_HEADERS,
      OBJECT_URI,
      OBJECT_NAME,
      true,
    );

    // Whole, including the sentence a caller acts on. A throw here would leave
    // `analyse` with nothing to read and the message with nowhere to go.
    assert.equal(res.status, 200);
    assertContains(String(res.data), 'locked by user OTHERUSER');
  });

  it('resolves when activationExecuted="true"', async () => {
    const connection = connectionReturning(SUCCESS_XML);
    const res = await activateObjectInSession(
      connection,
      TEST_HEADERS,
      OBJECT_URI,
      OBJECT_NAME,
      true,
    );
    assert.equal(res.status, 200);
  });

  it('resolves on an empty success body (no failure signal)', async () => {
    const connection = connectionReturning('');
    const res = await activateObjectInSession(
      connection,
      TEST_HEADERS,
      OBJECT_URI,
      OBJECT_NAME,
      true,
    );
    assert.equal(res.status, 200);
  });

  it('resolves on an unrecognized body (never infers failure)', async () => {
    const connection = connectionReturning('<something:else/>');
    const res = await activateObjectInSession(
      connection,
      TEST_HEADERS,
      OBJECT_URI,
      OBJECT_NAME,
      true,
    );
    assert.equal(res.status, 200);
  });
});
