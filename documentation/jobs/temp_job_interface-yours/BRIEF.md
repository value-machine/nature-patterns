# Brief — Make the interface yours

Task: Make the interface yours · Lap: temp_job_interface-yours · Harness: v0.44.0

## Problem
The app still wears the template's bronze "engraved plate" theme and ships no app icons or link-preview card, so it looks borrowed and shares as a bare link.

## Success check
`src/shared/theme/appIdentity.test.ts` passes: every icon/manifest/og:image link in `index.html` resolves to a file in `public/`, the og/twitter tags are static in `index.html`, and the manifest and `theme-color` values equal the light/dark `background` tokens of the new palette.

## Owner test
app — open the preview in light and dark: colours are the chosen palette, not bronze; the tab shows the seed-head icon; pasting the URL in a chat app shows the card.

## In scope
- New palette in `light.tokens.json` / `dark.tokens.json` (owner picks from 2–3 options), flat primary button (no metallic bevel), Cinzel headings kept (D5); `pnpm tokens:build`; `DOC_THEMING.md` default-theme section.
- `public/`: favicon.ico (16/32/48), apple-touch-icon (180), icon-192/512, manifest.json, og-image (1200×630), all rendered once from `public/favicon.svg` (no committed script, no new dependency).
- `index.html`: icon/manifest links, light/dark `theme-color`, og + twitter tags with absolute URLs on the production origin `https://nature-patterns.tom-fab.workers.dev` (verified 200).

## Out of scope
- Will NOT do: SEO beyond the description; a custom domain; service worker / offline.
- Will NOT touch: layout, components, the pattern features; Topbar and `appViewLayout.ts` (PR #4).

## Edges
| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| Theme tokens | DTCG json → `pnpm tokens:build` → `tokens.generated.css` → `src/index.css` | token values only | ride |
| Static shell | `index.html` + `public/` copied to `dist/` by Vite | head tags, new public files | ride |

## Foundation signals
- none · Absorbed: none

## Size
S — two edges, values and static assets only.

## Decisions
DECISIONS.md D1–D3. Claim check: inline (paths read directly; small S lap).
