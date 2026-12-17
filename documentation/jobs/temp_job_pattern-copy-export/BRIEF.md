# Brief — Copy the maths per pattern, ready for other projects

Task: Copy the maths per pattern · Lap: temp_job_pattern-copy-export · Harness: v0.44.0

## Problem

Owner (relayed): "It should also allow the user to copy the maths for that specific nature element. To implement in different projects." The copy button gives only the app's shader or module source, not a paste-ready piece with the values on screen.

## Success check

For every pattern and every offered format, the copied text is self-contained (every helper inlined, current slider values as named constants or uniform defaults, a comment header with what it makes, inputs, units of `p`, run-every-frame or bake-once) and compiles on its own (GLSL in WebGL2; TypeScript runs).

## Owner test

app — pick a pattern, move a slider, open "Copy the maths", switch format (GLSL / three.js / TypeScript), copy, paste into another project.

## In scope

- One export builder used by the copy panel **and** by the app's renderer, so the copied shader is the one on screen.
- Formats: plain GLSL (GPU), three.js `ShaderMaterial` snippet (GPU, incl. the spots simulation with render targets), plain TypeScript (CPU: tree spacing, leaf spiral, branching).
- CPU algorithms split into import-free files so the export is their real source.
- Tests: every snippet self-contained; TypeScript snippets transpile and run.

## Out of scope

- Will NOT do: a CI test that compiles GLSL in a real GPU context — needs a new devDependency (browser test runner); asked as a decision. Compilation is verified in a real browser by hand this lap, and every app visit compiles the same builder's output.

## Edges

| Feature area                      | Loop today                                  | Hook point                                                                   | Ride / new |
| --------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- | ---------- |
| `src/features/nature-patterns/**` | code panel shows app shader / module source | export service + format choice in the panel; renderer builds from the export | ride       |

## Size

S — one feature; mostly a new service, a split of three modules, panel change.

## Decisions

DECISIONS.md D1–D3.
