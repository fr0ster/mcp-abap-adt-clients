/**
 * The contracts' shapes, held by the compiler (plan task 4.2): compiled by
 * `test:check` and the test build, never run. Each `@ts-expect-error` is a
 * shape the contract must refuse; an accepted one would fail the build.
 */
import type {
  AnalyzerRefusal,
  BlockEndScanner,
  FullAddress,
  GetContext,
  InterfaceAnswer,
  Located,
  LocatedPart,
  OutlineElement,
  Resolved,
  SourcePartRefusal,
  SourcePartRefusalCode,
} from '../../types';

declare const address: FullAddress;
declare const scanner: BlockEndScanner;

// Every analyzer code of spec §1.5, and no other.
const codes: Record<SourcePartRefusalCode, true> = {
  not_found: true,
  ambiguous: true,
  not_readable: true,
  get_unclassified: true,
  event_count_mismatch: true,
  duplicate_address: true,
  ref_invalid: true,
  start_mismatch: true,
  end_mismatch: true,
  include_not_member: true,
  bad_nesting: true,
  unbalanced: true,
  crosses_include: true,
  no_end: true,
  inside_macro: true,
  unlexable: true,
  include_unknown: true,
  event_not_found: true,
  shares_lines: true,
  spans_includes: true,
  section_missing: true,
  already_exists: true,
};
void codes;
// @ts-expect-error a lib code is not the analyzer's
const libCode: SourcePartRefusalCode = 'source_changed';
void libCode;

// Each code with its payload; a wrong payload refused.
const accepted: SourcePartRefusal[] = [
  { code: 'not_found', message: '', target: { ref: 'x' } },
  {
    code: 'not_found',
    message: '',
    target: { address: { type: 'PROG/PU', name: 'F' } },
    dropped: [
      {
        address,
        answer: {
          kind: 'refusal',
          refusal: { code: 'no_end', message: '', address },
        },
      },
    ],
  },
  { code: 'ambiguous', message: '', target: { ref: 'x' }, matches: [address] },
  { code: 'not_readable', message: '', address, reason: 'informational' },
  {
    code: 'not_readable',
    message: '',
    type: 'PROG/PNM',
    reason: 'informational',
  },
  {
    code: 'get_unclassified',
    message: '',
    address,
    include: 'i',
    line: 1,
    reason: 'both',
  },
  {
    code: 'event_count_mismatch',
    message: '',
    address,
    include: 'i',
    outline_count: 1,
    found_count: 2,
  },
  { code: 'duplicate_address', message: '', address },
  { code: 'ref_invalid', message: '', reason: 'foreign_include' },
  {
    code: 'start_mismatch',
    message: '',
    address,
    field: 'include',
    line: 1,
    answered_include: 'j',
  },
  {
    code: 'end_mismatch',
    message: '',
    address,
    sap_end_line: 1,
    derived_end_line: 2,
  },
  {
    code: 'include_not_member',
    message: '',
    include: 'i',
    object: { type: 'PROG/P', name: 'P' },
  },
  { code: 'bad_nesting', message: '', address, line: 1, statement: 'FORM' },
  { code: 'unbalanced', message: '', address, line: 1, terminator: 'ENDFORM' },
  { code: 'crosses_include', message: '', address, line: 1 },
  { code: 'no_end', message: '', address },
  { code: 'inside_macro', message: '', address, line: 1 },
  { code: 'unlexable', message: '', include: 'i', line: 1 },
  { code: 'include_unknown', message: '', include: 'i' },
  { code: 'event_not_found', message: '', address, include: 'i' },
  { code: 'shares_lines', message: '', address, shares: 'line' },
  { code: 'spans_includes', message: '', includes: ['a', 'b'] },
  { code: 'section_missing', message: '', address, section: 'public' },
  { code: 'already_exists', message: '', address },
];
void accepted;
// @ts-expect-error not_found carries a target
const noTarget: SourcePartRefusal = { code: 'not_found', message: '' };
const badField: SourcePartRefusal = {
  code: 'start_mismatch',
  message: '',
  address,
  // @ts-expect-error start_mismatch's field is a closed list
  field: 'kind',
  line: 1,
};
const badReason: SourcePartRefusal = {
  code: 'ref_invalid',
  message: '',
  // @ts-expect-error ref_invalid's reason is a closed list
  reason: 'stale',
};
const oneInclude: SourcePartRefusal = {
  code: 'spans_includes',
  message: '',
  // @ts-expect-error spans_includes names two includes
  includes: ['a'],
};
void [noTarget, badField, badReason, oneInclude];

// GetContext's three kinds; a handler call without a context refused.
const contexts: GetContext[] = [
  { kind: 'no_logical_database' },
  { kind: 'logical_database', name: 'F1S' },
  { kind: 'unknown' },
];
void contexts;
// @ts-expect-error a logical database has a name
const unnamed: GetContext = { kind: 'logical_database' };
void unnamed;
scanner.handler('', address, 1, { kind: 'unknown' });
// @ts-expect-error the scanner reads nothing: the context is given
scanner.handler('', address, 1);

// Resolved with its start; OutlineElement.provisional.
const resolved: Resolved = {
  target: { ref: 'r' },
  address,
  ref: 'r',
  start: { include: 'i', start: { line: 1, column: 0 } },
};
void resolved;
const provisional: OutlineElement = {
  type: 'PROG/PLM',
  name: 'M',
  scope: ['LCL'],
  include: 'i',
  readable: true,
  provisional: address,
};
void provisional;

// InterfaceAnswer.elements by index, address optional (a PNM has none).
const answer: InterfaceAnswer = {
  entries: [
    {
      id: 0,
      interface: {
        kind: 'ok',
        value: {
          kind: 'statement',
          include: 'i',
          firstLine: 1,
          lastLine: 1,
          text: 'FORM f.',
        },
      },
    },
  ],
  elements: [
    { index: 0, entry: 0 },
    {
      index: 1,
      entry: 0,
      address: { kind: 'ok', value: { address, ref: 'r' } },
    },
  ],
};
void answer;
// @ts-expect-error an element names its index into the elements given
const noIndex: InterfaceAnswer = { entries: [], elements: [{ entry: 0 }] };
void noIndex;

// part's per-target inner Located; a refusal or SAP's answer in its place.
declare const part: LocatedPart;
const inner: readonly Located<LocatedPart>[] = [
  { kind: 'ok', value: part },
  { kind: 'refusal', refusal: { code: 'no_end', message: '', address } },
  { kind: 'sap', error: { origin: 'refusal', message: 'x' } },
];
void inner;
const refusal: AnalyzerRefusal = {
  kind: 'refusal',
  refusal: { code: 'unlexable', message: '', include: 'i', line: 1 },
};
void refusal;
