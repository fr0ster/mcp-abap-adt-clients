/**
 * The analyzer's contracts (spec §1.3) and its refusals (spec §1.5, the
 * analyzer's rows). Each contract lives in the package that accepts it: the
 * scanner, the members and the options here; the calls a tool makes are
 * declared by the consumer (mcp-abap-adt's `CodeAnalyzer`), which this
 * package's `AdtCodeAnalyzer` satisfies structurally.
 */

import type {
  INavigationTarget,
  IOutlinePoint,
  readIncludeContexts,
  readNavigationTarget,
  readObjectOutline,
  readProgramLogicalDatabase,
} from '@mcp-abap-adt/adt-strategies';
import type {
  AdtReadVersion,
  IAdtError,
  IAdtMetadataReadable,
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

/** A position in a source: line from 1, column from 0 (adt-strategies' `IOutlinePoint`). */
export type SourcePoint = IOutlinePoint;

/** What a navigation answer says: the include and the start in it (`readNavigationTarget`). */
export type NavigationStart = INavigationTarget;

/** The outline as adt-strategies' `readObjectOutline` reads it. */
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

/** Why an element is not a part. */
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
      code: 'get_unclassified';
      message: string;
      address: FullAddress;
      include: string;
      line: number;
      reason: 'neither' | 'both' | 'no_context';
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
      code: 'include_not_member';
      message: string;
      include: string;
      object: SourceObject;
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
      code: 'shares_lines';
      message: string;
      address: FullAddress;
      shares: Shares;
    }
  | { code: 'spans_includes'; message: string; includes: [string, string] }
  | {
      code: 'section_missing';
      message: string;
      address: FullAddress;
      section: 'public' | 'protected' | 'private';
    }
  | { code: 'already_exists'; message: string; address: FullAddress };

/** Every analyzer code. */
export type SourcePartRefusalCode = SourcePartRefusal['code'];

/** A refusal of the analyzer's own (spec §1.5). */
export type AnalyzerRefusal = { kind: 'refusal'; refusal: SourcePartRefusal };
/** SAP refused a member's request: that member's failure, unchanged. */
export type SapAnswer = { kind: 'sap'; error: IAdtError };
export type Located<T> = { kind: 'ok'; value: T } | AnalyzerRefusal | SapAnswer;

/** The metadata read of a program (rawDocument): its logical database. */
export type ProgramMetadataReader = IAdtMetadataReadable<
  IProgramConfig,
  string,
  'programName'
>;
/** The metadata read of a program include (rawDocument): its main programs. */
export type IncludeMetadataReader = IAdtMetadataReadable<
  IIncludeConfig,
  string,
  'includeName'
>;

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
  /** The logical-database context: the program's and the include's metadata reads (rawDocument). */
  metadata: {
    program: ProgramMetadataReader;
    include: IncludeMetadataReader;
  };
}

export type AnalyzerMembersFactory = (
  connection: IAbapConnection,
) => AnalyzerMembers;

/**
 * Spec §2.1: what the `GET` rule needs, acquired by the analyzer from the
 * metadata reads (the scanner reads nothing). `unknown`: a program include
 * with no or several `contextRef`s.
 */
export type GetContext =
  | { kind: 'no_logical_database' }
  | { kind: 'logical_database'; name: string }
  | { kind: 'unknown' };

/** What locating a block answers. */
export type LocatedBlock =
  | { kind: 'ok'; firstLine: number; lastLine: number; shares: Shares }
  | AnalyzerRefusal;

/** What an insert needs, all derived from the text the call works on. */
export type InsertElement =
  | {
      type: 'form' | 'module' | 'event' | 'local_class' | 'local_interface';
      name: string;
    }
  | {
      type: 'method';
      name: string;
      section?: 'public' | 'protected' | 'private' | undefined;
    };

export type ContainerBlock =
  | { kind: 'include' }
  | { kind: 'class'; definition: LocatedPart; implementation: LocatedPart }
  | { kind: 'interface'; definition: LocatedPart };

export type InsertAnchors =
  /** After the include's last statement's last line. */
  | { kind: 'include'; afterLine: number }
  /** After the section's last statement; before the ENDCLASS line. */
  | {
      kind: 'class';
      definitionAfterLine: number;
      implementationBeforeLine: number;
    }
  /** Before the ENDINTERFACE line. */
  | { kind: 'interface'; definitionBeforeLine: number };

export interface BlockEndScanner {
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
  /** Where an insert goes in `text`, for a container already located. */
  anchors(
    text: string,
    container: ContainerBlock,
    element: InsertElement,
  ): { kind: 'ok'; anchors: InsertAnchors } | AnalyzerRefusal;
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
   * outline lists in that include.
   */
  handler(
    text: string,
    address: FullAddress,
    outlineCount: number,
    context: GetContext,
  ): LocatedBlock;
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

/** The readings the analyzer applies, from adt-strategies. */
export interface AnalyzerReadings {
  outline: typeof readObjectOutline;
  navigation: typeof readNavigationTarget;
  /** `program:logicalDatabase/program:ref/@adtcore:name`, absent when none. */
  logicalDatabase: typeof readProgramLogicalDatabase;
  /** Every `include:contextRef` of an include's metadata. */
  includeContexts: typeof readIncludeContexts;
}

export interface AdtCodeAnalyzerOptions {
  client: AnalyzerMembersFactory;
  connection: IAbapConnection;
  variant: 'onprem' | 'cloud';
  readings: AnalyzerReadings;
  scanner: BlockEndScanner;
  logger?: ILogger | undefined;
}

/** Where an insert goes: an include, or a class, local class or interface. */
export type InsertContainer =
  | { include: string }
  | { address: FullAddress | ShortAddress }
  | { ref: string };

/** The read version every call takes. */
export type ReadVersion = AdtReadVersion;
