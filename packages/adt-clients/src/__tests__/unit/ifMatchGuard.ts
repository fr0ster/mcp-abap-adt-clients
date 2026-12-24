/**
 * The table and the checks of `ifMatch.test.ts`: every update member of every
 * handler sends `If-Match` with the caller's `ifMatch` on its write, exactly
 * when `ifMatch` is given (interfaces-adt 25.2.0, `IAdtUpdateOptions`), and no
 * other member sends it. Shared so a package that builds on these handlers
 * holds its subclasses to the same claim, by importing this module by relative
 * path (test-only source in this repository).
 */

import assert from 'node:assert/strict';
import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { headersOf } from '../helpers/adtHeaders';
import {
  assertCompare,
  assertEqual,
  assertLength,
} from '../helpers/assertions';
import { HANDLERS, type HandlerEntry } from './capabilities/manifest';
import {
  CHAIN_MAIN_WRITE,
  m,
  ownerOf,
  pairFor,
  type Recorded,
  recordingConnection,
  valuesOf,
} from './requestHeadersGuard';

/** The members whose options are `IAdtUpdateOptions`. */
export const UPDATE_MEMBERS = ['update', 'updateMetadata'] as const;

/**
 * Update members that write no document, so there is nothing for `If-Match`
 * to guard: they never send it, even when a caller outside the type system
 * passes `ifMatch`.
 */
export const NOT_A_DOCUMENT_WRITE: Record<string, string> = {
  'AdtServiceBinding.update':
    'the publication job, POST …/publishjobs — it changes the binding’s state and writes no document',
};

/** One update member of one handler. */
export interface UpdateRow {
  /** How the row is named in a failure. */
  name: string;
  member: (typeof UPDATE_MEMBERS)[number];
  build: (connection: IAbapConnection) => unknown;
  config: Record<string, unknown>;
  /** What the member takes beyond `source` and `lockHandle` ({@link HandlerEntry.updateOptions}). */
  updateOptions?: Readonly<Record<string, unknown>>;
}

/** Whether `value` has a method `member`. */
export function hasMethod(value: unknown, member: string): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof Reflect.get(value, member) === 'function'
  );
}

/**
 * Every update member of every handler `handlerOf` builds from the manifest,
 * named `<prefix><handler>`.
 */
export function updateRows(
  handlerOf: (connection: IAbapConnection, entry: HandlerEntry) => unknown,
  prefix = '',
): UpdateRow[] {
  const rows: UpdateRow[] = [];
  for (const [name, entry] of Object.entries<HandlerEntry>(HANDLERS)) {
    const build = (connection: IAbapConnection) => handlerOf(connection, entry);
    const probe = build(recordingConnection().connection);
    for (const member of UPDATE_MEMBERS) {
      if (!hasMethod(probe, member)) continue;
      rows.push({
        name: `${prefix}${name}`,
        member,
        build,
        config: entry.config,
        ...(entry.updateOptions ? { updateOptions: entry.updateOptions } : {}),
      });
    }
  }
  return rows;
}

/** `<class>.<member>`: the class that owns the row's member. */
export function ownerOfUpdateRow(row: UpdateRow): string {
  const handler = row.build(recordingConnection().connection);
  const owner =
    typeof handler === 'object' && handler !== null
      ? ownerOf(handler, row.member)
      : '(none)';
  return `${owner}.${row.member}`;
}

/** The ETag a row passes: a value no implementation could hold. */
export function etagFor(row: UpdateRow): string {
  return `"guard-etag-${row.name}.${row.member}"`;
}

/** Call the row's member, with `ifMatch` when given and without the key otherwise. */
async function callRow(
  row: UpdateRow,
  ifMatch: string | undefined,
  pairOf: (handler: object) => IAdtHeaders = () =>
    pairFor(`${row.name}.${row.member}`),
): Promise<{ owner: string; calls: Recorded[]; pair?: IAdtHeaders }> {
  const { connection, calls } = recordingConnection();
  const handler = row.build(connection);
  if (typeof handler !== 'object' || handler === null) {
    return { owner: '(none)', calls };
  }
  const owner = ownerOf(handler, row.member);
  const pair = pairOf(handler);
  try {
    await m(handler, row.member)(row.config, {
      headers: pair,
      source: String(row.config.source ?? '" guard'),
      lockHandle: 'GUARD-LOCK',
      ...row.updateOptions,
      ...(ifMatch === undefined ? {} : { ifMatch }),
    });
  } catch {
    // What the member answered is another test's subject; what it sent is
    // this one's.
  }
  return { owner, calls, pair };
}

/** The `If-Match` values a request carried, whatever the header's case. */
function ifMatchOf(call: Recorded): unknown[] {
  return valuesOf(call.headers, 'if-match');
}

/**
 * The row's member sends `If-Match: <ifMatch>` on its write when `ifMatch` is
 * given, on that request only, and sends none when it is not. A member in
 * `sendsNoRequest` (`<class>.<member>`), or an own property of a plain-object
 * handler, answers before any request; a member in
 * {@link NOT_A_DOCUMENT_WRITE} never sends it.
 */
