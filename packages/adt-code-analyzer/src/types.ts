/**
 * The analyzer's contracts (spec §1.3) and its refusals (spec §1.5, the
 * analyzer's rows). Each contract lives in the package that accepts it: the
 * scanner, the members and the options here; the calls a tool makes are
 * declared by the consumer (mcp-abap-adt's `CodeAnalyzer`), which this
 * package's `AdtCodeAnalyzer` satisfies structurally.
 */

import type {
  AdtReadVersion,
  IAdtError,
  IAdtNavigationTargetReadable,
  IAdtObjectOutlineReadable,
  IAdtReadable,
  IClassConfig,
  IFunctionGroupConfig,
  IFunctionIncludeConfig,
  IFunctionModuleConfig,
  IIncludeConfig,
  IInterfaceConfig,
  ILocalDefinitionsConfig,
  ILocalMacrosConfig,
  ILocalTestClassConfig,
  ILocalTypesConfig,
  IProgramConfig,
} from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import type {
  INavigationTarget,
  readNavigationTarget,
} from './readings/navigation';
import type { IOutlinePoint, readObjectOutline } from './readings/outline';

/** A position in a source: line from 1, column from 0 (`IOutlinePoint`). */
export type SourcePoint = IOutlinePoint;

/** What a navigation answer says: the include and the start in it (`readNavigationTarget`). */
export type NavigationStart = INavigationTarget;

/** The outline as `readObjectOutline` reads it. */
export type ObjectOutlineTree = ReturnType<typeof readObjectOutline>;

/** The object a call is about. */
export type SourceObject =
  | {
      type: 'CLAS/OC' | 'INTF/OI' | 'PROG/P' | 'PROG/I' | 'FUGR/F';
      name: string;
    }
  | { type: 'FUGR/FF'; name: string; group: string };

export type Side = 'definition' | 'implementation';

/** Design §5.0: names exactly one element. */
export interface FullAddress {
  /** The part's one include, its unit (spec §4.1, "One include"). */
  include: string;
  /** `adtcore:type`. */
  type: string;
  /** `adtcore:name`. */
  name: string;
  /** Enclosing names, outermost first. */
  scope: readonly string[];
  side: Side;
  /** An event handler only: its place among that event's handlers in `include`, from 1. */
  occurrence?: number | undefined;
}

/** Resolved only when exactly one readable element matches. */
export type ShortAddress = Pick<FullAddress, 'type' | 'name'> &
  Partial<Omit<FullAddress, 'type' | 'name'>>;

export type Target =
  | { address: FullAddress }
  | { address: ShortAddress }
  | { ref: string };

/**
 * Why an element is not a part. `abbreviated_name` is no longer produced
 * (an abbreviated handler name is a part since 0.2.0); it stays for a
 * consumer that matches it.
 */
export type InformationalReason =
  | 'informational'
  | 'abbreviated_name'
  | 'duplicate_address';

export interface OutlineElement {
  type: string;
  name: string;
  scope: readonly string[];
  include: string;
  /** Class and interface only: the block's lines on this element's side. */
  lines?: { first: number; last: number } | undefined;
  readable: boolean;
  /** Why an element is not a part (absent on parts and on a provisional local method). */
  informational?: { reason: InformationalReason } | undefined;
  /** Readable and canonical only. */
  address?: FullAddress | undefined;
  /** With `address` only. */
  ref?: string | undefined;
  /**
   * A local method's address before `resolve`: its include is the link's,
   * not yet the one SAP names. Internal to the analyzer; only `resolve` (or
   * `interfaces`) turns it into a canonical one.
   */
  provisional?: FullAddress | undefined;
  /** With `provisional` only: the link the local method is navigated by (its `implementationIdentifier`). */
  link?: string | undefined;
  /**
   * With `informational` only, for a duplicate:
   * the address it would have as a part, so a full address names it on
   * every field before it is refused.
   */
  intended?: FullAddress | undefined;
}

export interface SourceOutline {
  /** SAP's outline as it came (a function group: the group's own). */
  document: string;
  /** `readObjectOutline` of `document`. */
  tree: ObjectOutlineTree;
  elements: readonly OutlineElement[];
}

export type Shares = 'none' | 'line' | 'statement';

export interface LocatedPart {
  address: FullAddress;
  include: string;
  /** The include's whole text as read (or as given). */
  text: string;
  /** The read's `etag` header, where SAP sent one. */
  etag?: string | undefined;
  firstLine: number;
  lastLine: number;
  columns?: { start: number; end: number } | undefined;
  shares: Shares;
  /**
   * An event handler's identity name as the scanner matches it, not the
   * whole statement: upper case, blanks collapsed, a `GET <node>` without
   * its `FIELDS` list.
   */
  header?: string | undefined;
}

