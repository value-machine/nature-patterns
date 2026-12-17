# Brief — Build the nature-patterns app

Task: Build the nature-patterns app · Lap: temp_job_nature-patterns · Harness: v0.44.0

## Success check
Opening `/` shows a grid of 12 live nature patterns; picking one shows it large with its two sliders, presets (where it has them), reset, pause, the why / cost / good-for texts and a copy-code panel with that pattern's real source; `/toolbox` lists the 54 methods with filters — at 400 px and 700 px wide, in light and dark, with no `.env`.

## Owner test
app — open the preview, click through the 12 patterns, move sliders, copy code, open the toolbox view, switch light/dark, narrow the window.

## In scope
- One feature `nature-patterns`: shared WebGL2 renderer (one hidden context copied into visible canvases), shared GLSL noise library, shader assembly, playground hooks and components.
- One nested feature per pattern (`src/features/nature-patterns/<pattern>/`): slider spec, GLSL or CPU code, texts, README on how to copy it into a game.
- Feature `toolbox-map`: the 54 methods, filters, Merantau-specific marks rewritten as general.
- Home page = patterns; `/toolbox` page; top bar renamed; harness overview sample removed; vision doc ACTIVE; Worker and package renamed.

## Out of scope
- Will NOT do: the duckweed hero, the four-reasons section, the cost bar chart (other sections of the source page) — excluded.
- Will NOT do: delete auth / Supabase / error-reporting code — deferred (owner can ask; app runs without `.env`).
- Will NOT touch: tasks backlog UI, harness rules and skills.

## Edges
| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `src/features/nature-patterns/**` | Not found | new feature + 12 nested | new |
| `src/features/toolbox-map/` | Not found | new feature | new |
| `src/features/harness-overview/` + `/harness` route | sample card on home | removed (onboarding task "Make the interface yours") | remove |
| `src/pages/HomePage.tsx`, `src/App.tsx`, `src/layouts/Topbar/Topbar.tsx` | sample home + sign-in | home renders the patterns view | ride |
| `src/components/common/RangeSlider/` | Not found | generic labelled range input | new |
| `src/shared/hooks/usePrefersReducedMotion.ts` | Not found | media-query hook | new |
| `wrangler.jsonc`, `package.json`, `index.html`, `public/` | template names | rename | ride |
| `documentation/DOC_APP_VISION.md` | DRAFT | ACTIVE | ride |

## Foundation signals
- none

## Size
M — two new features (one with 12 nested pattern modules), sample removal, renames. Mostly a port of working code.
Cut into laps: none

## Decisions
DECISIONS.md D1–D6.
Claim check: none to check (greenfield; source read directly).
