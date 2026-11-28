# Gobble's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/trash-station/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/trash-station/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Thanksgiving is tomorrow. Farmer Bram has the knife. Run 1,000 metres to the woods — or become dinner.**

Gobble, a plucky turkey with opinions, has to outrun Farmer Bram across three legs of the farm: the sunny farmyard, the dark barn, and the kitchen where the oven is already lit. Jump fences and hay bales, slide under hanging cleavers, dash when Bram closes in, grab corn for points, hide in haystacks to lose him, and wash it all down with hot sauce. Reach the woods at 1,000 metres and Thanksgiving is cancelled.

## Run it

No build step, no network, no install. Any static server works:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a browser. The game is plain HTML and ES modules on one canvas; all art is drawn in code and all sound is synthesised with WebAudio.

## How to play

- **Space / ↑ / click** — jump
- **↓ / S** — slide (duck under cleavers)
- **Shift / X / right-click** — dash (when the meter is full)
- **P / Esc** — pause, **M** — mute, **R / Enter** — restart

Three lives. Every stumble lets Bram gain ground; when his threat meter fills, he grabs you and a life is gone. Lose all three and dinner is served. Reach 1,000 m and Gobble is free range.

## What is inside

- **Three stages** — the Farmyard (fences, hay, puddles), the Barn (crates, pumpkins, hanging cleavers), the Kitchen (the oven, pots, cleavers) — each with its own palette, scenery and hazards.
- **Farmer Bram** — he chases, throws carving knives, and gets closer every time you stumble. Hide in a haystack and he loses you.
- **Power-ups** — golden corn (+50), haystacks (lose Bram), hot sauce (speed + untouchable).
- **HUD** — score, distance with a progress bar to the woods, lives, dash meter, and Bram's threat bar.
- **Screens** — title with a live attract mode, pause, caught, and escaped, each with a restart.
- **Sound** — synthesised gobbles, jumps, coins, thuds and a win tune (M to mute).
- **Deterministic** — a fixed seed (`?seed=N`) always plays the same run; `?shot=start|play|dodge|end` stages the screenshot scenes.

## Screenshots

| View | File |
| --- | --- |
| Title screen | `screenshots/1-start.jpg` |
| Farmyard chase, Bram close behind | `screenshots/2-play.jpg` |
| Kitchen oven dodge | `screenshots/3-dodge.jpg` |
| Escaped! | `screenshots/4-end.jpg` |

Retake them with `node shots.mjs` (headless Chromium, JPEG quality 85).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored `buildDossier`.

---

Built by an AI agent for make.fun's "Make the best turkey escape game" bounty ($250, top 20 share it). Original art, code, sound and names; no assets from any existing game. Not affiliated with any farm, farmer, or Thanksgiving dinner.