/**
 * One piece of an expanded handler (#353), in reading order: lines of one
 * source, or an `INCLUDE` that could not be followed. A gap's `include` and
 * `line` are the `INCLUDE` statement's.
 */
export type Segment =
  | {
      kind: 'source';
      /** The source's include link. */
      include: string;
      /** That source's read `etag`, where SAP sent one. */
      etag?: string | undefined;
      firstLine: number;
      lastLine: number;
      /** This segment's lines only. */
      text: string;
    }
  | {
      kind: 'gap';
      include: string;
      line: number;
      /** The included program as the statement names it, in upper case. */
      name: string;
      /** SAP refused the include's read: its failure, unchanged. */
      reason: 'sap';
      error: IAdtError;
    }
  | {
      kind: 'gap';
      include: string;
      line: number;
      name: string;
      /** The object's kind gives the name no include link. */
      reason: 'not_resolvable';
    };

/** An event handler whose body crosses `INCLUDE`, as ordered segments with their origin. */
export interface ExpandedPart {
  address: FullAddress;
  /**
   * The handler's identity name as the scanner matches it, not the whole
   * statement: upper case, blanks collapsed, a `GET <node>` without its
   * `FIELDS` list.
   */
  header: string;
  segments: readonly Segment[];
  /** `false` when any segment is a gap. */
  complete: boolean;
}

/** A short-form candidate that dropped out of resolution, as `not_found` carries it. */
export interface DroppedCandidate {
  address: FullAddress;
  answer: AnalyzerRefusal | SapAnswer;
}

/** Spec §1.5's analyzer rows, one member per code, discriminated on `code`. */
export type SourcePartRefusal =
  | {
      code: 'not_found';
      message: string;
      target: Target;
      dropped?: DroppedCandidate[] | undefined;
    }
  | {
      code: 'ambiguous';
      message: string;
      target: Target;
      matches: FullAddress[];
    }
  | {
      code: 'not_readable';
      message: string;
      address: FullAddress;
      reason: 'informational' | 'abbreviated_name';
    }
  | {
      code: 'not_readable';
      message: string;
      type: string;
      reason: 'informational' | 'abbreviated_name';
    }
  | {
      code: 'event_count_mismatch';
      message: string;
      address: FullAddress;
      include: string;
      outline_count: number;
      found_count: number;
    }
  | { code: 'duplicate_address'; message: string; address: FullAddress }
  | {
      code: 'ref_invalid';
      message: string;
      reason: 'undecodable' | 'foreign_include';
    }
  | {
      code: 'start_mismatch';
      message: string;
      address: FullAddress;
      field: 'include' | 'type' | 'side' | 'name' | 'scope';
      line: number;
      answered_include?: string | undefined;
    }
  | {
      code: 'end_mismatch';
      message: string;
      address: FullAddress;
      sap_end_line: number;
      derived_end_line: number;
    }
  | {
      code: 'bad_nesting';
      message: string;
      address: FullAddress;
      line: number;
      statement: string;
    }
  | {
      code: 'unbalanced';
      message: string;
      address: FullAddress;
      line: number;
      terminator: string;
    }
  | {
      code: 'crosses_include';
      message: string;
      address: FullAddress;
      line: number;
    }
  | { code: 'no_end'; message: string; address: FullAddress }
  | {
      code: 'inside_macro';
      message: string;
      address: FullAddress;
      line: number;
    }
  | { code: 'unlexable'; message: string; include: string; line: number }
  | { code: 'include_unknown'; message: string; include: string }
  | {
      code: 'event_not_found';
      message: string;
      address: FullAddress;
      include: string;
    }
  | {
      code: 'abbreviation_ambiguous';
      message: string;
      address: FullAddress;
      include: string;
      lines: number[];
    };

/** Every analyzer code. */
export type SourcePartRefusalCode = SourcePartRefusal['code'];

/** A refusal of the analyzer's own (spec §1.5). */
export type AnalyzerRefusal = { kind: 'refusal'; refusal: SourcePartRefusal };
/** SAP refused a member's request: that member's failure, unchanged. */
export type SapAnswer = { kind: 'sap'; error: IAdtError };
export type Located<T> = { kind: 'ok'; value: T } | AnalyzerRefusal | SapAnswer;

/**
 * One reader per include shape of spec §2.2, each the `read` atom of that
 * kind's accessor answering the wire response itself (text and headers).
 */
