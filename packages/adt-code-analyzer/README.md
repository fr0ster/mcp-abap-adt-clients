# @mcp-abap-adt/adt-code-analyzer

An ABAP object's source read whole or in parts, over the members of
[`@mcp-abap-adt/adt-clients`](https://www.npmjs.com/package/@mcp-abap-adt/adt-clients):
the object's outline, each element located in its one include, and each
piece's interface, without holding the whole object.

It reads only: it summarises an object (the outline with each piece's
interface) and reads separate parts. It has no write path.

It is a composer above adt-clients' one-request members, not a member of
any client: it builds no request and writes no ADT address. Every request it
causes is a member's (`getObjectOutline`, `getNavigationTarget`, an include's
source read), and the navigations of one call travel in one
`/sap/bc/adt/communication/batch` envelope (adt-clients'
`AdtBatchConnection`). No regular expression, no abaplint, no timer, no
cache, no hash: what it answers is computed from what SAP answered to the
call.

The design is `docs/architecture/SOURCE_PARTS.md` of
[mcp-abap-adt](https://github.com/fr0ster/mcp-abap-adt), whose lib calls this
package through its own `CodeAnalyzer` contract; `AdtCodeAnalyzer`
satisfies it structurally.

## Use

> The examples import their readings from `./readings`: the reading of an answer is yours, and the analyzer takes them from you. The reference readings they name are in the source of the last `@mcp-abap-adt/adt-strategies` (0.30.7), at [tag `adt-strategies-v0.30.7`](https://github.com/fr0ster/mcp-abap-adt-clients/tree/adt-strategies-v0.30.7/packages/adt-strategies/src): copy what you use.

```ts
import {
  AdtClientOnPrem,
  classDocuments,
  functionGroupDocuments,
  functionIncludeDocuments,
  functionModuleDocuments,
  includeDocuments,
  interfaceDocuments,
  programDocuments,
  wireItself,
} from '@mcp-abap-adt/adt-clients';
import { readNavigationTarget, readObjectOutline } from './readings'; // your own strategies
import {
  AdtCodeAnalyzer,
  type AnalyzerMembersFactory,
  blockEndScanner,
} from '@mcp-abap-adt/adt-code-analyzer';

// The members the analyzer calls, over any connection it is given (the
// plain one, or its envelope): the documents as they came for the outline
// and the navigation, the wire answer itself (text and etag) for a source.
const members: AnalyzerMembersFactory = (connection) => {
  const client = new AdtClientOnPrem(connection, undefined, {});
  return {
    outline: client.getUtils(),
    navigation: client.getUtils(),
    sources: {
      class: client.getClass({ ...classDocuments, source: wireItself }),
      localTypes: client.getLocalTypes({ ...classDocuments, source: wireItself }),
      localDefinitions: client.getLocalDefinitions({ ...classDocuments, source: wireItself }),
      localMacros: client.getLocalMacros({ ...classDocuments, source: wireItself }),
      localTestClass: client.getLocalTestClass({ ...classDocuments, source: wireItself }),
      interface: client.getInterface({ ...interfaceDocuments, source: wireItself }),
      program: client.getProgram({ ...programDocuments, source: wireItself }),
      include: client.getInclude({ ...includeDocuments, source: wireItself }),
      functionInclude: client.getFunctionInclude({ ...functionIncludeDocuments, source: wireItself }),
      functionModule: client.getFunctionModule({ ...functionModuleDocuments, source: wireItself }),
      functionGroup: client.getFunctionGroup({ ...functionGroupDocuments, source: wireItself }),
    },
  };
};

const analyzer = new AdtCodeAnalyzer({
  client: members,
  connection,
  variant: 'onprem',
  readings: { outline: readObjectOutline, navigation: readNavigationTarget },
  scanner: blockEndScanner,
});

const object = { type: 'PROG/P', name: 'ZREPORT' } as const;
const outline = await analyzer.outline(object, { version: 'active' });
const parts = await analyzer.part(
  object,
  [
    { address: { type: 'PROG/PU', name: 'CALC' } },
    { address: { type: 'PROG/PE', name: 'START-OF-SELECTION', occurrence: 1 } },
  ],
  { version: 'active' },
);
```

Every answer is a `Located<T>`: `{ kind: 'ok', value }`, the analyzer's own
refusal `{ kind: 'refusal', refusal }`, or SAP's refusal of a member's
request `{ kind: 'sap', error }`, unchanged. A call-level refusal is the
outer `Located`; one target's or element's is its own inner `Located`,
beside the others' answers. SAP refusing the envelope as a whole is the
call's answer.

## The calls

| Call | Answers | Requests, in order |
|---|---|---|
| `outline(object, { version })` | SAP's document, its tree (`readObjectOutline`) and every element with its status: a part with its canonical `address` and `ref`; a local method `provisional`; an informational element with its `informational.reason` | `GET <object>/objectstructure`; a function group: its own, then its first listed include's; a function module: none |
| `resolve(object, targets, { version, outline })` | each target made canonical, a local method's navigation answer kept as its `start` | one envelope with the short forms' provisional local methods and their siblings |
| `part(object, targets, { version, outline? })` | each target located in its one include: the include's text and `etag`, the element's first and last line, whether it `shares` a line or a statement | the outline when a target needs it; the link include of a local class's definition (its navigation's body); the include of each form, dialog module and local interface (located by its statement); **one** envelope with every navigation left; one source `GET` per include not yet read; with `outline` given, no outline read |
| `expand(object, targets, { outline? })` | each handler target as an `ExpandedPart` `{ address, header, segments, complete }`: the handler as ABAP assembles it across `INCLUDE`, every segment with its origin. Active version only | the outline when a target needs it; no navigation: a handler is found by its statement; then one source `GET` per include not yet read, the handler's and every `INCLUDE`'s |
| `interfaces(object, elements, { version, outline })` | how each kept element is called: a form's or a module's opening statement, a local class's or interface's definition, a method's declaration; each text once | the link includes of the local classes needed; the include of each form, dialog module and local interface (located by its statement); one envelope with the navigations left; one source `GET` per include not yet read |

**One include holds a part.** What is read, navigated and located for an
element is its address's include; a navigation answered in another include
is refused (`start_mismatch` `include`), never followed. A local method's
include is the one SAP's navigation names for its implementation, which
the outline's link may not name (a function group's `…D01` link answered in
`…P01`): the outline keeps it `provisional`, and `resolve`, `part` and
`interfaces` make it canonical. Pass an outline back as `outline()`
answered it: a provisional element's navigation link is kept for that very
object.