export async function expectIfMatchExactlyWhenGiven(
  row: UpdateRow,
  sendsNoRequest: ReadonlySet<string>,
): Promise<void> {
  const etag = etagFor(row);
  const given = await callRow(row, etag);
  const absent = await callRow(row, undefined);
  const key = `${given.owner}.${row.member}`;

  if (given.owner === '(own property)' || sendsNoRequest.has(key)) {
    // A refusal: it answers before any request is built.
    assertEqual(given.calls, []);
    assertEqual(absent.calls, []);
    return;
  }

  // Without `ifMatch`, no request carries the header.
  assertCompare(absent.calls.length, '>', 0);
  assertEqual(absent.calls.flatMap(ifMatchOf), []);

  if (key in NOT_A_DOCUMENT_WRITE) {
    assertCompare(given.calls.length, '>', 0);
    assertEqual(given.calls.flatMap(ifMatchOf), []);
    return;
  }

  // With it, the write carries exactly the value given, and nothing else does.
  const mainVerb = CHAIN_MAIN_WRITE[key];
  const main = mainVerb
    ? given.calls.filter((c) => c.method === mainVerb)
    : given.calls;
  assertLength(main, 1);
  const [write] = main;
  assert.equal(write?.method, 'PUT');
  assertEqual(write === undefined ? [] : ifMatchOf(write), [etag]);
  assertEqual(given.calls.filter((c) => c !== write).flatMap(ifMatchOf), []);
}

/**
 * A member that is not an update, called with `ifMatch` in its options as a
 * caller outside the type system would: none of its requests carries
 * `If-Match`. The reads and the creates of every handler.
 */
export async function expectNoIfMatchOutsideUpdates(
  build: (connection: IAbapConnection) => unknown,
  config: Record<string, unknown>,
  member: 'create' | 'read' | 'readMetadata',
): Promise<Recorded[]> {
  const { connection, calls } = recordingConnection();
  const handler = build(connection);
  const fn = m(handler, member);
  const options = {
    headers: pairFor(`no-if-match.${member}`),
    ifMatch: '"guard-etag-not-an-update"',
  };
  try {
    if (member === 'read') await fn(config, undefined, options);
    else await fn(config, options);
  } catch {
    // A refusal sent nothing, which is what is asserted.
  }
  assertEqual(calls.flatMap(ifMatchOf), []);
  return calls;
}

/** The `Content-Type` values a request carried, whatever the header's case. */
function contentTypeOf(call: Recorded): unknown[] {
  return valuesOf(call.headers, 'content-type');
}

/**
 * The update members whose guarded write goes without the `charset`
 * parameter, by `<class>.<member>` — SAP builds their ETag with the media
 * type. Every `updateMetadata` writes an XML document and is one of them;
 * these `update`s are too: the DDIC sources, the message class message
 * (a `PUT` of its class's XML document) and the Adobe form's source, whose
 * read answers an ETag carrying `application/json` (measured on premise,
 * 2026-12-24; the guarded write is proved by the live data provider cycle).
 */
export const SOURCES_WITHOUT_CHARSET_WHEN_GUARDED: ReadonlySet<string> =
  new Set([
    'AdtStructure.update',
    'AdtTable.update',
    'AdtAppendStructure.update',
    'AdtMessageClassMessage.update',
    'AdtAdobeForm.update',
  ]);

/** Whether a member's guarded write drops the charset (see above). */
export function dropsCharsetWhenGuarded(key: string): boolean {
  return (
    key.endsWith('.updateMetadata') ||
    SOURCES_WITHOUT_CHARSET_WHEN_GUARDED.has(key)
  );
}

/** `contentType` without its `charset` parameter, in plain string code. */
export function withoutCharset(contentType: string): string {
  return contentType
    .split(';')
    .filter(
      (part, index) =>
        index === 0 ||
        (part.split('=')[0] ?? '').trim().toLowerCase() !== 'charset',
    )
    .join(';');
}

/**
 * The row's write, given the pair the member sent before 36.0.0 (the
 * recorded one, `headersOf`): with `ifMatch`, an XML document's
 * `Content-Type` of a member {@link dropsCharsetWhenGuarded} names goes without
 * its `charset` — SAP builds that document's ETag with the write's media type,
 * so a charset never matches the read's (measured, 2026-11-03) — and every
 * other `Content-Type` goes as given;
 * without `ifMatch` the pair goes byte for byte. Answers the row's verdict:
 * `'stripped'`, `'as given'`, or `'no request'`.
 */
export async function expectGuardedContentType(
  row: UpdateRow,
  sendsNoRequest: ReadonlySet<string>,
): Promise<'stripped' | 'as given' | 'no request'> {
  const recorded = (handler: object) => headersOf(handler, row.member);
  const given = await callRow(row, etagFor(row), recorded);
  const absent = await callRow(row, undefined, recorded);
  const key = `${given.owner}.${row.member}`;
  const pair = given.pair;
  if (
    pair === undefined ||
    given.owner === '(own property)' ||
    sendsNoRequest.has(key)
  ) {
    assertEqual(given.calls, []);
    return 'no request';
  }

  const mainVerb = CHAIN_MAIN_WRITE[key];
  const writeOf = (calls: Recorded[]) =>
    (mainVerb ? calls.filter((c) => c.method === mainVerb) : calls)[0];
  const guarded = writeOf(given.calls);
  const unguarded = writeOf(absent.calls);

  // Without `ifMatch`: the caller's pair, byte for byte.
  assertEqual(unguarded === undefined ? [] : contentTypeOf(unguarded), [
    pair.contentType,
  ]);

  const dropped = withoutCharset(pair.contentType);
  const strips = dropsCharsetWhenGuarded(key) && dropped !== pair.contentType;
  const expected = strips ? dropped : pair.contentType;
  assertEqual(guarded === undefined ? [] : contentTypeOf(guarded), [expected]);
  return strips ? 'stripped' : 'as given';
}