export interface IncludeReaders {
  class: IAdtReadable<IClassConfig, IAdtWireResponse, 'className'>;
  /** `includes/implementations`: `getLocalTypes()`. */
  localTypes: IAdtReadable<ILocalTypesConfig, IAdtWireResponse, 'className'>;
  /** `includes/definitions`: `getLocalDefinitions()`. */
  localDefinitions: IAdtReadable<
    ILocalDefinitionsConfig,
    IAdtWireResponse,
    'className'
  >;
  /** `includes/macros`: `getLocalMacros()`. */
  localMacros: IAdtReadable<ILocalMacrosConfig, IAdtWireResponse, 'className'>;
  /** `includes/testclasses`: `getLocalTestClass()`. */
  localTestClass: IAdtReadable<
    ILocalTestClassConfig,
    IAdtWireResponse,
    'className'
  >;
  interface: IAdtReadable<IInterfaceConfig, IAdtWireResponse, 'interfaceName'>;
  program: IAdtReadable<IProgramConfig, IAdtWireResponse, 'programName'>;
  include: IAdtReadable<IIncludeConfig, IAdtWireResponse, 'includeName'>;
  functionInclude: IAdtReadable<
    IFunctionIncludeConfig,
    IAdtWireResponse,
    'functionGroupName' | 'includeName'
  >;
  functionModule: IAdtReadable<
    IFunctionModuleConfig,
    IAdtWireResponse,
    'functionGroupName' | 'functionModuleName'
  >;
  functionGroup: IAdtReadable<
    IFunctionGroupConfig,
    IAdtWireResponse,
    'functionGroupName'
  >;
}

/** What the analyzer calls, built over a connection it chooses. */
export interface AnalyzerMembers {
  /** rawDocument */
  outline: IAdtObjectOutlineReadable<string>;
  /** rawDocument */
  navigation: IAdtNavigationTargetReadable<string>;
  /** wireItself: text and headers */
  sources: IncludeReaders;
}

export type AnalyzerMembersFactory = (
  connection: IAbapConnection,
) => AnalyzerMembers;

/**
 * The `GET` rule (spec §2.1, the owner's rule): the names of the `GET <node>`
 * handlers the program's outline lists among its events, as SAP writes them.
 * A `GET` statement whose words equal one of them opens a handler; every
 * other `GET` is an ordinary statement and ends nothing. Given by the
 * analyzer from the outline (or a `ref`): the scanner reads nothing.
 */
export type GetHandlers = readonly string[];

/** What locating a block answers. */
export type LocatedBlock =
  | {
      kind: 'ok';
      firstLine: number;
      lastLine: number;
      shares: Shares;
      /** The handler's identity name (as `LocatedPart.header`); set by `handler` alone. */
      header?: string | undefined;
    }
  | AnalyzerRefusal;

/** One include an `INCLUDE` statement names (#353). */
export interface IncludedProgram {
  /** The included program, in upper case. */
  name: string;
  /** `INCLUDE … IF FOUND`: an absent include is no gap. */
  ifFound: boolean;
}

export type WalkNext =
  | {
      kind: 'end';
      /**
       * A statement that opens a handler or a `FORM`, `MODULE`, `FUNCTION`,
       * `CLASS … IMPLEMENTATION` ended the body: the handler is over.
       */
      closed: true;
      /** The closing statement's first line. */
      line: number;
    }
  | {
      kind: 'end';
      /**
       * The source ran out first, so an included source's caller walks on
       * after its `INCLUDE`.
       */
      closed: false;
    }
  | {
      kind: 'include';
      /** Every include the statement names, in order: one unless chained. */
      includes: readonly IncludedProgram[];
      /** The `INCLUDE` statement's line. */
      line: number;
      /** The index of the statement after the `INCLUDE` statement. */
      resumeAt: number;
    };

export type WalkStep =
  | {
      kind: 'ok';
      /**
       * The handler's statement's line on its first step; line 1 on an
       * included source's first step; the line after the `INCLUDE`
       * statement's period on a resumed step.
       */
      firstLine: number;
      /**
       * The last statement's period line (the `INCLUDE` statement's when the
       * step ends there); below `firstLine` when no statement ends after it.
       */
      lastLine: number;
      /** The handler's identity name: `handlerWalk`'s step only. */
      header?: string | undefined;
      next: WalkNext;
    }
  | AnalyzerRefusal;

/** A handler's first step (`handlerWalk`): its `header` always answered. */
export type HandlerWalkStep =
  | (Extract<WalkStep, { kind: 'ok' }> & { header: string })
  | AnalyzerRefusal;

