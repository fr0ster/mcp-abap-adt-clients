# @mcp-abap-adt/adt-code-analyzer

This package's own changelog. Tags are `adt-code-analyzer-v<version>`.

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
