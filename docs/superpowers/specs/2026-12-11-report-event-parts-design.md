# Report event parts: abbreviated names and bodies across INCLUDE

Issues: fr0ster/mcp-abap-adt-clients#352, #353. Package: `@mcp-abap-adt/adt-code-analyzer` (0.1.1 → 0.2.0). Consumer: mcp-abap-adt (`src/lib/sourceParts/`, `GetObjectOutline`, `GetSourcePart`), in its own PR after this release.

## Intent

A read-only consumer (an LLM through MCP) must be able to read every event handler of a report by the address the outline gives it. Two cases fail today:

- ADT shortens a handler's name in the outline (`AT ... VALUE ... P_A`). The analyzer marks it `informational` with `abbreviated_name`, and `part` refuses it as `not_readable`.
- A handler holds an `INCLUDE` statement before its end. The scanner refuses it as `crosses_include`.

## #352: abbreviated handler names

- **Measured on premise, 2026-12-11** (a report created in `$TMP`, read, deleted; recorded as `src/__tests__/fixtures/report-events-*`):

  | Handler statement | Outline name |
  |---|---|
  | `AT SELECTION-SCREEN ON p_b` | `AT ... ON P_B` |
  | `AT SELECTION-SCREEN ON RADIOBUTTON GROUP g1` | `AT ... RADIOBUTTON... G1` |
  | `AT SELECTION-SCREEN ON VALUE-REQUEST FOR p_a` | `AT ... VALUE ... P_A` |
  | `AT SELECTION-SCREEN ON HELP-REQUEST FOR p_a` | `AT ... HELP ... P_A` |
  | `AT SELECTION-SCREEN ON BLOCK b1` | `AT ... ON BLOCK B1` |
  | `AT SELECTION-SCREEN ON END OF s_c` | `AT ... ON END OF S_C` |
  | `AT SELECTION-SCREEN ON EXIT-COMMAND` | `AT ... ON EXIT-COMMAND` |
  | `TOP-OF-PAGE DURING LINE-SELECTION` | `TOP-OF-PAGE DURING LINE-SELECT` (30 characters, no `...`) |
  | `AT SELECTION-SCREEN`, `AT SELECTION-SCREEN OUTPUT`, `AT LINE-SELECTION`, `AT USER-COMMAND`, `START-OF-SELECTION`, `END-OF-SELECTION` | unchanged |

- **Rule for `...`:** an outline name holding `...` is matched against the event statements (`opensEvent`) of its include, word by word, case-insensitive, blanks collapsed. A `...` standing alone stands for one or more words. A word ending in `...` (`RADIOBUTTON...`) stands for a word that begins with it and any words after that, up to the next outline word (`RADIOBUTTON GROUP` before `G1`). The other outline words equal the statement's words in order. Every measured `...` form is matched by this one rule. It is a rule over the names SAP wrote, not a list of forms; an outline name it cannot match stays `informational` `abbreviated_name`.
- **Rule for truncation:** an outline name of exactly 30 characters without `...` that equals no statement is matched to the event statement whose collapsed header begins with it (`TOP-OF-PAGE DURING LINE-SELECT`). Today such a handler is not found at all (`event_not_found`).
- **Occurrence and count:** unchanged in meaning. Handlers are counted per resolved full header: the outline's abbreviated entries in one include are matched to the statements in order, so that repeated handlers keep distinct occurrences and their own bodies.
- **Ambiguity:** when the outline's abbreviated entries cannot be matched one to one with the include's statements (two different full headers fit one abbreviation and the counts do not settle it), each such entry is refused with a new code `abbreviation_ambiguous` (`address`, `include`, `candidates`). Nothing is guessed.
- **Result:** the outline element becomes a readable part. Its `address.name` is the full header as written in the source (blanks collapsed), and its `ref` reads it. The outline keeps SAP's abbreviated name beside it (`outline_name`).

