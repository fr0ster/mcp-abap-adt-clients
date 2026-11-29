import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { assertEqual } from '../../../adt-clients/src/__tests__/helpers/assertions';
import { each } from '../../../adt-clients/src/__tests__/helpers/eachTitle';
import {
  featureToggleCheckState,
  featureToggleRuntimeState,
} from '../results/featureToggle';

/**
 * The feature-toggle readings moved from adt-clients. No SFW state answer is
 * in the corpus yet, so the documents are built from the field names the
 * client's parser read; they hold the shape, a capture would hold the claim.
 */
const answer = (data: string): IAdtWireResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
});

describe('featureToggleRuntimeState', () => {
  it('reads the states, normalising anything unknown to undefined', () => {
    assertEqual(
      featureToggleRuntimeState(
        answer(
          JSON.stringify({
            STATES: {
              NAME: 'ZFTG',
              CLIENT_STATE: 'on',
              USER_STATE: 'weird',
              CLIENT_STATES: [{ CLIENT: 100, STATE: 'off' }],
              USER_STATES: [{ USER: 'DEV', STATE: 'on' }],
            },
          }),
        ),
      ),
      {
        name: 'ZFTG',
        clientState: 'on',
        userState: 'undefined',
        clientChangedBy: undefined,
        clientChangedOn: undefined,
        clientStates: [{ client: '100', description: undefined, state: 'off' }],
        userStates: [{ user: 'DEV', state: 'on' }],
      },
    );
  });
});

describe('featureToggleCheckState', () => {
  it('reads the current state and the transport it would need', () => {
    assertEqual(
      featureToggleCheckState(
        answer(
          JSON.stringify({
            RESULT: {
              CURRENT_STATE: 'off',
              TRANSPORT_PACKAGE: 'ZPKG',
              CUSTOMIZING_TRANSPORT_ALLOWED: true,
            },
          }),
        ),
      ),
      {
        currentState: 'off',
        transportPackage: 'ZPKG',
        transportUri: undefined,
        customizingTransportAllowed: true,
      },
    );
  });

  it('an empty answer reads as an unknown state, not a throw', () => {
    assert.equal(featureToggleCheckState(answer('')).currentState, 'undefined');
  });
});

describe('a body that is no JSON', () => {
  // Written: JSON cut short, its text a marker no error may repeat.
  const broken = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: '{"STATES": BODY_MARKER_NEVER_IN_AN_ERROR',
  };

  each(it, [
    ['featureToggleRuntimeState', featureToggleRuntimeState],
    ['featureToggleCheckState', featureToggleCheckState],
  ])('%s refuses it in fixed words, nothing of the body', (_name, read) => {
    let said = '';
    try {
      read(broken);
    } catch (error) {
      said = error instanceof Error ? error.message : String(error);
    }
    assert.equal(said, 'featureToggle: the answer is no JSON document');
  });
});
