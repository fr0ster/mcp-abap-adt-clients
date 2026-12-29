# Migrating to 50.0.0

50.0.0 adds two members to `getAtc()`, `loadResult` and `getObjectSet`
(fr0ster/mcp-abap-adt#497), and each reads its answer through a result slot
of its own, as every member does: a parse strategy is the caller's, always.
The two slots are required in `IAtcResults`, which is the one breaking change.
It pairs with `@mcp-abap-adt/adt-clients-legacy` 0.17.0 and
`@mcp-abap-adt/adt-code-analyzer` 0.3.2, which declare `^50.0.0`. The rest is
in [the changelog](../../CHANGELOG.md).

- [An ATC result set names the loaded result and the object set](#an-atc-result-set-names-the-loaded-result-and-the-object-set)

## An ATC result set names the loaded result and the object set

### What changed

`IAtcResults` gains two required slots: `loadedResult`, which `loadResult`
reads its answer through (`PUT /atc/result/worklist/{worklistId}/{displayId}`),
and `objectSet`, which `getObjectSet` reads its answer through
(`/atc/worklists/{worklistId}/{objectSetName}`). `getAtc(results)` and
`new AdtAtc(connection, { logger, results })` take an `IAtcResults`.
`atcDocuments` names both (`rawDocument`).

### What fails

A result set written out slot by slot, without spreading `atcDocuments`, no
longer compiles as `getAtc`'s argument or the constructor's `results`: it
lacks `loadedResult` and `objectSet`. A plain `getAtc()`, and a set that
spreads `atcDocuments`, need nothing.

### Remedy

Spread `atcDocuments`: `getAtc({ ...atcDocuments, findings: myFindings })`.
Or add both slots: `rawDocument` for the document as it came, or a strategy
of your own.
