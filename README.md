# GOBBLE RUN — Thanksgiving Breakout

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/adzinsyariif/nw1230-turkey/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/adzinsyariif/nw1230-turkey/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entry for the make.fun bounty **turkey-run-game-01** — "Make the best turkey escape game".

## The game

You are **Percy the turkey**. Thanksgiving dinner is at six, and you are the main course.
Sprint, dash and hide from Farmer Hank — who patrols, searches your last-seen spot, chases,
and finally tries to corner you by cutting off where you are heading. Dodge the telegraphed
falling carving knives, stay out of the glowing ovens, gather corn to unlock each escape gate,
and break out through three stages: **Farmyard → The Barn → The Kitchen**.

- **Controls:** WASD / arrow keys or hold the mouse to run · SPACE/SHIFT dash (stamina) ·
  H inside a haystack to hide · P pause · M mute · R restart
- **HUD:** score, distance in metres, lives (🦃), corn progress, stamina bar, SPOTTED/CORNERED alerts
- **Depth:** three difficulty levels (Chill / Spicy / Thanksgiving Panic), near-miss bonuses,
  pumpkin-pie extra lives, narrow-escape moments, best-score chase
- **Feel:** synthesized WebAudio gobbles, chimes, stings and a banjo loop — no audio files;
  danger vignette while chased; floating score popups; invulnerability grace after a grab so
  every escape stays fair

## Run it

Static files, no build step, no network. Serve `game/` with any static server and open
`index.html` in a desktop browser:

```sh
npx serve game   # or: python3 -m http.server -d game
```

## Hand-in (make.fun program)

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — shell, menus, HUD
- `game/src/config.js` — tuning + the three stage layouts
- `game/src/input.js` — keyboard/mouse sampling
- `game/src/audio.js` — synthesized sound effects and music
- `game/src/world.js` — entities, spawning, collisions, stage flow
- `game/src/farmer-ai.js` — Hank's patrol/search/chase/corner brain
- `game/src/render.js` — all canvas drawing
- `game/src/main.js` — screens, HUD wiring, game loop

MIT licensed. All art, code, sound and names are original to this entry.
