# Decisions — app-links-grouping

Job: `temp_job_app-links-grouping`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Address shape | closed | `/?pattern=<id>&a=<n>&b=<n>`; a mode is named by its own id, with no separate mode part | loop-plan (clear-winner) | Mode ids are already unique in the catalog, so a second part could only contradict the first. `a` / `b` rather than slider labels, so rewording a label breaks no link. Both values are always written, so a link keeps its picture when a start value changes later |
| D2 | Bad links | closed | Unknown pattern: the first pattern at its start values. Missing or non-number value: that slider's start value. Out of range: the nearest end. Sliders with a set step snap to it | loop-plan (clear-winner) | Nearest end keeps the intent of a link whose range was narrowed later. Snapping stops half steps the maths never gets from the slider (2.5 generations) |
| D3 | History | closed | Choosing a pattern or mode adds an entry; sliders, presets and reset rewrite the entry, 400 ms after the last change | loop-plan (clear-winner) | Known browser limit, not tested here: Safari refuses more than 100 history writes in 30 s, so writing on every slider event could fail. Accepted: a drag followed within 0.4 s by Back or a top bar link is not in the entry left behind; picking another pattern writes it first |
| D4 | Simulations | closed | Arriving by link, Back or Forward starts a simulation from scratch at the linked values | loop-plan (clear-winner) | The thumbnail has already grown it at the start values, so continuing would show another picture. After dragging, a simulation also remembers the path the sliders took; the link carries only where they ended |
| D5 | Kinds | closed | Six: sky, water, ground and rock, plants, animals, ice | loop-refine (agent-pick, tie) | Alternative: "animals and ice" as one. Nobody looks for a snowflake among animals |
| D6 | One kind per pattern | closed | A single value, the most recognisable use of the start picture | loop-plan (agent-pick, tie) | Alternative: a list, so "Currents and smoke" shows under water and sky. One value is simpler for the pattern laps running in parallel; a list can follow |
| D7 | Field name | closed | `subject` | loop-plan (clear-winner) | `kind` already means `gpu` or `cpu` |
| D8 | Filter and the stage | closed | Filtering changes the grid only; the picture on the stage stays, also when its thumbnail is hidden | loop-plan (agent-pick, tie) | Alternative: jump to the first of the kind; it would replace the picture someone is working on |
| D9 | Hidden thumbnails | closed | Stay in the page, hidden | loop-plan (clear-winner) | Removing them would compute every picture again on each return to All |
| D10 | Button row | closed | Kit `ChoiceButtonGroup`, built on `Button`, for this filter, the mode switch and the toolbox filter | loop-plan (clear-winner) | Third copy (naming rule F2). Alternative: `SegmentedControl` — one joined line that cannot wrap, so seven labels do not fit a phone |
| D11 | A pending write never moves the visitor | closed | The address is written only while the browser still stands on the entry the sliders belong to | loop-check (review finding, reproduced) | The router changes the address before a page's code has loaded, so a write in between undid a click on Toolbox on a slow network |

## Log

- 2026-12-27 — D1–D10 closed via loop-refine / loop-plan; owner away, so the ties D5, D6 and D8 are agent-picks
- 2026-12-27 — D11 closed via loop-check
