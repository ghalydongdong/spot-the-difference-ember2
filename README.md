# Spot the Difference — Ember Edition

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ghalydongdong/spot-the-difference-ember2/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ghalydongdong/spot-the-difference-ember2/reward.svg)

A complete, original spot-the-difference game in plain canvas — no libraries, no network, no build step.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then http://localhost:8080).

- **3 hand-drawn vector scenes** — Ember Harbor, Ember Kitchen, Ember Garden — each with **7 differences**
  (colour swaps, vanished objects, a clock telling another time, lit windows, missing apples…).
- Two near-identical pictures side by side; **click either panel** to mark a difference.
  Found differences get a glowing red ring + check on **both** panels, with a counter of how many remain
  and progress pips in the HUD.
- **Hint** button (key `H`) pulses a ring around one unfound difference, −75 points, 20-second cooldown.
- Timer, score, wrong-click penalty (−50), generous hit tolerance, win screen with time bonus and next-scene flow.
- Start screen with scene thumbnails; keys `1`–`3` pick a scene, `R` restarts. Small WebAudio chimes, no audio files.

## Layout

- `main.ts` — Node 22 entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
  via the vendored `vendor/makefun-game.ts` (kit copy, unchanged).
- `game/` — static game (`index.html`, `src/main.js`, `src/scenes.js`).
- `screenshots/` — real headless-Chrome renders of the game's own code (`?shot=harbor|kitchen|garden|start`
  stages a mid-game frame: 3 found, 4 remaining, hint ring showing).

## License

MIT — see `LICENSE`.
