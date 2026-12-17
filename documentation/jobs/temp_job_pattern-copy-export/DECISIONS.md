# Decisions — pattern-copy-export

Job: `temp_job_pattern-copy-export`
Updated: 2026-12-17

## Closed

| id  | topic                            | status       | choice                                                                                                                                                                                                                                                                                                                                                          | source                   | notes                                                                  |
| --- | -------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------- |
| D1  | no drift between copy and screen | closed       | one shader builder (`buildPatternFragmentShader` / `buildSimulationFragmentShader`) assembles the live and the copied shader from the same pattern GLSL and noise library; only the declarations differ (live: uniforms; copy: constants named after the slider, `#define A <NAME>`). The shared `main` reads `SPAN`, so the live uniform `uSpan` became `SPAN` | loop-plan (clear-winner) | Rejected: a separate export template (can drift).                      |
| D2  | three.js output language         | closed       | TypeScript-compatible snippet (plain JS for single-pass patterns; the spots helper keeps its TS types)                                                                                                                                                                                                                                                          | loop-plan (clear-winner) | Rejected: a hand-written JS copy of the seed (would drift).            |
| D4  | CPU copy cannot drift            | closed       | the algorithm moved to an import-free file per CPU pattern (`poissonDiscPlacement.ts`, `phyllotaxisPlacement.ts`, `branchGrowth.ts`), copied via `?raw`; each pattern's `copy.example` is checked by a test that runs the copied TypeScript and compares it with `make`                                                                                         | loop-build               | Rejected: copying the whole pattern module (drawing code and imports). |
| D3  | GLSL compile test in CI          | open → asked | CI runs a structural self-containment test (version line, every called function and used name declared, balanced braces); all 20 copied shaders were compiled and linked with real WebGL 2 in the browser once (three.js prefix emulated). A real compile in CI needs a new devDependency (a headless browser runner)                                           | loop-plan                | Stop list: new dependency.                                             |

## Log

- 2026-12-17 — D1, D2 closed (clear-winner); D3 asked.
- 2026-12-17 — D1 refined and D4 closed during build.
