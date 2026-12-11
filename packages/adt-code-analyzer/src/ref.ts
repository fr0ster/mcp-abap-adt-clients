/**
 * The outline's link for an element (spec §4.1, `ref`): base64url of the
 * UTF-8 JSON
 * `{ v: 1, address, link, position?, handlers?, get_handlers?, event_names? }`.
 * `link` is the SAP link the element is located by (a class's block
 * position, a program element's navigation fragment); `handlers` an event
 * handler's outline count; `get_handlers` the `GET` handlers the program's
 * outline names; `event_names` the outline names of every handler in the
 * handler's include, so a handler read by `ref` needs no outline. A
 * handler's ref without `event_names` (0.1.x) decodes them as its own name.
 * Anything that does not decode to exactly this shape is undecodable. The
 * model reads nothing inside a ref.
 */

import { programKind } from './scanner/identity';
import type { FullAddress } from './types';

export interface RefContent {
  v: 1;
  address: FullAddress;
  link: string;
  position?: { start: [number, number]; end: [number, number] } | undefined;
  handlers?: number | undefined;
  get_handlers?: string[] | undefined;
  event_names?: string[] | undefined;
}

/** The ref of a content. */
export function encodeRef(content: RefContent): string {
  const address: Record<string, unknown> = {
    include: content.address.include,
    type: content.address.type,
    name: content.address.name,
    scope: [...content.address.scope],
    side: content.address.side,
  };
  if (content.address.occurrence !== undefined)
    address.occurrence = content.address.occurrence;
  const value: Record<string, unknown> = { v: 1, address, link: content.link };
  if (content.position !== undefined) value.position = content.position;
  if (content.handlers !== undefined) value.handlers = content.handlers;
  if (content.get_handlers !== undefined)
    value.get_handlers = content.get_handlers;
  if (content.event_names !== undefined)
    value.event_names = content.event_names;
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function keysWithin(
  value: object,
  required: readonly string[],
  optional: readonly string[],
): boolean {
  const keys = Object.keys(value);
  return (
    required.every((key) => keys.includes(key)) &&
    keys.every((key) => required.includes(key) || optional.includes(key))
  );
}

function count(value: unknown, least: number): number | undefined {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= least
    ? value
    : undefined;
}

/** The entries of a JSON object, its values unread. */
function entriesOf(value: object): Map<string, unknown> {
  const entries: [string, unknown][] = Object.entries(value);
  return new Map(entries);
}

/** The items of a JSON array, unread. */
function itemsOf(value: unknown): readonly unknown[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items: readonly unknown[] = value;
  return items;
}

function parseJson(text: string): unknown {
  try {
    const value: unknown = JSON.parse(text);
    return value;
  } catch {
    return undefined;
  }
}

function strings(value: unknown): string[] | undefined {
  const items = itemsOf(value);
  if (items === undefined) return undefined;
  const read: string[] = [];
  for (const each of items) {
    if (typeof each !== 'string') return undefined;
    read.push(each);
  }
  return read;
}

function point(value: unknown): [number, number] | undefined {
  const items = itemsOf(value);
  if (items === undefined || items.length !== 2) return undefined;
  const line = count(items[0], 1);
  const column = count(items[1], 0);
  return line === undefined || column === undefined
    ? undefined
    : [line, column];
}

function readAddress(value: unknown): FullAddress | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    return undefined;
  if (
    !keysWithin(
      value,
      ['include', 'type', 'name', 'scope', 'side'],
      ['occurrence'],
    )
  )
    return undefined;
  const fields = entriesOf(value);
  const include = fields.get('include');
  const type = fields.get('type');
  const name = fields.get('name');
  const side = fields.get('side');
  const scope = strings(fields.get('scope'));
  if (
    typeof include !== 'string' ||
    typeof type !== 'string' ||
    typeof name !== 'string' ||
    scope === undefined ||
    (side !== 'definition' && side !== 'implementation')
  )
    return undefined;
  const address: FullAddress = { include, type, name, scope, side };
  if (!fields.has('occurrence')) return address;
  const occurrence = count(fields.get('occurrence'), 1);
  return occurrence === undefined ? undefined : { ...address, occurrence };
}

/** The content of a ref, or `undefined` when it does not decode to exactly that shape. */
export function decodeRef(ref: string): RefContent | undefined {
  const bytes = Buffer.from(ref, 'base64url');
  if (bytes.toString('base64url') !== ref) return undefined;
  const parsed = parseJson(bytes.toString('utf8'));
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed))
    return undefined;
  if (
    !keysWithin(
      parsed,
      ['v', 'address', 'link'],
      ['position', 'handlers', 'get_handlers', 'event_names'],
    )
  )
    return undefined;
  const fields = entriesOf(parsed);
  const address = readAddress(fields.get('address'));
  const link = fields.get('link');
  if (
    fields.get('v') !== 1 ||
    address === undefined ||
    typeof link !== 'string'
  )
    return undefined;
  const content: RefContent = { v: 1, address, link };
  if (fields.has('position')) {
    const position = fields.get('position');
    if (
      position === null ||
      typeof position !== 'object' ||
      Array.isArray(position)
    )
      return undefined;
    if (!keysWithin(position, ['start', 'end'], [])) return undefined;
    const points = entriesOf(position);
    const start = point(points.get('start'));
    const end = point(points.get('end'));
    if (start === undefined || end === undefined) return undefined;
    content.position = { start, end };
  }
  if (fields.has('handlers')) {
    const handlers = count(fields.get('handlers'), 1);
    if (handlers === undefined) return undefined;
    content.handlers = handlers;
  }
  if (fields.has('get_handlers')) {
    const names = strings(fields.get('get_handlers'));
    if (names === undefined) return undefined;
    content.get_handlers = names;
  }
  if (fields.has('event_names')) {
    const names = strings(fields.get('event_names'));
    if (names === undefined) return undefined;
    content.event_names = names;
  } else if (programKind(address.type) === 'PE')
    content.event_names = [address.name];
  return content;
}
