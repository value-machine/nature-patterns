# Decisions — nature-patterns

Job: `temp_job_nature-patterns`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | hosting before first lap | closed | build without a preview; owner connects Workers Builds after merge | loop-backlog | Owner decision relayed by the starting session: prepare the repo, give dashboard steps. |
| D2 | pattern module shape | closed | nested feature per pattern, public module in `<pattern>/api/<name>Pattern.ts` | loop-plan (clear-winner) | `api/` is the public seam dependency-cruiser allows across nested features; folder named for the method (role), not the picture. |
| D3 | renderer and noise home | closed | `nature-patterns/services/` | loop-plan (clear-winner) | Only this feature draws; a game copies the file. |
| D4 | code shown by "copy the code" | closed | GPU: complete runnable fragment shader (header + noise + pattern + main); CPU: the module's TypeScript source (`?raw`) | loop-plan (clear-winner) | Pasting it alone works. |
| D5 | second view | closed | route `/toolbox` with top-bar links | loop-plan (clear-winner) | Linkable; patterns stay on `/`. |
| D6 | auth / Supabase code | closed | keep, unused on the pages; profile menu stays for the theme toggle | loop-refine (clear-winner) | Deleting it is an owner offer (onboarding Supabase task), not part of this lap. |

## Open

| id | topic | status | options briefly | blocked phase |
|----|-------|--------|-----------------|---------------|

## Log

- 2026-12-17 — D1–D6 closed (clear-winner / relayed owner decision)
