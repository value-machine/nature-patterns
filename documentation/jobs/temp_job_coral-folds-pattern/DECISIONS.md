# Decisions — coral-folds-pattern

Job: `temp_job_coral-folds-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Add the pattern | closed | Yes: filled coral loop with a lighter rim on a dark ground, growing into folds; maths from inconvergent "Shepherding random growth" | owner (live sketch, via orchestrator) | Must differ from the Brain coral preset of reaction-diffusion |
| D1 | Names | closed | Folder and id `differential-growth` (the method, like `poisson-disc`); shown as "Coral folds, lettuce edges"; functions `growLoopOnce`, `growFoldedLoop` | loop-refine (clear-winner) | Alternative `coral-folds` names one use; the toolbox row is called "Differential growth" |
| D2 | How the growth is shown | closed | Growth is the second slider; the same seed makes a lower value an earlier moment of the same loop, so dragging it shows the growing. No animation | loop-refine (agent-pick, tie) | Alternative: animate the growth with a play button. That needs a new stepped-CPU mechanism in the stage hook and pattern type (outside this lap's edges, and a new mechanism for one consumer); the task names "growth" as a slider |
| D3 | Chance of a random split | closed | 0.015 per edge and step | loop-build | At 0.0015 ("rare") the loop stalled near 200 points: on a smooth line pull and push balance and only random splits start new folds. 0.005 works but costs twice the steps; 0.04 gives stubbier folds |
| D4 | How far full growth goes | closed | 2.6 points per (canvas area / fold width²), at most 1,500 points; fold width 0.035 to 0.08 of the shorter canvas side, start 0.05, growth start 0.85 | loop-build | 3.6 touched the canvas edge at wide folds. Narrow folds hit the 1,500 cap and stay a smaller body (cost before size). A test keeps full growth off the edges |
| D5 | Look | closed | One filled body (#b8452f) with a soft shadow, lighter toward the rim by 14 thin see-through strokes clipped inside, and a bright rim line shifted toward the light; dark blue-black ground | loop-build | Five bands first: their edges showed as steps (owner taste: no hard edges). No texture |
| D6 | Cost shown | closed | The app's live figure for processor patterns ("On your device just now"), a measurement and not an estimate; README gives 12 to 48 thousandths of a second, measured in Node on the cloud machine (26 to 35 in Chromium at the start values) | loop-build | No phone was measured |

## Log

- 2026-12-27 — D1–D6 closed via loop-refine / loop-build (clear-winner, agent-pick for D2)
