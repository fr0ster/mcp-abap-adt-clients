/**
 * The contracts' shapes, held by the compiler (plan task 4.2): compiled by
 * `test:check` and the test build, never run. Each `@ts-expect-error` is a
 * shape the contract must refuse; an accepted one would fail the build.
 */
import type {
  AnalyzerRefusal,
  BlockEndScanner,
  FullAddress,
  InterfaceAnswer,
  Located,
  LocatedPart,
  OutlineElement,
  Resolved,
  SourcePartRefusal,
  SourcePartRefusalCode,
  WalkStep,
} from '../../types';

declare const address: FullAddress;
declare const scanner: BlockEndScanner;

// Every analyzer code of spec §1.5, and no other.
const codes: Record<SourcePartRefusalCode, true> = {
  not_found: true,
  ambiguous: true,
  not_readable: true,
  event_count_mismatch: true,
  duplicate_address: true,
  ref_invalid: true,
  start_mismatch: true,
  end_mismatch: true,
  bad_nesting: true,
  unbalanced: true,
  crosses_include: true,
  no_end: true,
  inside_macro: true,
  unlexable: true,
  include_unknown: true,
  event_not_found: true,
  abbreviation_ambiguous: true,
};
void codes;
// @ts-expect-error a code no longer the analyzer's
const libCode: SourcePartRefusalCode = 'get_unclassified';
void libCode;
// @ts-expect-error a lib code is not the analyzer's
const lib: SourcePartRefusalCode = 'source_changed';
void lib;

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
  { code: 'bad_nesting', message: '', address, line: 1, statement: 'FORM' },
  { code: 'unbalanced', message: '', address, line: 1, terminator: 'ENDFORM' },
  { code: 'crosses_include', message: '', address, line: 1 },
  { code: 'no_end', message: '', address },
  { code: 'inside_macro', message: '', address, line: 1 },
  { code: 'unlexable', message: '', include: 'i', line: 1 },
  { code: 'include_unknown', message: '', include: 'i' },
  { code: 'event_not_found', message: '', address, include: 'i' },
  {
    code: 'abbreviation_ambiguous',
    message: '',
    address,
    include: 'i',
    lines: [1],
  },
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
const textCount: SourcePartRefusal = {
  code: 'event_count_mismatch',
  message: '',
  address,
  include: 'i',
  // @ts-expect-error a count is a number
  outline_count: 'one',
  found_count: 2,
};
void [noTarget, badField, badReason, textCount];

// The GET handlers and the outline names are given; a call without them is refused.
scanner.handler('', address, 1, ['GET PERNR'], ['GET PERNR']);
// @ts-expect-error the scanner reads nothing: the outline names are given
scanner.handler('', address, 1, ['GET PERNR']);

// The walks (#353): a step, its end saying whether a statement closed the handler.
const walked = scanner.handlerWalk('', address, 1, [], []);
if (walked.kind === 'ok') {
  // handlerWalk's step always carries the header.
  const header: string = walked.header;
  void header;
}
const headerless: WalkStep = {
  kind: 'ok',
  firstLine: 1,
  lastLine: 1,
  next: { kind: 'end', closed: false },
};
// @ts-expect-error a scanner's handlerWalk must answer the header
const noHeader: BlockEndScanner['handlerWalk'] = () => headerless;
void noHeader;
if (walked.kind === 'ok' && walked.next.kind === 'end') {
  const closed: boolean = walked.next.closed;
  void closed;
}
if (walked.kind === 'ok' && walked.next.kind === 'include') {
  const resumed = scanner.resumeWalk('', address, walked.next.resumeAt, []);
  void resumed;
}
void scanner.continueWalk('', address, []);
// @ts-expect-error continueWalk takes the GET handlers
scanner.continueWalk('', address);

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
