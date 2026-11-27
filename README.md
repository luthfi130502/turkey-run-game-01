# Turkey Escape — Run, Gobbles!

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/luthfi130502/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/luthfi130502/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

You are **Gobbles**, the turkey. Thanksgiving is coming, the farmer has the
carving knife out, and the oven is already hot. Run **1,500 metres** through
the farmyard, the barn and the kitchen to reach the forest — and freedom.

## Run it

```sh
node serve.ts
# open http://localhost:8901/game/
```

No build step, no network, no dependencies: `game/` is plain static files
(open `game/index.html` from any static server) and the entry program is
`main.ts` (Node 22, standard library only), which packages `game/` and
`screenshots/` and writes `dossier.json`.

## How to play

- **↑ / ↓ or W / S** — switch lane
- **Space** — jump over hay bales, fences and puddles
- **→** — short dash · **P** — pause
- Grab **corn** for points. Three clean dodges in a row push the farmer back.
- The **farmer** chases you from behind. Every hit lets him close in; lose
  all three hearts and you are caught.
- The **oven** and the **carving knife** (kitchen stage) cannot be jumped —
  change lanes. The knife sways as it hangs — time your lane switch.
- The run gets faster and busier the further you get: farmyard → barn →
  kitchen. Reach 1,500 m and Gobbles escapes.

On a phone the on-screen buttons work, or swipe up / down to change lanes
and tap to jump.

## What is in here

- `game/index.html` — the page, HUD and touch buttons
- `game/style.css` — page chrome in the game's autumn palette
- `game/src/config.js` — every tuning number and stage
- `game/src/random.js` — seeded randomness (screenshot seeds replay exactly)
- `game/src/input.js` — keyboard, mouse and touch, one set of verbs
- `game/src/world.js` — the run: turkey, farmer, obstacles, corn, win/lose
- `game/src/render.js` — every pixel: farm, turkey, farmer, dangers, screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — game loop, sounds (WebAudio, generated — no files) and wiring
- `main.ts` — the entry program: copies `game/` + `screenshots/`, writes `dossier.json`
- `serve.ts` — a small static preview server for play-testing
- `screenshots/` — real renders of the game's own code (title, mid-run, caught, phone)

All art, code, names and sounds are original, made for this bounty.