**A form, a dialog module and a local interface are located by their
statement** (0.3.0), as a handler is: in the include their address names,
the one statement at its top — outside every block and every macro body —
that opens a `FORM`, a `MODULE` or an `INTERFACE` (not `DEFERRED` / `LOAD`)
of that name. Each include is scanned once per call (`openings`). Only where
the include holds no such statement, or more than one (a module named for
both `INPUT` and `OUTPUT`), is the element navigated, as before 0.3.0; the
identity check at the start found, and every refusal after it, are those of
a navigated start. A local class (either side) and a local method are still
navigated: SAP's outline does not name the include of a local class's
definition or of a method's implementation.

**The outline is indexed once per call.** `resolve`, `part`, `expand` and
`interfaces` look each target up in maps built from the outline in one
pass, so a call's work grows with the targets plus the outline, not with
their product (measured offline, 0.3.0: 5,719 targets on a played program
of 1,900 includes, 16,356,340 element reads before, 5,719 after).

**An event is never navigated.** A handler is found by the scanner, by its
statement, in the include the outline names, as the `occurrence`-th handler
of that event there. A `GET <node>` is a handler only where the outline
names it among the program's events (`GET PERNR`): its name is
`GET <node>`, with `LATE` when present, without the `FIELDS` list; every
other `GET` is ordinary.

