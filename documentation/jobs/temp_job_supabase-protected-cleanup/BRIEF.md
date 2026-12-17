# Brief — supabase-protected-cleanup

## Problem

PR 4 (remove-unused-backend) deleted the Supabase, sign-in and error-reporting code, but left protected harness files that still describe it (its D2). Always-on rules now state false facts (Supabase env vars, a `supabaseService` import path, a deleted test helper), and configs guard or whitelist paths and packages that no longer exist.

## Success check (acceptance test)

After PR 4 has landed, on this branch:

```bash
git grep -n -E "stack-port-supabase|createDefaultAuthContextValue|supabaseService|AuthCallbackPage|supabase/\.temp|VITE_SUPABASE|getSupabase" -- \
  .dependency-cruiser.cjs projectStructure.config.cjs eslint.ignores.js .gitignore \
  .claude/rules AGENTS.md scripts/project-structure-validator.js \
  .agents/skills/loop-plan/references/deepen-modules.md .agents/skills/loop-plan/references/modularity-scores.md
```

returns nothing (fails on `main` after PR 4: 9+ hits), and `pnpm lint`, `type-check`, `arch:check`, `validate:structure`, `validate:docs`, `test:classify`, `test:run`, `build`, `node scripts/sync-agent-config.mjs --check` (or the CI drift check) pass.

## Owner test

None (no user-visible change). Merges on green CI after consent.

## In scope (protected → owner consent)

| File | Change | Why |
|---|---|---|
| `.dependency-cruiser.cjs` | delete the `stack-port-supabase` rule | guards a package and adapter that no longer exist |
| `projectStructure.config.cjs` | delete the `supabase/` whitelist block; `AuthCallbackPage.tsx` example → `HomePage.tsx` | no backend folder; example names a deleted page |
| `eslint.ignores.js` | delete `supabase/functions/` ignore + its comment | folder gone |
| `.gitignore` | delete `supabase/.temp` + its comment | Supabase CLI no longer used |
| `.claude/rules/testing.md` | drop `createDefaultAuthContextValue` from the helper list; "Supabase RLS, auth and Edge Functions" → "database policies, auth and Edge Functions" | helper deleted; wording vendor-only |
| `.claude/rules/platform.md` | replace the "Supabase Environment Variables (Current)" block with "none: the app has no backend and no `.env` (vision)"; server secrets → Cloudflare Worker settings | lists vars and an import that no longer exist |
| `.claude/rules/security.md` § Secrets | "(Supabase URL and publishable/anon key)" → "(for example a backend's public URL and anon key)"; "Supabase Edge Function secrets" → "the backend's secret store" | always-on rule names a vendor the app does not use |
| `.claude/rules/git-workflow.md` staging row | "Supabase is one shared project until…" → "no backend; if one is added, its staging model: `DOC_CLOUDFLARE_WORKERS.md` § Staging backend" | false for this app |
| `.claude/rules/architecture.md` § Folder structure, `.claude/rules/file-placement.md` Backend line | prefix "None in this app; a lap that adds one also whitelists its folder (protected)." | keeps the convention but matches the removed whitelist entry |
| `.agents/skills/loop-plan/references/deepen-modules.md` | drop `stack-port-supabase` from the ratchet list | rule deleted |
| `.agents/skills/loop-plan/references/modularity-scores.md` | drop the Supabase adapter row and worked example 2; "Radix/Supabase" → "Radix" | adapter deleted |

Generated mirrors (`.cursor/rules/*.mdc`, `.claude/skills/`) follow via `node scripts/sync-agent-config.mjs`.

## In scope (not protected)

- `AGENTS.md` project line: drop "+ Supabase" from the stack.
- `scripts/project-structure-validator.js`: drop the two `supabase/.temp` ignore entries.

## Out of scope (kept on purpose)

- `.claude/rules/database.md`, `cloud-functions.md`, `api-integration.md`: path-scoped, load only if `migrations/` or `supabase/functions/` files appear; then their Supabase guidance is the harness default and correct. Zero context cost now.
- `.claude/rules/security.md` § Database verification lines (point at `database.md`; conditional).
- `.agents/skills/loop-backlog/references/onboarding.md` Supabase rows (the onboarding template for forks that do configure Supabase).
- `scripts/change-classify.cjs` Supabase path handling (dormant tooling, tested; separate harness concern).
- `CHANGELOG.md`, `documentation/**` history and banners (PR 4 handled live docs).
- `.dependency-cruiser-baseline.json`: has no Supabase entries; untouched.

## Size

S (config and wording edits, ~15 files, no app code).

## Plan

1. Wait for PR 4 to land and consent; branch `claude/supabase-protected-cleanup-<id>` from updated `main`.
2. Make the edits in the tables; run `node scripts/sync-agent-config.mjs`.
3. Run the acceptance grep and the gate list; `loop-check` (S).
4. `loop-ship`: commit `chore: drop Supabase from protected harness files`, push, dispatch CI, PR.
