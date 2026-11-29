# @mcp-abap-adt/adt-code-analyzer

This package's own changelog. Tags are `adt-code-analyzer-v<version>`.

## [Unreleased]

First release (to be released as 0.1.0), for fr0ster/mcp-abap-adt#401, on
`@mcp-abap-adt/adt-clients` (its `getNavigationTarget` with the source
body), `@mcp-abap-adt/adt-strategies` and `@mcp-abap-adt/interfaces-adt`
^34.1.0.

### Added

- **`AdtCodeAnalyzer`**: `outline`, `resolve`, `part`, `interfaces`,
  `member` and `insertion`, each by the request sequence of mcp-abap-adt's
  `docs/architecture/SOURCE_PARTS.md` §4.5, building members only through
  its `client` factory and one `AdtBatchConnection` envelope per call.
- **`blockEndScanner`**: the shipped `BlockEndScanner`: a lexer and a block
  scanner of plain string code (no regular expression, no abaplint):
  `locate`, `statement`, `handler` and `anchors`.
- The contracts: `AdtCodeAnalyzerOptions`, `AnalyzerMembers`,
  `BlockEndScanner`, the addresses, the `Located` answers and the refusal
  union `SourcePartRefusal`.
