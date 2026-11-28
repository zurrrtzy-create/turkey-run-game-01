# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zurrrtzy-create/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zurrrtzy-create/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming — and you are the main course. **Gobble Dash** is a 2D
canvas runner: a turkey sprints across an autumn farm, outrunning the farmer
(who chases with a net), leaping fences, hay bales and a glowing-hot oven,
and ducking under a giant carving knife that sweeps down from above. Grab
corn (+25), catch a golden feather (+100, and it shoves the farmer back),
and reach the forest gate 1,500 m away to escape. Three hearts, one farmer,
no second Thanksgiving.

## How to play

Open `game/index.html` in desktop Chrome — no build step, no network, no
files beyond `game/`.

- **↑ / W / Space** — jump (press twice mid-air to flap)
- **↓ / S** — duck under the sweeping knife
- **← / →** — slow down / speed up
- **Mouse click** — jump
- **P** — pause · **M** — sound on/off · **R** — restart

The HUD shows score, distance to the forest, corn, hearts, and a farmer
danger meter: the closer he gets, the louder the alarm. A near miss earns
+15 and a burst of feathers.

## Run it

```sh
python3 -m http.server 8000 --directory game   # then open http://localhost:8000
```

or serve `game/` with any static server. `main.ts` (Node 22, standard
library only) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the kit's vendored library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

All art is drawn in code and all sounds are synthesised with WebAudio —
there are no image or audio files in the game.
