# Decisions — interface-yours

| # | Decision | Alternatives | Why | By |
|---|---|---|---|---|
| D1 | Palette: Moss & paper (light bg #f4f5ee / primary #4f6a2a; dark bg #11150e / primary #a9bd5c) | Tide pool · Clay & lichen | Owner pick on the board (card interface-yours--palette), no note | owner |
| D2 | Icons and og-image rendered once with headless Chromium from `public/favicon.svg`; not committed as a script | committed generator script; new image dependency | onboarding.md § App identity assets: no new dependency, no committed script | agent |
| D3 | og-image on the dark surface, mark in the light-green dot colour, Inter text | light surface | Dark cards read better in chat apps; mark matches the dark favicon | agent |
| D4 | Flat primary button | keep bevel | Stated as default on the palette card; owner picked without objection | agent |
| D5 | Keep Cinzel headings (Inter headings reverted) | Inter for headings | Owner, after testing the preview: "the font was better in the previous font" | owner |
