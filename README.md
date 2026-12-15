# The Lantern Archive: Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zavonlame/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zavonlame/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the make.fun bounty
"Make the best spot the difference game". Two near-identical pictures sit
side by side; something quiet has changed in the second one. Ring every
change before the lantern clock runs out.

## The three chapters

1. **Harbor Dawn** — 7 differences among the lighthouse, sailboats and the
   dock cat. A gentle warm-up.
2. **Night Market** — 9 differences hidden in string lights, awnings,
   lanterns and fruit crates.
3. **Observatory Garden** — 12 differences under a ringed planet: a comet,
   an owl, a fox and a greenhouse that may or may not be lit.

Every scene is painted procedurally on canvas — no image files, no network
requests, fully offline from static files.

## How to play

- **Mouse:** click a difference on either picture. Found changes get a gold
  ring and a green check on both sides.
- **Keyboard:** arrows or WASD move the reticle (mirrored on the other
  picture), Q switches sides, Enter or Space marks the spot.
- **H** spends one of three hints: a cyan ring pulses around a hiding place.
- **P** pauses, **M** mutes the synthesized sound, **R** restarts the
  chapter, **1–3** jump between unlocked chapters.
- Wrong guesses cost 5 seconds and break your combo. Fast, clean finds
  build combo points; finishing banks a time bonus and up to three stars.

## Run it

Serve the `game/` folder with any static server, or:

```sh
node serve.ts          # http://localhost:8097
```

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html`, `game/style.css` — the fixed 1280×720 stage
- `game/js/scenes.js` — the three scene painters and their difference lists
- `game/js/main.js` — game state, input, HUD, markers, overlays
- `game/js/audio.js` — synthesized WebAudio sound, no audio files
- `screenshots/` — four real renders of the game (`?shot=1..4` staging)
- `main.ts` — Node 22 hand-in program; `serve.ts` — local play-test server

MIT licensed; see `LICENSE`.
