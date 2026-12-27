# Decisions — leaf-veins-pattern

Job: `temp_job_leaf-veins-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Mode of the leaf-shapes pattern, or a pattern of its own | closed | A pattern of its own, folder `space-colonisation`, own thumbnail | loop-refine (agent-pick, tie) | Alternative: a mode on the `fourier-leaf` switch (no count changes, no new thumbnail). Against it: modes are "other ways to grow the same thing" (types, lap jungle-canopy D3), and this is another method with its own toolbox row; pattern folders are named for the method; a mode module importing the outline while `fourier-leaf` lists the mode would be an import cycle between two nested features |
| D2 | Open or closed venation | closed | Open (a tree of veins, no loops) | loop-refine (clear-winner) | The task gives the open algorithm. Closed venation needs each point to be reached by every vein it attracts; deferred. The sketch showed the open form already reads as a leaf (straight midrib, arching side veins) |
| D3 | The leaf | closed | One fixed plain `LeafShape` (no lobes, no teeth), tip up on a tall canvas, tip right on a wide one | loop-refine (agent-pick, tie) | Alternatives: a random leaf per visit (the picture must be the same on every visit), a lobed leaf (veins must turn round notches; the sliders are about the veins). Owner chose "one large green leaf on a dark ground" |
| D4 | Slider a | closed | "Growth points", 200 to 2000, start 1000; the spacing of the Poisson-disc points is set so about that many land in the blade | loop-refine (clear-winner) | Task: "a = vein density (point count)". `placeSpacedPoints` takes a gap, not a count, and stops at 4000 points, so the points are placed over the leaf's bounding box only |
| D5 | Slider b | closed | "Kill distance (% of leaf)", 0.6 to 4 % of the blade's length (stalk join to tip), start 1.2 | loop-refine (clear-winner) | Task: "b = kill distance". A share of the leaf length, so the picture is the same at every canvas size. The step is 0.6 % of the length; the kill distance is never below one step, or a vein could step over its point |
| D6 | Nearest search | closed | Each growth point remembers its nearest vein node and is compared only with the nodes added in the last step; no spatial grid in the growth | loop-refine (clear-winner) | Task hint: "use a spatial grid for the nearest search". The memory makes the whole growth points × nodes comparisons (a few million), measured in the sketch; a grid would add code for no visible gain. The grid stays where it is, in the reused Poisson-disc placement |
| D7 | A vein node that would grow the same way twice | closed | It heads for the nearest of its points instead; growth also stops after 1000 steps | loop-refine | Not in the paper. Without it a node between two points keeps making the same child for ever (seen in the sketch: 35,000 nodes, points never reached). Harm lands before anyone catches it: the page would hang |
| D8 | Cost statement | closed | Measured live on the device by the existing cost line; the "good for" text gives the counts | loop-refine | No estimate is shown as a measurement |
| D9 | Stubs | closed | Side twigs of one or two steps are trimmed after the growth, in one pass; a fork always keeps one branch | loop-build | Seen in the browser: a vein passing a point just outside the kill distance leaves a stub; hundreds of them read as hairs. Alternative: a smaller step (more nodes, same hairs, shorter) |
| D10 | Grid place and look | closed | Between sand ripples and rain rings; green blade lighter towards the tip on the dark ground the owner chose, pale veins in thirteen width classes | loop-build (agent-pick, tie) | Alternative: last in the grid, next to the leaf shapes (two leaf pictures side by side). No green neighbour (lap jungle-canopy D8) |
| D11 | No-WebGL notice | closed | "The patterns made on the processor still work", without a count | loop-build | Claim check found it said "three" while four thumbnails were processor patterns; this lap adds a fifth (debt signal I4, in the focus set) |
| D12 | Cost of spreading the points | closed | Left as it is; reported to the orchestrator as a Foundation task | loop-build | Measured: `placeSpacedPoints` takes about half of `make` (45 to 53 % over two settings) (it throws darts until 2,500 miss in a row). Changing it is outside this lap's edges |

## Log

- 2026-12-27 — D1–D8 closed via loop-refine; D9–D12 via loop-build
