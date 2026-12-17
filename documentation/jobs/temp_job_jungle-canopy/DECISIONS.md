# Decisions — jungle-canopy

Job: `temp_job_jungle-canopy`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Scope | closed | One live canopy pattern, pure maths in one full-screen pass, three modes: clump crowns, clump crowns with sub-clumps, leaves over the edges (favourite, default). Fix the black pixel popping in the leaf mode; measure and state the cost | owner (chat + owner board, via orchestrator) | Rejected: dome crowns, tree sprites, painted noise texture, FFT. Sketch mode `M==3` not chosen |
| D1 | Size | closed | S, not the backlog's M | loop-refine (clear-winner) | One nested feature riding the pattern, mode, renderer and export mechanisms; the sketch already settled the design. Alternative M (full plan + lens review) buys nothing for a diff with no new mechanism |
| D2 | Names | closed | Folder and id `crown-canopy`; modes `clump-canopy`, `sub-clump-canopy`; shared GLSL in `canopyGlsl.ts` | loop-refine | Named for what it draws, like `wind-waves`; alternatives `jungle-canopy` (one biome), `texture-bombing` (the method, but the clump modes are not bombing) |
| D3 | Default mode and switch order | closed | Leaves is the pattern itself (thumbnail, default); switch reads Leaves / Clumps / Sub-clumps | loop-refine (agent-pick, tie) | `listPatternModes` puts the group first. Alternative: a `defaultMode` field so the switch could read Clumps / Sub-clumps / Leaves with Leaves preselected: a new mechanism for an ordering nobody asked for |
| D4 | Sliders | closed | Leaves: Leaf size, Shadow length (m). Clumps: Clumps per crown, Shadow length (m). Sub-clumps: Clumps per crown, Sub-clumps per clump | loop-plan (agent-pick) | The counts are the cost levers of the clump modes; shadow length is the strongest look lever everywhere. Alternatives weighed: crown size (changes density, exposes ground), lobe depth (barely visible under the leaves) |
| D5 | Flicker cause and fix | closed | Cause: every edge in the sketch is a hard yes/no (leaf ovals, crown rims, the highest-wins height test), normals of non-leaf pixels come from height differences taken across those jumps, and the shadow sample reads the same jumpy height; while the view drifts by fractions of a pixel, single pixels flip between a lit leaf, a dark crease and the black ground. Fix: pieces are laid over each other with an edge that fades over one pixel (`fwidth`) and a soft height test; all normals are closed-form; shadows read smooth round crowns | loop-plan | Verified on 40 moving frames, see Build notes |
| D6 | Stated cost | closed | The cost line of these three modes says it is an estimate and how it was made; `GpuPattern.costNote` carries the sentence | loop-plan | The reference chip (Radeon RX 6600M) is not reachable from a cloud session. Alternative: a bare `gpuMs` like `wind-waves`, which reads as measured |
| D7 | Pixel size in the shader | closed | `fwidth` of the position, not `uRes` | loop-build | The three.js copy has no `uRes`; `fwidth` also stays right on a tilted plane in a 3D game |
| D8 | Grid position | closed | Between light nets and open water | loop-build | Splits the two water pictures; no green neighbour |
| D9 | Toolbox map | closed | Row "Dead leaves and texture bombing" → live | loop-refine | It is this method: shapes scattered per grid cell, the higher one wins. The vision names dead leaves as a next candidate |

## Log

- 2026-12-17 — D0 closed by the owner before the lap; D1–D3, D9 closed via loop-refine; D4–D6 via loop-plan; D7–D8 via loop-build
