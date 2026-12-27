# Copy the maths (`pattern-export`)

## Purpose

Turns one pattern into self-contained code for another project, at the slider values on screen: a plain GLSL ES 3.00 fragment shader or a three.js `ShaderMaterial` for GPU patterns, plain TypeScript for the processor patterns. Everything it needs is inlined (noise helpers, seeded random numbers, the simulation step and start state), and the sliders become constants named after their label (`COVER`; `A` and `B` are `#define`d to them).

The copy is built from the same pattern GLSL, noise library, shader builder and algorithm files the app runs, so it cannot drift from what is on screen (lap `pattern-copy-export` D1, D4).

## Structure

- `api/patternExport.ts` — public: `listPatternExportFormats(pattern)`, `buildPatternExport(pattern, values, format)`, `SHADER_DIVIDER` (starts each shader when a copy holds two). Builds the GLSL and TypeScript formats.
- `api/patternExport.test.ts` — every copied shader stands on its own (version line, every called function and used name declared, balanced braces), the three.js snippets are valid TypeScript, and the copied TypeScript, run on its own, places exactly what the app places. It runs over every pattern and every mode (`SELECTABLE_PATTERNS`).
  A pattern that calls a GLSL built-in the test does not know yet (the canopy added `fwidth`) adds it to the test's `GLSL_BUILTINS` list.
- `services/patternExportThree.ts` — the three.js format, with the ping-pong simulation for patterns that have one.
- `services/patternExportText.ts` — constant names, number formatting, the comment header, import stripping.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/patternShaderSource` — the shader builder the renderer uses too.
- `@/features/nature-patterns/services/glslNoise`, `services/seededRandom.ts?raw` — inlined into the copies.
- `@/features/nature-patterns/services/patternCatalog` — tests only: every pattern at its `startValues`.
- Used by `@/features/nature-patterns/hooks/usePatternExport`.
- Each CPU pattern's `copy` field (`api/<name>Pattern.ts`) supplies its algorithm source, shared helper sources and usage example; a moving one also names its step function (`motion.entry`), which the copy's header mentions; a simulation's `seedSource` supplies the start state, and its `channels` and `startState` texts describe the state in the copy's comments.
