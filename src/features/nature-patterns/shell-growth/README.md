# Coiled sea shell (`shell-growth`)

## Purpose

One processor pattern of the nature-patterns playground: a nautilus-like shell seen from the side. The coil is a logarithmic spiral; its stripes are the record of a row of pigment cells along the growing lip. Made once, as a finished RGBA picture plus the pigment record.

Shown under **Animals** in the grid filter (`subject: "animals"`).

## Structure

- `api/shellGrowth.ts` — the algorithm, with no imports so it copies as it is: `growPigment` (the cells), `coilRadius` / `coilTurns` / `fitCoil` / `locateOnCoil` (the coil), `pigmentAt`, `paintShell` and `growShell` (all of it in one call).
- `api/shellGrowth.test.ts` — checks the coil maths, the pulse rhythm, the stripe count and the painted picture (including that no ground colour is mixed into the shell).
- `api/shellGrowthPattern.ts` — slider specs, presets, texts and what the copy button adds (`copy`); `draw` only puts the painted pixels on the canvas.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — the small fixed differences between the pigment cells.

## The maths

**Coil** (Raup, "Geometric analysis of shell coiling", J. Paleontology 40, 1966): the outer rim is `r = R·W^(−turns back from the lip)`, with `W` the widening per full turn (slider A). A pixel lies in the whorl between two rims one turn apart; `locateOnCoil` returns how far back along the coil it is and where across the whorl. Growth lines are not straight spokes: their rim end trails `0.07·across²` turns behind, and the lip is the newest growth line. A nautilus is usually given as W ≈ 3; that figure is from memory, not checked against a source.

**Pigment** (Meinhardt's activator–inhibitor with saturation; the form of Fowler, Meinhardt & Prusinkiewicz, "Modeling seashells", SIGGRAPH '92, eq. 9, without inhibitor spread or base inhibitor production), one value pair per cell along the lip, Euler steps:

- `a += ρ·(a²/(1 + κa²) + ρ₀)/b − μa + D·(left + right − 2a)`
- `b += ρ·a²/(1 + κa²) − νb`
- `μ = ρ = 0.08`, `ν = 0.03`, `D = 0.08`, `ρ₀ = 0.05`, `κ = 0.2`; closed ends.

Because the inhibitor decays more slowly than the activator (`ν < μ`), the cells pulse instead of settling: stripes along the lip, which are radial stripes on the coil. Two things keep them from being a pinwheel, both inside the model: every rate of a cell is multiplied by its own pace, which rises 14 % from seam to rim (so stripes lean and now and then fork) and differs ±3 % per cell (seeded). One pulse takes about 110 steps (`STEPS_PER_PULSE`, counted; a test recounts it). Slider B sets how many steps pass per growth line, so that many pulses fit in one turn.

**Picture**: the whorl is lit as a rounded tube (light from the upper left, a narrow gloss), the seam lies in the shade of the older whorl, the shell throws a soft shadow on the ground, and the pigment fades out where a whorl gets only a few pixels wide. Outlines are one soft pixel wide.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: plain TypeScript with no imports — this algorithm file, the seeded random helper, the sliders as named constants as you set them, and `growSeaShell(width, height)`, which returns the same shell the app shows (a test checks this). `shell.pixels` is the RGBA picture: `new ImageData(shell.pixels, width, height)` for a canvas, or a data texture in three.js. `shell.pigment` (`rows` × `cells`, 0–1) is the stripe record on its own: on a 3D shell, use the turn along the coil and the place across the whorl as texture coordinates.

### Bake once or run every frame?

Once. The pigment takes a few thousandths of a second; painting takes most of the time and grows with the number of pixels (the app shows the time on your device). **Measured** in Node 22 on the cloud build machine: about 0.2 s for 1030 × 770 pixels, of which the pigment is about 5 thousandths. **Not measured:** any phone.
