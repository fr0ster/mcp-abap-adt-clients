/**
 * The write path's two calls without requests (spec §1.4): `member`, whether
 * an include is a source of the object by the outline given, and
 * `insertion`, where a new element goes in a container the locked `part`
 * located.
 */

import { canHold, functionModuleInclude, parseInclude } from './includes';
import { decodeRef } from './ref';
import { refuse } from './refusals';
import { programKind } from './scanner/identity';
import type {
  BlockEndScanner,
  ContainerBlock,
  FullAddress,
  InsertAnchors,
  InsertContainer,
  InsertElement,
  Located,
  LocatedPart,
  OutlineElement,
  SourceObject,
  SourceOutline,
} from './types';

const OK = <T>(value: T): Located<T> => ({ kind: 'ok', value });
const upper = (text: string) => text.toUpperCase();

/** The object's own source, by its shape. */
function ownSource(object: SourceObject, include: string): boolean {
  const ref = parseInclude(include);
  if (ref === undefined) return false;
  const name = upper(object.name);
  switch (object.type) {
    case 'CLAS/OC':
      return canHold(object, include);
    case 'INTF/OI':
      return ref.kind === 'interface' && ref.interfaceName === name;
    case 'PROG/P':
      return ref.kind === 'program' && ref.programName === name;
    case 'PROG/I':
      return ref.kind === 'program_include' && ref.includeName === name;
    case 'FUGR/F':
      return ref.kind === 'function_group' && ref.functionGroupName === name;
    case 'FUGR/FF':
      return include === functionModuleInclude(object.group, object.name);
  }
}

/** Spec §1.4 `member`: an include is the object's by the outline, or refused. */
export function member(
  object: SourceObject,
  include: string,
  outline: SourceOutline,
): Located<{ include: string }> {
  if (ownSource(object, include)) return OK({ include });
  const listed = outline.elements.some(
    (element) =>
      element.include === include ||
      element.address?.include === include ||
      element.provisional?.include === include,
  );
  return listed ? OK({ include }) : refuse.includeNotMember(include, object);
}

/** The container's address: given, or decoded from its ref. */
function containerAddress(
  container: InsertContainer,
): (Partial<FullAddress> & { type: string; name: string }) | undefined {
  if ('include' in container) return undefined;
  if ('ref' in container) return decodeRef(container.ref)?.address;
  return container.address;
}

const CLASS_CONTAINERS = new Set(['CLAS/OC', 'CLAS/OCL']);
const INTERFACE_CONTAINERS = new Set(['INTF/OI']);

function containerKind(type: string): 'class' | 'interface' | undefined {
  const kind = programKind(type);
  if (kind === 'PL' || CLASS_CONTAINERS.has(type)) return 'class';
  if (kind === 'PN' || INTERFACE_CONTAINERS.has(type)) return 'interface';
  return undefined;
}

/** The kinds a new element of an insert would be listed as. */
function listedAs(element: InsertElement): (kind: string) => boolean {
  if (element.type === 'method')
    return (other) =>
      ['PLM', 'PNM'].includes(programKind(other) ?? '') ||
      ['CLAS/OM', 'CLAS/OLD', 'INTF/IO'].includes(other);
  const program: Record<string, string> = {
    form: 'PU',
    module: 'PM',
    event: 'PE',
    local_class: 'PL',
    local_interface: 'PN',
  };
  return (other) => programKind(other) === program[element.type];
}

function existing(
  outline: SourceOutline,
  element: InsertElement,
  scope: readonly string[],
): OutlineElement | undefined {
  const matches = listedAs(element);
  return outline.elements.find(
    (each) =>
      matches(each.type) &&
      upper(each.name) === upper(element.name) &&
      each.scope.length === scope.length &&
      each.scope.every(
        (name, index) => upper(name) === upper(scope[index] ?? ''),
      ),
  );
}

/** Spec §1.4 `insertion`, in its order: the container's sides, the new name, the anchors. */
export function insertion(
  scanner: BlockEndScanner,
  container: InsertContainer,
  element: InsertElement,
  options: {
    source: { include: string; text: string };
    outline: SourceOutline;
    located: readonly Located<LocatedPart>[];
  },
): Located<{ container: ContainerBlock; anchors: InsertAnchors }> {
  const { source, outline, located } = options;
  const address = containerAddress(container);
  let block: ContainerBlock;
  let scope: readonly string[];
  if (address === undefined) {
    block = { kind: 'include' };
    scope = [];
  } else {
    const kind = containerKind(address.type);
    const [definition, implementation] = located;
    if (kind === undefined || definition === undefined)
      return refuse.notFound(
        'ref' in container
          ? { ref: container.ref }
          : { address: { type: address.type, name: address.name } },
      );
    if (kind === 'class') {
      if (implementation === undefined)
        return definition.kind === 'ok'
          ? refuse.noEnd(definition.value.address)
          : definition;
      const split = (
        side: Located<LocatedPart>,
        other: Located<LocatedPart>,
      ) =>
        side.kind === 'ok' &&
        other.kind === 'refusal' &&
        other.refusal.code === 'start_mismatch' &&
        other.refusal.field === 'include'
          ? other.refusal.answered_include
          : undefined;
      const answered =
        split(definition, implementation) ?? split(implementation, definition);
      if (answered !== undefined)
        return refuse.spansIncludes([source.include, answered]);
      if (definition.kind !== 'ok') return definition;
      if (implementation.kind !== 'ok') return implementation;
      block = {
        kind: 'class',
        definition: definition.value,
        implementation: implementation.value,
      };
    } else {
      if (definition.kind !== 'ok') return definition;
      block = { kind: 'interface', definition: definition.value };
    }
    scope = [...(address.scope ?? []), address.name];
  }
  const found = existing(outline, element, scope);
  if (found !== undefined)
    return refuse.alreadyExists(
      found.address ??
        found.provisional ?? {
          include: found.include,
          type: found.type,
          name: found.name,
          scope: found.scope,
          side: 'implementation',
        },
    );
  const anchored = scanner.anchors(source.text, block, element);
  if (anchored.kind !== 'ok') return anchored;
  return OK({ container: block, anchors: anchored.anchors });
}
