/**
 * Include links (spec §2.2): the shapes this analyzer reads, by plain string
 * comparison, names as SAP writes them (lower case, URI-encoded); any other
 * shape is `include_unknown`. The one module whose literals name ADT
 * addresses: the shapes, nothing built from them but the include a link
 * already names.
 */

import type {
  AdtReadVersion,
  IAdtResponse,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import type { IncludeReaders, SourceObject } from './types';

export type ClassLocal =
  | 'implementations'
  | 'definitions'
  | 'macros'
  | 'testclasses';

export type IncludeRef =
  | { kind: 'class'; className: string }
  | { kind: 'class_local'; className: string; local: ClassLocal }
  | { kind: 'interface'; interfaceName: string }
  | { kind: 'program'; programName: string }
  | { kind: 'program_include'; includeName: string }
  | {
      kind: 'function_include';
      functionGroupName: string;
      includeName: string;
    }
  | {
      kind: 'function_module';
      functionGroupName: string;
      functionModuleName: string;
    }
  | { kind: 'function_group'; functionGroupName: string };

const ADT = '/sap/bc/adt/';
const LOCALS: readonly ClassLocal[] = [
  'implementations',
  'definitions',
  'macros',
  'testclasses',
];

/** A link's name segment, decoded and in upper case; `undefined` when it does not decode. */
function nameOf(segment: string | undefined): string | undefined {
  if (segment === undefined || segment === '') return undefined;
  try {
    return decodeURIComponent(segment).toUpperCase();
  } catch {
    return undefined;
  }
}

function same(segments: readonly string[], ...expected: string[]): boolean {
  return (
    segments.length === expected.length &&
    expected.every((word, index) => word === '*' || segments[index] === word)
  );
}

/** The include a link names: its path, without query or fragment. */
export function includeOf(link: string): string {
  const hash = link.indexOf('#');
  const path = hash === -1 ? link : link.slice(0, hash);
  const query = path.indexOf('?');
  return query === -1 ? path : path.slice(0, query);
}

/** A link resolved against the outline's `xml:base` (a class's links are relative). */
export function resolveLink(href: string, base: string | undefined): string {
  if (href.startsWith('/')) return href;
  const resolved = new URL(href, `http://outline.invalid${base ?? '/'}`);
  return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}

/** The shape of an include link, or `undefined` for any other. */
export function parseInclude(include: string): IncludeRef | undefined {
  if (!include.startsWith(ADT)) return undefined;
  const segments = include.slice(ADT.length).split('/');
  const name = nameOf(segments[2]);
  if (name === undefined) return undefined;
  if (same(segments, 'oo', 'classes', '*', 'source', 'main'))
    return { kind: 'class', className: name };
  const local = LOCALS.find((each) =>
    same(segments, 'oo', 'classes', '*', 'includes', each),
  );
  if (local !== undefined)
    return { kind: 'class_local', className: name, local };
  if (same(segments, 'oo', 'interfaces', '*', 'source', 'main'))
    return { kind: 'interface', interfaceName: name };
  if (same(segments, 'programs', 'programs', '*', 'source', 'main'))
    return { kind: 'program', programName: name };
  if (same(segments, 'programs', 'includes', '*', 'source', 'main'))
    return { kind: 'program_include', includeName: name };
  if (same(segments, 'functions', 'groups', '*', 'source', 'main'))
    return { kind: 'function_group', functionGroupName: name };
  const inner = nameOf(segments[4]);
  if (inner === undefined) return undefined;
  if (
    same(
      segments,
      'functions',
      'groups',
      '*',
      'includes',
      '*',
      'source',
      'main',
    )
  )
    return {
      kind: 'function_include',
      functionGroupName: name,
      includeName: inner,
    };
  if (
    same(
      segments,
      'functions',
      'groups',
      '*',
      'fmodules',
      '*',
      'source',
      'main',
    )
  )
    return {
      kind: 'function_module',
      functionGroupName: name,
      functionModuleName: inner,
    };
  return undefined;
}

/** An include program, whoever's: what an `INCLUDE` statement may name. */
function anyIncludeProgram(ref: IncludeRef): boolean {
  return ref.kind === 'program_include' || ref.kind === 'function_include';
}

/**
 * Whether an object can hold an include of this shape (spec §4.1, `ref`): a
 * class its own source and local includes; an interface its own source; a
 * function module its own source. A program, a program include and a
 * function group hold their own source (a group: its modules) and any
 * include program, since `INCLUDE` may name any: a program include, or
 * another group's function include (a view-maintenance group pulls in
 * SVIM's `LSVIM…`, SAPLSYSF pulls in RSLSTF00; measured on premise).
 */
export function canHold(object: SourceObject, include: string): boolean {
  const ref = parseInclude(include);
  if (ref === undefined) return false;
  const name = object.name.toUpperCase();
  switch (object.type) {
    case 'CLAS/OC':
      return (
        (ref.kind === 'class' || ref.kind === 'class_local') &&
        ref.className === name
      );
    case 'INTF/OI':
      return ref.kind === 'interface' && ref.interfaceName === name;
    case 'PROG/I':
      return anyIncludeProgram(ref);
    case 'PROG/P':
      return (
        (ref.kind === 'program' && ref.programName === name) ||
        anyIncludeProgram(ref)
      );
    case 'FUGR/F':
      return (
        (ref.kind === 'function_module' && ref.functionGroupName === name) ||
        anyIncludeProgram(ref)
      );
    case 'FUGR/FF':
      return (
        ref.kind === 'function_module' &&
        ref.functionGroupName === object.group.toUpperCase() &&
        ref.functionModuleName === name
      );
  }
}

/** The include's source read: its reader's one request. */
export function readInclude(
  readers: IncludeReaders,
  ref: IncludeRef,
  version: AdtReadVersion,
): Promise<IAdtResponse<IAdtWireResponse>> {
  switch (ref.kind) {
    case 'class':
      return readers.class.read({ className: ref.className }, version);
    case 'class_local':
      if (ref.local === 'implementations')
        return readers.localTypes.read({ className: ref.className }, version);
      if (ref.local === 'definitions')
        return readers.localDefinitions.read(
          { className: ref.className },
          version,
        );
      if (ref.local === 'macros')
        return readers.localMacros.read({ className: ref.className }, version);
      return readers.localTestClass.read({ className: ref.className }, version);
    case 'interface':
      return readers.interface.read(
        { interfaceName: ref.interfaceName },
        version,
      );
    case 'program':
      return readers.program.read({ programName: ref.programName }, version);
    case 'program_include':
      return readers.include.read({ includeName: ref.includeName }, version);
    case 'function_include':
      return readers.functionInclude.read(
        {
          functionGroupName: ref.functionGroupName,
          includeName: ref.includeName,
        },
        version,
      );
    case 'function_module':
      return readers.functionModule.read(
        {
          functionGroupName: ref.functionGroupName,
          functionModuleName: ref.functionModuleName,
        },
        version,
      );
    case 'function_group':
      return readers.functionGroup.read(
        { functionGroupName: ref.functionGroupName },
        version,
      );
  }
}

/** The answer's text and its `etag` header, where SAP sent one. */
export function textOf(answer: IAdtWireResponse): {
  text: string;
  etag?: string | undefined;
} {
  const text = typeof answer.data === 'string' ? answer.data : '';
  for (const [key, value] of Object.entries(answer.headers))
    if (key.toLowerCase() === 'etag' && typeof value === 'string')
      return { text, etag: value };
  return { text };
}

/** A name as a link segment: lower case, URI-encoded (as SAP writes it). */
function segmentOf(name: string): string {
  return encodeURIComponent(name.toLowerCase()).split('%2F').join('%2f');
}

/** A function module's source, the one include of a module object. */
export function functionModuleInclude(group: string, module: string): string {
  return `${ADT}functions/groups/${segmentOf(group)}/fmodules/${segmentOf(module)}/source/main`;
}

/**
 * The link of the include an `INCLUDE <name>` statement names in `object`
 * (#353): a program's (or program include's) program include, a function
 * group's function include; `undefined` for any other object, and for no
 * name (`not_resolvable`).
 */
export function includeLinkFor(
  object: SourceObject,
  name: string,
): string | undefined {
  if (name === '') return undefined;
  switch (object.type) {
    case 'PROG/P':
    case 'PROG/I':
      return `${ADT}programs/includes/${segmentOf(name)}/source/main`;
    case 'FUGR/F':
      return `${ADT}functions/groups/${segmentOf(object.name)}/includes/${segmentOf(name)}/source/main`;
    default:
      return undefined;
  }
}
