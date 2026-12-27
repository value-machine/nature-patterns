# Decisions — sky-scattering

Job: `temp_job_sky-scattering`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Toolbox map | closed | New row "Sky scattering along the view ray", every frame, weight 2, live; the lookup-table row stays not live | loop-refine (clear-winner) | Marking the lookup-table row live would be untrue: nothing is baked here |
| D2 | View | closed | A camera towards the sun, tilted up, with three ranges of hills | loop-refine (agent-pick, tie) | Alternatives: a fisheye of the whole sky (reads as a diagram), sky only (reads as a gradient). The hills take their haze from the same scattering, so they show aerial perspective |
| D3 | Movement | closed | A still picture (`animated: false`), drawn again only when a slider moves | loop-refine (agent-pick, tie) | Alternative: the sun moves by itself. Lost because the sun height is a slider, and a moving sun would fight it and cost every frame |
| D4 | Slider ranges | closed | Sun height −6° to 55° (start 3), haze 0–1 (start 0.35) | loop-build | Below −6° single scattering is no longer a fair picture, and 24 steps start to differ from the reference |
| D5 | Sunlight along the ray | closed | Closed form (Chapman function) and an exact path through an ozone shell | loop-plan (clear-winner) | Alternative: a second loop per step; more cost, and few steps give visible shells at dusk |
| D6 | Ozone in red | closed | 0.0016 per km instead of the papers' 0.00065 | loop-build (agent-pick) | Their value belongs to 680 nm; screen red is near 610 nm. With 0.00065 dusk came out purple |
| D7 | Light that bounced twice | closed | A rough term: air is also lit by the blue sky overhead | loop-build (agent-pick) | Pure single scattering left the upper sky dark and brown at low sun. The code and README call it a rough guess |
| D8 | Estimated cost | closed | `estimated-cost/api/estimatedCost.ts` holds the scaling and the sentence; canopy, snowflake and waves use it | loop-plan (clear-winner) | Third use, so extracted (code-style F2). Figures and words of the others are unchanged |

## Log

- 2026-12-27 — D1–D8 closed in an orchestrated thread (owner away; ties agent-picked).
