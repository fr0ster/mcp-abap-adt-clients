/**
 * An outline names an event handler abbreviated (`...`) or cut at 30
 * characters; every row is a name measured on a system
 * (`fixtures/report-events-outline.xml`) beside its statement.
 */
import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lex } from '../lexer/lexer';
import { matchesOutlineName } from '../scanner/eventNames';
import { eventName } from '../scanner/getStatements';

describe('matchesOutlineName', () => {
  const matching: ReadonlyArray<readonly [string, string]> = [
    ['AT ... ON P_B', 'AT SELECTION-SCREEN ON P_B'],
    ['AT ... RADIOBUTTON... G1', 'AT SELECTION-SCREEN ON RADIOBUTTON GROUP G1'],
    ['AT ... VALUE ... P_A', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A'],
    ['AT ... HELP ... P_A', 'AT SELECTION-SCREEN ON HELP-REQUEST FOR P_A'],
    ['AT ... ON BLOCK B1', 'AT SELECTION-SCREEN ON BLOCK B1'],
    ['AT ... ON END OF S_C', 'AT SELECTION-SCREEN ON END OF S_C'],
    ['AT ... ON EXIT-COMMAND', 'AT SELECTION-SCREEN ON EXIT-COMMAND'],
    ['TOP-OF-PAGE DURING LINE-SELECT', 'TOP-OF-PAGE DURING LINE-SELECTION'],
    ['at ... value ... p_a', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A'],
    ['AT SELECTION-SCREEN', 'AT SELECTION-SCREEN'],
  ];
  for (const [outline, header] of matching) {
    it(`${outline} matches ${header}`, () => {
      assert.equal(matchesOutlineName(outline, header), true);
    });
  }

  const refused: ReadonlyArray<readonly [string, string]> = [
    ['AT ... VALUE ... P_A', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B'],
    ['AT ... ON P_B', 'AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B'],
    ['AT ... ON P_B', 'AT SELECTION-SCREEN'],
    ['TOP-OF-PAGE DURING LINE', 'TOP-OF-PAGE DURING LINE-SELECTION'],
    ['AT SELECTION-SCREEN', 'AT SELECTION-SCREEN OUTPUT'],
  ];
  for (const [outline, header] of refused) {
    it(`${outline} does not match ${header}`, () => {
      assert.equal(matchesOutlineName(outline, header), false);
    });
  }

  it('matches the eventName of a lexed statement', () => {
    const lexed = lex('at selection-screen\n  on value-request for p_a.');
    if (lexed.kind !== 'ok') throw new Error('unlexable');
    const [statement] = lexed.statements;
    if (statement === undefined) throw new Error('no statement');
    assert.equal(
      matchesOutlineName('AT ... VALUE ... P_A', eventName(statement)),
      true,
    );
  });
});
