# @mcp-abap-adt/adt-code-analyzer

An ABAP object's source read whole or in parts, over the members of
[`@mcp-abap-adt/adt-clients`](https://www.npmjs.com/package/@mcp-abap-adt/adt-clients):
the object's outline, each element located in its one include, and each
piece's interface — without holding the whole object.

The package is being built (first release 0.1.0); this README is completed
with it.

## Tests

The tests run on `node:test`: `npm test` compiles `src` with
`tsconfig.test.json` into `.test-build/` and runs every compiled `*.test.js`
there (`tools/run-tests.mjs`). This setup is **temporary**: it is replaced by
the repository's shared runner (`tools/node-test/runner.mjs`,
fr0ster/mcp-abap-adt-clients#317) once that lands.
