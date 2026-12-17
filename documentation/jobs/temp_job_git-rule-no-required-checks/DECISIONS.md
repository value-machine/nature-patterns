# Decisions — git-rule-no-required-checks

| # | Decision | Status | Choice | Decided by | Notes |
|---|----------|--------|--------|------------|-------|
| D1 | `main` ruleset contents (Model C, this repo) | closed | `pull_request` (squash only) + `non_fast_forward` + `deletion`; no required status checks, no bypass actors, no required approvals | owner (board, 2026-12-17) | Required checks can never report because GitHub starts no `pull_request`/`push` runs here (only `workflow_dispatch`; Actions settings verified) |
| D2 | How CI gates a merge | closed | Agents dispatch `ci.yml` by hand after each push (`gh api -X POST repos/value-machine/nature-patterns/actions/workflows/ci.yml/dispatches -f ref=<branch>`) and merge only when `test` and `pr-title` are green on the PR head | owner (board, 2026-12-17) | Recorded in `.claude/rules/git-workflow.md` § Mode behavior table → **`main` ruleset**; the invariant becomes "never relax the `main` ruleset further" |
