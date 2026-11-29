/**
 * The analyzer's refusals (spec §1.5), each built with its fixed words plus
 * its payload's values; never SAP's text.
 */

import type {
  AnalyzerRefusal,
  DroppedCandidate,
  FullAddress,
  GetContext,
  Shares,
  ShortAddress,
  SourceObject,
  SourcePartRefusal,
  Target,
} from './types';

function wrap(refusal: SourcePartRefusal): AnalyzerRefusal {
  return { kind: 'refusal', refusal };
}

/** An address in words: its type, its scope and name, its side, its include. */
export function describeAddress(address: FullAddress | ShortAddress): string {
  const scope = address.scope?.length ? `${address.scope.join('/')}/` : '';
  const side = address.side === undefined ? '' : ` (${address.side})`;
  const occurrence =
    address.occurrence === undefined ? '' : ` #${address.occurrence}`;
  const include = address.include === undefined ? '' : ` in ${address.include}`;
  return `${address.type} ${scope}${address.name}${occurrence}${side}${include}`;
}

function describeTarget(target: Target): string {
  return 'ref' in target ? 'the ref given' : describeAddress(target.address);
}

export const refuse = {
  notFound(target: Target, dropped?: DroppedCandidate[]): AnalyzerRefusal {
    const base = {
      code: 'not_found' as const,
      message: `No readable element matches ${describeTarget(target)}`,
      target,
    };
    return wrap(dropped === undefined ? base : { ...base, dropped });
  },
  ambiguous(target: Target, matches: FullAddress[]): AnalyzerRefusal {
    return wrap({
      code: 'ambiguous',
      message: `${matches.length} readable elements match ${describeTarget(target)}: ${matches.map(describeAddress).join('; ')}`,
      target,
      matches,
    });
  },
  notReadableAddress(
    address: FullAddress,
    reason: 'informational' | 'abbreviated_name',
  ): AnalyzerRefusal {
    return wrap({
      code: 'not_readable',
      message: `${describeAddress(address)} is not a part (${reason})`,
      address,
      reason,
    });
  },
  notReadableType(
    type: string,
    reason: 'informational' | 'abbreviated_name',
  ): AnalyzerRefusal {
    return wrap({
      code: 'not_readable',
      message: `An element of type ${type} is not a part (${reason})`,
      type,
      reason,
    });
  },
  getUnclassified(
    address: FullAddress,
    line: number,
    reason: 'neither' | 'both' | 'no_context',
  ): AnalyzerRefusal {
    return wrap({
      code: 'get_unclassified',
      message: `The GET statement at line ${line} of ${address.include} cannot be classified (${reason}), so the end of ${describeAddress(address)} is not known`,
      address,
      include: address.include,
      line,
      reason,
    });
  },
  eventCountMismatch(
    address: FullAddress,
    outlineCount: number,
    foundCount: number,
  ): AnalyzerRefusal {
    return wrap({
      code: 'event_count_mismatch',
      message: `The outline lists ${outlineCount} handler(s) of ${address.name} in ${address.include}, the include holds ${foundCount}`,
      address,
      include: address.include,
      outline_count: outlineCount,
      found_count: foundCount,
    });
  },
  duplicateAddress(address: FullAddress): AnalyzerRefusal {
    return wrap({
      code: 'duplicate_address',
      message: `Two elements of the outline have the address ${describeAddress(address)}`,
      address,
    });
  },
  refInvalid(reason: 'undecodable' | 'foreign_include'): AnalyzerRefusal {
    return wrap({
      code: 'ref_invalid',
      message:
        reason === 'undecodable'
          ? 'The ref does not decode to an address'
          : "The ref's include is not one this object can hold",
      reason,
    });
  },
  startMismatch(
    address: FullAddress,
    field: 'include' | 'type' | 'side' | 'name' | 'scope',
    line: number,
    answeredInclude?: string,
  ): AnalyzerRefusal {
    const base = {
      code: 'start_mismatch' as const,
      message:
        answeredInclude === undefined
          ? `The start found at line ${line} is not ${describeAddress(address)}: its ${field} differs`
          : `The start of ${describeAddress(address)} was answered in another include, ${answeredInclude}`,
      address,
      field,
      line,
    };
    return wrap(
      answeredInclude === undefined
        ? base
        : { ...base, answered_include: answeredInclude },
    );
  },
  endMismatch(
    address: FullAddress,
    sapEndLine: number,
    derivedEndLine: number,
  ): AnalyzerRefusal {
    return wrap({
      code: 'end_mismatch',
      message: `SAP ends ${describeAddress(address)} at line ${sapEndLine}, its text at line ${derivedEndLine}`,
      address,
      sap_end_line: sapEndLine,
      derived_end_line: derivedEndLine,
    });
  },
  includeNotMember(include: string, object: SourceObject): AnalyzerRefusal {
    return wrap({
      code: 'include_not_member',
      message: `${include} is not a source of ${object.type} ${object.name}`,
      include,
      object,
    });
  },
  badNesting(
    address: FullAddress,
    line: number,
    statement: string,
  ): AnalyzerRefusal {
    return wrap({
      code: 'bad_nesting',
      message: `${statement} at line ${line} of ${address.include} is not permitted where it stands`,
      address,
      line,
      statement,
    });
  },
  unbalanced(
    address: FullAddress,
    line: number,
    terminator: string,
  ): AnalyzerRefusal {
    return wrap({
      code: 'unbalanced',
      message: `${terminator} at line ${line} of ${address.include} closes no open block of its own`,
      address,
      line,
      terminator,
    });
  },
  crossesInclude(address: FullAddress, line: number): AnalyzerRefusal {
    return wrap({
      code: 'crosses_include',
      message: `An INCLUDE at line ${line} lies inside ${describeAddress(address)}`,
      address,
      line,
    });
  },
  noEnd(address: FullAddress): AnalyzerRefusal {
    return wrap({
      code: 'no_end',
      message: `${describeAddress(address)} has no end before the include ends`,
      address,
    });
  },
  insideMacro(address: FullAddress, line: number): AnalyzerRefusal {
    return wrap({
      code: 'inside_macro',
      message: `The start of ${describeAddress(address)} at line ${line} lies inside a macro body`,
      address,
      line,
    });
  },
  unlexable(include: string, line: number): AnalyzerRefusal {
    return wrap({
      code: 'unlexable',
      message: `${include} cannot be lexed: line ${line} leaves a literal, a template or a statement open`,
      include,
      line,
    });
  },
  includeUnknown(include: string): AnalyzerRefusal {
    return wrap({
      code: 'include_unknown',
      message: `${include} has no include shape this analyzer reads`,
      include,
    });
  },
  eventNotFound(address: FullAddress): AnalyzerRefusal {
    return wrap({
      code: 'event_not_found',
      message: `${describeAddress(address)}: no such handler statement in ${address.include}`,
      address,
      include: address.include,
    });
  },
  sharesLines(address: FullAddress, shares: Shares): AnalyzerRefusal {
    return wrap({
      code: 'shares_lines',
      message: `${describeAddress(address)} shares its ${shares} with another statement`,
      address,
      shares,
    });
  },
  spansIncludes(includes: [string, string]): AnalyzerRefusal {
    return wrap({
      code: 'spans_includes',
      message: `The container lies in two includes, ${includes[0]} and ${includes[1]}`,
      includes,
    });
  },
  sectionMissing(
    address: FullAddress,
    section: 'public' | 'protected' | 'private',
  ): AnalyzerRefusal {
    return wrap({
      code: 'section_missing',
      message: `${describeAddress(address)} has no ${section} section`,
      address,
      section,
    });
  },
  alreadyExists(address: FullAddress): AnalyzerRefusal {
    return wrap({
      code: 'already_exists',
      message: `${describeAddress(address)} exists already`,
      address,
    });
  },
};

/** The context in words, for a log line. */
export function describeContext(context: GetContext): string {
  return context.kind === 'logical_database'
    ? `logical database ${context.name}`
    : context.kind;
}
