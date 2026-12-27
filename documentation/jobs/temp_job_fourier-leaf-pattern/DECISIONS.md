# Decisions — fourier-leaf-pattern

Job: `temp_job_fourier-leaf-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Polar or elliptic-Fourier form | closed | Polar radius(θ), then the blade made narrower along the midrib and bent | loop-plan (clear-winner) | The task left this to the plan. Wave heights add up to at most 0.8, so the radius cannot reach zero and the edge cannot cross itself; the (x(t), y(t)) form gives no such guarantee under two free sliders. Cost: no lobes that widen outward |
| D2 | Values of the lobe slider | closed | Odd only: 1, 3, 5, 7, 9 (step 2), start 5 | loop-plan (agent-pick, tie) | Alternative: every count 1–9. An even count puts a lobe where the stalk joins, which no leaf has. The task said "about 3–9"; 1 is the unlobed leaf |
| D3 | Pointed lobes and teeth | closed | Overtones 3 and 5 of the lobe wave (random per leaf); teeth: a wave of 20–40 round the leaf (10–20 teeth per side) with one overtone, 60 % of leaves | loop-build | Still a sum of waves; lobe count stays the number of local maxima (tested) |
| D4 | Veins | closed | Straight lines to lobe tips (nine evenly spread edge points under five lobes), starting on the midrib behind their target, not before the stalk end, moved towards the middle until the line stays inside the edge (check finding: veins crossed the notches) | loop-build | Task: "a few straight side veins"; grown veins are out of scope |
| D5 | Look and grid place | closed | 30 leaves, green to red, on a dark ground; last in the grid | loop-plan (agent-pick, tie) | Alternatives: green leaves on a pale ground (close to the rosette and canopy thumbnails). Placement: best of ten random spots, no new mechanism |
| D6 | Width follows lobe depth | closed | A lobed blade is up to 75 % of the way to round, with a shorter tip and less bend | loop-build | Seen in the browser: on a narrow blade five lobes read as a thin star, not a leaf |
| D7 | Cost statement | closed | Measured live on the device by the existing cost line; the "good for" text gives the count (about 30 leaves × 360 points × 7 waves, once per slider change) | loop-plan | No estimate is shown as a measurement |
| D8 | Toolbox map | closed | New row "Fourier outlines" in the Growth family, made once, light, live | loop-plan | No existing row matched (claim check) |

## Log

- 2026-12-27 — D1, D2, D5, D7, D8 closed via loop-plan; D3, D4, D6 via loop-build
