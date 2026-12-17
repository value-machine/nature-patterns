# App vision & goals

> **Vision status:** `ACTIVE` — product SSOT for nature-patterns. Agents read this before product or UX work.

---

## Problem statement

A game maker who builds several games keeps needing natural-looking surfaces and placements — clouds, rock, cracked mud, sand, water light, rain, currents, skin patterns, forests, plants, branches — and wants them made from maths, cheaply, instead of painted or photographed. The methods exist, but they are scattered over papers and shader sites, and it is hard to see what each one looks like at different settings, what it costs per frame, and how to lift it into a different engine. A first version of twelve such patterns lived inside one game's explainer page (the "Maths of duckweed" lesson); it was useful enough that it should be its own place to play, expand and copy from.

---

## User persona

- **Who:** the owner, a game maker working on several browser games (three.js and plain WebGL), and anyone who finds the public app. Comfortable with games and maths ideas, judges by looking rather than by reading terminal output; writes in plain English or Dutch.
- **Goals:** see a pattern live, move its two sliders to find where it looks right and where it breaks, understand in one paragraph why it looks natural and what it costs, and copy working code into another game.
- **Frustrations:** examples that need a framework or a build step to run, code that only works inside the page it came from, and costs that are never stated.
- **Constraints:** uses a desktop and a phone; the page must work at 400 px wide and in light and dark; no accounts.

---

## App's role

- **In one sentence, this app:** is a public playground of procedural nature patterns, each a small copyable module with live sliders, a plain explanation, its cost and its real code, plus a map of the wider toolbox of methods.
- **It is not:** a game, an engine or a library to install; not an editor that saves your settings; not tied to one game (texts say what a pattern is "good for" in games in general).
- **Integrates with / assumes:** nothing. Static site on Cloudflare Workers, raw WebGL2 (no graphics library), no backend, no `.env`. The boilerplate's Supabase auth code is present but unused.

---

## North-star goals

- **Copyable:** any pattern can be moved into a three.js or plain WebGL game by pressing "Copy the maths" (self-contained GLSL, a three.js material or plain TypeScript at the current slider values) or by copying one module and reading its README.
- **Growable:** adding a pattern means adding one folder under `src/features/nature-patterns/` and one line in the catalog.

---

## Open questions

- Which next patterns to add from the toolbox map (dead leaves, signed distance fields, Gerstner waves, cellular automata are cheap candidates).
- Whether to remove the unused auth / Supabase / error-reporting code from the boilerplate.
