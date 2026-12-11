# Fixtures

Hand-written from the shapes SAP answered on premise (2026-11-28/29,
`docs/architecture/SOURCE_PARTS.md` §2 in mcp-abap-adt): a program outline
with repeated, abbreviated and `GET` handlers, local classes, methods and a
local interface; a function group include outline whose local class has its
definition in `…D01` and its methods in `…P01`; the sources they point into (`*.abap.txt`: the repository ignores `*.abap` as scratch);
and navigation answers. They stand in until the live run (plan task 4.13)
records sanitised answers, which then replace them. The recorded outlines of
`packages/adt-clients/corpus/adt/answers/` are read where they serve.

`report-events-*` are recorded, not hand-written: a report measured on
premise on 2026-12-11 (adt-clients #352, #353), created in `$TMP`, read
and deleted. The outline (`report-events-outline.xml`) carries every
abbreviated handler name ADT wrote for its `AT SELECTION-SCREEN ON …`
handlers, the 30-character truncation of `TOP-OF-PAGE DURING
LINE-SELECTION` (no `...`), and a handler (`AT USER-COMMAND`) that
opens inside an include. The program (`report-events.abap.txt`) holds
`INCLUDE` statements inside `AT SELECTION-SCREEN` (`…_I1`, which holds
`…_I2`) and `START-OF-SELECTION` (`…_I3`); the include sources are
`report-events-i1/i2/i3.abap.txt`.
