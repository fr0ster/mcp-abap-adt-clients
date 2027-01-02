# mcp-abap-adt-clients

The repository of four packages, each with its README and CHANGELOG in its directory:

- [`packages/interfaces-adt`](packages/interfaces-adt/README.md) — `@mcp-abap-adt/interfaces-adt`,
  the ADT contracts the clients implement: object operations, the ADT type tables per release
  variant, `IAdtResponse` and the error codes. Types and constants only. It is developed here from
  34.9.0 on, with its history from the interfaces repository. It is published first and on its own,
  for a consumer that needs only the contracts;
- [`packages/adt-clients`](packages/adt-clients/README.md) — `@mcp-abap-adt/adt-clients`, the ADT
  clients for SAP ABAP systems;
- [`packages/adt-clients-legacy`](packages/adt-clients-legacy/README.md) —
  `@mcp-abap-adt/adt-clients-legacy`, the clients for legacy systems (SAP_BASIS 7.40,
  measured on 7.40 SP04, over RFC only). It takes `@mcp-abap-adt/adt-clients`
  as a peer, `^50.2.0`; `adt-clients` holds no legacy code, and the consumer declares the system type by
  constructing `AdtClientLegacy` from it;
- [`packages/adt-code-analyzer`](packages/adt-code-analyzer/README.md) —
  `@mcp-abap-adt/adt-code-analyzer`, an ABAP object's source read in parts: its outline, each
  element located in its one include, each piece's interface, over adt-clients' members (read
  only; it depends on adt-clients and is published after it).

The two client packages are typed by the ADT type tables of `@mcp-abap-adt/interfaces-adt`, one per
release variant: on premise, ABAP cloud and SAP_BASIS 7.40 — `adt-clients` 50.3.0 (on
`interfaces-adt` `^34.14.0`) and `adt-clients-legacy` 0.19.0 (on `^34.13.0`).

This root is private and holds only the tools that build, check and publish the packages.

The packages are npm workspaces: one install at the root, one lockfile. Every third-party package
comes from the registry; npm links only the workspace siblings to each other. Install scripts are
denied: `.npmrc` sets `strict-allow-scripts=true` (npm 11.19 or later), and `package.json` lists in
`allowScripts` every dependency of the lockfile that has an install script, each denied.

```bash
npm ci --ignore-scripts     # every package's dependencies
npm run build               # every package
npm run check               # build, type-check, lint, unit tests, packed contents, interfaces-adt guards, publish path
npm run release:publish     # publishes the packages whose version is not on the registry (the owner runs it)
npm run release:publish -- --dry-run   # the plan, and nothing published
```

At the root, `npm test` runs the unit suites of every package and needs no SAP system. The
integration suites run in `packages/adt-clients` against a real system:
[RUNNING_TESTS.md](packages/adt-clients/docs/development/RUNNING_TESTS.md).

Releases are tagged `<package directory>-v<version>` (`interfaces-adt-v<version>`, `adt-clients-v<version>`,
`adt-clients-legacy-v<version>`, `adt-code-analyzer-v<version>`). `release:publish` publishes in `publishOrder` (the root
`package.json`), only from a clean tree whose tags name `HEAD`, and only after `npm run check`
passed.

**A release whose gate is a tested artifact** (adt-clients 46.2.0 was one: its
live gates run against the packed tarballs, not the workspace) is published from those tarballs,
not by `release:publish`, which rebuilds:

1. In a clean checkout whose release tags (`<package directory>-v<version>`)
   all name `HEAD` on a clean tree, build each package from scratch (`rm -rf dist`, then the
   package's `npm run build`), run the root `npm run check`, and `npm pack --json` in each package.
   Record each tarball's `integrity` with the tags' commit. A `dist` built before the tag check is
   never packed.
2. Install the tarballs in a directory outside the workspace, with their other dependencies from
   the registry, and run the live gates there, loading only from that install.
3. The owner publishes the same files, in `publishOrder`:
   `npm publish <tarball>`.
4. After publishing, each `npm view <name>@<version> dist.integrity` equals the recorded value, and
   a clean install from the registry, outside the repository, installs.
