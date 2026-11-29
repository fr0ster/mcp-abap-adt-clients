/**
 * A local class's start, on either side (the goal, owner's variant A,
 * 2026-11-29): navigate its link first with the include's source as the
 * body, then, when that answer's statement is not the side's
 * (`CLASS <name> DEFINITION` or `CLASS <name> IMPLEMENTATION`), once more
 * without the body; the answer used is the one at the side's statement, in
 * the include SAP names. Measured on premise: in a one-include program the
 * body leads to the definition and the bare link to the implementation;
 * where the definitions have an include of their own (`SEWORKINGAREA`) the
 * bare link leads to the definition and the body to the implementation in
 * another include. Neither at the side's statement is refused. At most two
 * navigations, each in the call's envelope of its round.
 */

import { includeOf } from './includes';
import { refuse } from './refusals';
import { roleOf } from './scanner/blocks';
import { prepare, statementAt } from './scanner/prepare';
import type { CallSession } from './session';
import type { FullAddress, Located, SourcePoint } from './types';

export interface DefinitionStart {
  include: string;
  start: SourcePoint;
}

/** Whether the statement at `start` in `text` is `CLASS <name> DEFINITION` (a block, not `DEFERRED`). */
function isSideAt(
  text: string,
  start: SourcePoint,
  address: FullAddress,
): boolean {
  const prepared = prepare(text, address);
  if (prepared.kind !== 'prepared') return false;
  const index = statementAt(prepared, start);
  const statement = prepared.lexed.statements[index];
  if (statement === undefined) return false;
  const role = roleOf(statement);
  return (
    role.kind === 'opener' &&
    role.block ===
      (address.side === 'definition'
        ? 'CLASS_DEFINITION'
        : 'CLASS_IMPLEMENTATION') &&
    role.name.toUpperCase() === address.name.toUpperCase()
  );
}

/** The navigation of the first round: with the link include's source as the body. */
export function firstRound(address: FullAddress, link: string) {
  return { link, bodyOf: address.include };
}

/**
 * Each definition's start, after the first round's envelope ran: the
 * answer at `CLASS <name> DEFINITION`, the second round (without a body) sent
 * for those whose first answer is not. SAP refusing the second envelope is
 * the call's answer.
 */
export async function definitionStarts(
  session: CallSession,
  items: readonly { address: FullAddress; link: string }[],
): Promise<Located<Map<FullAddress, Located<DefinitionStart>>>> {
  const found = new Map<FullAddress, Located<DefinitionStart>>();
  const check = async (
    address: FullAddress,
    answer: Located<{ include: string; start: SourcePoint }>,
  ): Promise<Located<DefinitionStart> | undefined> => {
    if (answer.kind !== 'ok') return undefined;
    const include = includeOf(answer.value.include);
    const text = await session.read(include);
    if (text.kind !== 'ok') return text;
    return isSideAt(text.value.text, answer.value.start, address)
      ? { kind: 'ok', value: { include, start: answer.value.start } }
      : undefined;
  };
  const second: {
    address: FullAddress;
    link: string;
    first: Located<{ include: string; start: SourcePoint }>;
  }[] = [];
  for (const { address, link } of items) {
    // The link include SAP refused to read: that refusal, and no navigation.
    const body = session.held(address.include);
    if (body !== undefined && body.kind !== 'ok') {
      found.set(address, body);
      continue;
    }
    const first = session.navigation(session.queue(firstRound(address, link)));
    const checked = await check(address, first);
    if (checked !== undefined) found.set(address, checked);
    else second.push({ address, link, first });
  }
  if (second.length === 0) return { kind: 'ok', value: found };
  for (const { link } of second) session.queue({ link });
  const envelope = await session.envelope();
  if (envelope.kind !== 'ok') return envelope;
  for (const { address, link, first } of second) {
    const bare = session.navigation(session.queue({ link }));
    const checked = await check(address, bare);
    if (checked !== undefined) {
      found.set(address, checked);
      continue;
    }
    if (bare.kind !== 'ok' && first.kind !== 'ok') {
      found.set(address, bare);
      continue;
    }
    const line =
      bare.kind === 'ok'
        ? bare.value.start.line
        : first.kind === 'ok'
          ? first.value.start.line
          : 0;
    found.set(address, refuse.startMismatch(address, 'side', line));
  }
  return { kind: 'ok', value: found };
}
