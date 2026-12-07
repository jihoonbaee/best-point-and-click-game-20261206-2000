# Tideheart

[![Best Point and Click Game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Leaderboard rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jihoonbaee/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jihoonbaee/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**A lamplighter’s errand on a moonlit shore.**

A star-whale has beached in the cove with its heart stopped and its dream gone dark. You have a brass key, a jar of glow-moths, and one small lantern. Oil the seized wind-up socket, turn the heart, and give the whale back its starlight.

Tideheart is one hand-drawn scene, one character, four clickable things, and a complete three-beat puzzle. There is no network request, no build step, no external asset, and no library: the beach, whale, lantern, dialogue and inventory are all painted on a single HTML canvas.

![Tideheart opening scene](screenshots/1-opening.jpg)

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Controls

- Click the glass eye, wind-up socket, driftwood locker, or dream vent to inspect.
- Click a satchel item to pick it up, then click a hotspot to use it.
- Keys `1`–`4` select a satchel item, `Esc` puts it away, `R` restarts.

## The puzzle

1. Click the **Driftwood Locker** to find a can of **Whale Oil**.
2. Use the oil on the **Wind-up Socket**, then use the **Brass Key** to wind the whale’s heart.
3. Use the **Moth Jar** on the **Dream Vent** to fill the whale’s dream with light.

## Files

- `game/index.html` — the page and canvas.
- `game/src/config.js` — fixed scene geometry, palette, hotspot and UI layout.
- `game/src/adventure.js` — inventory, dialogue, puzzle rules and state changes.
- `game/src/painter.js` — all original scene, character, UI and effect drawing.
- `game/src/pointer.js` — mouse, touch and keyboard input.
- `game/src/shotStages.js` — reproducible opening, dialogue, progress and solved frames.
- `game/src/main.js` — boot, animation loop and screenshot staging.
- `main.ts` — deterministic hand-in: copies `game/` and `screenshots/`, writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit’s unchanged dossier writer.

MIT licensed.
