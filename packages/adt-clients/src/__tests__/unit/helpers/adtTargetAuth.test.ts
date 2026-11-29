/**
 * The hand-run scripts' target: SAP_AUTH_TYPE is required and taken as
 * stated — missing, or outside basic / jwt / xsuaa, the script stops naming
 * the key; the mode is never read off the credentials.
 */

import assert from 'node:assert/strict';
import type { Mock, TestContext } from 'node:test';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import { configOf, type ITarget } from '../../../../scripts/lib/adtTarget';
import {
  assertContains,
  assertMatch,
  assertNotContains,
  assertThrows,
} from '../../helpers/assertions';
import { callsOf, implement } from '../../helpers/mockFn';

const target = (env: Record<string, string>): ITarget => ({
  label: 'x',
  file: 'x.env',
  kind: 'onprem',
  env: { SAP_URL: 'https://example', ...env },
});

let stderr: Mock<(...args: any[]) => any>;
let exit: Mock<(...args: any[]) => any>;
// Per case, on the case's own context, which restores both when it ends.
beforeEach((context) => {
  // A file-level beforeEach is handed each case's own TestContext.
  const t = context as TestContext;
  stderr = implement(t.mock.method(process.stderr, 'write'), () => true);
  exit = implement(t.mock.method(process, 'exit'), ((code?: number) => {
    throw new Error(`exit ${code}`);
  }) as never);
});

const said = () =>
  callsOf(stderr)
    .map((c) => String(c[0]))
    .join('');

describe('configOf: the authentication type', () => {
  it('stops on a missing SAP_AUTH_TYPE, even beside a token alone', () => {
    assertThrows(() => configOf(target({ SAP_JWT_TOKEN: 'T' })), 'exit 2');
    assertMatch(said(), /SAP_AUTH_TYPE is not set/);
  });

  it('stops on a value outside the set, naming the key and never the value', () => {
    assertThrows(
      () =>
        configOf(
          target({
            SAP_AUTH_TYPE: 'Sentinel-jwtt',
            SAP_USERNAME: 'U',
            SAP_PASSWORD: 'P',
          }),
        ),
      'exit 2',
    );
    assertContains(said(), 'SAP_AUTH_TYPE is not one of basic, jwt, xsuaa');
    // The script lower-cases the value before it is checked.
    assertNotContains(said().toLowerCase(), 'sentinel');
  });

  it('takes a stated type as stated', () => {
    assert.equal(
      configOf(
        target({
          SAP_AUTH_TYPE: 'basic',
          SAP_USERNAME: 'U',
          SAP_PASSWORD: 'P',
          SAP_JWT_TOKEN: 'T',
        }),
      ).authType,
      'basic',
    );
    assert.equal(
      configOf(target({ SAP_AUTH_TYPE: 'xsuaa', SAP_JWT_TOKEN: 'T' })).authType,
      'jwt',
    );
  });
});
