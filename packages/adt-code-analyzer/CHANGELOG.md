# @mcp-abap-adt/adt-code-analyzer

This package's own changelog. Tags are `adt-code-analyzer-v<version>`.

## [0.3.2] - 2026-12-29

0.3.2, a patch: the API is unchanged.

### Changed

- **2026-12-29 — on `@mcp-abap-adt/adt-clients` `^50.0.0`** (was `^49.0.0`),
  released with it. The analyzer uses only `AdtBatchConnection`, which 50.0.0
  leaves as it was; the break (`IAtcResults`) does not reach it.
- On `@mcp-abap-adt/interfaces-adt` `^34.11.0` (was `^34.2.0`), the version
  this tree builds against and adt-clients 50.0.0 requires.

## [0.3.1] - 2026-12-22

0.3.1, a patch: the API is unchanged.

### Changed

- **Reads with its own internal code; no dependency on
  `@mcp-abap-adt/adt-strategies`.** The outline and navigation shapes its
  answers name (`IOutlineElement`, `IOutlineLink`, `IOutlinePoint`,
  `INavigationTarget`, and `readObjectOutline` / `readNavigationTarget` as
  the types of `AnalyzerReadings`) come from an internal module
  (`dist/readings/`), copied from adt-strategies 0.30.7 and exported from no
  entry point; each read builds its parser, so the analyzer holds no
  module-level state. The emitted declarations differ only in where those
  types are imported from. The readings themselves are still the consumer's,
  passed as `readings`. `fast-xml-parser` (`^5.12.0`, the range
  adt-strategies had) is a dependency now, for the moved code.

## [0.3.0] - 2026-12-21

### Changed

- **A form, a dialog module and a local interface are located by their
  statement, not navigated.** `part` and `interfaces` sent a
  `navigation/target` per form (`PU`), dialog module (`PM`) and local
  interface (`PN`) to learn where it starts; they now read the include the
  element's address names and take the one statement at its top (outside
  every block and macro body) that opens a `FORM`, `MODULE` or `INTERFACE`
  of that name, as a handler is found. Only where the include holds no such
  statement or more than one (a module named for both `INPUT` and
  `OUTPUT`) is the element navigated, as before; the identity check and
  every refusal after it are unchanged. A local class and a local method are
  still navigated. The includes are read before the envelope, and a call
  that navigates nothing sends none. Measured offline on a played program of
  1,900 includes and 5,719 forms and modules: `interfaces` and `part` sent
  5,719 navigations in one envelope, now none; the same 1,900 source reads;
  every answer byte-identical.
  Measured on premise 2026-12-21, read only, the same answers before and
  after: SAPMV45A `interfaces` over its 8,296 elements 2,153 navigations
  before, 35 after (its local classes and methods), `part` by ref 2,131
  before, 13 after, the same 1,403 source reads; RFBILA00 49 navigations
  before, none after.
- **`BlockEndScanner.openings(text)`** (and the `Opening` type) is new: the
  openings of an include, scanned once per call. A scanner spread from
  `blockEndScanner` changes nothing; one written from scratch adds it.

### Fixed

