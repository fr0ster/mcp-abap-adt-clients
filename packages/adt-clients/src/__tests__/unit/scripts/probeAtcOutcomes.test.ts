/**
 * What a failed creation attempt is allowed to conclude.
 *
 * The probe is a script and would normally carry no test. This rule does,
 * because the failure it guards against is a **confident wrong answer**: the
 * probe's third question is whether this user may create a check variant, and
 * treating any non-2xx as "not allowed" would close it on evidence that says
 * something else entirely. That is not hypothetical — the first attempt against
 * the ABAP Cloud system answered `400 "Parameter corrNr could not be found"`, a complaint
 * about the URL, with authorisation never reached.
 *
 * A live run cannot be relied on to produce a 400, a 409 and a dropped socket
 * on demand, so the rule is tested where it can be: on its own. It lives in
 * its own module for the same reason — importing the probe to reach it pulled
 * in dotenv, a logger and a connection factory, and printed a real dependency
 * error into a run that is supposed to touch nothing.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  classifyCreateOutcome,
  classifyRunOutcome,
} from '../../../../scripts/lib/atcOutcomes';

describe('classifyCreateOutcome', () => {
  it('reports a creation whenever the object is there afterwards', () => {
    // Whatever the client saw, the system shows the object: this run made it.
    assert.equal(classifyCreateOutcome(201, 'present'), 'yes');
    assert.equal(classifyCreateOutcome(null, 'present'), 'yes');
    assert.equal(classifyCreateOutcome(500, 'present'), 'yes');
    assert.equal(classifyCreateOutcome(403, 'present'), 'yes');
  });

  it('reports a refusal only where creation is not on offer at all', () => {
    // The verb is not implemented here, so nobody creates one this way.
    assert.equal(classifyCreateOutcome(405, 'absent'), 'no');
    assert.equal(classifyCreateOutcome(501, 'absent'), 'no');
  });

  it('does not read an authorization-shaped refusal as the answer', () => {
    // The 403 measured on an ABAP Cloud system named S_ABPLNGVS — the ABAP language
    // version, not a role — and the payload sent carried a SAP-owned variant's
    // package and version. So it may be about the request. A 401 is weaker
    // still: an expired session says nothing about what its owner may do.
    assert.equal(classifyCreateOutcome(403, 'absent'), 'unknown');
    assert.equal(classifyCreateOutcome(401, 'absent'), 'unknown');
  });

  it('leaves the question open when the server complained about the request', () => {
    // The measured one: 400 "Parameter corrNr could not be found" says the URL
    // was wrong, not that this user may not create a variant.
    assert.equal(classifyCreateOutcome(400, 'absent'), 'unknown');
    assert.equal(classifyCreateOutcome(409, 'absent'), 'unknown');
    assert.equal(classifyCreateOutcome(415, 'absent'), 'unknown');
    assert.equal(classifyCreateOutcome(422, 'absent'), 'unknown');
  });

  it('leaves the question open on a server fault or a lost response', () => {
    assert.equal(classifyCreateOutcome(500, 'absent'), 'unknown');
    assert.equal(classifyCreateOutcome(503, 'absent'), 'unknown');
    // No response at all — the socket that dropped after SAP may have written.
    assert.equal(classifyCreateOutcome(null, 'absent'), 'unknown');
  });

  it('leaves the question open when the read afterwards could not say', () => {
    // A refusal plus a blind read is still not proof that nothing was written.
    assert.equal(classifyCreateOutcome(403, 'unknown'), 'unknown');
    assert.equal(classifyCreateOutcome(201, 'unknown'), 'unknown');
    assert.equal(classifyCreateOutcome(null, 'unknown'), 'unknown');
  });
});

describe('classifyRunOutcome', () => {
  const NAMED =
    'Check variant ZAC_SHR_ATC_VAR does not exist or cannot be used';
  const NOT_NAMED =
    'Resource /sap/bc/adt/oo/classes/ZAC_SHR_ATC_DIRTY does not exist';

  it('reports a rejection only when SAP refused and named the variant', () => {
    assert.equal(
      classifyRunOutcome('refusal', 400, NAMED, 'ZAC_SHR_ATC_VAR'),
      'no',
    );
    // Case is the server's business, not the caller's.
    assert.equal(
      classifyRunOutcome(
        'refusal',
        404,
        NAMED.toLowerCase(),
        'zac_shr_atc_var',
      ),
      'no',
    );
    // A refusal whose strategy kept no response is still a refusal.
    assert.equal(
      classifyRunOutcome('refusal', undefined, NAMED, 'ZAC_SHR_ATC_VAR'),
      'no',
    );
  });

  it('does not blame the variant for a refusal about something else', () => {
    // One run() resolves a variant, creates a worklist, then submits the run:
    // this refusal is about the target object, and the variant was never judged.
    assert.equal(
      classifyRunOutcome('refusal', 404, NOT_NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
    assert.equal(
      classifyRunOutcome(
        'refusal',
        403,
        'You are not authorized (S_DEVELOP)',
        'ZAC_SHR_ATC_VAR',
      ),
      'unknown',
    );
  });

  it('does not read a server fault as a statement about the variant', () => {
    assert.equal(
      classifyRunOutcome('refusal', 500, NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
    assert.equal(
      classifyRunOutcome('refusal', 503, NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
  });

  it('leaves the question open when no usable answer arrived', () => {
    // A timeout after the server accepted the run, a dropped socket, an expired
    // session — the run may well have been accepted.
    assert.equal(
      classifyRunOutcome('connection', undefined, NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
    assert.equal(
      classifyRunOutcome('connection', 504, NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
  });

  it('leaves the question open when the implementation threw', () => {
    // Its own reading failed; the variant was never judged.
    assert.equal(
      classifyRunOutcome('thrown', undefined, NAMED, 'ZAC_SHR_ATC_VAR'),
      'unknown',
    );
  });

  it('leaves the question open when there is no variant name to match', () => {
    assert.equal(classifyRunOutcome('refusal', 400, NAMED, ''), 'unknown');
  });

  it('requires the whole name, not a substring of a longer one', () => {
    // The trap: a short variant name living inside the target's name. SAP
    // refused the object here and said nothing about the variant.
    assert.equal(
      classifyRunOutcome(
        'refusal',
        404,
        'Object Z_ATC_DIRTY does not exist',
        'Z_ATC',
      ),
      'unknown',
    );
    // And the other direction: the variant is a prefix of what was refused.
    assert.equal(
      classifyRunOutcome(
        'refusal',
        404,
        'Check variant ZAC_SHR_ATC_VARIANT is unknown',
        'ZAC_SHR_ATC_VAR',
      ),
      'unknown',
    );
    // A namespace is part of an ABAP name, so this is a different object.
    assert.equal(
      classifyRunOutcome('refusal', 404, 'Object /FOO/Z_ATC missing', 'Z_ATC'),
      'unknown',
    );
  });

  it('accepts the name however the message punctuates it', () => {
    assert.equal(
      classifyRunOutcome('refusal', 400, 'Variant Z_ATC.', 'Z_ATC'),
      'no',
    );
    assert.equal(
      classifyRunOutcome('refusal', 400, 'Unknown variant "Z_ATC"', 'Z_ATC'),
      'no',
    );
    // At the very end of the message, with nothing after it.
    assert.equal(
      classifyRunOutcome(
        'refusal',
        400,
        'No such check variant Z_ATC',
        'Z_ATC',
      ),
      'no',
    );
    // And at the very start.
    assert.equal(
      classifyRunOutcome('refusal', 400, 'Z_ATC cannot be used', 'Z_ATC'),
      'no',
    );
  });
});
