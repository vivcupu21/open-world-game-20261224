# Ember Vale: The Lantern Road

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/vivcupu21/open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/vivcupu21/open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open world game that plays offline in a desktop browser from its
own static files — no network request, keyboard and mouse.

You are **Wren**, lantern-bearer of Tallow Village. The High Beacon has been
dark for nine winters. Cross one whole valley three ways — **on foot, on your
horse Bramble, and by sailboat across Mirror Lake** — gathering five ember
shards from the windmill, the whispering grove, the falls, the ruin and the
stone bridge, relight the beacon, then sail to the Isle of First Light and
ring the shrine bell.

## The world

- Six named landmarks joined by the Lantern Road: Tallow Village, Grainwind
  Mill, Whisper Grove, High Beacon, Lantern Harbour, Isle of First Light
- A parchment world map and a live minimap, both with the golden quest route
  and the white sailing lane marked
- A quest ledger that always shows the task, progress and reward
- Villagers to talk to, shards to gather, a beacon to light, a bell to ring

## Play

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
python3 -m http.server --directory game 8080
```

| Key | Action |
| --- | --- |
| WASD / arrows | walk |
| Shift | run |
| E | talk / gather shard / light beacon / ring bell |
| F | mount Bramble, board the sailboat, step off |
| M | world map |
| Mouse | aims the lantern light; click interacts |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`, copied unchanged from the competition kit.

MIT licensed — see [LICENSE](LICENSE).