**`header`** (`LocatedPart.header`, `ExpandedPart.header`) is the
handler's identity name as the scanner matches it, not the whole statement:
upper case, blanks collapsed, a `GET <node>` without its `FIELDS` list
(`AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A`, where the outline's name is
SAP's abbreviated `AT ... VALUE ... P_A`); the address and the `ref` keep
SAP's name.

**`expand` follows `INCLUDE`.** `part` still refuses a handler that holds an
`INCLUDE` (`crosses_include`): a part is one range of one include, and a
write needs exactly that. `expand` reads such a handler, active version
only (it takes no `version`), as ordered `Segment`s:

- a `source` segment: `include`, `etag`, `firstLine`, `lastLine` and the
  `text` of those lines of that source. The root runs from the handler's
  statement through the `INCLUDE` statement's line. An included source's
  segment starts at line 1 and runs to its last line, or, when a statement
  in it ends the handler, to the line before that statement, so its comment
  lines stay. After the `INCLUDE`, the source goes on from the line after
  the statement's period to the handler's end. In the root, a step with no
  statement gives no segment;
- a `gap` where an include could not be read, with the `INCLUDE`
  statement's `include`, `line` and `name`: `reason: 'sap'` carries SAP's
  `error` unchanged, `reason: 'not_resolvable'` means the object's kind
  gives the name no include link. Any gap makes `complete` `false`.

Expansion is depth-first: an `INCLUDE` inside an included source is
expanded the same way, and a chained `INCLUDE: a, b.` expands each entry in
order. A statement inside an included source that ends the handler (the next
event, `FORM`, `MODULE`, `FUNCTION`, `CLASS … IMPLEMENTATION`) ends it there
and the parent does not resume. `INCLUDE <name> IF FOUND` answered 404 gives
nothing and is no gap. A target that is no handler is refused
`not_readable` (`informational`). There is no `INCLUDE` cycle guard: a
cyclic include does not activate, and only active sources are read.

Limitations of `expand`:

- **Segments are line ranges**, never cut by columns. A statement on the
  same line after `INCLUDE x.` (`INCLUDE x. WRITE b.`) stays in the segment
  that ends with the `INCLUDE` line, and the source goes on from the next
  line, so no line appears twice. Likewise, a statement and the next
  handler's opener on one line inside an included source
  (`WRITE / 1. AT USER-COMMAND.`) keep that line in the include's last
  segment.
- **Nesting is checked per source, before expansion.** A processing block
  opened inside an include and closed in its includer
  (`START-OF-SELECTION. … INCLUDE zi. ENDFORM.`, with `FORM f.` in `zi`) is
  refused `unbalanced`.
- **A function group reads every `INCLUDE` as one of its own includes.**
  The include link is the group's (`…/functions/groups/<group>/includes/<name>`),
  also for an include outside the group, and the segment names that link,
  not the outline's. Where ADT refuses that read the gap is `sap`; on
  premise it served the two measured (2026-12-15): `…/sysf/includes/rslstf00`
  (the program include RSLSTF00) and `…/fagl_settings/includes/lsvimfxx`
  (SVIM's LSVIMFXX).

**The end is derived, always.** SAP's block end (a class's and an
interface's positions) is only compared: another line is `end_mismatch`.

## The seams

- **The whole analyzer**: mcp-abap-adt's lib takes any object with these
  calls (its `codeAnalyzer` option).
- **The members** (`client`): any factory that builds the interfaces-adt
  atoms over the connection it is given.
- **The scanner** (`scanner`): any `BlockEndScanner`. A consumer replaces it
  alone and keeps the rest. 0.2.0 widened this interface: `handler` takes
  `eventNames`, and `handlerWalk`, `continueWalk` and `resumeWalk` (with the
  `WalkStep`, `WalkNext` and `IncludedProgram` types) are new members. A
  consumer who spreads `...blockEndScanner`, as below, changes nothing; one
  who implements the scanner from scratch adds the three walks. `expand`
  uses the three walks, not `handler`, so a consumer who overrides `handler`
  alone changes `part` only. 0.3.0 adds `openings(text)` (the `Opening`
  type): a consumer who spreads `...blockEndScanner` changes nothing; one who
  implements the scanner from scratch adds it (answering `[]` navigates
  every form, module and local interface, as 0.2.x did).

```ts
import { type BlockEndScanner, blockEndScanner } from '@mcp-abap-adt/adt-code-analyzer';

// Refuse every part of a generated include; locate everything else as shipped.
const scanner: BlockEndScanner = {
  ...blockEndScanner,
  locate(text, start, address, sapEnd) {
    if (text.startsWith('* GENERATED'))
      return {
        kind: 'refusal',
        refusal: { code: 'unlexable', message: 'a generated include', include: address.include, line: 1 },
      };
    return blockEndScanner.locate(text, start, address, sapEnd);
  },
};
```

## The closed tables

- **Parts** (design §4.5): a class's or an interface's element with a block
  position, on the sides SAP positions; a form (`PU`), a dialog module
  (`PM`), a local class (`PL`, both sides), a local method (`PLM`), a local
  interface (`PN`), an event handler (`PE`, by occurrence, an abbreviated
  name (`...`) included, see the matching rules below), a function module
  (`FUGR/FF`, its whole source). Everything else is informational: a local
  interface method (`PNM`), a local class's event (`PLE`), data, types,
  includes, the text pool.
- **Blocks** (`src/scanner/blocks.ts`): `FORM`, `MODULE`, `FUNCTION`,
  `METHOD`, `CLASS … DEFINITION` (not `DEFERRED`, `LOAD`, `LOCAL FRIENDS`),
  `CLASS … IMPLEMENTATION` (holding `METHOD`s only), `INTERFACE` (not
  `DEFERRED`, `LOAD`), each closed by its own terminator; macro bodies
  skipped. A keyword counts only as a statement's first word, and a
  statement whose second word is an assignment operator (`=`, `?=`, `+=`,
  `-=`, `*=`, `/=`, `&&=`) is an assignment, whatever its first word spells
  (`function = pr_funcsafe.` opens nothing, nor does `endform = 1.` close
  anything, nor `initialization = 1.` start a handler).
- **Event statements** (`src/scanner/events.ts`): `LOAD-OF-PROGRAM`,
  `INITIALIZATION`, `AT SELECTION-SCREEN …`, `START-OF-SELECTION`,
  `END-OF-SELECTION`, `TOP-OF-PAGE …`, `END-OF-PAGE`, `AT LINE-SELECTION`,
  `AT USER-COMMAND`, `AT PF<nn>`, and a `GET <node>` the outline names. A
  handler ends before the next one or a `FORM`, `MODULE`, `FUNCTION` or
  `CLASS … IMPLEMENTATION`.
- **Abbreviated handler names** (`matchesOutlineName`, measured on premise
  2026-12-11): the scanner matches an outline name to the handler statements
  of its include word by word, case-insensitive, blanks collapsed: equality;
  `...` (a standalone `...` stands for one or more words, `X...` for a word
  beginning with X and the words after it); any word standing for a
  hyphenated word's first part (e.g. `VALUE` for `VALUE-REQUEST`); and the
  30-character truncation (a name of exactly 30 characters is the beginning
  of the statement's header). A handler statement the name matches that
  also fits another, different outline name of the same include is
  refused `abbreviation_ambiguous`. Every `...` name is a part; one the
  rules match to no handler statement is refused `event_not_found` when
  `part` or `expand` reads it (`not_readable` `abbreviated_name` is no
  longer produced).

  | Statement | Outline name |
  |---|---|
  | `AT SELECTION-SCREEN ON p_b` | `AT ... ON P_B` |
  | `AT SELECTION-SCREEN ON RADIOBUTTON GROUP g1` | `AT ... RADIOBUTTON... G1` |
  | `AT SELECTION-SCREEN ON VALUE-REQUEST FOR p_a` | `AT ... VALUE ... P_A` |
  | `AT SELECTION-SCREEN ON HELP-REQUEST FOR p_a` | `AT ... HELP ... P_A` |
  | `AT SELECTION-SCREEN ON BLOCK b1` | `AT ... ON BLOCK B1` |
  | `AT SELECTION-SCREEN ON END OF s_c` | `AT ... ON END OF S_C` |
  | `AT SELECTION-SCREEN ON EXIT-COMMAND` | `AT ... ON EXIT-COMMAND` |
  | `TOP-OF-PAGE DURING LINE-SELECTION` | `TOP-OF-PAGE DURING LINE-SELECT` (30 characters) |
  | `AT SELECTION-SCREEN`, `… OUTPUT`, `AT LINE-SELECTION`, `AT USER-COMMAND`, `START-OF-SELECTION`, `END-OF-SELECTION` | unchanged |

- **Class and interface codes** (`src/scanner/identity.ts`): `CLAS/OC` and
  `CLAS/OCL` are `CLASS` blocks, `INTF/OI` an `INTERFACE` block; `CLAS/OM`,
  `CLAS/OLD` and `INTF/IO` methods; any other positioned element a
  declaration.
- **Declaration blocks** (`src/scanner/declarationBlock.ts`): a declaration
  whose part opens `BEGIN OF <name>` (`TYPES`, `DATA`, `CONSTANTS`,
  `STATICS`, `CLASS-DATA`; `TYPES BEGIN OF ENUM | MESH <name>`) ends at the
  period of the statement holding its matching `END OF <name>`, nested,
  chained or as separate statements, `INCLUDE TYPE | STRUCTURE` between; a
  mismatched name, an `END OF` without its `BEGIN OF` or one left over
  after the block's `END OF` in its chain is `unbalanced` (`BEGIN OF` and
  `END OF` count only under those five keywords), a
  missing `END OF` `no_end`. Any other declaration ends at its statement's
  period, or at its item in a chain.
- **Include shapes** (`src/includes.ts`): a class's `source/main` and
  `includes/{implementations,definitions,macros,testclasses}`; an
  interface's, a program's and a program include's `source/main`; a
  function group's includes and modules, and its `source/main`.
- **Which includes an object holds** (a `ref`'s include, else `ref_invalid`
  `foreign_include`): a class its own source and local includes; an
  interface and a function module their own source; a program its own
  source, a function group its own modules, a program include its own
  source — and each of these three any include program, because `INCLUDE`
  may name any: a program include or another group's function include
  (SAPLSYSF includes RSLSTF00, a view-maintenance group SVIM's `LSVIM…`).

## The refusals

Each refusal is `{ code, message, …payload }`, its words fixed plus the
payload's values, never SAP's text:

| Code | Payload |
|---|---|
| `not_found` | `target`, `dropped?` (a short form's candidates SAP refused) |
| `ambiguous` | `target`, `matches` |
| `not_readable` | `address` or `type`, `reason` (`informational`; `abbreviated_name` is no longer produced since 0.2.0, the type keeps it) |
| `duplicate_address` | `address` |
| `event_count_mismatch` | `address`, `include`, `outline_count`, `found_count` |
| `event_not_found` | `address`, `include` |
| `abbreviation_ambiguous` | `address`, `include`, `lines` |
| `ref_invalid` | `reason` (`undecodable` \| `foreign_include`) |
| `start_mismatch` | `address`, `field` (`include` \| `type` \| `side` \| `name` \| `scope`), `line`, `answered_include?` |
| `end_mismatch` | `address`, `sap_end_line`, `derived_end_line` |
| `bad_nesting` | `address`, `line`, `statement` |
| `unbalanced` | `address`, `line`, `terminator` |
| `crosses_include` | `address`, `line` |
| `no_end` | `address` |
| `inside_macro` | `address`, `line` |
| `unlexable` | `include`, `line` |
| `include_unknown` | `include` |

## A `ref`

The outline's `ref` for an element is base64url of the UTF-8 JSON
`{ v: 1, address, link, position?, handlers?, get_handlers?, event_names? }`
(`event_names`: the outline names of the handlers in a handler's include; a
0.1.x handler ref without it reads as its own name); a `part` by `ref` alone
reads no outline. The model reads nothing inside one.

## Tests

The tests run on `node:test` through the repository's shared runner
(`tools/node-test/runner.mjs`): `npm test` builds them into `.test-build/`
and runs the `unit` entry (`tools/test-entries.json`). The call tests run
over a recording connection with adt-clients' own members, the fixtures of
`src/__tests__/fixtures/` (shapes measured on premise) and adt-clients'
recorded corpus. The live test (`src/__tests__/integration/onprem.test.ts`)
runs only on premise, named by its session file:

```bash
npm run test:build && node tools/run-tests.mjs --entry unit \
  --env ANALYZER_LIVE_ENV=$HOME/.config/mcp-abap-adt/sessions/<system>.env \
  --env ANALYZER_LIVE_SYSTEM=onprem src/__tests__/integration/onprem.test.ts
```
