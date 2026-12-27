# Snowflake growth (`snowflake-growth`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game: a six-armed snow crystal that grows from one frozen cell (Reiter's cellular model on a hexagonal grid).

Shown under **Ice** in the grid filter (`subject: "ice"`).

## Structure

- `api/snowflakeGrowthPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)`, slider specs, presets, texts and estimated cost, plus the simulation step shader.
- `api/snowflakeGrowthSeed.ts` — `createSnowflakeGrowthSeed()`, the start state: all zeros (its source also goes into the three.js copy).

## Dependencies

- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — how the estimated cost is worked out.
- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/reaction-diffusion/api/reactionDiffusionPattern` — its measured cost, the reference the cost estimate is scaled by.
- The shared noise library is put in front of the pattern by the renderer; this pattern does not call it.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete and carry the sliders as you set them, under the slider's name (`A` and `B` are `#define`d to those names):

- **GLSL** — two plain GLSL ES 3.00 fragment shaders (simulation step, display).
- **three.js** — a TypeScript snippet with a `THREE.ShaderMaterial` and a `createSimulation(renderer)` that sets up the two render targets and the step pass.

Uniforms it reads:

- `A` = humidity (Reiter's β), 0.35–0.65 (start 0.5): the water every cell starts with and the rim keeps supplying
- `B` = thickening, 0–1 (start 0.6), on a log scale: Reiter's γ = 0.0001 · 16^B (0.0001 to 0.0016), the water a cell at the ice gains each step by itself. It hardly changes how fast the arms grow; it fills the crystal in
- `uSim` — the simulation state texture (see below)

`p` is a position where the crystal is about 0.87 tall, with one arm upright (the app shows 1 across the height); scale `p` to size it.

### Bake once or run every frame?

Grow it once (600 to 3,800 steps, depending on the humidity), then keep the texture and stop stepping. Run it live only to show the freezing itself.

### The simulation

Two `RGBA16F` textures of 256 × 256 and `EXT_color_buffer_float` (WebGL2) to render into them. Both shaders read single texels (`texelFetch`), so filtering and wrapping do not matter.

1. Start with both textures all zero.
2. Each step: draw a full-screen pass with `simulation.stepGlsl` into texture B, reading texture A as `uSim`; then swap.
3. To show it: bind the latest texture as `uSim` for `col`.

What the step shader does besides Reiter's rule:

- **Hexagonal grid in a square texture:** cell (q, r) in axial coordinates is texel (q, r) + 128; the six neighbours are `HEX`. The display turns a position into axial coordinates and blends the three nearest cells.
- **Water in two channels:** water = red + green, red in steps of 1/1024. A half float alone steps by 0.0005 near 1, which is coarser than the smallest thickening.
- **The cycle:** the corner texel (0, 0) counts the rest and remembers the sliders. When the arm along +q is two cells from the rim, growth stops for `REST` (720) steps, then the crystal starts again. It also starts again when `A` or `B` differ from the remembered ones. For a crystal that stays, stop stepping when it has arrived, or set `REST` very high.

## Decisions

- Each cell reads its two rings of neighbours (19 texels) so the rule is exactly Reiter's in one pass (lap snowflake-pattern D1).
- A slider move starts the crystal again, inside the step shader; the stage and the copy behave the same (D3, D4).
- The warm-up (1,800 steps) ends in the rest after the first crystal at the start values, so the thumbnail and a paused stage show a whole crystal; after a preset it lands wherever 1,800 steps get that crystal (D7).
- The second slider is called Thickening, not freezing speed: it changes how filled-in the crystal is, hardly how fast it grows (D10).
- One arm points up, and the crystal is 0.87 of the height, so the tips stay in view on a stage down to three quarters as wide as it is tall (D11).
- The picture is shaded from the continuous water value, softened over one pixel, with no noise texture (owner taste, D9).
- Cost figures are estimates scaled from software-renderer timings (lap jungle-canopy D6).
