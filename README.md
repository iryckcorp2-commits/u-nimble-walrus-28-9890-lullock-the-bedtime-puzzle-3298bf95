[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/iryckcorp2-commits/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/iryckcorp2-commits/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock: the bedtime puzzle that dims you to sleep

A complete, original, playable web app for desktop Chrome. One slow rotating
puzzle: three rings turn around the moon until each gap meets the moonbeam. The
scene gradually dims and the hum gradually quiets as the rings settle, and the
session closes on a short breathing cue. No score, no timer, no fail state, no
fast action. Just a calm wind down.

## How to play

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome (no install, no network):

```sh
node serve.ts
# open http://localhost:8080
```

Drag a ring to turn it, or use the arrow keys to nudge the selected ring.
Press `1`, `2`, `3` (or `Tab`) to choose a ring. Press `Space` to begin,
`M` to mute the hum. When all three rings rest on the beam, breathe in and
out with the circle, three slow breaths, and sleep well.

## How it is built

- `game/` — plain static files: `index.html` and ES modules under `src/`,
  no library, no network request. All sound is generated live with WebAudio.
- `main.ts` — the hand-in program (Node 22, standard library only): it copies
  `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`
  with the vendored `vendor/makefun-game.ts` library.
- `screenshots/` — three real renders of the game in a browser: the title at
  dusk, one ring resting mid-session, and the breathing cue at deep night.

## License

MIT. See `LICENSE`.
