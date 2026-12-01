# Moonpetal Nights

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A night gardening game built for the [make.fun bounty "Make the best gardening game"](https://make.fun/c/best-gardening-game-20261201-2200).

## The game

Plant glowing moonflowers under a turning moon. Twelve beds, four crops on
different schedules — quick Moonpetals, steady Glowberries, Full-Moon-loving
Starpetals and thirsty Nightmelons. Water the beds, shoo the red pest
fireflies, welcome the gold pollinators, and sell your harvest — the Full
Moon pays double. One lunar week, seven nights; the season ends with your
totals.

- **Complete gardening loop:** plant, water, grow through five visible
  stages, harvest, sell, buy more seeds.
- **A real choice every night:** quick crops now, or save the bed for a
  slow crop that blooms on the Full Moon.
- **Living world:** crops creep forward while you play, water carries
  between nights, pests nibble on dark nights, fireflies drift and bless
  the beds.
- **Feel:** watering-can cursor, instant planting/watering/harvesting,
  synthesized WebAudio sound (no audio files), pause, instant restart,
  day and season ends with totals.

## Play

Open `game/index.html` in desktop Chrome (serve the folder with any static
server, e.g. `python3 -m http.server`), or play at the screenshots' scenes
with `?shot=cover|title|harvest|night&seed=7`.

- Click a seed card (or press 1–4) to pick a seed, click an empty bed to
  plant. `T` trowel, `C` watering can, `B` harvest basket.
- Click a bed with the can to water it (10 tank water); click a ripe,
  glowing crop with the basket to harvest it.
- Click red pest fireflies to shoo them; gold fireflies bless a bed.
- `Space` ends the night, `P` pauses, `R` restarts the season, `M` mutes.

## Structure

- `game/index.html` — the page, one canvas.
- `game/src/main.js` — bootstrap and render loop.
- `game/src/state.js` — game state and rules.
- `game/src/render.js` — all canvas drawing (HUD, calendar, beds, sprites).
- `game/src/crops.js` — crop catalogue and the lunar calendar.
- `game/src/input.js` — mouse and keyboard input.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/shots.js` — screenshot scenes (`?shot=`).
- `game/src/rng.js` — seeded random numbers.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.

Original art, sound and code — no assets from anywhere else.