- **A call's targets are matched in proportion to the outline, not to its
  square.** Each target's full address was found by a walk over every
  element of the outline (and a short form's, a local method's siblings and
  an interface's definition likewise); the outline is now indexed once per
  call, each lookup a map's, the first element a walk found still the one
  answered. The navigations queued in a call are kept in a set, not
  searched. Offline, 5,719 targets by full address: 16,356,340 element reads
  and 11.5 s before, 5,719 reads and 0.22 s after; the answers unchanged.

## [0.2.1] - 2026-12-15

### Fixed

- **An include program another object owns is no longer `ref_invalid`.**
  `INCLUDE` may name any include program, and ADT's outline names the
  elements found there under that include's own link. A function group
  refused every program include (SAPLSYSF's RSLSTF00) and every other
  group's function include (a view-maintenance group's SVIM `LSVIM…`), and
  a program include refused every include but itself (MV45ATOP, whose
  outline is SAPMV45A's, names MV45ALCL, MV45AFLI …): those elements were `ref_invalid` `foreign_include`, their
  code missing. A program, a program include and a function group now hold
  any program include and any function include; a function group still
  holds only its own modules, and a class, an interface and a function
  module only their own sources. A program already held any program
  include and now also holds a function include. Measured on premise
  2026-12-15: SYSF 64 parts of 64 (15 `ref_invalid` before), FAGL_SETTINGS
  289 of 289 (282 `ref_invalid` before; with the next fix), MV45ATOP 2163
  parts of 2164 (2136 `ref_invalid` before). The one left is an element in the include's main
  program's own source (an include's outline is its main program's), which
  is in no include program and stays `foreign_include`.
- **An assignment is no block statement.** The scanner took a statement
  for an opener, terminator, event or `INCLUDE` by its first word alone, so
  an assignment to a data object named like a keyword was one: SVIM's
  `CLEAR status-delete. function = pr_funcsafe.` (LSVIMFXP, line 533)
  opened a `FUNCTION` inside a `FORM`, and every element of that include
  was refused `bad_nesting` (57 of FAGL_SETTINGS once its SVIM includes
  were read). A statement whose second word is an assignment operator
  (`=`, `?=`, `+=`, `-=`, `*=`, `/=`, `&&=`) is now an ordinary statement,
  whatever its first word spells (`form`, `method`, `endfunction`,
  `include`, `initialization`, …). Measured on premise 2026-12-15:
  FAGL_SETTINGS 289 parts, no `bad_nesting`.
- **README**: a function group's `INCLUDE` of an include outside the group
  is not always a `sap` gap; ADT served the group's link for the two
  measured on premise (RSLSTF00 under SYSF, LSVIMFXX under FAGL_SETTINGS).

## [0.2.0] - 2026-12-11

On `@mcp-abap-adt/adt-clients` ^49.0.0, `@mcp-abap-adt/adt-strategies`
^0.30.0 and `@mcp-abap-adt/interfaces-adt` ^34.2.0, as 0.1.1.

### Added

- **Abbreviated event handler names are parts** (fr0ster/mcp-abap-adt-clients#352).
  ADT shortens a handler's name in the outline (`AT ... VALUE ... P_A`); such
  an element is now a part with SAP's name as its address and a `ref`, no
  longer `informational` `abbreviated_name`. The scanner matches it by
  `matchesOutlineName`: equality; `...` (a standalone `...` for one or more
  words, `X...` for a word beginning with X and the words after it); R2,
  any word standing for a hyphenated word's first part (e.g. `VALUE` for
  `VALUE-REQUEST`, measured); and the 30-character truncation
  (`TOP-OF-PAGE DURING LINE-SELECT`). R1: the address and the `ref` keep
  SAP's name; `LocatedPart.header` is the handler's identity name as the
  scanner matches it (upper case, blanks collapsed, a `GET <node>` without
  its `FIELDS` list), not the whole statement. The `ref` gains
  `event_names` (the include's handler names in the outline); a 0.1.x
  handler `ref` without it decodes them as `[address.name]`. A handler
  statement the name matches that also fits another, different outline
  name of the same include is refused `abbreviation_ambiguous`
  (`address`, `include`, `lines`). Every `...` name is a part: one the
  rules match to no handler statement is refused `event_not_found` when
  `part` or `expand` reads it, and `not_readable` `abbreviated_name` is no
  longer produced. Measured on premise, 2026-12-11.
- **`expand(object, targets, { outline? })`** (fr0ster/mcp-abap-adt-clients#353),
  active version only: an event handler whose body crosses `INCLUDE`, as an
  `ExpandedPart` `{ address, header, segments, complete }`. A `Segment` is a
  `source` (include, etag, firstLine, lastLine, text) or a `gap`, `sap`
  (with SAP's error) or `not_resolvable`, carrying the `INCLUDE` statement's
  include and line. An included source's segment runs from line 1 to its
  last line, or to the line before the statement that ends the handler in
  it; after an `INCLUDE` the source goes on from the line after the
  statement's period. Expansion is depth-first; a chained `INCLUDE: a, b.`
  expands each entry in order; a handler closed inside an included source
  does not resume in the parent; `INCLUDE … IF FOUND` answered 404 gives
  nothing; a non-handler target is refused `not_readable` `informational`.
  `part` is unchanged and still refuses `crosses_include`.

### Changed

- **The one public-interface widening:** `BlockEndScanner` gained
  `handlerWalk`, `continueWalk` and `resumeWalk` (their `WalkStep`,
  `WalkNext` and `IncludedProgram` types are exported), and `handler` takes
  `eventNames`. A consumer who spreads `...blockEndScanner` changes
  nothing; one who implements the scanner from scratch adds the three walks.

### Not in this scope

- A handler opened inside an include continues, in ABAP, after the `INCLUDE`
  statement in its includer, up to the next handler; the analyzer reads it
  to the include's end. In the measured report the two coincide.
- No `INCLUDE` cycle guard: a cyclic include does not activate, and
  `expand` reads active sources only.
- Segments are line ranges, never cut by columns: a statement on the
  `INCLUDE` statement's line stays in the segment before the include, and a
  statement and the next handler's opener on one line inside an included
  source (`WRITE / 1. AT USER-COMMAND.`) keep that line in the include's
  last segment.
- Nesting is checked per source, before expansion: a processing block
  opened inside an include and closed in its includer
  (`START-OF-SELECTION. … INCLUDE zi. ENDFORM.`, with `FORM f.` in `zi`) is
  refused `unbalanced`.
- In a function group, an `INCLUDE` of a program include outside the group
  is a `sap` gap: the include link is the group's.

## [0.1.1] - 2026-11-29

On `@mcp-abap-adt/adt-clients` ^49.0.0, `@mcp-abap-adt/adt-strategies`
^0.30.0 and `@mcp-abap-adt/interfaces-adt` ^34.2.0, as 0.1.0.

### Fixed

- **Declaration blocks `BEGIN OF <name>` … `END OF <name>`** are located
  whole instead of refused `end_mismatch` (measured on premise and on
  cloud: 2 of `CL_ABAP_TYPEDESCR`'s parts, 87 on cloud and 86 on premise,
  the class's version differing between the two). A declaration whose part
  opens one — `TYPES`, `DATA`, `CONSTANTS`, `STATICS`, `CLASS-DATA`, and
  `TYPES BEGIN OF ENUM | MESH <name>` (ABAP keyword documentation,
  `ABAPTYPES_ENUM`, `ABAPTYPES_MESH`) — runs from its statement's start to
  the period of the statement holding the matching `END OF <name>`: nested,
  chained or as separate statements, `INCLUDE TYPE | STRUCTURE` between;
  when other chain items follow the `END OF`, the part ends at that item
  and `shares` its `statement`. A mismatched name, an `END OF` without its
  `BEGIN OF`, or one left over after the block's `END OF` in its chain is
  `unbalanced`; `BEGIN OF` and `END OF` count only under those five
  keywords; a missing `END OF` is `no_end`. Plain string
  code over the lexer's tokens, no regular expression. Live, read only:
  `CL_ABAP_TYPEDESCR` 87 of 87 on cloud and 86 of 86 on premise (84 of 86
  before), no refusal and no 401.

## [0.1.0] - 2026-11-29

First release (fr0ster/mcp-abap-adt-clients#343, PR B of
fr0ster/mcp-abap-adt#401), read only, on `@mcp-abap-adt/adt-clients` ^49.0.0
(its `getNavigationTarget` with the source body), `@mcp-abap-adt/adt-strategies`
^0.30.0 and `@mcp-abap-adt/interfaces-adt` ^34.2.0 (34.1.0: the navigation
source body; 34.2.0: the cloud `PROG/I` row's `mainPrograms`). Node 22 or
later; its tests on the shared node:test runner of #317. Run live on premise
and on ABAP cloud.

### Added

- **`AdtCodeAnalyzer`**, read only: `outline`, `resolve`, `part` and
  `interfaces`, each by the request sequence of mcp-abap-adt's
  `docs/architecture/SOURCE_PARTS.md` §4.5, building members only through
  its `client` factory and one `AdtBatchConnection` envelope per call.
- **`blockEndScanner`**: the shipped `BlockEndScanner`: a lexer and a block
  scanner of plain string code (no regular expression, no abaplint):
  `locate`, `statement` and `handler`.
- The contracts: `AdtCodeAnalyzerOptions`, `AnalyzerMembers`,
  `BlockEndScanner`, the addresses, the `Located` answers and the refusal
  union `SourcePartRefusal`.
