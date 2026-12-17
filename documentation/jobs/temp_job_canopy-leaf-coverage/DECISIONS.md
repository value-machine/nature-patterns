# Decisions — canopy-leaf-coverage

Job: `temp_job_canopy-leaf-coverage`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | What replaces the smooth crown | closed | The lobed crown surface is removed. Between leaves shows the crown's inside: the plain dome at 88 % of the radius and 90 % of the height, so its rim is under leaves everywhere | loop-plan (clear-winner) | Alternatives: a third leaf grid for full cover (nine more leaf tests per pixel, about a third more cost, still gaps at the rim); no fill at all (black holes through every crown) |
| D2 | Outline of a crown | closed | Each leaf may sit 5 to 22 % outside its crown, a random amount per leaf: the outline is ragged and made of leaves | loop-plan (agent-pick, tie) | Alternative: keep the fixed 8 % (a clean circle of leaves, close to the rejected dome look). The lobes went with the surface; 22 % is the most that keeps the 3 × 3 crown lookup exact at the largest leaf size |
| D3 | Brightness of the crown's inside | closed | 0.74 times the tree's green, lit with a normal that leans outward (flat in the middle, as much as the leaves at the rim) | owner (chat, mid-lap) | The first try was flat and half as bright; the owner found the contrast in luminosity between leaves and what is under them too strong |
| D4 | Stated cost | closed | Leaves 290 thousandths of a second on the scale of the README table (was 318), 1.8 in the app (was 2.0); clump figures untouched | loop-build | Old and new code timed in the same run on this session's machine (280 and 255), scaled to the earlier table |
| D5 | Acceptance test | closed | One test beside the code that the Leaves shader holds no lobed crown and its stated cost did not rise; look, flicker and cost by browser script | loop-plan | Vitest has no WebGL |

## Log

- 2026-12-17 — D1, D2, D5 closed via loop-plan; D3 by the owner in chat; D4 via loop-build