## #353: a handler whose body crosses INCLUDE

- **The editing contract does not change:** `part` still refuses `crosses_include`. A part is one range of one include, and a write needs exactly that.
- **New call `expand(object, targets, { outline? })`**, read only, **active version only** (owner: an analysis reads what is active; an inactive version may not even be syntactically correct): each target's handler as an ordered sequence of segments, the way ABAP itself assembles it, with the origin of every line kept.
  - A **source segment** carries its include (the analyzer's include identity), the include's `etag` (the version read), its absolute first and last line, and its text.
  - The root segment runs from the handler's statement through the `INCLUDE` statement. The included include follows whole, as the next segment. After it, the root continues from the statement after `INCLUDE` to the handler's end, as derived today.
  - An `INCLUDE` inside an included include (an ordinary practice) is expanded the same way, depth-first. A cycle cannot occur: a cyclic include does not activate, and only active sources are read.
  - The handler's end is derived over the assembled statement stream. A statement inside an included include that ends the handler (the next event, `FORM`, `MODULE`, `FUNCTION`, `CLASS … IMPLEMENTATION`) ends it there; the segment of that include stops before it.
- **Gaps:** an include that cannot be read yields a **gap** segment at its place, with the `INCLUDE` statement's include and line and a reason:
  - `sap`: SAP's answer to the read, unchanged;
  - `not_resolvable`: the statement names no include the analyzer can read in this object's kind.

  An answer with any gap carries `complete: false`.
- **Which statements:** `INCLUDE <name>` and `INCLUDE <name> IF FOUND` (an absent include with `IF FOUND` is no gap; the segment is empty and coverage stays complete). `INCLUDE STRUCTURE` and `INCLUDE TYPE` are declarations, not includes, as today.
- **Requests:** the handler's include as `part` reads it, then one source `GET` per include not yet read in the call. No limit of the analyzer's own; the depth is the program's.
- **Scope:** report event handlers (`PE`), the case of #353. A `FORM` or `MODULE` holding `INCLUDE` stays as it is today.

## Approaches considered

1. **Expanded with origins (chosen by the owner):** one ordered reading, each segment marked with its source and lines. The model sees the handler as ABAP assembles it, and every line stays addressable for a later read or edit.
2. **Plain substitution:** one text with the include's lines pasted in. Rejected by the owner: the lines' origin is lost, line numbers match no real source, and edits cannot be addressed.
3. **Root segment plus a list of include names** (the issue's minimum): the model must read each include separately. Rejected: it gives back the work the server can do.

## For mcp-abap-adt (next PR, after the release)

- **Outline:** abbreviated handlers become readable elements with a ref.
- **`GetSourcePart`:** a handler that crosses an include is answered from `expand`. It is one text in reading order, each segment headed by its source and line range, with gaps stated in place, and a `complete` flag in the structured answer.
- **Docs:** `docs/architecture/SOURCE_PARTS.md` gains both rules.

## Measured for #353

- The outline links each handler to its include. A handler that opens inside an include (`AT USER-COMMAND` in `…_I3`) is linked to that include. Every include, nested ones too, is listed as `PROG/I`.
- `START-OF-SELECTION` holds `INCLUDE …_I3`, whose first statement is ordinary and whose second opens `AT USER-COMMAND`. Its assembled body is the root through the `INCLUDE` statement, then `…_I3`'s first line, ending before `AT USER-COMMAND`.

## Noted, not in this scope

- A handler that opens inside an include continues, in ABAP, after the `INCLUDE` statement in the including source, up to the next handler. Today the analyzer reads such a handler only to the include's end. In the measured report the two coincide (`END-OF-SELECTION` follows the `INCLUDE`). Not part of #352 or #353; a separate issue if the owner wants it.

## Open for the owner

- **"Generated" include** (named in #353): this design has no rule of its own for it. Whatever SAP answers to its read decides: a refusal is a `sap` gap.
