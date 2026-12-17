# Brief — git-rule-no-required-checks

## Problem

`.claude/rules/git-workflow.md` § Mode behavior table says `main`'s ruleset requires the `test` and `pr-title` status checks. The live ruleset no longer requires them, and in this repo GitHub never starts `pull_request` or `push` workflows by itself (only `workflow_dispatch` runs exist), so the always-on rule states a false fact and gives agents no way to get CI.

## Success check (acceptance test)

```bash
git grep -n -E "required \`test\` and \`pr-title\`|PR \+ required \`test\`" -- .claude/rules README.md documentation/DOC_CLOUDFLARE_WORKERS.md documentation/DOC_CONTRIBUTING.md
```

returns nothing (on `main`: 5 hits), the `main` ruleset row names the dispatch command and the green-`test`-and-`pr-title` merge condition, and `node scripts/sync-agent-config.mjs --check` passes.

## Owner test

None (no user-visible change). Owner consented to the protected-file edit on the owner board (2026-12-17).

## In scope

- `.claude/rules/git-workflow.md` (protected, consented): `main` ruleset row; invariant "never relax the `main` ruleset further".
- Not protected: `README.md`, `documentation/DOC_CLOUDFLARE_WORKERS.md`, `documentation/DOC_CONTRIBUTING.md`.
- Generated mirror `.cursor/rules/git-workflow.mdc`.

## Out of scope

- `.agents/skills/loop-backlog/references/onboarding.md` § Model C "Ruleset confirmation gate" still checks for required `test` and `pr-title` (protected, consent does not cover it) — reported to the orchestrator.
- `.agents/skills/loop-ship/references/push-safety.md` "merge blocked" diagnosis (generic, still correct wording) — reported.

## Size

XS (wording in 4 docs + mirror).

## Plan

1. Edit the rows; run `node scripts/sync-agent-config.mjs`.
2. Acceptance grep, `pnpm format:check`, `validate:structure`, `validate:docs`, sync check.
3. Commit `docs: main ruleset has no required checks; dispatch CI by hand`, push, dispatch `ci.yml`, PR.
