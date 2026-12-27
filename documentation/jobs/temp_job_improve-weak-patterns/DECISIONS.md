# Decisions — improve-weak-patterns

Job: `temp_job_improve-weak-patterns`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Which patterns | closed | Mountain ridges, trees that keep their distance, rain rings | loop-refine (agent-pick, tie; owner away) | Next weakest: currents (square eddies at the smallest size, specks at streak length 1) and cracked mud (flat plates) |
| D2 | Ridges | closed | Gradient noise instead of value noise, ranges bent once per pixel, coast faded over two pixels | loop-build | The square look comes from value noise folding along its grid. Stronger bending (0.38) smeared the slopes; 0.24 kept |
| D3 | Trees | closed | Tufts of leaves heaped into a dome, painted in `draw`; places and copied code unchanged | loop-build (agent-pick, tie) | Alternative: paint in `make` so the cost includes it; that would change the copy, which is about placement. The app text says painting comes on top |
| D4 | Rain | closed | A few fine rings per drop, drop sizes vary, a small splash, cloudy sky mirrored in the water | loop-build | Sums of sine waves for the calm water gave diagonal streaks; layered noise did not |
| D5 | Cost figures | closed | Old measured figure times the software-renderer ratio: ridges 0.3 to 0.9, rain 0.28 to 0.4, marked as estimates | loop-build | One helper for both. The canopy and snowflake estimates have their own copies in files this lap may not touch |
| D6 | Waves' cost sentence | closed | Its ridges yardstick is pinned to the first version's 0.30 | loop-build | Without it the sentence would have changed to a wrong sum |

## Log

- 2026-12-27 — D1–D6 closed; ties decided by the agent (owner away)
