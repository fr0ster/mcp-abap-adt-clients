# @mcp-abap-adt/adt-code-analyzer

This package's own changelog. Tags are `adt-code-analyzer-v<version>`.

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
