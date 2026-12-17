# Decisions — remove-unused-backend

Job: `temp_job_remove-unused-backend`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Delete or keep the unused backend code | closed | Delete it | owner (owner board card `onboarding--unused-backend`, https://claude.ai/artifact/LdvtC12vmYGDTtwaXWLuvP) | Covers Supabase, sign-in (Google, guest sessions) and error reporting |
| D1 | What replaces the account menu | closed | A single theme button in the top bar | loop-refine (clear-winner) | Alternative: keep a one-item dropdown; a menu with one item only adds a tap |
| D2 | Protected files that still mention Supabase | closed | Left untouched; one backlog task asks for consent | loop-plan | `.dependency-cruiser.cjs` stack-port rule, `projectStructure.config.cjs` whitelist, rules `testing.md` and `platform.md` |
| D3 | `DOC_SUPABASE_GOOGLE_OAUTH.md` | closed | Kept, with a "no backend" banner | loop-check | The onboarding skill (protected) links to it; `validate:docs` fails without it |

## Log

- 2026-12-17 — D0 answered on the owner board; D1–D3 closed by the agent.
