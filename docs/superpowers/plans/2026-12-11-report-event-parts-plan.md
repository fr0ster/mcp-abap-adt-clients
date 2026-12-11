# Report event parts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every event handler of a report is readable by the address its outline gives. Abbreviated and truncated handler names resolve to their statements (#352). A new read-only `expand` call answers a handler whose body crosses `INCLUDE` as ordered segments with their origin (#353).

**Architecture:**
- **Name matching** is one pure module in the scanner (`scanner/eventNames.ts`), used where a handler's identity is checked today (`scanner/handlers.ts`).
- **The outline** stops marking abbreviated handlers informational. Their ref carries the include's handler names, so the scanner can refuse an ambiguous match.
- **`expand`** reuses `part`'s pipeline up to the handler's include. A new scanner walk (`scanner/segments.ts`) yields the root's segments and the `INCLUDE` statements met. The analyzer reads each include in turn and walks it the same way.

**Tech Stack:** TypeScript, node:test (the repository's runner), no regex, no timers. Package `packages/adt-code-analyzer` of mcp-abap-adt-clients.

**Spec:** `docs/superpowers/specs/2026-12-11-report-event-parts-design.md`, owner-approved on 2026-12-11. The two refinements below are put to the owner with this plan.

## Refinements of the spec (owner to confirm at plan review)

- **R1. `address.name` stays SAP's outline name.** The design said the full header goes into the address. `outline()` reads no source: one request, the object structure. Putting the full header there would make every outline read the sources. Instead:
  - the address and its `ref` keep SAP's name (`AT ... VALUE ... P_A`), and the scanner matches it at `part` time;
  - `LocatedPart` and every `expand` answer gain `header`: the full statement as written, blanks collapsed (`AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A`).
- **R2. A word may also stand for a hyphenated word's first part.** This is measured: `VALUE` stands for `VALUE-REQUEST` and `HELP` for `HELP-REQUEST`. The `...` rule gains this word rule. The design's table already holds the evidence.

## Global Constraints

- **Code:**
  - No regular expression in production code. No `any`. No `as` casts to dodge types. No timers. No limit of the analyzer's own.
  - The analyzer builds no request of its own. Every source read goes through an `IncludeReaders` member, as today.
  - The editing contract does not change: `part` still refuses `crosses_include`.
- **`expand`:** reads the **active** version only. It takes no `version` option.
- **Fixtures:** the measured sources are `src/__tests__/fixtures/report-events-outline.xml`, `report-events.abap.txt` and `report-events-i1/i2/i3.abap.txt`. Committed files name no SAP system.
- **Refusal codes:**
  - new: `abbreviation_ambiguous` (`address`, `include`, `lines`);
  - gap reasons: `sap`, `not_resolvable`;
  - an absent include under `INCLUDE … IF FOUND` is no gap.
- **Version:** `@mcp-abap-adt/adt-code-analyzer` 0.1.1 → 0.2.0. After it, run `npm install --package-lock-only` at the root and commit the lockfile in the same commit.
- **Process:**
  - Commits are Conventional, in English. Each ends with:
    `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
    `Claude-Session: https://claude.ai/code/session_01FAcaVUMbx1tbsPf7eicYCG`
  - Never `git stash`, never `--no-verify`, never commit `.superpowers/`.
- **Run tests in `packages/adt-code-analyzer`:** `npm run test:build && node tools/run-tests.mjs --entry unit src/__tests__/<file>.test.ts`. Package gates: `npm run build`, `npm run test:check`, `npm run lint:check`.

## Review Focus

1. **Two different handlers fit one abbreviation in one include.** The answer must be `abbreviation_ambiguous`, never one of them picked. The test is in Task 2.
2. **An abbreviated name whose statement is written over several lines or in mixed case** (`at selection-screen\n  on value-request for p_a.`) must match. The test is in Task 1.
3. **An `INCLUDE` inside a comment or a string literal** must not be expanded. The lexer's statements already exclude them. The test is in Task 4.
4. **An included include whose first statement opens the next handler** must give an empty segment of that include, and the handler ends there. The test is in Task 4.
5. **`INCLUDE … IF FOUND` of an absent include, and an include SAP refuses**, must give no gap and a `sap` gap respectively. Neither may throw. The test is in Task 5.

---

### Task 1: Outline-name matching

**Files:**
- Create: `packages/adt-code-analyzer/src/scanner/eventNames.ts`
- Test: `packages/adt-code-analyzer/src/__tests__/eventNames.test.ts`

**Interfaces:**
- Produces: `matchesOutlineName(outlineName: string, header: string): boolean`.
  - `header` is a statement's collapsed event name, as `eventName()` gives it (`scanner/getStatements.ts`). Both sides are compared in upper case.
  - **Equal** collapsed names match.
  - **With `...`:** the outline words match the header words in order.
    - A standalone `...` stands for one or more header words.
    - A word ending in `...` stands for a header word that begins with its stem, and any header words after it, up to the next outline word.
    - Any other outline word equals the header word, or equals its part before the first `-` (R2).
  - **Without `...`, exactly 30 characters long:** it matches when the header begins with it.
  - Plain code only, no regex. The backtracking over standalone `...` is the implementer's.

- [ ] **Step 1: Write the failing test.** For each row below, `matchesOutlineName(outline, header)` is `true`. The rows are the measured outline names from `report-events-outline.xml` and their statements from `report-events.abap.txt`:
  - `AT ... ON P_B` / `AT SELECTION-SCREEN ON P_B`
  - `AT ... RADIOBUTTON... G1` / `AT SELECTION-SCREEN ON RADIOBUTTON GROUP G1`
  - `AT ... VALUE ... P_A` / `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A`
  - `AT ... HELP ... P_A` / `AT SELECTION-SCREEN ON HELP-REQUEST FOR P_A`
  - `AT ... ON BLOCK B1` / `AT SELECTION-SCREEN ON BLOCK B1`
  - `AT ... ON END OF S_C` / `AT SELECTION-SCREEN ON END OF S_C`
  - `AT ... ON EXIT-COMMAND` / `AT SELECTION-SCREEN ON EXIT-COMMAND`
  - `TOP-OF-PAGE DURING LINE-SELECT` / `TOP-OF-PAGE DURING LINE-SELECTION`
  - `at ... value ... p_a` / `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A` (case)

  Each of these is `false`:
  - `AT ... VALUE ... P_A` / `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B`
  - `AT ... ON P_B` / `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B`
  - `AT ... ON P_B` / `AT SELECTION-SCREEN`
  - `TOP-OF-PAGE DURING LINE` (not 30 characters) / `TOP-OF-PAGE DURING LINE-SELECTION`
  - `AT SELECTION-SCREEN` / `AT SELECTION-SCREEN OUTPUT`

  Review Focus 2: the header comes from `eventName` of a statement lexed from `at selection-screen\n  on value-request for p_a.`. Assert that it matches `AT ... VALUE ... P_A`.
- [ ] **Step 2: Run it.** Expected: FAIL, because the module does not exist.
- [ ] **Step 3: Implement `matchesOutlineName`** in `scanner/eventNames.ts`.
- [ ] **Step 4: Run it.** Expected: PASS. Then run `npm run lint:check` and `npm run test:check`; both must be clean.
- [ ] **Step 5: Commit:** `feat(adt-code-analyzer): match abbreviated and truncated handler names (#352)`

### Task 2: The scanner finds a handler by its outline name

**Files:**
- Modify: `packages/adt-code-analyzer/src/scanner/handlers.ts`, `src/types.ts` (the refusal union, `BlockEndScanner.handler`, `LocatedBlock`), `src/refusals.ts`
- Test: `packages/adt-code-analyzer/src/__tests__/handlers.test.ts`

**Interfaces:**
- Consumes: `matchesOutlineName` (Task 1).
- Produces:
  - **New parameter:** `handler(text, address, outlineCount, getHandlers, eventNames: readonly string[])`. `eventNames` holds the outline names of every `PE` element in that include, repeats kept. `BlockEndScanner.handler` gains the same parameter.
  - **Its answer:** a `LocatedBlock` `ok` gains `header?: string`, the matched statement's collapsed name. `handler` always sets it.
  - **New refusal:** `refuse.abbreviationAmbiguous(address, lines: number[])` → `{ code: 'abbreviation_ambiguous', message, address, include, lines }`. Fixed words: `the outline name fits handlers that another outline name also fits`.
  - **Rule:**
    - Statements found = those whose `eventName` satisfies `matchesOutlineName(address.name, …)`.
    - If any of them also satisfies another, different name in `eventNames`, the answer is `abbreviation_ambiguous`, with the lines of every such statement.
    - Then the count and the occurrence work as today.

- [ ] **Step 1: Write the failing tests** in `handlers.test.ts`, over `report-events.abap.txt`:
  - **Each abbreviated name** with occurrence 1 and the fixture's full list of `PE` names locates its handler. Assert its first and last line, and `header` equal to the full statement, e.g. `AT ... VALUE ... P_B` → `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B`.
  - **`TOP-OF-PAGE DURING LINE-SELECT`** locates `TOP-OF-PAGE DURING LINE-SELECTION.`. Today it answers `event_not_found`.
  - **Review Focus 1:** a source with `AT SELECTION-SCREEN ON P_B.` and `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_B.`, with outline names `AT ... P_B` and `AT ... VALUE ... P_B`. The second statement fits both names, so the answer is `abbreviation_ambiguous` with that statement's line.
  - **Two handlers of the same abbreviated name** keep occurrences 1 and 2, and each answers its own lines.
  - **Every existing case** still passes with `eventNames` given as the case's names.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement the rule** in `handlers.ts`, `refusals.ts` and `types.ts`. Update every caller of `handler` to pass `eventNames`; Task 3 supplies the real value, and until then `AdtCodeAnalyzer.locatePlan` passes `[address.name]`.
- [ ] **Step 4: Run** `handlers.test.ts`, `scanner.test.ts` and `calls.test.ts`. Expected: PASS. Lint and `test:check` are clean.
- [ ] **Step 5: Commit:** `feat(adt-code-analyzer): locate a handler by its abbreviated outline name (#352)`

### Task 3: The outline offers abbreviated handlers as parts

**Files:**
- Modify: `packages/adt-code-analyzer/src/outline.ts`, `src/ref.ts` (the ref content), `src/settle.ts`, `src/AdtCodeAnalyzer.ts` (`locatePlan` passes the names and puts `header` into the answer), `src/types.ts` (`LocatedPart.header`)
- Test: `packages/adt-code-analyzer/src/__tests__/outline.test.ts`, `ref.test.ts`, `calls.test.ts`

**Interfaces:**
- Consumes: Task 2's `handler(…, eventNames)` and `header`.
- Produces:
  - **Outline:** an element whose name holds `...` is a readable part like any `PE`. It gets `address` (SAP's name, occurrence as today) and a `ref`. It has no `informational`.
  - **Ref:** its content gains `event_names: string[]`, the `PE` names of that include, for every `PE` ref. A ref without it is decoded as `[address.name]`, so 0.1.x refs still read.
  - **Settle:** `settle` passes `event_names` on as `eventNames`, beside `getHandlers`.
  - **Answer:** `LocatedPart.header?: string` is set for a handler.
  - **Type:** `InformationalReason` keeps `abbreviated_name` in the type, since a consumer may still match it, but the outline no longer produces it.

- [ ] **Step 1: Write the failing tests:**
  - **`outline.test.ts`, over `report-events-outline.xml`:** every `PE` element is `readable: true` with a `ref`. `AT ... RADIOBUTTON... G1` has `address.name` `AT ... RADIOBUTTON... G1`, occurrence 1. `AT USER-COMMAND`'s include is `…_i3`'s.
  - **`ref.test.ts`:** a ref encoded with `event_names` decodes them; a ref without them decodes `[address.name]`.
  - **`calls.test.ts`:** `part` by the ref of `AT ... VALUE ... P_A` answers lines 17–18 of `report-events.abap.txt`, with header `AT SELECTION-SCREEN ON VALUE-REQUEST FOR P_A`. The recording connection serves the outline fixture and the program source. Change the existing test that expects `not_readable` `abbreviated_name` for `program-outline.xml`'s `AT ... VALUE ... P_A` to expect a part.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the three files and the whole package unit entry (`npm test` in the package). Expected: PASS. Build, lint and `test:check` are clean.
- [ ] **Step 5: Commit:** `feat(adt-code-analyzer): abbreviated handlers are parts with a ref (#352)`

### Task 4: The segment walk over one source

**Files:**
- Create: `packages/adt-code-analyzer/src/scanner/segments.ts`
- Test: `packages/adt-code-analyzer/src/__tests__/segments.test.ts`

**Interfaces:**
- Consumes: `prepare`, the walked statements, the `opensHandler` / ending rule of `handlers.ts` (factor it out and share it, do not copy it), and `matchesOutlineName`.
- Produces:
  - **The walks:**
    - `handlerWalk(text, address, outlineCount, getHandlers, eventNames): WalkStep` starts at the handler as `handler` finds it.
    - `continueWalk(text, getHandlers): WalkStep` is the same walk over an included source, starting at its first statement.
  - **The answer types:**
    - `WalkStep = { kind: 'ok'; firstLine: number; lastLine: number; header?: string; next: WalkNext } | AnalyzerRefusal`;
    - `WalkNext = { kind: 'end' } | { kind: 'include'; name: string; ifFound: boolean; line: number; resumeAt: number }`.
  - **`resumeAt`** is the index of the statement after the `INCLUDE` statement. `resumeWalk(text, resumeAt, getHandlers): WalkStep` resumes the walk there.
  - **The rule** is `handler`'s end rule. Instead of `crosses_include`, a top-level `INCLUDE <name> [IF FOUND]` ends the step with `next.kind: 'include'`, and the step's `lastLine` is the `INCLUDE` statement's line.
  - **An empty step:** a source whose first statement ends the handler gives a step with `lastLine < firstLine`.
  - **Refusals** are `handler`'s own: `bad_nesting`, `inside_macro` and the rest.

- [ ] **Step 1: Write the failing tests** over the fixtures:
  - **`handlerWalk` of `AT SELECTION-SCREEN`** in `report-events.abap.txt`: lines 29–31, ending at `INCLUDE zprobe_evt_abbr_i1.` with name `ZPROBE_EVT_ABBR_I1`. `resumeWalk` from there gives line 32 and `end`.
  - **`continueWalk` of `report-events-i1.abap.txt`:** lines 1–2, ending at `INCLUDE zprobe_evt_abbr_i2.`. `resumeWalk` gives line 3, `end`.
  - **`continueWalk` of `report-events-i3.abap.txt`:** line 1, then `end`, because the next statement opens `AT USER-COMMAND`.
  - **Review Focus 4:** a source whose first statement is `AT USER-COMMAND.` gives an empty step and `end`.
  - **Review Focus 3:** `* INCLUDE zx.` (comment) and `WRITE 'INCLUDE zx.'.` (literal) inside a handler are no `include` step.
  - **`INCLUDE zx IF FOUND.`** gives `ifFound: true`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement** `segments.ts`, sharing the end rule with `handlers.ts`.
- [ ] **Step 4: Run** `segments.test.ts` and `handlers.test.ts`. Expected: PASS. Lint and `test:check` are clean.
- [ ] **Step 5: Commit:** `feat(adt-code-analyzer): walk a handler's body to its INCLUDE statements (#353)`

### Task 5: `expand`

**Files:**
- Modify: `packages/adt-code-analyzer/src/AdtCodeAnalyzer.ts`, `src/types.ts`, `src/includes.ts` (an include link for a name), `src/session.ts` if reading a named include needs it, `src/index.ts` (exports)
- Test: `packages/adt-code-analyzer/src/__tests__/expand.test.ts`

**Interfaces:**
- Consumes: Task 4's walks; `part`'s pipeline up to the handler's include and its source.
- Produces:
  - **Call:** `expand(object: SourceObject, targets: readonly Target[], options?: { outline?: SourceOutline }): Promise<Located<readonly Located<ExpandedPart>[]>>`. It reads `active` only.
  - **Answer types:**
    - `ExpandedPart = { address: FullAddress; header: string; segments: readonly Segment[]; complete: boolean }`;
    - `Segment = { kind: 'source'; include: string; etag?: string; firstLine: number; lastLine: number; text: string } | { kind: 'gap'; include: string; line: number; name: string; reason: 'sap'; error: IAdtError } | { kind: 'gap'; include: string; line: number; name: string; reason: 'not_resolvable' }`;
    - `text` is that segment's lines only. A gap's `include` and `line` are the `INCLUDE` statement's.
  - **Which targets:** a non-`PE` target is refused `not_readable` with reason `informational` (the existing code), since `expand` is for handlers.
  - **The include link:** `includeLinkFor(object: SourceObject, name: string): string | undefined` in `includes.ts`.
    - Program: the program include's link.
    - Function group: the function include's link.
    - Anything else: `undefined`, which gives `not_resolvable`.
  - **Order:** depth-first. A segment that ends at `include` is followed by that include's segments, then the walk resumes in the source that held the `INCLUDE`. Steps with `lastLine < firstLine` add no segment.
  - **Requests:** each include is read once per call, through the session. There is no depth limit.
  - **`IF FOUND`:** an absent include gives no segment and no gap. Absent means SAP's answer carries HTTP status 404; read where `IAdtError` carries the status in interfaces-adt.
  - **`complete`** is `false` when any segment is a gap.

- [ ] **Step 1: Write the failing tests**, over the recording connection serving the outline fixture, the program and the three includes:
  - **`AT SELECTION-SCREEN`:** the segments are root 29–31, `…_i1` 1–2, `…_i2` 1–1, `…_i1` 3–3, root 32–32. `complete: true`, header `AT SELECTION-SCREEN`. Each segment has its include's link and its source's etag.
  - **`START-OF-SELECTION`:** root 33–35, then `…_i3` 1–1, then nothing more. `complete: true`.
  - **Review Focus 5 (`sap` gap):** the recording connection refuses `…_i2`. The answer has a `sap` gap at `…_i1` line 2, `complete: false`, and the walk resumes in `…_i1` at line 3.
  - **Review Focus 5 (`IF FOUND`):** `INCLUDE zabsent IF FOUND.` answered 404 gives no segment and no gap.
  - **`not_resolvable`:** a handler in a class's source (not `PROG` or `FUGR`) holding `INCLUDE` gives a `not_resolvable` gap.
  - **Requests:** the outline once, the program once, each include once.
  - **`part`** of the same handler still answers `crosses_include`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement** `expand`, `includeLinkFor`, the types and the exports.
- [ ] **Step 4: Run** `expand.test.ts`, `calls.test.ts`, `includes.test.ts` and `publicApi.test.ts`; update the last one for the new exports. Then the whole package unit entry. Expected: PASS. Build, lint and `test:check` are clean.
- [ ] **Step 5: Commit:** `feat(adt-code-analyzer): expand a handler across INCLUDE, its origins kept (#353)`

### Task 6: Docs, version, release notes

**Files:**
- Modify: `packages/adt-code-analyzer/README.md`, `packages/adt-code-analyzer/CHANGELOG.md` (create it if the package has none, in the repository's format), `packages/adt-code-analyzer/package.json` (0.2.0), root `package-lock.json`
- Delete: `docs/superpowers/specs/2026-12-11-report-event-parts-design.md` and this plan, before the release, as the repository's rule requires

**Interfaces:** none.

- [ ] **Step 1: README.**
  - The calls table gains `expand` (answers, requests).
  - The closed tables: the abbreviated names are parts, matched by the `...`, hyphen and 30-character rules, and the measured table lives here.
  - The refusals table gains `abbreviation_ambiguous`.
  - `LocatedPart.header`.
  - The ref's `event_names`.
- [ ] **Step 2: Version and lockfile.** Set the version to 0.2.0 and run `npm install --package-lock-only` at the root.
- [ ] **Step 3: CHANGELOG.** Add `0.2.0`, dated, with #352 and #353, R1 and R2, and the noted case that is not in scope (a handler opened inside an include continuing in its includer).
- [ ] **Step 4: The root gates.** `npm run build`, `npm run test:check`, `npm run lint:check` and `npm test`, all green.
- [ ] **Step 5: Commit:** `docs(adt-code-analyzer): 0.2.0 — report event parts (#352, #353)`. Its body supersedes nothing.
