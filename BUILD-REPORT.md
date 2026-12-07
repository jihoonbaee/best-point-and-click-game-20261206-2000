# Build report — Tideheart

## What was built

**Tideheart** is a one-scene, start-to-finish point-and-click adventure. A lamplighter stands on a moonlit shore beside a colossal beached star-whale whose heart has stopped. The player finds whale oil in a driftwood locker, frees a salt-seized wind-up socket, turns the whale’s heart with a brass key, and pours a jar of glow-moths into the dream vent. The whale wakes, the scene turns to dawn, and it gives the lamplighter a starpearl.

Everything is original and drawn from scratch on one 1280×720 canvas: the whale, shoreline, moon, lighthouse, lamplighter, lantern, locker, icons, dialogue panel, satchel and effects. There is no external image, sound, font, library or network request; the only files loaded are `game/index.html` and its six local ES modules.

The scene has four clickable things: the **Glass Eye**, **Wind-up Socket**, **Driftwood Locker** and **Dream Vent**. The opening frame shows the first three distinctly, plus a visible dialogue line and a satchel holding two objects (Brass Key and Moth Jar). The puzzle adds a third object (Whale Oil) and finishes with two again (Brass Key and Starpearl).

## How the judge criteria are met

1. **Complete point-and-click game visible in the screenshots.** The cover shows the painted shore, the whale and its huge glass eye, the small lamplighter silhouette, the wind-up socket, the driftwood locker, a spoken line, and a two-item satchel. The four screenshots show the opening, a whale dialogue moment, inventory/puzzle progress with oil selected, and the solved dawn state. Every hotspot is a real click target; clicking produces dialogue and state changes.
2. **Fun and depth.** The puzzle follows the whale’s own hint (“Wind me. Light me.”) rather than trying every item on everything. Its three beats are oil → wind → light. The whale remembers progress: its eye and lines change before oil, after oil, after winding, and after release, and there is a short epilogue when the eye is clicked again.
3. **Feel and polish.** Hotspots answer hover with a gold dashed ring, a named label and a hand cursor. Inventory items select with a visible “USING …” chip; combined with a hotspot they change state immediately. There is no waiting, no timer and no modal menu. Keyboard shortcuts (`1`–`4`, `Esc`, `R`) mirror the mouse.
4. **Look and originality.** The setting is an original star-whale/lamplighter fantasy on a storm coast, not the kit’s house interior or its starter game. The art uses a restrained teal/brass palette, a bright moon, a huge curved whale silhouette, a small high-contrast character, a warm lantern and a gold eye as the focal point. The solved frame changes the whole palette to dawn.
5. **Structure.** The outline shows small files with one clear job each: `adventure.js` (rules/state), `painter.js` (drawing), `pointer.js` (input), `config.js` (geometry/palette), `shotStages.js` (reproducible frames), `main.js` (boot), and `main.ts` (deterministic hand-in).

## Puzzle chain

1. Click **Driftwood Locker** → receive **Whale Oil** (dialogue confirms the pickup).
2. Select **Whale Oil** → click **Wind-up Socket** → socket is oiled.
3. Select **Brass Key** → click **Wind-up Socket** → heart turns; the whale’s eye opens and it asks for starlight.
4. Select **Moth Jar** → click **Dream Vent** → the whale wakes, the scene turns to dawn, and the **Starpearl** is added to the satchel.
5. Click the eye again for the epilogue.

Wrong order and wrong item are handled with in-character hints, e.g. the key cannot turn a salty socket, and the moths refuse to enter an unwound whale.

## Verification performed

### Determinism and runtime

- Ran `MAKEFUN_OUTPUT_DIR=/tmp/tide-out-a node main.ts` and again into `/tmp/tide-out-b`.
- `diff -r /tmp/tide-out-a /tmp/tide-out-b` was empty: **identical bytes** in `game/`, `screenshots/` and `dossier.json`.
- Final dossier SHA-256: `91b62659ab75570f041ea2114e6f4f2de05b1373522681c868ac0e019b7f0a75` (705,050 bytes).
- A full hand-in run took **0.43 s**, well under 10 s.
- The program contains no clock, random source or environment-dependent data. It clears the target `game/`, `screenshots/` and `dossier.json` before copying, and `buildDossier` writes canonical JSON.

### Playability

A headless desktop Chromium playthrough used real mouse clicks at the canvas coordinates (not only the debug API) and checked 17 behaviours:

- opening inventory has exactly Brass Key + Moth Jar;
- the eye answers with a whale line;
- the locker opens and yields Whale Oil;
- the third satchel card selects oil;
- oil frees the socket and is consumed;
- the first card selects the key;
- the key winds the heart and deselects;
- the second card selects the moth jar;
- the jar lights the vent, is consumed, and awards the Starpearl;
- the solved dialogue names the dawn and the eye keeps an epilogue;
- reset restores the opening state;
- the key alone cannot turn the salty socket (correct wrong-order hint);
- **no page errors** and **no network requests**.

All 17 checks passed. All six game modules pass `node --check`.

### Files, sizes and references

- `game/` is 7 files / 61,196 bytes, far inside the 993-entry and 48 MiB caps.
- `screenshots/` holds 4 JPEGs, each 1280×720 and 114–132 KiB, under the 256 KiB cap.
- `dossier.json` is 705,050 bytes, under 1.5 MiB.
- `index.html` loads only `./src/main.js`; every module import is a relative local file. No `http:`, `https:`, bare specifier, external asset or `data:` script is used.

### Small-size readability

- The cover and the three other frames use large silhouettes (the whale spans roughly half the canvas; the eye is over 130 px across), a small character with a distinct hat/coat/lantern shape, and a high-contrast gold eye, moon, lantern and UI against deep teal.
- Dialogue is one large line; speaker, inventory title and item names stay in the 14–44 px range before the judge’s contact-sheet reduction.
- The four screenshots were downsampled to a contact-sheet-sized preview during review; the moon, whale hump, eye, character, locker, dialogue bar, and two inventory cards remain distinguishable at that size.

## Hand-in layout

```
main.ts                    deterministic copier + dossier writer
game/index.html            page and canvas
game/src/config.js         scene geometry, palette, hotspots, UI layout
game/src/adventure.js      items, dialogue, puzzle rules and state
game/src/painter.js        original scene, character, UI and effects
game/src/pointer.js        mouse, touch and keyboard input
game/src/shotStages.js     reproducible screenshot states
game/src/main.js           boot and loop
screenshots/1-opening.jpg  cover: scene, character, hotspots, dialogue, 2 items
screenshots/2-dialogue.jpg whale dialogue moment
screenshots/3-progress.jpg open locker, whale oil selected, socket targeted
screenshots/4-solved.jpg   dawn, starpearl, solved banner
vendor/makefun-game.ts     kit’s unchanged dossier writer
LICENSE                    MIT, SPDX identifier first line
```
