/**
 * A program's logical database and an include's main programs, read from
 * their metadata (`GET /sap/bc/adt/programs/programs/<p>`,
 * `GET /sap/bc/adt/programs/includes/<i>`): what the code analyzer's `GET`
 * rule needs to know whether a `GET <node>` can open an event handler.
 *
 * Measured on premise (2026-11-29): an executable program's metadata names
 * its logical database in
 * `<program:logicalDatabase><program:ref adtcore:name="…"/></program:logicalDatabase>`;
 * an include's metadata names its main programs in `include:contextRef`
 * (`adtcore:uri`, `adtcore:name`), with `include:contextRefCount`.
 *
 * Plain parsing: what the document does not state reads as nothing.
 */

import { XMLParser } from 'fast-xml-parser';
import { field, leafText, listOf, parsedOrNothing } from '../parsed';

/** One main program an include names. */
export interface IIncludeContext {
  /** `adtcore:uri` of the program. */
  uri: string;
  /** `adtcore:name` of the program. */
  name: string;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseAttributeValue: false,
  parseTagValue: false,
  processEntities: true,
});

/**
 * `program:logicalDatabase/program:ref/@adtcore:name` of a program's
 * metadata; `undefined` when the document states none.
 */
export function readProgramLogicalDatabase(xml: string): string | undefined {
  if (!xml.trim()) return undefined;
  const parsed: unknown = parsedOrNothing(parser, xml);
  const reference = field(
    field(field(parsed, 'program:abapProgram'), 'program:logicalDatabase'),
    'program:ref',
  );
  const name = leafText(field(reference, '@_adtcore:name'));
  return name === undefined || name === '' ? undefined : name;
}

/** Every `include:contextRef` of an include's metadata, in document order. */
export function readIncludeContexts(xml: string): IIncludeContext[] {
  if (!xml.trim()) return [];
  const parsed: unknown = parsedOrNothing(parser, xml);
  const contexts: IIncludeContext[] = [];
  for (const reference of listOf(
    field(field(parsed, 'include:abapInclude'), 'include:contextRef'),
  )) {
    const uri = leafText(field(reference, '@_adtcore:uri'));
    const name = leafText(field(reference, '@_adtcore:name'));
    if (uri !== undefined && name !== undefined) contexts.push({ uri, name });
  }
  return contexts;
}
