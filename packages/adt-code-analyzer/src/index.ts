/**
 * `@mcp-abap-adt/adt-code-analyzer`: an ABAP object's source read whole or
 * in parts over `@mcp-abap-adt/adt-clients`' members — its outline, each
 * element located in its one include, and each piece's interface.
 */

export { AdtCodeAnalyzer } from './AdtCodeAnalyzer';
export { blockEndScanner } from './scanner';
export type {
  AdtCodeAnalyzerOptions,
  AnalyzerMembers,
  AnalyzerMembersFactory,
  AnalyzerReadings,
  AnalyzerRefusal,
  BlockEndScanner,
  DroppedCandidate,
  ElementInterface,
  ExpandedPart,
  FullAddress,
  GetHandlers,
  HandlerWalkStep,
  IncludedProgram,
  IncludeReaders,
  InformationalReason,
  InterfaceAnswer,
  Located,
  LocatedBlock,
  LocatedPart,
  NavigationStart,
  Opening,
  OutlineElement,
  Resolved,
  SapAnswer,
  Segment,
  Shares,
  ShortAddress,
  Side,
  SourceObject,
  SourceOutline,
  SourcePartRefusal,
  SourcePartRefusalCode,
  SourcePoint,
  Target,
  WalkNext,
  WalkStep,
} from './types';
