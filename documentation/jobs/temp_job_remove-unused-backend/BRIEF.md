# Brief — remove-unused-backend

## Problem

nature-patterns has no accounts and no database (`documentation/DOC_APP_VISION.md`), but the starter's sign-in, Supabase and error-reporting code was still in the tree, with four backlog tasks that existed only because of it. Owner decision on the owner board (2026-12-17): delete it.

## Success check

No live source imports Supabase, auth or error reporting; `/login`, `/reset-password` and `/auth/callback` redirect to `/`; the top bar shows the app name, the two view links and one theme button that cycles Light → Dark → System; lint, type-check, `arch:check`, structure, tests and build pass.

## Owner test

`app`: the top bar on the preview (theme button, no person icon), both views still work.

## In scope

Removal table below, the standalone theme button, live docs that named deleted files, the Supabase backlog tasks.

## Out of scope

- Will NOT touch protected files (`.claude/rules/**`, `.agents/skills/**`, `.dependency-cruiser.cjs`, `projectStructure.config.cjs`, `eslint.ignores.js`, `.gitignore`): they still mention Supabase as harness guidance.
- Will NOT remove the UI kit (`src/components/common/`) or the TanStack Query wiring, even where nothing uses them now.
- `documentation/DOC_SUPABASE_GOOGLE_OAUTH.md` stays: the onboarding skill links to it and the reference validator fails without it.

## Size

M (deletion-heavy; one small new component).

## Plan — removal table

| Asset | Action | Reason |
|---|---|---|
| `src/features/auth/`, `src/features/error-reporting/` | remove | the target |
| `src/pages/LoginPage.tsx`, `ResetPasswordPage.tsx`, `AuthCallbackPage.tsx` and their routes | remove | auth-only pages |
| `src/layouts/ProfileMenu/` | remove; `ColorModeToggle` moves to `src/layouts/ColorModeToggle/` as a top-bar button | the menu held only account items plus the toggle (D1) |
| `src/shared/context/AuthContext.tsx`, `shared/hooks/useAccountMenuActions.ts`, `useAuthBackendConfigured.ts`, `shared/services/supabaseService.ts` | remove | auth wiring |
| `src/shared/utils/`: `appOrigin`, `authCallbackParams`, `errorUtils`, `oauthUtils`, `pkceExchangeGuard`, `profileHelpers`, `redirectUtils` (+ test), `userUtils`, `queryKeys`; `src/config/legal.ts` | remove | no importer left outside the target |
| `src/shared/theme/appViewLayout.ts` | keep, drop the four form-surface exports | only the sign-in surfaces used them |
| `supabase/` (README, signals migration) | remove | no project exists; nothing was ever applied for this app |
| `@supabase/supabase-js`, `.mcp.json` Supabase server, `.env.example` variables, `vite-env.d.ts` env types, `__BUILD_BRANCH__` define | remove | only fed the target |
| `tests/test-utils.tsx` `createDefaultAuthContextValue` | remove | mocked the removed context |
| `featureBudgets.config.cjs` auth baseline, `scripts/modularity-baseline.json` | reset / regenerate | named deleted files |
| README, ARCHITECTURE, vision, `DOC_TESTING`, `DOC_THEMING`, `DOC_REACT_PERF`, `DOC_TANSTACK_QUERY`, `DOC_CLOUDFLARE_WORKERS`, `DOC_MOBILE_LOCAL_DEV` | edit | statements and links that became false; harness pages with Supabase guidance get a "no backend" banner |
| Backlog: Configure Supabase, feedback widget, admin signals view, db:push-staging, anonymous sign-ins | archive | moot without a backend |

Checkpoint to roll back to: `b9fde9a`.

## Check summary

- Removed: 2 features, 3 pages, 1 layout folder, 13 shared files, `supabase/`, 1 dependency.
- Gates: `pnpm lint` (0 errors), `type-check`, `arch:check` (0 errors), `validate:structure`, `validate:feature-size`, `validate:feature-docs`, `validate:docs`, `test:classify` (160), `test:run` (95), `build`.
- Browser (1200 px and 400 px): theme button cycles and switches dark mode; `/login` redirects to `/`; `/toolbox` renders; no console errors.
- Independent read-only review: live source clean; doc findings fixed in this lap.
- Residue kept, with reason: protected files above (follow-up task); `QueryErrorBoundary` `onError` prop (kit); `renderHookWithProviders` (shared test helper named in the testing rule).
