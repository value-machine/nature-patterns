# Brief — App: links to a pattern at your slider settings, and grouping

Task: App: links to a pattern at your slider settings, and grouping · Lap: temp_job_app-links-grouping · Harness: v0.44.0

## Problem

A visitor cannot send someone the picture they found, because the address never changes; and the grid has grown past a size you can scan without a way to narrow it.

## Success check

Opening `/?pattern=lsystem-tree&a=30&b=4` shows that mode with those slider values; an unknown pattern, a non-number or an out-of-range value never breaks the page; choosing patterns then pressing Back shows the earlier one with its values; dragging a slider adds no history entry; "Copy link" copies the address of the picture on screen; pressing a kind above the grid leaves only that kind's thumbnails.

## Owner test

app — change sliders, copy the link, open it in another tab, use Back and Forward, try the kind buttons at 400 px and in dark mode.

## In scope

- Address on `/` carries the pattern or mode id and both slider values; read on load and on Back / Forward.
- "Copy link" button beside "Reset sliders".
- Required `subject` field on every pattern and mode; filter buttons above the grid.
- One kit component for the "pick one" button row, which the filter, the mode switch and the toolbox filter share.

## Out of scope

- Will NOT do: pause, copy format, colour mode or the chosen filter in the address — deferred.
- Will NOT do: short links or saved settings — excluded (no backend, no accounts).
- Will NOT touch: `usePatternThumbnail` and when thumbnails draw (parallel lap `claude/fast-first-load`), `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/hooks/usePatternPlayground.ts` | chosen id and values live in `useState`; nothing reads or writes the address | selection and values come from a new address hook | new hook, same playground interface |
| `nature-patterns/types` + every pattern module | `PatternBase` has no field saying what the picture shows | required `subject` | new field |
| `nature-patterns/components` | grid renders every catalog pattern; `PatternCodePanel` holds its own clipboard and button-label logic | filter row above the grid; shared copy button | ride |
| `components/common` | the toolbox filter and the mode switch each write their own wrapping "pick one" button row | new kit component; copy button moves here from `PatternCodePanel` | new — a third copy would break naming rule F2 |
| `toolbox-map/components/ToolboxMapView.tsx` | own filter buttons with `aria-pressed` | uses the kit component | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- third copy · mode switch, toolbox filter, new filter · wrapping "pick one" button row → in this lap
- Absorbed: none

## Size

S — one feature plus two direct neighbours, one phase of behaviour, no schema or dependency (the task guessed M).
Cut into laps: none

## Decisions

DECISIONS.md rows D1–D10.
Claim check: 27 confirmed · 0 refuted · 4 unverifiable (outside the repo; labelled in place).

## Plan

Acceptance test: `src/pages/HomePage.test.tsx` (link opens a mode with its values, bad links fall back, Back, one history entry per pattern, copy link, filter) + `pattern-link/api/patternLink.test.ts` (every pattern's start values and presets survive a round trip).

Conflict & compliance: layers `components → hooks → services → types`; `react-router-dom` is already used; no new package. Rules: `code-style` § Naming (F2 extraction), `app-code`, `testing`. Reuse check: `nuqs` would cover typed address state, but it is a new dependency for one id and two numbers. Precedent (Assumption — unverified: from memory): map sites keep the view in the address, rewrite the entry while you drag and add one for a new place.

1. `subject` on types and patterns, labels and filter in `services/patternSubjects.ts` — gate: type-check.
2. Nested feature `pattern-link/` (the parent is at its file budget; `pattern-export/` set the shape) + `hooks/usePatternAddress.ts`, playground on top of it — gate: tests.
3. Kit `ChoiceButtonGroup` and `CopyButton` (with `shared/hooks/useClipboardCopy`), filter row, copy link — gate: lint, type-check, test:run, arch:check, validators, build.
4. Browser: load, Back / Forward, drag, copy, bad links, 400 px, dark, keyboard.