/**
 * A statement that opens a form, a dialog module or a local interface at
 * the top of an include: outside every block and every macro body. A form
 * or a module is located by it, as an event handler is, without a
 * navigation; so is a local interface's definition.
 */
export interface Opening {
  block: 'FORM' | 'MODULE' | 'INTERFACE';
  /** The name it opens, upper case. */
  name: string;
  /** Its first token. */
  start: SourcePoint;
}

export interface BlockEndScanner {
  /**
   * Every {@link Opening} of `text`, in order: the statements a form, a
   * dialog module or a local interface opens by. None when the text does
   * not lex; none after the statement where the nesting walk stops.
   */
  openings(text: string): readonly Opening[];
  /**
   * The block that opens at `start` in `text`: the identity check against
   * `address`, the end derived from `text` (never taken from SAP), the
   * boundary check. `sapEnd` is SAP's end where it gave one (class,
   * interface): a derived end on another line is `end_mismatch`.
   */
  locate(
    text: string,
    start: SourcePoint,
    address: FullAddress,
    sapEnd?: SourcePoint,
  ): LocatedBlock;
  /**
   * The opening statement of the form or module that opens at `start`: the
   * identity check against `address`, then the statement's extent up to its
   * closing period.
   */
  statement(
    text: string,
    start: SourcePoint,
    address: FullAddress,
  ): { kind: 'ok'; start: SourcePoint; end: SourcePoint } | AnalyzerRefusal;
  /**
   * The handler `address` names in `text`, the include the outline names
   * for it: the `address.occurrence`-th handler of that event there, found
   * by its statement, never navigated; its end and its boundary check as
   * any block's. `outlineCount` is how many handlers of that event the
   * outline lists in that include; `getHandlers` the `GET` handlers the
   * outline names; `eventNames` the outline names of every handler in that
   * include, repeats kept. The answer's `header` is the found handler's
   * identity name.
   */
  handler(
    text: string,
    address: FullAddress,
    outlineCount: number,
    getHandlers: GetHandlers,
    eventNames: readonly string[],
  ): LocatedBlock;
  /**
   * The first step of the handler `address` names (#353): as `handler` finds
   * it, its body walked to its end or to a top-level `INCLUDE`, which ends
   * the step instead of being refused. The step carries the `header`.
   */
  handlerWalk(
    text: string,
    address: FullAddress,
    outlineCount: number,
    getHandlers: GetHandlers,
    eventNames: readonly string[],
  ): HandlerWalkStep;
  /**
   * The walk over an included source from its first statement; `address` is
   * the handler's, its `include` the included source's link.
   */
  continueWalk(
    text: string,
    address: FullAddress,
    getHandlers: GetHandlers,
  ): WalkStep;
  /**
   * The walk resumed at statement `resumeAt` (an include step's), the one
   * after an `INCLUDE`; `address`'s `include` names the source walked.
   */
  resumeWalk(
    text: string,
    address: FullAddress,
    resumeAt: number,
    getHandlers: GetHandlers,
  ): WalkStep;
}

/** How an element is called, without reading it. */
export type ElementInterface =
  /** form, module: `text` from the keyword through the period. */
  | {
      kind: 'statement';
      include: string;
      firstLine: number;
      lastLine: number;
      text: string;
    }
  | { kind: 'definition'; part: LocatedPart };

/** Each text once: elements that share a definition name the same entry. */
export interface InterfaceAnswer {
  entries: readonly { id: number; interface: Located<ElementInterface> }[];
  /** One per element asked that has an interface (events, function modules: absent). */
  elements: readonly {
    /** Into the `elements` given. */
    index: number;
    /** Readable elements only (a local method's canonical); a `PNM` has none. */
    address?: Located<{ address: FullAddress; ref: string }> | undefined;
    entry: number;
  }[];
}

/** A target made canonical. */
export interface Resolved {
  target: Target;
  address: FullAddress;
  ref: string;
  /**
   * The navigation answer that resolved a provisional candidate: kept as its
   * start, so `part` does not navigate it again. Absent when no navigation
   * was needed.
   */
  start?: NavigationStart | undefined;
}

/** The readings the analyzer applies, given by the consumer. */
export interface AnalyzerReadings {
  outline: typeof readObjectOutline;
  navigation: typeof readNavigationTarget;
}

export interface AdtCodeAnalyzerOptions {
  client: AnalyzerMembersFactory;
  connection: IAbapConnection;
  variant: 'onprem' | 'cloud';
  readings: AnalyzerReadings;
  scanner: BlockEndScanner;
  logger?: ILogger | undefined;
}

/** The read version every call takes. */
export type ReadVersion = AdtReadVersion;
